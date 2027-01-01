import assert from 'node:assert/strict'
import roads from './data/network.json' with {type:'json'}
import {streetSection} from './street-width.js'
import {laneProfile} from './lanes.js'
import {streetLine} from './centerline.js'
import {blocks} from './blocks.js'
import {area} from './rooftops.js'
import {streetBuildings,hasFrontage,nearRamp} from './street-buildings.js'

for(const road of roads.filter(r=>hasFrontage(r.code))){
 const route={...road,path:streetLine(road.path)}
 const strip=streetBuildings(route),lots=blocks()
 assert.equal(streetBuildings(route),strip)
 const lanes=laneProfile(road.code,(route.path.length-1)*25)
 let clearance=Infinity,fronts=0
 for(const {ring,front,height} of strip.sites){
  assert(area(ring)>0&&height>=6&&Number.isFinite(front.y))
  for(const [x,z] of ring){
   const {distance,station}=strip.nearest(x,z)
   const half=streetSection(road.code,station,lanes.extra(station)).half
   clearance=Math.min(clearance,distance-half)
  }
  lots.add(ring,front.y,height,front)
 }
 for(const [g] of lots.build()){
  assert(Number.isFinite(g.boundingSphere.radius))
  const {panel}=g.attributes
  for(let i=0;i<panel.count;i+=4)if(panel.getZ(i)>=70){
   fronts++
   assert(panel.getX(i)>=3&&panel.getY(i)<=4)
  }
 }
 console.log(road.code,strip.sites.length,'buildings,',fronts,'street panels, minimum clearance outside sidewalk',clearance)
 assert(fronts>0&&clearance>=0)
}
const box=[[0,0],[40,0],[40,40],[0,40]]
assert(nearRamp(box,{x:20,z:20}))
assert(nearRamp(box,{x:20,z:-6}))
assert(!nearRamp(box,{x:20,z:-9}))

// South-facing test facade. The canopy must project outwards, clear both
// corners, and never appear on the opposite wall or in the distance.
function canopy(distance,height=10){
 const lots=blocks()
 lots.add(box,0,height,{x:20,z:-distance,distance})
 const points=[]
 for(const [g] of lots.build()){
  const {position:p}=g.attributes
  for(let i=0;i<p.count;i++){
   if(p.getY(i)>0&&p.getY(i)<4)points.push([p.getX(i),p.getY(i),p.getZ(i)])
  }
 }
 return points
}
const near=canopy(25),rim=near.filter(([,,z])=>z<0)
assert(near.some(([,,z])=>Math.abs(z-.58)<.001))
assert.equal(rim.length,24)
assert(rim.every(([x,y,z])=>x>.25&&x<39.75&&y>2.45&&z<0&&z>=-1.1))
assert.equal(canopy(80).length,0)
assert(!canopy(25,6).some(([,,z])=>z<0))
