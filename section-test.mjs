import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {carriageway as s,extraLine,outerLane} from './cross-section.js'
import {laneProfile,trafficX} from './lanes.js'
import {populate} from './driving.js'
import {dimensions} from './fleet.js'
import {extent,constrain} from './fork-width.js'

// From the centre outwards every element must keep its order.
const order=[0,s.lane,s.shoulder,s.limit,s.line,s.line+s.lineWidth,s.wall,s.trim,s.delineator,s.half,s.liningPanel,s.lining]
for(let i=1;i<order.length;i++)assert(order[i]>order[i-1],'cross section order '+i)
assert(s.far.wall<=s.half&&s.spacing>=2*s.half)
const widest=Math.max(...dimensions.map(d=>d[0]))
assert(s.lane>widest/2,'trucks stay off the centre line')
assert(s.lane+widest/2<s.line,'trucks stay inside the edge line')
assert(s.limit+1<s.wall,'the player stops before the parapet')
// Drivers and paint agree on lane positions wherever lanes are added.
const roads=JSON.parse(readFileSync('public/network.json'))
for(const r of roads)for(const reverse of [false,true]){
 const total=(r.path.length-1)*25,{extra}=laneProfile(r.code,total,reverse)
 for(let d=0;d<=total;d+=100)for(let i=0;i<12;i++){
  const x=trafficX({x:-s.lane},extra(d),i)
  assert(-x+widest/2<extraLine(0)+extra(d)+1e-9,r.code+' '+d)
 }
}
assert.equal(outerLane(s.laneWidth),s.line+s.laneWidth/2)
for(const car of populate(0,false,dimensions))assert.equal(Math.abs(car.x),s.lane)
const fork={at:0,side:1,own:2,section:'edo'}
assert.equal(extent(228,2,fork),s.half)
assert(constrain(fork,227,s.limit)<=s.limit)
console.log('One cross section holds for paint, walls, traffic and driving')
