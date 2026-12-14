// Fleet orders are immutable targets. The same event list drives the forecast and replay.
function blast(ship) {
  const radius = ship.k === 'C' ? 1 : 0
  return cells.filter(tile => s.sea[tile] !== '#' && dist(tile, ship.aim) <= radius)
}

function plan() {
  for (const ship of enemies()) {
    const range = types[ship.k][3]
    // Seek a firing position, preferring safe water and clusters for the Kraken.
    let best = Infinity, destination = ship.p, target
    for (const [tile, path] of reachable(ship)) {
      for (const ally of allies()) {
        const gap = Math.max(0, dist(tile, ally.p) - range)
        const cluster = ship.k === 'C' ? allies().filter(a => dist(a.p, ally.p) === 1).length : 0
        const score = gap * 40 + path.length * 2 + ally.h / 8 - cluster * 3
          + (s.sea[tile] === '~' ? 1 : 0) - (s.sea[tile] === '+' ? 1 : 0)
        if (score < best) {
          best = score
          destination = tile
          target = gap ? undefined : ally.p
        }
      }
    }
    ship.p = destination
    ship.aim = target
  }
}

function shove(p, delta, units = alive()) {
  const q = p + delta
  const blocked = !cells.includes(q) || dist(p,q) !== 1 || s.sea[q] === '#' ||
    units.some(ship => ship.h > 0 && ship.p === q)
  return blocked ? {q:p, extra:2} : {q, extra:0}
}

function forecast(attacker, victim) {
  const dx = X(victim.p) - X(attacker.p)
  const dy = Y(victim.p) - Y(attacker.p)
  const axis = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 9 * Math.sign(dy)
  const motion = attacker.k === 'L' ? {q:victim.p, extra:0}
    : shove(victim.p, attacker.k === 'M' ? -axis : axis)
  const damage = types[attacker.k][4] + motion.extra + (victim.mark ? 2 : 0)
  return {...motion, damage}
}

function act(tile) {
  const ship = active(), victim = at(tile)
  if (victim && !victim.foe) return select(victim)
  if (!ship || ship.spent) {
    notice = 'Select a ready ship or end turn'
    return
  }
  if (!victim) {
    if (ship.moved || s.mode || !reachable(ship).has(tile)) {
      notice = 'Choose a lit tile or press Z to undo'
      return
    }
    save()
    ship.p = tile
    ship.moved = true
    select(ship)
    record(types[ship.k][0] + ' sailed to ' + coord(tile))
    return
  }
  if (dist(ship.p, tile) > types[ship.k][3]) {
    notice = 'Outside range • sail closer'
    return
  }
  save()
  const hit = forecast(ship, victim)
  victim.p = hit.q
  victim.h -= hit.damage
  victim.mark = ship.k === 'L'
  ship.spent = true
  flash(tile, '−' + hit.damage)
  const effect = victim.h <= 0 ? 'sunk' : victim.mark ? 'marked' :
    hit.extra ? 'collision' : 'shifted to ' + coord(hit.q)
  record(types[victim.k][0] + ' −' + hit.damage + '  /  ' + effect)
  if (!victory()) select(allies().find(a => !a.spent) || ship)
}

function turnTide() {
  if (!s.charge) {
    notice = 'No rotations left on this chart'
    return
  }
  save()
  s.tide = (s.tide + 1) % 4
  s.charge--
  record('Compass rotated ' + arrows[s.tide])
}

function flash(p, label) {
  pulse = {p, label, time: performance.now()}
}

function brace() {
  const ship = active()
  if (!ship || ship.spent) return
  save()
  ship.braced = ship.spent = true
  record(types[ship.k][0] + ' braced • no drift')
  select(allies().find(a => !a.spent) || ship)
}

function timeline() {
  const units = alive().map(ship => ({...ship}))
  const events = []
  function emit(tile, label, detail, changes, shooter) {
    for (const edit of changes) Object.assign(units.find(a => a.id === edit.id), edit)
    events.push({tile, label, detail, changes, shooter})
  }
  // Calculate all drift destinations before moving any ship.
  const drift = units.filter(ship => !ship.braced && s.sea[ship.p] === '~')
    .map(ship => ({ship, ...shove(ship.p, dirs[s.tide], units)}))
  for (const {ship, q, extra} of drift) {
    emit(q, extra ? '−2' : 'Drift', types[ship.k][0] + (extra ? ' collision −2' : ' → ' + coord(q)),
      [{id:ship.id, p:q, h:ship.h-extra}])
  }
  for (const gun of units.filter(a => a.foe)) {
    if (gun.h <= 0 || gun.aim == null || !units.some(a => !a.foe && a.h > 0)) continue
    const area = blast(gun)
    const hits = units.filter(v => v !== gun && v.h > 0 && area.includes(v.p))
    const changes = hits.map(v => ({
      id:v.id, h:v.h - types[gun.k][4] - (v.mark ? 2 : 0) + (v.braced ? 2 : 0), mark:false
    }))
    const total = changes.reduce((sum, edit, i) => sum + hits[i].h - edit.h, 0)
    const result = total ? '−' + total : hits.length ? 'Blocked' : 'Miss'
    emit(gun.aim, result, types[gun.k][0] + ' → ' + coord(gun.aim) + '   ' + result, changes, gun.id)
  }
  if (units.some(a => a.foe && a.h > 0) && units.some(a => !a.foe && a.h > 0)) {
    for (const ship of units.filter(a => a.h > 0 && s.sea[a.p] === '+')) {
      const cap = types[ship.k][1] + (storm && ship.foe ? 2 : 0)
      const heal = Math.min(2, cap - ship.h)
      if (heal > 0) emit(ship.p, '+' + heal, types[ship.k][0] + ' repaired +' + heal,
        [{id:ship.id, h:ship.h + heal}])
    }
  }
  return {events, units}
}

const delay = ms => new Promise(resolve => setTimeout(resolve,ms))
async function resolveTurn() {
  busy = true
  stack = []
  notice = ''
  const {events} = timeline()
  for (const event of events) {
    for (const change of event.changes) Object.assign(s.units[change.id], change)
    if (event.shooter != null) s.units[event.shooter].aim = undefined
    flash(event.tile, event.label)
    record(event.detail)
    await delay(event.shooter == null ? 270 : 440)
  }
  if (!victory()) {
    for (const ship of alive()) ship.braced = ship.spent = ship.moved = false
    s.turn++
    s.tide = (s.tide + 1) % 4
    if (!victory()) {
      plan()
      select(allies()[0])
    }
  }
  busy = false
}
