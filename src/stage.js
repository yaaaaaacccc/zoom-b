import {chinese} from './language.js'
import {animal} from './animals.js'
import {brush,cos,sin,PI,TAU,clamp,min,max,abs} from './ink.js'
export const programs=[
 ['小猪跳水','Dive!','The pig can swim!'],['小兔跳圈','Jump!','The rabbit can jump!'],
 ['鹦鹉飞行','Fly!','The parrot can fly!'],['企鹅群舞','Dance!','The penguins can dance!']
]
const dark='#663337',milk='#fff6d3',sun='#ffca38',coral='#f44e49',aqua='#23bdc5',sea='#155986',palette=[coral,sun,'#74c645','#319be1','#9754c8','#ff91bc']
export function flag(G,x,y,s=1,color=coral,t=0){
 const {l,p,at,restore,e}=G;at(x,y,s)
 l(0,0,0,-48,3.8,dark);e(0,-49,4,4,sun,dark,1.65)
 at(1,-46,1,.123*sin(t*3))
 p('M0 0 Q14 -6 30 2 L22 10L30 19 Q12 13 0 19Z',color,dark,1.9)
 restore();restore()
}
export function wheel(G,x,y,s,a){
 const {at,restore,l,b,p,e,star}=G;at(x,y,s)
 e(0,1,121,13,'#304c3336')
 for(const i of [-1,1]){
  l(i*64,0,0,-153,19,sea);l(i*64,0,0,-153,12,'#42bdcd')
 }
 b(-96,-8,192,14,5,coral,dark,3.25)
 at(0,-155)
 for(const r of [114,93]){e(0,0,r,r,null,dark,9);e(0,0,r,r,null,r>110?coral:milk,5)}
 for(let k=0;k<12;k++){
  const ang=k*TAU/12+a,X=sin(ang)*114,Y=cos(ang)*114
  l(0,0,X,Y,3.54,'#ba6a3d')
  e(X*.821,Y*.821,4.72,4.72,sun,dark,1.65)
  at(X,Y,1,.064*sin(ang))
  b(-17,-5,34,29,12,milk,dark,2.7)
  b(-14,0,28,11,3,'#95e6f3',sea,1.83)
  b(-20,-9,40,10,5,palette[k%6],dark,2.5)
  b(-19,10,38,16,7,palette[k%6],dark,2.64)
  e(0,18,3.95,3.95,milk);restore()
 }
 e(0,0,26,26,coral,dark,3);star(0,0,19,sun,milk,2.39);restore();restore()
}
export function tent(G,x,y,s,t=0){
 const {at,restore,l,b,p,e,star,text}=G;at(x,y,s)
 e(0,2,131,19,'#2158283a')
 b(-110,-102,220,104,6,milk,dark,4)
 for(let k=-3;k<=3;k++)b(k*32-12,-102,24,104,2,coral)
 p('M-52 0L0 -116L52 0Z','#762944',dark,3)
 flag(G,0,-173,1,sun,t)
 p('M0 -186Q-44 -128 -125 -110L-125 -94Q0 -77 125 -94V-110Q44 -128 0 -186Z',milk,dark,4)
 for(let k=0;k<7;k++){
  let x=-126+36*k
  if(k%2===0)p('M0 -184 Q'+x*.513+' -129 '+x+' -108L'+x+' -94L'+(x+36)+' -94V-108Q'+(x+36)*.513+' -129 0 -184',coral)
  b(x,-107,36,27,13,k%2?milk:coral,dark,2.55)
 }
 b(-68,-103,136,38,17,sea,dark,3);text(chinese()?'马戏团':'CIRCUS',0,-84,28,milk)
 for(const i of [-1,1])star(i*85,-61,15,sun,dark,2)
 restore()
}
export function explorer(G,x,y,s,t,walk=false){
 const {e,b,at,restore,l,p}=G;at(x,y,s)
 e(0,0,24,6,'#292f3238')
 for(const i of [-1,1]){
  const step=walk?i*sin(13*t)*6:0
  l(i*7,-17,i*8+step,-4,9,dark);e(i*9+step,-4,7,4,sea)
  l(i*10,-31,i*18+step,-21,8,'#f9984d')
 }
 b(-14,-40,28,28,8,'#36b3b1',dark,2)
 b(-15,-28,30,12,4,'#fb9950',dark,2)
 at(0,1.6*sin(4*t))
 e(0,-47,20,17,'#ffc595',dark,2.3)
 for(const i of [-1,1])e(i*8,-48,2.2,3,dark)
 p('M-4 -43Q0 -39 4 -43',null,dark,1.8)
 e(0,-62,20,15,sun,dark,2.4);b(-19,-64,38,9,3,coral)
 e(0,-57,28,5,'#ffde63',dark,2.45);restore();restore()
}
export function createRoom(){
 const r={rides:[0,1].map(()=>({root:{visible:false},spin:a=>r.angle=a})),angle:0,
  run(t,id,time){r.program=id;r.time=time},
  dancer(t,id,count,action){r.circus=id;r.count=count;r.act=action}}
 return r
}
export function playStage(g,index,r,W,H,t){
 const G=brush(g),{at,restore,e,b,l,p,star}=G,portrait=W/H<.82
 const s=min(W/(portrait?592:782),H/(portrait?740:542)),cx=W*(portrait?.5:.477),cy=H*(portrait?.486:.52)
 at(cx,cy,s)
 if(index===6){
  if(r.rides[0].root.visible)wheel(G,0,151,1.09,r.angle)
  else{
   e(0,128,214,24,coral,dark,3.5)
   l(0,-140,0,124,21,'#ffbb3b')
   const list=Array.from({length:5},(_,j)=>({j,a:j*TAU/5+r.angle})).sort((a,b)=>cos(a.a)-cos(b.a))
   for(const {a,j} of list){
    const X=155*sin(a),Y=89+22*cos(a)+16*sin(3*a)
    l(X,-102,X,122+16*cos(a),6,sun)
    animal(g,['Pony','Zebra','Rabbit','Pony','Zebra'][j],X,Y,.603+.069*cos(a),r.angle,{flip:cos(a)<0,shadow:false,walk:.3})
   }
   p('M-224 -92 Q-83 -114 0 -190 Q73 -121 224 -92Z',milk,dark,4)
   for(let k=-3;k<=3;k++){
    if(k%2===0)p('M0 -187L'+(k*64-32)+' -92h64Z',coral)
    b(k*64-32,-102,64,39,18,k%2?coral:milk,dark,3)
   }
   star(0,-168,24,sun,dark,3);b(-214,128,428,24,12,sun,dark,3)
  }
  restore();return
 }
 if(index===7){
  e(0,125,237,25,'#f68a46',sun,5)
  if(r.circus===0){
   for(const i of [-1,1]){
    l(i*27,61,i*32,115,24,sea);e(i*36,122,26,11,coral,dark,2.5)
    l(i*25,24,i*73,-7+sin(t*7.8+i)*7,22,sun)
    e(i*73,-7+sin(t*7.8+i)*7,17,12,milk,dark,2)
    e(i*39,-35,24,26,coral,dark,2.5)
   }
   e(0,43,45,44,'#3fabc6',dark,3)
   e(0,-30,46,43,whitePaint,dark,3)
   for(const i of [-1,1]){e(i*16,-38,5,8,dark);e(i*12,15,14,9,coral)}
   p('M-17 -18Q0 0 17 -18',null,dark,4);e(0,-26,10,10,coral)
   b(-23,-102,46,36,6,sea,dark,2);b(-35,-74,70,8,3,sun,dark,2)
   for(let j=0;j<r.count;j++){
    const a=(t*.413+j/r.count)%1
    const X=a<.72?(a/.72-.5)*192:96-(a-.72)/.28*192
    const Y=a<.72?-12-146*sin(a/.72*PI):8
    e(X,Y,14,14,palette[j],milk,2.8);e(X-4,Y-4,4,4,'#fff9')
   }
  }else if(r.circus===1){
   if(r.count>.04)animal(g,'Rabbit',0,58,.945*r.count,t,{action:r.act*.389,shadow:false})
   b(-76,36,152,95,12,'#352448',dark,4);b(-76,53,152,30,1,coral)
   b(-99,28,198,18,8,'#493364',dark,3);star(0,83,29,sun)
  }else{
   animal(g,'Seal',0,116-r.act*64,1.53,t,{action:r.act,shadow:false})
   e(69,-77-r.act*77+sin(t*5)*7,32,32,coral,milk,4);star(69,-77-r.act*77+sin(t*5)*7,17,sun)
  }
  restore();return
 }
 const a=r.time||0
 b(-276,79,552,66,21,'#f39a50',dark,3)
 for(let j=-4;j<=4;j++)star(j*56,121,11,milk)
 for(const i of [-1,1])if(i>0||r.program!==0)flag(G,i*247,88,1.61,i===1?coral:bluePaint,t)
 if(r.program===0){
  b(-82,23,345,84,22,milk,sea,4)
  b(-73,31,327,65,16,'#31c9eb')
  for(let i=0;i<3;i++){l(-239,85,-239,-24,8,sea);b(-265,56-30*i,51,11,3,'#64bae9',sea,2)}
  const jump=clamp((a-1.06)/.997),swim=clamp((a-2.057)/2.664),climb=clamp((a-4.721)/.94)
  const flex=sin(PI*clamp((a-.58)/.48))*8
  at(-242,-42,1,flex/158)
  b(-24,0,180,15,6,coral,dark,3);for(let k=0;k<3;k++)l(112+k*13,3,112+k*13,12,4,sun)
  restore()
  const X=-198+91*clamp(a/1.008)+233*jump-122*swim-202*climb
  const Y=-44+flex-386*jump*(1-jump)+137*jump*jump-33*clamp(swim*5)-104*climb+3*sin(t*6)*swim*(1-climb)
  const flip=swim>.073&&climb<.73,rot=sin(PI*jump)*(-.91+2.14*jump)
  g.save();g.beginPath();g.rect(-400,-300,800,394);g.clip()
  animal(g,'Pig',X,Y,.69,t,{angle:rot,flip,run:a>.12&&a<1.98,walk:a>0?1:0,shadow:false});restore()
  if(jump>.89&&climb<.29){
   b(-73,46,327,51,13,'#31c9eb')
   for(let j=0;j<9;j++)e(-53+j*36,49+sin(t*4+j)*4,20,7,'#adf6f7')
  }
  for(let j=0;j<35;j++){
   const u=(a-1.931-(j%4)*.041)/.916
   if(u>0&&u<1)e(134+sin(j*13)*98*u,44-u*(1-u)*(198+j%7*58),3+j%4,6+j%5,j%2?milk:'#89f8ff')
  }
  // Caustic reflections and rings spread over the pool after entry.
  for(let j=0;j<19;j++){
   const x=-50+(j*73)%277+3*sin(t*2+j),y=54+(j*41)%35+2*sin(t*2.6+j)
   e(x,y,7+5*sin(t*2+j),1.3,j%3?'#a9fbffbf':'#1e9cda99')
  }
  if(a>1.97)for(let k=0;k<3;k++){
   const u=(a-1.97-.22*k)/1.28
   if(u>0&&u<1)e(126,50,6+u*102,3+u*19,null,'rgba(235,255,255,'+(1-u)+')',3)
  }
 }else if(r.program===1){
  const u=clamp(a/2.53)-clamp((a-2.7)/2.53)
  l(0,35,0,94,11,sun);e(0,-74,65,114,null,coral,10)
  animal(g,'Rabbit',-202+404*u,88-310*u*(1-u),.667,t,{flip:a>2.53,leap:1.65*u*(1-u),shadow:false})
  p('M0 -188 C87 -188 87 40 0 40',null,coral,10)
 }else if(r.program===2){
  const u=a/5.7*TAU
  animal(g,'Parrot',192*sin(u),84-150*sin(u/2),1.01,t,{action:a>0?1:0,angle:sin(u)*.18,shadow:false})
 }else{
  for(let j=-2;j<=2;j++){
   const a1=a>0?sin(t*7.01+j*.73):0
   animal(g,'Penguin',j*102,92-abs(a1)*51,.766-abs(j)*.06,t,{angle:a1*.239,action:abs(a1),phase:j*.5})
  }
 }
 restore()
}
const whitePaint='#fff6de',bluePaint='#21b1ba'
