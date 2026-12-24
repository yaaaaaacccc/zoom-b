import {mandarinClips} from './src/language.js'
import {chapters,lines as greetings,sights} from './src/story.js'
import {sites} from './src/trails.js'
import {programs} from './src/stage.js'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,writeFileSync} from 'node:fs'
import {zones,places,shows,stations,foods,nums,colors,rides,acts,feeding,spell,findWord,phrase,portions} from './src/data.js'
const folder=mkdtempSync('/private/tmp/zoo-voice-')
const lines=['One ticket, please!','Welcome to the zoo!','Good job!','Yummy!','Try again!','Great job!','Well done!','Nice photo!','Good night!','Turn left!','Turn right!','Go straight!','Stop!','Bus','Go!','Up!','Down!','Jump!','Faster!','Slower!','Ready?','Hello!','One, two, three!','How many balls?','Clap your hands!','Penguin feeding time!','I see a rabbit!',...nums,...colors,...rides.map(a=>a[0]),...acts.map(a=>a[0]),...places.flatMap(a=>[a[0],a[4]]),...stations.map(a=>'Next stop, '+a[1]+'!'),...foodsArray(),...shows.map(a=>a.name)]
function foodsArray(){return Object.values(foods).map(a=>a[0])}
zones.forEach((z,id)=>{
 lines.push(z.name);z.animals.forEach((row,i)=>lines.push(row[0],row[2],phrase(row),spell(row),feeding(row,portions(id,i)),findWord(row)))
})
colors.forEach(c=>lines.push('Find '+c+'!'))
for(let j=1;j<=5;j++)lines.push(nums[j]+(j===1?' ball!':' balls!'))
lines.push('Qinling','Crane Marsh','Animal Show','Splash!','Swim!','Go back!','Trail Maze','Woodland Trail',...sites.map(a=>a.name),...programs.flatMap(a=>a.slice(1)))
lines.push(...chapters.map(a=>a[1]),...Object.values(greetings),...sights.flatMap(a=>[a[0],a[2]]))
const audio=JSON.parse(readFileSync('src/voice.json'))
let count=0
for(const [i,line] of [...new Set([...lines,'English',...mandarinClips])].entries()){
 if(audio[line])continue
 const file=folder+'/clip',mandarin=/[\u3400-\u9fff]/.test(line)
 execFileSync('/usr/bin/say',['-v',mandarin?'Tingting':'Samantha','-r',mandarin?'143':'145','-o',file+'.aiff',line])
 execFileSync('/usr/bin/afconvert',['-f','m4af','-d','aac','-b','40000',file+'.aiff',file+'.m4a'])
 const data=readFileSync(file+'.m4a')
 if(data.length<1300)throw new Error('No audio for '+line)
 audio[line]=data.toString('base64')
 if(++count%50===0){
  console.log(count,line)
  writeFileSync('src/voice.json',JSON.stringify(audio))
 }
}
writeFileSync('src/voice.json',JSON.stringify(audio));console.log(Object.keys(audio).length,'audio clips')
