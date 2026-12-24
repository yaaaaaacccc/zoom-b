import {chinese} from './language.js'
import {zones,shows,nodes,places,roads,stations} from './data.js'
import {sites,outdoor,waterways,ponds,theatre,mazeSite} from './trails.js'
import {animal,dimensions} from './animals.js'
import {prop,planting} from './scenery.js'
import {brush,random,min,max,clamp,cos,sin,TAU,abs} from './ink.js'
import {flag,explorer} from './stage.js'
export const venues=[...zones,...shows,mazeSite,theatre,...sites.map(s=>({...s,tone:zones[s.parent].tone}))]
export const Z=.752
const bark='#874724',wood='#cc7544',gold='#ffbf25',cream='#fffae2',sea='#1487b3',red='#ee5141'
const zmap=(x,y)=>[x,y*Z]
function residents(){
 const entries=[
  [0,0,1.36,5.21,'pets',2.64],[0,1,3.95,5.65,'pets',2.19],
  [1,0,-10.501,5.92,'bird',2.783],[1,1,-7.739,5.32,'bird',2.548],
  [2,0,-8.432,-2.80,'west',3.672],[2,1,-11.744,-2.707,'west',3.275],
  [3,0,-.165,-5.338,'north',3.31],[4,0,8.7,-2.712,'east',3.25],
  [5,0,8.502,5.88,'lake',2.855],[5,0,10.74,5.893,'lake',1.947]
 ]
 for(const {parent,index,x,z,node} of sites)entries.push([parent,index,x,z+1.15,node,2.696])
 for(const [id,k,x,z,node,s=.85] of outdoor)entries.push([id,k,x,z+.767,node,s*2.42])
 return entries.map(([parent,index,x,z,node,span],j)=>{
  const name=zones[parent].animals[index][0]
  return {parent,index,x,z,node,name,span,j}
 })
}
export const allResidents=residents()
function flower(G,x,y,s,k=0){
 const {e,l,at,restore}=G;at(x,y,s/20)
 l(0,0,0,-9,2.37,'#4a9d31')
 e(-3,0,5,2,'#4c9933',null,0,.38)
 for(let j=0;j<5;j++)e(sin(j*TAU/5)*4,-10+cos(j*TAU/5)*4,3.5,3.5,[cream,'#ff795f','#ffb634','#ffc8dc'][k])
 e(0,-10,3,3,'#ffaf18');restore()
}
function fence(G,x,y,w){
 const {at,restore,l,b}=G;at(x,y,.01)
 const a=w*50,n=Math.ceil(w/.598)
 for(const y of [-10,-30]){l(-a,y,a,y,10,bark);l(-a,y-2,a,y-2,6,'#edaa62')}
 for(let k=0;k<=n;k++){
  const x=k/n*a*2-a
  b(x-6,-41,12,46,5,'#dc9451',bark,2.5);b(x-5,-39,10,6,3,'#ffd59a')
 }
 restore()
}
function arch(G,x,y,s,t){
 const {at,restore,e,p,l,b,text,star}=G;at(x,y,s)
 for(const i of [-1,1]){
  b(i*101-11,-90,22,96,5,'#c07338',bark,4)
  b(i*101-17,-17,34,23,5,'#a3552b',bark,3)
  flag(G,i*101,-77,.81,i>0?red:gold,t)
  e(i*98,-81,21,19,'#43a153','#176840',3)
  e(i*83,-93,15,11,'#8dce3e')
 }
 p('M-95 -98 Q0 -138 95 -98 L87 -56 Q0 -78 -87 -56Z','#11957a','#75492d',4)
 p('M-87 -96 Q0 -125 87 -96',null,'#ffee99',4)
 for(let j=-1;j<2;j++){
  at(j*31,-92+3*abs(j),1,j*.129)
  text((chinese()?'动物园':'ZOO')[j+1],0,0,43,[gold,cream,'#ff8752'][j+1],'#76402d',4);restore()
 }
 for(const i of [-1,1])star(i*68,-83,10,gold,cream,2)
 restore()
}
function kiosk(G,x,y,k){
 const {at,restore,e,l,b,p,text}=G;at(x,y,.016)
 const color=[red,'#e44e72','#19a893',sea,'#f89731'][k]
 if(k===3){b(-17,-39,34,39,8,sea,bark,2);e(0,-37,21,7,'#8de0eb',sea,3);p('M-12 -40Q-8 -63 1 -39',null,'#e2fff9',3.6)}
 else if(k===4){l(0,-2,0,-67,7,bark);p('M0 -61L34 -80V-44Z',gold,bark,3.5);e(0,-62,15,10,red,bark,3)}
 else{
  b(-39,-66,78,66,6,'#ffe99e',bark,3)
  b(-30,-54,60,27,4,color,bark,2)
  for(let k=0;k<7;k++)b(k*13-45,-76,14,20,5,k%2?cream:color,bark,1.7)
  text((chinese()?['售票','冰品','厕所']:['TICKET','ICE','WC'])[k],0,-39,k===0?15:20,cream)
  if(k===1){p('M-10 -79L0 -65L11 -79Z',gold,bark,2);e(0,-85,12,11,'#ffb7b5',bark,2)}
 }
 restore()
}
export const plants=planting(allResidents)
export function landscape(floor=false){
 const rnd=random(752),tile=document.createElement('canvas'),u=45
 tile.width=90*u;tile.height=62*u
 const g=tile.getContext('2d'),G=brush(g),{e,l,b,p,at,restore,text}=G
 g.scale(u,u);g.translate(45,36)
 const grass=g.createLinearGradient(0,-36,2,26)
 grass.addColorStop(0,'#6cae68');grass.addColorStop(.45,'#a6d66b');grass.addColorStop(.73,'#a9da73');grass.addColorStop(1,'#68ab65')
 g.fillStyle=grass;g.fillRect(-45,-36,90,62)
 for(const [x,z,w,h,c] of [[-20,-10,15,8,'#e4d282'],[-9,-4.5,4,3.7,'#ddce7b'],[24,2,15,7,'#8fd389'],[10,-5,5,5,'#90ce55'],[-22,7,14,8,'#71c880'],[0,-7,3.85,3,'#cdde78'],[2.8,4,3.77,3.35,'#c5e871'],[-9.4,4.36,4.28,3.51,'#75c962']]){
  e(x,z*Z,w,h*Z,c)
  for(let j=0;j<22;j++){const a=j*TAU/22;e(x+.939*w*cos(a),Z*(z+.89*h*sin(a)),w*(.12+.05*rnd()),h*.178,c)}
 }
 for(let j=0;j<8700;j++){
  const x=rnd()*90-45,y=rnd()*62-36
  e(x,y,.05+rnd()*.26,.02+rnd()*.043,j%2?'#fffca445':'#407c2520')
  if(j%4===0)for(let i=-1;i<2;i++)l(x+i*.04,y,x+i*.119,y-.057-rnd()*.093,.037,'#438c3150')
 }
 function lines(rows,color,width,road=false){
  g.strokeStyle=color;g.lineWidth=width
  for(const a of rows){
   const pts=a.map(p=>road?nodes[p]:p).map(p=>zmap(...p))
   g.beginPath();g.moveTo(...pts[0])
   for(let i=1;i<pts.length-1;i++){
    const [x,y]=pts[i],[u,v]=pts[i+1]
    g.quadraticCurveTo(x,y,x+(u-x)*.18,y+(v-y)*.18)
   }
   g.lineTo(...pts.at(-1));g.stroke()
  }
 }
 const pools=[...ponds,[9.945,4.121,3.696,3.24]]
 const rivers=[...waterways,[[-9.889,9.4],[-6.637,9.57],[-5.98,5.95],[-5.935,1],[-6.605,-1.6],[-5.2,-4.32]]]
 for(const [c,w] of [['#509e4e',2.124],['#fff0a2',1.936],['#45c6d6',1.67],['#65dce4',1.355]]){
  lines(rivers,c,w);for(const [x,y,a,d] of pools)e(x,y*Z,a+(w-1.67)*.65,d*Z+(w-1.67)*.65,c)
 }
 for(const [x,z,a,d] of pools)for(let j=0;j<20;j++){
  const v=rnd()*TAU,r=rnd()*.95
  e(x+cos(v)*r*a,(z+sin(v)*r*d)*Z,.06+rnd()*.25,.029,'#ccfffdad')
 }
 for(const [c,w] of [['#789d53',1.61],['#f7f8ce',1.55],['#deb277',1.385],['#fae0ad',1.275]])lines(roads,c,w,true)
 for(const row of roads)for(let j=1;j<row.length;j++){
  const [x,y]=zmap(...nodes[row[j-1]]),[X,Y]=zmap(...nodes[row[j]])
  for(let i=0;i<13;i++){
   const f=rnd()
   e(x+(X-x)*f+rnd()*.8-.4,y+(Y-y)*f+rnd()*.8-.4,.028+rnd()*.083,.031,'#ce8c353f')
  }
 }
 for(const [x,z,angle] of [[-5.96,.688,0],[-6.138,6.39,0],[18.67,-4.17,0],[20.65,6.275,1.57],[-24.33,1.06,-.18],[-14.09,4.18,1.57],[14.24,.15,1.57],[14.833,4.36,1.57]]){
  at(x,z*Z,1,angle)
  for(let k=-4;k<=4;k++)b(k*.231-.112,-.587,.221,1.19,.044,'#ffc382',bark,.023)
  for(const i of [-1,1]){l(-1,i*.61,1,i*.61,.11,bark);l(-1,i*.61-.018,1,i*.61-.018,.062,wood)}
  restore()
 }
 if(floor){
  // Fine stone paving and filtered shade are painted once into the ground.
  for(let i=0;i<48000;i++){
   const x=rnd()*80-40,y=rnd()*54-34
   e(x,y,.012+.037*rnd(),.009+.015*rnd(),i%2?'#fffbdd50':'#41462920')
  }
  for(const {x,z,h,k} of plants){
   if(k>2)continue
   const shade=g.createRadialGradient(x+h*.21,z*Z,0,x+h*.21,z*Z,h*.55)
   shade.addColorStop(0,'#132f3049');shade.addColorStop(.7,'#33543323');shade.addColorStop(1,'#29432c00')
   e(x+h*.21,z*Z,h*.56,h*.48,shade)
  }
  // Leaf shadows and small blocks of paving break up the entrance plaza.
  for(const [cx,z] of [[-2.7,7.4],[1.14,8.5],[-4.8,2.84],[5.32,-.94],[2.53,-4.12],[-.29,4.88]]){
   for(let i=0;i<300;i++){
    const a=rnd()*TAU,d=1.72*rnd()**.61
    e(cx+cos(a)*d,z*Z+sin(a)*d*.62,.06+rnd()*.14,.037+rnd()*.065,'#284a4120',null,0,rnd()-.5)
   }
  }
  for(let i=0;i<160;i++){
   const x=-1.53+rnd()*1.17,y=3.06+rnd()*3.71
   e(x,y,.02+rnd()*.044,.019,i%3?'#cc914237':'#fff6cc9e')
  }
  return tile
 }
 const forest=plants.map(({x,z,k,h})=>[x,z*Z,h*(k>2?1:.52),k])
 for(const [x,z,s,k] of [[-13,-4.72,2,1],[-12.6,-7.16,2,0],[-11,-7.01,1.45,2],[-6.83,-7.64,1.33,0],[-3.54,-4.6,1,2],[2.98,-4.9,1.13,1],[5.05,-1.7,1.59,3],[6.76,-7,1.7,1],[11.68,-5.67,2,0],[12.42,-3.43,1.52,1],[10.92,-1.46,1.29,3],[-12.61,6.6,2,1],[-12.52,3.43,1.26,3],[-10.441,2.824,1.21,0],[-7.34,2.45,1,2],[-4.542,5.126,1.54,3],[-2.83,5.73,1.342,1],[.531,2.677,.827,2],[4.867,4.3,1.393,3],[5.406,7.91,1.665,1],[7.13,7.83,1.45,2],[12.841,6.867,2,1],[13.059,3.964,1.248,3],[1.755,9.336,1.13,0],[-5.1,10.21,1.385,1],[-1.85,-7.087,1.18,2],[1.75,-7.087,1.31,1],[-13.09,-10,2.13,0],[11,-10,1.747,3]]){
  forest.push([x,z*Z,s,k])
 }
 forest.sort((a,b)=>a[1]-b[1])
 for(const [x,y,s,k] of forest){
  prop(g,k,x,y,s)
 }
 for(const [x,z,w] of [[-9.3,-1.982,4.544],[8.84,-1.89,4.018],[2.68,6.289,3.977],[-9.226,6.476,4.617],[-17,-7.31,4.51],[-9.8,16,4.5],[0,-4.891,3.7]]){
  fence(G,x,z*Z,w)
  for(let j=0;j<9;j++)flower(G,x+w*(rnd()-.5),z*Z+.152,.222+rnd()*.21,j%4)
 }
 for(const [x,z] of [[8.92,-5.11],[10,-4.776],[9.415,-5.537],[9.884,-31.109]]){
  for(let j=-1;j<2;j++){
   at(x+j*.28,z*Z,1,j*.149)
   l(0,0,0,-1.89,.119,'#368642')
   for(let k=0;k<5;k++){
    l(-.068,-k*.375,.069,-k*.375,.05,'#a5da50')
    e(k%2?.182:-.182,-.544-k*.317,.26,.079,'#16854d',null,0,k%2?-.61:.67)
   }
   restore()
  }
 }
 for(const [x,y] of [[10.9,2.14],[9.88,2.609],[11.72,3.28]]){
  at(x,y*Z,.01);p('M-62 3L-17 -112L-1 -127L17 -106L67 3Z','#92d7f2',sea,3)
  p('M-42 -47L-17 -112L-1 -127L17 -106L42 -51L14 -64L-2 -46L-18 -66Z',cream);restore()
 }
 e(9.58,4.376,2.686,.608,'#dcfafa',sea,.057)
 for(const [i,[,,x,z]] of places.entries())if(i)kiosk(G,x,z*Z+.443,i)
 for(const [node] of stations){
  if(node==='gate')continue
  const [x,z]=nodes[node]
  at(x+.7,z*Z,.009);l(0,0,0,-66,5,bark);b(-24,-76,48,27,6,sea,cream,3);text(chinese()?'巴士':'BUS',0,-62,17,cream);restore()
 }
 for(const i of [-1,1]){
  at(i*4.328,1.01,.009)
  l(0,0,0,-56,8,bark);b(-39,-66,78,29,7,wood,bark,3)
  text(chinese()?(i>0?'向右 →':'← 向左'):(i>0?'Right →':'← Left'),0,-51,18,cream)
  restore()
 }
 for(const [k,x,z,h] of [[8,-3.03,-25.61,2.8],[7,2.73,-19.18,1.55],[1,-3.7,-16,1.62],[2,2.92,-22.82,1.62],[8,5.86,-29.6,2.35],[6,-3.63,8.99,1.39],[7,-8.32,9.48,1.24]])prop(g,k,x,z*Z,h)
 return tile
}
// Keep the edges of the overview continuous on portrait tablets and wide monitors.
// The woods are only visible when zoomed out, so cache them at a lower resolution.
function outskirts(){
 const tile=document.createElement('canvas'),u=13,rnd=random(274),trees=[]
 tile.width=180*u;tile.height=152*u
 const g=tile.getContext('2d')
 g.scale(u,u);g.translate(90,81)
 for(let i=0;i<9400;i++){
  const x=rnd()*180-90,y=rnd()*152-81
  if(abs(x)<44&&y>-34.8&&y<25)continue
  const shrub=i%4===0
  trees.push([x,y,shrub?.51+rnd()*.52:1.36+rnd()*1.39,shrub?3+i%3:rnd()<.1?2:rnd()<.22?1:0])
 }
 trees.sort((a,b)=>a[1]-b[1])
 for(const [x,y,h,k] of trees)prop(g,k,x,y,h)
 return tile
}
export function park(){
 const base=landscape()
 let fringe
 return (g,t,player,hit,bounds)=>{
  g.drawImage(base,-45,-36,90,62)
  const {a,d,e:originX,f:originY}=g.getTransform()
  if(originX<47*a||originY<38*d||g.canvas.width-originX<47*a||g.canvas.height-originY<29*d){
   fringe??=outskirts()
   g.drawImage(fringe,-90,-81,180,152)
  }
  const G=brush(g),{at,e,b,l,p,restore,star}=G
  prop(g,9,-4.84,-7.52*Z,4.23)
  prop(g,10,4.97,-7.53*Z,3.66)
  hit(6,-4.84,-7.314,2.063,2.09);hit(7,4.97,-7.404,2.03,1.989)
  e(11.647,-25.33*Z,3.28,1.573,'#4ed5e5',cream,.173)
  b(9.25,-19,.99,.733,.08,gold,bark,.054)
  animal(g,'Pig',10.11,-19.017,.0092,t);animal(g,'Penguin',12.872,-18.374,.0114,t,{flip:true})
  hit(9,11.647,-19.35,3.226,1.81);hit(8,.3,-18.16*Z,.95,.95)
  for(const q of allResidents){
   let {name,x,z,j,span}=q,y=z*Z
   if(!bounds(x,y))continue
   const [w,h]=dimensions(name),sc=span/max(w,h)
   const phase=j*1.611,pace=t*.776+phase,wander=sin(pace)*.194
   const activity=max(0,cos(1.64*pace))**8
   const flip=(x>0&&name!=='Rabbit')||j===1
   animal(g,name,x+wander,y,sc,t,{phase,action:activity*.641,walk:abs(cos(pace))*.321,flip})
   hit('species',x+wander,y-h*sc*.51,max(.735,w*sc*.535),max(.76,h*sc*.544),q)
  }
  for(let i=0;i<places.length;i++){
   const [,,x,z]=places[i];hit('place',x,z*Z-.204,.704,.8,i)
  }
  for(const i of [-1,1])hit('sign',i*4.328,.59,.616,.62,i>0?1:0)
  for(const [node] of stations){
   const [x,z]=nodes[node];if(node!=='gate')hit('bus',x+.7,z*Z-.586,.406,.463)
  }
  at(0,-.023,.0113)
  e(0,0,115,63,'#cf934b',bark,4);e(0,-11,112,59,'#77e3e9',cream,12)
  e(0,-9,82,35,null,'#b4ffff',2.8)
  b(-14,-65,28,64,6,'#f4ab52',bark,3)
  e(0,-56,51,21,'#59d9ec',cream,7)
  for(let j=0;j<12;j++){
   const u=(t*.65+j/12)%1,d=j%2?1:-1
   e(u*82*d,-56+51*u-222*u*(1-u),4,6,'#b3fafd',sea,1.22)
  }
  star(0,-78,17,gold,bark,2.38);restore()
  arch(G,-.92,8.995*Z,.0167,t)
  hit('gate',-.92,5.892,1.912,1.014)
  const {x,z,busX,busZ,onBus,walking}=player
  prop(g,11,busX,busZ*Z,1.125);hit('bus',busX,busZ*Z-.318,.814,.495,0)
  if(!onBus)explorer(G,x,z*Z,.0187,t,walking)
 }
}
