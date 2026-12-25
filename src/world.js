import {bearing,choices,signed,turns} from './maze.js'
import {roadTouch,paintRoute} from './wayfinding.js'
import {brush,cos,sin,PI,max,min,abs,clamp} from './ink.js'
import {nodes,zones,dist,route,places} from './data.js'
import {venues,allResidents} from './map.js'
import {scenicLandmarks,theatre} from './trails.js'
import {animal,dimensions} from './animals.js'
import {playStage,createRoom} from './stage.js'
import {createWorldField,WORLD_MIN_X,WORLD_MAX_X,WORLD_MIN_Z,WORLD_MAX_Z} from './sdfField.js'
import {createPixelWorld,worldToIso,isoToWorld,ELEV_Y} from './pixelWorld.js'
import landscape from '../art/landscapes.png'
export {venues}

const photos=new Image()
photos.fetchPriority='low'
photos.src=landscape

const backdrop=(g,W,H,index,name)=>{
 if(index===7){
  const {p,b,star}=brush(g)
  g.fillStyle='#3b1e51';g.fillRect(0,0,W,H)
  for(let i=0;i<31;i++){
   const x=W*(.112+sin(28*i)*.388+.382)
   star(x,H*(.145+.546*(cos(6*i)+1)*.5),4+i%5,'#fdd68f')
  }
  for(let k=0;k<2;k++){
   g.save()
   if(k){g.translate(W,0);g.scale(-1,1)}
   g.scale(W/1000,H/640)
   for(let i=0;i<4;i++){
    g.save();g.translate(-37*i,0)
    p('M0 0H290Q280 180 137 287Q87 398 147 581L0 603Z',i%2?'#d82f49':'#ab2245','#792044',5)
    g.restore()
   }
   b(-10,294,135,35,12,'#ffbe3e')
   g.restore()
  }
  g.fillStyle='#76363a';g.fillRect(0,H*.775,W,H*.225)
  return
 }
 const panel=index===2?1:index===4||index===1?2:index===5&&!['Frog','Crocodile','Chinese alligator','Otter','Axolotl'].includes(name)?3:0
 g.fillStyle=panel===3?'#beeaf4':'#afda6d';g.fillRect(0,0,W,H)
 if(photos.naturalWidth>0){
  const w=photos.naturalWidth/2,h=photos.naturalHeight/2
  const q=max(W/(w-10),H/(h-10)),sw=W/q,sh=H/q
  g.drawImage(photos,w*(panel%2)+(w-sw)*.5,h*(panel>>1)+(h-sh)*.668,sw,sh,0,0,W,H)
 }
 if(index===5&&['Dolphin','Whale','Swan','Turtle','Axolotl','Crocodile','Chinese alligator','Otter'].includes(name)){
  const {e}=brush(g)
  e(W*.5,H*.844,W*.74,H*.215,'#36bdcece','#98e6f3',6)
  for(let i=0;i<34;i++)e(W*(.5+.49*sin(i*1.9)),H*(.795+.099*cos(i*4)),W*.016,2,'#ccfffd90')
 }
}

function lesson(g,W,H,room,t,hit,cursor){
 const {list,guess,target,show,elapsed,action,chewing,portrait}=room.lesson
 const {e,at,restore,l,star}=brush(g)
 for(const [j,n] of list.entries()){
  const [w,h]=dimensions(n)
  const size=guess?min(W*.246/w,H*.31/h):min(W*(portrait?.726:.652)/w,H*(portrait?.41:.513)/h,room.camera?min(W*.94,H*.933)*.61/h:Infinity)
  const center=guess?W/2+(j-1)*W*.27:W/2
  const win=j===show||elapsed>6&&j===target&&show<0
  const active=guess?win?max(0,sin(t*3.5))*.74:0:action
  const x=center+sin(t*1.418+j)*size*1.5
  const y=guess?H*.612-(win?H*.071:0):H*(room.camera?.5:.49)+size*h*.5
  const posx=cursor.x==null?0:clamp((cursor.x-x)/(W*.34),-1,1),posy=cursor.y==null?0:clamp((cursor.y-y+h*size*.55)/(H*.335),-1,1)
  animal(g,n,x,y,size,t,{look:posx,up:posy,action:active,chew:guess?0:chewing})
  if(!guess){
   room.food=[x+(['Giraffe','Elephant','Hippo','Zebra','Pig','Cow','Pony','Crocodile','Chinese alligator','Lion','Tiger','Sika deer','Milu deer','Deer','Takin','Camel','Leopard','Cheetah','Wolf','Fox','Sheep','Alpaca','Goat'].includes(n)?w*size*.17:0),y-h*size*.557]
   if(chewing>.2)for(let i of [-1,1])star(x+i*w*size*.42,y-h*size*.863,14*chewing,'#ffd12f','#ffeeb9',2)
  }
  hit('animal',x,y-h*size*.46,max(37,w*size*.52),max(39,h*size*.563),j)
  if(guess){
   const f=min(W/1400,H/700)
   at(center,H*.624,f)
   for(let k=-3;k<=3;k++){e(k*32,0,37,27+12*cos(k*3+j),k%2?'#62b837':'#4b9a47','#347438',3);e(k*32-6,-12,19,8,'#a2de57')}
   restore()
   hit('bush',center,H*.624,118*f,43*f,j)
  }
 }
 if(!guess){
  for(let j=0;j<2;j++){
   let x=W*(.5+(j?1:-1)*(.32+.043*sin(t*1.037+j))),y=H*(.36+.073*cos(t*1.382+j*5))
   at(x,y,clamp(W/1050,.54,1.26),.42*sin(t*2.1+j))
   for(const i of [-1,1]){
    at(0,0,i*(.62+.3*sin(t*16+j)),0,1)
    e(9,-6,9,12,j?'#ffab32':'#8beaff','#804531',2,.723);e(7,6,7,7,j?'#ffe267':'#3989d1','#804531',2)
    restore()
   }
   l(0,5,0,-6,3,'#502c33');restore()
  }
 }
}

export function world(canvas,touch){
 const g=canvas.getContext('2d',{alpha:false})
 const field=createWorldField()
 const renderPixelWorld=createPixelWorld(field)

 let walking=true,yaw=0,aim=0,trial=null,guide=null
 const cone=document.getElementById('sightCone'),goalMarker=document.getElementById('goalDot'),nav=document.getElementById('journey')
 const spots=[],marker=document.getElementById('where'),scope=document.getElementById('viewport')
 const pins=[...document.querySelectorAll('.pin')]

 const cam={x:nodes.gate[0],z:nodes.gate[1],elev:0,zoom:2.0}
 const goal={...cam}

 let W=800,H=600,pixel=1,index=-1,room,update,travel=null,now=0,last=0,waypoint='gate',enter=false,transition
 const player={x:nodes.gate[0],z:nodes.gate[1],busX:2.09,busZ:7.953,dir:4,moving:false,happy:false,onBus:false}
 let full=false,labelsKey='',pathQueue=[],walkTarget=null,pendingAction=null,nearTarget=null
 let onNearCb=null,onGoalReachCb=null
 const joy={active:false,sx:0,sy:0},keys=new Set()
 const cursor={},pts=new Map(),hot=[]

 function hit(type,x,y,w,h,item=0){
  hot.push({type:typeof type==='number'?'zone':type,x,y,w,h,item:typeof type==='number'?type:item})
 }

 function frame(){
  W=canvas.clientWidth;H=canvas.clientHeight
  pixel=min(devicePixelRatio,2,2600/max(W,H));canvas.width=W*pixel;canvas.height=H*pixel
  if(index<0){if(full)fit();else limit()}
  labelsKey=''
 }

 const minZoom=()=>max(.38,min(.75,min(W/2100,H/1150)))
 const isoProject=(x,z)=>{
  const e=field.sample(x,z).elev
  const [ix,iy]=worldToIso(x,z,e)
  const [cx,cy]=worldToIso(cam.x,cam.z,cam.elev)
  return [(ix-cx)*cam.zoom+W*.5,(iy-cy)*cam.zoom+H*.5]
 }
 const screenToWorld=(sx,sy)=>{
  const [cx,cy]=worldToIso(cam.x,cam.z,cam.elev)
  const ix=(sx-W*.5)/cam.zoom+cx
  const iy=(sy-H*.5)/cam.zoom+cy
  let [wx,wz]=isoToWorld(ix,iy)
  for(let i=0;i<2;i++){
   const e=field.sample(clamp(wx,WORLD_MIN_X,WORLD_MAX_X),clamp(wz,WORLD_MIN_Z,WORLD_MAX_Z)).elev
   ;[wx,wz]=isoToWorld(ix,iy+e*ELEV_Y)
  }
  return [clamp(wx,WORLD_MIN_X+1,WORLD_MAX_X-1),clamp(wz,WORLD_MIN_Z+1,WORLD_MAX_Z-1)]
 }

 function limit(){
  goal.x=clamp(goal.x,WORLD_MIN_X+4,WORLD_MAX_X-4)
  goal.z=clamp(goal.z,WORLD_MIN_Z+4,WORLD_MAX_Z-4)
 }
 function focus(x=0,z=-6,k=1.05){
  full=false
  Object.assign(goal,{x,z,elev:field.sample(x,z).elev,zoom:clamp(k,minZoom(),2.8)})
  limit()
 }
 function fit(){
  full=true
  Object.assign(goal,{x:0,z:-6,elev:0,zoom:minZoom()})
 }
 function overview(){
  if(walking){
   setWalk(false)
   fit()
   return
  }
  if(full||goal.zoom<=minZoom()*1.05)focus(player.x,player.z,1.2)
  else fit()
 }

 function dirFromScreen(sx,sy){
  if(Math.hypot(sx,sy)<1e-4)return player.dir
  const a=Math.atan2(sx,sy)
  return (Math.round(a/(PI/4))+8)%8
 }
 function dirFromWorldDelta(dx,dz){
  const sx=dx-dz,sy=(dx+dz)*.5
  return dirFromScreen(sx,sy)
 }

 function labels(){
  const stamp=[Math.round(cam.x*10),Math.round(cam.z*10),cam.zoom.toFixed(2),W,H,walking?1:0,!!trial].join()
  if(labelsKey===stamp)return
  labelsKey=stamp
  const ww=W/(24*cam.zoom),hh=H/(14*cam.zoom)
  scope.setAttribute('x',cam.x-ww/2);scope.setAttribute('y',cam.z-hh/2);scope.setAttribute('width',ww);scope.setAttribute('height',hh)

  if(walking){
   for(const pin of pins)pin.hidden=true
   return
  }
  const compact=cam.zoom<0.95
  const obstacles=[...document.querySelectorAll('#viewModes, #tools, #shortcuts, #radar, #panel, #bag, #side, #caption, .paths, #mission')].map(el=>el.getBoundingClientRect()).filter(b=>b.width&&b.height)
  const priority=[8,9,venues.findIndex(v=>v.node==='qinling'),2,4,1,5,6,7,3,0]
  const queue=[...new Set([...priority,...pins.map((_,i)=>i)])]
  const candidates=[]
  for(const i of queue){
   const pin=pins[i],v=venues[i]
   const [x,y]=isoProject(...v.sign)
   if(trial||x<0||x>W||y<0||y>H||(compact&&i>=10&&!['qinling','bay','swan','rain','koala','bear','marsh'].includes(v.node))){
    pin.hidden=true;continue
   }
   pin.classList.toggle('smallPin',compact)
   pin.hidden=false;candidates.push({pin,x,y,i})
  }
  const sizes=candidates.map(({pin})=>[pin.offsetWidth,pin.offsetHeight])
  candidates.forEach(({pin,x,y,i},j)=>{
   const [w,h]=sizes[j],left=x-w/2,right=x+w/2
   const shift=compact&&i===8?-16:0
   let visible=false
   for(const dy of [shift,shift-12,shift+10]){
    const top=y-h+dy,bottom=y+dy+7
    if(left<9||right>W-9||top<8||bottom>H-7||obstacles.some(r=>r.right+8>left&&r.left-8<right&&r.bottom+5>top&&r.top-5<bottom))continue
    pin.style.left=x+'px';pin.style.top=y+dy+'px'
    obstacles.push({top,bottom,left,right})
    visible=true;break
   }
   pin.hidden=!visible
  })
 }

 function look(delta){aim+=delta}

 function setWalk(enabled){
  walking=enabled;labelsKey=''
  scope.setAttribute('visibility',enabled?'hidden':'visible')
  cone.setAttribute('visibility',enabled?'visible':'hidden')
  if(enabled){
   full=false
   Object.assign(goal,{x:player.x,z:player.z,elev:field.sample(player.x,player.z).elev,zoom:max(1.85,min(2.3,goal.zoom<1.2?2.0:goal.zoom))})
  }else{
   if(trial)focus(player.x,player.z,.92)
   else if(waypoint==='gate'||waypoint==='south')fit()
   else focus(player.x,player.z,.95)
  }
 }

 function zoom(f,x=W*.5,y=H*.5){
  if(index>=0||enter)return
  full=false
  const old=goal.zoom
  const minZ=walking?1.15:minZoom()
  const maxZ=walking?2.8:2.4
  goal.zoom=clamp(old*f,minZ,maxZ)
  if(!walking){
   const before=screenToWorld(x,y)
   const ratio=1-old/goal.zoom
   goal.x+=(before[0]-goal.x)*ratio
   goal.z+=(before[1]-goal.z)*ratio
   limit()
  }
 }

 function walkTo(tx,tz,after=null){
  const pts=field.findPath(player.x,player.z,tx,tz)
  if(pts.length){
   pathQueue=pts
   walkTarget=pts[pts.length-1]
   pendingAction=after
   return true
  }
  return false
 }

 function updateWaypoint(){
  let best=waypoint,bestD=Infinity
  for(const k of Object.keys(turns)){
   const d=dist(nodes[k],[player.x,player.z])
   if(d<bestD){bestD=d;best=k}
  }
  if(bestD<2.4)waypoint=best
 }

 function findNearestInteractable(){
  if(!walking||index>=0||travel)return null
  let best=null,bestD=2.55
  for(const q of allResidents){
   const d=Math.hypot(q.x-player.x,q.z-player.z)
   if(d<bestD){bestD=d;best={type:'species',item:q,label:zones[q.parent].animals[q.index][1],en:q.name}}
  }
  for(const [i,v] of venues.slice(0,10).entries()){
   if(i===8)continue
   const d=Math.hypot(v.x-player.x,v.z-player.z)
   if(d<bestD+.6){bestD=d;best={type:'zone',item:i,label:v.cn,en:v.name}}
  }
  for(const lm of scenicLandmarks){
   const d=Math.hypot(lm.x-player.x,lm.z-player.z)
   if(d<bestD){bestD=d;best={type:'landmark',item:lm,label:lm.cn,en:lm.name}}
  }
  if(Math.hypot(player.busX-player.x,player.busZ-player.z)<2.3){
   best={type:'bus',item:0,label:'摆渡车',en:'Zoo Bus'}
  }
  return best
 }

 let drag=false,length=0,start,velocity=[0,0]
 const pinch=()=>dist(...pts.values())

 canvas.onpointerdown=e=>{
  if(enter)return
  canvas.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY];pts.set(e.pointerId,start)
  drag=pts.size>1
  if(drag)length=pinch()
  velocity=[0,0]
 }
 canvas.onpointermove=e=>{
  cursor.x=e.clientX;cursor.y=e.clientY
  const p=pts.get(e.pointerId)
  if(!p||enter)return
  const q=[e.clientX,e.clientY]
  pts.set(e.pointerId,q)
  if(dist(start,q)>6)drag=true
  if(index>=0)return
  if(pts.size===2){
   const len=pinch(),[a,b]=pts.values()
   if(length>0)zoom(len/length,(a[0]+b[0])*.5,(a[1]+b[1])*.5)
   length=len
  }else if(drag&&!walking){
   full=false
   const prevW=screenToWorld(p[0],p[1]),curW=screenToWorld(q[0],q[1])
   velocity=[prevW[0]-curW[0],prevW[1]-curW[1]]
   goal.x+=velocity[0];goal.z+=velocity[1];limit()
  }
 }
 canvas.onpointercancel=e=>pts.delete(e.pointerId)
 canvas.onpointerleave=()=>{cursor.x=cursor.y=null}
 canvas.onpointerup=e=>{
  if(!pts.has(e.pointerId))return
  pts.delete(e.pointerId)
  if(enter)return
  if(drag){
   if(!pts.size&&index<0&&!walking){goal.x+=velocity[0]*1.5;goal.z+=velocity[1]*1.5;limit()}
   return
  }
  const target=hot.findLast(v=>abs(e.clientX-v.x)<v.w&&abs(e.clientY-v.y)<v.h)
  if(index>=0){
   if(target)touch(target.type,target.item)
   else touch('stage',0)
   return
  }
  if(trial&&!walking&&!travel){
   const lane=roadTouch(isoProject,e.clientX,e.clientY,trial,waypoint,spots)
   if(lane){touch('lane',lane);return}
  }
  if(walking){
   if(travel)return
   if(target){
    const item=target.item
    let tx=null,tz=null
    if(target.type==='species'){tx=item.x;tz=item.z}
    else if(target.type==='zone'){tx=venues[item].x;tz=venues[item].z}
    else if(target.type==='place'){tx=places[item][2];tz=places[item][3]}
    else if(target.type==='landmark'){tx=item.x;tz=item.z}
    else if(target.type==='bus'){tx=player.busX;tz=player.busZ}
    if(tx!=null&&Math.hypot(tx-player.x,tz-player.z)>3.8){
     if(walkTo(tx,tz,()=>touch(target.type,target.item)))return
    }
    touch(target.type,target.item)
    return
   }
   const [wx,wz]=screenToWorld(e.clientX,e.clientY)
   walkTo(wx,wz)
   return
  }
  if(target){touch(target.type,target.item);return}
  const [gx,gz]=screenToWorld(e.clientX,e.clientY)
  const i=venues.findIndex(v=>dist([gx,gz],[v.x,v.z])<2.2)
  if(i>=0){touch('zone',i);return}
  const node=Object.keys(turns).sort((a,b)=>dist(nodes[a],[gx,gz])-dist(nodes[b],[gx,gz]))[0]
  if(dist(nodes[node],[gx,gz])<3.5)touch('walk',node)
 }
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-.0018*e.deltaY),e.clientX,e.clientY)},{passive:false})

 function cancel(){
  clearTimeout(transition);travel=null;enter=false;player.onBus=player.walking=player.moving=false
  pathQueue=[];walkTarget=null;pendingAction=null
 }
 function take(lane,done){
  if(travel||enter||!lane||!choices(waypoint,trial).includes(lane))return
  guide=null
  player.onBus=false;player.walking=true;pathQueue=[];walkTarget=null
  travel={path:lane.path.slice(1),lane,done,track:true}
  aim=lane.angle
  if(!walking)focus(player.x,player.z,max(.88,goal.zoom))
 }
 function go(node,byBus,done){
  if(travel)cancel()
  const path=route(waypoint,node)
  player.onBus=byBus;player.walking=!byBus
  travel={path,byBus,done,track:true}
 }

 function stepFreeMovement(dt){
  let sx=0,sy=0
  if(keys.has('ArrowLeft')||keys.has('KeyA'))sx-=1
  if(keys.has('ArrowRight')||keys.has('KeyD'))sx+=1
  if(keys.has('ArrowUp')||keys.has('KeyW'))sy-=1
  if(keys.has('ArrowDown')||keys.has('KeyS'))sy+=1
  if(joy.active&&(Math.abs(joy.sx)>0.08||Math.abs(joy.sy)>0.08)){
   sx=joy.sx;sy=joy.sy
  }
  const mag=Math.hypot(sx,sy)
  if(mag>0.05){
   pathQueue=[];walkTarget=null;pendingAction=null
   const nx=sx/max(1,mag),ny=sy/max(1,mag)
   const wdx=nx+ny,wdz=-nx+ny
   const wLen=Math.hypot(wdx,wdz)||1
   const speed=5.4
   const [rx,rz,moved]=field.resolveMove(player.x,player.z,wdx/wLen*speed*dt,wdz/wLen*speed*dt)
   player.x=rx;player.z=rz
   player.dir=dirFromScreen(nx,ny)
   player.moving=moved
   if(moved){
    aim=Math.atan2(wdx,-wdz)
    updateWaypoint()
   }
   return
  }

  if(pathQueue.length){
   const [tx,tz]=pathQueue[0]
   const dx=tx-player.x,dz=tz-player.z,d=Math.hypot(dx,dz)
   const step=dt*5.8
   if(d<=step){
    player.x=tx;player.z=tz
    pathQueue.shift()
    updateWaypoint()
    if(!pathQueue.length){
     walkTarget=null;player.moving=false
     const cb=pendingAction;pendingAction=null
     cb?.()
    }
   }else{
    const [rx,rz,moved]=field.resolveMove(player.x,player.z,dx/d*step,dz/d*step)
    player.x=rx;player.z=rz
    player.dir=dirFromWorldDelta(dx,dz)
    player.moving=moved
    aim=Math.atan2(dx,-dz)
    updateWaypoint()
    if(!moved){pathQueue=[];walkTarget=null;pendingAction=null}
   }
   return
  }
  player.moving=false
 }

 function move(dt){
  if(!travel){
   if(walking&&index<0&&!enter){
    stepFreeMovement(dt)
    if(trial){
     const target=trial.goals[trial.step]
     if(target){
      const [gx,gz]=nodes[target.node]
      if(Math.hypot(player.x-gx,player.z-gz)<1.55){
       onGoalReachCb?.()
      }
     }
    }
   }else{
    player.moving=false
   }
   return
  }
  const {path,byBus,done,track}=travel
  const [x,z]=nodes[path[0]],dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz)
  if(d>.001){
   aim=bearing([player.x,player.z],[x,z])
   player.dir=dirFromWorldDelta(dx,dz)
   player.moving=!byBus
  }
  const step=dt*(travel.lane?5.6:byBus?22:path.length>7?16:10)
  if(d<=step){player.x=x;player.z=z;const reached=path.shift();if(turns[reached])waypoint=reached}
  else{player.x+=dx/d*step;player.z+=dz/d*step}
  if(byBus){player.busX=player.x;player.busZ=player.z}
  if(track&&!walking)focus(player.x,player.z,max(travel.lane?.94:1.05,goal.zoom))
  if(!path.length){
   travel=null;player.walking=player.onBus=player.moving=false
   if(byBus)player.busX-=.809
   done?.()
  }
 }

 function arrive(i,cb,site=venues[i]){
  if(travel)cancel()
  enter=true;focus(site.x,site.z,1.816)
  transition=setTimeout(()=>{
   index=i;enter=false;room=createRoom();update=cb(room,room.dancer)
  },360)
 }
 function home(){
  const near=waypoint!=='lobby'&&index>=0
  cancel();room=null;index=-1;update=null
  if(walking){
   setWalk(true)
  }else{
   if(near)focus(...nodes[waypoint],1)
   else fit()
   Object.assign(cam,goal)
  }
 }

 function draw(dt){
  hot.length=0
  g.setTransform(pixel,0,0,pixel,0,0)
  if(index<0){
   move(dt)
   if(index>=0)return
   yaw+=signed(aim-yaw)*(1-Math.exp(-dt*9.4))
   if(abs(signed(aim-yaw))<.0003)yaw=aim

   if(walking&&!enter){
    goal.x=player.x;goal.z=player.z
    goal.elev=field.sample(player.x,player.z).elev
   }
   for(const k of ['zoom','x','z','elev']){
    cam[k]+=(goal[k]-cam[k])*(1-Math.exp(-dt*11))
    if(abs(goal[k]-cam[k])<.0005)cam[k]=goal[k]
   }

   marker.setAttribute('cx',player.x);marker.setAttribute('cy',player.z)
   cone.setAttribute('transform','translate('+player.x+' '+player.z+') rotate('+yaw*180/PI+')')
   const target=trial?.goals[trial.step]
   goalMarker.setAttribute('visibility',target?'visible':'hidden')
   if(target){
    const [tx,tz]=nodes[target.node]
    goalMarker.setAttribute('cx',tx);goalMarker.setAttribute('cy',tz)
    nav.style.setProperty('--target',bearing([player.x,player.z],[tx,tz])+'rad')
   }
   nav.style.setProperty('--facing','0rad')

   const near=findNearestInteractable()
   if(near!==nearTarget&&(near?.label!==nearTarget?.label||near?.type!==nearTarget?.type)){
    nearTarget=near
    onNearCb?.(near)
   }

   renderPixelWorld(g,W,H,now,cam,player,hit,trial,guide,walkTarget,nearTarget)

   spots.length=0
   if(trial&&!walking)paintRoute(g,isoProject,trial,guide,waypoint,player,now,cam.zoom*22,spots)
   labels()
  }else{
   update(now,dt)
   backdrop(g,W,H,index,room.lesson?.list[0])
   if(index<6)lesson(g,W,H,room,now,hit,cursor)
   else playStage(g,index,room,W,H,now)
  }
 }

 function animate(stamp){
  requestAnimationFrame(animate)
  if(document.hidden||!document.getElementById('voyage').hidden||stamp-last<1000/60)return
  const dt=min(.085,(stamp-last)*.001);last=stamp;now+=dt;draw(dt)
 }
 addEventListener('resize',frame)
 frame();requestAnimationFrame(animate)

 return {
  go,arrive,home,zoom,focus,cancel,overview,look,take,setWalk,walkTo,
  setJoystick(sx,sy,active){joy.sx=sx;joy.sy=sy;joy.active=active},
  setKey(code,down){if(down)keys.add(code);else keys.delete(code)},
  clearKeys(){keys.clear();joy.active=false},
  interactNear(){if(nearTarget)touch(nearTarget.type,nearTarget.item)},
  onNear(cb){onNearCb=cb},
  onGoalReach(cb){onGoalReachCb=cb},
  get walking(){return walking},
  get position(){return waypoint},
  get coords(){return [player.x,player.z]},
  get moving(){return !!travel||player.moving},
  get facing(){return yaw},
  setTrial(value){
   trial=value;guide=null;labelsKey=''
   field.setBarriers(value?value.barriers:[])
   if(value&&!walking)focus(player.x,player.z,.95)
  },
  point(lane){
   guide=lane
   if(lane){
    const [tx,tz]=nodes[lane.to]
    if(!walking)focus(player.x,player.z,.95)
    aim=bearing([player.x,player.z],[tx,tz])
   }
  },
  invalidate(){labelsKey=''},
  changeLanguage(){labelsKey=''},
  shoot(){
   draw(0)
   const c=document.createElement('canvas'),ctx=c.getContext('2d')
   c.width=480;c.height=390
   const w=min(canvas.width*.94,canvas.height*.933),h=w*.8125
   ctx.drawImage(canvas,(canvas.width-w)*.5,(canvas.height-h)*.5,w,h,0,0,480,390)
   return c.toDataURL('image/jpeg',.76)
  }
 }
}
