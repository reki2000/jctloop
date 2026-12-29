import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildRoadMap} from './road-map.js'
import {approaches} from './takebashi.js'
import {eastJunctions} from './east-junctions.js'
import {horikiriTour,ringTour} from './ring-tour.js'
import {westernEvents} from './west.js'
import {itinerary} from './navigation.js'
import {roadGroups,junctions,sights,approachStart,directionName} from './courses.js'

const roads=buildRoadMap(JSON.parse(readFileSync('data/network.json')))
const find=code=>roads.find(r=>r.code===code)
const listed=roadGroups.flatMap(g=>g.roads.map(r=>r[0]))
for(const code of ['C3','C4','C4E']){
 assert(listed.includes(code))
 assert.equal(directionName(code,false)[0],'外回り')
 assert.equal(directionName(code,true)[0],'内回り')
}
assert.equal(new Set(listed).size,listed.length,'a road is listed twice')
for(const code of [...listed,...Object.keys(sights)])assert(find(code),code)
for(const [code,rows] of Object.entries(sights))for(const [,,m] of rows)assert(m<(find(code).path.length-1)*25)
assert.equal(new Set(junctions.map(j=>j[0])).size,junctions.length,'a junction is listed twice')
for(const [name,,list] of junctions)for(const a of list){
 const road=find(a[0]),length=(road.path.length-1)*25,start=approachStart(road,name,a)
 assert(start>=0&&start<length-500,name+' '+a[0])
 // The branch must still lie ahead of the start, within a short drive.
 const at=road.ev.find(e=>e[1].replace('/IC','')===name+'JCT')?.[0]
 if(at===undefined)continue
 const ahead=(a[1]?length-at:at)-start,ring=['C1','C2'].includes(a[0])
 assert((ring?(ahead+length)%length:ahead)<2700,name+' '+a[0]+' '+ahead)
}
// Every tour runs both ways round and closes.
const east=eastJunctions(roads),take=approaches(roads)
for(const [a,b] of [[ringTour(roads,east,take),ringTour(roads,east,take,['H+E','E-H'])],
 [horikiriTour(roads,east,take,true),horikiriTour(roads,east,take,false)],
 [horikiriTour(roads,east,take,true,true),horikiriTour(roads,east,take,false,true)]]){
 for(const tour of [a,b])assert.deepEqual(tour.path[0],tour.path.at(-1))
 assert.notDeepEqual(a.legs.map(l=>l.code+l.rev),b.legs.map(l=>l.code+l.rev))
}
// The run back to Tokyo meets the same places in the opposite order.
const [west]=JSON.parse(readFileSync('data/west.json')),total=(west.length-1)*75
const out=westernEvents(),back=westernEvents(total)
assert.equal(out.length,back.length)
for(const e of out)assert(back.some(b=>Math.abs(b[0]+e[0]-total)<1e-6&&b[1].split(' ')[0]===e[1].split(' ')[0]),e[1])
for(const [m,name] of back)assert(m>0&&m<total,name)
assert.equal(out.find(e=>e[1].startsWith('大野城'))[9],'exit')
assert.equal(back.find(e=>e[1].startsWith('大野城'))[9],'entry')
assert.equal(itinerary(back,[],total,true,true).at(-1)[1],'東京IC')
console.log('Course menu checks passed')
assert(listed.includes('C3'))
assert.equal(directionName('C3',false)[0],'外回り')
assert.equal(directionName('C3',true)[0],'内回り')
for(const [name,,list] of junctions.filter(j=>['高谷','京葉'].includes(j[0]))){
 for(const a of list){
  const start=approachStart(find(a[0]),name,a)
  const fork=Object.values(east).find(f=>roads[f?.rid]?.code===a[0]&&f.rev===a[1]&&f.name===name+'JCT'&&!f.only)
  assert(fork&&fork.at>start&&fork.at-start<2700,name+' '+a[0])
 }
}
