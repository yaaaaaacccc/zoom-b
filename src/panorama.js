import {scene} from './riverside.js'
import {chapters} from './story.js'
import {icon} from './icons.js'

// Paint once across all three leaves before cutting. On small portrait screens
// the same three canvases stack in reading order, with no scaling of the animals.
export function panorama(root,title,pics,paint,step,total,visit){
 const paper=document.createElement('canvas')
 const g=paper.getContext('2d',{alpha:false})
 const detail={pointer:{x:-5000,y:-5000},age:0,add(){}}
 let previous=-1
 root.innerHTML='<div class="titleScroll">'+title+'</div>'+
  '<button class="rollClose" data-a="closeSpread" aria-label="收起全卷">'+icon('close')+'</button>'+
  '<div class="roll">'+chapters.map(([cn,en],i)=>
    '<button aria-label="走进'+cn+'" data-leaf="'+i+'"><canvas aria-hidden="true"></canvas><span>'+cn+'<small>'+en+'</small></span></button>'
  ).join('')+'</div><div class="invitation">轻点画卷，走进风景里</div>'
 const leaves=[...root.querySelectorAll('canvas')]
 root.querySelector('.roll').onclick=e=>{
  const btn=e.target.closest('button')
  if(!btn)return
  const i=Number(btn.dataset.leaf),bounds=leaves[i].getBoundingClientRect()
  const x=e.detail&&e.target===leaves[i]?(i+(e.clientX-bounds.left)/bounds.width)*total/3:undefined
  visit(i,x)
 }
 function resize(){
  if(root.hidden)return
  const w=Math.min(1200,Math.max(548,Math.ceil(leaves[0].getBoundingClientRect().width*devicePixelRatio)))
  paper.width=3*w;paper.height=Math.round(3*w*1000/total)
  for(const c of leaves){c.width=w;c.height=paper.height}
  previous=-1
 }
 function draw(t){
  if(t>=previous&&t-previous<1/23)return
  previous=t
  const w=paper.width/3,h=paper.height
  g.setTransform(paper.width/total,0,0,h/1000,0,0)
  g.fillStyle='#f6e4b4';g.fillRect(0,0,total,1000)
  for(const [i,pic] of pics.entries()){
   g.save();g.translate(i*step,0);paint(g,pic,i);g.restore()
  }
  for(let i=0;i<3;i++){
   g.save();g.translate(i*step,0);scene(g,i,t,detail);g.restore()
  }
  for(let i=0;i<3;i++){
   leaves[i].getContext('2d').drawImage(paper,i*w,0,w,h,0,0,w,h)
  }
 }
 return {resize,draw}
}
