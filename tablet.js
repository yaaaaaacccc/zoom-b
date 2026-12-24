import {randomBytes} from 'node:crypto'
import {createReadStream,statSync} from 'node:fs'
import {createServer} from 'node:http'
import {networkInterfaces} from 'node:os'
import {pathToFileURL} from 'node:url'
import qr from 'qrcode-terminal'

const player=new URL('./dist/play/',import.meta.url)
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',png:'image/png',bin:'application/octet-stream',webmanifest:'application/manifest+json'}
const assets=new Set(['index.html','zoo.js','manifest.webmanifest','offline.js','voices.bin','mandarin.bin','forest.png','gardens.png','pier.png',
 'tiger.png','landscapes.png','grove.png','visitors.png',...Array.from({length:6},(_,i)=>'fauna'+i+'.png')])

export function tabletAddress(adapters){
 for(const [name,entries] of Object.entries(adapters)){
  if(!/^(en\d+|eth\d+|wlan\d+|Wi-Fi|Ethernet)$/i.test(name))continue
  const adapter=entries.find(a=>!a.internal&&a.family==='IPv4'&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address))
  if(adapter)return adapter.address
 }
}

export function createTabletSession(){
 const base='/'+randomBytes(16).toString('base64url')+'/'
 const server=createServer((req,res)=>{
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Content-Type-Options','nosniff')
  const path=req.url.split('?')[0]
  const name=path.slice(base.length)||'index.html'
  if(!['HEAD','GET'].includes(req.method)||!path.startsWith(base)||!assets.has(name)){
   res.writeHead(404).end();return
  }
  const file=new URL(name,player)
  const stat=statSync(file,{throwIfNoEntry:false})
  if(!stat?.isFile()){res.writeHead(404).end();return}
  res.writeHead(200,{'Content-Type':types[name.split('.').pop()],'Content-Length':stat.size,'Cache-Control':'private, max-age=0, must-revalidate'})
  if(req.method==='HEAD'){res.end();return}
  const stream=createReadStream(file)
  stream.on('error',()=>res.destroy())
  res.on('close',()=>stream.destroy())
  stream.pipe(res)
 })
 return {server,base}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const host=tabletAddress(networkInterfaces())
 if(!host){
  console.error('没有找到局域网地址，请将电脑和平板连到同一个家庭 Wi-Fi 后重试。')
  process.exitCode=1
 }else{
  const {server,base}=createTabletSession()
  server.on('error',err=>{
   console.error(err.code==='EADDRINUSE'?'平板入口已在运行。请查看之前的二维码窗口，或关闭该窗口后重试。':err.message)
   process.exitCode=1
  })
  server.listen(4159,host,()=>{
   const url='http://'+host+':4159'+base
   console.log('漫游动物园    请用同一 Wi-Fi 下的平板扫码')
   qr.generate(url,{small:true},code=>console.log('\x1b[97;40m'+code.trimEnd()+'\x1b[0m'))
   console.log(url)
   console.log('请保持 Mac 唤醒和窗口开启。按 Control + C 关闭入口，重启后请重新扫码。')
  })
 }
}
