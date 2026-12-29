import assert from 'node:assert/strict'
import {jointHits,wheelbase,elevatedJoint} from './joints.js'
import {rollStep,spokeBlur} from './wheels.js'

assert.equal(jointHits(0).length,0)
for(const kmh of [30,60,100,150]){
 const [front,rear]=jointHits(kmh/3.6)
 assert.equal(front.at,0)
 assert(Math.abs(rear.at-wheelbase/(kmh/3.6))<1e-9)
 assert(rear.level<front.level)
}
for(const kmh of [220,400,1000])assert.equal(jointHits(kmh/3.6).length,1)
// Visible wheel speed rises with road speed and never aliases backwards.
let last=0
for(let kmh=5;kmh<=300;kmh+=5){
 const step=rollStep(kmh/3.6/60,.35)
 assert(step>last&&step<Math.PI/5)
 last=step
}
assert.equal(rollStep(0,.35),0)
assert.equal(spokeBlur(0),0)
assert(spokeBlur(40)>.9)
console.log('Expansion joint timing and wheel rotation passed')

const deck={origin:0,total:50000,roadCode:'11',at:()=>({y:0}),shelters:[],events:[]}
assert(elevatedJoint(deck,1440))
assert(!elevatedJoint({...deck,shelters:[[1000,1500]]},1440))
assert(!elevatedJoint({...deck,at:()=>({y:-12})},1440))
assert(!elevatedJoint({...deck,roadCode:'E1'},1440))
assert(elevatedJoint({...deck,roadCode:'E1',longDrive:true},3365))
assert(!elevatedJoint({...deck,roadCode:'C3'},1440))
assert(elevatedJoint({...deck,roadCode:'CA',reverse:true},39000))
