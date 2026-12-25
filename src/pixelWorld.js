import {Z,allResidents,plants,venues} from './map.js'
import {places,nodes,zones} from './data.js'
import {waterways,ponds,bridges,waterfalls,scenicLandmarks,theatre} from './trails.js'
import {halfWay} from './maze.js'
import {createExplorerSheet,createPropAtlas} from './pixelArt.js'
import {createPixelAnimalCache} from './pixelAnimals.js'
import {sin,cos,PI,TAU,abs,min,max,clamp,random} from './ink.js'

// 2:1 Isometric Pixel Projection constants
export const ISO_X=16
export const ISO_Y=8
export const ELEV_Y=18

export const worldToIso=(x,z,elev=0)=>[(x-z)*ISO_X,(x+z)*ISO_Y-elev*ELEV_Y]
export const isoToWorld=(ix,iy)=>[(ix/ISO_X+iy/ISO_Y)*.5,(iy/ISO_Y-ix/ISO_X)*.5]

const fences=[
 [-1.96,5.57,-3.87,5.57],[.09,5.56,3.98,5.56],
 [-1.73,-5.46,1.73,-5.46],[-12.34,-1.94,-7.41,-1.94],[7.69,-1.71,11.97,-1.71],[-12,6.46,-7.64,6.46],
 [7.9,6.44,11.94,6.44],[-10,15.91,-6.74,15.91],[-21,-7.37,-16,-7.37]
]

const visitorSpots=[
 [1.42,7.52,0],[-1.69,2.98,1],[2.59,-1.54,2],[1.18,9.49,0],
 [7.05,-.08,1],[-6.14,-1.28,2],[5.16,-12.4,0],[-5.88,-11.77,1],
 [-14.02,4.03,2],[12.99,-22.08,0],[-2.22,-17.26,1],[17.61,-28.1,2]
]

const CHUNK_PX=384
const TEXEL=2 // 2x2 pixel-art texels inside each 384x384 terrain chunk

export function createPixelWorld(field){
 const explorerSheet=createExplorerSheet()
 const props=createPropAtlas()
 const pixelAnimals=createPixelAnimalCache()
 const chunkCache=new Map()

 // Deterministic hash for pixel micro-detail
 const hash2=(x,y)=>((Math.imul(x,374761393)+Math.imul(y,668265263))>>>0)%100

 function bakeChunk(cx,cz){
  const pw=CHUNK_PX/TEXEL,ph=CHUNK_PX/TEXEL
  const c=document.createElement('canvas')
  c.width=pw;c.height=ph
  const g=c.getContext('2d',{alpha:false})
  const img=g.createImageData(pw,ph)
  const d=img.data
  const ox=cx*CHUNK_PX,oz=cz*CHUNK_PX

  for(let py=0;py<ph;py++){
   const iy=oz+py*TEXEL
   for(let px=0;px<pw;px++){
    const ix=ox+px*TEXEL
    const [wx,wz]=isoToWorld(ix,iy)
    const idx=(py*pw+px)*4

    // Outside world bounds -> deep surrounding forest turf
    if(wx<-50||wx>50||wz<-46||wz>32){
     const n=hash2(px+cx*19,py+cz*19)
     const shade=n<18?[58,118,56]:n<36?[76,144,64]:[68,132,60]
     d[idx]=shade[0];d[idx+1]=shade[1];d[idx+2]=shade[2];d[idx+3]=255
     continue
    }

    const s=field.sample(wx,wz)
    // Check elevation cliff edge toward camera (+x,+z)
    const front=field.sample(wx+0.38,wz+0.38)
    const cliff=s.elev-front.elev>0.09
    const n=hash2(Math.floor(wx*4),Math.floor(wz*4))

    let rgb
    if(s.waterDist<=0&&s.walkDist>-0.4){
     // Stepped bathymetry from SDF water distance
     if(s.waterDist<-0.55)rgb=n<20?[30,118,166]:[35,136,186]
     else if(s.waterDist<-0.22)rgb=n<25?[48,164,202]:[54,175,212]
     else rgb=[102,212,222] // shallow shoreline
    }else if(cliff){
     // 2.5D cliff retaining wall face
     rgb=n<35?[98,86,74]:n<70?[120,106,92]:[82,116,66]
    }else if(s.walkDist<=0){
     if(s.biome===5){
      // Warm checkered plaza pavers
      const tile=((Math.floor(wx*1.5)+Math.floor(wz*1.5))&1)===0
      if(s.walkDist>-0.14)rgb=[168,136,88]
      else rgb=tile?[240,218,172]:[226,198,148]
     }else{
      // Cobblestone & sandy park paths
      if(s.walkDist>-0.16)rgb=[162,132,82]
      else if(n<14)rgb=[212,178,118]
      else if(n<24)rgb=[244,222,172]
      else rgb=[232,202,144]
     }
    }else if(s.waterDist<0.24){
     // Sandy/stone shoreline lip
     rgb=n<35?[188,168,122]:[214,194,142]
    }else{
     // Biome terrain
     switch(s.biome){
      case 1: // Savanna ochre & dry grass
       rgb=n<18?[214,178,94]:n<34?[232,204,118]:[224,192,106]
       break
      case 2: // Bamboo/Qinling lush emerald & moss
       rgb=n<18?[74,154,76]:n<32?[110,188,92]:[92,170,84]
       break
      case 3: // Polar / Lake cool snow & frost grass
       rgb=n<25?[198,236,242]:n<55?[226,246,250]:[148,208,164]
       break
      case 4: // Rainforest deep fern turf
       rgb=n<20?[56,138,78]:n<36?[84,168,94]:[68,152,86]
       break
      case 6: // Coastal sand & dunes
       rgb=n<22?[234,212,158]:n<40?[218,194,138]:[176,204,112]
       break
      default: // Main park sunlit meadow
       rgb=n<14?[112,184,78]:n<26?[154,216,102]:n<30?[250,236,142]:[134,202,88]
     }
    }

    // Subtle elevation brightness boost on terraces
    if(s.elev>0.1&&!cliff&&s.waterDist>0){
     const boost=Math.min(20,Math.round(s.elev*16))
     rgb=[Math.min(255,rgb[0]+boost),Math.min(255,rgb[1]+boost),Math.min(255,rgb[2]+boost)]
    }

    d[idx]=rgb[0];d[idx+1]=rgb[1];d[idx+2]=rgb[2];d[idx+3]=255
   }
  }
  g.putImageData(img,0,0)
  return c
 }

 function getChunk(cx,cz){
  const key=cx+','+cz
  if(chunkCache.has(key))return chunkCache.get(key)
  const chunk=bakeChunk(cx,cz)
  chunkCache.set(key,chunk)
  return chunk
 }

 // Stepped 8-FPS pixel water sparkles & shoreline foam
 function drawSteppedWater(g,t,minX,maxX,minZ,maxZ){
  const step=Math.floor(t*8)%8
  g.save()
  // Pond surface foam crests & glints
  for(const [px,pz,rx,rz] of ponds){
   if(px+rx<minX||px-rx>maxX||pz+rz<minZ||pz-rz>maxZ)continue
   for(let i=0;i<14;i++){
    const a=i*TAU/14+step*.19
    const r=0.68+0.22*((i+step)%3)/2
    const wx=px+cos(a)*rx*r,wz=pz+sin(a)*rz*r
    const [ix,iy]=worldToIso(wx,wz,-0.15)
    g.fillStyle=(i+step)%3===0?'#e6ffff':'#8ef0f6'
    g.fillRect(Math.round(ix-2),Math.round(iy),4,2)
   }
  }
  // Waterway stepped ripples
  for(const line of waterways){
   for(let i=1;i<line.length;i++){
    const [ax,az]=line[i-1],[bx,bz]=line[i]
    if(max(ax,bx)<minX-2||min(ax,bx)>maxX+2||max(az,bz)<minZ-2||min(az,bz)>maxZ+2)continue
    const len=Math.hypot(bx-ax,bz-az)
    const n=max(2,Math.floor(len/1.6))
    for(let k=0;k<n;k++){
     const u=((k/n)+(step*0.09))%1
     const wx=ax+(bx-ax)*u,wz=az+(bz-az)*u
     const [ix,iy]=worldToIso(wx,wz,-0.15)
     g.fillStyle=(k+step)%2?'#d6feff':'#7ae9f2'
     g.fillRect(Math.round(ix-3),Math.round(iy),6,2)
    }
   }
  }
  // Animated Pixel Waterfalls
  for(const wf of waterfalls){
   if(wf.x<minX-4||wf.x>maxX+4||wf.z<minZ-4||wf.z>maxZ+4)continue
   const [tx,ty]=worldToIso(wf.x,wf.z-0.6,wf.topH)
   const [bx,by]=worldToIso(wf.x,wf.z+0.5,wf.botH)
   const wPx=wf.w*12
   g.fillStyle='#4bc9de'
   g.fillRect(Math.round(tx-wPx/2),Math.round(ty),Math.round(wPx),Math.max(8,Math.round(by-ty)))
   for(let s=0;s<6;s++){
    const fy=ty+((s*7+step*4)%Math.max(8,by-ty))
    g.fillStyle=s%2?'#e8ffff':'#9cf5ff'
    g.fillRect(Math.round(tx-wPx/2+((s*9)%Math.max(4,wPx-4))),Math.round(fy),4,4)
   }
   // Bottom splash ring
   g.fillStyle=step%2?'#ffffff':'#b8faff'
   g.fillRect(Math.round(bx-wPx*.6),Math.round(by-2),Math.round(wPx*1.2),3)
  }
  g.restore()
 }

 function drawIsoBridge(g,br,behind=true){
  const cs=cos(br.angle),sn=sin(br.angle)
  const steps=Math.max(4,Math.ceil(br.len*2.2))
  const halfW=br.w*.48
  const deckCol=br.kind==='stone'?'#b8ae9c':br.kind==='bamboo'?'#96b85a':br.kind==='rope'?'#c89152':'#d99f5e'
  const edgeCol=br.kind==='stone'?'#7c7468':br.kind==='bamboo'?'#5c7c34':'#7c4623'

  if(behind){
   // Bridge deck planks & back rail
   for(let i=0;i<=steps;i++){
    const u=(i/steps)*2-1
    const lx=u*br.len*.5
    const h=0.42*Math.sin(Math.min(1,(1-Math.abs(u))*1.2)*PI*.5)
    const p1=worldToIso(br.x+lx*cs-halfW*sn,br.z+lx*sn+halfW*cs,h)
    const p2=worldToIso(br.x+lx*cs+halfW*sn,br.z+lx*sn-halfW*cs,h)
    g.strokeStyle=edgeCol;g.lineWidth=4
    g.beginPath();g.moveTo(p1[0],p1[1]+2);g.lineTo(p2[0],p2[1]+2);g.stroke()
    g.strokeStyle=deckCol;g.lineWidth=3
    g.beginPath();g.moveTo(p1[0],p1[1]);g.lineTo(p2[0],p2[1]);g.stroke()
   }
  }else{
   // Front posts & handrail
   for(let i=0;i<=steps;i+=2){
    const u=(i/steps)*2-1,lx=u*br.len*.5
    const h=0.42*Math.sin(Math.min(1,(1-Math.abs(u))*1.2)*PI*.5)
    const [px,py]=worldToIso(br.x+lx*cs-halfW*sn,br.z+lx*sn+halfW*cs,h)
    g.fillStyle=edgeCol;g.fillRect(Math.round(px-1),Math.round(py-7),3,8)
   }
  }
 }

 function drawFerrisWheel(g,x,z,t){
  const [cx,cy]=worldToIso(x,z,0)
  g.save()
  // Base shadow
  g.fillStyle='rgba(26,38,24,0.28)'
  g.fillRect(Math.round(cx-28),Math.round(cy-4),56,10)
  // A-frame legs
  g.strokeStyle='#1c5f87';g.lineWidth=5
  g.beginPath();g.moveTo(cx-20,cy);g.lineTo(cx,cy-52);g.lineTo(cx+20,cy);g.stroke()
  g.strokeStyle='#48bed0';g.lineWidth=3
  g.beginPath();g.moveTo(cx-20,cy);g.lineTo(cx,cy-52);g.lineTo(cx+20,cy);g.stroke()
  // Rotating pixel wheel
  const wy=cy-52,R=34
  g.strokeStyle='#28202c';g.lineWidth=4
  g.beginPath();g.arc(cx,wy,R,0,TAU);g.stroke()
  g.strokeStyle='#f4524a';g.lineWidth=2
  g.beginPath();g.arc(cx,wy,R,0,TAU);g.stroke()
  const cols=['#ff595e','#ffca3a','#8ac926','#1982c4','#9b5de5','#ff85a1','#00bbf9','#f15bb5']
  for(let k=0;k<8;k++){
   const a=k*TAU/8+t*.45
   const gx=cx+cos(a)*R,gy=wy+sin(a)*R
   g.strokeStyle='#b97a45';g.lineWidth=1.5
   g.beginPath();g.moveTo(cx,wy);g.lineTo(gx,gy);g.stroke()
   g.fillStyle='#28202c';g.fillRect(Math.round(gx-5),Math.round(gy-3),10,10)
   g.fillStyle=cols[k];g.fillRect(Math.round(gx-4),Math.round(gy-2),8,8)
   g.fillStyle='#9ee7f5';g.fillRect(Math.round(gx-3),Math.round(gy-1),6,3)
  }
  g.fillStyle='#ffd147';g.fillRect(Math.round(cx-4),Math.round(wy-4),8,8)
  g.restore()
 }

 function drawSprite(g,canvas,x,y,ax,ay,scale=1,alpha=1){
  if(!canvas)return
  g.save()
  if(alpha<1)g.globalAlpha=alpha
  g.drawImage(canvas,Math.round(x-ax*scale),Math.round(y-ay*scale),Math.round(canvas.width*scale),Math.round(canvas.height*scale))
  g.restore()
 }

 function drawShadow(g,x,y,rx,ry){
  g.fillStyle='rgba(24,34,20,0.28)'
  g.fillRect(Math.round(x-rx),Math.round(y-ry/2),Math.round(rx*2),Math.max(2,Math.round(ry)))
 }

 return function render(g,W,H,t,cam,player,hit,game,guide,walkTarget,nearTarget){
  g.save()
  g.imageSmoothingEnabled=false
  g.fillStyle='#458744'
  g.fillRect(0,0,W,H)

  const [camIsoX,camIsoY]=worldToIso(cam.x,cam.z,cam.elev||0)
  const zoom=cam.zoom

  g.translate(Math.round(W*.5),Math.round(H*.5))
  g.scale(zoom,zoom)
  g.translate(Math.round(-camIsoX),Math.round(-camIsoY))

  // Visible iso viewport bounds
  const halfW=W*.5/zoom+96,halfH=H*.5/zoom+96
  const isoLeft=camIsoX-halfW,isoRight=camIsoX+halfW
  const isoTop=camIsoY-halfH,isoBottom=camIsoY+halfH

  // 1. Draw visible pre-baked 2:1 isometric terrain chunks
  const c0x=Math.floor(isoLeft/CHUNK_PX),c1x=Math.floor(isoRight/CHUNK_PX)
  const c0z=Math.floor(isoTop/CHUNK_PX),c1z=Math.floor(isoBottom/CHUNK_PX)
  for(let cz=c0z;cz<=c1z;cz++){
   for(let cx=c0x;cx<=c1x;cx++){
    const chunk=getChunk(cx,cz)
    g.drawImage(chunk,cx*CHUNK_PX,cz*CHUNK_PX,CHUNK_PX,CHUNK_PX)
   }
  }

  // Approximate world-space cull box from iso viewport corners
  const cA=isoToWorld(isoLeft,isoTop),cB=isoToWorld(isoRight,isoTop)
  const cC=isoToWorld(isoLeft,isoBottom),cD=isoToWorld(isoRight,isoBottom)
  const minX=min(cA[0],cB[0],cC[0],cD[0])-4,maxX=max(cA[0],cB[0],cC[0],cD[0])+4
  const minZ=min(cA[1],cB[1],cC[1],cD[1])-4,maxZ=max(cA[1],cB[1],cC[1],cD[1])+4

  // 2. Stepped 8-FPS animated pixel water & waterfalls
  drawSteppedWater(g,t,minX,maxX,minZ,maxZ)

  // 3. Ground overlays: click destination ripple & hint breadcrumbs
  if(walkTarget){
   const [tx,tz]=walkTarget
   const te=field.sample(tx,tz).elev
   const [ix,iy]=worldToIso(tx,tz,te)
   const pulse=(t*3)%1
   const r=4+pulse*10
   g.strokeStyle='#ffeb59';g.lineWidth=2
   g.beginPath();g.ellipse(ix,iy,r,r*.5,0,0,TAU);g.stroke()
  }
  if(guide){
   for(let i=1;i<=9;i++){
    const [gx,gz]=halfWay(guide,i/10)
    const ge=field.sample(gx,gz).elev
    const [ix,iy]=worldToIso(gx,gz,ge)
    g.fillStyle=(i+Math.floor(t*4))%2?'#ffe64a':'#169a7c'
    g.fillRect(Math.round(ix-3),Math.round(iy-2),6,3)
   }
  }

  // 4. Collect 2.5D depth-sorted entities (key = x + z)
  const layers=[]
  const push=(depth,fn)=>layers.push({depth,fn})

  // Screen-space hitbox helper (transforms iso world coords to canvas CSS pixels)
  const addHit=(type,ix,iy,hw,hh,item)=>{
   const sx=(ix-camIsoX)*zoom+W*.5
   const sy=(iy-camIsoY)*zoom+H*.5
   hit(type,sx,sy,hw*zoom,hh*zoom,item)
  }

  // Trees & plants
  for(const o of plants){
   if(o.x<minX||o.x>maxX||o.z<minZ||o.z>maxZ)continue
   const s=field.sample(o.x,o.z)
   const [ix,iy]=worldToIso(o.x,o.z,s.elev)
   let key='tree0'
   if(o.k===1)key='tree1'
   else if(o.k===2)key='tree2'
   else if(o.k===3)key='bush0'
   else if(o.k===4)key='rock'
   else if(o.k===5)key='flowers'
   else if(s.biome===1&&o.k===0)key='treeAcacia'
   else if(o.z<-20&&o.k===0)key='treePine'

   const sp=props.get(key)
   const sc=o.k<3?clamp(o.h*.32,.75,1.25):clamp(o.h*1.1,.75,1.25)
   const d=o.x+o.z
   push(d,()=>{
    drawShadow(g,ix,iy,sp.w*sc*.24,sp.w*sc*.11)
    drawSprite(g,sp.base,ix,iy,sp.ax,sp.ay,sc)
   })
   if(sp.top){
    // Overhead canopy: occludes player behind it, softly fades if player is directly behind
    push(d+0.35,()=>{
     const nearPlayer=abs(player.x-o.x)<1.6&&abs(player.z-o.z)<1.6&&(player.x+player.z)<d
     drawSprite(g,sp.top,ix,iy,sp.ax,sp.ay,sc,nearPlayer?.55:1)
    })
   }
  }

  // Fences
  for(const [x,z,u,v] of fences){
   if(max(x,u)<minX||min(x,u)>maxX||max(z,v)<minZ||min(z,v)>maxZ)continue
   const cnt=Math.max(2,Math.ceil(Math.hypot(u-x,v-z)/.9))
   for(let i=0;i<cnt;i++){
    const ax=x+(u-x)*i/cnt,az=z+(v-z)*i/cnt
    const bx=x+(u-x)*(i+1)/cnt,bz=z+(v-z)*(i+1)/cnt
    const p1=worldToIso(ax,az,field.sample(ax,az).elev)
    const p2=worldToIso(bx,bz,field.sample(bx,bz).elev)
    push((ax+bx+az+bz)*.5,()=>{
     g.strokeStyle='#63341b';g.lineWidth=3
     g.beginPath();g.moveTo(p1[0],p1[1]-6);g.lineTo(p2[0],p2[1]-6);g.stroke()
     g.strokeStyle='#d6944c';g.lineWidth=2
     g.beginPath();g.moveTo(p1[0],p1[1]-7);g.lineTo(p2[0],p2[1]-7);g.stroke()
     g.fillStyle='#8c4e28';g.fillRect(Math.round(p1[0]-1),Math.round(p1[1]-10),3,10)
    })
   }
  }

  // Bridges (deck before player, front rail after)
  for(const br of bridges){
   if(br.x<minX-3||br.x>maxX+3||br.z<minZ-3||br.z>maxZ+3)continue
   const d=br.x+br.z
   push(d-0.85,()=>drawIsoBridge(g,br,true))
   push(d+0.85,()=>drawIsoBridge(g,br,false))
  }

  // South Gate Archway (walk under!)
  {
   const [ax,ay]=worldToIso(-.92,8.28,0)
   const arch=props.get('arch')
   push(-.92+8.28-0.2,()=>{
    drawSprite(g,arch.base,ax,ay,arch.ax,arch.ay,1.15)
   })
   push(-.92+8.28+0.45,()=>{
    const under=abs(player.x-(-.92))<1.8&&abs(player.z-8.28)<1.6&&(player.x+player.z)<(-.92+8.28+0.45)
    drawSprite(g,arch.top,ax,ay,arch.ax,arch.ay,1.15,under?.65:1)
   })
  }

  // Central Water Fountain
  {
   const [fx,fy]=worldToIso(0,0,0)
   const ft=props.get('fountain')
   const step=Math.floor(t*8)%8
   push(0,()=>{
    drawSprite(g,ft.base,fx,fy,ft.ax,ft.ay,1.25)
    // Stepped animated water plume
    for(let i=0;i<6;i++){
     const p=((step+i*1.3)%8)/8
     const dx=cos(i*1.1)*p*12,dy=-22-sin(p*PI)*14+p*10
     g.fillStyle=i%2?'#e6ffff':'#6fe7f4'
     g.fillRect(Math.round(fx+dx-1),Math.round(fy+dy),2,3)
    }
   })
  }

  // Service kiosks & attractions
  for(const [i,[,,x,z]] of places.entries()){
   if(!i)continue
   if(x<minX||x>maxX||z<minZ||z>maxZ)continue
   const key=i===1?'ice':i===2?'wc':i===3?'fountain':'speaker'
   if(i===3)continue // central fountain handled above; water fountain kiosk:
   const sp=props.get(key)
   const [ix,iy]=worldToIso(x,z,field.sample(x,z).elev)
   push(x+z,()=>{
    drawShadow(g,ix,iy,14,7)
    drawSprite(g,sp.base,ix,iy,sp.ax,sp.ay,1.05)
    addHit('place',ix,iy-18,22,22,i)
   })
  }
  // Ticket booth near South Gate
  {
   const [,,x,z]=places[0]
   const sp=props.get('ticket'),[ix,iy]=worldToIso(x,z,0)
   push(x+z,()=>{
    drawShadow(g,ix,iy,16,8)
    drawSprite(g,sp.base,ix,iy,sp.ax,sp.ay,1.1)
    addHit('place',ix,iy-18,24,22,0)
   })
  }

  // Ferris Wheel (Fun Park) & Circus Tent & Animal Theatre
  if(-4.87>=minX-6&&-4.87<=maxX+6&&-9.49>=minZ-6&&-9.49<=maxZ+6){
   push(-4.87-9.49,()=>{
    drawFerrisWheel(g,-4.87,-9.49,t)
    const [ix,iy]=worldToIso(-4.87,-9.49,0)
    addHit('zone',ix,iy-36,36,40,6)
   })
  }
  if(4.97>=minX-6&&4.97<=maxX+6&&-9.43>=minZ-6&&-9.43<=maxZ+6){
   const sp=props.get('circus'),[ix,iy]=worldToIso(4.97,-9.43,0)
   push(4.97-9.43,()=>{
    drawShadow(g,ix,iy,32,14)
    drawSprite(g,sp.base,ix,iy,sp.ax,sp.ay,1.12)
    addHit('zone',ix,iy-28,40,32,7)
   })
  }
  if(theatre.x>=minX-6&&theatre.x<=maxX+6&&theatre.z>=minZ-6&&theatre.z<=maxZ+6){
   const sp=props.get('theatre'),[ix,iy]=worldToIso(theatre.x,theatre.z,field.sample(theatre.x,theatre.z).elev)
   push(theatre.x+theatre.z,()=>{
    drawSprite(g,sp.base,ix,iy,sp.ax,sp.ay,1.15)
    addHit('zone',ix,iy-20,38,26,9)
   })
  }

  // Expanded 2.5D Scenic Landmarks
  for(const lm of scenicLandmarks){
   if(lm.x<minX-5||lm.x>maxX+5||lm.z<minZ-5||lm.z>maxZ+5)continue
   const sp=props.get(lm.kind)
   const elev=field.sample(lm.x,lm.z).elev
   const [ix,iy]=worldToIso(lm.x,lm.z,elev)
   push(lm.x+lm.z,()=>{
    drawShadow(g,ix,iy,18,9)
    drawSprite(g,sp.base,ix,iy,sp.ax,sp.ay,1.15)
    if(lm.kind==='lighthouse'){
     const beam=Math.sin(t*2.4)*14
     g.fillStyle='rgba(255,238,118,0.28)'
     g.beginPath();g.moveTo(ix,iy-56);g.lineTo(ix+44,iy-64+beam);g.lineTo(ix+44,iy-48+beam);g.closePath();g.fill()
    }
    addHit('landmark',ix,iy-22,26,24,lm)
   })
   if(sp.top){
    push(lm.x+lm.z+0.35,()=>drawSprite(g,sp.top,ix,iy,sp.ax,sp.ay,1.15))
   }
  }

  // Shuttle Bus (visible when player isn't riding, or driving during bus tour)
  {
   const bx=player.busX,bz=player.busZ
   if(bx>=minX-4&&bx<=maxX+4&&bz>=minZ-4&&bz<=maxZ+4){
    const sp=props.get('bus')
    const [ix,iy]=worldToIso(bx,bz,field.sample(bx,bz).elev)
    push(bx+bz,()=>{
     drawShadow(g,ix,iy,16,8)
     drawSprite(g,sp.base,ix,iy,sp.ax,sp.ay,1.15)
     addHit('bus',ix,iy-14,22,18,0)
    })
   }
  }

  // Visitor NPCs
  for(let i=0;i<visitorSpots.length;i++){
   const [vx,vz,vKind]=visitorSpots[i]
   if(vx<minX||vx>maxX||vz<minZ||vz>maxZ)continue
   const sp=props.get('visitor'+vKind)
   const bob=Math.floor((t*2+i)%2)
   const [ix,iy]=worldToIso(vx,vz,field.sample(vx,vz).elev)
   push(vx+vz,()=>{
    drawShadow(g,ix,iy,7,3)
    drawSprite(g,sp.base,ix,iy-bob,sp.ax,sp.ay,1)
   })
  }

  // 82 Overworld Pixel Animals
  for(const q of allResidents){
   if(q.x<minX-2||q.x>maxX+2||q.z<minZ-2||q.z>maxZ+2)continue
   const s=field.sample(q.x,q.z)
   const pace=t*1.1+q.j*1.7
   const wander=sin(pace)*.14
   const wx=q.x+wander,wz=q.z
   const [ix,iy]=worldToIso(wx,wz,s.elev)
   const flip=(wx>0&&q.name!=='Rabbit')||q.j===1
   const frame=Math.floor(t*2.4+q.j)%2
   const sp=pixelAnimals.get(q.name,flip,frame)
   const scale=clamp(q.span*.38,.85,1.45)
   const isNear=nearTarget&&nearTarget.type==='species'&&nearTarget.item===q

   push(wx+wz,()=>{
    drawShadow(g,ix,iy,13*scale,6*scale)
    if(isNear){
     g.strokeStyle='#ffe74c';g.lineWidth=2
     g.beginPath();g.ellipse(ix,iy,16*scale,8*scale,0,0,TAU);g.stroke()
    }
    drawSprite(g,sp,ix,iy,21,38,scale)
    addHit('species',ix,iy-18*scale,22*scale,22*scale,q)
   })
  }

  // Maze Barriers & Floating Stars
  if(game){
   for(const gate of game.barriers){
    const [gx,gz]=halfWay(gate)
    if(gx<minX-2||gx>maxX+2||gz<minZ-2||gz>maxZ+2)continue
    const [ix,iy]=worldToIso(gx,gz,field.sample(gx,gz).elev)
    push(gx+gz,()=>{
     g.fillStyle='#5c3118';g.fillRect(Math.round(ix-14),Math.round(iy-16),3,16);g.fillRect(Math.round(ix+11),Math.round(iy-16),3,16)
     g.fillStyle='#e85239';g.fillRect(Math.round(ix-16),Math.round(iy-15),32,8)
     g.fillStyle='#fff6d4'
     for(let k=-12;k<=8;k+=8)g.fillRect(Math.round(ix+k),Math.round(iy-14),4,6)
    })
   }
   const target=game.goals[game.step]
   if(target){
    const [gx,gz]=nodes[target.node]
    const [ix,iy]=worldToIso(gx,gz,field.sample(gx,gz).elev)
    const bob=Math.round(sin(t*4)*4)
    push(gx+gz+.1,()=>{
     drawShadow(g,ix,iy,9,4)
     g.fillStyle='#28202c';g.fillRect(ix-7,iy-28+bob,14,14)
     g.fillStyle='#ffd22e';g.fillRect(ix-6,iy-27+bob,12,12)
     g.fillStyle='#fffbe0';g.fillRect(ix-3,iy-24+bob,4,4)
    })
   }
  }

  // Third-Person Explorer Avatar (hidden only when riding inside the shuttle bus)
  if(!player.onBus){
   const ps=field.sample(player.x,player.z)
   const [pxIso,pyIso]=worldToIso(player.x,player.z,ps.elev)
   // Map 8-direction screen angle to sprite row + mirror
   const dir=player.dir??0 // 0=S,1=SE,2=E,3=NE,4=N,5=NW,6=W,7=SW
   const baseDir=dir<=4?dir:8-dir
   const flip=dir>4
   const frame=player.happy?4:player.moving?(1+Math.floor(t*8)%3):0
   const sp=explorerSheet[baseDir][frame]
   push(player.x+player.z,()=>{
    drawShadow(g,pxIso,pyIso,10,5)
    // Wading water ring if near shoreline
    if(ps.waterDist<0.35&&!ps.onBridge){
     g.strokeStyle='rgba(220,255,255,0.75)';g.lineWidth=1.5
     g.beginPath();g.ellipse(pxIso,pyIso,11,5,0,0,TAU);g.stroke()
    }
    g.save()
    g.translate(Math.round(pxIso),Math.round(pyIso))
    if(flip)g.scale(-1,1)
    g.drawImage(sp,-16,-36,32,40)
    g.restore()
   })
  }

  layers.sort((a,b)=>a.depth-b.depth)
  for(const item of layers)item.fn()

  g.restore()
 }
}
