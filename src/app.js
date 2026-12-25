import {createReader} from './reading.js'
import {chinese,setLanguage,tr,example,subtitle,nameOf} from './language.js'
import {loadWildlife} from './wildlife.js'
import {createScroll} from './scroll.js'
import {thumbnail} from './animals.js'
import tigerArt from '../art/tiger.png'
import {homeTrail} from './data.js'
import {explore} from './explore.js'
import {offlineAvailable, offlineReady, downloadOffline} from './offline.js'
import {loadScenery} from './scenery.js'
import {programs} from './stage.js'
import {lookup,minimap} from './guide.js'
import {world,venues} from './world.js'
import {icon} from './icons.js'
import {zones,places,nodes,foods,stations} from './data.js'
const $=id=>document.getElementById(id)
const h=(id,s)=>$(id).innerHTML=s
const btn=(a,label,inner=icon(a),cls='btn')=>'<button class="'+cls+'" data-a="'+a+'" aria-label="'+label+'" title="'+label+'">'+inner+'</button>'
const pins=()=>h('pins',venues.map((v,i)=>'<button class="pin '+(i>=6&&i<10?'special':'')+'" aria-label="'+v.name+' '+v.cn+'" data-a="v'+i+'" style="--t:'+v.tone+'">'+(i<6||i>=10?'<i>'+icon('paw')+'</i>':icon('star'))+v.name+'</button>').join(''))
import {nums,colors,rides,acts,feeding,findWord,spell,phrase,portions} from './data.js'
import {speak,tone,ding,stop,unlock,on,toggle,animalSound,phonics,listen,disconnect} from './audio.js'
const modal=$('pop'),pick=a=>a[Math.floor(Math.random()*a.length)],key='zooExplorer-1'
const profile={lang:'en',hanzi:[],stamps:[],words:[],extras:[],timer:0,muted:false}
let photos={},storage=true
try{Object.assign(profile,JSON.parse(localStorage.getItem(key)))
 photos=JSON.parse(localStorage.getItem(key+'-photos'))||{}
}catch{storage=false}
function save(photo=false){
 try{
  localStorage.setItem(key,JSON.stringify(profile))
  if(photo)localStorage.setItem(key+'-photos',JSON.stringify(photos))
 }catch{storage=false}
}
setLanguage(profile.lang)
if(profile.muted)toggle()
const reader=createReader({dialog:showDialog,modal,record:word=>remember(word)})
let scroll,scrollHome=true
let journey,view,inside=false,place=-1,cur=0,room=null,mode='',prompt='',guide1,guide2,travelling=false,quiz=-1
let timerStart=Date.now(),sleeping=false,answer=0,drag,hideHint
const count=()=>profile.stamps.length
const notes=()=>chinese()?profile.hanzi:profile.words
const remember=word=>{
 const list=notes(),value=tr(word)
 if(value&&!list.includes(value)){list.push(value);save()}
}
const choice=(a,label,active=false)=>btn(a,label,label,active?'primary':'plain')
const back=()=>btn('home',scrollHome?'返回长卷':'返回地图',icon('left'),'btn')
const words=()=>zones[place].animals
const active=()=>words()[cur]
function guideClear(){
 clearTimeout(guide1);clearTimeout(guide2);document.querySelectorAll('.glow').forEach(a=>a.classList.remove('glow'))
}
function guide(sel,line=prompt){
 guideClear()
 const target=document.querySelector(sel)
 if(!target)return
 guide1=setTimeout(()=>{if(!modal.open)target.classList.add('glow')},6000)
 guide2=setTimeout(()=>{if(!modal.open&&target.isConnected){speak(line,.87);target.classList.add('nudge')}},10000)
}
function cue(line,zh='',read=true){
 line=tr(line)
 if(chinese()&&line===zh)zh=''
 prompt=line
 h('caption',line?btn('repeat',line,icon('sound')+'<span>'+line+(zh?'<small>'+zh+'</small>':'')+'</span>','cue'):'')
 if(line&&read)speak(line)
}
function hint(text,ms=2200){
 clearTimeout(hideHint);h('hint',text);hideHint=setTimeout(()=>h('hint',''),ms)
}
function spark(){
 ding(true)
 for(let i=0;i<30;i++){
  const a=document.createElement('i')
  a.style.cssText='left:'+Math.random()*100+'%;background:'+pick(['#ff7c42','#fbc914','#16c9b7','#ff679b','#72cbff'])+';animation-delay:'+Math.random()*.37+'s'
  $('fx').appendChild(a);setTimeout(()=>a.remove(),2120)
 }
}
function switcher(){
 return '<div class="language" role="group" aria-label="学习模式">'+
 [['zh','中文识字','中文'],['en','英语启蒙','英语']].map(([v,label,short])=>'<button data-a="lang'+v+'" aria-label="'+label+'" aria-pressed="'+(profile.lang===v)+'"><span>'+short+'</span><span>'+label.slice(2)+'</span></button>').join('')+'</div>'
}
function localizePins(){
 document.querySelectorAll('.pin').forEach((b,i)=>{
  const name=chinese()?venues[i].cn:venues[i].name
  b.setAttribute('aria-label',name);b.title=name
  if(b.lastChild?.nodeType===3)b.lastChild.nodeValue=name
 })
 $('brand').innerHTML=chinese()?'<b>动物</b><b>乐园</b><i></i>':'<b>Zoo</b><b>Explorer</b><i></i>'
 document.documentElement.classList.toggle('mandarin',chinese())
}
function changeLanguage(lang){
 if(travelling||profile.lang===lang)return
 disconnect();stop();guideClear();hint('');profile.lang=lang;setLanguage(lang);save();localizePins();tools()
 if(modal.open&&modal.classList.contains('atlas')){
  if(scrollHome)scroll.setMode()
  view.changeLanguage()
  atlas(atlasTab);return
 }
 if(place===-1){
  if(scrollHome){scroll.setMode();view.changeLanguage()}
  else {
   view.changeLanguage()
   if(quiz!==-1)quest()
   else {cue('');h('assist','');mapPanel()}
  }
  if(!journey.active&&quiz===-1&&!scroll.hasDialogue())speak(chinese()?'中文识字':'English')
 }else{
  const loc=venues[place]
  h('location',chinese()?loc.cn:loc.name+'<small>'+loc.cn+'</small>')
  if(place<6)showAnimal(cur)
  else if(place===6)mode==='colors'?colorGame():showRide(ride)
  else if(place===7)performance(actId)
  else if(place===9)showPick(showAct)
 }
}
function tools(){
 if(scrollHome&&place===-1){
  h('riverTools',switcher()+btn('spread','看全景',icon('scroll')+'<span>看全景</span>')+btn('guidePark','游园地图',icon('map'))+btn('sound',on()?'关闭声音':'打开声音',icon(on()?'sound':'mute'))+btn('gear','家长中心'))
  h('tools','');return
 }
 h('tools',switcher()+(place<0?btn('map','游园地图'):'')+btn('sound',on()?'关闭声音':'打开声音',icon(on()?'sound':'mute'))+btn('gear','家长中心'))
}
function showDialog(title,s,cls=''){
 guideClear()
 disconnect();modal.className=cls;h('pop',(sleeping?'':btn('close','关闭',icon('close'),'exit'))+'<h2>'+title+'</h2>'+s)
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function closeDialog(){if(!sleeping)modal.close()}
modal.oncancel=e=>{if(sleeping)e.preventDefault()}
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)closeDialog()}
function mapPanel(){
 journey.layout()
 $('radar').hidden=false
 h('shortcuts',btn('riverside','漫游动物园',icon('album')+'回到长卷','plain')+btn('atlas0','动物图鉴',icon('paw')+'动物图鉴','plain')+btn('v9','小动物剧场','🐷 小猪跳水','plain')+btn('v8','道路迷宫',icon('steps')+'道路迷宫','plain'))
 h('panel',inside?btn('bus','乘摆渡车',icon('bus')+'摆渡车','plain')+btn('quest','听音寻路',icon('paw')+'听音寻路','primary'):btn('enter','领票入园',icon('ticket')+'领票入园'+icon('arrow'),'primary ticket'))
 h('bag',btn('book','游园护照',icon('book')+'<span>'+count()+'/6</span>')+btn('album','游园相册'))
 h('side','<div>'+btn('plus','放大')+btn('minus','缩小')+'</div>'+btn('center','全园视角'))
 document.querySelectorAll('.pin').forEach((b,i)=>{
  b.classList.toggle('done',profile.stamps.includes(i))
  if(b.querySelector('i'))hIcon(b,profile.stamps.includes(i)?'star':'paw')
 })
}
function hIcon(b,name){b.querySelector('i').innerHTML=icon(name)}
function reset(){
 journey?.clear()
 disconnect();guideClear();closeDialog();stop();hint('');cue('')
 $('game').className='';$('fx').className=''
 $('world').className=''
 $('panel').className='';h('back','');h('bag','');h('side','');h('panel','');h('assist','')
 quiz=-1;mode='';room=null;travelling=false
}
function home(){
 reset();place=-1;cur=0;view?.home()
 $('game').classList.toggle('onRiver',scrollHome)
 $('pins').hidden=$('brand').hidden=scrollHome
 if(scrollHome){
  $('radar').hidden=true;h('shortcuts','');scroll?.start();tools();return
 }
 scroll?.leave();tools();mapPanel()
}
function start(){
 inside=true;remember('Ticket')
 speak('One ticket, please!');ding()
 view.go('south',false,()=>{if(!travelling&&place===-1){speak('Welcome to the zoo!');hint(tr('Welcome to the zoo!')+'　点动物去看看')}})
 mapPanel();hint(tr('One ticket, please!')+'　检票入园')
}
function depart(node,byBus,line,label,done){
 if(travelling)return
 inside=true;travelling=true;closeDialog();guideClear();cue('');journey.clear()
 $('pins').hidden=true;$('radar').hidden=true;h('shortcuts','')
 h('tools','');h('side','');h('bag','');h('assist','');hint('')
 h('panel','<div class="pill">'+(byBus?icon('bus'):icon('paw'))+label+'</div>'+btn('home','停止',icon('close')))
 speak(line)
 view.go(node,byBus,()=>{travelling=false;done()})
}
function visit(i,site,program=0){
 if(travelling)return
 if(i===8){closeDialog();journey.start();return}
 const v=site||venues[i]
 if(v.parent!=null)i=v.parent
 const label=v.cn||zones[i].animals[v.index][1]
 const enterRoom=()=>{
  travelling=true
  view.arrive(i,(r,dancer)=>{
   scroll?.leave();reset();place=i;room=r;cur=0
   $('pins').hidden=$('brand').hidden=true
   $('game').className='inside'+(i===7?' circus':'')
   h('back',back()+'<span id="location">'+(chinese()?venues[i].cn:venues[i].name+'<small>'+venues[i].cn+'</small>')+'</span>')
   tools()
   if(i<6){showAnimal(v.index??0);return updateAnimals}
   if(i===9)return openTheatre(program)
   return i===6?startRide():startCircus(dancer)
  },v)
 }
 if(scrollHome||view.walking){closeDialog();inside=true;enterRoom();return}
 depart(v.node,false,v.name,chinese()?label:label+' · '+v.name,enterRoom)
}
function shuttle(){
 showDialog(chinese()?'摆渡车':'Zoo Bus · 摆渡车','<p>选一站，坐车去看看吧！</p><div class="grid">'+stations.map((s,i)=>btn('station'+i,chinese()?s[2]:s[1],icon('bus')+'<span>'+(chinese()?s[2]:s[1]+'<small>'+s[2]+'</small>')+'</span>','tile')).join('')+'</div>')
 speak('Bus');remember('Bus')
}
function board(i){
 const [node,name,cn]=stations[i];depart(node,true,'Next stop, '+name+'!',chinese()?cn:name,()=>{
  $('pins').hidden=false;tools();mapPanel();view.focus(...nodes[node],1.27)
  hint(chinese()?cn:name+' · '+cn);speak('Stop!')
 })
}
function mini(tab=0){
 const items=tab?places:venues.slice(0,10)
 const list=items.map((v,i)=>{
  const a=tab?'poi'+i:'v'+i,label=tab?v[0]:v.name,cn=tab?v[1]:v.cn
  return btn(a,chinese()?cn:label+' '+cn,'<i style="color:'+(v.tone||'#169777')+'">'+icon(i>=6?'star':'paw')+'</i><span>'+(chinese()?cn:label+'<small>'+cn+'</small>')+'</span>','tile')
 }).join('')
 const plan=tab?'':'<div class="mapPlan">'+$('radar').innerHTML.replaceAll('id="','data-key="')+
  [[-19,-7,'西区草原'],[0,-19,'林间小路'],[14,-32,'秦岭四宝'],[-23,5,'雨林'],[21,6,'东区湖湾'],[0,8,'南大门'],[1,-6,'中心园区'],[4,-36,'瀑布栈道'],[38,4,'珊瑚灯塔']].map(([x,z,l],i)=>'<button data-a="pan'+i+'" style="left:'+((x+44)/92*100)+'%;top:'+((z+43)/70*100)+'%">'+l+'</button>').join('')+'</div>'
 showDialog(chinese()?'游园地图':'Zoo Map · 游园地图','<div class="tabs">'+choice('map','游览图',!tab)+choice('facilities','园内设施',!!tab)+choice('atlas0','动物图鉴')+choice('bus','摆渡车')+'</div>'+plan+'<div class="grid">'+list+'</div>')
}
function poi(id){
 closeDialog();if(id===0&&!inside){start();return}
 const [name,cn,x,z,line]=places[id]
 remember(name);inside=true;mapPanel();view.focus(x,z,1.51)
 speak(line);hint((id===1?'🍦 ':'')+(chinese()?tr(line):line+' · '+cn))
 if(id===1)ding()
 if(id===4)broadcast()
}
function quest(){
 quiz=pick([2,3,4]);const code=quiz-2
 const animal=zones[quiz].animals[0][0].toLowerCase()
 const line=['Turn left!','Go straight!','Turn right!'][code]
 view.focus();cue(chinese()?tr(findWord(zones[quiz].animals[0]))+tr(line):'Find the '+animal+'! '+line,'选对方向，跟着路标走',false);speak(findWord(zones[quiz].animals[0]));setTimeout(()=>{if(quiz===code+2&&!travelling)speak(line)},1640)
 h('panel',[choice('way0','← '+tr('Left')),choice('way1','↑ '+tr('Straight')),choice('way2',tr('Right')+' →'),btn('home','退出寻路',icon('close'))].join(''))
 guide('[data-a=way'+code+']',line)
}
function way(i){
 if(i+2!==quiz){retry();return}
 remember(['Left','Straight','Right'][i]);ding();visit(quiz)
}
function retry(){hint(chinese()?'再试一次！':'Try again!　再试一次');speak('Try again!')}
function broadcast(){
 if(scrollHome||journey.active||view.walking||place!==-1||!inside||modal.open||travelling||quiz!==-1)return
 speak('Penguin feeding time!')
 h('assist',btn('v5','企鹅喂食秀','🐟 '+tr('Penguin feeding time!'),'plain'))
 setTimeout(()=>{if(place===-1)h('assist','')},12400)
}
function passport(){
 const cards=zones.map((v,i)=>btn('v'+i,tr(v.name),'<i style="--ink:'+v.tone+'">'+icon('paw')+'</i>'+(chinese()?v.cn:v.name+'<small>'+v.cn+'</small>'),'stamp '+(profile.stamps.includes(i)?'inked':''))).join('')
 showDialog(chinese()?'游园护照':'Zoo Passport · 游园护照','<p>拍照集章　'+count()+' / 6</p><div class="stamps">'+cards+'</div>'+(count()===6?choice('cert','领取小向导奖状',true):'<p>到展馆拍下喜欢的动物，就能盖一枚章。</p>')+'<div class="row">'+[6,7].map(i=>choice('v'+i,(profile.extras.includes(i)?'★ ':'')+venues[i].cn,profile.extras.includes(i))).join('')+'</div>')
}
function album(){
 const gallery=Object.entries(photos).reverse().map(([key,src])=>{
  const [id,i]=key.split('-').map(Number),name=nameOf(zones[id].animals[i])
  return btn('photo'+key,name,'<img alt="'+name+'" src="'+src+'">'+name,'polaroid')
 }).join('')
 showDialog(chinese()?'游园相册':'My Photos · 游园相册',gallery?'<div class="gallery">'+gallery+'</div>':'<p>还没有照片。去展馆给小动物拍一张吧！</p>'+choice('v0','去萌宠乐园',true))
}
let reviewRow
function review(key){
 const [z,i]=key.split('-').map(Number),row=zones[z].animals[i];reviewRow=row
 showDialog(nameOf(row)+' · '+subtitle(row),'<img class="shot" alt="'+nameOf(row)+'" src="'+photos[key]+'"><p>'+example(row)+'</p><div class="row">'+choice('review','再听一遍')+choice('call','模拟叫声')+choice('album','相册')+'</div>')
 speak(row[0])
}
function parentGate(resume=false){
 const a=3+Math.floor(Math.random()*6),b=4+Math.floor(Math.random()*5);answer=a*b
 const list=[answer,answer-3,answer+2].sort(()=>Math.random()-.5)
 showDialog(resume?(chinese()?'休息一下':'休息一下 · Good night!'):'家长验证','<p>'+(resume?'动物们睡着了，家长验证后可以重新入园。':'请家长回答')+'</p><h2>'+a+' × '+b+' = ?</h2><div class="row">'+list.map(i=>choice('answer'+i,''+i)).join('')+'</div>')
}
function settings(){
 const words=notes()
 const offline=offlineAvailable ? (
  '<h3>离线使用</h3><p id="offlineStatus" role="status">检查离线资源…</p>'+
  '<div class="row"><button class="plain" data-a="prepareOffline" disabled>下载离线资源</button></div>'
 ) : ''
 showDialog('家长中心','<p>已打卡 '+count()+' 个展区，接触了 '+words.length+(chinese()?' 个中文字词':' 个英语词汇')+'</p><div class="words">'+words.map(w=>'<span>'+w+'</span>').join('')+'</div><h3>休息提醒</h3><div class="row">'+[0,10,15,20].map(t=>choice('timer'+t,t?t+' 分钟':'关闭',t===profile.timer)).join('')+'</div>'+offline+'<p>'+(storage?'记录和照片只保存在当前浏览器。':'浏览器存储不可用或已满，新进度可能无法保存。')+'</p>')
 if(offlineAvailable)refreshOffline()
}

let offlineDownload
async function refreshOffline(download=false){
 const status=$('offlineStatus')
 const button=modal.querySelector('[data-a=prepareOffline]')
 if(!status||!button)return
 if(download&&!offlineDownload){
  offlineDownload=downloadOffline().finally(()=>{offlineDownload=null})
 }
 button.disabled=true
 try{
  const pending=offlineDownload
  if(pending){
   status.textContent='正在下载画面和中英语音，请保持此页面打开。'
   await pending
  }
  const ready=await offlineReady()
  status.textContent=ready?'离线资源已就绪，断网后可以在此浏览器重新打开。':'联网下载一次，即可在这台设备离线游玩。'
  button.hidden=ready
  button.disabled=ready
 }catch{
  status.textContent='离线资源未下载完整。请检查网络和设备剩余空间，再重试。'
  button.textContent='重新下载'
  button.disabled=false
 }
}
setInterval(()=>{
 if(!sleeping&&profile.timer&&Date.now()-timerStart>=profile.timer*60000){
  home();sleeping=true;inside=false;$('game').className='night';speak('Good night!');parentGate(true)
 }
},1000)
setInterval(broadcast,180000)
// Exhibit activities share the same models and camera.
let action=0,chewing=0,pulse=0,spots=[],remains=0,feeder=[],reveal=-1,winning=false
function placeModels(){
 const guess=mode==='spot'
 room.camera=mode==='camera'||mode==='captured'
 room.lesson={guess,list:(guess?spots:[cur]).map(i=>words()[i][0]),target:spots.indexOf(cur),show:-1,action:0,chewing:0,elapsed:0,portrait:innerWidth/innerHeight<.82}
 $('panel').classList.toggle('spotting',guess)
}
function updateAnimals(t,dt){
 action=Math.max(0,action-dt*.874);chewing=Math.max(0,chewing-dt*.83)
 pulse+=dt
 const q=room.lesson
 q.action=Math.sin(Math.PI*action)
 q.chewing=chewing*Math.abs(Math.sin(15*t))
 q.show=spots.indexOf(reveal);q.elapsed=pulse
}
function act(k){return btn(k[0],k[1],icon(k[2])+'<span>'+k[1]+'</span>','plain')}
function step(modeline){
 disconnect();guideClear();mode=modeline;winning=false;$('panel').className='';hint('');pulse=0;reveal=-1
 $('fx').className=mode==='camera'?'frame':''
 h('assist',mode==='learn'?'':btn('learn','返回观察',icon('left')+'观察','plain'))
 h('side','')
}
function showAnimal(n){
 cur=(n+words().length)%words().length;step('learn')
 const row=active();remember(row[0]);placeModels();action=.972;chewing=0
 const label=homeTrail.slice(0,4).some(([j,k])=>j===place&&k===cur)&&row[0]!=='Panda'?['Qinling','秦岭四宝']:cur>1?[['Petting Zoo','萌宠乐园'],['Forest','灵长与飞鸟'],['Savanna','非洲草原'],['Valley','山谷'],['Woodland','林地'],['Waterside','水域']][place]:[zones[place].name,zones[place].cn]
 h('side',row[0]==='Tiger'?choice('illustration','看绘本'):'')
 h('location',chinese()?label[1]:label[0]+'<small>'+label[1]+'</small>')
 cue(nameOf(row),subtitle(row))
 h('assist',btn('prev','上一只动物',icon('left'))+btn('next','下一只动物',icon('arrow')))
 h('panel',(chinese()?btn('hanzi','认字组词',icon('book')+'认字','plain'):btn('phonics','首字母拼读','<b>'+row[0][0]+row[0][0].toLowerCase()+'</b> 拼读','plain'))+act(['spot','找一找','paw'])+btn('feed','喂食','<span class="foodpic">'+foods[row[3]][3]+'</span> 喂食','plain')+btn('camera','拍照打卡',icon('camera')+'拍照','primary'))
 guide('[data-a=spot]',findWord(row))
}
function fact(){
 const row=active();action=1;speak(example(row));hint(example(row))
}
function spot(){
 step('spot')
 const list=words().map((_,i)=>i).filter(i=>i!==cur)
 spots=[cur,...list.sort(()=>Math.random()-.5).slice(0,2)].sort(()=>Math.random()-.5)
 placeModels()
 cue(findWord(active()),'听一听，找出这只动物')
 h('panel',spots.map((i,j)=>btn('spot'+i,'选择第'+(j+1)+'只',String(j+1),'btn spotchoice')).join(''))
 guide('[data-a=spot'+cur+']')
}
function chooseAnimal(i){
 if(winning)return
 if(i!==cur){retry();return}
 action=1;reveal=cur;guideClear();spark();winning=true
 cue('Well done!',chinese()?active()[1]:active()[0]+' · '+active()[1])
 h('panel',choice('spot','再找一次')+choice('feed','去喂食',true))
}
function feed(){
 step('feed');placeModels()
 const row=active(),n=portions(place,cur)
 remains=n
 const options=Object.keys(foods).filter(k=>k!==row[3]).sort(()=>Math.random()-.5).slice(0,2)
 feeder=[...options,row[3]].sort(()=>Math.random()-.5)
 cue(feeding(row,n),'点选或拖动食物，喂给'+row[1])
 showFood()
}
function showFood(){
 h('panel',feeder.map((f,i)=>btn('food'+i,tr(foods[f][0]),'<strong>'+foods[f][3]+'</strong>'+tr(foods[f][0]),'food plain')).join('')+'<span class="pill leftcount">× '+remains+'</span>')
 guide('[data-a=food'+feeder.indexOf(active()[3])+']')
}
function eat(i){
 if(mode!=='feed'||winning)return
 const item=feeder[i]
 if(item!==active()[3]){retry();return}
 chewing=1;remains--;remember(foods[item][0]);ding()
 const a=document.createElement('div');a.className='yum';a.innerHTML=foods[item][3]
 if(room.food){a.style.left=room.food[0]+'px';a.style.top=room.food[1]+'px'}
 $('fx').append(a);setTimeout(()=>a.remove(),841)
 if(remains){
  showFood();speak(nums[portions(place,cur)-remains]);return
 }
 winning=true;guideClear();spark();cue('Yummy!','喂食成功！')
 h('panel',choice('feed','再喂一次')+btn('camera','拍照打卡',icon('camera')+'拍照打卡','primary'))
}
function camera(){
 step('camera');placeModels();cue(phrase(active()),'跟着读一读，再按快门')
 h('panel',btn('shutter','按下快门',icon('camera'),'primary shutter')+choice('voice','声音快门'))
 action=1
}
function shutter(){
 if(mode!=='camera')return
 disconnect()
 guideClear();mode='captured';stop()
 const shot=view.shoot()
 const first=!profile.stamps.includes(place)
 if(first)profile.stamps.push(place)
 photos[place+'-'+cur]=shot;save(true)
 spark();speak('Nice photo!')
 const opening='<img class="shot" src="'+shot+'" alt="'+nameOf(active())+'"><p>'+nameOf(active())+' · '+subtitle(active())+'　'+(storage?'已收入游园相册':'已保存在本次游玩中')+'</p>'
 showDialog(first?'新印章！ '+count()+' / 6':tr('Nice photo!'),opening+'<div class="row">'+choice('home',scrollHome?'回长卷':'回地图')+(count()===6?choice('cert','领取奖状',true):choice('next','下一只动物',true))+'</div>','photo')
}
modal.addEventListener('close',()=>{if(mode==='captured'&&room&&!modal.open)showAnimal(cur)})
document.addEventListener('pointerdown',e=>{
 unlock()
 const b=e.target.closest('.food')
 if(!b)return
 drag={x:e.clientX,y:e.clientY,id:+b.dataset.a.slice(4),b}
 b.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
 if(!drag)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.hypot(dx,dy)>8||drag.active){
  drag.active=true;drag.b.style.transform='translate('+dx+'px,'+dy+'px)';drag.b.style.zIndex=5
 }
})
function release(e){
 if(!drag)return
 const {active,b,id}=drag;drag=null;b.style.cssText=''
 if(active&&e.type==='pointerup'){
  b.dataset.skip='true';setTimeout(()=>delete b.dataset.skip,300)
  if(Math.abs(e.clientX/innerWidth-.5)<.31&&Math.abs(e.clientY/innerHeight-.48)<.31)eat(id)
 }
}
document.addEventListener('pointerup',release)
document.addEventListener('pointercancel',release)
// Playground and circus
let ride=0,speed=1,angle=0,targetColor=0,actId=0,balls=3,magic=0,up=0,score=0
function extra(id){
 if(!profile.extras.includes(id)){profile.extras.push(id);save()}
}
function startRide(){
 angle=0;ride=0;speed=1;showRide(0)
 return (t,dt)=>{
  angle+=dt*speed*(ride?.91:.416)
  room.rides[ride].spin(angle)
 }
}
function showRide(n){
 step('ride');ride=n;speed=1;h('assist','')
 room.rides.forEach(({root},i)=>root.visible=ride===i)
 const [name,cn]=rides[ride];cue(name,cn);remember(name)
 h('side',btn('changeRide',rides[1-ride][1],(ride?'🎡 ':'🎠 ')+rides[1-ride][1],'plain'))
 function draw(){
  h('panel',choice('slow',(chinese()?'慢':'Slower 慢'))+choice('pause',speed?(chinese()?'停':'Stop 停'):(chinese()?'出发':'Go 出发'),true)+choice('fast',(chinese()?'快':'Faster 快'))+choice('color','找颜色'))
 }
 draw()
}
function motion(id){
 if(id==='pause')speed=speed?0:1
 if(id==='slow')speed=Math.max(.295,speed-.536)
 if(id==='fast')speed=Math.min(2.92,speed+.722)
 const line=id==='pause'?(speed?'Go!':'Stop!'):id==='slow'?'Slower!':'Faster!'
 cue(line,id==='pause'?(speed?'出发！':'停！'):id==='slow'?'慢一点':'快一点')
 remember(line.slice(0,-1))
 const b=document.querySelector('[data-a=pause]')
 b.textContent=speed?(chinese()?'停':'Stop 停'):(chinese()?'出发':'Go 出发');b.setAttribute('aria-label',b.textContent);b.title=b.textContent
}
function colorGame(){
 step('colors')
 targetColor=pick(colors)
 cue('Find '+targetColor+'!','听一听，点出对应的颜色')
 h('assist',choice('ride','返回游乐设施'));h('side','')
 h('panel',colors.map((c,i)=>btn('pick'+i,tr(c),'<i style="background:'+['#ff4040','#ffd325','#32c15a','#2499ff','#9349db','#ff89ba'][i]+'"></i>','btn color')).join(''))
 guide('[data-a=pick'+colors.indexOf(targetColor)+']')
}
function checkColor(i){
 if(colors[i]!==targetColor){retry();return}
 remember(colors[i]);extra(6);guideClear();spark();cue('Good job!',chinese()?tr(targetColor):targetColor+' · '+['红色','黄色','绿色','蓝色','紫色','粉色'][i])
 h('panel',choice('ride','继续玩')+choice('color','再来一次',true))
}
function startCircus(dancer){
 actId=0;score=0;performance(0)
 return (t,dt)=>{
  action=Math.max(0,action-dt*.895)
  magic+=(up-magic)*(1-Math.exp(-dt*7.43))
  dancer(t,actId,actId===0?balls:magic,Math.sin(action*Math.PI))
 }
}
function performance(n){
 actId=n;mode='circus';magic=0;up=0;action=0;guideClear();winning=false;h('assist','')
 const [name,cn]=acts[n];remember(name)
 h('side',acts.map((a,j)=>choice('act'+j,a[1],j===actId)).join('')+choice('v9','小猪跳水'))
 if(n===0){
  balls=pick([1,2,3,4,5])
  cue('How many balls?','数一数小丑手中的彩球')
  h('panel',nums.slice(1).map((word,j)=>btn('count'+(j+1),tr(word),''+(j+1),'btn numeral')).join(''))
  guide('[data-a=count'+balls+']')
 }else if(n===1){
  cue('Up!','让兔子从魔术帽里跳出来')
  h('panel',choice('up',(chinese()?'↑ 上来':'↑ Up 上来'),true)+choice('down',(chinese()?'↓ 下去':'↓ Down 下去')))
  guide('[data-a=up]')
 }else {
  cue('Jump!','和海豹一起跳！')
  h('panel',choice('jump',(chinese()?'跳！':'Jump 跳！'),true)+choice('clap',(chinese()?'鼓掌':'Clap 鼓掌')))
  guide('[data-a=jump]')
 }
}
function clap(){
 extra(7);action=1;guideClear();speak('Clap your hands!');remember('Clap')
 for(let j=0;j<9;j++)tone(268+Math.random()*300,.082,j*.089,.031,'sawtooth',55)
}
function cast(a){
 if(a.startsWith('count')){
  if(winning)return
  if(+a.slice(5)!==balls){retry();return}
  guideClear();spark();action=1;winning=true
  const line=nums[balls]+(balls===1?' ball!':' balls!')
  cue(line,'数对了！');remember(nums[balls])
  h('panel',choice('act0','再数一次')+choice('act1','看魔术',true))
 }else if(a==='up'||a==='down'){
  guideClear()
  up=a==='up'?1:0;action=1;ding()
  cue(up?'Up!':'Down!',up?'小兔子出来了！':'小兔子藏起来了！')
  remember(up?'Up':'Down')
 }else if(a==='jump'){
  action=1;score++;cue('Jump!','跳了 '+score+' 次！');remember('Jump');guideClear();ding()
 }else if(a==='clap')clap()
 extra(7)
}
function touch(a,i){
 if(sleeping||modal.open||travelling)return
 if(place<0){
  if(a==='lane')return journey.move(i)
  if(a==='forward')return journey.forward(i)
  if(journey.active){
   if(a==='species'){const row=zones[i.parent].animals[i.index];speak(nameOf(row));hint(nameOf(row))}
   return
  }
  if(a==='species')return visit(i.parent,i)
  if(a==='zone')return visit(i)
  if(a==='landmark'){speak(i.name);hint((chinese()?i.cn:i.name+' · '+i.cn));ding();return}
  if(a==='gate')return inside?mini():start()
  if(a==='place')return poi(i)
  if(a==='bus')return shuttle()
  if(a==='sign'){
   const dir=i?'Turn right!':'Turn left!'
   remember(i?'Right':'Left');speak(dir);hint(chinese()?tr(dir):dir+(i?'　向右转':'　向左转'));return
  }
  if(a==='walk'){
   if(!inside){start();return}
   view.go(i,false);return
  }
 }else if(place<6){
  if(mode==='spot'){
   if(a==='animal')chooseAnimal(spots[i])
   if(a==='bush')chooseAnimal(spots[i])
  }else if(a==='animal'&&mode==='learn')fact()
 }else if(place===9)playAct()
 else if(place===6&&mode==='ride')motion('pause')
 else if(place===7&&actId>0)cast(actId===2?'jump':up?'down':'up')
}
function handle(a){
 unlock()
 if(sleeping&&!a.startsWith('answer'))return
 if(a==='langzh'||a==='langen')return changeLanguage(a.slice(4))
 if(reader.handle(a))return
 if(!scrollHome&&place===-1&&!travelling){
  if(a==='map'&&journey.active){journey.switchTo(!view.walking);return}
  if((a==='street'||a==='aerial'||a==='v8')&&quiz!==-1){quiz=-1;guideClear();cue('');mapPanel()}
  if(a==='v8'){inside=true;closeDialog()}
  if(journey.handle(a))return
 }
 if(a==='guidePark'){scrollHome=false;view.setWalk(false);home();return}
 if(a==='town'||a==='riverside'){
  scrollHome=a==='riverside'
  if(!scrollHome){view.setWalk(true);inside=true}
  home();return
 }
 if(scrollHome&&place===-1&&travelling)return
 if(['spread','closeSpread','upstream','downstream','rClose','rSpeak','rRead','rLine','rLearn','rShow','rTour','chapter0','chapter1','chapter2'].includes(a)){scroll.handle(a);return}
 if(a.startsWith('word')){
  const [z,i]=a.slice(4).split('-').map(Number)
  closeDialog();if(place>=0)home();visit(z,lookup(z,i));return
 }
 const m=a.match(/^([A-Za-z]+)(\d+)$/)
 if(m){
  const [,kind,num]=m,i=+num
  switch(kind){
   case 'v':closeDialog();if(place>=0)home();return visit(i)
   case 'atlas':return atlas(i)
   case 'pan':closeDialog();journey.switchTo(false);return view.focus(...[[-19,-7],[0,-21],[14,-32],[-23,5],[21,6],[0,8],[1,-6],[4,-36],[38,4]][i],1.05)
   case 'play':return showPick(i)
   case 'poi':return poi(i)
   case 'station':return board(i)
   case 'way':return way(i)
   case 'food':return eat(i)
   case 'spot':return chooseAnimal(i)
   case 'act':return performance(i)
   case 'pick':return checkColor(i)
   case 'count':return cast(a)
   case 'answer':
    if(i!==answer){parentGate(sleeping);return}
    if(sleeping){sleeping=false;timerStart=Date.now();home();return}
    return settings()
   case 'timer':profile.timer=i;timerStart=Date.now();save();return settings()
  }
 }
 if(a.startsWith('photo'))return review(a.slice(5))
 switch(a){
  case 'home':home();break
  case 'enter':start();break
  case 'gear':parentGate();break
  case 'prepareOffline':refreshOffline(true);break
  case 'close':closeDialog();break
  case 'map':mini();break
  case 'facilities':mini(1);break
  case 'bus':shuttle();break
  case 'quest':quest();break
  case 'plus':view.zoom(1.289);break
  case 'minus':view.zoom(.781);break
  case 'center':view.overview();break
  case 'perform':playAct();break
  case 'sound':toggle();profile.muted=!on();save();tools();if(on()){if(prompt)speak(prompt);else ding()}hint(on()?'声音已开启':'已静音');break
  case 'repeat':disconnect();speak(prompt,.92);break
  case 'book':passport();break
  case 'cert':showDialog('荣誉小小动物园向导','<div class="certificate">'+icon('star')+'<h2>'+(chinese()?'动物乐园':'Zoo Explorer')+'</h2><p>你已集齐 6 枚动物园印章！</p><p>'+tr('Great job!')+'</p></div>');spark();break
  case 'album':album();break
  case 'review':speak(example(reviewRow));break
  case 'call':animalSound(reviewRow[0]);break
  case 'prev':case 'next':case 'learn':
   closeDialog();showAnimal(cur+(a==='prev'?-1:a==='next'?1:0));break
  case 'hanzi':return reader.start(active()[1])
  case 'phonics':{
   const r=active(),phoneme={ch:'tʃ',ow:'aʊ',eLong:'iː',ar:'ɑr',or:'ɔr',o:'ɑ',j:'dʒ',a:'æ',e:'ɛ',sh:'ʃ'}[r[4]]||r[4]
   const len=['sh','ow','ch','eLong','ar','or'].includes(r[4])?2:1
   showDialog(r[0]+' · '+r[1],'<div class="phonic">'+r[0].slice(0,len)+'<span>'+r[0].slice(len)+'</span></div><p>/'+phoneme+'/　'+spell(r)+'</p><p>'+r[2]+'</p><div class="row">'+choice('letter','听拼读')+choice('sentence','听例句')+choice('soundfx','模拟叫声')+'</div>')
   phonics(r);break
  }
  case 'letter':phonics(active());break
  case 'sentence':speak(example(active()));break
  case 'soundfx':animalSound(active()[0]);break
  case 'spot':spot();break
  case 'camera':camera();break
  case 'shutter':shutter();break
  case 'voice':
   showDialog('声音快门','<p>允许本次使用麦克风后，跟读单词就能拍照。只在本机检测音量，不录音、不上传，也不判断发音是否准确。8 秒后自动关闭。</p><div class="row">'+choice('close','用手拍')+choice('listen','开启麦克风',true)+'</div>');break
  case 'listen':
   closeDialog();hint('跟着说 '+nameOf(active())+'！',8300)
   listen(()=>{hint('');shutter()},msg=>hint(msg));break
  case 'illustration':
   showDialog(chinese()?'老虎':'Tiger · 老虎','<img class="shot picture" src="'+tigerArt+'" alt="小老虎抬起前爪，望向飞来的蝴蝶"><p>'+example(active())+'</p><div class="row">'+choice('sentence','听例句',true)+choice('close','继续观察')+'</div>')
   speak(example(active()));break
  case 'feed':feed();break
  case 'ride':showRide(ride);break
  case 'changeRide':showRide(1-ride);break
  case 'pause':case 'fast':case 'slow':motion(a);break
  case 'color':colorGame();break
  case 'jump':case 'clap':case 'up':case 'down':
   if(place===9){spark();speak('Clap your hands!');remember('Clap')}else cast(a);break
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]')
 if(b&&!b.dataset.skip&&view)handle(b.dataset.a)
})
document.addEventListener('keydown',e=>{
 if(modal.open||sleeping||!view)return
 if(!scrollHome&&place===-1&&!travelling&&journey.key(e)){e.preventDefault();return}
 if(e.key==='Escape'&&journey.active){journey.handle('quitRoad');return}
 if(e.key==='Escape'){if(!$('panorama').hidden)scroll.handle('closeSpread');else home()}
 if(scrollHome&&place<0&&!travelling&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();scroll.handle(e.key==='ArrowLeft'?'upstream':'downstream')
 }
 if(mode==='learn'&&['ArrowRight','ArrowLeft'].includes(e.key))handle(e.key==='ArrowLeft'?'prev':'next')
})
document.addEventListener('keyup',e=>{if(view)journey.keyUp(e)})
window.addEventListener('blur',()=>{if(view)view.clearKeys()})
addEventListener('resize',()=>{if(place>=0&&place<6&&room)placeModels()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();disconnect();if(view)view.clearKeys()}})
async function init(){
 h('radar',minimap());pins();localizePins()
 await document.fonts.ready
 try{
  scroll=createScroll({read:reader.start,remember,show:(i,program)=>visit(i,undefined,program),learn:(z,i)=>visit(z,lookup(z,i))})
  await Promise.all([scroll.ready(),loadWildlife(),loadScenery()])
  view=world($('world'),touch)
  journey=explore({view,hint,remember,spark,extra,panel:mapPanel})
  const entry=new URLSearchParams(location.search).get('view')
  if(entry==='walk'||entry==='map'){
   scrollHome=false;inside=true;view.setWalk(entry==='walk')
  }
  home()
  if(entry==='map')view.overview()
  $('loading').hidden=true
 }catch(e){
  console.error(e);h('loading','<strong>Zoo Explorer</strong><span>绘本场景暂时无法加载，请刷新或在新版浏览器中打开。</span>')
 }
}
init()

let atlasTab=0
function atlas(n=0){
 atlasTab=n
 const groups=['中国动物','萌宠','灵长与飞鸟','草原','山谷','森林','水域']
 const list=n===0?homeTrail:zones[n-1].animals.map((_,i)=>[n-1,i])
 const earned=homeTrail.slice(0,4).filter(([z,i])=>notes().includes(nameOf(zones[z].animals[i]))).length
 const tiles=list.map(([z,i],k)=>{
  const [en,zh]=zones[z].animals[i]
  const item=zones[z].animals[i]
  return btn('word'+z+'-'+i,chinese()?zh:en+' '+zh,'<canvas width="156" height="142" class="thumb"></canvas><span>'+nameOf(item)+'<small>'+subtitle(item)+(n===0&&k<4?' · 秦岭四宝':'')+'</small></span>','tile')
 }).join('')
 const title=groups.map((label,j)=>choice('atlas'+j,label,n===j)).join('')
 showDialog('动物图鉴 · '+zones.flatMap(z=>z.animals).length,switcher()+'<div class="tabs">'+title+'</div>'+(n?'':'<p>秦岭四宝 · 已认识 '+earned+' / 4</p>')+'<div class="grid">'+tiles+'</div>','atlas')
 modal.querySelectorAll('.thumb').forEach((canvas,j)=>{
  const [z,i]=list[j]
  thumbnail(canvas,zones[z].animals[i][0])
 })
}
let showAct=0,runTime=0
function showPick(i){
 showAct=i;runTime=0
 const [title,cmd,line]=programs[i]
 cue(line,title+' · 听一听，再点下方按钮')
 h('side',programs.map(([name],j)=>choice('play'+j,name,j===i)).join(''))
 h('panel',choice('perform','▶  '+tr(cmd),true)+choice('clap',(chinese()?'鼓掌':'Clap 鼓掌')))
 guide('[data-a=perform]',cmd)
}
function playAct(){
 guideClear();runTime=.001
 const [title,cmd]=programs[showAct];remember(cmd.slice(0,-1))
 cue(cmd,title);extra(9)
}
function openTheatre(program){
 mode='theatre';showPick(program)
 return (t,dt)=>{
  if(runTime>0){
   const prev=runTime
   runTime+=dt
   if(showAct===0&&prev<1.97&&runTime>=1.97){
    cue('Splash!','扑通，水花飞起来了！')
    for(let i=0;i<21;i++)tone(190+Math.random()*580,.27,i*.022,.036,'sine',1382)
   }
   if(showAct===0&&prev<3.35&&runTime>=3.35)cue('Swim!','小猪游回岸边')
   if(showAct===3&&Math.floor(runTime*3)>Math.floor(prev*3))tone([523,659,784,1047,880,784,659,587][Math.floor(runTime*3)%8],.294,0,.059)
   if(runTime>5.7){runTime=0;cue(programs[showAct][2],'再演一次吧！');ding()}
  }
  room.run(t,showAct,runTime)
 }
}
