import {zones} from './data.js'
import {thumbnail} from './animals.js'
import {literacy,characterTone,distractors,phraseFor} from './literacy.js'
import {icon} from './icons.js'
import {speak,ding} from './audio.js'

const animals=new Map(zones.flatMap(zone=>zone.animals.map(([en,cn])=>[cn,en])))
const action=(key,html,cls='',label='')=>'<button data-a="'+key+'" class="'+cls+'" '+(label?'aria-label="'+label+'"':'')+'>'+html+'</button>'
export function createReader({dialog,modal,record}){
 let entry,selected,correct=false
 function render(){
  const {word,syllables}=entry
  const blocks=[...word].map((c,i)=>action('glyph'+i,'<small>'+syllables[i]+'</small><b>'+c+'</b>',i===selected?'chosen':'','读'+c)).join('')
  const animal=animals.get(word)
  const photo=animal?action('readPicture','<canvas width="284" height="254"></canvas>','picture','听一听'+word):''
  dialog('认一认','<div class="glyphs">'+photo+blocks+'</div>'+
    '<div class="readBar">'+action('readWord',icon('sound')+word+' · '+entry.pinyin,'readAll')+'</div>'+
    '<div class="practice"><p role="status" id="letterNote"></p>'+
    action('readPhrase','<i>组词</i><span></span>'+icon('sound'))+
    action('readLine','<i>例句</i><span></span>'+icon('sound'))+'</div>'+
    action('readTest',icon('sound')+'听音选字','primary readTest')+'<small class="readTip">点上方汉字，听单字读音</small>','reader')
  if(animal)thumbnail(modal.querySelector('canvas'),animal)
  markCharacter()
 }
 function markCharacter(){
  const {word}=entry,c=word[selected]
  modal.querySelectorAll('.glyphs [data-a^=glyph]').forEach((b,i)=>b.classList.toggle('chosen',i===selected))
  const mark=s=>s.split(c).join('<em>'+c+'</em>')
  modal.querySelector('[data-a=readPhrase] span').innerHTML=mark(phraseFor(entry,selected))
  modal.querySelector('[data-a=readLine] span').innerHTML=mark(entry.line)
  const tone=characterTone(entry,selected)
  document.getElementById('letterNote').textContent=c+'　'+tone+(tone===entry.syllables[selected]?'':'　·　在这个词里读轻声')
 }
 function start(word){
  entry=literacy.get(word)
  if(!entry)return
  record(word);selected=word.indexOf(entry.focus);render();speak(word,.9)
 }
 function test(){
  correct=false
  const c=entry.word[selected]
  dialog('听音选字',action('readAgain',icon('sound')+'再听一次','readAll')+
   '<div class="glyphs quiz">'+distractors(c).map(ch=>action('chooseGlyph'+ch,ch,'','选'+ch)).join('')+'</div>'+
   '<p role="status" id="result">听一听，哪个字读这个音？</p><div class="row">'+action('readBack','回到字卡','plain')+action('readNext','下一题','primary')+'</div>','reader')
  speak(c,.85)
 }
 function handle(cmd){
  if(!entry||!modal.open||!modal.classList.contains('reader'))return false
  const c=entry.word[selected]
  if(cmd.startsWith('glyph')){
   selected=Number(cmd.slice(5));markCharacter()
   const ch=entry.word[selected];speak(ch,.88);record(ch)
  }else if(cmd==='readWord'||cmd==='readPicture')speak(entry.word,.88)
  else if(cmd==='readPhrase'){const phrase=phraseFor(entry,selected);record(phrase);speak(phrase,.88)}
  else if(cmd==='readLine')speak(entry.line,.92)
  else if(cmd==='readTest')test()
  else if(cmd==='readAgain')speak(c,.85)
  else if(cmd==='readBack')render()
  else if(cmd==='readNext'){
   if(entry.word.length===1){
    const all=[...literacy.values()]
    entry=all[(all.indexOf(entry)+1)%all.length]
    selected=entry.word.indexOf(entry.focus)
   }else selected=(selected+1)%entry.word.length
   test()
  }else if(cmd.startsWith('chooseGlyph')){
   if(correct)return true
   const value=cmd.slice('chooseGlyph'.length),el=modal.querySelector('[data-a="'+cmd+'"]')
   correct=c===value;el.classList.add(correct?'right':'miss')
   document.getElementById('result').textContent=correct?'答对了！　'+c+'　'+characterTone(entry,selected)+'　·　'+entry.word:'再听一遍，试试另一个字。'
   if(correct){record(c);ding(true);speak(entry.word,.9)}else speak(c,.85)
  }else return false
  return true
 }
 return {start,handle}
}
