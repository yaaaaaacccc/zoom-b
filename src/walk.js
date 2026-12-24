// Eye-level camera on the same x,z coordinates as the park. Draw the ground
// through the camera plane, then sort scenery by camera-space depth.
import {Z,plants,landscape,allResidents} from './map.js'
import {prop,propWidth,sky} from './scenery.js'
import {animal,dimensions} from './animals.js'
import {nodes} from './data.js'
import {brush,cos,sin,clamp,min,max,abs} from './ink.js'
import {halfWay} from './maze.js'

const shrubs=[
 [7,-7,9.8,1.94],[6,-3.63,8.65,1.36],[6,-3.5,2.25,1.46],[8,5.94,8.353,2.08],
 [7,0,-10.74,1.72],[8,11.6,-24.6,2.56],[7,2.73,-19.18,1.44],[8,-3.03,-25.61,2.29],[8,5.86,-29.6,1.93],
 [2,-5.09,4.82,3.1],[0,3.34,6.16,4.54],[0,-5.01,-4.24,3.72],
 [0,-4.35,3.72,3.21],[2,2.78,2.82,2.67],[1,-3.35,4.25,1.89],[1,-2.77,3.82,1.58],
 [2,-9,1.86,3.09],[0,8.6,-6.61,3.37],[1,9.94,-5.92,2.69],[1,7.39,-6,2.42],[1,9.88,-31.11,2.23],
 [0,-11.65,-7.55,3.74],[0,11.8,6.94,3.77],[0,5.37,-1.89,3.73],[0,2.91,-5.9,2.65],
 [3,.01,6.79,.37],[5,-2.18,6.91,.44],[5,1.38,5.39,.31],[3,-3.37,5.42,.36],[5,-2.09,5.86,.19],[3,1.36,5.72,.22],
 [4,2.38,4.12,.56],[4,-3.58,4.94,.37],[5,-3.71,5.06,.27],[5,.64,4.07,.27],[3,1.36,4.25,.3],
 [3,-3.89,-4.56,.48],[4,5.53,3,.62],[5,4.91,3.45,.44],[5,-2.76,8.89,.45],[3,.94,8.6,.44],
 [12,1.42,7.52,.97],[13,-1.69,2.98,.97],[14,2.59,-1.54,1.01],[14,1.18,9.49,1.02],
 [13,7.05,-.08,.94],[12,-6.14,-1.28,1],[12,5.16,-12.4,.96],[14,-5.88,-11.77,1],
 [13,-14.02,4.03,.99],[12,12.99,-22.08,.98],[12,-2.22,-17.26,.95],[14,17.61,-28.1,1.02]
]
const features=[[9,-4.84,-9.49,6.63,6],[10,4.97,-9.43,4.07,7],[10,11.5,-26.49,2.67,9]]
const fences=[
 [-1.96,5.57,-3.87,5.57],[.09,5.56,3.98,5.56],
 [-1.73,-5.46,1.73,-5.46],[-12.34,-1.94,-7.41,-1.94],[7.69,-1.71,11.97,-1.71],[-12,6.46,-7.64,6.46],
 [7.9,6.44,11.94,6.44],[-10,15.91,-6.74,15.91],[-21,-7.37,-16,-7.37]
]
const sizes={Lion:.94,Tiger:.91,Panda:1.03,Rabbit:.49,'Red panda':.66,Elephant:2.24,Giraffe:3.18,Flamingo:1.28,
 Penguin:.88,Chicken:.51,Squirrel:.43,Duck:.5,Swan:.72,Parrot:.64,Frog:.33,Monkey:.86,
 'Golden snub-nosed monkey':.85,'Crested ibis':.92,'Red-crowned crane':1.54,Alpaca:1.35}
const animals=[...allResidents].map(q=>({...q,z:q.z-(q.j<10?.56:1.13)}))
animals[0].x=.79;animals[0].z=4.96
animals[6].x=-1.08 // Left side of the lion enclosure, visible past the fountain.
animals.push({...animals[7],x:-2.43,z:4.84,j:141})
const visitorPosts=shrubs.map(([k,x,z,h])=>({k,x,z,h}))
const scenery=[...plants,...visitorPosts]
const horizonCanvas=document.createElement('canvas')
function groundCamera(){
 const floor=landscape(true)
 const surface=document.createElement('canvas')
 const u=42,D=25
 surface.width=2*D*u;surface.height=u*D
 const pen=surface.getContext('2d',{alpha:false})
 const image=document.createElement('canvas')
 const layer=image.getContext('2d',{alpha:false})
 let last=''
 return (g,W,H,horizon,f,eye,px,pz,yaw)=>{
  const key=[W,H,px,pz,yaw,horizon,eye].join('/')
  if(last!==key){
   last=key
   const width=Math.round(W),height=Math.ceil(H-horizon)
   if(image.width!==width||image.height!==height){image.width=width;image.height=height}
   pen.setTransform(1,0,0,1,0,0)
   pen.fillStyle='#689955';pen.fillRect(0,0,surface.width,surface.height)
   pen.translate(u*D,u*D);pen.rotate(-yaw);pen.scale(u,u/Z)
   pen.drawImage(floor,-45-px,-36-pz*Z,90,62)
   layer.fillStyle='#83ae5e';layer.fillRect(0,0,width,height)
   // One inverse-projected scan line per CSS pixel. The static view is cached.
   for(let y=height-1;y>=0;y--){
    const d=f*eye/(y+.5)
    if(d>D)break
    const sw=W*d*u/f,sy=(D-d)*u
    layer.drawImage(surface,u*D-sw/2,sy,sw,max(.8,d*u/(y+1)),0,y,width,1)
   }
   const mist=layer.createLinearGradient(0,0,0,height)
   mist.addColorStop(0,'#c3d9bb');mist.addColorStop(.17,'#f1f2c928')
   mist.addColorStop(.6,'#ffe1a100');mist.addColorStop(1,'#86623728')
   layer.fillStyle=mist;layer.fillRect(0,0,width,height)
  }
  g.drawImage(image,0,horizon,W,H-horizon)
 }
}
export function createWalk(){
 const paintGround=groundCamera()
 // Pan the distant hills more slowly than the nearby trees.
 horizonCanvas.width=sky.width;horizonCanvas.height=Math.round(sky.height*.317)
 horizonCanvas.getContext('2d').drawImage(sky,0,0)
 return function render(g,W,H,t,player,heading,pitch,hit,game,guide){
  const {x:px,z:pz}=player
  const f=min(W*.716,H*1.13),eye=.92,horizon=Math.round(H*(.444+pitch)),cx=W/2
  const cs=cos(heading),sn=sin(heading),G=brush(g)
  const backW=max(W*1.32,horizon*3.72),backX=(W-backW)*.5-backW*.094*sin(heading)
  g.drawImage(horizonCanvas,backX,0,backW,horizon+2)
  paintGround(g,W,H,horizon,f,eye,px,pz,heading)
  // A distant tree line softens the horizon as the camera turns.
  const drift=heading*1.29
  for(let i=Math.floor(drift)-2;i<=Math.floor(drift)+29;i++){
   const size=H*(.054+.038*sin(i*9)**2)
   prop(g,i%9===2?1:0,(i-drift)*W/27,horizon+size*.33,size,false)
  }
  const layers=[]
  const project=(x,z)=>{
   const dx=x-px,dz=z-pz,depth=dx*sn-dz*cs,k=f/depth
   return {x:cx+(dx*cs+dz*sn)*k,y:horizon+eye*k,k,depth}
  }
  function add(x,z,w,draw,far=25){
   const p=project(x,z)
   if(p.depth<.34||p.depth>far||abs(p.x-cx)>cx+p.k*w*.59)return
   layers.push({...p,draw})
  }
  for(const o of scenery){
   if(abs(o.x-px)>23||abs(o.z-pz)>23)continue
   const {k,x,z,h}=o
   add(x,z,propWidth(k,h),(X,Y,s)=>prop(g,k,X,Y,h*s),22)
  }
  for(const [k,x,z,h,id] of features){
   const w=propWidth(k,h)
   add(x,z,w,(X,Y,s)=>{
    prop(g,k,X,Y,s*h);hit('zone',X,Y-s*h/2,s*w*.46,s*h*.46,id)
   },35)
  }
  if(!player.onBus)add(player.busX,player.busZ,2.46,(X,Y,s)=>{
   prop(g,11,X,Y,s*1.1);hit('bus',X,Y-s*.57,s*.88,s*.58)
  })
  for(const q of animals){
   const {name,j,x,z}=q
   if(abs(x-px)>18||abs(z-pz)>18)continue
   const [w,h]=dimensions(name),height=sizes[name]??min(1.532,1.79*h/w)
   const width=height*w/h
   add(x+sin(t*.54+j)*.037,z,width,(X,Y,s)=>{
    const sc=height/h*s
    animal(g,name,X,Y,sc,t,{phase:j*.51,flip:x>0,chew:.72*abs(sin(t*6+j)),action:0})
    hit('species',X,Y-height*s*.49,max(24,width*s*.48),max(24,height*s*.5),q)
   },18)
  }
  // Timber rails are projected at both ends, so looking along a path
  // foreshortens them and walking around them reveals their other side.
  for(const [x,z,u,v] of fences){
   const count=Math.ceil(Math.hypot(x-u,z-v)/.74)
   for(let i=0;i<count;i++){
    const a=project(x+(u-x)*i/count,z+(v-z)*i/count)
    const b=project(x+(u-x)*(i+1)/count,z+(v-z)*(i+1)/count)
    if(min(a.depth,b.depth)<.24||a.depth>13||max(a.x,b.x)<0||min(a.x,b.x)>W)continue
    layers.push({depth:(a.depth+b.depth)*.5,draw(){
     const k=(a.k+b.k)*.5
     for(const h of [.11,.255]){
      G.l(a.x,a.y-a.k*h,b.x,b.y-b.k*h,.035*k,'#773f20')
      G.l(a.x,a.y-a.k*(h+.008),b.x,b.y-b.k*(h+.008),.017*k,'#dfaa61')
     }
     for(const p of i?[b]:[a,b]){
      G.b(p.x-.027*p.k,p.y-.325*p.k,.054*p.k,.33*p.k,p.k*.008,'#bf8142','#733e1e',.006*p.k)
      G.e(p.x,p.y-.318*p.k,.028*p.k,.009*p.k,'#f9d997')
     }
    }})
   }
  }
  add(0,0,2.42,(x,y,k)=>{
   const stone=g.createLinearGradient(x-k,0,x+k,0)
   stone.addColorStop(0,'#877459');stone.addColorStop(.47,'#eee0ba');stone.addColorStop(1,'#9f8765')
   G.e(x,y,1.13*k,.207*k,stone)
   G.e(x,y-.038*k,1.14*k,.192*k,stone,'#f2dec3',.014*k)
   G.e(x,y-.105*k,1.13*k,.18*k,'#4cd2e2','#fce1ac',.087*k)
   G.l(x,y-.09*k,x,y-.69*k,.153*k,stone)
   for(const h of [.14,.22,.52,.59])G.e(x,y-h*k,.163*k,.051*k,stone,'#957c54',.009*k)
   G.e(x,y-.56*k,k*.48,.125*k,stone)
   G.e(x,y-.65*k,k*.49,.094*k,'#5cced4','#fff2c8',.058*k)
   for(let i=0;i<7;i++){
    const a=i*.14
    G.e(x,y-.102*k,k*(.18+a),k*(.032+a*.139),null,'#eefff276',1.4)
   }
   for(let i=0;i<88;i++){
    const a=i*1.79,r=(t*.79+i*.16)%1
    G.e(x+cos(a)*r*.85*k,y-(.71-r*.6+1.51*r*(1-r))*k+sin(a)*r*k*.07,k*.011,k*.025,'#f1ffffbf')
   }
  })
  if(game){
   for(const gate of game.barriers){
    const [x,z]=halfWay(gate)
    add(x,z,1.16,(X,Y,s)=>{
     for(const side of [-1,1])G.b(X+s*(side*.41-.023),Y-s*.51,s*.046,s*.51,2,'#8f5429')
     G.b(X-s*.56,Y-s*.45,1.12*s,s*.2,s*.02,'#ef6441','#f6ecca',.019*s)
     for(let n=-2;n<=2;n++)G.l(X+(n*.2-.046)*s,Y-.434*s,X+(n*.2+.046)*s,Y-.269*s,.069*s,'#fff5ce')
    },11)
   }
   const target=game.goals[game.step]
   if(target)add(...nodes[target.node],1,(X,Y,s)=>{
    const r=clamp(.217*s,16,48)
    G.star(X,Y-s*.8+4*sin(3*t),r,'#ffcd24','#fff',3)
   },13)
  }
  if(guide)for(let i=1;i<=7;i++){
   const [x,z]=halfWay(guide,i/8)
   add(x,z,.2,(X,Y,s)=>G.e(X,Y,.109*s,.045*s,'#ffe343','#067760',2))
  }
  layers.sort((a,b)=>b.depth-a.depth)
  for(const obj of layers){
   g.save();g.globalAlpha=clamp((obj.depth-.34)*3.5)*clamp((30-obj.depth)/16,.2,1)
   obj.draw(obj.x,obj.y,obj.k);g.restore()
  }
  return project
 }
}
