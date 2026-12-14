const charts=[
 ['Emerald Narrows','..#..~..#','...~..E..','.A..B.#..','...~.~..C','.L.#..B..','..M.~..+.','#..+..#..'],
 ['Sunset Atoll','...C.#..B','.#.~..~..','..+.E..#.','A.~.#.~.C','..#.B.+..','.L.~..~.#','..M..#...'],
 ['Violet Crown','B.~.C.~.B','.#..~..#.','..E.#.E..','+..~.~..+','..#...#..','.~..A..~.','..L...M..']
]
const types={
 A:['Anchor',7,3,1,3,'Ram','Push 1 • impact +2'],
 L:['Lumen',4,2,5,2,'Flare','Mark • next shot +2'],
 M:['Manta',5,4,3,2,'Tow','Pull 1 • impact +2'],
 B:['Fang',4,3,1,2], E:['Oracle',5,2,4,2], C:['Kraken',6,1,4,3]
}
const dirs=[1,9,-1,-9], arrows=['→','↓','←','↑']
const X=p=>p%9,Y=p=>Math.floor(p/9),dist=(a,b)=>Math.abs(X(a)-X(b))+Math.abs(Y(a)-Y(b))
const cells=Array.from({length:63},(_,i)=>i),coord=p=>'ABCDEFGHI'[X(p)]+(Y(p)+1)
let s,stack=[],busy=false,book=false,hover=-1,cursor,notice='',pulse
const alive=()=>s.units.filter(u=>u.h>0),allies=()=>alive().filter(u=>!u.foe),enemies=()=>alive().filter(u=>u.foe)
const at=p=>alive().find(u=>u.p===p),active=()=>allies().find(u=>u.id===s.id)
let storm=false
function start(level){
 const [title,...rows]=charts[level], sea=rows.join('')
 s={level,title,sea,units:[],turn:1,tide:level,id:0,mode:0,charge:2,over:'',log:[]}
 for(const p of cells){
  const k=sea[p],t=types[k]
  if(t)s.units.push({p,k,h:t[1],id:s.units.length,foe:!('ALM'.includes(k))})
 }
 if(storm){
  s.charge=1
  for(const u of enemies())u.h+=2
  const p=[8+9,5+9,4+27][level]
  s.units.push({k:'C',h:8,p,id:s.units.length,foe:true})
 }
 stack=[];book=false;hover=-1;pulse=null
 select(allies()[0]);plan()
}
function reachable(u){
 const paths=new Map([[u.p,[]]])
 for(const [p,path] of paths)if(path.length<types[u.k][2])
 for(const d of dirs){
  const q=p+d
  if(cells.includes(q)&&dist(p,q)===1&&s.sea[q]!=='#'&&!at(q)&&!paths.has(q))paths.set(q,[...path,q])
 }
 return paths
}
function record(line){s.log.unshift(line);s.log.length=Math.min(3,s.log.length);notice=''}
function save(){stack.push(structuredClone(s))}
function select(u){s.id=u.id;s.mode=+!!u.moved;notice='';cursor=u.p}
function victory(){
 if(!allies().length)s.over='Lost'
 else if(!enemies().length)s.over='Cleared'
 else if(s.turn>9)s.over='Lost'
 return s.over
}
