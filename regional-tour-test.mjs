import assert from 'node:assert/strict'
import roads from './data/network.json' with {type:'json'}
import {buildRoadMap} from './road-map.js'
import {regionalTour} from './regional-tour.js'
import {roadGroups} from './courses.js'
import {tourProfile,tourStops} from './ring-tour.js'
import {profile} from './limits.js'
const network=buildRoadMap(roads)
for(const mixed of [false,true]){
 const t=regionalTour(network,mixed),{paint,length}=t
 const codes=new Set(paint.tracks.map(r=>r.code))
 for(const [code] of roadGroups[0].roads)assert(codes.has(code))
 assert.equal(codes.size,mixed?57:23)
 if(mixed)for(const code of ['C1','C2','K1','K2','K3','K5','K6','K7','B','E83','R16','C4'])assert(codes.has(code))
 assert.equal(paint.percent(0),0)
 assert.equal(paint.percent(length-1),99)
 assert.equal(paint.percent(length),100)
 const times=[]
 for(const track of paint.tracks){
  const active=track.when.filter(Number.isFinite)
  assert(active.length)
  if(!mixed)assert.equal(active.length,track.points.length-1)
  times.push(...active)
 }
 times.sort((a,b)=>a-b)
 assert.equal(times.length,length/25)
 assert(times.every((m,i)=>m===25*(i+1)))
 assert.deepEqual(t.path[0],t.path.at(-1))
 t.ahead=tourStops(t,()=>[])
 const plan=tourProfile(t,profile,false)
 for(const [i,l] of t.legs.entries()){
  assert.equal(t.current,l)
  assert.equal(t.distance(l.start),l.base)
  assert(l.start>=0&&l.start<l.end&&l.end<l.points.length*25)
  assert(t.ahead.some(e=>e[0]>t.distance(l.end)))
  assert.equal(t.sections[i].length,(l.end-l.start)/25+1)
  if(l.limit)assert(plan.speed[Math.ceil(l.base/plan.step)]<=l.limit+.001)
  t.advance()
 }
 assert.equal(t.index,0)
 assert(plan.speed.every(s=>s>0&&Number.isFinite(s)))
 console.log(t.labels[0],length,'m',codes.size,'roads',t.legs.length,'sections')
}
