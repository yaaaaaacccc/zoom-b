// GitHub Pages serves the encrypted bundle over HTTPS. The service worker can
// cache the ciphertext too, so loading the game never requires a key server.
async function openGame(){
 const packedResponse = await fetch('./zoo-code.bin')
 if(!packedResponse.ok)throw new Error('Encrypted game bundle unavailable')
 const packed = new Uint8Array(await packedResponse.arrayBuffer())
 const rawKey = Uint8Array.from(atob('__ZOO_WEB_KEY__'),character=>character.charCodeAt(0))
 const key = await crypto.subtle.importKey('raw',rawKey,'AES-GCM',false,['decrypt'])
 const sealed = new Uint8Array(packed.length-12)
 sealed.set(packed.subarray(28))
 sealed.set(packed.subarray(12,28),packed.length-28)
 const code = await crypto.subtle.decrypt({
  name:'AES-GCM',
  iv:packed.subarray(0,12),
  additionalData:new TextEncoder().encode('zoo.js')
 },key,sealed)
 const source = URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
 const script = document.createElement('script')
 script.onload = ()=>URL.revokeObjectURL(source)
 script.onerror = ()=>{
  URL.revokeObjectURL(source)
  showLoadError()
 }
 script.src = source
 document.body.append(script)
}

function showLoadError(){
 const message = document.querySelector('#loading span')
 if(message)message.textContent='动物园未能打开。请通过 HTTPS 访问，或使用保存好的单文件离线版。'
}

openGame().catch(showLoadError)
