import {nodes,roads,zones,places,stations,shows} from './data.js'
import {sites,waterways,ponds,bridges,terraces,scenicLandmarks,mazeSite,theatre} from './trails.js'
import {halfWay} from './maze.js'

// World bounds and grid resolution for SDF walkability, water, elevation & A* pathfinding.
export const WORLD_MIN_X=-50,WORLD_MAX_X=50
export const WORLD_MIN_Z=-46,WORLD_MAX_Z=32
export const GRID_STEP=0.5
export const GRID_W=Math.round((WORLD_MAX_X-WORLD_MIN_X)/GRID_STEP)
export const GRID_H=Math.round((WORLD_MAX_Z-WORLD_MIN_Z)/GRID_STEP)

function segDistSq(px,pz,ax,az,bx,bz){
 const dx=bx-ax,dz=bz-az
 const len2=dx*dx+dz*dz
 if(len2<1e-8)return (px-ax)**2+(pz-az)**2
 const t=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/len2))
 return (px-ax-dx*t)**2+(pz-az-dz*t)**2
}

export function createWorldField(){
 const total=GRID_W*GRID_H
 const walkDist=new Float32Array(total)
 const waterDist=new Float32Array(total)
 const elev=new Float32Array(total)
 const onBridge=new Uint8Array(total)
 const biome=new Uint8Array(total) // 0:grass 1:savanna 2:bamboo 3:polar 4:rainforest 5:plaza 6:coast
 const walkable=new Uint8Array(total)

 // Precompute road & waterway polyline segments
 const roadSegs=[]
 for(const row of roads){
  for(let i=1;i<row.length;i++){
   const [ax,az]=nodes[row[i-1]],[bx,bz]=nodes[row[i]]
   roadSegs.push([ax,az,bx,bz])
  }
 }
 const waterSegs=[]
 for(const line of waterways){
  for(let i=1;i<line.length;i++){
   waterSegs.push([line[i-1][0],line[i-1][1],line[i][0],line[i][1]])
  }
 }

 // Plazas & open walkable pads
 const plazas=[
  {type:'rect',x0:-4.4,z0:-4.2,x1:4.4,z1:11.2}, // Central plaza & South Gate avenue
  {type:'circle',x:-4.87,z:-7.4,r:2.6},
  {type:'circle',x:4.97,z:-7.4,r:2.6},
  {type:'circle',x:.3,z:-18.16,r:2.6},
  {type:'circle',x:11.65,z:-23.0,r:2.8},
  {type:'circle',x:11.0,z:-29.6,r:2.7},
  {type:'circle',x:6.0,z:-36.2,r:2.5},
  {type:'circle',x:16.8,z:-37.5,r:2.3},
  {type:'circle',x:-9.5,z:-34.5,r:2.4},
  {type:'circle',x:-36.2,z:-7.2,r:2.5},
  {type:'circle',x:38.8,z:3.5,r:2.6},
  {type:'circle',x:-16.5,z:19.8,r:2.7},
  {type:'circle',x:15.5,z:20.5,r:2.7},
  {type:'circle',x:-.92,z:10.4,r:2.4},
  {type:'circle',x:-.9,z:16.9,r:2.4}
 ]
 for(const z of zones)if(nodes[z.node])plazas.push({type:'circle',x:nodes[z.node][0],z:nodes[z.node][1],r:1.75})
 for(const s of sites)if(nodes[s.node])plazas.push({type:'circle',x:nodes[s.node][0],z:nodes[s.node][1],r:1.55})
 for(const [id] of stations)if(nodes[id])plazas.push({type:'circle',x:nodes[id][0],z:nodes[id][1],r:1.65})
 for(const p of places)plazas.push({type:'circle',x:p[2],z:p[3],r:1.55})
 for(const lm of scenicLandmarks)plazas.push({type:'circle',x:lm.x,z:lm.z,r:2.2})
 for(const sh of shows)if(nodes[sh.node])plazas.push({type:'circle',x:nodes[sh.node][0],z:nodes[sh.node][1],r:2.0})
 plazas.push({type:'circle',x:nodes[mazeSite.node][0],z:nodes[mazeSite.node][1],r:2.2})
 plazas.push({type:'circle',x:nodes[theatre.node][0],z:nodes[theatre.node][1],r:2.2})

 // Bridge rotated boxes
 const bridgeBoxes=bridges.map(b=>{
  const cs=Math.cos(b.angle),sn=Math.sin(b.angle)
  return {...b,cs,sn,halfLen:b.len*.56,halfW:b.w*.55}
 })

 for(let gz=0;gz<GRID_H;gz++){
  const z=WORLD_MIN_Z+(gz+.5)*GRID_STEP
  for(let gx=0;gx<GRID_W;gx++){
   const x=WORLD_MIN_X+(gx+.5)*GRID_STEP
   const idx=gz*GRID_W+gx

   // 1. Road distance
   let minR2=Infinity
   for(const [ax,az,bx,bz] of roadSegs){
    const d2=segDistSq(x,z,ax,az,bx,bz)
    if(d2<minR2)minR2=d2
   }
   const minR=Math.sqrt(minR2)
   let wd=minR-1.02

   // Plazas expand walkability
   let inPlaza=false
   for(const p of plazas){
    let pd
    if(p.type==='rect'){
     const cx=Math.max(p.x0,Math.min(p.x1,x)),cz=Math.max(p.z0,Math.min(p.z1,z))
     pd=Math.hypot(x-cx,z-cz)
     if(x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1)pd=-Math.min(x-p.x0,p.x1-x,z-p.z0,p.z1-z)
    }else{
     pd=Math.hypot(x-p.x,z-p.z)-p.r
    }
    if(pd<wd)wd=pd
    if(pd<=0)inPlaza=true
   }

   // Central fountain basin obstacle
   const fountainDist=Math.hypot(x,z)
   if(fountainDist<1.45)wd=Math.max(wd,1.45-fountainDist)

   // 2. Water SDF
   let minW2=Infinity
   for(const [ax,az,bx,bz] of waterSegs){
    const d2=segDistSq(x,z,ax,az,bx,bz)
    if(d2<minW2)minW2=d2
   }
   let wtd=Math.sqrt(minW2)-0.88
   for(const [px,pz,rx,rz] of ponds){
    const nd=Math.hypot((x-px)/rx,(z-pz)/rz)-1
    const approx=nd*Math.min(rx,rz)
    if(approx<wtd)wtd=approx
   }

   // 3. Elevation & Bridges
   let h=0
   for(const [tx,tz,rx,rz,th] of terraces){
    const d=Math.hypot((x-tx)/rx,(z-tz)/rz)
    if(d<1){
     const k=Math.min(1,(1-d)*2.2)
     h=Math.max(h,th*k)
    }
   }
   let br=0,brElev=0
   for(const b of bridgeBoxes){
    const dx=x-b.x,dz=z-b.z
    const lx=dx*b.cs+dz*b.sn,lz=-dx*b.sn+dz*b.cs
    if(Math.abs(lx)<=b.halfLen&&Math.abs(lz)<=b.halfW){
     br=1
     const u=1-Math.abs(lx)/b.halfLen
     brElev=Math.max(brElev,0.42*Math.sin(Math.min(1,u*1.2)*Math.PI*0.5))
     wd=Math.min(wd,-0.4)
    }
   }
   // Paved road causeways & pier decks keep water passable along their narrow deck
   const onCauseway=minR<=0.62||inPlaza
   if(wtd<=0&&!br&&!onCauseway)h=Math.min(h,-0.15)
   else if(br)h=Math.max(h,brElev)
   else if(wtd<=0&&onCauseway)h=Math.max(h,0.08)

   // 4. Biome classification
   let bm=0
   if(inPlaza&&Math.abs(x)<5.2&&z>-5&&z<12)bm=5
   else if(x<-13&&z<2&&z>-21)bm=1 // Savanna
   else if(x>6&&z<-12)bm=2 // Bamboo / Qinling
   else if(x>7&&z>-6&&z<14)bm=3 // Polar / Lake
   else if(x<-16&&z>=2)bm=4 // Rainforest
   else if(x>27)bm=6 // Coast / Coral bay

   walkDist[idx]=wd
   waterDist[idx]=wtd
   elev[idx]=h
   onBridge[idx]=br
   biome[idx]=bm
   walkable[idx]=(wd<=0&&(wtd>0.05||br===1||onCauseway))?1:0
  }
 }

 let activeBarriers=[]
 function setBarriers(barriers=[]){
  activeBarriers=barriers.map(gate=>{
   const [bx,bz,angle]=halfWay(gate)
   return {x:bx,z:bz,angle,r:1.15}
  })
 }

 const toGrid=(x,z)=>[
  Math.max(0,Math.min(GRID_W-1,Math.floor((x-WORLD_MIN_X)/GRID_STEP))),
  Math.max(0,Math.min(GRID_H-1,Math.floor((z-WORLD_MIN_Z)/GRID_STEP)))
 ]

 function isBlockedByBarrier(x,z){
  for(const b of activeBarriers){
   if((x-b.x)**2+(z-b.z)**2<b.r*b.r)return true
  }
  return false
 }

 function sample(x,z){
  const [gx,gz]=toGrid(x,z)
  const idx=gz*GRID_W+gx
  return {
   walkDist:walkDist[idx],
   waterDist:waterDist[idx],
   elev:elev[idx],
   onBridge:onBridge[idx]===1,
   biome:biome[idx],
   walkable:walkable[idx]===1&&!isBlockedByBarrier(x,z)
  }
 }

 function canStand(x,z){
  if(x<WORLD_MIN_X+1||x>WORLD_MAX_X-1||z<WORLD_MIN_Z+1||z>WORLD_MAX_Z-1)return false
  return sample(x,z).walkable
 }

 // Smooth SDF collision & wall-sliding
 function resolveMove(x,z,dx,dz){
  const nx=x+dx,nz=z+dz
  if(canStand(nx,nz))return [nx,nz,true]
  // Try axis slide and iso-axis slides
  if(canStand(nx,z))return [nx,z,true]
  if(canStand(x,nz))return [x,nz,true]
  // Try angled tangent nudges along the SDF boundary
  const len=Math.hypot(dx,dz)
  if(len>1e-5){
   const base=Math.atan2(dz,dx)
   for(const off of [0.45,-0.45,0.9,-0.9,1.35,-1.35]){
    const tx=x+Math.cos(base+off)*len*0.82
    const tz=z+Math.sin(base+off)*len*0.82
    if(canStand(tx,tz))return [tx,tz,true]
   }
  }
  return [x,z,false]
 }

 function nearestWalkable(tx,tz,maxRadius=12){
  const [cx,cz]=toGrid(tx,tz)
  if(canStand(tx,tz))return [cx,cz]
  const maxStep=Math.ceil(maxRadius/GRID_STEP)
  let best=null,bestD2=Infinity
  for(let r=1;r<=maxStep;r++){
   for(let dz=-r;dz<=r;dz++){
    for(let dx=-r;dx<=r;dx++){
     if(Math.abs(dx)!==r&&Math.abs(dz)!==r)continue
     const gx=cx+dx,gz=cz+dz
     if(gx<0||gx>=GRID_W||gz<0||gz>=GRID_H)continue
     const wx=WORLD_MIN_X+(gx+.5)*GRID_STEP,wz=WORLD_MIN_Z+(gz+.5)*GRID_STEP
     if(canStand(wx,wz)){
      const d2=dx*dx+dz*dz
      if(d2<bestD2){bestD2=d2;best=[gx,gz]}
     }
    }
   }
   if(best)return best
  }
  return null
 }

 // Fast 8-direction A* pathfinding on the walkable SDF grid
 function findPath(sx,sz,tx,tz){
  const startCell=nearestWalkable(sx,sz,6)
  const goalCell=nearestWalkable(tx,tz,10)
  if(!startCell||!goalCell)return []
  const [sGx,sGz]=startCell,[gGx,gGz]=goalCell
  const startIdx=sGz*GRID_W+sGx,goalIdx=gGz*GRID_W+gGx
  if(startIdx===goalIdx)return [[WORLD_MIN_X+(gGx+.5)*GRID_STEP,WORLD_MIN_Z+(gGz+.5)*GRID_STEP]]

  const gScore=new Float32Array(total).fill(Infinity)
  const cameFrom=new Int32Array(total).fill(-1)
  const closed=new Uint8Array(total)
  gScore[startIdx]=0

  // Lightweight binary min-heap
  const heap=[startIdx],fScore=new Float32Array(total).fill(Infinity)
  fScore[startIdx]=Math.hypot(gGx-sGx,gGz-sGz)

  const push=idx=>{
   heap.push(idx)
   let i=heap.length-1
   while(i>0){
    const p=(i-1)>>1
    if(fScore[heap[p]]<=fScore[heap[i]])break
    ;[heap[p],heap[i]]=[heap[i],heap[p]];i=p
   }
  }
  const pop=()=>{
   const top=heap[0],last=heap.pop()
   if(heap.length){
    heap[0]=last
    let i=0
    for(;;){
     let l=i*2+1,r=l+1,m=i
     if(l<heap.length&&fScore[heap[l]]<fScore[heap[m]])m=l
     if(r<heap.length&&fScore[heap[r]]<fScore[heap[m]])m=r
     if(m===i)break
     ;[heap[i],heap[m]]=[heap[m],heap[i]];i=m
    }
   }
   return top
  }

  const dirs=[[-1,0,1],[1,0,1],[0,-1,1],[0,1,1],[-1,-1,1.414],[1,-1,1.414],[-1,1,1.414],[1,1,1.414]]
  let found=false,steps=0
  while(heap.length&&steps++<12000){
   const cur=pop()
   if(cur===goalIdx){found=true;break}
   if(closed[cur])continue
   closed[cur]=1
   const cx=cur%GRID_W,cz=(cur/GRID_W)|0
   for(const [ox,oz,cost] of dirs){
    const nx=cx+ox,nz=cz+oz
    if(nx<0||nx>=GRID_W||nz<0||nz>=GRID_H)continue
    const nIdx=nz*GRID_W+nx
    if(closed[nIdx]||walkable[nIdx]===0)continue
    if(activeBarriers.length&&isBlockedByBarrier(WORLD_MIN_X+(nx+.5)*GRID_STEP,WORLD_MIN_Z+(nz+.5)*GRID_STEP))continue
    // Prevent diagonal corner cutting across walls
    if(ox!==0&&oz!==0&&(walkable[cz*GRID_W+nx]===0||walkable[nz*GRID_W+cx]===0))continue
    const ng=gScore[cur]+cost
    if(ng<gScore[nIdx]){
     cameFrom[nIdx]=cur
     gScore[nIdx]=ng
     fScore[nIdx]=ng+Math.hypot(gGx-nx,gGz-nz)
     push(nIdx)
    }
   }
  }
  if(!found)return []
  const raw=[]
  let c=goalIdx
  while(c!==-1&&c!==startIdx){
   const gx=c%GRID_W,gz=(c/GRID_W)|0
   raw.push([WORLD_MIN_X+(gx+.5)*GRID_STEP,WORLD_MIN_Z+(gz+.5)*GRID_STEP])
   c=cameFrom[c]
  }
  raw.reverse()
  // Thin out collinear points
  const out=[]
  for(let i=0;i<raw.length;i++){
   if(i===0||i===raw.length-1||i%2===0)out.push(raw[i])
  }
  return out
 }

 return {sample,canStand,resolveMove,findPath,setBarriers,nearestWalkable}
}
