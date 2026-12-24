import {chinese,pronunciation} from './language.js'
import {literacy} from './literacy.js'
import {panorama} from './panorama.js'
import bamboo from '../art/forest.png'
import river from '../art/gardens.png'
import festival from '../art/pier.png'
import {scene} from './riverside.js'
import {clamp,min,max,abs,sin,PI,brush} from './ink.js'
import {chapters,lines,sights} from './story.js'
import {zones} from './data.js'
import {programs} from './stage.js'
const cast=['Pig','Rabbit','Parrot','Penguin']
import {icon} from './icons.js'
import {speak,tone} from './audio.js'

const overlap=155,width=2000,step=width-overlap,total=step*2+width
const ids=new Map()
zones.forEach((z,i)=>z.animals.forEach(([name,zh],j)=>ids.set(name,{zh,i,j})))
const $=id=>document.getElementById(id)
const button=(action,label,inner,cls='')=>'<button type="button" data-a="'+action+'" class="'+cls+'" aria-label="'+label+'" title="'+label+'">'+inner+'</button>'
const play='<svg viewBox="0 0 28 28"><path fill="currentColor" d="M6 5Q6 1 10 3L24 12Q27 14 24 16L10 25Q6 27 6 23Z"/></svg>'
const pause='<svg viewBox="0 0 28 28"><path stroke="currentColor" stroke-linecap="round" stroke-width="6" d="M8 6V22M20 6V22"/></svg>'
function picture(src,fade,priority){
 const img=new Image()
 const record={img}
 img.fetchPriority=priority
 img.onload=()=>{
  if(!fade)return
  const c=document.createElement('canvas')
  c.width=Math.ceil(img.width*overlap/width);c.height=img.height
  const gc=c.getContext('2d')
  gc.drawImage(img,0,0)
  const m=gc.createLinearGradient(0,0,c.width,0)
  m.addColorStop(0,'#0000');m.addColorStop(.16,'#0001');m.addColorStop(.858,'#000e');m.addColorStop(1,'#000')
  gc.globalCompositeOperation='destination-in';gc.fillStyle=m;gc.fillRect(0,0,c.width,c.height)
  record.edge=c
 }
 img.src=src
 return record
}
function paintScene(g,pic,i){
 const {img,edge}=pic
 if(!img.naturalWidth)return
 const offset=i?overlap:0,s=offset/width*img.width
 if(edge)g.drawImage(edge,0,0,overlap+.62,1000)
 g.drawImage(img,s,0,img.width-s,img.height,offset-.32,0,width-offset+.73,1000)
}
export function createScroll({learn,show,remember,read}){
 const stage=$('voyage'),canvas=$('river'),g=canvas.getContext('2d',{alpha:false})
 const center=picture(river,true,'high')
 const pics=[picture(bamboo,false,'low'),center,picture(festival,true,'low')]
 const sheet=$('panorama')
 const $bubble=$('riverBubble'),$nav=$('passage'),$note=$('riverHint')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let cx=step+996,goal=cx,W,H,dpr,scale,time=0,last=0,chapter=-1,paused=true,ground=850
 let finger=null,auto=false,dir=1,catchUp=false
 let melody=0,note=0
 let targets=[],focus=null,age=0,hello=true,hover=null,frame=0,cursor={x:-1e4,y:-1e4},wake=[],drift=0
 const nearEnds=()=>min(W/scale/2,total/2)
 const limit=x=>clamp(x,nearEnds(),total-nearEnds())
 const screenX=x=>W/2+(x-cx)*scale
 const screenY=y=>H*.5+(y-500)*scale
 const location=i=>i*step+1000
 function resize(){
  W=window.innerWidth;H=window.innerHeight
  spread.resize()
  dpr=min(devicePixelRatio,2,2780/max(W,H))
  scale=max(H/1000,W/total)
  if(!stage.hidden){
   const edge=Math.min(...[$('enterPark'),$('riverActions'),$nav].map(el=>el.getBoundingClientRect().top).filter(y=>y>H*.5))
   ground=clamp(500+(edge-11-H*.5)/scale,746,860)
  }
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)
  cx=limit(cx);goal=limit(goal)
  if(focus)positionBubble(focus)
 }
 function switchChapter(i){
  chapter=i
  $('whereNow').innerHTML='<strong>'+chapters[i][0]+'</strong><small>'+chapters[i][1]+'</small>'
  $nav.querySelectorAll('[data-ch]').forEach((el,j)=>{
   el.classList.toggle('here',j===i);el.setAttribute('aria-pressed',String(j===i))
  })
  for(const [cmd,offset] of [['upstream',-1],['downstream',1]]){
   const btn=$nav.querySelector('[data-a='+cmd+']')
   const next=chapters[(i+3+offset)%3][0]
   btn.title=btn.ariaLabel='去'+next
  }
 }
 function tour(value){
  auto=value
  const button=$('boatTour')
  button.innerHTML=(auto?pause:play)+'<span>'+(auto?'暂停漫游':'沿河漫游')+'</span>'
  button.ariaLabel=button.title=auto?'暂停漫游':'沿河漫游'
  button.setAttribute('aria-pressed',String(auto))
  if(auto){
   melody=0;note=0
   dir=cx>total-nearEnds()-150?-1:1
   goal=cx;catchUp=false;clearBubble()
  }
 }
 function clearBubble(){
  focus=null;hello=false;$bubble.hidden=true
 }
 function unfold(open){
  sheet.hidden=!open
  stage.classList.toggle('openRoll',open)
  if(open){
   tour(false);clearBubble();drift=0;goal=cx
   spread.resize();spread.draw(time)
   sheet.querySelector('.rollClose').focus({preventScroll:true})
  }else{
   canvas.focus({preventScroll:true})
   draw(0)
  }
 }
 function go(i,x){
  const fromSheet=!sheet.hidden
  if(fromSheet)unfold(false)
  i=(i+3)%3
  tour(false);clearBubble()
  goal=limit(x??location(i));drift=0;catchUp=true
  if(reduced||fromSheet)cx=goal
  speak(chapters[i][1])
 }
 function nearest(x,y){
  let found=null
  for(const o of targets)if(abs(screenX(o.x)-x)<max(21,o.w*scale)&&abs(screenY(o.y)-y)<max(22,o.h*scale))found=o
  return found
 }
 function speakTo(target){
  const {type,key}=target
  if(type==='show'){show(key);return}
  const friend=type==='friend'
  const animal=friend?ids.get(key):null
  const act=friend?cast.indexOf(key):-1
  const [en,cn,english]=friend?[key,animal.zh,lines[key]]:sights[key]
  const name=chinese()?cn:en,sentence=chinese()?literacy.get(cn).line:english
  const sub=chinese()?pronunciation(cn):cn
  if(focus?.type===type&&focus.key===key&&focus.slot===target.slot&&focus.panel===target.panel&&friend){learn(animal.i,animal.j);return}
  hello=false;age=0;remember(name)
  speak(chinese()?name:sentence)
  $bubble.hidden=false
  $bubble.innerHTML='<div class="talker">'+button('rSpeak',name,icon('sound')+'<span>'+name+'<small>'+sub+'</small></span>')+
    button('rClose','收起对话',icon('close'),'cross')+'</div>'+
    button('rLine',sentence,sentence,'speech')+
    (chinese()?button('rRead','学习汉字'+cn,icon('book')+'认字组词','sayMore'):'')+
    (friend?button('rLearn','认识'+cn,(chinese()?'互动练习':'去认识'+cn)+icon('arrow'),'sayMore'):key===1?button('rTour','沿河漫游','沿河漫游'+icon('arrow'),'sayMore'):'')
  if(act>=0){
   const title='看'+programs[act][0]
   $bubble.insertAdjacentHTML('beforeend',button('rShow',title,icon('ticket')+title,'sayMore performer'))
  }
  focus={...target,animal,name,sentence,act,cn}
  positionBubble(focus)
 }
 function positionBubble(target){
  const x=screenX(target.x),y=screenY(target.y-target.h)-13
  const bw=$bubble.offsetWidth,bh=$bubble.offsetHeight
  const center=clamp(x,bw*.5+8,W-bw*.5-8),top=clamp(y-bh,76,max(78,H-bh-102))
  $bubble.style.left=center+'px';$bubble.style.top=top+'px'
  $bubble.style.setProperty('--beak',clamp(x-center,-bw*.5+19,bw*.5-19)+'px')
 }
 function handle(cmd){
  if(cmd==='spread'||cmd==='closeSpread')unfold(cmd==='spread')
  else if(cmd==='upstream')go(chapter-1)
  else if(cmd==='downstream')go(chapter+1)
  else if(cmd==='rTour')tour(!auto)
  else if(cmd==='rClose')clearBubble()
  else if(cmd==='rSpeak'&&focus)speak(focus.name)
  else if(cmd==='rLine'&&focus)speak(focus.sentence)
  else if(cmd==='rRead'&&focus)read(focus.cn)
  else if(cmd==='rShow'&&focus?.act>=0)show(9,focus.act)
  else if(cmd==='rLearn'&&focus?.animal)learn(focus.animal.i,focus.animal.j)
  else if(/^chapter[0-2]$/.test(cmd))go(Number(cmd.at(-1)))
 }
 function scrollBy(d){
  if(auto)tour(false)
  catchUp=false;clearBubble()
  goal=limit(goal+d)
 }
 canvas.onpointerdown=e=>{
  if(finger)return
  canvas.setPointerCapture(e.pointerId)
  if(auto)tour(false)
  drift=0;goal=cx;catchUp=false
  finger={id:e.pointerId,start:e.clientX,px:e.clientX,stamp:e.timeStamp,dx:0,drag:false}
 }
 canvas.onpointermove=e=>{
  cursor.x=e.clientX;cursor.y=e.clientY
  if(!finger||finger.id!==e.pointerId)return
  if(abs(e.clientX-finger.start)>5)finger.drag=true
  if(!finger.drag)return
  const d=(finger.px-e.clientX)/scale
  finger.dx=clamp(d/max(10,e.timeStamp-finger.stamp)*1000,-1500,1500)
  finger.stamp=e.timeStamp;finger.px=e.clientX
  scrollBy(d);cx=goal
 }
 canvas.onpointerup=e=>{
  if(e.pointerId!==finger?.id)return
  const f=finger;finger=null
  if(f.drag){if(e.timeStamp-f.stamp<83)drift=f.dx;return}
  const target=nearest(e.clientX,e.clientY)
  if(target){speakTo(target);return}
  clearBubble()
  wake.push([cx+(e.clientX-W/2)/scale,500+(e.clientY-H/2)/scale,time])
  tone(763,.19,0,.038,'sine',1090)
 }
 canvas.onpointercancel=()=>{finger=null}
 canvas.onpointerleave=()=>{cursor.x=cursor.y=-1e4}
 canvas.addEventListener('wheel',e=>{
  e.preventDefault()
  scrollBy((abs(e.deltaX)>abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?26:1)/scale)
 },{passive:false})
 function draw(dt){
  if(auto){
   // Short, spaced pentatonic phrases only during a user-started tour.
   if(dt>0&&(melody-=dt)<=0){
    const phrase=[[392,523,440,523],[523,659,587,440],[659,523,587,392]][chapter<0?1:chapter]
    const key=phrase[note]
    tone(key,1.55,0,.046);tone(key*2,.67,0,.009)
    note=(note+1)%4;melody=[5.7,.52,.67,1.19][note]
   }
   goal=limit(goal+dir*dt*91)
   if(goal>=total-nearEnds()||goal<=nearEnds())dir*=-1
  }else if(abs(drift)>1){
   goal=limit(goal+dt*drift);drift*=Math.exp(-6*dt)
  }
  const dist=goal-cx
  cx=limit(cx+clamp(dist*(1-Math.exp(-dt*(catchUp?4.64:13))),-dt*1860,dt*1860))
  if(abs(dist)<.31){cx=goal;catchUp=false}
  const closest=clamp(Math.round((cx-1000)/step),0,2)
  if(chapter!==closest)switchChapter(closest)
  const k=dpr*scale
  g.setTransform(k,0,0,k,(W*.5-cx*scale)*dpr,(H*.5-500*scale)*dpr)
  g.fillStyle='#efdaac';g.fillRect(0,0,total,1000)
  const visible=[]
  targets=[]
  for(let i=0;i<3;i++){
   if(cx+nearEnds()<i*step||cx-nearEnds()>i*step+width)continue
   visible.push(i);g.save();g.translate(step*i,0);paintScene(g,pics[i],i);g.restore()
  }
  for(const i of visible){
   g.save();g.translate(i*step,0)
   const local={x:cx+(cursor.x-W/2)/scale-i*step,y:500+(cursor.y-H/2)/scale}
   scene(g,i,time,{pointer:local,chosen:focus?.panel===i&&focus?.type==='friend'?focus.key:null,slot:focus?.slot,age,ground,
    add(type,key,x,y,w,h,slot){targets.push({type,key,x:x+i*step,y,w,h,slot,panel:i})}})
   g.restore()
  }
  hover=nearest(cursor.x,cursor.y)
  canvas.style.cursor=finger?.drag?'grabbing':hover?'pointer':'grab'
  const G=brush(g)
  if(hover?.type==='friend'&&!focus){
   const {x,y,h}=hover
   G.star(x,y-h-22+sin(time*4)*5,13,'#ffce3b','#fffce8',3.24)
  }
  wake=wake.filter(([x,y,born])=>{
   const u=time-born
   if(u>1.15)return false
   for(let k=0;k<7;k++){
    const a=k*2.4
    G.star(x+Math.cos(a)*67*u,y+sin(a)*62*u-44*u,10*(1-u/1.15),'#ffe65d','#fffae6',1.72)
   }
   return true
  })
  if(focus){
   age+=dt
   const target=targets.find(o=>o.panel===focus.panel&&o.key===focus.key&&o.type===focus.type&&o.slot===focus.slot)
   if(target&&!$bubble.matches(':hover')&&!$bubble.matches(':focus-within')&&(abs(target.x-focus.x)>122||abs(target.y-focus.y)>105)){
    Object.assign(focus,target);positionBubble(focus)
   }
   if(focus.type==='sight'&&age>6)clearBubble()
  }
  if(hello){
   const panda=targets.find(o=>o.panel===1&&o.key==='Panda')
   if(panda){
    $note.hidden=false
    $note.style.left=screenX(panda.x)+'px';$note.style.top=(screenY(panda.y-panda.h)-17)+'px'
   }
   if(time>7.5)hello=false
  }
  if(!hello)$note.hidden=true
 }
 function tick(stamp){
  if(paused)return
  frame=requestAnimationFrame(tick)
  if(document.hidden||stamp-last<1000/46)return
  const dt=min(.073,(stamp-last)*.001);last=stamp
  if(!$('pop').open)time+=dt*(reduced?.35:1)
  if(sheet.hidden)draw($('pop').open?0:dt)
  else spread.draw(time)
 }
 function start(){
  stage.hidden=false
  if(!paused)return
  paused=false;resize();last=performance.now()
  chapter=-1;draw(0);frame=requestAnimationFrame(tick)
 }
 function leave(){
  if(!sheet.hidden)unfold(false)
  cancelAnimationFrame(frame);paused=true;finger=null;drift=0;tour(false);clearBubble();stage.hidden=true
 }
 addEventListener('resize',resize)
 stage.querySelector('.titleScroll').innerHTML='<div class="logoMark">'+icon('paw')+'</div><div class="wordmark"><b>漫游动物园</b><small>Zoo Explorer</small></div>'
 const spread=panorama(sheet,stage.querySelector('.titleScroll').innerHTML,pics,paintScene,step,total,go)
 $('riverActions').innerHTML=button('atlas0','动物图鉴',icon('paw')+'<span>动物图鉴</span>','riverTool')+button('v9','小动物剧场',icon('ticket')+'<span>动物剧场</span>','riverTool')
 $('enterPark').innerHTML=icon('map')+'<span>全园探索</span>'+icon('arrow')
 $nav.innerHTML=button('upstream','上一景',icon('left'),'changeScene')+
 '<div class="station"><div id="whereNow"></div><div class="dots">'+chapters.map(([cn,en],i)=>'<button data-a="chapter'+i+'" aria-label="'+cn+'" title="'+cn+'" data-ch="'+i+'"></button>').join('')+'</div></div>'+
 button('downstream','下一景',icon('arrow'),'changeScene')+'<button id="boatTour" data-a="rTour"></button>'
 tour(false)
 function setMode(){
  $note.textContent=chinese()?'你好！':'Hello!'
  if(focus){
   const old=focus;focus=null;speakTo(old)
  }
 }
 setMode()
 return {start,leave,handle,setMode,hasDialogue:()=>!!focus,ready:()=>Promise.all(pics.map(p=>p.img.decode()))}
}
