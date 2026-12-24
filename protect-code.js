import JavaScriptObfuscator from 'javascript-obfuscator'

// Keep audio and image payloads out of the obfuscator. Only executable code needs protection.
export function protectCode(source, target='browser-no-eval'){
 const assets=[]
 const marked=source.replace(/"(?:data:image\/png;base64,)?[A-Za-z0-9+/=]{512,}"/g,value=>{
  assets.push(value)
  return '"__ZOO_BLOB_'+(assets.length-1)+'__"'
 })
 const obfuscated=JavaScriptObfuscator.obfuscate(marked,{
  target,
  compact:true,
  sourceMap:false,
  seed:974311,
  stringArray:true,
  stringArrayThreshold:.55,
  stringArrayEncoding:['base64'],
  reservedStrings:['^__ZOO_BLOB_\\d+__$']
 }).getObfuscatedCode()
 let restored=0
 const output=obfuscated.replace(/['"]__ZOO_BLOB_(\d+)__['"]/g,(_match,index)=>{
  restored++
  return assets[Number(index)]
 })
 if(restored!==assets.length)throw new Error('Embedded image or audio data could not be restored')
 return output
}
