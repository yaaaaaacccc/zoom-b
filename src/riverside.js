import {brush,clamp,cos,sin,PI,TAU,min,max,abs,random} from './ink.js'
import {animal,dimensions} from './animals.js'
const ochre='#e09236',ivory='#fff4c2',red='#c5472c',umber='#58331f',jade='#237362'
const arc=(t,start,duration)=>sin(PI*clamp((t-start)/duration))**2
function ripple(G,x,y,w,t){
 const {e}=G
 for(let i=0;i<3;i++){
  let u=(t*.65+i/3)%1
  G.g.save();G.g.globalAlpha=.76*(1-u)
  e(x,y,w*(.38+u*.77),w*(.058+.113*u),null,'#fffcce',2.3)
  G.g.restore()
 }
}
function heart(G,x,y,t,s=1){
 const {p,at,restore,e}=G
 at(x,y-29*t,s*(.54+sin(PI*t)*.661),.12*sin(t*9))
 p('M0 9 C-30 -8 -9 -25 0 -13 C10 -26 29 -8 0 9Z','#fb655c','#fff9de',2.78)
 e(-8,-10,3,2,'#fffacb');restore()
}
function butterfly(G,x,y,t,s=1){
 const {at,restore,e,l,p}=G
 at(x,y,s,.32*cos(t*3.8))
 for(const i of [-1,1]){
  at(0,0,i*(.652+.337*cos(t*14.17)),0,1)
  p('M0 2Q2 -14 13 -16Q20 -17 15 -7Q12 4 3 3Z','#ffb533','#713922',2.6)
  e(6,5,6.47,6.21,'#ff842c','#77342a',1.86)
  e(10,-9,3,3,ivory);restore()
 }
 l(0,-5,0,8,3,umber);restore()
}
function skiff(G,x,y,t,passenger,add){
 const {g,at,restore,p,l,b,e}=G
 const glint=.013*sin(t*2)
 ripple(G,x,y,121,t)
 at(x,y,1,glint)
 // Low, solar-roofed sightseeing launch. Separate reflection, glazing and hull.
 e(-4,6,119,8,'#07525165')
 for(let j=0;j<6;j++){
  const w=77-j*9,dx=9*sin(t*2.4+j)
  l(-w+dx,9+j*3,w+dx,10+j*3,2.6,j%2?'#b6f2e87a':'#086b7659')
 }
 p('M-112 -43L93 -46L104 -16L-109 -17Z','#227279','#174253',1.5)
 p('M-93 -40L74 -40L80 -27L-99 -27Z','#cedcce')
 for(const xx of [-102,11,68])l(xx,-37,xx-12,-93,4.3,'#f9ffe9')
 b(-127,-97,202,6,3,'#2a6568','#f6fffa',2)
 p('M-99 -97L-84 -103L40 -103L63 -97Z','#416773')
 p('M-103 -87L-27 -87L-7 -42L-100 -41Z','#96e6eb53','#e0f8ed',2.5)
 for(let j=0;j<5;j++)l(-85+j*6,-84,-98+j*6,-51,1.45,'#faffff78')
 animal(g,passenger,44,-22,passenger==='Penguin'?.36:.39,t,{painted:true,shadow:false})
 p('M-127 -40Q-28 -32 126 -49L112 -24Q99 -3 83 0L-111 -2Z','#faf9e7','#2d565a',1.6)
 p('M-117 -14Q79 -8 115 -34L109 -21Q98 -4 83 0L-111 -2Z','#137b91')
 p('M-125 -35Q-41 -25 122 -44',null,'#f49d48',4.32)
 for(let j=-4;j<4;j++)e(j*21,-22+cos(j)*3,5,3.2,'#286472')
 for(let j=0;j<3;j++)l(67+22*j,-41,67+22*j,-60,1.82,'#eee7d9')
 l(67,-60,113,-60,2,'#fff')
 e(-68,-42,13,13,null,'#f07132',5)
 for(let i=-1;i<2;i+=2){l(-68,-42+11*i,-68,-42+15*i,4,'#fff');l(-68+i*12,-42,-68+i*14,-42,4,'#fff')}
 restore()
 add('sight',1,x,y-44,124,54)
 add('friend',passenger,x+44,y-56,36,39)
}
function kite(G,x,y,t,px,py){
 const {at,restore,g,l,p,e}=G
 g.beginPath();g.moveTo(px,py)
 g.quadraticCurveTo((px+x)*.5-55,(py+y)*.5+86,x,y)
 g.lineWidth=1.47;g.strokeStyle='#f8eec5ee';g.stroke()
 at(x,y,1,.173*sin(t*2.1)-.123)
 for(const d of [-1,1]){
  at(0,0,d,0,1)
  p('M-1 -7Q31 -54 51 -34 Q25 -3 8 4 Q34 18 18 34L-3 13Z',red,umber,2.51)
  p('M7 -9Q29 -42 41 -32Q26 -13 9 -6M7 9L18 23L12 23Z','#fac845')
  e(29,-25,6,5,ivory)
  p('M10 29 Q21 49 '+(7+15*sin(t*3))+' 69 Q-4 90 10 102',null,'#ff9f3f',3)
  restore()
 }
 e(0,0,10,20,jade,umber,2);e(0,-15,13,12,'#f28635',umber,2)
 for(const i of [-1,1]){e(i*6,-15,4,5,ivory);e(i*6,-14,2,3,umber)}
 restore()
}
function lantern(G,x,y,t,s){
 const {at,restore,e,b,l,p,g}=G
 at(x,y,s,.174*sin(2*t))
 const glow=g.createRadialGradient(0,0,1,0,0,65)
 glow.addColorStop(0,'#ffdd58c9');glow.addColorStop(1,'#ffdb4e00')
 e(0,0,65,65,glow)
 p('M-21 -14Q0 -32 21 -14L14 21Q0 28 -14 21Z','#ff7a28','#b94817',2.1)
 p('M-11 -17Q0 -21 11 -17L7 19Q0 24 -7 19Z','#ffbb33')
 e(0,14,6,10,'#fff89b');e(0,21,14,3,ivory,'#b75b20',2)
 restore()
}
function birds(G,t,x0,index){
 const {at,p,restore}=G
 for(let j=0;j<6;j++){
  const x=x0+(t*44+index*624+2400-j*47)%2450-238
  const y=137+16*sin(t*.964+j*.54)+abs(j-2)*14
  at(x,y,.776+.15*cos(j*2),.085*sin(t))
  const h=16*sin(t*6+j*1.75)
  p('M-28 '+h+'Q-11 '+(h-3)+' 0 0 Q7 '+(h-3)+' 22 '+h,null,'#334d4c',3.22)
  p('M-21 '+h+' Q-6 '+(h+1)+' 0 0 Q9 '+(h+2)+' 19 '+h,null,'#fff2ce',1.8)
  restore()
 }
}
function fireworks(G,t){
 const {l,star}=G
 for(let k=0;k<3;k++){
  const u=(t/5.71+k*.354)%1
  if(u>.54)continue
  const v=u/.54,r=101*(1-(1-v)**3)
  for(let j=0;j<22;j++){
   const a=j*TAU/22,X=[373,1220,1733][k]+r*sin(a),Y=142+r*cos(a)+84*v*v
   G.g.save();G.g.globalAlpha=.94*(1-v*v)
   l(X,Y,X-16*sin(a),Y-16*cos(a),2.6,'#ffef96')
   star(X,Y,4.3,'#fffadd','#ffa625',1.1);G.restore()
  }
 }
}
// Motions follow the riverbanks. Each interaction and its hit area share the same coordinates.
export function scene(g,id,t,details){
 const G=brush(g),{e,p,at,restore,star,l}=G
 const {pointer,add,chosen,age}=details
 const living=[]
 let count=0
 const mark=(type,value,x,y,w,h,slot=0)=>add(type,value,x,y,w,h,slot)
 const rand=random(442+id*613)
 function friend(n,x,y,h,opts={}){
  if(y>690)y=min(y,details.ground??860)
  const [w0,h0]=dimensions(n),s=h/h0,w=w0*s
  const slot=++count,selected=chosen===n&&details.slot===slot,excited=selected&&age<1.47
  const dx=pointer.x-x,dy=pointer.y-y+h*.5,near=clamp(1-Math.hypot(dx,dy)/240)
  const phased=t+(opts.seed||0)
  const wave=excited?1:opts.wave
  const act=excited?sin(age*PI/1.47):opts.action||0
  living.push([y,()=>{
   if(!opts.floating){
    at(x,y,1,-.056)
    const shade=g.createRadialGradient(-.09*w,0,1,-.09*w,0,w*.72)
    shade.addColorStop(0,'#2a270dc5');shade.addColorStop(.57,'#3a351454');shade.addColorStop(1,'#38411000')
    at(0,0,1,0,.18);e(-w*.12,-6,w*.751,w*.73,shade);restore();restore()
   }else ripple(G,x,y-4,w*.46,phased)
   g.save()
   if(opts.floating){g.beginPath();g.rect(x-w,y-h*1.4,w*2,h*1.28);g.clip()}
   animal(g,n,x,y,s,t,{phase:opts.seed||0,painted:true,shadow:false,...opts,look:near*clamp(dx/100,-1,1),up:near*clamp(dy/100,-1,1),
    tilt:(opts.tilt||0)+near*clamp(dx/96,-1,1)*.16,action:max(act,.22*near),wave:wave||.388*near,happy:excited&&age>.26&&age<.934})
   restore()
   if(opts.floating)e(x,y-.108*h,.32*w,2.95,'#c5f6dabe')
   if(excited)for(let k=0;k<3;k++){
    const f=clamp((age-.133*k)/1.044)
    if(f>0&&f<1)heart(G,x+(k-1)*(22+14*f),y-h-13-f*17,f,.977)
   }
   mark('friend',n,x,y-h*.538,max(33,w*.488),max(37,h*.551),slot)
  }])
 }
 function chase(x,y,off=0){
  const q=t+off,b=sin(q*.709),d=sin(q*.717-1.16)
  const bx=x+109*b,by=y-137+22*sin(q*2.55)
  const leg=q%6.4,progress=clamp((leg%3.2-.45)/.78)
  const hop=4*progress*(1-progress)
  friend('Rabbit',x+54*(leg<3.2?2*progress-1:1-2*progress),y,108,{flip:leg>=3.2,leap:hop,seed:off})
  living.push([y+4,()=>{butterfly(G,bx,by,t,1.15);mark('sight',9,bx,by,22,23)}])
 }
 function swim(n,x,y,h,k=0){
  const s=t*.276+k
  friend(n,x+108*sin(s),y+7*sin(3*s),h,{floating:true,flip:cos(s)<0,seed:k,action:.119*sin(t*2)+.12})
 }
 // River highlights and changing rings.
 for(let i=0;i<111;i++){
  const x=120+rand()*1760,y=549+rand()*84
  if(id===1&&x>789&&x<1235)continue
  const a=sin(t*2.4+i*5.73),w=3+rand()*12
  if(a>0)e(x+8*cos(t+i),y,w*a,1.4*a,'#fffcefbf')
 }
 birds(G,t,0,id)
 mark('sight',8,1000,577,1000,79)
 mark('sight',7,1000,935,995,88)
 if(id===1){
  mark('sight',0,1005,543,171,118);mark('sight',5,535,374,334,106)
  mark('sight',5,1518,395,298,95)
  friend('Chicken',392,761,78,{flip:true})
  const u=.298*t
  for(let k=0;k<4;k++){
   const a=u-k*.334
   friend('Duck',456+207*sin(a),598+31*cos(a),k?31:61,{floating:true,flip:cos(a)<0,seed:k*.39,duckling:k>0})
  }
  skiff(G,1523+120*cos(t*.217),604+13*sin(t*.438),'Pig'===chosen?t*1.4:t,'Pig',mark)
  friend('Pony',213,814,143,{walk:abs(cos(.7*t))*.71,flip:false,scarf:jade})
  friend('Tiger',606,822,158,{walk:.574*abs(cos(t*.88)),scarf:jade,flip:false})
  const pandaX=899
  friend('Panda',pandaX,842,214,{hat:true,scarf:'#d4472b',wave:arc(t%9,0,2.9),chew:arc(t%9,4,2.6)*abs(sin(t*10))})
  chase(1156,848)
  const kx=1276+83*cos(t*.481),ky=204+37*sin(t*.793)
  kite(G,kx,ky,t,1329,453);mark('sight',2,kx,ky,48,49)
  friend('Red panda',1408,822,157,{flip:true,blossom:true,wave:.741+.151*sin(t*3),tilt:.049*sin(t)})
  friend('Monkey',1620,766,117,{flip:true,walk:abs(cos(t*.584)),wave:arc(t%7,1,2)})
  const sniff=arc(t%9,2.4,3.8)
  l(1728,758,1731,724,3,'#57812c')
  for(let j=0;j<5;j++)e(1731+8*cos(TAU*j/5),724+8*sin(TAU*j/5),6,6,'#ff9696','#c35a43',1.3)
  e(1731,724,5,5,'#ffde59')
  friend('Squirrel',1786,789,92,{flip:true,bow:16*sniff,tilt:.28*sniff,happy:sniff>.66,chew:abs(sin(t*5))})
 }else if(id===0){
  mark('sight',4,482,347,150,189);mark('sight',6,1473,343,155,97)
  for(let j=0;j<51;j++){
   const u=(t*1.07+j*.323)%1,x=522+(rand()-.53)*(50+u*46)
   if(u<.8)e(x+35*u,241+412*u*u,1.8,1+u*16,'#e9f8ffd1',null,0,.207)
   else e(x,507-35*abs(sin(PI*(u-.8)*5)),6,3,'#f9ffffae')
  }
  swim('Swan',464,600,74);swim('Swan',316,643,63,.25)
  swim('Otter',1250,612,84,1)
  skiff(G,858+111*sin(t*.221),617+5*cos(t*.79),t,'Squirrel',mark)
  friend('Frog',246,734,74,{action:arc(t%6,1.6,.72)})
  friend('Takin',459,818,151,{scarf:'#b64221',bow:16*arc(t%9,3,3)})
  friend('Golden snub-nosed monkey',746,778,128,{wave:arc(t%6,1,2),flip:true})
  friend('Panda',945,842,192,{asleep:(t%21)>13.2,chew:abs(sin(t*8)),happy:sin(t)>.877})
  friend('Red panda',1186,815,138,{flip:true,scarf:jade})
  friend('Crested ibis',1379,756,133,{action:arc(t%7,3,2.1),flip:true})
  for(let i=0;i<2;i++){
   const a=t*.53-i*.343
   friend('Sika deer',1576+i*177,839-i*29,i?103:176,{flip:true,walk:abs(cos(a))*.45,bow:14*arc(a%6,1,1.55),seed:i*.6})
  }
 }else{
  fireworks(G,t)
  for(let j=0;j<10;j++){
   const x=271+j*154+47*sin(t*.27+j*4)
   const y=339-(t*(7+j%3)+j*193)%401
   lantern(G,x,y,t+j,.671+j%3*.213)
   mark('sight',3,x,y,25,32,j)
  }
  mark('sight',3,155,389,106,47,10);mark('sight',1,1781,433,183,49)
  mark('show',9,1122,362,245,98)
  mark('show',6,391,291,147,143);mark('show',7,678,377,88,90)
  skiff(G,658+244*sin(t*.198),600+8*sin(t*.684),t,'Penguin',mark)
  swim('Seal',1287,606,86)
  friend('Peacock',302,787,145,{action:arc(t%8,1.3,3.6)})
  friend('Elephant',571,843,220,{scarf:red,action:arc(t%6,1,2.83)})
  friend('Pig',847,829,108,{run:chosen==='Pig'&&age<.8})
  friend('Lion',1101,829,170,{scarf:jade,action:arc(t%6,1.81,3.45)})
  friend('Parrot',1342,788,122,{flip:true,action:.786})
  friend('Red-crowned crane',1554,843,185,{flip:true})
  chase(1797,827,3.1)
 }
 living.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]())
 for(let i=0;i<41;i++){
  const u=(t*.052+i*.146)%1
  const x=rand()*2020+58*sin(u*9+i)+u*96,y=u*1070-28
  const a=sin(t*1.98+i*3.1)
  if(id===2){if(y>150)e(x,y,2.33+a,3.4+a,'#fff299c1');continue}
  e(x,y,5.9,1.22+abs(a)*1.8,i%2?'#ffbeb1e6':'#ffe6c8ed',null,0,t*.96+i)
 }
}
