import {zones,roads,nodes,stations} from './data.js'
import {waterways,ponds,sites,outdoor,mazeSite,theatre} from './trails.js'
export function minimap(){
 const line=pts=>'<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'
 const coords=([...zones,mazeSite,theatre,...sites]).map(s=>[s.x,s.z])
 return '<svg id="miniMap" viewBox="-44 -43 92 70" preserveAspectRatio="xMidYMid meet"><rect x="-48" y="-47" width="100" height="78" fill="#8bc95a"/><path d="M-43 -31L-22 -26L-12 -10L-20 -3L-43 -5Z" fill="#e6c762"/><g stroke="#249dcc" stroke-width="1.6" fill="none">'+waterways.map(line).join('')+'</g>'+ponds.map(([x,y,w,h])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="#2dbbeb"/>').join('')+'<g fill="none" stroke="#fff5c6" stroke-linecap="round" stroke-linejoin="round" stroke-width=".99">'+roads.map(ids=>line(ids.map(id=>nodes[id]))).join('')+'</g>'+coords.map(([x,z])=>'<circle cx="'+x+'" cy="'+z+'" r="1.02" fill="#33805b"/>').join('')+stations.map(([id])=>'<circle cx="'+nodes[id][0]+'" cy="'+nodes[id][1]+'" r="1.05" fill="#177ab6"/>').join('')+'<circle id="goalDot" r="2.7" fill="#ffbd16" stroke="#feffff" stroke-width="1" visibility="hidden"/><rect id="viewport" fill="#ffffff32" rx="1" stroke="#fff" stroke-width="1.15"/><path id="sightCone" d="M0 0 L-5.1 -8 A10 10 0 0 1 5.1 -8 Z" fill="#015d5a" stroke="white" stroke-width=".68" visibility="hidden"/><circle id="where" cx="-1" cy="10" r="2.05" fill="#ff4a31" stroke="#fff" stroke-width=".9"/></svg>'
}
export function lookup(parent,index){
 const site=sites.find(s=>s.parent===parent&&s.index===index)
 const entry=outdoor.find(([z,i])=>z===parent&&i===index)
 const v=site||(entry?{x:entry[2],z:entry[3],node:entry[4]}:zones[parent])
 return {...v,parent,index,name:zones[parent].animals[index][0],cn:zones[parent].animals[index][1]}
}
