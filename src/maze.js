import {nodes,edges,zones,dist} from './data.js'
import {random} from './ink.js'

// A player chooses at a junction or a named stop. A bend is part of that walk.
export const bearing=([x,z],[u,v])=>Math.atan2(u-x,z-v)
export const signed=a=>Math.atan2(Math.sin(a),Math.cos(a))
const stop=n=>edges[n].length!==2||!/^\d+$/.test(n)
const stops=Object.keys(nodes).filter(stop)
const links=[]
export const turns=Object.fromEntries(stops.map(from=>[from,edges[from].map(node=>{
 const path=[from,node]
 while(!stop(path.at(-1)))path.push(edges[path.at(-1)].find(n=>n!==path.at(-2)))
 const to=path.at(-1),key=[from,to].sort().join('/')
 const turn={from,to,path,key,angle:bearing(nodes[from],nodes[node])}
 if(from<to)links.push(turn)
 return turn
})]))

export function choices(from,game){
 return turns[from].filter(a=>!game?.closed.has(a.key))
}
export function solveRoad(from,to,game){
 const q=[{at:from,path:[]}],seen=new Set([from])
 for(const {at,path} of q){
  if(at===to)return path
  for(const lane of choices(at,game))if(!seen.has(lane.to)){
   seen.add(lane.to);q.push({at:lane.to,path:[...path,lane]})
  }
 }
 throw new Error('No trail to '+to)
}
const stopsWithAnimals=[
 ['pets',0,0],['bird',1,0],['west',2,0],['north',3,0],['east',4,0],['lake',5,0],
 ['hill',1,4],['plain',2,2],['woods',1,2],['tiger',3,1],['bear',3,2],['wolf',3,3],
 ['red',4,1],['koala',4,2],['seal',5,1],['swan',5,3],['duck',0,4],['farm',0,2],
 ['qinling',4,10],['dolphin',5,2],['rain',1,9],['alpaca',0,3],['pool',2,3]
].map(([node,z,i])=>({node,row:zones[z].animals[i]}))
export function roadGame(start,seed){
 const rnd=random(seed),parent=new Map(stops.map(k=>[k,k]))
 function root(k){while(parent.get(k)!==k)k=parent.get(k);return k}
 // Keep a spanning tree and a few alternate paths. No animal is cut off.
 const closed=new Set()
 const ranked=links.map(lane=>({lane,rank:rnd()+.02*dist(nodes[lane.from],nodes[lane.to])})).sort((a,b)=>a.rank-b.rank)
 for(const {lane:{from,to,key}} of ranked){
  const a=root(from),b=root(to)
  if(a!==b)parent.set(a,b)
  else if(rnd()<.78)closed.add(key)
 }
 const game={closed,barriers:links.filter(a=>closed.has(a.key)),goals:[],step:0,trail:[],hint:false}
 let at=start
 for(let i=0;i<3;i++){
  const possible=stopsWithAnimals.filter(p=>p.node!==start&&!game.goals.includes(p))
  const ranked=possible.map(p=>{
   const len=solveRoad(at,p.node,game).length
   return {p,score:Math.abs(len-(3+i))*.82+rnd()*2.6+(len<2?6:0)}
  }).sort((a,b)=>a.score-b.score)
  game.goals.push(ranked[0].p);at=ranked[0].p.node
 }
 return game
}
export function advance(game,lane){
 if(game.closed.has(lane.key))throw Error('Closed trail')
 game.trail.push(lane)
 const reached=game.goals[game.step]?.node===lane.to
 if(reached)game.step++
 return reached
}
export function halfWay({path},fraction=.5){
 const lengths=path.slice(1).map((v,i)=>dist(nodes[path[i]],nodes[v]))
 let d=lengths.reduce((a,b)=>a+b,0)*fraction
 for(const [i,len] of lengths.entries()){
  const a=nodes[path[i]],b=nodes[path[i+1]]
  if(d<=len)return [a[0]+(b[0]-a[0])*d/len,a[1]+(b[1]-a[1])*d/len,bearing(a,b)]
  d-=len
 }
 return [...nodes[path.at(-1)],bearing(nodes[path.at(-2)],nodes[path.at(-1)])]
}
