import {noseClearance} from './fork-width.js'
import {roadOrigin,renderRoad,roundSeam} from './road-window.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildRoadMap} from './road-map.js'
import {approaches,follow} from './takebashi.js'
import {eastJunctions} from './east-junctions.js'
import {ringTour,tourProfile,tourLane,tourStops} from './ring-tour.js'
import {profile} from './limits.js'
import {demoLimit,accelerate} from './navigation.js'

const roads=buildRoadMap(JSON.parse(readFileSync('data/network.json')))
// Course selection must never rewrite the network used by the next demo.
for(const r of roads)Object.freeze(r.path)
const east=eastJunctions(roads),take=approaches(roads)
for(const [arcs,metres] of [[undefined,0],[['H+E','E-H'],0],[['T-N','N+T'],33425],[['H+N','N-H'],0]]){
 const tour=ringTour(roads,east,take,arcs)
 const {legs,path,length}=tour
 if(metres)assert.equal(length,metres)
 assert.deepEqual(path[0],path.at(-1))
 tour.ahead=tourStops(tour,l=>roads[l.rid].ev.map(([m,j,en])=>[l.rev?(l.points.length-1)*25-m:m,j,en]))
 assert.equal(tour.ahead.at(-4)[0],length+tour.ahead[0][0])
 for(let i=1;i<tour.ahead.length;i++)assert(tour.ahead[i][0]>=tour.ahead[i-1][0])
 let total=0
 for(const leg of legs){
  checkWindow(leg)
  assert.equal(tour.current,leg)
  assert.equal(tour.distance(leg.start),total)
  assert(tour.ahead.filter(e=>e[0]>leg.base+leg.end-leg.start).length>=4)
  for(const turn of leg.turns){
   assert(tour.ahead.some(([m,j])=>j===turn.name&&m===leg.base+turn.at-leg.start),turn.name)
   assert.equal(turn.rid,leg.rid)
   assert.equal(turn.rev,leg.rev)
   assert(turn.at>leg.start&&turn.at<=leg.end)
   assert.equal(follow(turn,turn.at-4,turn.at+1,tourLane(turn)),turn[turn.dir])
  }
  total+=leg.end-leg.start
  const next=tour.advance()
  if(leg.turns.at(-1)?.at===leg.end){
   const last=leg.turns.at(-1)
   assert.equal(next.entry,last[last.dir])
   const a=leg.points[leg.end/25],b=next.points[next.start/25]
   const delta=Math.hypot(a[0]-b[0],a[1]-b[1])
   assert(Math.abs(delta-(last.section==="outer"?4.5:0))<.01)
  }else{
   assert.equal(leg.code,next.code)
   assert.equal(leg.rev,next.rev)
   assert.equal(next.start,0)
  }
 }
 assert.equal(total,length)
 assert.equal(tour.index,0)
 assert.equal(tour.paint.percent(0),0)
 assert(tour.paint.percent(length)>0&&tour.paint.percent(length)<100)
 for(let i=1;i<path.length;i++){
  const ds=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
  assert(ds<36&&ds>5,i+' '+ds)
 }
 for(const fast of [true,false]){
  const plan=tourProfile(tour,profile,fast)
  for(const leg of tour.legs)if(leg.entry?.spiral){
   const exit=leg.base+leg.entry.spiral.end-leg.start
   for(let d=exit-1025;d<exit-25;d+=5){
    const dry=demoLimit(plan,d,14,.1,0)*3.6
    assert(dry>50&&dry<150,"Ohashi tour "+dry)
   }
  }
  let v=0,d=0,t=0
  while(d<length&&t<18000){
   const limit=demoLimit(plan,d,v,.1,0)
   v=accelerate(plan,v,limit,fast,.1)
   d+=v*.1;t+=.1
  }
  assert(d>=length)
  console.log('Ring tour',length,'m',fast?'fast':'normal',Math.round(t),'s')
 }
}
// Check the rendered approach as well as the samples occupied by the car.
// Joined paths may contain unrelated survey points before the ramp.
function continuous(points){
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i],p=points[i-1]
  const length=Math.hypot(x-p[0],z-p[1])
  assert(length>5&&length<40,'Broken rendered span '+length+' at '+i)
 }
}
for(const r of roads.filter(r=>['C1','C2'].includes(r.code))){
 for(const rev of [false,true]){
  const p=r.path.slice()
  if(rev)p.reverse()
  roundSeam(p,p,r.code)
  const view=renderRoad(p,null,p),i=p.length-1
  assert.equal(view.length,p.length+24)
  assert.deepEqual(p[0],p[i])
  continuous(view)
  const heading=k=>Math.atan2(view[k+1][1]-view[k][1],view[k+1][0]-view[k][0])
  assert(Math.cos(heading(i)-heading(i-1))>.96)
  const back=r.path.slice()
  if(!rev)back.reverse()
  roundSeam(back,back,r.code)
  back.reverse()
  const spans=[]
  for(let j=-5;j<=5;j++){
   const k=j<0?i+j:j
   const [x,z,h]=view[i+j],other=back[k]
   assert(Math.hypot(x-other[0],z-other[1],h-other[2])<1e-6)
   if(r.code==='C2'){
    const delta=heading(i+j)-heading(i+j-1)
    assert(Math.cos(delta)>Math.cos(10*Math.PI/180))
    if(j<5)spans.push(Math.hypot(view[i+j+1][0]-x,view[i+j+1][1]-z))
   }
  }
  if(spans.length)assert(Math.max(...spans)-Math.min(...spans)<2)
 }
}

function checkWindow(leg){
 const origin=roadOrigin(leg.start,leg.entry)
 const view=renderRoad(leg.points,leg.turns.at(-1),leg.wrap)
 continuous(view.slice(origin/25,leg.end/25+25))
 if(leg.wrap)assert.equal(view.length,leg.points.length+24)
}

// The nose must stay clear of both turning lanes, even between samples.
for(const side of [1,-1]){
 const clear=noseClearance({side,own:1,other:1},
  (m,x)=>({x,y:0,z:m}),(m,x)=>({x:x+side*m*.1,y:0,z:m}))
 assert(!clear({x:-side*1.38,y:.4,z:59}))
 assert(!clear({x:side*8,y:.4,z:60}))
 assert(clear({x:side*3,y:.4,z:60}))
 assert(clear({x:side*8,y:6,z:60}))
}

import {horikiriTour} from './ring-tour.js'
for(const bay of [false,true])for(const outbound of [true,false]){
 const t=horikiriTour(roads,east,take,outbound,bay)
 if(bay){
  assert(t.legs.some(l=>l.wrap))
  assert(t.legs.some(l=>l.code==='11'))
 }else{
 assert.equal(t.length,outbound?33425:42575)
 assert.deepEqual(t.legs.map(l=>l.code),outbound?['C1','6M','C2','C2','5']:['C1','5','C2','6M'])
 }
 continuous(t.path)
 for(const l of t.legs){
  checkWindow(l)
  if(l.wrap){
   if(l.rev&&l.start<east.komaOuter.at){
    const fork=l.turns.find(f=>f.section==='komaOuter')
    assert.equal(fork.dir,'right')
    assert.equal(follow(fork,fork.at-1,fork.at+1,tourLane(fork)),undefined)
   }
   assert.equal(t.advance().start,0);continue
  }
  for(const f of l.turns){
   const branch=follow(f,f.at-1,f.at+1,tourLane(f))
   if(f.at===l.end)assert.equal(branch,t.advance().entry)
   else assert.equal(branch,undefined)
  }
 }
 assert.equal(t.index,0)
}

// Reopening a bay loop after choosing other itineraries must reproduce
// the very same preview and the same points in the rendering window.
for(const outbound of [false,true]){
 const bay=()=>horikiriTour(roads,east,take,outbound,true)
 const snapshot=t=>t.legs.filter(l=>l.wrap).map(l=>[
  ...l.points.slice(-6),...l.wrap.slice(1,6)
 ])
 const before=bay(),seams=snapshot(before)
 assert(seams.length)
 ringTour(roads,east,take)
 horikiriTour(roads,east,take,!outbound,true)
 const after=bay()
 assert.deepEqual(after.path,before.path)
 assert.deepEqual(snapshot(after),seams)
 assert.deepEqual(snapshot(before),seams)
}
