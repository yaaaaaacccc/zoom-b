import {packager} from '@electron/packager'
import {createCipheriv, createHash, randomBytes} from 'node:crypto'
import {copyFileSync, createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs'
import {basename, dirname, resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {protectCode} from './protect-code.js'

const root = resolve('dist')
const web = resolve(root,'play')
const release = resolve(root,'releases')
const pagesFiles = JSON.parse(readFileSync(resolve(root,'pages-files.json'),'utf8'))
const {version} = JSON.parse(readFileSync('package.json','utf8'))
const runtimeVersion = '45.8.0'
const electronZipDir = process.env.ZOO_ELECTRON_ZIPS
const targets = [
 {platform:'win32', arch:'x64', archive:'zoo-explorer-windows-x64.zip'},
 {platform:'darwin', arch:'arm64', archive:'zoo-explorer-mac-apple-silicon.zip'},
 {platform:'darwin', arch:'x64', archive:'zoo-explorer-mac-intel.zip'}
]
const selected = new Set(process.argv.slice(2))
const webOnly = selected.size===1&&selected.has('web')
const desktopOnly = selected.delete('desktop')
const requested = webOnly?[]:targets.filter(target=>selected.size===0||selected.has(target.platform+'-'+target.arch))
if(!webOnly&&selected.size&&requested.length!==selected.size)throw new Error('Unknown desktop target')

function encryptEntry(plain,key){
 const nonce = randomBytes(12)
 const cipher = createCipheriv('aes-256-gcm',key,nonce)
 cipher.setAAD(Buffer.from('zoo.js'))
 const encrypted = Buffer.concat([cipher.update(plain),cipher.final()])
 return Buffer.concat([nonce,cipher.getAuthTag(),encrypted])
}

async function sha256(file){
 const hash = createHash('sha256')
 for await (const chunk of createReadStream(file))hash.update(chunk)
 return hash.digest('hex')
}

async function validateRuntimeFiles(){
 if(!electronZipDir)return
 const checksums = readFileSync(resolve(electronZipDir,'SHASUMS256.txt'),'utf8')
 for(const {platform,arch} of requested){
  const name = 'electron-v'+runtimeVersion+'-'+platform+'-'+arch+'.zip'
  const expected = checksums.split(/\r?\n/).map(line=>line.trim().split(/\s+/))
   .find(([,file])=>file?.replace(/^\*/, '')===name)?.[0]
  if(!expected||expected!==await sha256(resolve(electronZipDir,name))){
   throw new Error('Electron checksum mismatch for '+name)
  }
 }
}

function preparePages(stage){
 const directory = resolve(stage,'pages')
 mkdirSync(directory)
 const key = randomBytes(32)
 const code = encryptEntry(readFileSync(resolve(web,'zoo.js')),key)
 const cacheVersion = createHash('sha256').update(code).digest('hex').slice(0,16)
 const loader = readFileSync('desktop/web-launcher.js','utf8')
  .replace('__ZOO_WEB_KEY__',key.toString('base64'))
 const files = [...pagesFiles,'zoo-code.bin']
 const cacheFiles = files.filter(file=>!['.nojekyll','offline.js'].includes(file))
 const worker = readFileSync('src/offline-worker.js','utf8')
  .replace("'__OFFLINE_VERSION__'",JSON.stringify(cacheVersion))
  .replace("['__OFFLINE_FILES__']",JSON.stringify(cacheFiles))

 for(const file of files){
  const destination = resolve(directory,file)
  if(file==='index.html'){
   const html = readFileSync(resolve(web,file),'utf8')
    .replace(/(<meta name="zoo-offline" content=")[^"]+/, (_match,opening)=>opening+cacheVersion)
   writeFileSync(destination,html)
  }else if(file==='zoo.js')writeFileSync(destination,protectCode(loader))
  else if(file==='zoo-code.bin')writeFileSync(destination,code)
  else if(file==='offline.js')writeFileSync(destination,protectCode(worker))
  else copyFileSync(resolve(web,file),destination)
 }
 const archive = resolve(stage,'zoo-english-pages.zip')
 execFileSync('zip',['-q','-X',archive,...files],{cwd:directory})
 return archive
}

function prepareApp(stage){
 const payload = resolve(stage,'payload')
 const resources = resolve(payload,'web')
 mkdirSync(resources,{recursive:true})
 const files = pagesFiles.filter(file=>!['.nojekyll','manifest.webmanifest','offline.js'].includes(file))
 const key = randomBytes(32)
 for(const file of files){
  const source = resolve(web,file)
  if(file==='zoo.js'){
   writeFileSync(resolve(resources,file+'.enc'),encryptEntry(readFileSync(source),key))
  }else if(file==='index.html'){
   const html = readFileSync(source,'utf8')
    .replace(/<link rel="manifest"[^>]*>\s*/,'')
    .replace(/<meta name="zoo-offline"[^>]*>\s*/,'')
   writeFileSync(resolve(resources,file),html)
  }else copyFileSync(source,resolve(resources,file))
 }
 const shell = readFileSync('desktop/main.cjs','utf8')
  .replace("'__ZOO_DESKTOP_KEY__'",JSON.stringify(key.toString('base64')))
  .replace("'__ZOO_DESKTOP_FILES__'",JSON.stringify(JSON.stringify(files)))
 writeFileSync(resolve(payload,'main.cjs'),protectCode(shell,'node'))
 writeFileSync(resolve(payload,'package.json'),JSON.stringify({
  name:'zoo-explorer',
  productName:'Zoo Explorer',
  version,
  private:true,
  main:'main.cjs'
 }))
 return payload
}

function publishFile(source,destination){
 const temporary = destination+'.'+process.pid+'.tmp'
 try{
  copyFileSync(source,temporary)
  renameSync(temporary,destination)
 }finally{
  rmSync(temporary,{force:true})
 }
}

async function makeDesktop(target,payload,stage){
 const [folder] = await packager({
  dir:payload,
  out:resolve(stage,'bundles'),
  tmpdir:resolve(stage,'temp-'+target.platform+'-'+target.arch),
  platform:target.platform,
  arch:target.arch,
  name:'Zoo Explorer',
  appBundleId:'org.zooexplorer.offline',
  electronVersion:runtimeVersion,
  electronZipDir,
  appCategoryType:'public.app-category.education',
  usageDescription:{Microphone:'用于游戏中的声音快门。声音只在设备上处理。'},
  asar:true,
  prune:false,
  quiet:true
 })
 const archive = resolve(stage,target.archive)
 if(target.platform==='darwin'){
  const application = resolve(folder,'Zoo Explorer.app')
  execFileSync('codesign',['--force','--deep','--sign','-',application],{stdio:'inherit'})
  execFileSync('codesign',['--verify','--deep','--strict',application],{stdio:'inherit'})
  execFileSync('ditto',['-c','-k','--keepParent',application,archive])
 }else{
  execFileSync('zip',['-q','-r','-X',archive,basename(folder)],{cwd:dirname(folder)})
 }
 publishFile(archive,resolve(release,target.archive))
 console.log('Packaged '+target.archive)
}

mkdirSync(release,{recursive:true})
const stage = mkdtempSync(resolve(tmpdir(),'zoo-release-'))
try{
 if(!desktopOnly){
  const pagesArchive = preparePages(stage)
  publishFile(pagesArchive,resolve(root,'zoo-english-pages.zip'))
  publishFile(pagesArchive,resolve(release,'zoo-explorer-web-pages.zip'))
  publishFile(resolve(root,'index.html'),resolve(release,'zoo-explorer-offline.html'))
  console.log('Packaged web and single-file offline editions')
 }

 await validateRuntimeFiles()
 const builds = []
 if(requested.length){
  const appDir = prepareApp(stage)
  builds.push(...await Promise.allSettled(requested.map(target=>makeDesktop(target,appDir,stage))))
 }
 for(const result of builds)if(result.status==='rejected')console.error(result.reason)
 const buildErrors = builds.filter(result=>result.status==='rejected')
 if(buildErrors.length)throw new AggregateError(buildErrors.map(error=>error.reason),'Some desktop builds failed')

 const names = ['zoo-explorer-web-pages.zip','zoo-explorer-offline.html']
 for(const {archive} of targets){
  if(existsSync(resolve(release,archive)))names.push(archive)
 }
 const checksums = await Promise.all(names.map(async name=>await sha256(resolve(release,name))+'  '+name))
 writeFileSync(resolve(release,'SHA256SUMS.txt'),checksums.join('\n')+'\n')
}finally{
 rmSync(stage,{recursive:true,force:true})
}
