import group0 from '../art/fauna0.png'
import group1 from '../art/fauna1.png'
import group2 from '../art/fauna2.png'
import group3 from '../art/fauna3.png'
import group4 from '../art/fauna4.png'
import group5 from '../art/fauna5.png'
import {setIllustrations,dimensions} from './animals.js'
import {sin,cos,PI,clamp,min,max} from './ink.js'
import {species,frames} from './frames.js'

const pictures=new Map()
const sources=[group0,group1,group2,group3,group4,group5]
// Exact sprite bounds include the tips of ears, antlers, wings and tails.
// Keep the source aspect ratio, feet level, and the original logical height for stage physics.
export async function loadWildlife(){
 const sheets=await Promise.all(sources.map(async(src,i)=>{
  const image=new Image()
  image.fetchPriority=i?'auto':'high';image.src=src
  await image.decode()
  return image
 }))
 for(const [i,group] of species.entries()){
  for(const [j,name] of group.entries()){
   const [x,y,r,b]=frames[i][j]
   pictures.set(name,{image:sheets[i],x,y,w:r-x,h:b-y})
  }
 }
 setIllustrations(paint,(name,h)=>{
  const p=pictures.get(name)
  return p?[h*p.w/p.h,h]:null
 })
}

function shadow(g,x,y,w,h,strength){
 g.save();g.translate(x,y);g.scale(w,h)
 const shade=g.createRadialGradient(0,0,.06,0,0,1)
 shade.addColorStop(0,'rgba(35,32,12,'+strength+')');shade.addColorStop(.6,'rgba(37,37,12,'+strength*.58+')')
 shade.addColorStop(1,'rgba(39,38,16,0)')
 g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore()
}
const blinks={
 Panda:[[196,86,9],[241,81,7]],Tiger:[[646,84,11],[696,82,11]],Rabbit:[[1000,128,8],[1053,126,4]],'Red panda':[[1420,111,8],[1464,105,8]],
 Pig:[[632,442,8],[699,435,6]],Monkey:[[1011,395,7],[1039,394,7]],Pony:[[279,424,7]],Squirrel:[[1406,449,10]],
 'Golden snub-nosed monkey':[[218,72,7],[254,65,6]],'Sika deer':[[1032,117,6],[1080,111,6]],'Otter':[[211,388,7],[262,370,5]],
 Lion:[[292,748,6],[334,746,6]],Elephant:[[1379,409,4]],Seal:[[277,120,9],[329,103,8]],Penguin:[[1366,720,5]],
 'Duckling':[[633,774,8]],Duck:[[280,743,8]]
}
// Use the lid colour at each eye. Sampling above the eye picks up white
// forehead fur in the panda's dark eye patches.
const eyelids={
 Panda:'#292529',Tiger:'#c4884c',Rabbit:'#e3d5ce','Red panda':'#b56c31',
 Pig:'#e7b5aa',Monkey:'#bd8768',Pony:'#825335',Squirrel:'#aa7048',
 'Golden snub-nosed monkey':'#586069','Sika deer':'#a36638',Otter:'#674532',
 Lion:'#b28049',Elephant:'#88786e',Seal:'#a69a92',Penguin:'#302c2d',
 Duckling:'#e5b44b',Duck:'#094233'
}
function paint(g,name,x,y,scale,t,opt={}){
 const initial=pictures.get(name)
 if(!initial)return false
 const {phase=0,action=0,chew=0,angle=0,flip=false,shadow:ground=true}=opt
 const clock=t+.83+phase+(name.charCodeAt(0)%10)*.538
 const [width,height]=dimensions(name)
 const stride=opt.leap||0
 const jump=name==='Rabbit'||name==='Frog'||name==='Kangaroo'
 const pose=opt.duckling?'Duckling':name==='Rabbit'&&stride>.32?'Rabbit hopping':name==='Pig'&&opt.run?'Pig running':name==='Panda'&&opt.asleep&&!action?'Panda resting':name
 const p=pictures.get(pose)
 const w=opt.duckling?height*p.w/p.h:pose===name?width:width*(name==='Panda'?1.19:name==='Rabbit'?1.52:1.12),h=w*p.h/p.w
 const rise=jump?height*max(.16*action,stride*.32):0
 g.save();g.translate(x,y);g.scale(scale,scale)
 if(ground){
  shadow(g,-.08*w,1,w*.64,h*.085,.26)
  shadow(g,0,-1,w*.49,max(5,h*.04),.56)
 }
 g.translate(0,-rise)
 g.rotate(angle)
 if(flip)g.scale(-1,1)
 // A short hop uses a separate extended pose. The resting feet stay planted.
 g.drawImage(p.image,p.x,p.y,p.w,p.h,-w/2,-h,w,h)
 if(!opt.still&&blinks[pose]){
  const blink=(clock%4.69)
  if(blink<.115||(blink>3.21&&blink<3.31)){
   for(const [px,py,r] of blinks[pose]){
    const u=w/p.w,ex=(px-p.x)*u-w/2,ey=(py-p.y)*u-h
    g.save();g.beginPath();g.ellipse(ex,ey,r*u*1.14,r*u*1.07,0,0,Math.PI*2);g.clip()
    g.fillStyle=eyelids[pose];g.fill()
    g.strokeStyle='#191412';g.lineWidth=max(.88,r*u*.27);g.beginPath()
    g.moveTo(ex-r*u,ey);g.quadraticCurveTo(ex,ey+r*u*.52,ex+r*u,ey);g.stroke();g.restore()
   }
  }
 }
 if(chew>.45&&name==='Panda'){
  for(let i=0;i<3;i++){
   const a=(t*1.3+i/3)%1
   g.fillStyle='#7a9b25';g.beginPath();g.ellipse(w*(.065+.17*a*sin(i+2)),h*(-.55+.39*a*a),2.8,1.25,a*8,0,PI*2);g.fill()
  }
 }
 if(!opt.painted&&action>.26&&!jump&&ground){
  g.globalAlpha=clamp(action)
  for(let i=0;i<4;i++){
   const a=i*1.67+t*.64,d=w*.53
   const dx=d*cos(a),dy=-h*.54+h*.53*sin(a)
   g.beginPath();g.arc(dx,dy,1.8+action*2,0,2*PI)
   g.fillStyle='#fff8b2';g.fill()
  }
 }
 g.restore()
 return true
}
