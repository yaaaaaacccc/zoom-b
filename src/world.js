import {createWalk} from './walk.js'
import {bearing,choices,signed,turns} from './maze.js'
import {roadTouch,paintRoute} from './wayfinding.js'
import {brush,cos,sin,PI,TAU,max,min,abs,clamp} from './ink.js'
import {nodes,zones,dist,route} from './data.js'
import {venues,park,Z} from './map.js'
import {animal,dimensions} from './animals.js'
import {playStage,createRoom} from './stage.js'
import landscape from '../art/landscapes.png'
export {venues}
const photos=new Image()
photos.fetchPriority='low'
photos.src=landscape
const backdrop=(g,W,H,index,name)=>{
 if(index===7){
  const {p,b,l,e,star}=brush(g)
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
 const {e,p,at,restore,l,star}=brush(g)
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
 let drawMap,walkView,walking=false,yaw=0,aim=0,pitch=0,trial=null,guide=null
 const cone=document.getElementById('sightCone'),goalMarker=document.getElementById('goalDot'),nav=document.getElementById('journey')
 const spots=[]
 const marker=document.getElementById('where'),scope=document.getElementById('viewport')
 const pins=[...document.querySelectorAll('.pin')]
 const view={x:0,z:0,zoom:1},goal={...view}
 let W,H,span,pixel,index=-1,room,update,travel=null,now=0,last=0,waypoint='gate',enter=false,transition
 const player={x:nodes.gate[0],z:nodes.gate[1],busX:2.09,busZ:7.953}
 let full=false,labelsKey=""
 const cursor={},pts=new Map(),hot=[]
 function hit(type,x,y,w,h,item=0){
  hot.push({type:typeof type==='number'?'zone':type,x,y,w,h,item:typeof type==='number'?type:item})
 }
 function frame(){
  W=canvas.clientWidth;H=canvas.clientHeight
  pixel=min(devicePixelRatio,2,2600/max(W,H));canvas.width=W*pixel;canvas.height=H*pixel
  span=min(49,max(W<H?27:31,24.5*W/H))
  if(index<0){if(full)fit();else limit()}
  labelsKey='' 
 }
 const scale=()=>W*view.zoom/span
 const project=(x,z)=>[(x-view.x)*scale()+W*.5,(z-view.z)*Z*scale()+H*.5]
 function labels(){
  const k=scale(),ww=W/k,hh=H/k/Z
  const stamp=[Math.round(view.x*k),Math.round(view.z*k),k.toFixed(2),W,H,!!trial].join()
  if(labelsKey===stamp)return
  labelsKey=stamp
  scope.setAttribute('x',view.x-ww/2);scope.setAttribute('y',view.z-hh/2);scope.setAttribute('width',ww);scope.setAttribute('height',hh)
  const compact=k<23
  const obstacles=[...document.querySelectorAll('#viewModes, #tools, #shortcuts, #radar, #panel, #bag, #side, #caption, .paths, #mission')].map(el=>el.getBoundingClientRect()).filter(b=>b.width&&b.height)
  const priority=[8,9,venues.findIndex(v=>v.node==='qinling'),2,4,1,5,6,7,3,0]
  const queue=[...new Set([...priority,...pins.map((_,i)=>i)])]
  const candidates=[]
  for(const i of queue){
   const pin=pins[i],v=venues[i]
   const [x,y]=project(...v.sign)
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
 const minZoom=()=>span/Math.max(73,49*W/H)
 function limit(){
  const dx=span/(2*goal.zoom),dz=dx*H/W/Z
  goal.x=dx>44?1:clamp(goal.x,-44+dx,44-dx)
  goal.z=dz>39?-8:clamp(goal.z,-46+dz,32-dz)
 }
 function focus(x=0,z=0,k=1){full=false;Object.assign(goal,{x,z,zoom:k});limit()}
 function fit(){
  full=true
  Object.assign(goal,{x:2,z:-8.9,zoom:minZoom()})
 }
 function overview(){
  if(full||goal.zoom<=minZoom()*1.03)focus(player.x,player.z,1)
  else fit()
 }
 function look(delta){aim+=delta}
 function setWalk(enabled){
  walking=enabled;pitch=0;labelsKey=''
  scope.setAttribute('visibility',enabled?'hidden':'visible')
  cone.setAttribute('visibility',enabled?'visible':'hidden')
  if(!enabled){
   if(trial)focus(player.x,player.z,1.04)
   else if(waypoint==='gate'||waypoint==='south')focus(0,-1,.91)
   else focus(player.x,player.z,1)
   Object.assign(view,goal)
  }
 }
 function zoom(f,x=W*.5,y=H*.5){
  if(index>=0||enter||walking)return
  full=false
  const old=goal.zoom;goal.zoom=clamp(old*f,minZoom(),2.785)
  goal.x+=(x/W-.5)*span*(1/old-1/goal.zoom)
  goal.z+=((y-H/2)/W)*span*(1/old-1/goal.zoom)/Z;limit()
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
  if(dist(start,q)>5)drag=true
  if(index>=0)return
  if(walking){
   if(drag){
    aim-=(q[0]-p[0])*2.03/W
    pitch=clamp(pitch+(q[1]-p[1])/H,-.145,.17)
   }
   return
  }
  if(pts.size===2){
   const len=pinch(),[a,b]=pts.values()
   if(length>0)zoom(len/length,(a[0]+b[0])*.5,(a[1]+b[1])*.5)
   length=len
  }else if(drag){
   full=false
   velocity=[(p[0]-q[0])/scale(),(p[1]-q[1])/scale()/Z]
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
   if(!pts.size&&index<0&&!walking){goal.x+=velocity[0]*1.73;goal.z+=velocity[1]*1.73;limit()}
   return
  }
  if(index<0&&trial&&!walking){
   if(!travel)touch('lane',roadTouch(project,e.clientX,e.clientY,trial,waypoint,spots))
   return
  }
  const x=index<0&&!walking?view.x+(e.clientX-W/2)/scale():e.clientX,y=index<0&&!walking?view.z*Z+(e.clientY-H/2)/scale():e.clientY
  const target=hot.findLast(v=>abs(x-v.x)<v.w&&abs(y-v.y)<v.h)
  if(index<0&&walking){
   if(travel)return
   if(target&&(!trial||target.type==='species'))touch(target.type,target.item)
   else if(y>H*.5)touch('forward',Math.atan2(x-W/2,min(W*.716,H*1.13)))
   else look((x/W-.5)*1.7)
   return
  }
  if(target){touch(target.type,target.item);return}
  if(index>=0){touch('stage',0);return}
  const ground=[x,y/Z],i=venues.findIndex(v=>dist(ground,[v.x,v.z])<1.86)
  if(i>=0){touch('zone',i);return}
  const node=Object.keys(turns).sort((a,b)=>dist(nodes[a],ground)-dist(nodes[b],ground))[0]
  if(dist(nodes[node],ground)<3.22)touch('walk',node)
 }
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-.0018*e.deltaY),e.clientX,e.clientY)},{passive:false})
 function cancel(){
  clearTimeout(transition);travel=null;enter=false;player.onBus=player.walking=false
  ;[player.x,player.z]=nodes[waypoint]
 }
 function take(lane,done){
  if(travel||enter||!lane||!choices(waypoint,trial).includes(lane))return
  guide=null
  player.onBus=false;player.walking=true
  travel={path:lane.path.slice(1),lane,done,track:true}
  pitch=0;aim=lane.angle
  if(!walking)focus(player.x,player.z,max(.88,goal.zoom))
 }
 function go(node,byBus,done){
  if(travel)cancel()
  const path=route(waypoint,node)
  player.onBus=byBus;player.walking=!byBus
  travel={path,byBus,done,track:path.some(k=>abs(nodes[k][0])>9||abs(nodes[k][1])>11)||view.zoom>1.14||abs(view.x)>6||W<H}
 }
 function move(dt){
  if(!travel)return
  const {path,byBus,done,track}=travel
  const [x,z]=nodes[path[0]],dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz)
  if((travel.lane||walking)&&d>.001){
   aim=bearing([player.x,player.z],[x,z])
   if(walking&&abs(signed(aim-yaw))>.34)return
  }
  const step=dt*(travel.lane?(walking?3.32:7.35):byBus?24.28:path.length>7?18.3:10.5)
  if(d<=step){player.x=x;player.z=z;const reached=path.shift();if(turns[reached])waypoint=reached}
  else{player.x+=dx/d*step;player.z+=dz/d*step}
  if(byBus){player.busX=player.x;player.busZ=player.z}
  if(track&&!walking)focus(player.x,player.z,max(travel.lane?.94:1.045,goal.zoom))
  if(!path.length){
   travel=null;player.walking=player.onBus=false
   if(byBus)player.busX-=.809
   done?.()
  }
 }
 function arrive(i,cb,site=venues[i]){
  if(travel)cancel()
  enter=true;focus(site.x,site.z,1.816)
  transition=setTimeout(()=>{
   index=i;enter=false;room=createRoom();update=cb(room,room.dancer)
  },415)
 }
 function home(){
  const near=waypoint!=='lobby'&&index>=0
  cancel();room=null;index=-1;update=null
  if(near)focus(...nodes[waypoint],1)
  else focus()
  Object.assign(view,goal)
 }
 function draw(dt){
  hot.length=0
  g.setTransform(pixel,0,0,pixel,0,0)
  if(index<0){
   move(dt)
   if(index>=0)return
   yaw+=signed(aim-yaw)*(1-Math.exp(-dt*9.4))
   if(abs(signed(aim-yaw))<.0003)yaw=aim
   marker.setAttribute('cx',player.x);marker.setAttribute('cy',player.z)
   const target=trial?.goals[trial.step]
   goalMarker.setAttribute('visibility',target?'visible':'hidden')
   if(target){
    const [tx,tz]=nodes[target.node]
    goalMarker.setAttribute('cx',tx);goalMarker.setAttribute('cy',tz)
    nav.style.setProperty('--target',(bearing([player.x,player.z],[tx,tz])-(walking?yaw:0))+'rad')
   }
   if(walking){
    cone.setAttribute('transform','translate('+player.x+' '+player.z+') rotate('+yaw*180/PI+')')
    walkView??=createWalk()
    walkView(g,W,H,now,player,yaw,pitch,hit,trial,guide)
    nav.style.setProperty('--facing',yaw+'rad')
    return
   }
   nav.style.setProperty('--facing','0rad')
   for(const k of ['zoom','x','z']){
    view[k]+=(goal[k]-view[k])*(1-Math.exp(-dt*11))
    if(abs(goal[k]-view[k])<.0005)view[k]=goal[k]
   }
   const s=scale()
   g.fillStyle='#6eae61';g.fillRect(0,0,W,H)
   g.save();g.translate(W*.5-view.x*s,H*.5-view.z*Z*s);g.scale(s,s)
   drawMap??=park()
   drawMap(g,now,player,hit,(x,y)=>abs(x-view.x)<W/s/2+2&&abs(y-view.z*Z)<H/s/2+4)
   g.restore()
   spots.length=0
   if(trial)paintRoute(g,project,trial,guide,waypoint,player,now,s,spots)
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
  if(document.hidden||!document.getElementById('voyage').hidden||stamp-last<1000/47)return
  const dt=min(.085,(stamp-last)*.001);last=stamp;now+=dt;draw(dt)
 }
 addEventListener('resize',frame)
 frame();requestAnimationFrame(animate)
 return {go,arrive,home,zoom,focus,cancel,overview,look,take,setWalk,
  get walking(){return walking},get position(){return waypoint},get moving(){return !!travel},get facing(){return yaw},
  setTrial(value){trial=value;guide=null;labelsKey='';if(value&&!walking)focus(player.x,player.z,1.03)},
  point(lane){guide=lane;if(walking&&lane){aim=lane.angle;pitch=0}else if(!walking)focus(player.x,player.z,1)},
  invalidate(){labelsKey=''},changeLanguage(){drawMap=null;labelsKey=''},shoot(){
  draw(0)
  const c=document.createElement('canvas'),ctx=c.getContext('2d')
  c.width=480;c.height=390
  const w=min(canvas.width*.94,canvas.height*.933),h=w*.8125
  ctx.drawImage(canvas,(canvas.width-w)*.5,(canvas.height-h)*.5,w,h,0,0,480,390)
  return c.toDataURL('image/jpeg',.76)
 }}
}
