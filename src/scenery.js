import {clamp,random} from './ink.js'
import {nodes,roads} from './data.js'
import {ponds} from './trails.js'

let trees,people
export let sky
export async function loadScenery(){
 trees=new Image();people=new Image();sky=new Image()
 const [grove,visitors,panorama]=await Promise.all([import('../art/grove.png'),import('../art/visitors.png'),import('../art/gardens.png')])
 trees.src=grove.default;people.src=visitors.default;sky.src=panorama.default
 await Promise.all([trees.decode(),people.decode(),sky.decode()])
}
const frames=[
 [1,0,511,386],[554,0,959,390],[1020,0,1536,386],
 [2,406,507,647],[518,390,1017,645],[1020,423,1536,644],
 [7,712,495,1000],[497,711,1047,969],[1059,657,1529,1022],
 [56,0,463,455],[486,0,1028,444],[1030,103,1536,434],
 [96,463,421,1015],[579,451,952,1018],[1181,454,1393,1022]
]
export function propWidth(k,h){
 const [x,y,r,b]=frames[k];return h*(r-x)/(b-y)
}
export function prop(g,k,x,y,h,shadow=true){
 const [u,v,r,b]=frames[k],w=propWidth(k,h)
 if(shadow){
  g.save();g.translate(x,y);g.scale(w*.55,h*.074)
  const tint=g.createRadialGradient(0,0,0,0,0,1)
  tint.addColorStop(0,'rgba(32,44,16,.52)');tint.addColorStop(1,'rgba(32,44,16,0)')
  g.fillStyle=tint;g.fillRect(-1,-1,2,2);g.restore()
 }
 g.drawImage(k<9?trees:people,u,v,r-u,b-v,x-w/2,y-h,w,h)
}
const sections=roads.flatMap(row=>row.slice(1).map((to,i)=>[nodes[row[i]],nodes[to]]))
export function nearRoad(x,z,margin){
 return sections.some(([[a,b],[c,d]])=>{
  const dx=c-a,dz=d-b,k=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))
  return (x-a-dx*k)**2+(z-b-dz*k)**2<margin*margin
 })
}
export function planting(residents){
 const rnd=random(709),items=[]
 for(let k=0;k<2700;k++){
  const x=rnd()*90-45,z=rnd()*79-46
  const shrub=k%3===0
  if(nearRoad(x,z,shrub?1.28:2.15)||Math.abs(x)<7&&z<11&&z>-12)continue
  if(residents.some(v=>Math.hypot(x-v.x,z-v.z)<(shrub?1.28:2.64)))continue
  if(ponds.some(([a,b,w,h])=>((x-a)/w)**2+((z-b)/h)**2<1.1))continue
  if((x-11.6)**2+(z+25.3)**2<13)continue
  items.push({x,z,k:shrub?3+(k%7)%3:rnd()<.115?2:rnd()<.2?1:0,h:shrub?.34+rnd()*.62:2.46+rnd()*2.68})
 }
 return items
}
