import assert from 'node:assert/strict'
import roads from './data/network.json' with {type:'json'}
import {smoothRoad} from './centerline.js'
import {blocks} from './blocks.js'
import {area} from './rooftops.js'
import {streetBuildings,hasFrontage,nearRamp} from './street-buildings.js'

for(const road of roads.filter(r=>hasFrontage(r.code))){
 const route={...road,path:smoothRoad(road.path)}
 const strip=streetBuildings(route),lots=blocks()
 assert.equal(streetBuildings(route),strip)
 let clearance=Infinity,fronts=0
 for(const {ring,front,height} of strip.sites){
  assert(area(ring)>0&&height>=6&&Number.isFinite(front.y))
  for(const [x,z] of ring)clearance=Math.min(clearance,strip.nearest(x,z).distance)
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
 console.log(road.code,strip.sites.length,'buildings,',fronts,'street panels, minimum corner distance',clearance)
 assert(fronts>0&&clearance>17)
}
const box=[[0,0],[40,0],[40,40],[0,40]]
assert(nearRamp(box,{x:20,z:20}))
assert(nearRamp(box,{x:20,z:-6}))
assert(!nearRamp(box,{x:20,z:-9}))
