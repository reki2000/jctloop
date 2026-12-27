import assert from 'node:assert/strict'
import {parkingAccess} from './parking.js'
import {junctions} from './junctions.js'
import {itineraries} from './ramp-traffic.js'
import {cityLinks} from './city-links.js'
import {readFileSync} from 'node:fs'
const east=cityLinks(JSON.parse(readFileSync('public/network.json')))
for(const {left:{stop}} of [east.bayEast,east.bayWest]){
 const trips=itineraries(junctions([stop],5350,false).ramps)
 const pa=parkingAccess(stop,trips)
 const {a,b}=trips[0]
 assert(trips[0].used)
 assert(!pa.enter(a-1,a,-2))
 assert(!pa.enter(a,a+1,-3))
 assert(pa.enter(a-1,a+3,-3))
 assert.equal(pa.point(a).x,-3)
 assert.equal(pa.point((a+b)/2).y,-1.65)
 assert.equal(pa.point(b).x,-2)
 assert(!pa.active(b))
 let v=26
 for(let m=a;m<b;m++){
  assert(pa.active(m))
  v=pa.speed(m,v,.1)
  assert(Math.abs(pa.point(m+1).x-pa.point(m).x)<.26)
 }
 assert.equal(v,8.33)
 assert.equal(pa.speed(a,0,.1),0)
}
const stop=east.bayEast.left.stop
const trips=itineraries(junctions([stop],5350,false).ramps)
const assist=parkingAccess(stop,trips)
for(const dt of [.016,.13]){
 let d=trips[0].a,v=86
 while(d<trips[0].a+120){
  v=assist.speed(d,v,dt)
  d+=v*dt
 }
 assert.equal(v,8.33)
}
