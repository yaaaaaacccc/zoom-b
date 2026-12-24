export const {sin,cos,PI,abs,max,min,sqrt}=Math,TAU=PI*2,clamp=(v,l=0,h=1)=>max(l,min(h,v))
export const shade=(hex,f=.76)=>{
 const n=parseInt(hex.slice(1),16)
 return 'rgb('+[n>>16,n>>8&255,n&255].map(a=>a*f|0).join(',')+')'
}
const paths=new Map()
export function brush(g,painted=false){
 g.lineJoin=g.lineCap='round'
 function finish(fill,line,w=3,p){
  if(fill){g.fillStyle=fill;p?g.fill(p):g.fill()}
  if(line&&w){g.strokeStyle=line;g.lineWidth=w*(painted?.805:1);p?g.stroke(p):g.stroke()}
 }
 function e(x,y,a,b,fill,line,w,angle=0){
  if(painted&&a>10&&b>9&&typeof fill==='string'&&/^#[0-9a-f]{6}$/i.test(fill)){
   const light=g.createLinearGradient(x-a*.48,y-b,x+a*.18,y+b),v=parseInt(fill.slice(1),16)
   light.addColorStop(0,'rgb('+[v>>16,v>>8&255,v&255].map((q,i)=>Math.round(q*.76+[255,232,176][i]*.24)).join(',')+')')
   light.addColorStop(.514,fill)
   light.addColorStop(.934,shade(fill,.859));light.addColorStop(1,shade(fill,.778))
   fill=light
  }
  g.beginPath();g.ellipse(x,y,a,b,angle,0,TAU);finish(fill,line,w)
 }
 function b(x,y,w,h,r,c,s,l){g.beginPath();g.roundRect(x,y,w,h,r);finish(c,s,l)}
 function p(d,c,s,l){
  let q=paths.get(d)
  if(!q){q=new Path2D(d);if(paths.size<1300)paths.set(d,q)}
  finish(c,s,l,q)
 }
 function l(x,y,u,v,w,c){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);finish(null,c,w)}
 function at(x,y,size=1,a=0,sy=size){g.save();g.translate(x,y);g.rotate(a);g.scale(size,sy)}
 function restore(){g.restore()}
 function text(str,x,y,sz,c,s,w=sz*.14){
  g.font='600 '+sz+'px fredoka,sans-serif';g.textAlign='center';g.textBaseline='middle'
  if(s){g.lineWidth=w;g.strokeStyle=s;g.strokeText(str,x,y)}
  g.fillStyle=c;g.fillText(str,x,y)
 }
 function star(x,y,r,c,s,w){
  g.beginPath()
  for(let j=0;j<10;j++){
   let a=j*PI/5,d=j%2?r*.54:r;g.lineTo(x+d*sin(a),y-d*cos(a))
  }
  g.closePath();finish(c,s,w)
 }
 return {g,e,b,p,l,at,restore,text,star}
}
export function random(seed=47){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
