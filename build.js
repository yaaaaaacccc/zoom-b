import {build} from 'esbuild'
import {readFileSync as read, mkdirSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {basename} from 'node:path'
import {protectCode} from './protect-code.js'
const load=p=>read(p,'utf8')
const options={entryPoints:['src/app.js'],bundle:true,minify:true,format:'iife',target:'es2020'}
const fonts=['fredoka','nunito'].map((font,i)=>{
  const w=i?900:600
  const data=read('node_modules/@fontsource/'+font+'/files/'+font+'-latin-'+w+'-normal.woff2').toString('base64')
  return '@font-face{font-family:'+font+';src:url(data:font/woff2;base64,'+data+') format("woff2");font-weight:100 1000;font-display:swap}'
}).join('')
const licenses=['@fontsource/fredoka','@fontsource/nunito'].map(name=>load('node_modules/'+name+'/LICENSE')).join('\n')
const template=load('src/index.html').replace('/*styles*/',()=>fonts+load('src/style.css')+load('src/voyage.css')+load('src/modern.css'))+'\n<!--\n'+licenses+'\n-->'
mkdirSync('dist/play',{recursive:true})

// The standalone copy keeps all sound and art inline so it can be opened via file://.
const script=(await build({...options,loader:{'.png':'dataurl'},write:false})).outputFiles[0].text
const html=template.replace('/*bundle*/',()=>protectCode(script).replaceAll('</script','<\\/script'))
writeFileSync('dist/index.html',html)
console.log('Built single-file zoo ('+Math.round(html.length/1024)+' KB)')

// The web player keeps both language packs separate from the JavaScript bundle.
const audioPack={name:'audio-pack',setup(builder){
 builder.onLoad({filter:/[/\\]voice\.json$/},({path})=>{
  const index={},chunks=[[],[]]
  const offsets=[0,0]
  for(const [line,clip] of Object.entries(JSON.parse(load(path)))){
   const bytes=Buffer.from(clip,'base64')
   const lang=/[\u3400-\u9fff]/.test(line)?1:0
   index[line]=[offsets[lang],offsets[lang]+bytes.length,lang]
   offsets[lang]+=bytes.length
   chunks[lang].push(bytes)
  }
  writeFileSync('dist/play/voices.bin',Buffer.concat(chunks[0]))
  writeFileSync('dist/play/mandarin.bin',Buffer.concat(chunks[1]))
  return {contents:JSON.stringify(index),loader:'json'}
 })
}}
const web = await build({
 ...options,
 loader:{'.png':'file'},
 plugins:[audioPack],
 entryNames:'zoo',
 assetNames:'[name]',
 outdir:'dist/play',
 metafile:true
})
writeFileSync('dist/play/zoo.js',protectCode(load('dist/play/zoo.js')))
const manifest = JSON.stringify({
 name:'漫游动物园',
 short_name:'漫游动物园',
 lang:'zh-CN',
 start_url:'./',
 scope:'./',
 display:'standalone',
 background_color:'#d7ecba',
 theme_color:'#08795f'
}, null, 2)
const webTemplate = template
 .replace('</head>', '<link rel="manifest" href="./manifest.webmanifest">\n<meta name="zoo-offline" content="__OFFLINE_VERSION__">\n</head>')
 .replace('<script>/*bundle*/</script>', '<script src="./zoo.js"></script>')
const files = ['index.html','manifest.webmanifest','voices.bin','mandarin.bin',...Object.keys(web.metafile.outputs).map(file => basename(file))].sort()
const worker = load('src/offline-worker.js')
const hash = createHash('sha256').update(webTemplate).update(manifest).update(worker)
for (const file of files.filter(file => file !== 'index.html' && file !== 'manifest.webmanifest')) {
 hash.update(file).update(read('dist/play/'+file))
}
const version = hash.digest('hex').slice(0,16)
writeFileSync('dist/play/index.html', webTemplate.replace('__OFFLINE_VERSION__',version))
writeFileSync('dist/play/manifest.webmanifest', manifest)
writeFileSync('dist/play/offline.js', protectCode(worker.replace("'__OFFLINE_VERSION__'",JSON.stringify(version)).replace("['__OFFLINE_FILES__']",JSON.stringify(files))))
writeFileSync('dist/play/.nojekyll','')
writeFileSync('dist/pages-files.json', JSON.stringify([...files,'offline.js','.nojekyll']))
console.log('Built web player at /play/ with offline downloads')
