// The build inserts the files used by this version of the web player.
const version='__OFFLINE_VERSION__'
const files=['__OFFLINE_FILES__']
const scope=new URL(self.registration.scope)
const prefix='zoo-offline:'+scope.pathname+':'
const cacheName=prefix+version
const urls=files.map(file=>new URL(file,scope).href)
const assets=new Set(urls)
const indexUrl=new URL('index.html',scope).href

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  try{
   await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
  }catch(error){
   await caches.delete(cacheName)
   throw error
  }
 })())
})

self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const oldVersions=(await caches.keys()).filter(name=>name.startsWith(prefix)&&name!==cacheName)
  await Promise.all(oldVersions.map(name=>caches.delete(name)))
  await self.clients.claim()
 })())
})

self.addEventListener('fetch',event=>{
 const {request}=event
 if(request.method!=='GET')return
 const url=new URL(request.url)
 const navigation=request.mode==='navigate'
 if(navigation){
  url.search=''
  if(url.href!==scope.href&&url.href!==indexUrl)return
 }else if(!assets.has(url.href))return
 const key=navigation?indexUrl:request
 event.respondWith((async()=>{
  const hit=await caches.match(key,{cacheName})
  return hit??fetch(request)
 })())
})
