import {readFileSync} from 'node:fs'
import {deflateSync} from 'node:zlib'
import {pack,packed} from './pack.js'

export const packFile=name=>name==='relief'?readFileSync(new URL('./public/relief.bin',import.meta.url)):deflateSync(pack(name,JSON.parse(readFileSync(new URL(`data/${name}.json`,import.meta.url)))),{level:9})
// The game loads data/<name>.json as <name>.bin. Serve it packed during
// development and write the same files on build.
export const packData=()=>({
 name:'pack-data',
 configureServer(server){
  server.middlewares.use((request,response,next)=>{
   const name=request.url.match(/^\/(\w+)\.bin(\?|$)/)?.[1]
   if(!packed.includes(name))return next()
   response.setHeader('Content-Type','application/octet-stream')
   response.end(packFile(name))
  })
 },
 generateBundle(){
  for(const name of packed)this.emitFile({type:'asset',fileName:name+'.bin',source:packFile(name)})
 }
})
