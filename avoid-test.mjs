import assert from 'node:assert/strict'
import {createAvoidance,playerCar} from './avoid.js'
import {advance,populate} from './driving.js'
import {accelerate} from './navigation.js'
import {dimensions} from './fleet.js'

// Drive through live traffic with a fork every 1500 m, whose lane alternates.
// Slower cars must be passed; bodies may overlap only now and then.
for(const mixed of [false,true])for(const [name,fast,max] of [['normal',false,33],['tomei',false,44],['fast',true,1000/3.6]]){
 const plan={brake:fast?17:8}
 const cars=populate(0,!mixed,dimensions),avoid=createAvoidance()
 let d=0,x=2,v=22,steer=0,changes=0,lane=2,contacts=0,braking=0,ideal=0
 const steps=90000
 for(let i=0;i<steps;i++){
  const dt=[.016,.033,.05][i%3]
  // Curves slow the car and junctions sometimes pin it to one lane.
  const limit=max*(.72+.28*Math.sin(d*.0011)),phase=Math.floor(d/1500)%4,left=1500-d%1500
  const inFork=left>1170&&d>1500
  const drive=avoid({d,x,v,limit,brake:plan.brake,cars:cars.map(c=>({...c,id:c})),want:phase===2?-2:2,room:left-150,hold:inFork,dt})
  ideal+=limit*dt
  if(drive.lane!==lane){changes++;lane=drive.lane}
  if(drive.cap<v)braking++
  v=Math.max(0,accelerate(plan,v,Math.min(limit,drive.cap),fast,dt))
  steer+=(Math.max(-1,Math.min(1,(lane-x)*1.4))-steer)*Math.min(1,dt*7)
  x=Math.max(-2,Math.min(2,x+steer*dt*5.4));d+=v*dt
  advance(cars,d,dt,[],{d,x,v,length:4.7,held:inFork,blocks:a=>Math.abs(a.x-x)<(a.width+2)/2+.2})
  for(const a of cars)if(Math.abs(a.d-d)<(a.length+playerCar.length)/2&&Math.abs(a.x-x)<(a.width+playerCar.width)/2)contacts++
 }
 const mean=d/(steps*.033)
 console.log(name,mixed?'both lanes':'left lane','mean',Math.round(mean*3.6)+' km/h','lane changes',changes,'following',Math.round(100*braking/steps)+'%','contacts',contacts)
 console.log('  against an empty road',Math.round(100*d/ideal)+'%','overlapping',(100*contacts/steps).toFixed(2)+'%')
 // At several hundred km/h there is no weaving through two busy lanes.
 assert(contacts/steps<(fast&&mixed?.13:.03))
 assert(d>ideal*(fast?.8:.98))
 if(mixed)assert(changes>10)
}

// Boxed in by two equally slow cars, the one in front opens a gap and the
// player gets past both.
for(const want of [2,-2]){
 const plan={brake:8},avoid=createAvoidance()
 const cars=[{d:26,x:want,v:20,cruise:20,width:1.8,length:4.5},{d:2,x:-want,v:20,cruise:20,width:1.8,length:4.5}]
 const passed=new Set()
 let d=0,x=want,v=20,steer=0,t=0,top=0
 for(;t<60&&passed.size<2;t+=.033){
  for(const c of cars)if(d-c.d>8)passed.add(c)
  const drive=avoid({d,x,v,limit:33,brake:plan.brake,cars:cars.map(c=>({...c,id:c})),want,dt:.033})
  v=Math.max(0,accelerate(plan,v,Math.min(33,drive.cap),false,.033))
  steer+=(Math.max(-1,Math.min(1,(drive.lane-x)*1.4))-steer)*Math.min(1,.033*7)
  x=Math.max(-2,Math.min(2,x+steer*.033*5.4));d+=v*.033
  advance(cars,d,.033,[],{d,x,v,length:4.7,blocks:a=>Math.abs(a.x-x)<(a.width+2)/2+.2})
  top=Math.max(top,cars[0].v)
  for(const a of cars)assert(Math.abs(a.d-d)>=(a.length+playerCar.length)/2||Math.abs(a.x-x)>=(a.width+playerCar.width)/2)
 }
 console.log('boxed in: past both after',t.toFixed(1)+' s, lead car reached',Math.round(top*3.6)+' km/h')
 assert(t<12&&top>22)
}
