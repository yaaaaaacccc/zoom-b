import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {zones,stations,nodes,edges,route,spell,phrase,feeding,portions,findWord,homeTrail} from '../src/data.js'
import {allResidents,venues} from '../src/map.js'
import {lookup} from '../src/guide.js'
import {animal,dimensions} from '../src/animals.js'
import {turns,choices,solveRoad,roadGame,advance,halfWay} from '../src/maze.js'
import {programs,playStage,createRoom} from '../src/stage.js'
const read=name=>JSON.parse(readFileSync(new URL('../src/'+name+'.json',import.meta.url)))
const rows=zones.flatMap(z=>z.animals)
test('72 entries and 82 map residents, including the four Qinling animals',()=>{
 assert.equal(rows.length,72)
 assert.equal(new Set(rows.map(r=>r[0])).size,72)
 assert.equal(allResidents.length,82)
 assert.deepEqual(homeTrail.slice(0,4).map(([i,j])=>zones[i].animals[j][1]),['大熊猫','川金丝猴','朱鹮','羚牛'])
 for(const [i,z] of zones.entries())for(const [j,r] of z.animals.entries()){
  const entry=lookup(i,j)
  assert.equal(entry.name,r[0])
  assert.ok(nodes[entry.node])
  assert.ok(allResidents.some(m=>m.name===r[0]&&m.index===j&&m.parent===i&&m.node===entry.node))
 }
})
test('Roads, venues, shuttle stops and all destinations are connected in both directions',()=>{
 assert.equal(stations.length,10)
 for(const name of [...Object.keys(nodes),...venues.map(v=>v.node),...stations.map(a=>a[0])]){
  const path=route('lobby',name)
  assert.equal(path[0],'lobby');assert.equal(path.at(-1),name)
  for(let j=1;j<path.length;j++){
   assert.ok(edges[path[j-1]].includes(path[j]))
   assert.ok(edges[path[j]].includes(path[j-1]))
  }
 }
})
test('The woodland connects west, east and north through ordinary park roads',()=>{
 assert.ok(route('nwPath','nePath').length>1)
 for(const end of ['glade','lookout','fern','spring','show','qinling']){
  assert.ok(turns[end].length>=3,end)
 }
 for(const [id,lanes] of Object.entries(turns)){
  assert.equal(new Set(lanes.map(l=>l.key)).size,lanes.length,id)
  for(const lane of lanes){
   assert.equal(lane.path[0],id)
   assert.equal(lane.path.at(-1),lane.to)
   assert.ok(halfWay(lane).every(Number.isFinite))
   const reverse=turns[lane.to].find(v=>v.key===lane.key)
   assert.deepEqual(reverse.path,lane.path.slice().reverse())
   for(let i=1;i<lane.path.length;i++)assert.ok(edges[lane.path[i-1]].includes(lane.path[i]))
  }
 }
})
test('Every start can reach all three animals, barriers are reversible and no junction is stranded',()=>{
 for(const [i,start] of Object.keys(turns).entries())for(let seed=1;seed<=3;seed++){
  const game=roadGame(start,i*71+seed)
  const seen=new Set([start])
  for(const id of seen)for(const lane of choices(id,game))seen.add(lane.to)
  assert.equal(seen.size,Object.keys(turns).length)
  assert.equal(new Set([start,...game.goals.map(g=>g.node)]).size,4)
  assert.ok(game.barriers.length>0)
  for(const lane of game.barriers){
   assert.ok(!choices(lane.from,game).includes(lane))
   assert.ok(!choices(lane.to,game).some(a=>a.to===lane.from))
   assert.throws(()=>advance(game,lane))
  }
  let pos=start
  for(const [j,{node,row}] of game.goals.entries()){
   assert.ok(allResidents.some(a=>a.node===node&&a.name===row[0]),row[0])
   for(const turn of solveRoad(pos,node,game)){
    assert.ok(choices(pos,game).includes(turn))
    advance(game,turn);pos=turn.to
   }
   assert.equal(game.step,j+1)
  }
  assert.equal(game.step,3)
 }
})
test('English words, phrases, clues, feedings, phonics and show cues are available offline',()=>{
 const voice=read('voice'),phones=read('phones')
 for(const [id,z] of zones.entries())for(const [j,r] of z.animals.entries()){
  for(const line of [r[0],r[2],spell(r),phrase(r),findWord(r),feeding(r,portions(id,j))])assert.ok(voice[line],line)
  assert.ok(phones[r[4]])
 }
 for(const [,command,line] of programs)assert.ok(voice[command]&&voice[line])
 for(const value of Object.values(voice))assert.equal(Buffer.from(value,'base64').toString('ascii',4,8),'ftyp')
 for(const value of Object.values(phones))assert.equal(Buffer.from(value,'base64').toString('ascii',8,12),'WAVE')
})
test('All poses and stage routines produce finite geometry and balanced canvas state',()=>{
 let depth=0,operations=0
 globalThis.Path2D=class{constructor(path){assert.doesNotMatch(path,/NaN|undefined/)}}
 const ctx=new Proxy({save(){depth++},restore(){depth--;assert.ok(depth>=0)}},{get(o,k){
  return o[k]??((...args)=>{operations++;assert.ok(!args.some(v=>typeof v==='number'&&!Number.isFinite(v)))})
 }})
 for(const [n] of rows){
  assert.ok(dimensions(n).every(d=>d>0))
  for(const t of [0,1.5,2,3.3,4.6,6.9,8.9]){
   animal(ctx,n,0,0,1,t,{walk:.7,look:1,action:.9,chew:.45,flip:t<2})
   assert.equal(depth,0,n)
  }
 }
 for(const i of [6,7,9])for(const t of [0,.5,1.426,2.214,3.75,5.45])for(let j=0;j<4;j++){
  const r=createRoom()
  r.dancer(t,j%3,j===0?5:.9,.2);r.run(t,j,t);r.rides[j%2].root.visible=true
  playStage(ctx,i,r,390,844,t);assert.equal(depth,0)
 }
 assert.ok(operations>20000)
})

import {scene} from '../src/riverside.js'
import {chapters,lines,sights} from '../src/story.js'
test('The three scroll scenes have reachable words, matching voice clips and valid animations',()=>{
 const voice=read('voice')
 let depth=0
 globalThis.Path2D=class{constructor(path){assert.doesNotMatch(path,/NaN|undefined|Infinity/)}}
 const gradient=()=>({addColorStop(){}})
 const ctx=new Proxy({
  save(){depth++},restore(){depth--;assert.ok(depth>=0)},
  createLinearGradient:gradient,createRadialGradient:gradient
 },{get(o,k){return o[k]??((...args)=>assert.ok(args.every(v=>typeof v!=='number'||Number.isFinite(v))))}})
 const residents=new Set(),actions=new Set(),places=new Set()
 for(const [id,[,en]] of chapters.entries()){
  assert.ok(voice[en],en)
  for(const t of [0,.4,1.09,3.75,7,13.4,24,75.38,144]){
   const hits=new Set()
   scene(ctx,id,t,{pointer:{x:880,y:710},chosen:'Panda',slot:id===1?8:5,age:.6,ground:810,
    add(type,key,x,y,w,h,slot){
     assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0)
     if(type==='friend'){
      assert.ok(!hits.has(key+slot))
      hits.add(key+slot)
      assert.ok(rows.some(r=>r[0]===key),key)
      assert.ok(voice[key]&&voice[lines[key]],key)
      residents.add(key)
     }else if(type==='sight'){
      const [noun,,sentence]=sights[key]
      assert.ok(voice[noun]&&voice[sentence],noun)
      places.add(noun)
     }else if(type==='show')actions.add(key)
    }
   })
   assert.equal(depth,0)
  }
 }
 assert.deepEqual(actions,new Set([6,7,9]))
 assert.equal(places.size,sights.length)
 assert.equal(residents.size,24)
})

import {setLanguage,tr,example,nameOf,subtitle,mandarinClips} from '../src/language.js'
import {literacy,characterTone,characters,toneOf,phraseFor,distractors} from '../src/literacy.js'
import {frames,species} from '../src/frames.js'

test('Chinese and English select matching words, prompts and recordings',()=>{
 const voice=read('voice')
 assert.equal(literacy.size,rows.length+sights.length)
 setLanguage('zh')
 try{
  for(const s of mandarinClips){
   assert.ok(voice[s],s)
   assert.doesNotMatch(s,/[a-zA-Z]/)
  }
  for(const [id,z] of zones.entries())for(const [j,r] of z.animals.entries()){
   const cn=r[1],entry=literacy.get(cn)
   assert.equal(nameOf(r),cn)
   assert.equal(subtitle(r),entry.pinyin)
   assert.equal(example(r),entry.line)
   for(const line of [r[0],findWord(r),phrase(r),feeding(r,portions(id,j))]){
    assert.ok(tr(line).includes(cn),tr(line))
    assert.ok(voice[tr(line)],line)
   }
  }
  for(const [en,cn,line] of sights){
   assert.equal(tr(en),cn)
   assert.equal(tr(line),literacy.get(cn).line)
  }
 }finally{setLanguage('en')}
 for(const r of rows){
  assert.equal(nameOf(r),r[0]);assert.equal(example(r),r[2]);assert.equal(subtitle(r),r[1])
  assert.equal(tr(r[0]),r[0])
 }
})
test('Each character has a matching example and unambiguous listen-and-choose answers',()=>{
 const voice=read('voice')
 for(const entry of literacy.values()){
  const {word,syllables,focus,line}=entry
  assert.ok(word.includes(focus)&&line.includes(word),word)
  assert.equal(syllables.length,word.length)
  for(const [i,c] of [...word].entries()){
   const phrase=phraseFor(entry,i)
   assert.ok(phrase.includes(c)&&voice[phrase]&&voice[c],word+' '+c)
   assert.equal(characterTone(entry,i),toneOf(c))
  }
 }
 assert.equal(toneOf('子'),'zǐ')
 assert.equal(toneOf('猪'),toneOf('朱'))
 for(const c of characters)for(let n=0;n<25;n++){
  const list=distractors(c)
  assert.equal(new Set(list).size,3)
  assert.deepEqual(list.filter(k=>toneOf(k)===toneOf(c)),[c])
 }
})
test('All 72 animals and extra poses have distinct, valid cutout bounds',()=>{
 const names=species.flat()
 assert.equal(names.length,76)
 assert.equal(new Set(names).size,names.length)
 for(const [name] of rows)assert.ok(names.includes(name),name)
 for(const [i,group] of species.entries()){
  const sheet=readFileSync(new URL('../art/fauna'+i+'.png',import.meta.url))
  const w=sheet.readUInt32BE(16),h=sheet.readUInt32BE(20)
  assert.equal(group.length,frames[i].length)
  frames[i].forEach(([x,y,r,b],j)=>assert.ok(x>=0&&x<r&&r<=w&&y>=0&&y<b&&b<=h,group[j]))
 }
})

import {createWorldField} from '../src/sdfField.js'
import {bridges,terraces,waterfalls,scenicLandmarks} from '../src/trails.js'
test('2.5D SDF walkability, elevation terraces, bridges, barriers and A* pathfinding',()=>{
 assert.ok(bridges.length>=12&&terraces.length>=6&&waterfalls.length>=2&&scenicLandmarks.length>=7)
 const field=createWorldField()
 for(const key of ['gate','south','north','east','west','qinling','waterfall','bambooSkywalk','lighthouse','sunsetMesa','canopyBridge']){
  const [x,z]=nodes[key]
  assert.ok(field.canStand(x,z),key+' should be walkable')
 }
 assert.equal(field.canStand(-23.6,-4.3),false)
 assert.ok(field.sample(-23.6,-4.3).waterDist<=0)
 const bridgeSample=field.sample(-5.96,.688)
 assert.ok(bridgeSample.onBridge&&bridgeSample.elev>0.2&&field.canStand(-5.96,.688))
 assert.ok(field.sample(4.2,-36.8).elev>0.5)
 const pathToWaterfall=field.findPath(...nodes.gate,...nodes.waterfall)
 assert.ok(pathToWaterfall.length>5)
 const pathToLighthouse=field.findPath(...nodes.gate,...nodes.lighthouse)
 assert.ok(pathToLighthouse.length>5)
 const game=roadGame('gate',42)
 const [bx,bz]=halfWay(game.barriers[0])
 field.setBarriers(game.barriers)
 assert.equal(field.canStand(bx,bz),false)
})
