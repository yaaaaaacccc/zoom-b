import {sin,cos,PI,TAU,abs,min,max,clamp,random} from './ink.js'

const INK='#28202c'

export function makePixelCanvas(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const g=canvas.getContext('2d')
 g.imageSmoothingEnabled=false
 return {canvas,g}
}

export function px(g,x,y,c,w=1,h=1){
 g.fillStyle=c
 g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}

export function pixEllipse(g,cx,cy,rx,ry,c,ditherColor=null,seed=1){
 g.fillStyle=c
 const x0=Math.floor(cx-rx),x1=Math.ceil(cx+rx)
 const y0=Math.floor(cy-ry),y1=Math.ceil(cy+ry)
 for(let y=y0;y<=y1;y++){
  for(let x=x0;x<=x1;x++){
   const nx=(x-cx)/rx,ny=(y-cy)/ry
   if(nx*nx+ny*ny<=1){
    if(ditherColor&&((x+y+seed)&1)===0&&ny>0.25){
     g.fillStyle=ditherColor
     g.fillRect(x,y,1,1)
     g.fillStyle=c
    }else{
     g.fillRect(x,y,1,1)
    }
   }
  }
 }
}

export function applyOutline(canvas,outlineColor=INK){
 const g=canvas.getContext('2d')
 const w=canvas.width,h=canvas.height
 const img=g.getImageData(0,0,w,h),d=img.data
 const mark=[]
 for(let y=0;y<h;y++){
  for(let x=0;x<w;x++){
   const i=(y*w+x)*4
   if(d[i+3]>=128)continue
   let hit=false
   if(x>0&&d[(y*w+x-1)*4+3]>=128)hit=true
   else if(x<w-1&&d[(y*w+x+1)*4+3]>=128)hit=true
   else if(y>0&&d[((y-1)*w+x)*4+3]>=128)hit=true
   else if(y<h-1&&d[((y+1)*w+x)*4+3]>=128)hit=true
   if(hit)mark.push(i)
  }
 }
 const r=parseInt(outlineColor.slice(1,3),16)
 const gr=parseInt(outlineColor.slice(3,5),16)
 const b=parseInt(outlineColor.slice(5,7),16)
 for(const i of mark){
  d[i]=r;d[i+1]=gr;d[i+2]=b;d[i+3]=255
 }
 g.putImageData(img,0,0)
 return canvas
}

// 8-direction explorer sprite sheet (5 base directions x 4 walk/idle frames + happy).
// Directions: 0=S, 1=SE, 2=E, 3=NE, 4=N (SW/W/NW mirror SE/E/NE).
export function createExplorerSheet(){
 const W=32,H=40
 const frames=[]
 const skin='#ffc896',skinShade='#e39e6d'
 const hat='#ffce45',hatShade='#d99a24',hatBand='#229e83'
 const shirt='#2fb59b',shirtShade='#1d8272',collar='#fff6d3'
 const pack='#f58b2e',packShade='#c85d18'
 const pants='#354e6b',boot='#663826',bootHi='#92543a'

 for(let dir=0;dir<5;dir++){
  const row=[]
  for(let f=0;f<5;f++){
   const {canvas,g}=makePixelCanvas(W,H)
   const walk=f<4?f:0
   const step=walk===1?-2:walk===3?2:0
   const bob=(walk===1||walk===3)?-1:f===4?-3:0
   const cx=16,baseY=36

   // Legs & boots
   const lx=dir===2||dir===1||dir===3?cx-2+step:cx-3
   const rx=dir===2||dir===1||dir===3?cx+1-step:cx+1
   const ly=baseY+(walk===1?-2:0)
   const ry=baseY+(walk===3?-2:0)
   px(g,lx,ly-6,pants,3,5);px(g,rx,ry-6,pants,3,5)
   px(g,lx,ly-2,boot,3,2);px(g,rx,ry-2,boot,3,2)
   px(g,lx,ly-2,bootHi,2,1);px(g,rx,ry-2,bootHi,2,1)

   // Backpack (behind body for S/SE, visible in front/side for E/NE/N)
   if(dir>=2){
    const bx=dir===4?cx-5:dir===3?cx-6:cx-7
    px(g,bx,baseY-16+bob,packShade,dir===4?10:5,9)
    px(g,bx+1,baseY-16+bob,pack,dir===4?8:3,7)
    px(g,bx+1,baseY-13+bob,'#ffe27a',dir===4?8:3,2)
   }

   // Torso tunic
   const tw=dir===2?7:10
   const tx=cx-Math.floor(tw/2)
   px(g,tx,baseY-17+bob,shirtShade,tw,11)
   px(g,tx+1,baseY-17+bob,shirt,tw-2,9)
   if(dir<=1)px(g,cx-1,baseY-17+bob,collar,3,3)

   // Arms
   const armSwing=f===4?-4:walk===1?2:walk===3?-2:0
   if(dir===0||dir===4){
    px(g,tx-2,baseY-16+bob+armSwing,skinShade,2,6)
    px(g,tx-2,baseY-16+bob+armSwing,shirt,2,3)
    px(g,tx+tw,baseY-16+bob-armSwing,skin,2,6)
    px(g,tx+tw,baseY-16+bob-armSwing,shirt,2,3)
   }else{
    px(g,cx-1+step,baseY-15+bob,shirt,3,4)
    px(g,cx-1+step,baseY-11+bob,skin,3,3)
   }

   // Head
   const hy=baseY-27+bob
   px(g,cx-5,hy,skinShade,10,10)
   px(g,cx-4,hy+1,skin,8,8)
   // Hair back/sides
   px(g,cx-5,hy, '#4c3228',10,3)
   if(dir===4){
    px(g,cx-5,hy+1,'#4c3228',10,8)
   }else if(dir===3){
    px(g,cx-5,hy+1,'#4c3228',7,7)
   }else if(dir===2){
    px(g,cx-5,hy+1,'#4c3228',5,6)
   }

   // Face features
   if(dir===0){
    px(g,cx-3,hy+5,INK,1,2);px(g,cx+2,hy+5,INK,1,2)
    px(g,cx-4,hy+7,'#ff9488',2,1);px(g,cx+2,hy+7,'#ff9488',2,1)
   }else if(dir===1){
    px(g,cx,hy+5,INK,1,2);px(g,cx+3,hy+5,INK,1,2)
    px(g,cx+2,hy+7,'#ff9488',2,1)
   }else if(dir===2){
    px(g,cx+2,hy+5,INK,1,2);px(g,cx+2,hy+7,'#ff9488',2,1)
   }

   // Ranger Hat
   px(g,cx-7,hy-1,hatShade,14,2)
   px(g,cx-6,hy-2,hat,12,2)
   px(g,cx-5,hy-5,hatShade,10,4)
   px(g,cx-4,hy-6,hat,8,4)
   px(g,cx-5,hy-2,hatBand,10,1)
   px(g,cx-2,hy-5,'#fff2a6',4,1)

   applyOutline(canvas)
   row.push(canvas)
  }
  frames.push(row)
 }
 return frames
}

// Crisp pixel trees, shrubs, buildings, bridges and animated world landmarks
export function createPropAtlas(){
 const cache=new Map()
 const rnd=random(911)

 function buildTree(palette,kind='round'){
  const w=52,h=64
  const base=makePixelCanvas(w,h),top=makePixelCanvas(w,h)
  const bg=base.g,tg=top.g
  // Trunk in base layer
  px(bg,24,42,'#6e3b24',4,18)
  px(bg,25,42,'#9c5934',2,17)
  px(bg,22,58,'#6e3b24',8,2)
  if(kind==='bamboo'){
   const {canvas,g}=makePixelCanvas(44,68)
   const stalks=[[15,58,42],[21,61,48],[27,59,45],[32,57,38]]
   for(const [sx,sy,sh] of stalks){
    for(let y=0;y<sh;y++){
     const c=y%7===0?'#b9e869':y%2?'#328e48':'#45aa54'
     px(g,sx,sy-y,c,2,1)
    }
    pixEllipse(g,sx+2,sy-sh+6,6,3,'#4eb857','#29783e',sx)
    pixEllipse(g,sx-2,sy-sh+12,5,2.5,'#7fd862','#328e48',sx+3)
   }
   applyOutline(canvas)
   return {base:canvas,top:null,ax:22,ay:62,w:44,h:68}
  }
  if(kind==='pine'){
   const blobs=[[26,38,14,7],[26,28,12,7],[26,18,9,6],[26,10,5,5]]
   for(const [cx,cy,rx,ry] of blobs){
    pixEllipse(tg,cx,cy,rx,ry,palette[1],palette[0],cx+cy)
    pixEllipse(tg,cx-2,cy-2,rx*.65,ry*.55,palette[2])
   }
   applyOutline(base.canvas);applyOutline(top.canvas)
   return {base:base.canvas,top:top.canvas,ax:26,ay:60,w,h}
  }
  if(kind==='acacia'){
   const aw=74,ah=58
   const ab=makePixelCanvas(aw,ah),at=makePixelCanvas(aw,ah)
   px(ab.g,35,32,'#6e4326',4,22);px(ab.g,36,32,'#9c6438',2,22)
   px(ab.g,28,28,'#6e4326',8,3);px(ab.g,38,26,'#6e4326',8,3)
   pixEllipse(at.g,37,20,31,8,palette[0],palette[3],1)
   pixEllipse(at.g,26,16,18,6,palette[1],palette[0],2)
   pixEllipse(at.g,48,17,16,5,palette[1],palette[0],3)
   pixEllipse(at.g,36,13,18,5,palette[2])
   applyOutline(ab.canvas);applyOutline(at.canvas)
   return {base:ab.canvas,top:at.canvas,ax:37,ay:54,w:aw,h:ah}
  }
  // Round / Sakura leafy crown
  const lobes=[[26,31,17,11],[17,26,11,9],[35,26,11,9],[26,19,14,10]]
  for(const [cx,cy,rx,ry] of lobes)pixEllipse(tg,cx,cy,rx,ry,palette[0],palette[3],cx)
  for(const [cx,cy,rx,ry] of lobes)pixEllipse(tg,cx-1,cy-2,rx*.78,ry*.72,palette[1])
  pixEllipse(tg,22,15,8,5,palette[2])
  pixEllipse(tg,32,19,6,4,palette[2])
  // Dappled flower dots for cherry blossom
  if(palette[4]){
   for(let i=0;i<16;i++)px(tg,13+Math.floor(rnd()*26),12+Math.floor(rnd()*20),palette[4],1,1)
  }
  applyOutline(base.canvas);applyOutline(top.canvas)
  return {base:base.canvas,top:top.canvas,ax:26,ay:60,w,h}
 }

 function buildShrub(kind){
  const w=34,h=22
  const {canvas,g}=makePixelCanvas(w,h)
  if(kind==='rock'){
   pixEllipse(g,15,14,11,6,'#8d867a','#635d54',1)
   pixEllipse(g,22,15,7,4.5,'#9e978a','#736d62',2)
   pixEllipse(g,14,11,7,3.5,'#bab3a6')
  }else if(kind==='flowers'){
   pixEllipse(g,17,14,13,5,'#4e9e42','#2f6f2c',1)
   const cols=['#fff4b8','#ff8569','#ffd13b','#ff9fc7']
   for(let i=0;i<11;i++){
    const fx=7+Math.floor(rnd()*20),fy=10+Math.floor(rnd()*7)
    px(g,fx,fy,cols[i%4],2,2)
   }
  }else{
   pixEllipse(g,17,13,12,6,'#3a8f3d','#25632b',2)
   pixEllipse(g,15,10,9,4.5,'#64bd47')
   for(let i=0;i<6;i++)px(g,9+i*3,10+(i%2)*2,'#ff9ebe',2,1)
  }
  applyOutline(canvas)
  return {base:canvas,top:null,ax:17,ay:19,w,h}
 }

 function buildKiosk(kind){
  // 2.5D Isometric pixel booths (Ticket, Ice Cream, Restroom, Water Fountain, Speaker)
  if(kind==='fountain'){
   const {canvas,g}=makePixelCanvas(48,44)
   pixEllipse(g,24,33,19,8,'#b5a88f','#857965',1)
   pixEllipse(g,24,31,17,6.5,'#41bdd0','#278fa8',2)
   px(g,22,16,'#d8ccb2',4,15);px(g,23,16,'#efe5ce',2,15)
   pixEllipse(g,24,16,8,3.5,'#efe5ce','#b5a88f',3)
   pixEllipse(g,24,15,6,2.2,'#70e3ee')
   applyOutline(canvas)
   return {base:canvas,top:null,ax:24,ay:38,w:48,h:44}
  }
  if(kind==='speaker'){
   const {canvas,g}=makePixelCanvas(26,46)
   px(g,12,12,'#6f4528',3,30);px(g,13,12,'#a46b3e',1,30)
   px(g,9,8,'#ffcf3d',8,6);px(g,6,9,'#ee5241',3,4)
   px(g,17,9,'#ee5241',3,4)
   applyOutline(canvas)
   return {base:canvas,top:null,ax:13,ay:42,w:26,h:46}
  }
  const w=44,h=44
  const {canvas,g}=makePixelCanvas(w,h)
  const roof=kind==='ticket'?'#df4e44':kind==='ice'?'#e75b8c':'#1aa391'
  // Iso walls
  px(g,10,20,'#f5d79b',24,17)
  px(g,22,20,'#d8b371',12,17)
  // Window
  px(g,13,24,'#4889a8',8,7);px(g,14,25,'#9ee6f4',6,5)
  px(g,25,25,'#6b3f25',5,12)
  // Striped awning roof
  for(let i=0;i<7;i++){
   px(g,7+i*4,12,4,8,i%2?'#fff8e1':roof)
  }
  px(g,9,9,roof,26,4)
  if(kind==='ice'){
   px(g,20,2,'#ffbdd1',5,5);px(g,21,6,'#e8ad4a',3,4)
  }
  applyOutline(canvas)
  return {base:canvas,top:null,ax:22,ay:38,w,h}
 }

 function buildGazebo(roofColor='#259b94',pillars='#b87842'){
  const w=62,h=56
  const base=makePixelCanvas(w,h),top=makePixelCanvas(w,h)
  // Base floor + 4 pillars
  pixEllipse(base.g,31,45,23,9,'#d4b684','#a98856',1)
  for(const [pxX,pxY] of [[15,43],[45,43],[21,49],[39,49]]){
   px(base.g,pxX,pxY-22,pillars,3,22)
   px(base.g,pxX+1,pxY-22,'#e2a86b',1,22)
  }
  // Pagoda/Gazebo pitched roof on top layer
  for(let r=0;r<16;r++){
   const rw=8+r*2.8
   px(top.g,31-rw/2,8+r,r%3===0?'#1b7873':roofColor,rw,1)
  }
  px(top.g,29,4,'#ffcf3d',4,5)
  applyOutline(base.canvas);applyOutline(top.canvas)
  return {base:base.canvas,top:top.canvas,ax:31,ay:48,w,h}
 }

 function buildArch(){
  // Grand South Gate Zoo Archway with separate left/right columns and overhead roof lintel
  const w=104,h=74
  const base=makePixelCanvas(w,h),top=makePixelCanvas(w,h)
  for(const cx of [18,82]){
   px(base.g,cx-5,26,'#9b562d',10,38)
   px(base.g,cx-3,26,'#cf854a',6,36)
   px(base.g,cx-7,56,'#7a4120',14,9)
  }
  // Overhead beam + roof (occludes player walking under gate!)
  px(top.g,12,18,'#138e74',80,13)
  px(top.g,16,14,'#22b394',72,6)
  px(top.g,18,12,'#ffd147',68,2)
  px(top.g,34,20,'#fffae0',36,9)
  px(top.g,36,22,'#e86333',8,5);px(top.g,48,22,'#138e74',8,5);px(top.g,60,22,'#138e74',8,5)
  applyOutline(base.canvas);applyOutline(top.canvas)
  return {base:base.canvas,top:top.canvas,ax:52,ay:62,w,h}
 }

 function buildLandmark(kind){
  if(kind==='lighthouse'){
   const {canvas,g}=makePixelCanvas(54,84)
   pixEllipse(g,27,72,18,7,'#9aa396','#70796d',1)
   for(let y=0;y<46;y++){
    const hw=9-Math.floor(y*0.09)
    const stripe=(Math.floor(y/9)%2===0)?'#fff6e3':'#e84d42'
    px(g,27-hw,68-y,stripe,hw*2,1)
    px(g,27+2,68-y,stripe==='#fff6e3'?'#d8ceb8':'#b7332b',max(1,hw-2),1)
   }
   px(g,20,17,'#264a5b',14,6)
   px(g,22,18,'#ffe875',10,4)
   px(g,21,13,'#e84d42',12,4);px(g,24,10,'#e84d42',6,3)
   applyOutline(canvas)
   return {base:canvas,top:null,ax:27,ay:75,w:54,h:84}
  }
  if(kind==='lookoutTower'){
   const {canvas,g}=makePixelCanvas(56,82)
   for(const lx of [17,37]){px(g,lx,28,'#7c4625',3,46);px(g,lx+1,28,'#b5723c',1,46)}
   px(g,15,48,'#9c5d31',26,4)
   px(g,13,28,'#cf894a',30,6)
   px(g,15,24,'#8f5129',26,4)
   for(let r=0;r<11;r++)px(g,28-r*1.6,12+r,'#2e8f59',r*3.2,1)
   px(g,27,5,'#7c4625',2,8);px(g,29,6,'#ffca38',8,4)
   applyOutline(canvas)
   return {base:canvas,top:null,ax:28,ay:74,w:56,h:82}
  }
  if(kind==='baobabTree'){
   const {canvas,g}=makePixelCanvas(76,68)
   px(g,31,28,'#9b6e52',14,32);px(g,33,28,'#be8f6e',8,30)
   pixEllipse(g,38,19,28,10,'#579d3a','#376d29',1)
   pixEllipse(g,26,15,15,7,'#7ec446')
   pixEllipse(g,49,16,14,6,'#7ec446')
   applyOutline(canvas)
   return {base:canvas,top:null,ax:38,ay:60,w:76,h:68}
  }
  if(kind==='circus'){
   const {canvas,g}=makePixelCanvas(94,80)
   pixEllipse(g,47,66,34,12,'#f7edd4','#d4c4a1',1)
   for(let k=-3;k<=3;k++)if(k%2===0)px(g,47+k*9-4,44,'#e34848',8,24)
   // Dome roof
   for(let r=0;r<32;r++){
    const rw=4+r*2.4
    for(let x=0;x<rw;x++){
     const band=Math.floor((x/rw)*7)%2
     px(g,47-rw/2+x,14+r,band?'#fff7e2':'#e34848',1,1)
    }
   }
   px(g,42,50,'#522036',10,18)
   px(g,46,6,'#ffd147',2,9);px(g,48,7,'#ffd147',7,4)
   applyOutline(canvas)
   return {base:canvas,top:null,ax:47,ay:68,w:94,h:80}
  }
  if(kind==='theatre'){
   const {canvas,g}=makePixelCanvas(82,60)
   pixEllipse(g,41,44,32,12,'#e2b97e','#b4854a',1)
   pixEllipse(g,41,44,20,7,'#3ec6d8','#1c8fa5',2)
   // Semi-circle backdrop & diving board
   for(let a=0;a<20;a++){
    px(g,15+a*2.6,28-Math.sin(a/19*PI)*10,a%2?'#f15f6a':'#fff5d8',3,12)
   }
   px(g,39,34,'#ffd147',5,11)
   applyOutline(canvas)
   return {base:canvas,top:null,ax:41,ay:48,w:82,h:60}
  }
  if(kind==='flowerArch'){
   const base=makePixelCanvas(64,52),top=makePixelCanvas(64,52)
   px(base.g,16,24,'#7a4a2a',4,24);px(base.g,44,24,'#7a4a2a',4,24)
   for(let i=0;i<=28;i++){
    const ax=18+i,ay=24-Math.round(Math.sin(i/28*PI)*14)
    px(top.g,ax-2,ay-2,'#469e43',5,5)
    if(i%4===0)px(top.g,ax-1,ay-1,i%8?'#ff86a8':'#ffe56b',2,2)
   }
   applyOutline(base.canvas);applyOutline(top.canvas)
   return {base:base.canvas,top:top.canvas,ax:32,ay:47,w:64,h:52}
  }
  return buildGazebo(kind==='bambooPavilion'?'#2d9d6b':'#e6963c','#9b6434')
 }

 function buildBus(dir){
  // Pixel safari shuttle tram in 4/8 directions
  const {canvas,g}=makePixelCanvas(44,34)
  const side=dir===2||dir===6
  const w=side?28:22,h=15
  const x0=22-Math.floor(w/2),y0=11
  px(g,x0,y0+5,'#f7b82e',w,10)
  px(g,x0+2,y0+6,'#528ea6',w-4,5)
  px(g,x0-1,y0,'#fff7dc',w+2,6)
  px(g,x0+2,y0+1,'#e2d2a2',w-4,2)
  // Wheels
  px(g,x0+3,y0+14,'#2b2b36',4,4);px(g,x0+w-7,y0+14,'#2b2b36',4,4)
  applyOutline(canvas)
  return {base:canvas,top:null,ax:22,ay:29,w:44,h:34}
 }

 function buildVisitor(variant){
  const {canvas,g}=makePixelCanvas(26,34)
  const shirts=['#f28482','#52a8d8','#57a773']
  const hats=['#fff4cf','#ffd166','#b8955c']
  px(g,10,21,'#3a546d',2,7);px(g,14,21,'#3a546d',2,7)
  px(g,9,13,shirts[variant%3],8,9)
  px(g,10,6,'#ffc99a',6,7)
  px(g,8,4,hats[variant%3],10,3)
  px(g,11,9,INK,1,1);px(g,14,9,INK,1,1)
  applyOutline(canvas)
  return {base:canvas,top:null,ax:13,ay:29,w:26,h:34}
 }

 return {
  get(key){
   if(cache.has(key))return cache.get(key)
   let item
   switch(key){
    case 'tree0':item=buildTree(['#2d7a39','#4fae43','#8ee048','#1f592c']);break
    case 'tree1':item=buildTree([],'bamboo');break
    case 'tree2':item=buildTree(['#df6491','#ff9ebe','#ffd9e8','#a8446c','#fff2f7']);break
    case 'treePine':item=buildTree(['#225e3b','#33804e','#5cb36c'],'pine');break
    case 'treeAcacia':item=buildTree(['#538e34','#78b33e','#a7d655','#386425'],'acacia');break
    case 'bush0':item=buildShrub('bush');break
    case 'rock':item=buildShrub('rock');break
    case 'flowers':item=buildShrub('flowers');break
    case 'ticket':item=buildKiosk('ticket');break
    case 'ice':item=buildKiosk('ice');break
    case 'wc':item=buildKiosk('wc');break
    case 'fountain':item=buildKiosk('fountain');break
    case 'speaker':item=buildKiosk('speaker');break
    case 'gazebo':item=buildGazebo();break
    case 'arch':item=buildArch();break
    case 'bus':item=buildBus(2);break
    case 'visitor0':item=buildVisitor(0);break
    case 'visitor1':item=buildVisitor(1);break
    case 'visitor2':item=buildVisitor(2);break
    default:item=buildLandmark(key)
   }
   cache.set(key,item)
   return item
  }
 }
}
