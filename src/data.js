import {routes,extension} from './trails.js'
// [English, Chinese, observation, food, letter sound]
export const zones=[
 {name:'Petting Zoo',cn:'萌宠乐园',tone:'#ee7353',x:2.45,z:4.45,node:'pets',sign:[2.78,1.076],animals:[
 ['Rabbit','兔子','It has long ears.','carrot','r'],['Sheep','绵羊','It has soft wool.','grass','sh'],['Pony','小马','It can run fast.','apple','p'],['Alpaca','羊驼','It has a long neck.','grass','a'],['Duck','鸭子','It has webbed feet.','corn','d']]},
 {name:'Bird Park',cn:'灵长与百鸟园',tone:'#1aaf83',x:-9.2,z:4.5,node:'bird',sign:[-9.3,1.32],animals:[
 ['Parrot','鹦鹉','It has red wings.','apple','p'],['Monkey','猴子','It likes to climb.','banana','m'],['Gorilla','大猩猩','It has strong arms.','leaf','g'],['Flamingo','火烈鸟','It is pink.','shrimp','f'],['Peacock','孔雀','It has colorful feathers.','corn','p']]},
 {name:'Savanna',cn:'非洲草原',tone:'#ea9221',x:-8.85,z:-4.1,node:'west',sign:[-8.9,-9.48],animals:[
 ['Giraffe','长颈鹿','It is very tall.','leaf','j'],['Elephant','大象','It has a big trunk.','apple','e'],['Zebra','斑马','It has black and white stripes.','grass','z'],['Hippo','河马','It has a big mouth.','grass','h'],['Rhino','犀牛','It has a horn on its nose.','grass','r']]},
 {name:'Lion Valley',cn:'猛兽山谷',tone:'#ee793f',x:0,z:-6.65,node:'north',sign:[0,-9.963],animals:[
 ['Lion','狮子','It can roar.','meat','l'],['Tiger','老虎','It has black stripes.','meat','t'],['Bear','熊','It is big and strong.','fish','b'],['Wolf','狼','It can howl.','meat','w']]},
 {name:'Panda House',cn:'明星国宝馆',tone:'#5cad43',x:8.8,z:-4.35,node:'east',sign:[8.82,-8.8],animals:[
 ['Panda','大熊猫','It eats bamboo.','bamboo','p'],['Red panda','小熊猫','It has a fluffy tail.','bamboo','r'],['Koala','考拉','It sleeps in trees.','leaf','k'],['Kangaroo','袋鼠','It can jump.','grass','k']]},
 {name:'Polar Lake',cn:'水禽湖与极地馆',tone:'#299fdb',x:9.4,z:4.65,node:'lake',sign:[9.4,1.25],animals:[
 ['Penguin','企鹅','It can dive and swim.','fish','p'],['Seal','海豹','It has flippers.','fish','s'],['Dolphin','海豚','It can jump out of the water.','fish','d'],['Swan','天鹅','It has a long neck.','grass','s'],['Crocodile','鳄鱼','It has sharp teeth.','fish','k']]}
]
export const foods={
 carrot:['carrot','carrots','胡萝卜','🥕'],grass:['tuft of grass','tufts of grass','青草','🌱'],apple:['apple','apples','苹果','🍎'],corn:['ear of corn','ears of corn','玉米','🌽'],banana:['banana','bananas','香蕉','🍌'],leaf:['leaf','leaves','树叶','🍃'],shrimp:['shrimp','shrimp','虾','🦐'],meat:['piece of meat','pieces of meat','肉','🥩'],fish:['fish','fish','鱼','🐟'],bamboo:['bamboo shoot','bamboo shoots','竹笋','<svg viewBox="0 0 40 40"><path fill="#3c8b41" d="M6 35Q7 16 24 1L27 10L32 5Q36 17 33 35Z"/><path fill="#d2da62" d="M19 26Q23 16 29 14L28 23L34 19L33 34L10 34L6 17Q15 19 19 26"/><path fill="#65b64b" d="M6 26Q17 27 21 32Q23 25 36 24L32 37H8Z"/><path fill="#f4db90" d="M8 35H32Q20 43 8 35"/></svg>']
}
export const stations=[['gate','South Gate','南大门'],['west','Savanna','草原站'],['east','Panda House','熊猫馆站'],['lake','Polar Lake','水禽湖站'],['safari','Zebra Plains','西区草场站'],['bay','Flamingo Bay','湿地站'],['maze','Woodland Trail','林间步道站'],['koala','Koala Forest','东区森林站'],['swan','Swan Lake','天鹅湖站']]
export const places=[
 ['Ticket Office','售票处',-3.6,8.65,'One ticket, please!','gate'],
 ['Ice Cream','冰淇淋车',-3.5,2.25,'Ice cream! Yummy!','sw'],
 ['Restroom','卫生间',5.91,8.353,'Where is the restroom?','pets'],
 ['Water Fountain','饮水处',4.03,-1.42,'Water, please!','e'],
 ['Zoo Speaker','广播塔',-4.54,-4.58,'Feeding time!','nw']]
export const nodes={gate:[-.92,8.28],south:[-.92,6.3],s:[-.92,3.75],sw:[-2,2.68],w:[-2.65,.12],nw:[-2,-2.55],n:[0,-3.35],ne:[2.34,-2.65],e:[2.9,.15],se:[2.15,2.23],
 bird:[-6.4,5.0],bridge:[-5.94,1.12],west:[-5.78,-3.75],north:[0,-4.42],east:[5.93,-3.95],lake:[6.32,4.92],pets:[3.15,6.95],
 cross:[-5.7,-.28],turn:[-3.92,-6.55],bend:[3.88,-6.5],fork:[6.1,-.25],ice:[6.7,2.55],exit:[-.9,16.91],lobby:[-.92,10.412]}
Object.assign(nodes,extension)
const lines=[
 ['exit','lobby','gate','south','s','sw','w','nw','n','ne','e','se','s'],
 ['south',[-2.91,6.87],[-4.86,6.59],'bird',[-6.41,3.42],'bridge','cross',[-5.6,-1.68],'west',[-5.34,-5.8],'turn',[-2.4,-5.07],'north',[2.44,-5.2],'bend',[5.38,-5.87],'east',[5.7,-2.14],'fork','ice','lake',[5.62,6.42],'pets',[1.25,6.85],'south'],
 ['cross',[-4,-.12],'w'],['n','north'],['e',[4.69,-.11],'fork']]
lines.push(...routes)
export const roads=[],edges={}
let k=0
for(const line of lines){
 const ids=line.map(p=>{if(typeof p==='string')return p;nodes[++k]=p;return String(k)})
 roads.push(ids)
 for(let i=1;i<ids.length;i++){
  const a=ids[i-1],b=ids[i]
  ;(edges[a]??=[]).push(b)
  ;(edges[b]??=[]).push(a)
 }
}
export const dist=([x,z],[u,v])=>Math.hypot(x-u,z-v)
export function route(start,goal){
 if(!nodes[start]||!nodes[goal])throw new Error('Unknown waypoint')
 const best={[start]:0},prev={},open=new Set(Object.keys(nodes))
 while(open.size){
  const a=Array.from(open).sort((a,b)=>(best[a]??Infinity)-(best[b]??Infinity))[0]
  open.delete(a)
  if(a===goal)break
  for(const b of edges[a]){
   const d=best[a]+dist(nodes[a],nodes[b])
   if(d<(best[b]??Infinity)){best[b]=d;prev[b]=a}
  }
 }
 if(!Number.isFinite(best[goal]))throw new Error('No path to '+goal)
 const path=[goal]
 while(path[0]!==start)path.unshift(prev[path[0]])
 return path
}
export const shows=[
 {name:'Fun Park',cn:'游乐场',tone:'#9554db',x:-4.87,z:-9.49,node:'turn',sign:[-4.84,-6.67]},
 {name:'Circus',cn:'马戏团',tone:'#e75175',x:4.97,z:-9.43,node:'bend',sign:[4.86,-6.67]}
]
export const nums=['zero','one','two','three','four','five']
export const colors=['red','yellow','green','blue','purple','pink']
export const rides=[['Ferris wheel','摩天轮'],['Carousel','旋转木马']]
export const acts=[['Juggling','小丑抛彩球'],['Magic show','魔术小兔'],['Balancing act','海豹顶球']]
export const spell=row=>row[0][0]+' is for '+row[0].toLowerCase()+'.'
export const phrase=row=>'I see '+('aeiou'.includes(row[0][0].toLowerCase())?'an ':'a ')+row[0].toLowerCase()+'.'
export const feeding=(row,n)=>'Give the '+row[0].toLowerCase()+' '+nums[n]+' '+foods[row[3]][n>1?1:0]+'.'
export const findWord=row=>'Find the '+row[0].toLowerCase()+'!'
export const portions=(id,i)=>id===4&&!i?3:(id+i)%3+1

const more=[
 [['Pig','小猪','It has a curly tail.','apple','p'],['Cow','奶牛','It eats grass.','grass','k'],['Goat','山羊','It likes to climb.','leaf','g'],['Chicken','鸡','It pecks at corn.','corn','ch']],
 [['Owl','猫头鹰','It has big eyes.','meat','ow'],['Toucan','巨嘴鸟','It has a colorful beak.','banana','t'],['Eagle','鹰','It can fly high.','fish','eLong'],['Bat','蝙蝠','It flies at night.','banana','b']],
 [['Camel','骆驼','It has a hump.','grass','k'],['Gazelle','瞪羚','It runs very fast.','grass','g'],['Buffalo','水牛','It has two big horns.','grass','b'],['Meerkat','狐獴','It stands up tall.','meat','m']],
 [['Fox','狐狸','It has a bushy tail.','meat','f'],['Leopard','花豹','It has spots.','meat','l'],['Cheetah','猎豹','It can run very fast.','meat','ch'],['Hyena','鬣狗','It can make a laughing sound.','meat','h']],
 [['Deer','鹿','It has long legs.','leaf','d'],['Squirrel','松鼠','It has a big tail.','apple','s'],['Capybara','水豚','It likes to swim.','grass','k'],['Raccoon','浣熊','It has a ringed tail.','apple','r']],
 [['Whale','鲸','It breathes air.','shrimp','w'],['Turtle','海龟','It has a hard shell.','shrimp','t'],['Walrus','海象','It has two tusks.','shrimp','w'],['Polar bear','北极熊','It has thick fur.','fish','p']]
]
zones.forEach((z,i)=>z.animals.push(...more[i]))
foods.insect=['insect','insects','虫子','🦗']
zones[1].animals.push(['Orangutan','红毛猩猩','It has long arms.','banana','or'],['Lemur','狐猴','It has a long tail.','apple','l'],['Sloth','树懒','It moves slowly.','leaf','s'])
zones[2].animals.push(['Tortoise','陆龟','It walks on land.','grass','t'],['Armadillo','犰狳','It has a hard shell.','insect','ar'])
zones[3].animals.push(['Sun bear','马来熊','It has a golden patch on its chest.','insect','s'],['Snake','蛇','It has no legs.','meat','s'])
zones[4].animals.push(['Gecko','壁虎','It can climb walls.','insect','g'],['Chameleon','变色龙','Its eyes can move separately.','insect','k'])
zones[5].animals.push(['Otter','水獭','It swims with its tail.','fish','o'],['Frog','青蛙','It can jump.','insect','f'],['Axolotl','美西螈','It lives in water.','shrimp','a'])
zones[4].animals.push(['Golden snub-nosed monkey','川金丝猴','It has golden fur.','leaf','g'],['Takin','羚牛','It has two horns.','grass','t'],['Milu deer','麋鹿','It likes wetlands.','grass','m'],['Sika deer','梅花鹿','It has white spots.','leaf','s'])
zones[1].animals.push(['Crested ibis','朱鹮','It has a long beak.','fish','k'],['Red-crowned crane','丹顶鹤','It has a red crown.','fish','r'],['Golden eagle','金雕','It has strong wings.','meat','g'])
zones[5].animals.push(['Chinese alligator','扬子鳄','It has a broad snout.','fish','ch'])
export const homeTrail=[[4,0],[4,10],[1,12],[4,11],[4,12],[4,13],[1,13],[1,14],[5,12],[3,1],[4,1],[2,1]]
stations.push(['qinling','Qinling','秦岭站'])
