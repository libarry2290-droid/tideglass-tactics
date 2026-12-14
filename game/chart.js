const canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
const ink='#071928',white='#fff4d6',mint='#64f9da',red='#ff786e',gold='#ffcd75',dim='#93b5c5'
const px=p=>83+X(p)*90,py=p=>147+Y(p)*90
function box(x,y,w,h,c,b,r=8){
 g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()
 if(b){g.strokeStyle=b;g.lineWidth=1.5;g.stroke()}
}
function label(t,x,y,n=16,c=white,a='left',font='Segoe UI',weight=600){
 g.fillStyle=c;g.textAlign=a;g.font=weight+' '+n+'px '+font;g.fillText(t,x,y)
}
function line(x,y,X,Y,c,w=2){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function circle(x,y,r,c,b){
 g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()
 if(b){g.lineWidth=2;g.strokeStyle=b;g.stroke()}
}
function shape(c,...a){
 g.beginPath();for(let j=0;j<a.length;j+=2)g.lineTo(a[j],a[j+1])
 g.closePath();g.fillStyle=c;g.fill()
}
function vessel(k,x,y,z=1){
 g.save();g.translate(x,y);g.scale(z,z)
 const bad='BEC'.includes(k),c=bad?red:mint,deep=bad?'#832c52':'#097b92'
 g.shadowColor=c;g.shadowBlur=9
 if(bad){
  for(let side of [-1,1]){
   g.save();g.scale(side,1)
   if(k==='C'){
    for(let i=0;i<3;i++){
     g.save();g.rotate(i*.8-.8)
     shape(c,6,0,21,-7,33,-5,38,6,29,0,24,6,6,8);g.restore()
    }
   }else if(k==='E')shape(red,2,-23,28,-12,34,0,26,12,2,23,19,0)
   else shape(red,0,2,20,-25,32,-29,25,-6,6,17,23,6,17,22,0,29)
   g.restore()
  }
  g.shadowBlur=0
  shape(deep,0,-29,21,0,0,27,-21,0)
  shape(c,0,-29,0,0,-21,0)
  shape('#ef465c',0,-29,21,0,0,0)
  circle(0,0,13,ink,gold);circle(0,0,7,gold);circle(2,-2,4,ink)
  if(k==='E')circle(0,0,31,'transparent',red)
 }else{
  shape(deep,-34,4,35,4,18,21,-21,21)
  shape(gold,-34,4,35,4,25,11,-29,9)
  g.shadowBlur=0
  if(k==='A'){
   shape(mint,-30,3,-26,-16,-12,-9,0,-29,14,-8,27,-16,31,3)
   shape(deep,-15,0,0,-29,14,0);circle(0,0,10,ink,gold)
   label('✦',0,6,17,white,'center')
  }else if(k==='L'){
   line(-5,-29,-5,6,gold,3)
   shape(white,-2,-25,25,0,-2,1);shape(mint,-9,-19,-28,0,-9,0)
   shape(gold,-5,-30,12,-25,-5,-21)
  }else{
   shape(mint,-38,-20,0,-4,38,-20,24,5,0,18,-24,5)
   shape(deep,-38,-20,0,0,38,-20,0,12)
   shape(white,0,-26,8,-3,0,21,-8,-3)
  }
  for(let i=-1;i<2;i++)circle(i*11,15,2,white)
 }
 g.restore()
}
function reef(x,y){
 g.save();g.translate(x,y)
 for(let [dx,dy,z] of [[-15,6,.8],[5,0,1],[22,12,.5]]){
  g.save();g.translate(dx,dy);g.scale(z,z)
  shape('#102638',-29,18,0,-35,27,16,2,30)
  shape('#43647a',-29,18,0,-35,-5,12)
  shape('#779799',0,-35,17,2,-5,12)
  shape('#bad9c9',0,-35,8,-16,1,-20,-11,-13)
  g.restore()
 }
 g.restore()
}
function board(){
 const u=active(),t=u&&types[u.k],v=at(hover),paths=u&&!s.mode&&!u.spent&&!busy?reachable(u):new Map()
 const attacks=enemies().filter(a=>a.aim!=null)
 const sea=g.createLinearGradient(0,100,810,680)
 sea.addColorStop(0,['#146673','#885051','#4a467b'][s.level]);sea.addColorStop(1,['#062a42','#39283d','#192847'][s.level])
 box(36,100,814,634,sea,'#578393')
 for(let i=0;i<490;i++){
  let x=45+i*173%767,y=110+i*i*13%607
  const w=3+i%13
  line(x,y,x+w,y-2,'#bfffff20',1+i%2)
  line(x+w,y-2,x+w*2,y,'#bfffff20',1+i%2)
 }
 for(let p of cells)if(s.sea[p]==='#'){
  for(let j=0;j<3;j++){
   g.beginPath();g.ellipse(px(p),py(p)+14,34+j*7,16+j*5,0,0,Math.PI*2)
   g.strokeStyle='#aefff950';g.lineWidth=1;g.stroke()
  }
 }
 for(let p of cells){
  let x=px(p),y=py(p),k=s.sea[p],danger=attacks.filter(a=>blast(a).includes(p))
  if(Y(p)===0)label(coord(p)[0],x,94,13,dim,'center')
  if(!X(p))label(Y(p)+1,18,y+5,14,dim,'center')
  const range=u&&!u.spent&&!busy&&dist(p,u.p)<=t[3]&&p!==u.p&&k!=='#'
  box(x-44,y-44,88,88,paths.has(p)?'#46ffce35':range&&s.mode?'#ffb34722':'#07192820',paths.has(p)?'#67e7cb88':range&&s.mode?'#ffcb7088':'#aceaff25',5)
  if(paths.has(p))circle(x,y,4,mint)
  if(k==='#')reef(x,y)
  if(k==='~'){circle(x,y,30,'#42ccff20','#65c9ef');label(arrows[s.tide],x,y+12,38,'#88e4ff','center')}
  if(k==='+'){circle(x,y,26,'#346856','#affb95');label('+',x,y+11,36,'#affb95','center')}
  if(danger.length){
   box(x-40,y-40,80,80,'#ff483024',red)
   for(let i=0;i<6;i++)line(x-36+i*12,y-38,x-30+i*12,y-31,red,3)
   label('−'+danger.reduce((n,a)=>n+types[a.k][4],0),x-35,y-15,15,'#ffbab0')
  }
  if(at(p)?.foe&&range)circle(x,y,38,'transparent',gold)
  if(u?.p===p||hover===p)box(x-42,y-42,84,84,'transparent',hover===p?white:mint)
 }
 if(paths.has(hover)){
  let q=u.p
  for(let p of paths.get(hover)){line(px(q),py(q),px(p),py(p),mint,3);q=p}
 }
 // Animate the path toward the locked tile, highlighting the inspected attacker.
 for (const gun of attacks) {
  const inspecting = gun === v || blast(gun).includes(hover)
  const color = inspecting ? '#ffbc93' : '#ff897bc0'
  g.save()
  g.setLineDash([6,6])
  g.lineDashOffset = -performance.now()/60
  line(px(gun.p),py(gun.p),px(gun.aim),py(gun.aim),color,inspecting ? 4 : 2)
  g.restore()
  if (inspecting) {
   for (const cell of blast(gun)) box(px(cell)-40,py(cell)-40,80,80,'#ff763a36',gold)
  }
 }
 for(let a of alive()){
  const x=px(a.p),y=py(a.p),m=types[a.k][1]+(storm&&a.foe?2:0)
  if (a.braced) {
   circle(x,y,37,'#3ef8e535',mint)
   circle(x,y,33,'transparent','#80fbe099')
  }
  g.globalAlpha = a.spent && !a.braced ? .56 : 1
  vessel(a.k,x,y-1+Math.sin(performance.now()/500+a.id)*1.4)
  g.globalAlpha=1
  for(let i=0;i<m;i++)box(x+(i-m/2)*9,y+29,8,6,i<a.h?a.foe?red:mint:ink,null,1)
  if(s.sea[a.p]==='~')label(arrows[s.tide],x+26,y-20,20,'#9beaff','center')
  if(s.sea[a.p]==='+')label('+',x+26,y-20,20,'#affb95','center')
  if(a.mark)label('✦',x-26,y+18,21,gold)
  if(a===u)label('▼',x,y-30,15,mint,'center')
 }
 if(!busy&&u&&!u.spent&&v?.foe&&dist(u.p,hover)<=t[3]){
  const f=forecast(u,v)
  if (f.q !== hover && v.h > f.damage) {
   const endX = px(f.q), endY = py(f.q)
   circle(endX,endY,29,'#ffd17844',gold)
   const dir = dirs.indexOf(f.q-hover)
   label(arrows[dir],endX,endY+10,32,gold,'center')
   line(px(hover)+(endX-px(hover))*.33,py(hover)+(endY-py(hover))*.33,
        endX+(px(hover)-endX)*.33,endY+(py(hover)-endY)*.33,gold,4)
  }
  const x=Math.min(745,Math.max(140,px(hover))),y=py(hover)+(Y(hover)?-62:64)
  box(x-99,y-17,198,34,ink,gold)
  label(t[5]+'  −'+f.damage+'  /  '+(v.h<=f.damage?'SINK':f.q!==hover?'to '+coord(f.q):f.extra?'IMPACT':'MARK'),x,y+6,17,gold,'center')
 }
 if (pulse) drawImpact(pulse)
}
function drawImpact(effect) {
 const elapsed = (performance.now()-effect.time)/680
 if (elapsed >= 1) return
 const x = px(effect.p), y = py(effect.p)
 const color = effect.label.startsWith('−') ? gold : mint
 g.save()
 g.globalAlpha = 1-elapsed*elapsed
 circle(x,y,elapsed*55,'#fff3ab24',color)
 for (let i=0;i<12;i++) {
  const angle = i*Math.PI/6
  const r = 12+elapsed*(i%2 ? 46 : 34)
  const dx = Math.cos(angle), dy = Math.sin(angle)
  line(x+r*dx,y+r*dy,x+(r+8)*dx,y+(r+8)*dy,color,3)
 }
 const top = y-25-elapsed*42
 box(x-42,top-23,84,32,ink,color)
 label(effect.label,x,top,19,white,'center')
 g.restore()
}
