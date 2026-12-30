import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {build} from 'vite'
import assert from 'node:assert/strict'

const read=name=>readFileSync('dist/'+name)
const data=(name,type)=>'data:'+type+';base64,'+read(name).toString('base64')
let html=read('index.html').toString()
const entry=html.match(/<script type="module"[^>]+src="([^"]+)"/)[1]
const style=html.match(/<link rel="stylesheet"[^>]+href="([^"]+)"/)[1]
// Bundle the production modules together because file: URLs cannot import siblings.
const {output}=await build({configFile:false,logLevel:'error',build:{
 write:false,copyPublicDir:false,target:'esnext',rollupOptions:{
 input:'dist/'+entry,output:{format:'es',inlineDynamicImports:true}
 }}})
assert.equal(output.length,1)
const files={}
for(const name of readdirSync('dist')){
 if(name.endsWith('.bin'))files[name]=data(name,'application/octet-stream')
 if(name.endsWith('.mp3'))files[name]=data(name,'audio/mpeg')
}
files['walls.webp']=data('walls.webp','image/webp')
const credits=['NOTICE.txt','LICENSE','THREE-LICENSE.txt','H3-LICENSE.txt','Barlow-OFL.txt'].map(name=>read(name).toString()).join('\n\n')
const code='globalThis.jctFiles='+JSON.stringify(files)+';globalThis.jctCredits='+JSON.stringify(credits)+';\n'+output[0].code
const css=read(style).toString().replaceAll('../barlow.woff2',data('barlow.woff2','font/woff2'))
html=html.replace(/<link rel="modulepreload"[^>]*>/g,'')
 .replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>')
 .replace(/<script type="module"[^>]*><\/script>/,()=>'<script type="module">'+code.replace(/<\/script/gi,'<\\/script')+'</script>')
assert(html.includes('globalThis.jctFiles=')&&!html.includes('./assets/'))
writeFileSync('dist/JCT-LOOP.html',html)
console.log('Offline HTML',Math.ceil(Buffer.byteLength(html)/1e6),'MB')
