import assert from 'node:assert/strict'
import {turnPath} from './street-turn.js'
import {registerHooks} from 'node:module'
import {regionalTour} from './regional-tour.js'
import rows from './data/network.json' with {type:'json'}
import {buildRoadMap} from './road-map.js'
import {laneProfile} from './lanes.js'
import {roadOrigin,renderRoad} from './road-window.js'
import * as T from 'three'
import {carriageway} from './cross-section.js'

// Isolate the street geometry from the unrelated E1 browser asset loader.
registerHooks({load(url,ctx,next){if(url.endsWith('/routes.js'))return {shortCircuit:true,format:'module',source:'export const westDistance=d=>d'};return next(url,ctx)}})
const {alignment}=await import('./alignment.js')

for(const [code,total,m,count] of [
 ['KEI1',10975,1000,4],['KEI1',10975,7100,2],['KEI2',9775,4900,3],
 ['KOS',10625,5700,4],['NAKA',8650,3200,3],['SHOWA',6875,5200,3],['TAMA',7625,4150,3]
]){
 for(const rev of [false,true]){
  const width=laneProfile(code,total,rev).extra(rev?total-m:m)
  assert.equal(width,(count-2)*carriageway.laneWidth)
 }
}

const net=buildRoadMap(rows)
function approach(leg,m){
 const origin=roadOrigin(m,null,leg),total=(leg.points.length-1)*25
 const path=renderRoad(leg.deck.slice(0,leg.end/25+1),null,leg.turnOut?null:leg.wrap,origin/25,origin/25+193)
 const plan=alignment(new T.Group(),path,[],origin,true,25,leg.code,total,leg.rev,[],laneProfile(leg.code,total,leg.rev),null,null,null,null,null,leg)
 const drive=turnPath(plan,leg)
 return {
  car:i=>drive(m+i-origin,-carriageway.lane,0,false,true),
  median:i=>plan.at(m+i-origin,carriageway.spacing/2,0,false,true)
 }
}
for(const mixed of [false,true]){
 const {legs}=regionalTour(net,mixed)
 let checked=0
 for(const [j,leg] of legs.entries()){
  if(!leg.turnIn)continue
  const prev=legs.at(j-1)
  const a=approach(prev,prev.end),b=approach(leg,leg.start)
  assert.ok(a.car(0).distanceTo(b.car(0))<.05,leg.code)
  if(leg.code==='RB'){
   const axis=[]
   for(let i=0;i<=180;i+=.5){
    assert.ok(a.median(-i).distanceTo(b.median(i))<.05)
    axis.push(a.median(-i))
   }
   const position=i=>(i<0?a:b).car(i)
   for(let i=-165;i<=165;i+=.5){
    const car=position(i),forward=car.clone().sub(position(i-2)).normalize()
    const right=new T.Vector3(-forward.z,0,forward.x)
    for(const x of [-1,1])for(const z of [-2.35,2.35]){
     const corner=car.clone().addScaledVector(forward,z).addScaledVector(right,x)
     assert.ok(axis.some(p=>p.distanceTo(corner)<carriageway.spacing/2+carriageway.half),String(i))
    }
   }
   checked++
  }
 }
 assert.ok(checked)
}

// Both driving directions share a median and the same outside sidewalk edge.
// Exercise every sampled lane taper, not just the constant-width stretches.
const {urban}=await import('./street-profile.js')
const {walkEdge,streetSection}=await import('./street-width.js')
for(const {code,path} of net.filter(r=>urban(r.code)&&r.code!=='RB')){
 const total=(path.length-1)*25
 const make=rev=>alignment(new T.Group(),rev?path.slice().reverse():path,[],0,true,25,code,total,rev,[],laneProfile(code,total,rev))
 const f=make(false),b=make(true)
 for(let m=0;m<=total;m+=25){
  const middle=f.at(m,carriageway.spacing/2)
  const left=f.at(m,-walkEdge),right=f.at(m,walkEdge,0,true)
  const half=streetSection(code,m,f.widen(m)).half
  assert(Math.abs(left.distanceTo(middle)-half)<.001,code)
  assert(Math.abs(right.distanceTo(middle)-half)<.001,code)
  assert(left.distanceTo(b.at(total-m,walkEdge,0,true))<.02,code+' '+m)
  assert(right.distanceTo(b.at(total-m,-walkEdge))<.02,code+' '+m)
  assert(middle.distanceTo(b.at(total-m,carriageway.spacing/2))<.001,code)
 }
}
