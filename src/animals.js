import {fur} from './colors.js'
import {sin,cos,PI,TAU,abs,min,max,clamp,shade,brush} from './ink.js'
const ink='#412836',black='#323043',cream='#fff0c9',white='#fffdf1',pink='#ff9a90',orange='#f88727',red='#f3484c',blue='#2384ba',gold='#ffbd35'
const sides=[-1,1]
const birds=['Parrot','Penguin','Duck','Flamingo','Peacock','Chicken','Eagle','Owl','Toucan','Swan','Golden eagle','Crested ibis','Red-crowned crane']
const small=['Panda','Red panda','Koala','Raccoon','Otter','Sloth','Monkey','Golden snub-nosed monkey','Gorilla','Orangutan','Lemur','Kangaroo','Meerkat','Bear','Sun bear','Polar bear','Rabbit','Squirrel','Bat']
const water=['Whale','Seal','Dolphin','Walrus','Crocodile','Chinese alligator','Axolotl','Frog','Snake','Turtle','Tortoise','Chameleon','Gecko','Armadillo']
const colors={'Crested ibis':'#fff1e5','Red-crowned crane':white,'Golden eagle':'#905430','Chinese alligator':'#597f6c','Golden snub-nosed monkey':'#ffb430','Sika deer':'#dd8342','Milu deer':'#af7245',Takin:'#efbf76'}
const measure={Giraffe:[202,271],Elephant:[260,166],Rabbit:[169,213],Kangaroo:[224,201],Lion:[251,194],Panda:[174,167],Koala:[195,161],Pig:[207,142],Flamingo:[174,205],Peacock:[228,194],Swan:[184,159],Camel:[242,219],Goat:[209,191],Alpaca:[211,209],Sheep:[211,153],Bat:[253,156],Hippo:[236,145],Rhino:[237,159],Pony:[215,179],Zebra:[223,184],Takin:[241,178],Buffalo:[242,178],Gazelle:[220,232],Capybara:[218,138],Cow:[230,166],Fox:[257,170],Wolf:[249,171],Owl:[147,155],Toucan:[201,158],Penguin:[156,157],Duck:[146,142],Seal:[232,132],Walrus:[235,144],Whale:[258,145],Dolphin:[246,133],Frog:[176,128],Snake:[181,173],Chameleon:[227,154],Gecko:[226,124],Turtle:[224,124],Tortoise:[221,124],Armadillo:[239,119],Axolotl:[240,127]}
let illustration,measureArt
export function setIllustrations(draw,measure){illustration=draw;measureArt=measure}
export function dimensions(n){
 const original=baseDimensions(n)
 return measureArt?.(n,original[1])||original
}
export function thumbnail(canvas,name){
 const [w,h]=dimensions(name),scale=min(canvas.width*.91/w,canvas.height*.88/h)
 animal(canvas.getContext('2d'),name,canvas.width/2,(canvas.height+h*scale)/2,scale,1.11,{still:true})
}
function baseDimensions(n){
 if(n.toLowerCase().includes('deer'))return [230,233]
 if(['Crested ibis','Red-crowned crane'].includes(n))return [192,205]
 return measure[n]||(birds.includes(n)?[162,161]:small.includes(n)?[204,172]:water.includes(n)?[291,111]:[246,155])
}
const bell=(x,s,d)=>sin(PI*clamp((x-s)/d))**2
const seeds=new Map()
export function animal(g,n,x,y,scale,time,opts={}){
 if(illustration?.(g,n,x,y,scale,time,opts))return
 const {at,restore,l,b,e,p}=brush(g,opts.painted)
 const is=(...a)=>a.includes(n),c=colors[n]||fur[n],deep=shade(c,.73),edge=shade(c,.505)
 const {walk=0,action=0,chew=0,look=0,up=0,flip=false,angle=0,shadow=true,phase=0}=opts
 if(!seeds.has(n))seeds.set(n,[...n].reduce((a,b)=>(a*71+b.charCodeAt(0))%1003,0)*.009)
 const seed=seeds.get(n)+phase,t=time*(n==='Sloth'?.46:.987+.091*sin(seed))+seed
 const cycle=t%9,blink=bell(cycle,.51,.209)+bell(cycle,4.76,.188)+bell(cycle,5.068,.148)+bell(cycle,7.74,.194)
 const alert=bell(cycle,1.32,2.38),sniff=bell(cycle,5.2,1.77),flick=bell(cycle,3.2,.464)+bell(cycle,3.68,.421)
 const wag=.154*sin(t*2.12)+.084*cos(t*3.93)+action*.267*sin(t*11),gaze=clamp(look*(flip?-1:1)+.277*alert-.397*sniff,-1,1)
 const breath=sin(2.79*t),stride=sin(t*9.7)*walk
 const jump=is('Rabbit','Frog','Kangaroo')?max(action,abs(stride),bell(cycle,2.8,.872)*.61,bell(cycle,3.71,.59)*.32):0
 const bounce=jump*29+abs(stride)*3+(is('Dolphin','Parrot','Bat','Eagle','Golden eagle')?action*19:0)
 const [w,h]=dimensions(n)
 at(x,y,scale,angle)
 if(shadow)e(0,-1,w*(.364-bounce*.002),8.9,'#3b352636')
 at(0,-bounce,flip?-1:1,0,1)
 const tilt=(opts.tilt||0)+.047*sin(t*1.784)+.125*alert-.103*action+.063*chew
 const nod=(opts.bow||0)+1.65*breath+sniff*4+chew*4-action*4
 const spot=(x,y,r=2)=>e(x,y,r,r,ink)
 const eye=(x,y,r=8,i=1)=>{
  at(x,y,1,.034*i)
  if(blink>.72||opts.happy||opts.sleep){p('M-8 0Q0 -7 8 0',null,ink,3.1)}
  else{
   at(gaze*2.54,up*2,1,0,1-.86*blink)
   e(0,0,r*1.17,r*1.32,ink);e(.25,.4,r*.979,r*1.12,'#995028')
   e(-i*.51,-r*.214,r*.888,r*.967,'#281c2c')
   e(-r*.285,-r*.62,r*.354,r*.354,'white')
   e(.456*r,.272*r,r*.167,r*.167,white)
   restore()
  }
  restore()
 }
 function smile(y,w=11,happy=false){
  at(0,y,w/11)
  const a=opts.sleep?.052:(happy?.435:.066)+action*.442+chew*.533
  if(a>.15){
   at(0,0,1,0,a);p('M-12 0Q0 4 12 0Q10 16 0 16T-12 0','#682b3f',ink,2.4)
   e(0,11,6.4,3.9,'#ff8585');restore()
  }else p('M-10 0Q0 9 10 0',null,ink,2.6)
  restore()
 }
 function nose(y,base=ink,w=9){
  at(0,y,w/9)
  p('M-9 -2Q-9 -7 0 -6T9 -2Q8 1 2 5Q0 7 -2 5Z',base,ink,1.74)
  e(-2,-3,3,1.3,'#fff9ea83');restore()
 }
 function tuft(x,y,s,color){
  at(x,y,s);p('M-15 3 Q-8 -1 -12 -11 Q-2 -10 0 -5 Q1 -11 11 -13 Q7 -6 9 -4 L19 -5 L14 4Z',color);restore()
 }
 function ear(i,x,y,kind='round',size=1){
  at(i*x,y,size*i,i*(.1+.22*flick+.099*sin(t*2.64+i)+action*.17),size)
  if(kind==='point'){
   p('M-24 5 Q-17 -25 9 -39 Q20 -42 19 -28 Q24 -6 16 8Z',c,edge,3)
   p('M-12 0Q0 -21 12 -29L12 1',pink)
  }else if(kind==='rabbit'){
   e(0,-33,16,48,white,'#b07c68',2.9,.147);e(0,-34,8,38,'#ffafa8',null,0,.147)
  }else if(kind==='leaf'){
   p('M-9 5 Q-4 -25 38 -24 Q31 11 1 9Z',c,edge,2.7)
   p('M1 3 Q10 -13 29 -17 Q23 -1 1 3','#e78e72')
  }else{
   const dark=is('Panda','Tiger','Leopard','Cheetah','Lemur')
   e(0,0,19,19,dark?black:c,dark?ink:edge,2.87)
   e(0,1,12,12,is('Panda')?'#534353':is('Koala')?white:pink)
  }
  restore()
 }
 function whiskers(i,x,y){
  for(let j=-1;j<=1;j++){
   l(x*i,y+j*3,(x+21-abs(j)*2)*i,y+j*7,1.45,'#583633')
   spot(i*(x-7+abs(j)*3),y+j*4,1.08)
  }
 }
 function tail(x,y){
  at(x,y,1,wag)
  if(is('Pig')){
   p('M2 0C-9 -4 -13 -22 -21 -16C-36 -6 -14 1 -18 -10Q-20 -20 -32 -10',null,'#c9525c',5)
  }else if(is('Fox','Squirrel','Red panda','Lemur','Raccoon','Kangaroo','Otter')){
   const thick=is('Fox','Squirrel','Red panda','Raccoon')
   const sw=thick?33:17
   const d='M2 0 C-38 7 -48 -10 -50 -43 Q-51 -72 -71 -65'
   p(d,null,edge,sw+4);p(d,null,c,sw)
   if(is('Fox'))p('M-53 -58Q-57 -71 -71 -65',null,white,sw)
   if(is('Raccoon','Lemur','Red panda'))for(let k=0;k<4;k++)e(-50+k*k*1.44,-55+k*18,sw*.54,6,is('Red panda')?cream:black,null,0,-k*.206)
  }else if(!is('Gorilla','Orangutan','Sloth','Panda','Rabbit','Koala','Bear','Sun bear','Polar bear','Bat','Meerkat')){
   const d='M8 0C-31 3 -31 -18 -35 -42Q-38 -69 -54 -54'
   const sw=is('Tiger','Wolf','Hyena','Leopard','Cheetah')?13:is('Monkey','Golden snub-nosed monkey')?10:5
   p(d,null,edge,sw+3);p(d,null,c,sw)
   if(is('Tiger','Leopard','Cheetah'))for(let k=0;k<3;k++)e(-36+k*k*1.74,-45+k*13,7.558,3.87,ink,null,0,-k*.201)
   e(-54,-54,is('Lion')?9:6,is('Lion')?13:7,is('Lion')?'#ae4927':is('Tiger','Pony','Zebra','Giraffe','Cow')?ink:c,null,0,.74)
  }
  restore()
 }
 function fourFeet(){
  const cat=is('Lion','Tiger','Leopard','Cheetah','Hyena','Fox','Wolf')
  const giraffe=is('Giraffe'),deer=n.toLowerCase().includes('deer')||is('Gazelle')
  const tall=giraffe||deer||is('Alpaca','Camel'),horse=is('Pony','Zebra')
  const big=is('Elephant','Hippo','Rhino','Buffalo','Takin')
  const bodyY=giraffe?-99:tall?-78:big?-64:is('Pig','Sheep','Capybara')?-48:-60
  const headY=giraffe?-207:tall?-147:bodyY-(is('Lion')?48:horse?53:41)
  const bodyX=is('Pig')?-8:-5,radius=big?73:61,L=big?18:cat?12:10
  const headX=is('Elephant')?36:cat?39:52
  tail(bodyX-radius+7,bodyY)
  for(const side of [-1,1]){
   for(const i of sides){
    const height=-bodyY-(side<0?5:0)
    const raise=cat&&i===1&&side>0?action:0
    at(bodyX+i*radius*.605-side*9,bodyY-raise*8,1,side*i*stride*.261-raise*.754)
    const foot=big||is('Pig','Sheep','Zebra','Cow','Pony','Goat')||tall
    const legColor=side<0?deep:c
    at(0,0,L/12,0,height/60)
    p(i<0?'M-12 -4Q-21 11 -13 23Q-15 47 -12 56L12 56Q8 42 12 29Q25 6 14 -3':'M-12 0Q-11 15 -11 26L-11 54L11 54Q9 35 12 22L13 0',legColor,edge,2)
    if(side>0)e(0,-2,14.45,7.6,legColor)
    p('M-9 22L-4 41L-6 50L-10 49Z','#4f19321c')
    restore()
    if(is('Tiger','Zebra'))for(let j=0;j<2;j++)e(0,height-18-j*10,L,2.8,black,null,0,.18)
    b(-L-1,height-12,2*L+7,13,6,foot?(big?'#90869a':is('Pig')?'#ad5255':black):cream,edge,2.22)
    if(!foot||big)for(const k of [-1,1])l(3+k*4,height-5,3+k*4,height-.5,1.7,edge)
    restore()
   }
   if(side===-1){
    at(bodyX,bodyY,1,0,1+breath*.027)
    if(is('Camel'))e(-22,-27,32,42,c,edge,2.5)
    e(0,0,radius,big?48:37,c,edge,2.83)
    g.save();g.clip()
    e(9,32,56,13,is('Pig')?'#ffb6af':cream)
    if(is('Zebra','Tiger')){
     for(let k=-3;k<=3;k++){
      at(k*15,-36+abs(k)*2,1,(-k*.097+.061))
      p('M-7 -3Q-6 24 3 42Q4 19 8 -6Z',black);restore()
     }
    }
    p('M-72 -6Q-42 40 60 9Q21 54 -51 40Z','#75302c14')
    if(is('Cow','Leopard','Cheetah','Hyena','Giraffe','Sika deer','Deer')){
     for(let k=-3;k<=3;k++)for(let j=0;j<3;j++){
      const size=is('Cow')?17:giraffe?7.45:is('Sika deer','Deer')?3:5
      const tone=giraffe?'#af5721':deer?white:ink
      if(is('Cow')&&(j+k)%3)continue
      e(k*18+j%2*8,-26+j*21+4*sin(j*2+k),size,size*1.09,tone,null,0,k)
      if(is('Leopard'))e(k*18+j%2*8,-26+j*21+4*sin(j*2+k),2.5,2.6,c)
     }
    }
    restore()
    if(is('Sheep','Alpaca'))for(let j=0;j<12;j++)e(49*cos(j*PI/6),26*sin(j*PI/6),16,16,white)
    restore()
   }
  }
  const graze=tall?sniff*.312:0
  at(30,bodyY,1,graze)
  if(giraffe||tall||horse){
   const dy=headY-bodyY
   if(giraffe||horse)for(let j=0;j<7;j++)e(3+j*3,dy*j/7,14,12,is('Zebra')?black:'#9a4619')
   l(0,0,headX-30,dy,42,edge);l(0,0,headX-30,dy,37,c)
   if(giraffe||is('Zebra'))for(let k=0;k<5;k++)e(k*5-5,dy*(k+.2)/5,10,6,giraffe?'#b66420':black,null,0,-.21)
  }
  if(opts.scarf){
   at(headX-32,headY-bodyY+36)
   p('M-27 -14Q0 -3 23 -10Q24 4 14 14L-17 9L-29 19L-38 2L-27 3Z',opts.scarf,'#774336',2.23)
   e(12,11,5,5,gold,'#905f2a',1.65);restore()
  }
  at(headX-30,headY-bodyY+nod,1,tilt-graze*.596)
  if(is('Lion')){
   for(let k=0;k<16;k++){
    const a=k*PI/8;at(0,3,1,a)
    p('M-20 -35 Q-30 -72 0 -84 L-2 -76 Q19 -73 23 -38Z',k%2?'#ae4223':'#c65122','#973f28',2.4);restore()
   }
   e(0,0,64,63,'#e67426')
  }
  for(const i of sides){
   if(is('Elephant')){
    at(39*i,-4,i,.34*i*sin(t*2.8)+action*i*.28,1)
    p('M-11 -13C16 -70 75 -38 53 -5 Q60 52 10 40Q-7 34 -11 -13',c,edge,3)
    p('M8 -12C21 -46 60 -39 43 -6 Q50 38 16 27Z','#d18eab')
    restore()
   }else if(is('Pig')){
    at(32*i,-25,i,i*(.14+flick*.413),1)
    p('M-15 -4 Q5 -40 24 -16L30 5Q19 18 9 3Z','#ff7c84',edge,2.89)
    p('M-7 -3L10 -13L10 3Z','#c45366');restore()
   }else{
    ear(i,cat?37:34,cat?-32:-25,is('Wolf','Fox')?'point':cat||is('Rhino','Hippo','Capybara')?'round':'leaf',cat?1:.84)
   }
   if(giraffe){
    l(i*17,-28,i*22,-56,10,'#cb7323');e(i*22,-55,7.7,8.4,'#74361c')
   }else if(deer||is('Cow','Goat','Buffalo','Takin')){
    at(18*i,-29,i,0,1)
    if(deer){
     p(n==='Gazelle'?'M0 0Q28 -33 9 -52':'M0 0Q22 -13 15 -48',null,'#71402c',7)
     if(n!=='Gazelle')p('M12 -20Q27 -21 32 -37M15 -33Q4 -38 6 -48',null,'#71402c',5.5)
    }else p(big?'M-10 2Q57 25 52 -31 Q42 -7 4 -18Z':'M-9 -4Q23 -3 15 -32Q33 -6 17 7L0 9Z',big?black:cream,edge,2.3)
    restore()
   }
  }
  const face=is('Elephant')?54:cat?56:46
  e(0,0,face,cat?49:44,c,edge,2.67)
  if(is('Sheep','Alpaca'))for(let k=-2;k<=2;k++)e(k*14,-37+abs(k)*4,14,14,white,'#e4ca9f',1.28)
  if(horse)p('M-26 -34Q-20 -61 14 -53L34 -38L20 -39Q22 -26 34 -25Q6 -18 -1 -34L-12 -21L-10 -36Z',is('Zebra')?black:'#7a361e')
  if(is('Lion','Giraffe'))tuft(-3,-42,1.07,'#bc551e')
  if(is('Goat'))p('M-12 32Q-14 51 4 59L13 31Z',white,edge,2)
  if(cat){
   p('M-49 2Q-46 31 -14 35Q-21 38 -28 37L-22 40Q-48 34 -54 21L-58 23Z','#fff3cc')
   for(const i of sides)e(i*27,-29,7,2.83,'#fff4c3a8',null,0,i*.427)
  }
  if(is('Cow'))e(-20,-6,21,26,black)
  if(is('Wolf','Fox'))p('M-57 -6Q-21 -10 0 20Q24 -11 57 -6Q51 28 0 50 Q-48 33 -57 -6Z',white)
  if(cat||is('Zebra')){
   for(const i of sides){
    at(0,0,i,0,1)
    if(is('Tiger','Zebra')){
     p('M2 -48 Q5 -29 2 -16Q14 -27 12 -46M17 -44Q21 -32 15 -25Q32 -32 27 -41M51 -20Q44 -17 32 -16Q42 -12 55 -10 M55 -4L32 3L53 5M48 10L34 15L45 19',ink)
    }
    if(cat){
     p('M10 -10Q19 -29 36 -17Q21 -20 14 -5Z',cream)
     p('M4 23Q36 7 54 10L48 15L55 18Q39 42 10 41Z',cream)
     if(is('Cheetah'))p('M18 2Q14 19 26 23',null,ink,3.7)
    }
    if(is('Cheetah','Leopard','Hyena'))for(let k=0;k<6;k++)spot(7+k*7,-34+k*3+sin(k*8)*6,3.37)
    restore()
   }
  }
  at(gaze*3,0)
  const eyeY=is('Hippo','Rhino')?-12:-4
  for(const i of sides){
   eye(i*23,eyeY,cat?9:7.87,i)
   e(i*35,9,7,4.37,'#ff8f83a8')
   if(!is('Tiger','Zebra'))e(i*22,eyeY-15-action*2,6,2,edge,null,0,i*.18)
  }
  if(cat){
   smile(27,14,true)
   for(const i of sides){e(i*12,17,16,12,cream);whiskers(i,29,18)}
   nose(10,is('Tiger','Lion')?'#df6957':ink,10.5)
   p('M-16 24 Q-7 30 0 21 Q8 30 16 24M0 21V14',null,ink,2)
  }else if(is('Pig')){
   smile(30,8.4,true);e(0,14+chew,23,14,'#ff757e','#b9465c',2.65)
   for(const i of sides)e(9*i,14,3.6,6,'#90394f')
   e(-5,5,8,2,'#ffe6d6')
  }else if(is('Elephant')){
   smile(25,13,true)
   for(const i of sides){at(i*16,14,i,0,1);p('M-2 0Q14 27 29 8Q22 38 -9 21Z',white,edge,2.5);restore()}
   at(0,9,1,.15*sin(t*2.5)-.8*action)
   p('M-14 -4Q-11 66 35 60Q56 59 60 29L46 25Q29 58 14 -4',c,edge,3)
   e(53,27,9,5,deep,edge,2,.16)
   p('M-7 13L6 10M-4 24L7 20M5 35L13 31',null,deep,2.3);restore()
  }else{
   const snout=is('Hippo')?50:is('Capybara')?33:32
   e(0,21,snout,is('Hippo')?27:21,is('Cow')?'#ffacac':is('Zebra')?'#68515a':is('Hippo')?'#d9aac2':is('Capybara')?'#b88158':cream,edge,2)
   for(const i of sides)e(i*snout*.435,14,3.49,4.15,ink,null,0,i*.39)
   smile(25,12,is('Hippo','Giraffe'))
   if(is('Hippo'))for(const i of sides)b(i*11-4,27,8,10,2,white)
   if(is('Rhino'))p('M-11 9Q0 -1 5 -27Q19 3 11 10Q-1 17 -11 9',cream,edge,3)
  }
  restore();restore();restore()
 }
 function upright(){
  const panda=is('Panda'),bunny=is('Rabbit'),monkey=is('Monkey','Golden snub-nosed monkey','Gorilla','Orangutan'),fluffy=is('Squirrel','Lemur','Red panda','Raccoon','Otter','Kangaroo')
  const limb=panda||is('Red panda')?black:c
  const goldie=is('Golden snub-nosed monkey'),koala=is('Koala'),bat=is('Bat')
  const long=is('Kangaroo','Meerkat'),low=bunny?8:0
  at(fluffy||monkey?15:0,0)
  tail(-26,-28)
  if(bunny)e(-43,-35,21,19,white,'#c69582',2)
  for(const i of sides){
   if(bat){
    at(i*22,-72,i,i*(sin(t*8)*.352+action*.435),1)
    p('M0 7Q57 -70 100 -35 Q79 -16 99 6Q71 -5 64 20Q42 6 34 32Q26 23 0 33Z','#635492',ink,2.6)
    p('M3 1 L62 17 M4 1 L91 -31 M6 1 L88 0',null,'#392958',2);restore()
   }
  }
  const bw=long?33:monkey||bat?38:panda?54:43
  e(0,-50,bw,49+breath*1.91,limb,ink,2.75)
  e(0,-43,bw*.777,37+breath*1.7,panda||bunny?white:is('Sun bear')?gold:cream)
  if(panda)e(0,-68,40,16,'#e6d7ce')
  if(is('Kangaroo'))p('M-21 -46Q0 -28 21 -46 Q24 -8 0 -12 Q-24 -8 -21 -46','#efbb7c',edge,2)
  for(const i of sides){
   at(33*i,-17-jump*5,i,i*(.26-.37*jump+.21*stride),1)
   e(0,0,23,17,limb,ink,2.45)
   e(0,2,10,8,panda?'#695060':pink)
   for(let k=-1;k<=1;k++)e(k*8,-7,2.69,3,panda?'#695060':pink)
   restore()
   if(!bat){
    at((bw-3)*i,-69,i,i*(.33+(i>0&&opts.wave?opts.wave*(1.85+.298*sin(t*12)):action*1.74)+(monkey?alert*(i>0?1.994:.23):0)+.15*sin(3.6*t+i)-chew*.614),1)
    const length=monkey?35:26
    e(0,17,15,length,limb,ink,2.43)
    if(monkey)e(0,15+length,13,9,goldie?'#f8d08f':cream,edge,2)
    restore()
   }
  }
  function bamboo(){
   at(-45,-40,1,.62+chew*.134+.081*sin(t*3))
   l(0,23,0,-52,11,'#40842a');l(-2,21,-2,-52,4,'#9fcb43')
   for(let k=0;k<3;k++)l(-5,10-k*22,5,10-k*22,2.5,'#dfff8a')
   p('M0 -14 Q-27 -31 -32 -8 Q-16 -10 0 -14 M0 -31Q-22 -57 -31 -43 Q-18 -30 0 -31 M0 -17 Q22 -41 27 -32 Q23 -17 0 -17','#5bb63a','#31762b',1.6)
   restore();e(-46,-41,14,14,black);e(-49,-45,6,3,'#51445c')
  }
  if(opts.scarf){
   at(0,-56+low)
   p('M-35 -8 Q0 9 36 -8 Q27 7 1 12 Q-22 8 -35 -8Z',opts.scarf,'#7d4329',2)
   at(19,5,1,cos(t*3.6)*.2)
   p('M0 -6 Q21 -7 28 10 L20 9L20 15 Q4 9 0 -6',opts.scarf,'#7d4329',2)
   e(0,-1,5,5,gold,'#995728',1.7);restore();restore()
  }
  at(0,(long?-118:-103)+low+nod,1,tilt)
  for(const i of sides)ear(i,bunny?22:monkey?52:koala?54:40,monkey?-4:bunny?-35:koala?-16:-34,bunny?'rabbit':is('Kangaroo','Bat','Red panda','Raccoon')?'point':'round',koala?1.57:monkey?1.14:1.06)
  e(0,0,panda?63:56,48,c,is('Panda','Rabbit')?'#95654c':edge,2.72)
  if(!panda&&!bunny)tuft(2,-44,1,c)
  if(opts.hat){
   at(-6,-44,1,-.154)
   e(0,3,54,11,'#d68934','#66391c',2.3)
   p('M-51 1Q-37 -10 -4 -25Q5 -28 14 -21L52 0Q11 14 -51 1Z','#ffce6b','#8e4b20',2)
   for(let k=-5;k<=5;k++)l(k*1.6,-20+Math.abs(k),k*8.31,5-Math.abs(k)*.9,1.28,'#c9893f')
   p('M-22 -14Q0 -9 24 -14L14 -21Q1 -18 -12 -20Z','#c34b32')
   e(1,-25,6,4,'#8d3d28')
   restore()
  }
  if(opts.blossom){
   for(let m=0;m<5;m++){const a=m*TAU/5;e(-39+sin(a)*8,-34+cos(a)*8,6.2,6.1,'#ff9a95','#a7523f',1.02)}
   e(-39,-34,5,5,'#ffd465','#a7523f',1.39)
  }
  if(goldie||is('Orangutan'))for(const i of sides){
   at(0,0,i,0,1)
   p('M42 -29L65 -8L56 -8 L67 11L56 7 L53 27L29 29Z',goldie?'#f79e23':'#b54620');restore()
  }
  at(3*gaze,0)
  const skin=goldie?'#9acfe5':is('Gorilla')?'#a396a4':monkey?'#ffca8d':cream
  if(monkey||is('Red panda','Sloth','Lemur')){
   for(const i of sides)e(17*i,-4,27,26,skin)
   e(0,12,33,27,skin)
  }
  for(const i of sides){
   if(panda)e(i*27,0,16.12,21.9,black,null,0,i*-.532)
   if(is('Meerkat','Raccoon','Sloth','Lemur'))e(i*24,-3,23,14,black,null,0,i*.241)
   if(is('Red panda')){e(i*25,-7,17,19,'#be4d23');e(i*24,-22,9,4,cream)}
   if(!panda&&!bunny&&!koala&&!goldie)e(i*39,11,8,4,'#ff88867f')
   eye(i*(panda?24:21),-4,monkey?9.34:8.71,i)
   if(bunny||is('Otter','Red panda','Squirrel'))whiskers(i,27,17)
  }
  if(!bunny&&!panda&&!koala)e(0,16,24,16,skin)
  if(koala)e(0,7,11,16,ink)
  else if(monkey)for(const i of sides)e(i*3.67,7,1.92,2.7,ink,null,0,i*-.44)
  else nose(10,bunny?pink:ink,bunny?6.24:9)
  smile(koala?24:19,monkey?14:10,monkey||is('Panda','Red panda'))
  if(bunny)b(-4,22,8,6,2,white,'#e6c2aa',1.26)
  restore();restore();if(panda)bamboo();restore()
 }
 function bird(){
  const crane=is('Crested ibis','Red-crowned crane'),long=crane||is('Flamingo'),sw=is('Swan'),par=is('Parrot'),owl=is('Owl'),penguin=is('Penguin'),pea=is('Peacock')
  const Y=long?-88:-48
  if(pea)for(let k=-6;k<7;k++){
   at(0,-69,1,k*(.233+.016*sin(t*2.6)+action*.025))
   e(0,-52,21,64,k%2?'#11946b':'#41bb73','#076852',1.54)
   e(0,-91,10,14,gold);e(0,-91,7.5,10,'#1482a5');e(0,-89,4.8,6,'#253965');restore()
  }
  for(const i of sides){
   at(i*16,Y+1,1,i*stride*.28)
   const lift=is('Flamingo')&&i===1?46+5*sin(t*3):0
   if(lift)p('M0 0L-19 25L16 43',null,'#ce5143',5)
   else l(0,0,0,-Y-6,6,long?'#cc6740':orange)
   e(4+(lift?14:0),-Y-6-lift,14,6,orange,'#a74f23',1.8);restore()
  }
  if(!pea&&!penguin)for(let k=0;k<3;k++)e(-43,Y+k*9-12,29,10,par?[red,blue,gold][k]:c,edge,2,.53-k*.184)
  e(0,Y,48,39+breath*1.6,c,edge,2.59)
  if(penguin||owl||par)e(0,Y+3,34,34,par?'#ffb526':cream)
  if(owl)for(let j=0;j<5;j++)e((j-2)*10,Y+10-abs(j-2)*3,3,6,'#99562a',null,0,-.41)
  for(const i of sides){
   at(i*35,Y-17,i,i*(-.592-.129*sniff-action*(1.12+.537*sin(t*14))-(par?.202*sin(t*5):.13*stride)),1)
   const f=is('Red-crowned crane')?black:is('Crested ibis')?'#ffb4ac':deep
   p('M-7 -2 Q25 -15 24 54 Q12 57 4 43 L1 50 Q-19 33 -7 -2Z',par?blue:f,edge,2)
   if(par){e(5,17,14,19,gold);e(6,5,15,18,red)}
   restore()
  }
  if(long||sw){
   p('M17 '+Y+' C65 '+(Y-21)+' -16 '+(Y-51)+' 33 '+(Y-78),null,edge,22)
   p('M17 '+Y+' C65 '+(Y-21)+' -16 '+(Y-51)+' 33 '+(Y-78),null,c,18)
  }
  at(long||sw?31:is('Toucan')?-8:0,Y+(long||sw?-78:-56)+nod+(is('Chicken')?sniff*14:0),long||sw?.658:1,tilt+(owl?.375*alert:0))
  if(is('Chicken'))for(let k=-1;k<=1;k++)e(k*11,-39,9,14,red)
  if(pea||penguin||is('Duck'))tuft(0,-39,1.1,c)
  if(owl)for(const i of sides){at(i*29,-27,i,0,1);p('M-17 -4L18 -22L14 20Z',c,edge,2);restore()}
  e(0,0,48,42,is('Eagle')?white:c,edge,2.8)
  if(crane)e(0,-36,22,8,'#e82e33')
  if(is('Toucan','Flamingo','Swan')||crane){
   if(is('Toucan')){e(9,7,35,32,cream);p('M23 0Q49 -33 90 -15Q114 -6 99 28Q81 9 26 19Z',gold,ink,2.54);p('M75 -19Q115 -16 100 30L85 19Z',ink)}
   else if(is('Flamingo')){p('M21 8Q76 -5 59 57L36 23Z',cream,ink,2.2);p('M38 24L61 18L59 57Z',black)}
   else if(is('Crested ibis')){e(15,-1,28,21,red);p('M25 -2Q90 -4 99 47Q70 6 23 13Z',ink)}
   else p('M25 -4L104 9L25 18Z',orange,ink,2)
   eye(8,-5,10)
  }else{
   for(const i of sides){
    if(penguin||par||owl)e(i*17,3,23,27,white)
    if(owl)e(i*18,0,17,18,gold)
    eye(i*19,0,owl?12:8.84,i)
    if(par)for(let j=0;j<3;j++)l(i*26,13+4*j,i*32,13+4*j,1.37,'#b28b61')
    else e(i*31,13,7.52,3.81,'#ff9a94bd')
   }
   at(0,12)
   e(0,7+chew*5+action*3,10,7,'#c14d32')
   if(par||is('Eagle','Golden eagle'))p('M-14 1Q-8 -20 8 -9Q23 -2 3 21 Q3 6 -14 1Z',par?ink:gold,ink,2)
   else if(is('Duck'))e(0,3,23,8,orange,'#b95719',2)
   else p('M-12 0Q0 -12 12 0L0 12Z',gold,'#ac4b18',2)
   restore()
  }
  restore()
 }
 function aquatic(){
  const croc=is('Crocodile','Chinese alligator'),frog=is('Frog'),snake=is('Snake'),gill=is('Axolotl')
  const shell=is('Armadillo','Tortoise','Turtle'),seal=is('Seal','Walrus'),whale=is('Whale','Dolphin')
  const y=snake?-123:seal?-85:whale?-74:frog?-74:-67
  const x=snake||frog?0:croc?51:whale?42:42
  if(snake){
   for(let i=0;i<3;i++)e(0,-18-i*20,76-i*14,18,i%2?'#a5d841':c,edge,3)
   p('M-19 -40Q33 -69 -5 -117',null,edge,36);p('M-19 -40Q33 -69 -5 -117',null,c,30)
  }else{
   if(!frog){
    at(-51,-40,1,wag)
    if(whale||seal){
     p('M12 20Q-39 24 -42 -26Q-79 -26 -71 -54Q-53 -58 -41 -42Q-27 -62 -7 -48Q-14 -25 -32 -27 Q-14 -4 19 -10Z',c,edge,2.6)
    }else if(!shell||is('Armadillo')){
     if(croc)p('M23 -12Q-45 -7 -81 -41 Q-69 21 32 22Z',c,edge,3)
     else{
      const d='M18 17Q-57 23 -43 -27 Q-39 -49 -17 -39 Q-2 -29 -24 -19'
      p(d,null,edge,22);p(d,null,c,17)
     }
    }
    restore()
   }
   if(whale&&n==='Dolphin')p('M-36 -82 Q-45 -114 -66 -118 Q-25 -128 7 -90Z',c,edge,2.45)
   if(!whale&&!seal)for(const i of sides){
    e(i*43,-22,30,20,c,edge,2.43)
    e(i*50,-9,27,9,c,edge,2)
   }
   e(-7,-43,66,37,c,edge,3)
   if(croc)for(let k=-3;k<=3;k++)e(k*16-7,-75+k*k,8,7,deep)
   if(shell){
    e(-15,-57,68,49,n==='Turtle'?'#238d6e':n==='Armadillo'?'#785956':'#98723b',edge,3)
    for(let k=-2;k<=2;k++)e(-16+k*22,-68+k*k*3,9,29-k*k*3,n==='Turtle'?'#7ec454':'#c49c6f',null,0,-k*.24)
    e(-14,-36,71,11,cream,edge,2.5)
   }else e(0,-26,48,18,cream)
   if(whale||seal)e(-29,-22,34,12,c,edge,2,.52+.23*sin(t*4)+action*.42)
  }
  at(x+(snake?sin(t*2.72)*14:0),y+nod,1,tilt)
  if(is('Chameleon'))p('M-41 -14L-21 -74L11 -28Z',deep,edge,3)
  if(gill)for(const i of sides)for(let k=-1;k<=1;k++){
   at(i*39,0,i,i*(k*.73+.1*breath),1)
   l(0,0,36,0,10,'#ee4f7e')
   for(let j=1;j<5;j++)l(j*8,0,j*8+6,(j%2?1:-1)*13,5,'#ed5486')
   restore()
  }
  if(n==='Armadillo')for(const i of sides)ear(i,27,-27,'point',.6)
  e(0,0,51,croc?31:42,c,edge,2.6)
  if(whale){
   if(n==='Whale'){
    for(const i of sides){at(0,-37,i,0,1);p('M0 0Q3 -37 26 -25',null,'#32caff',6);e(29,-18,4,7,'#72e8ff');restore()}
    e(13,21,38,20,white);smile(11,24,true)
   }else{e(39,16,41,12,c,edge,2);p('M1 10Q12 27 72 17',null,ink,2.6)}
   eye(10,-4,9)
  }else{
   for(const i of sides){
    if(frog||croc||is('Chameleon'))e(i*26,-24,18,19,c,edge,2)
    eye(i*25,frog||croc||is('Chameleon')?-24:-4,8.46,i)
    e(i*32,8,7,4,'#ff9585ad')
   }
   if(croc){
    const r=n==='Chinese alligator'?42:54
    e(24,16,r,17,cream,edge,2.3)
    for(let j=0;j<5;j++){at(-4+14*j,12);p('M-5 0L0 11L5 0Z',white,edge,1.4);restore()}
    e(24,4-chew*3,r,13,c,edge,2.45)
    spot(39,1,2.8);spot(50,1,2.8)
   }else if(seal){
    e(0,15,24,17,cream);nose(7);smile(17,9,true)
    for(const i of sides){whiskers(i,25,15);if(n==='Walrus')b(15*i-4,14,9,32,4,white,edge,2)}
   }else{
    if(snake){at(0,16,1,0,.6+abs(sin(8*t))*.537);p('M-8 23L0 14L8 23M0 14V0',null,red,4);restore()}
    smile(12,frog?26:14,frog||gill)
   }
  }
  restore()
 }
 if(birds.includes(n))bird()
 else if(small.includes(n))upright()
 else if(water.includes(n))aquatic()
 else fourFeet()
 restore();restore()
}
