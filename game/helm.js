// The command panel previews the exact losses after drift, fire and repairs.
const buttons = []
function button(x, y, w, h, title, key, selected = false) {
  buttons.push({x, y, w, h, key})
  box(x,y,w,h,selected ? mint : '#122f41',selected ? mint : '#376073')
  label(title,x+w/2,y+h/2+6,16,selected ? ink : white,'center')
}

function header() {
  label('✧',58,56,44,gold,'center')
  label('TIDEGLASS',94,54,36,white,'left','Georgia')
  label('0' + (s.level+1) + '   /   ' + s.title,354,50,21,gold)
  button(606,25,113,38,storm ? 'Storm  H' : 'Calm  H','h',storm)
  label('TURN '+Math.min(s.turn,9)+'/9',839,50,17,white,'right')
  button(878,22,110,42,'Guide  ?','?')
  button(997,22,116,42,'Retry  R','r')
  button(1122,22,126,42,'Chart  N','n')
}

function fleetPanel(prediction) {
  label(busy ? 'RESOLVING' : 'YOUR FLEET',880,108,15,mint)
  label('Sink all hostiles   /   '+enemies().length+' left',1246,108,16,white,'right')
  allies().forEach((ship,index) => {
    const y = 124 + 73 * index
    const spec = types[ship.k]
    const selected = ship === active()
    const future = prediction.units.find(a => a.id === ship.id)
    const loss = ship.h - Math.max(0,future.h)
    box(878,y,370,65,selected ? '#144248' : '#10283a',selected ? mint : '#244656')
    buttons.push({x:878,y,w:370,h:65,key:String(index+1)})
    vessel(ship.k,922,y+34,.84)
    label((index+1)+'   '+spec[0],968,y+27,20)
    const status = ship.braced ? 'Guarded • drift cancelled' :
      ship.spent ? 'Orders complete' : spec[5]+'  /  '+spec[6]
    label(status,968,y+49,14,ship.braced ? gold : dim)
    label(ship.h+' / '+spec[1],1230,y+26,15,mint,'right')
    if (loss) label(future.h <= 0 ? 'SINK' : loss > 0 ? '−'+loss : '+'+(-loss),
      1230,y+50,15,loss > 0 ? red : mint,'right')
  })
  const ship = active()
  if (!ship || busy) return
  const spec = types[ship.k]
  button(878,354,103,46,'Sail '+spec[2]+'  Q','q',!s.mode && !ship.spent)
  button(989,354,143,46,spec[5]+'  −'+spec[4]+'  W','w',s.mode && !ship.spent)
  button(1140,354,108,46,'Brace  B','b',ship.braced)
  const instruction = ship.spent ? 'Orders complete • end turn' :
    s.mode ? 'Choose a target within '+spec[3]+' tiles' : 'Sail once or attack • range '+spec[3]
  label(notice || instruction,880,429,17,gold)
}

function ordersPanel(prediction) {
  box(878,449,370,83,'#10283a')
  label('01   TIDE   '+arrows[s.tide],893,480,18,'#88e4ff')
  label('02   HOSTILE FIRE',893,513,16,red)
  button(1070,465,163,51,'Rotate  T   ×'+s.charge,'t')
  const target = at(hover)
  if (target?.foe) {
    const spec = types[target.k]
    const order = target.aim == null ? 'closing in' : 'fires on '+coord(target.aim)+'   −'+spec[4]
    label(spec[0]+'   /   '+coord(target.p)+'   •   '+order,880,567,18,red)
    label('Hull '+target.h+'   •   Range '+spec[3]+'   •   '+(target.k==='C'?'Cross blast':'Single tile'),880,592,15,dim)
  } else {
    const shots = prediction.events.filter(event => event.shooter != null)
    label(busy ? 'Resolving orders' : 'End turn forecast',880,562,17,gold)
    const orders = shots.map(e => coord(s.units[e.shooter].p)+'→'+coord(e.tile))
    label(orders.join('   ') || 'No incoming fire',880,590,15,white)
  }
  line(879,610,1248,610,'#244354')
  const tips = ['Red numbers show projected hull loss.', 'Brace stops drift and blocks 2 per hit.', 'Hover an enemy to inspect its orders.']
  const log = s.log.length ? s.log : tips
  log.forEach((entry,i) => label(entry,880,637+i*24,16,i ? dim : white))
  button(878,716,122,56,'Undo  Z','z')
  button(1012,716,236,56,busy ? 'Resolving…' : 'End turn   [Space]',' ',true)
}

function overlay() {
  buttons.length = 0
  box(0,0,1280,800,'#03101fcc')
  box(255,102,770,600,'#0d2739',gold,20)
  const lost = s.over === 'Lost'
  const title = book ? 'Captain’s field guide' : lost ? 'Fleet lost' :
    s.level === 2 ? 'Crown reclaimed' : 'Channel secured'
  label(title,640,177,38,gold,'center','Georgia')
  const instructions = [
    'Sink every hostile by turn 9. Click a ship or press 1–3.',
    'Sail on green tiles before attacking. Firing ends that ship’s turn.',
    'Q / W shows movement / range. Arrows + Enter also work.',
    'Flare marks for +2 on the next shot. Tow pulls and Ram pushes.',
    'Blocked displacement inflicts 2 damage. Reefs block movement.',
    'B replaces your attack with Brace. Resist drift and block 2 per shot.',
    'T rotates blue currents. Drift resolves before red tiles take fire.',
    'Sink shooters to cancel orders. Enemy fire can hit other hostiles.',
    'Ports heal 2 after fire. Currents rotate clockwise each round.',
    'H restarts with a different difficulty. N cycles the three charts.'
  ]
  const summary = [
    s.title+'    /    '+(storm ? 'Storm' : 'Calm'),
    'Turn '+Math.min(9,s.turn)+'   •   '+allies().length+' ships afloat   •   '+enemies().length+' hostiles left',
    lost ? 'Try dragging a marked enemy into a barrage.' : 'The lanterns burn again.'
  ]
  const lines = book ? instructions : summary
  lines.forEach((text,i) => label(text,640,(book?228:289)+i*37,18,white,'center'))
  const action = book ? 'Back to chart   [?]' : lost ? 'Retry   [R]' :
    s.level === 2 ? 'Play again   [N]' : 'Next chart   [N]'
  button(465,611,350,54,action,book ? '?' : lost ? 'r' : 'n',true)
}

function draw() {
  buttons.length = 0
  box(0,0,1280,800,ink)
  header()
  board()
  const legend = [[40,'●  Sail',mint],[141,'◎  In range',gold],[277,'▧  Incoming',red],
    [431,'→  Drift','#88e4ff'],[540,'+  Repair 2','#affb95'],[698,'▲  Reef',dim]]
  for (const [x,title,color] of legend) label(title,x,772,16,color)
  const preview = busy ? {units:alive(),events:[]} : timeline()
  fleetPanel(preview)
  ordersPanel(preview)
  if (book || s.over) overlay()
  requestAnimationFrame(draw)
}

function key(k) {
  if (busy) return
  if (book) {
    if (['?','Escape','Enter'].includes(k)) book = false
    return
  }
  if (k === 'h') {
    storm = !storm
    return start(s.level)
  }
  if (k === 'r') return start(s.level)
  if (k === 'n') return start((s.level+1)%charts.length)
  if (s.over) return
  if (k === '?') book = true
  if (k === 'z' && stack.length) {
    s = stack.pop()
    notice = ''
    pulse = null
    cursor = active().p
  }
  if (k === ' ') return resolveTurn()
  if (k === 't') turnTide()
  if (k === 'b') return brace()
  if (k === 'q' && !active().moved) s.mode = 0
  if (k === 'w') s.mode = 1
  if (allies()[+k-1]) select(allies()[+k-1])
  const step = dirs[['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(k)]
  if (step && cells.includes(cursor+step) && dist(cursor,cursor+step) === 1) {
    cursor += step
    hover = cursor
  }
  if (k === 'Enter') act(cursor)
}

function pointer(event) {
  const bounds = canvas.getBoundingClientRect()
  const x = (event.clientX-bounds.left)*canvas.width/bounds.width
  const y = (event.clientY-bounds.top)*canvas.height/bounds.height
  hover = x>=38 && x<848 && y>=102 && y<732 ? Math.floor((x-38)/90)+9*Math.floor((y-102)/90) : -1
  return buttons.find(b => x>=b.x && x<b.x+b.w && y>=b.y && y<b.y+b.h)
}
canvas.onpointermove = pointer
canvas.onpointerleave = () => { hover = -1 }
canvas.onclick = event => {
  const control = pointer(event)
  if (control) key(control.key)
  else if (!busy && !book && !s.over && hover >= 0) act(hover)
}
window.onkeydown = event => {
  if (event.ctrlKey || event.altKey || event.repeat) return
  key(event.key.length === 1 ? event.key.toLowerCase() : event.key)
}
start(0)
draw()
