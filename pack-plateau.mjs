import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {deflateSync} from 'node:zlib'
import {cellsFor} from './scene-index.js'
import {geographic} from './geography.js'
import {footprint} from './plateau.js'

const stations=JSON.parse(readFileSync('station-floors.json'))
const dir=process.argv[2],buildings=new Map(),keys=new Map()
for(const file of readdirSync(dir).sort()){
 if(!file.endsWith('.floor.rows'))continue
 const data=JSON.parse(readFileSync(dir+'/'+file))
 for(const [id,row] of Object.entries(data))if(!Object.hasOwn(stations,id))buildings.set(id,row)
}
if(!buildings.size)throw Error("No PLATEAU bottom faces. Re-run plateau-frontage.py in a fresh cache.")
const rows=[]
for(const row of buildings.values()){
 const {ring}=footprint(row)
 const ids=cellsFor(ring.map(([x,z])=>geographic(x,z)),true).map(k=>{
  if(!keys.has(k))keys.set(k,keys.size)
  return keys.get(k)
 })
 rows.push([ids,row])
}
console.log(rows.length,'buildings',keys.size,'H3 cells')
writeFileSync('public/plateau.bin',deflateSync(JSON.stringify({cells:[...keys.keys()],rows}),{level:9}))
