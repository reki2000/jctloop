import assert from 'node:assert/strict'
import {parkingAccess,isUrayasu,urayasuStart} from './parking.js'
import {junctions} from './junctions.js'
import {itineraries} from './ramp-traffic.js'
import {fittedJunctions} from './junction-build.js'
import {readFileSync} from 'node:fs'
const east=fittedJunctions(JSON.parse(readFileSync('data/network.json')))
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

import {rotaryEvents,rotaryParking} from './hakozaki.js'
import {arrivals,itinerary} from './navigation.js'
const rotaryStop=rotaryEvents().find(e=>e[1]==='箱崎PA')
assert(!rotaryParking(rotaryStop,false).enter(402,403,-2))
for(const dt of [.016,.05,.13])for(const auto of [true,false]){
 const pa=rotaryParking(rotaryStop,auto),entry=auto?-2:-3.14
 assert(pa.enter(402.9,403,entry))
 assert.equal(pa.point(403).x,entry)
 const plan={speed:Array(33).fill(30/3.6),step:25,brake:8,parking:pa}
 const [eta]=arrivals([[475]],plan,403,8,0,0,1,false)
 let d=403,v=8,held=0,t=0
 while(pa.active(d)&&t<40){
  v=pa.speed(d,Math.min(30/3.6,v+9*dt),dt)
  d+=v*dt;t+=dt
  if(!v){
   held+=dt
   assert.equal(d,rotaryStop[0])
   assert.equal(pa.point(d).x,-13)
   if(held===dt)arrivals([[475]],plan,d,v,t,0,1,false)
  }
 }
 assert(Math.abs(held-3)<dt+.001)
 assert(Math.abs(t-eta)<.5)
 assert.equal(pa.point(d).x,-2)
 assert(!pa.active(d))
}
console.log('Hakozaki parking, stop, ETA and re-entry passed')

import {parkingLessons,restStops} from './rest.js'

import {facilities} from './facilities.js'
import {rampType} from './interchanges.js'
import {tunnels} from './structures.js'
const roads=JSON.parse(readFileSync('data/network.json'))
const lessons=parkingLessons(roads)
assert.equal(lessons.length,8)
for(const {rid,code,station,reverse,name,start} of lessons){
 const road=roads[rid],total=(road.path.length-1)*25
 const access=road.ev.flatMap(([m,j,e,,,,,,,,directions])=>{
  if(!directions)return []
  const kind=rampType(road,j,m,reverse,directions)
  return kind?[[reverse?total-m:m,j,e,code,,,,,,kind]]:[]
 })
 const gates=facilities(code,total,reverse).filter(a=>a[3]==='toll')
 const markers=itinerary([...access,...gates],restStops(6,code),total,reverse,false)
 const stop=markers.find(e=>e[1]===name&&e[0]===station)
 const {ramps}=junctions(markers,total,false)
 const trips=itineraries(ramps,tunnels(code,total,reverse))
 const pa=parkingAccess(stop,trips)
 assert(pa&&start<station-48,name)
 assert(pa.enter(station-49,station-47,-3.1))
 assert(pa.active(station+145)&&!pa.active(station+338))
 for(const [g] of gates)assert(g<station-48||g>station+338,name)
 if(['八潮PA','用賀PA'].includes(name)){
  const [g]=gates[0]
  assert(start<g&&g<station)
  assert(trips.some(t=>t.a===null&&t.b>start&&t.b<g))
 }
 if(name==='永福PA')assert(gates[0][0]>station+338)
}

const bay=roads.find(r=>r.code==='B'),length=(bay.path.length-1)*25
for(const reverse of [false,true]){
 const [m,j,e,,,,,,,,directions]=bay.ev.find(row=>row[1]==='浦安')
 const station=reverse?length-m:m
 const stop=[station,j+' 出入口',e+' Entry/Exit','B',,,,,,rampType(bay,j,m,reverse,directions)]
 assert(isUrayasu(stop))
 assert.equal(urayasuStart(bay,reverse),station-750)
 const {ramps}=junctions([stop],length,false)
 const trips=itineraries(ramps,tunnels('B',length,reverse))
 const access=parkingAccess(stop,trips)
 assert(access)
 const [{a,b,gates}]=trips
 assert.equal(gates.length,1)
 assert(!access.enter(a-1,a+1,-2))
 assert(access.enter(a-1,a+1,-3))
 assert(access.active(gates[0]))
 assert.equal(access.point(b).x,-2)
 assert(!access.active(b))
}
console.log('Urayasu exit, toll and return passed in both directions')
