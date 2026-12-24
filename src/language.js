import {zones,places,stations,foods,nums,colors,rides,acts,shows,feeding,findWord,phrase,portions} from './data.js'
import {sites,mazeSite,theatre} from './trails.js'
import {chapters,sights} from './story.js'
import {literacy,characters,characterPhrases} from './literacy.js'

let study='en'
export const chinese=()=>study==='zh'
export function setLanguage(lang){study=lang==='zh'?'zh':'en'}
export const translations=new Map(Object.entries({
 'One ticket, please!':'请给我一张票！','Welcome to the zoo!':'欢迎来到动物园！',
 'Good job!':'真棒！','Yummy!':'真好吃！','Try again!':'再试一次！','Great job!':'太棒了！','Well done!':'答对了！',
 'Nice photo!':'拍得真好！','Good night!':'晚安！','Turn left!':'向左转！','Turn right!':'向右转！','Go straight!':'向前走！','Go back!':'向后走！',
 'Stop!':'停！','Bus':'摆渡车','Go!':'出发！','Up!':'上来！','Down!':'下去！','Jump!':'跳！','Faster!':'快一点！','Slower!':'慢一点！',
 'Ready?':'准备好了吗？','Hello!':'你好！','One, two, three!':'一、二、三！','How many balls?':'有几个球？','Clap your hands!':'拍拍手！',
 'Penguin feeding time!':'给企鹅喂食啦！','Splash!':'扑通！','Swim!':'游泳！','Dive!':'跳水！','Fly!':'飞！','Dance!':'跳舞！',
 'The pig can swim!':'小猪会游泳！','The rabbit can jump!':'兔子会跳！','The parrot can fly!':'鹦鹉会飞！','The penguins can dance!':'企鹅会跳舞！',
 'Left':'左','Right':'右','Straight':'直行','Ticket':'门票','Clap':'鼓掌','Stop':'停','Go':'出发','Up':'上','Down':'下','Jump':'跳',
 'Faster':'快','Slower':'慢','Fly':'飞','Dive':'跳水','Dance':'跳舞','Park':'公园','Hello':'你好','Zoo':'动物园'
}))
for(const {name,cn} of [...zones,...sites,...shows,mazeSite,theatre])translations.set(name,cn)
for(const [en,cn] of [...rides,...acts])translations.set(en,cn)
for(const [zh,en] of chapters)translations.set(en,zh)
for(const [en,cn,line] of sights){
 translations.set(en,cn);translations.set(line,literacy.get(cn).line)
}
places.forEach(([en,cn,x,z,line],i)=>{
 translations.set(en,cn)
 translations.set(line,['请给我一张票！','冰淇淋真好吃！','卫生间在哪里？','我想喝水。','到喂食时间了！'][i])
})
for(const [,en,cn] of stations)translations.set('Next stop, '+en+'!','下一站，'+cn+'！')
const numbers='零一二三四五'
nums.forEach((en,i)=>{
 translations.set(en,numbers[i])
 if(i)translations.set(en+(i===1?' ball!':' balls!'),(i===2?'两':numbers[i])+'个球！')
})
colors.forEach((en,i)=>{
 const cn=['红色','黄色','绿色','蓝色','紫色','粉色'][i]
 translations.set(en,cn);translations.set('Find '+en+'!','找一找，'+cn+'！')
})
const counters={carrot:'根',grass:'把',apple:'个',corn:'根',banana:'根',leaf:'片',shrimp:'只',meat:'块',fish:'条',bamboo:'根',insect:'只'}
for(const [name,,zh] of Object.values(foods))translations.set(name,zh)
zones.forEach((zone,z)=>zone.animals.forEach((r,i)=>{
 const [en,cn,fact,food]=r,n=portions(z,i)
 translations.set(en,cn)
 translations.set(fact,literacy.get(cn).line)
 translations.set(findWord(r),'找一找，'+cn+'在哪里？')
 translations.set(phrase(r),'我看到了'+cn+'。')
 translations.set(feeding(r,n),'请给'+cn+(n===2?'两':numbers[n])+counters[food]+foods[food][2]+'。')
}))
export const tr=line=>chinese()?(translations.get(line)??line):line
export const nameOf=row=>chinese()?row[1]:row[0]
export const example=row=>chinese()?literacy.get(row[1]).line:row[2]
export const pronunciation=cn=>literacy.get(cn)?.pinyin||''
export const subtitle=row=>chinese()?pronunciation(row[1]):row[1]
export const mandarinClips=[...new Set([...translations.values(),...characters,...characterPhrases,...[...literacy.values()].flatMap(({word,line,phrase})=>[word,line,phrase]),'中文识字','听一听，选一选。','再读一遍。'])]
