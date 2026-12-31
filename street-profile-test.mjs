import assert from 'node:assert/strict'
import {streetLevel,streetPlan,streetNodes,urban} from './street-profile.js'
import {bridgeElevation} from './waterfront.js'
import {surface} from './tunnel-depth.js'
import {decks} from './carriageways.js'
import {buildRoadMap} from './road-map.js'
import {regionalTour} from './regional-tour.js'
import roads from './data/network.json' with {type:'json'}

assert(streetLevel>surface&&streetLevel-surface<3)
for(const road of roads.filter(r=>urban(r.code))){
 const total=(road.path.length-1)*25
 const view=reverse=>streetPlan({roadCode:road.code,total,reverse,L:total,origin:0})
 const a=view(false),b=view(true)
 for(let m=0;m<=total;m+=25){
  assert.equal(a.ground(m),b.ground(total-m))
  const height=bridgeElevation(road.code,m,20*.28)
  if(a.ground(m))assert(Math.abs(height-streetLevel)<1e-6)
  else assert(height>streetLevel)
 }
 for(const {d} of a.crossings){
  assert(a.atCrossing(d)&&a.ground(d))
  assert(b.atCrossing(total-d))
 }
}
assert.equal(streetNodes('SHIBA').length,6)
for(const rev of [true,false]){
 const layout=decks('RB',3825,rev,[])
 assert.equal(layout(0).x,11.25)
 assert.equal(layout(1850).x,20.25)
}
const tour=regionalTour(buildRoadMap(roads))
for(const [i,leg] of tour.legs.entries()){
 const prev=tour.legs.at(i-1)
 if(prev.code===leg.code)continue
 const arms=leg.junctions.find(([m])=>m===leg.start)[1]
 assert.deepEqual(arms,prev.junctions.find(([m])=>m===prev.end)[1])
}
console.log('Ground streets, bridge approaches and shared junctions passed')

const {Vector3}=await import('three')
const {closedArms}=await import('./street-profile.js')
const straight=d=>new Vector3(0,0,d)
const headings=[0,90,180,-90]
const sides=closedArms(straight,0,headings)
assert.equal(sides.length,2)
assert(sides.every(v=>Math.abs(v.x)>.99))
const fork={path:[[0,0],[25,0],[50,0]]}
const open=closedArms(straight,0,headings,fork,0)
assert.equal(open.length,1)
assert(open[0].x<-.99)
const turn=d=>d<0?straight(d):new Vector3(d,0,0)
const blocked=closedArms(turn,0,headings)
assert.equal(blocked.length,2)
assert(blocked.every(v=>v.x<-.99||v.z>.99))

// Labels are shared by the physical approaches and the passing log.
const {passedCrossing}=await import('./named-crossings.js')
let count=0
for(const {code:roadCode,path} of roads.filter(r=>urban(r.code))){
 const total=(path.length-1)*25
 const signals=reverse=>streetPlan({roadCode,total,reverse,L:total,origin:0}).crossings.filter(c=>c.name)
 const reverse=signals(true)
 const forward=signals(false)
 assert.equal(reverse.length,forward.length)
 for(const {d,name} of forward){
  assert(name.ja&&Number.isInteger(name.id))
  assert.deepEqual(passedCrossing(forward,d-1,d),name)
  assert.equal(passedCrossing(forward,d,d+1),undefined)
  assert.deepEqual(passedCrossing(reverse,total-d-1,total-d),name)
  count++
 }
}
const windowed=streetPlan({roadCode:'HAKU',origin:500,reverse:false,L:500,total:6000})
assert.equal(passedCrossing(windowed.crossings,74,76).ja,'水道橋')
assert(count>200)
console.log(count,'named signal locations passed in both directions')

// KAN8 passes under Shimendo. The next signal uses the main-road junction.
const kan8Total=(roads.find(r=>r.code==='KAN8').path.length-1)*25
for(const reverse of [false,true]){
 const station=m=>reverse?kan8Total-m:m
 const origin=Math.min(station(4700),station(5500))
 for(const leg of [undefined,{start:origin,end:origin+800,junctions:[]}]){
  const {crossings}=streetPlan({roadCode:'KAN8',total:kan8Total,reverse,origin,L:800},leg)
  assert(!crossings.some(c=>Math.abs(origin+c.d-station(4819))<55))
  const nearby=crossings.filter(c=>Math.abs(origin+c.d-station(5377))<55)
  assert.equal(nearby.length,1)
  assert.equal(nearby[0].name.id,286841411)
  assert.equal(nearby[0].name.ja,'東電荻窪支社前')
 }
}

// The evidence ledger covers reviewed approaches, including coincident signals
// on another road. Exercise a full leg and clipped windows in both directions.
const {default:reviews}=await import('./signal-review.json',{with:{type:'json'}})
const {default:source}=await import('./osm-crossings.json',{with:{type:'json'}})
for(const {code,m,id,exclude,prefer,name} of reviews){
 const total=(roads.find(r=>r.code===code).path.length-1)*25
 const selected=source[code].filter(r=>r[3]===(prefer??id))
 if(exclude){
  assert(exclude.includes(id))
  assert(!source[code].some(r=>exclude.includes(r[3])))
 }else{
  assert.equal(selected.length,1,name)
  assert.equal(selected[0][1],name)
  if(prefer)assert(!source[code].some(r=>r[3]===id))
 }
 for(const reverse of [false,true]){
  const d=reverse?total-m:m
  const start=Math.max(0,d-120),end=Math.min(total,d+120)
  for(const leg of [undefined,{start,end,junctions:[]}]){
   const origin=leg?.start??0
   const {crossings}=streetPlan({roadCode:code,total,reverse,origin,L:(leg?.end??total)-origin},leg)
   if(exclude){
    assert(!crossings.some(c=>Math.abs(origin+c.d-d)<55),code+' '+name)
   }else{
    const hits=crossings.filter(c=>c.name?.id===(prefer??id))
    assert.equal(hits.length,1,code+' '+name)
    assert.equal(passedCrossing(crossings,hits[0].d-1,hits[0].d)?.ja,name)
   }
  }
 }
}
console.log(reviews.length,'reviewed OSM approaches checked')

// Real tour transfers can retain an unnamed connection. Turnarounds suppress
// crossings within 42 metres; neither case should revive a side-road label.
for(const mixed of [false,true]){
 const visits=new Set()
 for(const leg of regionalTour(buildRoadMap(roads),mixed).legs){
  const {code,rev,start,end}=leg
  const total=(leg.points.length-1)*25
  const {crossings}=streetPlan({roadCode:code,total,reverse:rev,L:end-start,origin:start},leg)
  for(const r of reviews){
   if(r.code!==code)continue
   const d=rev?total-r.m:r.m
   if(d<start||d>end)continue
   visits.add(code+':'+r.id+':'+rev)
   const hits=crossings.filter(c=>Math.abs(start+c.d-d)<55&&c.name)
   if(r.exclude||(leg.turnIn&&d-start<42)||(leg.turnOut&&end-d<42)){
    assert.equal(hits.length,0,r.name)
   }else{
    assert.deepEqual(hits.map(c=>c.name.id),[r.prefer??r.id],r.name)
    assert.equal(passedCrossing(crossings,hits[0].d-1,hits[0].d)?.ja,r.name)
   }
  }
 }
 assert.equal(visits.size,reviews.length*2)
}
