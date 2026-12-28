import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pack,unpack,packed} from './pack.js'
import {packFile} from './pack-plugin.js'
const total={json:0,bin:0}
for(const name of packed){
 const text=readFileSync(`data/${name}.json`),data=JSON.parse(text)
 const back=unpack(name,pack(name,data))
 if(name==='towers'){
  // Only the order between map cells may change.
  const cells=rows=>{
   const map=new Map()
   for(const r of rows){const k=Math.floor(r[0]/100)+','+Math.floor(r[1]/100);map.set(k,[...map.get(k)||[],r])}
   return map
  }
  assert.deepEqual(cells(back),cells(data))
 }else assert.deepEqual(back,data)
 total.json+=text.length;total.bin+=packFile(name).length
}
assert(total.bin<total.json*.16,'packed data has grown')
assert.throws(()=>pack('west',[[[.05,0]],[]]),/finer scale/)
console.log(`${packed.length} data files round-trip exactly: ${total.json>>10} KB as JSON, ${total.bin>>10} KB packed`)
