import {animal,dimensions} from './animals.js'
import {applyOutline,makePixelCanvas} from './pixelArt.js'

// Overworld Plan-B pixel-art animal sprite cache:
// Quantizes each of the 72 species into crisp 42x42 outlined pixel sprites
// while leaving the interior storybook/illustration rooms high-resolution.
export function createPixelAnimalCache(){
 const cache=new Map()
 const S=42

 function bakeFrame(name,flip,poseStep){
  const {canvas,g}=makePixelCanvas(S,S)
  const [w,h]=dimensions(name)
  const pad=5
  const scale=Math.min((S-pad*2)/w,(S-pad*2)/h)
  // Render crisp silhouette onto pixel buffer
  g.imageSmoothingEnabled=false
  animal(g,name,S/2,S-4+(poseStep?1:0),scale,poseStep?1.9:.4,{
   still:true,
   shadow:false,
   flip,
   action:poseStep?.35:0,
   painted:false
  })
  const img=g.getImageData(0,0,S,S),d=img.data
  // Snap alpha & quantize RGB to 16-bit clean pixel steps
  for(let i=0;i<d.length;i+=4){
   if(d[i+3]<110){
    d[i]=d[i+1]=d[i+2]=d[i+3]=0
   }else{
    d[i]=Math.min(255,Math.round(d[i]/24)*24)
    d[i+1]=Math.min(255,Math.round(d[i+1]/24)*24)
    d[i+2]=Math.min(255,Math.round(d[i+2]/24)*24)
    d[i+3]=255
   }
  }
  g.putImageData(img,0,0)
  applyOutline(canvas,'#271e2b')
  return canvas
 }

 return {
  get(name,flip=false,frame=0){
   const key=name+'|'+(flip?1:0)+'|'+frame
   if(cache.has(key))return cache.get(key)
   const sprite=bakeFrame(name,flip,frame)
   cache.set(key,sprite)
   return sprite
  },
  clear(){cache.clear()}
 }
}
