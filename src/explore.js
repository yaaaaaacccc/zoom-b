import {choices,roadGame,solveRoad,signed} from './maze.js'
import {nameOf,chinese} from './language.js'
import {speak,ding,tone,stop} from './audio.js'
import {findWord} from './data.js'
import {icon} from './icons.js'
import {thumbnail} from './animals.js'

const $=id=>document.getElementById(id)
const arrow='<svg class="routeArrow" viewBox="0 0 32 32"><path d="M16 27V5M6 15L16 5L26 15" stroke="currentColor" fill="none" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const button=(cmd,title,inner,cls='')=>'<button class="'+cls+'" data-a="'+cmd+'" aria-label="'+title+'" title="'+title+'">'+inner+'</button>'
const label=(walk)=>'<div id="viewModes" role="group" aria-label="游园视角">'+
 [['street','第三视角',walk],['aerial','俯瞰地图',!walk]].map(([a,b,on])=>'<button data-a="'+a+'" aria-pressed="'+on+'">'+icon(a==='street'?'steps':'map')+b+'</button>').join('')+'</div>'
const lines=['Go straight!','Turn right!','Go back!','Turn left!']
const directions=['向前','向右','向后','向左']
const relative=(angle,heading)=>(Math.round(signed(angle-heading)/(Math.PI/2))+4)%4

export function explore({view,hint,remember,spark,extra,panel}){
 let game=null,picked=null,round=0,nearInfo=null
 const nav=$('journey')
 const options=()=>choices(view.position,game)
 const goal=()=>game?.goals[game.step]
 const heading=()=>view.walking?view.facing:0

 function bindJoystick(){
  const pad=nav.querySelector('#joystick')
  if(!pad)return
  const knob=pad.querySelector('.joyKnob')
  let pid=null
  const update=e=>{
   const r=pad.getBoundingClientRect()
   const cx=r.left+r.width/2,cy=r.top+r.height/2,maxR=r.width*.38
   const dx=e.clientX-cx,dy=e.clientY-cy
   const d=Math.hypot(dx,dy)
   const scale=d>maxR?maxR/d:1
   const kx=dx*scale,ky=dy*scale
   knob.style.transform='translate('+kx+'px,'+ky+'px)'
   view.setJoystick(kx/maxR,ky/maxR,true)
  }
  const reset=()=>{
   pid=null
   knob.style.transform='translate(0px,0px)'
   view.setJoystick(0,0,false)
  }
  pad.onpointerdown=e=>{
   e.stopPropagation()
   pid=e.pointerId
   pad.setPointerCapture(pid)
   update(e)
  }
  pad.onpointermove=e=>{if(e.pointerId===pid)update(e)}
  pad.onpointerup=e=>{if(e.pointerId===pid)reset()}
  pad.onpointercancel=e=>{if(e.pointerId===pid)reset()}
 }

 function nearMarkup(){
  if(!nearInfo||!view.walking)return ''
  const title=chinese()?nearInfo.label:(nearInfo.en+' · '+nearInfo.label)
  return button('nearInteract',title,(nearInfo.type==='bus'?icon('bus'):icon('paw'))+'<span>'+title+'</span>','nearAction primary')
 }

 function layout(){
  const street=view.walking
  $('game').classList.toggle('isWalking',street)
  $('game').classList.toggle('seeking',!!game)
  nav.hidden=false
  const target=goal()
  let mission='',controls=''
  if(game){
   mission='<div id="mission" aria-live="polite">'+(target?
    button('missionWord','重听目标','<canvas width="156" height="142"></canvas><span><small>道路迷宫　'+game.step+' / 3</small>'+nameOf(target.row)+'</span>'+icon('sound')):
    '<strong>找到全部动物啦！</strong>')+(target?'<i class="goalNeedle" aria-label="目标方位">'+arrow+'</i>':'')+
    '<div class="awards">'+game.goals.map((p,i)=>'<span class="'+(i<game.step?'lit':'')+'">'+icon('star')+'</span>').join('')+'</div></div>'
   if(target)controls=button('quitRoad','退出迷宫',icon('left')+'退出迷宫','returnRoad')
   if(target){
    if(street){
     controls+='<div id="joystick" aria-label="方向摇杆"><div class="joyBase"><span></span></div><div class="joyKnob"></div></div>'+
      '<div class="paths freeMaze">'+button('clue','提示',icon('bulb')+'提示','hintRoad')+button('again','换一局',icon('restart')+'换一局','newRoadBtn')+'</div>'
    }else{
     const available=options()
     const buttons=available.map((lane,i)=>{
      return '<button class="routePick '+(lane===picked?'suggest':'')+'" data-a="lane'+i+'" data-yaw="'+lane.angle+'" aria-label="路口 '+(i+1)+'" style="--turn:'+lane.angle+'rad">'+arrow+'<span>'+(i+1)+'</span></button>'
     }).join('')
     controls+='<div class="paths"><div class="routeHelp">'+(view.moving?'正在前进…':picked?'沿着金色箭头走':'点地图路口或切换第三视角自由走动')+'</div>'+buttons+
      button('clue','提示',icon('bulb')+'提示','hintRoad')+'</div>'+
      button('again','换一局',icon('restart')+'换一局','newRoad')
    }
   }else controls+='<div class="paths complete">'+button('again','再走一次','再走一次','hintRoad')+button('quitRoad','继续游园','继续游园')+'</div>'
  }else if(street){
   controls='<div id="joystick" aria-label="方向摇杆"><div class="joyBase"><span></span></div><div class="joyKnob"></div></div>'+
    '<div id="nearSlot">'+nearMarkup()+'</div>'+
    '<div class="freeHint">摇杆 / WASD / 点击地面自由走动</div>'
  }
  nav.innerHTML=label(street)+mission+controls
  if(target)thumbnail(nav.querySelector('canvas'),target.row[0])
  bindJoystick()
  view.invalidate()
 }

 function reachGoal(){
  if(!game||!goal())return
  const reached=game.goals[game.step]
  game.step++
  picked=null
  const last=reached.row
  remember(last[0]);ding(true);speak(nameOf(last))
  if(!goal()){spark();extra(8);hint('三颗星全部收集完成！')}
  else hint('找到'+last[1]+'了！再找一找'+goal().row[1]+'。')
  layout()
 }

 view.onGoalReach(reachGoal)
 view.onNear(info=>{
  nearInfo=info
  const slot=nav.querySelector('#nearSlot')
  if(slot)slot.innerHTML=nearMarkup()
 })

 function clear(){
  game=picked=null;view.setTrial(null);nav.hidden=true;nav.innerHTML=''
  $('game').classList.remove('seeking','isWalking')
 }
 function switchTo(street){
  view.setWalk(street);layout()
 }
 function start(){
  stop();view.cancel();picked=null
  const previous=goal()?.node
  do game=roadGame(view.position,Date.now()+(++round)*177013)
  while(game.goals[0].node===previous&&round%5)
  view.setTrial(game)
  layout()
  hint(view.walking?'自由移动避开路障，收集三颗星星':'点路上的绿色箭头，或切回第三视角自由走动',2800)
  speak(findWord(goal().row))
 }
 function clue(){
  if(!goal())return
  picked=solveRoad(view.position,goal().node,game)[0]
  if(!picked)return
  view.point(picked);layout()
  const dir=relative(picked.angle,0)
  hint(view.walking?'地面已标出金色指引路线':'沿金色虚线'+directions[dir]+'走',1800)
  speak(lines[view.walking?0:dir])
 }
 function move(lane){
  if(view.moving||game&&!goal())return
  if(!lane||!options().includes(lane)){tone(271);hint('选一条有箭头的路吧');return}
  const dir=relative(lane.angle,heading())
  if(game){speak(lines[dir]);remember(['Straight','Right','Go back!','Left'][dir])}
  picked=null;hint('')
  view.take(lane,()=>{
   if(game){
    if(goal()?.node===lane.to){
     reachGoal()
     return
    }else if(options().length===1)hint('这里是尽头，掉头返回吧')
   }
   layout()
  })
  if(game)layout()
 }
 function forward(){return false}
 function handle(a){
  if(a==='street'||a==='aerial'){switchTo(a==='street');return true}
  if(a==='v8'||a==='again'){start();return true}
  if(a==='quitRoad'){stop();view.cancel();clear();hint('');panel();return true}
  if(a==='missionWord'){if(goal())speak(findWord(goal().row));return true}
  if(a==='clue'){clue();return true}
  if(a==='nearInteract'){view.interactNear();return true}
  if(a.startsWith('lane')){move(options()[Number(a.slice(4))]);return true}
  return false
 }
 function key(e){
  if(nav.hidden||e.metaKey||e.ctrlKey||e.altKey)return false
  if(game&&/^[1-5]$/.test(e.key)&&!view.walking){move(options()[Number(e.key)-1]);return true}
  if(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','KeyW','KeyA','KeyS','KeyD'].includes(e.code)){
   if(view.walking){view.setKey(e.code,true);return true}
  }
  if((e.code==='Space'||e.code==='Enter')&&view.walking){
   view.interactNear();return true
  }
  return false
 }
 function keyUp(e){
  if(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','KeyW','KeyA','KeyS','KeyD'].includes(e.code)){
   view.setKey(e.code,false)
  }
 }
 return {layout,start,clear,handle,switchTo,forward,move,key,keyUp,get active(){return !!game}}
}
