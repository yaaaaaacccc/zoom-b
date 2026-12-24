import {choices,roadGame,solveRoad,signed,advance} from './maze.js'
import {nameOf} from './language.js'
import {speak,ding,tone,stop} from './audio.js'
import {findWord} from './data.js'
import {icon} from './icons.js'
import {thumbnail} from './animals.js'

const $=id=>document.getElementById(id)
const arrow='<svg class="routeArrow" viewBox="0 0 32 32"><path d="M16 27V5M6 15L16 5L26 15" stroke="currentColor" fill="none" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const button=(cmd,title,inner,cls='')=>'<button class="'+cls+'" data-a="'+cmd+'" aria-label="'+title+'" title="'+title+'">'+inner+'</button>'
const label=(walk)=>'<div id="viewModes" role="group" aria-label="游园视角">'+
 [['street','步行视角',walk],['aerial','俯瞰地图',!walk]].map(([a,b,on])=>'<button data-a="'+a+'" aria-pressed="'+on+'">'+icon(a==='street'?'steps':'map')+b+'</button>').join('')+'</div>'
const lines=['Go straight!','Turn right!','Go back!','Turn left!']
const directions=['向前','向右','向后','向左']
const relative=(angle,heading)=>(Math.round(signed(angle-heading)/(Math.PI/2))+4)%4

export function explore({view,hint,remember,spark,extra,panel}){
 let game=null,picked=null,round=0
 const nav=$('journey')
 const options=()=>choices(view.position,game)
 const goal=()=>game?.goals[game.step]
 const heading=()=>view.walking?view.facing:0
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
    const available=options()
    const buttons=available.map((lane,i)=>{
     return '<button class="routePick '+(lane===picked?'suggest':'')+'" data-a="lane'+i+'" data-yaw="'+lane.angle+'" aria-label="路口 '+(i+1)+'" style="--turn:'+lane.angle+'rad">'+arrow+'<span>'+(i+1)+'</span></button>'
    }).join('')
    controls+='<div class="paths"><div class="routeHelp">'+(view.moving?'正在前进…':picked?'沿着金色箭头走':'选择路口方向')+'</div>'+buttons+
     button('clue','提示',icon('bulb')+'提示','hintRoad')+'</div>'+
     button('again','换一局',icon('restart')+'换一局','newRoad')
   }else controls+='<div class="paths complete">'+button('again','再走一次','再走一次','hintRoad')+button('quitRoad','继续游园','继续游园')+'</div>'
  }else if(street){
   controls='<div class="paths stroll">'+button('lookLeft','向左看',icon('left')+'<span>左看</span>')+
    button('ahead','前进',arrow+'前进','advance')+button('lookRight','向右看','<span>右看</span>'+icon('arrow'))+'</div>'
  }
  nav.innerHTML=label(street)+mission+controls
  if(target)thumbnail(nav.querySelector('canvas'),target.row[0])
  view.invalidate()
 }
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
  hint(view.walking?'跟着路口箭头，找齐三只动物':'点路上的绿色箭头，避开红色路障',2700)
  speak(findWord(goal().row))
 }
 function clue(){
  if(!goal()||view.moving)return
  picked=solveRoad(view.position,goal().node,game)[0]
  view.point(picked);layout()
  const dir=relative(picked.angle,heading())
  hint(view.walking?'镜头已转向下一条路':'沿金色虚线'+directions[dir]+'走',1400)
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
    if(advance(game,lane)){
     const last=game.goals[game.step-1].row
     remember(last[0]);ding(true);speak(nameOf(last))
     if(!goal()){spark();extra(8);hint('三颗星全部收集完成！')}
     else hint('找到'+last[1]+'了！再找一找'+goal().row[1]+'。')
    }else if(options().length===1)hint('这里是尽头，原路返回吧')
   }
   layout()
  })
  if(game)layout()
 }
 function forward(offset=0){
  if(view.moving)return
  const facing=heading()+offset
  const next=options().sort((a,b)=>Math.abs(signed(a.angle-facing))-Math.abs(signed(b.angle-facing)))[0]
  if(!next)return
  if(Math.abs(signed(next.angle-facing))>1.29){
   view.point(next);hint('转向路口，再点前进');return
  }
  move(next)
 }
 function handle(a){
  if(a==='street'||a==='aerial'){switchTo(a==='street');return true}
  if(a==='v8'||a==='again'){start();return true}
  if(a==='quitRoad'){stop();view.cancel();clear();hint('');panel();return true}
  if(a==='missionWord'){if(goal())speak(findWord(goal().row));return true}
  if(a==='clue'){clue();return true}
  if(a==='ahead'){forward();return true}
  if(a==='lookLeft'||a==='lookRight'){if(!view.moving)view.look(a==='lookLeft'?-Math.PI/4:Math.PI/4);return true}
  if(a.startsWith('lane')){move(options()[Number(a.slice(4))]);return true}
  return false
 }
 function key(e){
  if(nav.hidden||e.metaKey||e.ctrlKey||e.altKey)return false
  const n=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key)
  if(game&&/^[1-5]$/.test(e.key)){move(options()[Number(e.key)-1]);return true}
  if(n<0)return false
  if(game)forward(n*Math.PI/2)
  else if(view.walking){
   if(n===0)forward()
   else if(!view.moving)view.look(n===1?Math.PI/4:n===2?Math.PI:-Math.PI/4)
  }else return false
  return true
 }
 return {layout,start,clear,handle,switchTo,forward,move,key,get active(){return !!game}}
}
