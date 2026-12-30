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
