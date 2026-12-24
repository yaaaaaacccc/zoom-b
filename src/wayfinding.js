import {brush,clamp,sin,cos} from './ink.js'
import {nodes,dist} from './data.js'
import {choices,halfWay} from './maze.js'

function path(g,project,lane,color,width,dash=[]){
 g.lineWidth=width;g.strokeStyle=color;g.setLineDash(dash)
 g.beginPath()
 lane.path.forEach((id,i)=>{
  const p=project(...nodes[id])
  if(i)g.lineTo(...p)
  else g.moveTo(...p)
 })
 g.stroke();g.setLineDash([])
}
export function paintRoute(g,project,game,guide,pos,player,t,k,spots){
 const {l,star,e,b,at,restore}=brush(g)
 g.save()
 for(const lane of game.trail)path(g,project,lane,'#047967a8',clamp(k*.16,3,8),[2,9])
 for(const edge of game.barriers){
  const [x,z,a]=halfWay(edge),[X,Y]=project(x,z)
  at(X,Y,clamp(k*.022,.48,1.4),a)
  b(-24,-5,48,12,4,'#572b2670')
  b(-24,-7,48,12,4,'#e05739','#fff3d9',2)
  for(let i=-1;i<=1;i++)l(i*13-2,2,i*13+2,-4,4,'#fff3d9')
  restore()
 }
 if(guide){
  path(g,project,guide,'#0c836a',11)
  path(g,project,guide,'#ffda48',6,[2,10])
 }
 const target=game.goals[game.step]
 if(target){
  const [x,y]=project(...nodes[target.node])
  e(x,y,16,6,'#413b1955')
  star(x,y-16+sin(t*4)*4,21,'#ffbb12','#88511b',5);star(x,y-16+sin(t*4)*4,21,'#ffcb18','#fff',3)
 }
 const [x,y]=project(player.x,player.z)
 e(x,y,clamp(k*.68,11,36),clamp(k*.26,5,12),null,'#047962',4)
 if(!player.walking&&target)for(const lane of choices(pos,game)){
  const [u,v]=project(...nodes[lane.path[1]])
  const a=Math.atan2(v-y,u-x)
  const r=clamp(k*2.07,57,108),X=x+cos(a)*r,Y=y+sin(a)*r
  spots.push({X,Y,lane})
  at(X,Y,1,a);e(0,2,20,20,'#104b3c61')
  e(0,0,19,19,guide===lane?'#ffc73d':'#007f68','#fff',2.6)
  const c=guide===lane?'#674100':'#fff'
  l(-8,0,8,0,3.4,c);l(1,-7,8,0,3.4,c);l(1,7,8,0,3.4,c)
  restore()
 }
 g.restore()
}
export function roadTouch(project,x,y,game,pos,spots){
 const p=spots.find(p=>Math.hypot(p.X-x,p.Y-y)<26)
 if(p)return p.lane
 let best=40,turn
 for(const lane of choices(pos,game))for(let i=1;i<lane.path.length;i++){
  const [a,b]=project(...nodes[lane.path[i-1]]),[c,d]=project(...nodes[lane.path[i]])
  const dx=c-a,dy=d-b,u=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy))
  const delta=dist([x,y],[a+dx*u,b+dy*u])
  if(delta<best){best=delta;turn=lane}
 }
 return turn
}
