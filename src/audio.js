import {chinese,tr} from './language.js'
import clips from './voice.json'
let ctx,stream,serial=0
let enabled=true
export const on=()=>enabled
export function unlock(){
 if(!ctx){
  const C=window.AudioContext||window.webkitAudioContext
  if(C)ctx=new C()
 }
 if(ctx?.state==='suspended')ctx.resume().catch(()=>{})
}
export function stop(){
 serial++;if(stream)stream.stop()
 stream=null;window.speechSynthesis?.cancel()
}
export function toggle(){enabled=!enabled;if(!enabled)stop()}
export function tone(f,d=.2,t=0,v=.055,type='sine',end=f){
 if(!enabled||!ctx)return
 const a=ctx.currentTime+t,o=ctx.createOscillator(),g=ctx.createGain()
 o.type=type;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(end,a+d)
 g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+.026);g.gain.exponentialRampToValueAtTime(.0001,a+d)
 o.connect(g);g.connect(ctx.destination);o.start(a);o.stop(a+d+.03)
}
export function ding(big=false){
 (big?[523,659,784,1047]:[659,880]).forEach((f,i)=>tone(f,.41,i*.092,.091))
}
function speech(line,rate){
 if(!window.speechSynthesis)return
 const u=new SpeechSynthesisUtterance(line)
 u.lang=chinese()?'zh-CN':'en-US';u.rate=.82*rate
 const v=speechSynthesis.getVoices().find(v=>v.lang===u.lang&&v.localService)
 if(v)u.voice=v
 window.speechSynthesis.speak(u)
}
const packs={}
async function audioBuffer(clip){
 if(typeof clip==='string')return Uint8Array.from(atob(clip),c=>c.charCodeAt(0)).buffer
 const file=clip[2]?'mandarin':'voices'
 packs[file]??=fetch('./'+file+'.bin').then(r=>{
  if(!r.ok)throw Error('Voice pack unavailable')
  return r.arrayBuffer()
 }).catch(error=>{packs[file]=null;throw error})
 return (await packs[file]).slice(clip[0],clip[1])
}
export async function speak(line,rate=1){
 if(!enabled||!line)return
 line=tr(line)
 if(chinese()&&/[A-Za-z]/.test(line))return
 unlock();stop()
 const version=serial
 if(!ctx||!clips[line])return speech(line,rate)
 try{
  const buffer=await audioBuffer(clips[line])
  if(version!==serial||!enabled)return
  const data=await ctx.decodeAudioData(buffer)
  if(version!==serial||!enabled)return
  stream=ctx.createBufferSource();stream.buffer=data;stream.playbackRate.value=rate
  stream.connect(ctx.destination);stream.start()
 }catch{if(version===serial)speech(line,rate)}
}
export function animalSound(name){
 stop()
 if(['Lion','Tiger','Bear','Gorilla','Hippo','Rhino','Crocodile'].includes(name)){
  for(let i=0;i<20;i++)tone(84+Math.random()*32,.44,.027*i,.018,'sawtooth',49)
 }else if(['Parrot','Peacock','Flamingo','Duck','Penguin','Swan','Dolphin'].includes(name)){
  for(let i=0;i<4;i++)tone(i%2?1220:750,.23,i*.158,.067,'triangle',i%2?700:1320)
 }else if(name==='Wolf')tone(289,1.8,0,.11,'triangle',619)
 else if(name==='Elephant')tone(366,.93,0,.036,'sawtooth',765)
 else for(let i=0;i<7;i++)tone((name==='Sheep'?271:439)+45*Math.sin(i*1.5),.276,i*.075,.06,'triangle',201)
}

import onsets from './phones.json'
export async function phonics(row){
 if(!enabled)return
 unlock();stop()
 const version=serial,sound=onsets[row[4]]
 if(!ctx||!sound)return speak(row[0])
 try{
  const data=await ctx.decodeAudioData(Uint8Array.from(atob(sound),c=>c.charCodeAt(0)).buffer)
  const play=()=>{
   if(serial!==version)return
   stream=ctx.createBufferSource();stream.buffer=data
   stream.playbackRate.value=.94;stream.connect(ctx.destination)
   stream.start()
  }
  play();setTimeout(play,335)
  setTimeout(()=>{if(serial===version)speak(row[0],.92)},714)
 }catch{if(serial===version)speak(row[0])}
}

// Optional sound trigger. Only a short-lived volume measurement is needed.
let microphone,monitor,listenId=0
export function disconnect(){
 listenId++
 cancelAnimationFrame(monitor)
 microphone?.getTracks().forEach(t=>t.stop())
 microphone=null
}
export async function listen(shutter,fail){
 unlock();stop();disconnect()
 const token=listenId
 try{
  if(!ctx||!navigator.mediaDevices?.getUserMedia)throw Error()
  const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true},video:false})
  if(token!==listenId){stream.getTracks().forEach(t=>t.stop());return}
  microphone=stream
  const a=ctx.createAnalyser();a.fftSize=1024
  ctx.createMediaStreamSource(stream).connect(a)
  const start=performance.now(),buf=new Float32Array(1024)
  let loud=0
  const tick=t=>{
   if(token!==listenId)return
   a.getFloatTimeDomainData(buf)
   const rms=Math.sqrt(buf.reduce((s,v)=>s+v*v,0)/buf.length)
   loud=rms>.039?loud+1:0
   if(t-start>420&&loud>=4){disconnect();shutter();return}
   if(t-start>7800){disconnect();fail('没有听到声音，可直接按快门');return}
   monitor=requestAnimationFrame(tick)
  }
  monitor=requestAnimationFrame(tick)
 }catch{if(token===listenId){disconnect();fail('麦克风不可用，请直接按快门')}}
}
