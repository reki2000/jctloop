import assert from 'node:assert/strict'
import {createAvoidance,playerCar} from './avoid.js'
import {advance,populate} from './driving.js'
import {accelerate} from './navigation.js'
import {dimensions} from './fleet.js'

// Drive through live traffic and check that no two bodies ever overlap.
for(const mixed of [false,true])for(const [name,fast,max] of [['normal',false,33],['tomei',false,44],['fast',true,1000/3.6]]){
 const plan={brake:fast?17:8}
 const cars=populate(0,!mixed,dimensions),avoid=createAvoidance()
 let d=0,x=2,v=22,steer=0,changes=0,lane=2,contacts=0,braking=0
 const steps=90000
 for(let i=0;i<steps;i++){
  const dt=[.016,.033,.05][i%3]
  // Curves slow the car and junctions sometimes pin it to one lane.
  const limit=max*(.72+.28*Math.sin(d*.0011)),phase=Math.floor(d/1500)%4
  const drive=avoid({d,x,v,limit,brake:plan.brake,cars,want:phase===2?-2:2,hold:phase>1})
  if(drive.lane!==lane){changes++;lane=drive.lane}
  if(drive.cap<v)braking++
  v=Math.max(0,accelerate(plan,v,Math.min(limit,drive.cap),fast,dt))
  steer+=(Math.max(-1,Math.min(1,(lane-x)*1.4))-steer)*Math.min(1,dt*7)
  x=Math.max(-2,Math.min(2,x+steer*dt*5.4));d+=v*dt
  advance(cars,d,dt,[],{d,x,v,length:4.7,blocks:a=>Math.abs(a.x-x)<(a.width+2)/2+.2})
  for(const a of cars)if(Math.abs(a.d-d)<(a.length+playerCar.length)/2&&Math.abs(a.x-x)<(a.width+playerCar.width)/2)contacts++
 }
 const mean=d/(steps*.033)
 console.log(name,mixed?'both lanes':'left lane','mean',Math.round(mean*3.6)+' km/h','lane changes',changes,'following',Math.round(100*braking/steps)+'%','contacts',contacts)
 assert.equal(contacts,0)
 if(mixed)assert(changes>10)
}
