// Additional habitats share the species lessons and stamps of their parent exhibits.
export const mazeSite={name:'Trail Maze',cn:'道路迷宫',tone:'#087767',x:.3,z:-18.16,node:'glade',sign:[.3,-18.9]}
export const sites=[
 ['Zebra Plains','斑马草场',-17.7,-9.01,'plain',2,2],
 ['Rhino Ridge','犀牛坡',-24.16,-13.77,'ridge',2,4],
 ['Hippo Pool','河马池',-23.35,-4.22,'pool',2,3],
 ['Gorilla Woods','猩猩林',-17.24,-.1,'woods',1,2],
 ['Flamingo Bay','火烈鸟湾',-23.05,5.36,'bay',1,3],
 ['Peacock Hill','孔雀山',-16.46,9.62,'hill',1,4],
 ['Pony Farm','小马农场',-10.13,14.026,'farm',0,2],
 ['Tiger Trail','老虎林',-12.39,-18.727,'tiger',3,1],
 ['Bear Cave','熊洞',-20.31,-22.295,'bear',3,2],
 ['Wolf Den','狼谷',12.257,-19.70,'wolf',3,3],
 ['Bamboo Grove','小熊猫竹林',18.429,-13.862,'red',4,1],
 ['Koala Forest','考拉森林',24.596,-20.432,'koala',4,2],
 ['Kangaroo Field','袋鼠草地',24.756,-9.494,'kangaroo',4,3],
 ['Crocodile Creek','鳄鱼溪',19.041,-4.253,'croc',5,4],
 ['Dolphin Cove','海豚湾',24.151,1.43,'dolphin',5,2],
 ['Seal Rock','海豹岩',17.368,4.871,'seal',5,1],
 ['Swan Lake','天鹅湖',22.235,11.677,'swan',5,3],
 ['Alpaca Lawn','羊驼牧场',12.271,14.123,'alpaca',0,3],
 ['Duck Pond','小鸭池',4.416,15.198,'duck',0,4]
].map(([name,cn,x,z,node,parent,index])=>({name,cn,x,z,node,parent,index,sign:[x,z-3.28]}))

export const extension={
 rainCross:[-27.126,-1.174],plain:[-15.65,-6.34],ridge:[-24.6,-10.7],pool:[-20.239,-3.709],woods:[-14.274,.11],bay:[-20.5,4.487],hill:[-15.545,6.487],farm:[-10,11.016],
 tiger:[-12.7,-15.273],bear:[-20,-18.8],wolf:[12.721,-16.1],red:[15.565,-12.751],koala:[22.447,-17.132],kangaroo:[21.721,-9.85],
 croc:[15.591,-4.499],dolphin:[20.92,1.164],seal:[15.379,2.065],swan:[19.14,10.636],alpaca:[12.765,10.939],duck:[4.016,11.588],
 maze:[0,-13.606],nwPath:[-9.788,-12.223],nePath:[9.79,-12.209],safari:[-20.773,-9.658],jetty:[-13.969,4.249],pier:[14.275,.202],eastEnd:[20.701,-4.681],
 westLoop:[-18.21,13.247],eastLoop:[16.694,10.016],canopy:[-16.785,-14.732],grove:[19.115,-17.152],meadow:[-4.55,11.472],terrace:[9.22,10.684],
 circusRd:[2.197,-10.82],wheelRd:[-2.224,-10.905]
}
export const routes=[
 ['turn',[-2.27,-8.44],'wheelRd',[-2.98,-12.618],'maze',[3.074,-12.706],'circusRd',[2.27,-8.486],'bend'],
 ['wheelRd',[-5.55,-12.569],'nwPath',[-12.63,-11.17],[-13.396,-8.523],'plain',[-14.404,-3.156],'woods','jetty','hill',[-12.516,8.172],'farm',[-7.436,11.194],'meadow','lobby','duck','terrace','alpaca','eastLoop',[14.818,7.723],[14.769,4.796],'seal','pier','croc',[13.826,-8.279],'nePath',[5.336,-12.536],'circusRd'],
 ['cross',[-8.742,.937],[-11.836,.707],'woods'],
 ['fork',[8.993,.327],[11.789,.202],'pier'],
 ['bird',[-7.733,7.756],[-9.741,8.322],'farm'],
 ['lake',[7.671,7.368],[9.024,8.651],'terrace'],
 ['nwPath','tiger','canopy',[-18.938,-14.01],'safari','ridge',[-26.889,-9.526],[-27.934,-5.942],'rainCross',[-25.25,1.016],[-20.371,.436],'pool',[-20.515,-6.89],'safari',[-17.417,-5.963],'plain'],
 ['pool',[-19.565,-1.139],'bay',[-19.968,7.947],'westLoop',[-15.244,13.398],'farm'],
 ['bay',[-17.931,4.032],'jetty'],
 ['hill',[-18.358,7.797],'westLoop'],
 ['ridge',[-27.121,-14.97],[-24.569,-18.539],'bear','canopy'],
 ['bear',[-15.688,-22.822],[-12.016,-23.356],[-9.591,-21.271],[-9.248,-16.18],'nwPath'],
 ['nePath','wolf',[14.965,-18.853],'grove','koala',[26.626,-16.34],[28.241,-12.054],[27.404,-6.753],[24.042,-5.884],'eastEnd','kangaroo','red','nePath'],
 ['grove','red','croc','eastEnd','dolphin','lagoon',[23.218,7.514],'island',[26.784,13.723],[23.62,15.947],[19.709,14.347],'swan','eastLoop'],
 ['seal',[18.69,.042],'dolphin'],['swan',[20.522,6.314],'lagoon'],
 ['meadow',[-5.043,15.737],[-3.699,17.191],'exit',[.719,14.09],'duck']
]
export const waterways=[
 [[-43,-8],[-29,-6.85],[-23,-3.9],[-25,2.4],[-23,5.7],[-22.438,9.763],[-25.964,13.117],[-34.885,14.47]],
 [[35,-1.4],[25,1.4],[23,3.584],[25.562,6.37],[23.425,11.516],[19.108,16.056],[13.452,20.26],[6.923,22.045],[4.241,15.088]],
 [[15.703,-4.945],[18.691,-4.1],[23.252,-2.787],[28.66,-1.512]],
 [[13.863,2.865],[17.889,5.53],[21.037,6.425],[22.286,10.832]]
]
export const ponds=[[-23.6,-4.3,2.851,3.52],[-23.55,5.67,3.06,3.586],[24.77,1.169,4.036,3.302],[17.771,5.834,2.997,2.54],[22.893,11.387,3.334,3.46],[4.224,15.831,2.466,2.056],[18.718,-4.391,2.612,1.815]]
export const theatre={name:'Animal Show',cn:'小动物剧场',tone:'#f26474',x:11.647,z:-25.35,node:'show',sign:[11.647,-28.413]}
extension.show=[11.647,-22.71]
routes.push(['wolf',[9.43,-18.321],[9.16,-22.166],'show',[15.005,-22.712],[17.62,-21.332],'grove'])
export const outdoor=[
 [0,5,-6.92,14.26,'farm'],[0,6,-13.633,15.732,'westLoop'],[0,7,9.134,14.388,'alpaca'],[0,8,1.618,16.691,'exit'],
 [1,5,-17.134,2.558,'jetty'],[1,6,-14.955,1.962,'woods'],[1,7,-19.186,-22.994,'bear'],[1,8,-15.11,-19.811,'tiger'],
 [2,5,-20.927,-14.588,'ridge'],[2,6,-15.48,-9.458,'plain'],[2,7,-24.635,-7.155,'ridge'],[2,8,-18.192,-6.742,'plain'],
 [3,4,15.693,-21.012,'wolf'],[3,5,-11.146,-18.158,'tiger'],[3,6,-13.941,-17.15,'tiger'],[3,7,11.97,-12.613,'nePath'],
 [4,4,16.95,-10.358,'red'],[4,5,21.732,-20.546,'koala'],[4,6,17.751,-2.112,'croc'],[4,7,20.21,-14.189,'red'],
 [5,5,26.763,3.346,'dolphin'],[5,6,23.879,13.963,'swan'],[5,7,18.94,4.059,'seal'],[5,8,12.319,5.137,'lake'],
 [2,2,-19.044,-10.236,'plain',.735],[2,2,-17.026,-11.339,'plain',.653],[0,3,14.218,15.225,'alpaca',.663],
 [0,3,13.965,13.215,'alpaca',.786],[1,3,-24.68,6.45,'bay',.645],[1,3,-21.838,7.51,'bay',.733],[0,4,5.922,16.36,'duck',.647],[0,4,6.514,15.36,'duck',.57]
]
Object.assign(extension,{lagoon:[20.697,5.097],island:[26.732,9.475],rain:[-26.811,8.577],reptiles:[29.107,-5.466],wetland:[29.17,10.905]})
routes.push(['bay',[-23.981,9.143],'rain',[-28.446,5.582],'rainCross'],['koala',[28.465,-14.81],'reptiles',[30.441,-1.822],[30.493,4.564],'wetland',[26.174,15.279],'swan'])
sites.push(...[['Rainforest','热带雨林',-28.796,10.921,'rain',1,9],['Reptile House','爬行馆',31.594,-7.097,'reptiles',4,9],['Wetlands','两栖湿地',30.744,8.121,'wetland',5,10]].map(([name,cn,x,z,node,parent,index])=>({name,cn,x,z,node,parent,index,sign:[x,z-3.08]})))
outdoor.push([1,10,-26.631,12.326,'rain'],[1,11,-31.156,10.344,'rain'],[2,9,-22.196,-11.69,'ridge'],[2,10,-16.752,-3.836,'plain'],[3,8,-22.418,-20.67,'bear'],[3,9,31.892,-4.114,'reptiles'],[4,8,29.918,-8.71,'reptiles'],[5,9,32.525,11.061,'wetland'],[5,11,32.951,7.079,'wetland'])
ponds.push([32.725,9.142,2.71,3.372])
Object.assign(extension,{qinling:[11.081,-29.469],mount:[18.584,-28.364],marsh:[26.81,-25.16]})
routes.push(['show',[16.851,-24.994],'mount',[15.734,-30.869],'qinling',[8.598,-27.479],'show'],['mount',[23.354,-28.659],'marsh',[28.715,-20.286],'koala'])
sites.push({name:'Qinling',cn:'秦岭四宝',x:11.006,z:-32.518,parent:4,index:10,node:'qinling',sign:[11,-36.15]},{name:'Crane Marsh',cn:'鹤舞湿地',x:24.326,z:-24.625,parent:1,index:13,node:'marsh',sign:[24.326,-28.683]})
outdoor.push([1,12,13.583,-33.56,'qinling'],[4,11,15.868,-33.436,'mount'],[4,0,8.982,-32.705,'qinling'],[1,14,18.751,-31.714,'mount'],[4,12,21.618,-26.228,'mount'],[4,13,19.625,-25.815,'mount'],[5,12,26.119,-22.175,'marsh'])
ponds.push([25.248,-23.312,2.863,1.726])

// The woodland is an ordinary part of the park, with entrances from both
// outer loops, the central avenue and the northern wildlife trail.
Object.assign(extension,{
 glade:[.3,-18.16],cedar:[-5.19,-16.81],peach:[4.92,-16.93],
 fern:[-5.48,-22.42],spring:[-.42,-24.8],bamboo:[4.98,-22.44],
 lookout:[-1.92,-29.24],birch:[5.23,-28.7]
})
routes.push(
 ['nwPath',[-7.04,-13.93],'cedar',[-2.96,-17.67],'glade',[2.29,-17.41],'peach',[7.29,-14.56],'nePath'],
 ['maze',[.39,-15.52],'glade',[.89,-20.02],[.71,-22.08],'spring'],
 ['cedar',[-6.46,-19.54],'fern',[-3.81,-24.01],'spring',[2.45,-24.42],'bamboo',[5.71,-19.48],'peach'],
 ['bear',[-17.23,-23.74],[-12.07,-26.51],[-7.78,-25.6],'fern'],
 ['fern',[-6.19,-26.77],'lookout',[1.71,-30.23],'birch','qinling'],
 ['spring',[-.84,-27.67],'lookout'],
 ['birch',[5.81,-25.63],'bamboo','show']
)
ponds.push([-2.64,-20.79,1.97,2.05],[2.73,-26.73,1.48,1.04])

// Expanded 2.5D outer biome loops, elevated terraces, waterfalls, bridges and coastal pier.
Object.assign(extension,{
 sunsetMesa:[-34.5,-16.5],baobab:[-36.2,-7.2],
 canopyBridge:[-33.5,4.2],fernHollow:[-33.8,14.5],southGarden:[-16.5,19.8],
 eastGarden:[15.5,20.5],coralPier:[36.5,14.2],lighthouse:[38.8,3.5],tidePool:[38.2,-9.5],
 bambooSkywalk:[16.8,-37.5],waterfall:[4.2,-36.8],alpineDeck:[-9.5,-34.5],cloudBridge:[-19.8,-29.2]
})
routes.push(
 ['bear','cloudBridge','alpineDeck','waterfall','bambooSkywalk','marsh'],
 ['lookout','alpineDeck'],['qinling','waterfall'],['birch','waterfall'],['mount','bambooSkywalk'],
 ['ridge','sunsetMesa','baobab','rainCross'],
 ['rainCross','canopyBridge','fernHollow','bay'],
 ['fernHollow','southGarden','westLoop'],['southGarden','exit','eastGarden','swan'],
 ['wetland','coralPier','lighthouse','tidePool','reptiles'],['dolphin','lighthouse']
)
waterways.push(
 [[4.2,-42.5],[4.2,-34.2],[2.73,-26.73],[.5,-22.8],[-2.64,-20.79],[-6.6,-15.5],[-6.8,-4.5]],
 [[35,-1.4],[41.5,3.5],[40.5,11.5],[36.5,16.8],[27.5,19.2],[19.1,16.056]],
 [[-34.885,14.47],[-39.5,11.2],[-38.2,3.8],[-35.5,-3.2],[-43,-8]]
)
ponds.push([4.2,-33.8,2.7,1.85],[39.2,4.2,4.2,5.6],[-36.8,3.8,3.0,3.8],[-14.2,21.5,3.6,2.2])

// 2.5D terrain elevation zones (x, z, rx, rz, height, kind) and scenic waterfalls/bridges.
export const terraces=[
 [4.2,-38.5,8.5,5.5,1.05,'rock'],
 [13.5,-32.5,10.5,7.0,.72,'bamboo'],
 [-9.5,-33.5,8.0,5.2,.68,'pine'],
 [-34.5,-14.0,8.2,7.5,.58,'savanna'],
 [-21.5,-21.5,6.8,5.2,.45,'rock'],
 [-1.2,-27.2,6.4,4.8,.42,'forest']
]
export const waterfalls=[
 {x:4.2,z:-36.2,w:2.4,topH:1.05,botH:-.08},
 {x:-35.5,z:2.4,w:1.8,topH:.48,botH:-.08}
]
export const bridges=[
 {x:-5.96,z:.688,angle:0,len:2.8,w:1.55,kind:'wood'},
 {x:-6.138,z:6.39,angle:0,len:2.8,w:1.55,kind:'wood'},
 {x:18.67,z:-4.17,angle:0,len:2.8,w:1.55,kind:'wood'},
 {x:20.65,z:6.275,angle:1.57,len:2.8,w:1.55,kind:'wood'},
 {x:-24.33,z:1.06,angle:-.18,len:2.8,w:1.55,kind:'wood'},
 {x:-14.09,z:4.18,angle:1.57,len:2.7,w:1.5,kind:'wood'},
 {x:14.24,z:.15,angle:1.57,len:2.7,w:1.5,kind:'wood'},
 {x:14.833,z:4.36,angle:1.57,len:2.7,w:1.5,kind:'wood'},
 {x:-33.6,z:4.1,angle:1.45,len:4.2,w:1.7,kind:'rope'},
 {x:37.6,z:12.6,angle:.95,len:4.4,w:1.8,kind:'pier'},
 {x:3.2,z:-32.8,angle:1.32,len:3.6,w:1.65,kind:'stone'},
 {x:16.2,z:-34.8,angle:.4,len:4.2,w:1.65,kind:'bamboo'}
]
export const scenicLandmarks=[
 {kind:'waterfallDeck',x:6.2,z:-36.2,name:'Waterfall Deck',cn:'瀑布观景台'},
 {kind:'bambooPavilion',x:16.8,z:-37.5,name:'Bamboo Skywalk',cn:'竹海栈道亭'},
 {kind:'lookoutTower',x:-9.5,z:-34.5,name:'Alpine Lookout',cn:'松林瞭望台'},
 {kind:'baobabTree',x:-36.2,z:-7.2,name:'Baobab Oasis',cn:'猴面包树绿洲'},
 {kind:'lighthouse',x:38.8,z:3.5,name:'Coral Lighthouse',cn:'珊瑚灯塔'},
 {kind:'picnicPlaza',x:-16.5,z:19.8,name:'South Picnic Lawn',cn:'南苑野餐坪'},
 {kind:'flowerArch',x:15.5,z:20.5,name:'East Flower Lawn',cn:'东苑花径'}
]
