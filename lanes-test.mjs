import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {laneProfile,trafficX,mergeAssist} from './lanes.js'
import {carriageway} from './cross-section.js'
const {laneWidth}=carriageway
import {populate,advance} from './driving.js'
import {dimensions} from './fleet.js'
const network=JSON.parse(readFileSync('public/network.json'))
const cases={
 C1:[[2200,2],[10200,3],[11600,2],[13400,3]],
 C2:[[12500,4],[13500,2],[25600,4],[48200,3],[53000,4]],
 B:[[18000,3],[47500,4],[56900,3]],
 '5':[[8200,4],[9250,2]]
}
for(const [code,checks] of Object.entries(cases)){
 const length=(network.find(r=>r.code===code).path.length-1)*25
 const f=laneProfile(code,length),r=laneProfile(code,length,true)
 for(const [d,n] of checks)assert.equal(2+f.extra(d)/laneWidth,n)
 for(let m=0;m<=length;m++){
  assert(Math.abs(f.extra(m)-r.extra(length-m))<1e-7)
  assert(Math.abs(f.extra(m)-f.extra(m-1))<.06)
 }
 for(const {extra,warnings} of [f,r])for(const end of warnings){
  let x=-2-extra(end-400)
  const cars=populate(end-900,true,dimensions)
  for(let i=0;i<360;i++){
   const d=end-400+i*2
   x=mergeAssist(x,extra(d),extra(d+2))
   assert(x>=-2-extra(d+2)-1e-6)
   advance(cars,d,.1)
   for(const [k,a] of cars.entries()){
    const ax=trafficX(a,extra(a.d),k)
    assert(ax>=-2-extra(a.d)-1e-6)
    for(let j=0;j<k;j++){
     const b=cars[j],bx=trafficX(b,extra(b.d),j)
     assert(Math.abs(ax-bx)>(a.width+b.width)/2||Math.abs(a.d-b.d)>(a.length+b.length)/2)
    }
   }
  }
 }
}
console.log('Lane geometry, reverse direction, taper and traffic clearance checks passed')
