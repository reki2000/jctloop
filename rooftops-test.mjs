import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {rooftop,deck,inset,area,finish} from './rooftops.js'
import {cityBlocks} from './blocks.js'
const all=JSON.parse(readFileSync(new URL('data/city.json',import.meta.url)))
const rows=all.filter(r=>r[0]>11)
let boards=0,shafts=0,bare=0
for(const [height,...flat] of rows){
 const ring=Array.from({length:flat.length/2},(_,i)=>[flat[2*i],flat[2*i+1]])
 assert(area(ring)>0,'outlines run counter-clockwise')
 const inner=inset(ring,.32)
 if(inner)assert(area(inner)>0&&area(inner)<area(ring))
 const seed=Math.abs(Math.sin(ring[0][0]*6.81+ring[0][1]*.76)),parts=rooftop(ring,height,seed),site=deck(ring)
 assert.deepEqual(parts,rooftop(ring,height,seed),'the same roof every time')
 if(!parts.length)bare++
 // Centre and size along the building of every part.
 const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
 for(const [outline,from,tall,what] of parts){
  assert(area(outline)>0&&from>=0&&tall>0&&from+tall<9)
  // Nothing but masts rises more than about a storey and a half.
  if(area(outline)>.1)assert(from+tall<5,'roofs stay low')
  for(const [x,z] of outline)assert(x>Math.min(...xs)-.5&&x<Math.max(...xs)+.5&&z>Math.min(...zs)-.5&&z<Math.max(...zs)+.5,'parts stay on the roof')
  if(what===finish.hoarding)boards++
  if(what===finish.wall&&height<=60&&area(outline)>.1){
   shafts++
   assert(area(outline)<=Math.max(7.6,site.w*site.l/8*1.35),'lift towers keep to an eighth, or the size of one lift')
  }
 }
}
assert(boards>rows.length*.03&&boards<rows.length*.2)
const t=performance.now()
let corners=0,meshes=0
for(const [g] of cityBlocks(all).build()){
 meshes++;corners+=g.attributes.position.count
 assert(g.attributes.position.array.every(Number.isFinite))
}
assert(corners<700000)
console.log(`Rooftops: ${all.length} buildings, ${shafts} lift towers, ${boards} hoardings, ${bare} bare; ${corners} corners in ${meshes} meshes, ${Math.round(performance.now()-t)} ms`)
