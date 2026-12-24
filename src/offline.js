const version=document.querySelector('meta[name="zoo-offline"]')?.content
const directory=new URL('./',location.href)
const cacheName='zoo-offline:'+directory.pathname+':'+version

export const offlineAvailable=!!version&&'serviceWorker' in navigator&&'caches' in window&&window.isSecureContext

export async function offlineReady(){
 if(!offlineAvailable||!await caches.has(cacheName))return false
 const registration=await navigator.serviceWorker.getRegistration(directory.href)
 return registration?.scope===directory.href&&!!registration.active
}

function waitForInstallation(worker){
 if(!worker)return Promise.reject(new Error('No service worker available'))
 return new Promise((resolve,reject)=>{
  function check(){
   if(worker.state==='redundant'){
    worker.removeEventListener('statechange',check)
    reject(new Error('Offline installation failed'))
   }else if(worker.state==='activated'){
    worker.removeEventListener('statechange',check)
    resolve()
   }
  }
  worker.addEventListener('statechange',check)
  check()
 })
}

export async function downloadOffline(){
 const registration=await navigator.serviceWorker.register(new URL('offline.js',directory),{
  updateViaCache:'none'
 })
 const worker=registration.active??registration.installing??registration.waiting
 await waitForInstallation(worker)
 if(!await offlineReady())throw new Error('Offline files are unavailable')
}
