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

// Test both directions in partial road windows. A sign and one continuous
// span per crossing, piers on sidewalks and stair feet at the same stations.
import {Object3D} from 'three'
import {streetPlan} from './street-profile.js'
import {drawFootbridge} from './footbridges.js'
import {laneProfile} from './lanes.js'
import {streetOffset,streetSection} from './street-width.js'
const total=6875
function bridgeFeet(reverse){
 const feet=[],lanes=laneProfile('SHOWA',total)
 let bridges=0
 for(let origin=0;origin<total;origin+=400){
  const L=Math.min(400,total-origin),window={roadCode:'SHOWA',origin,L,reverse,total}
  const view=streetPlan(window)
  const m=d=>reverse?total-origin-d:origin+d
  const at=(d,x,h=0)=>{
   const extra=lanes.extra(m(d)),section=streetSection('SHOWA',m(d),extra)
   const u=streetOffset(section,x+(x<0?-extra:x>14.5?extra:0))
   return new Vector3(reverse?-u:u,h,m(d))
  }
  for(const b of view.bridges){
   if(b.d<0||b.d>=L)continue
   bridges++
   let signs=0,piers=0,girders=0
   drawFootbridge({at,o:new Object3D(),piece(){},plate(){signs++},
    block(d,x,h,w,t,l){
     if(w>20&&t>.5){assert(h-t/2>=5);girders++}
     if(h-t/2>=5) return
     const p=at(d,x),section=streetSection('SHOWA',m(d),lanes.extra(m(d)))
     assert(Math.abs(p.x)+w/2<=section.half)
     assert(Math.abs(p.x)-w/2>=section.half-section.side+1.5)
     if(t>4)piers++
     if(t===.21&&h<.3)feet.push([p.x,+p.z.toFixed(3)])
    }},b)
   assert.deepEqual([signs,piers,girders],[1,2,1])
  }
 }
 assert.equal(bridges,4)
 assert.equal(feet.length,13)
 return feet.sort()
}
assert.deepEqual(bridgeFeet(false),bridgeFeet(true))
