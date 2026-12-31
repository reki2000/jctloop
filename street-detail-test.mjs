import assert from 'node:assert/strict'
import {Vector3,Group} from 'three'
import {throughLanes,verge,streetDetail} from './street-detail.js'
import {frontageHit} from './forecourt.js'
import {carriageway} from './cross-section.js'

const street={ground:()=>true,turn:()=>Infinity,crossings:[{d:160}],
 atCrossing:(d,r)=>Math.abs(d-160)<r}
const plan={origin:0,L:320,total:320,open:()=>false,street,widen:()=>3.5}
for(const dir of [-1,1]){
 const d=160-dir*34
 assert.deepEqual(throughLanes(plan,d,dir),[-2,2,-5.5])
 assert.deepEqual(throughLanes({...plan,widen:x=>x===160?0:3.5},d,dir),[-2,2])
 assert.deepEqual(throughLanes({...plan,street:{...street,junctions:[160]}},d,dir),[])
}
const slots=reverse=>Array.from(verge({...plan,reverse}),v=>[reverse?320-v.d:v.d,reverse?-v.side:v.side,v.tree,v.rail]).sort()
assert.deepEqual(slots(true),slots(false))
const track=new Group()
let count=0
streetDetail({...plan,track,at:(d,x,h)=>new Vector3(x,h,d),
 block(d,x,y,w){
  const offset=x<0?-x:x-carriageway.spacing
  assert.ok(offset-w/2>5&&offset+w/2<7.3)
  assert.ok(Math.abs(d-160)>17)
  count++
 }})
assert.ok(count>0)
assert.ok(track.children[0].geometry.attributes.position.array.every(Number.isFinite))
const ring=x=>[[x,-1],[x+1,-1],[x+1,1],[x,1]]
const grid=new Map([['0,0',[ring(12),ring(5)]]])
assert.equal(frontageHit(grid,new Vector3(),new Vector3(1,0,0)).t,5)
assert.equal(frontageHit(grid,new Vector3(),new Vector3(-1,0,0)),null)
