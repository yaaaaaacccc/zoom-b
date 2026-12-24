const {app, BrowserWindow, protocol, session} = require('electron')
const {createDecipheriv} = require('node:crypto')
const {readFile} = require('node:fs/promises')
const {extname, join} = require('node:path')

const scheme = 'zoo'
const host = 'local'
const startPage = scheme+'://'+host+'/index.html'
const encryptedEntry = 'zoo.js.enc'
const key = Buffer.from('__ZOO_DESKTOP_KEY__','base64')
const files = new Set(JSON.parse('__ZOO_DESKTOP_FILES__'))
const contentTypes = {
 '.html':'text/html; charset=utf-8',
 '.js':'text/javascript; charset=utf-8',
 '.png':'image/png',
 '.bin':'application/octet-stream'
}

protocol.registerSchemesAsPrivileged([{
 scheme,
 privileges:{standard:true, secure:true, supportFetchAPI:true, corsEnabled:true}
}])

function isLocal(url){
 try{
  const parsed = new URL(url)
  return parsed.protocol===scheme+':'&&parsed.host===host
 }catch{
  return false
 }
}

async function readApplicationScript(){
 const encrypted = await readFile(join(__dirname,'web',encryptedEntry))
 const decipher = createDecipheriv('aes-256-gcm',key,encrypted.subarray(0,12))
 decipher.setAAD(Buffer.from('zoo.js'))
 decipher.setAuthTag(encrypted.subarray(12,28))
 return Buffer.concat([decipher.update(encrypted.subarray(28)),decipher.final()])
}

async function embeddedResponse(request){
 if(request.method!=='GET'||!isLocal(request.url))return new Response(null,{status:404})
 const name = new URL(request.url).pathname.slice(1)
 if(!files.has(name))return new Response(null,{status:404})
 try{
  const bytes = name==='zoo.js' ? await readApplicationScript() : await readFile(join(__dirname,'web',name))
  return new Response(bytes,{
   headers:{
    'Content-Type':contentTypes[extname(name)],
    'X-Content-Type-Options':'nosniff',
    'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' data: blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"
   }
  })
 }catch(error){
  console.error('Cannot read bundled asset:',name,error.message)
  return new Response(null,{status:500})
 }
}

function openWindow(){
 const window = new BrowserWindow({
  title:'漫游动物园 · Zoo Explorer',
  width:1366,
  height:880,
  minWidth:840,
  minHeight:620,
  backgroundColor:'#d7ecba',
  autoHideMenuBar:true,
  webPreferences:{
   nodeIntegration:false,
   contextIsolation:true,
   sandbox:true
  }
 })
 window.webContents.setWindowOpenHandler(()=>({action:'deny'}))
 window.webContents.on('will-navigate',(event,url)=>{
  if(!isLocal(url))event.preventDefault()
 })
 window.loadURL(startPage).catch(error=>console.error('Cannot open Zoo Explorer:',error.message))
}

app.whenReady().then(()=>{
 protocol.handle(scheme,embeddedResponse)
 session.defaultSession.setPermissionCheckHandler((_contents,permission,origin,details)=>{
  return permission==='media'&&isLocal(origin)&&details.mediaType==='audio'
 })
 session.defaultSession.setPermissionRequestHandler((contents,permission,respond,details)=>{
  respond(permission==='media'&&isLocal(details.requestingUrl||contents.getURL())&&
   details.mediaTypes?.length===1&&details.mediaTypes[0]==='audio')
 })
 openWindow()
 app.on('activate',()=>{
  if(BrowserWindow.getAllWindows().length===0)openWindow()
 })
})

app.on('window-all-closed',()=>{
 if(process.platform!=='darwin')app.quit()
})
