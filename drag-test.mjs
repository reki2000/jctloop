import assert from 'node:assert/strict'
import {dragInput,shoulderSpeed} from './drag.js'

for(const width of [320,390,844]){
 const input=dragInput(),step=.05
 let x=-2
 const advance=()=>{x+=(input.steer(x,step,-3.14,3.14)??0)*5.4*step}
 assert(input.begin(1,100,200,x,width))
 assert(!input.begin(2,100,200,x,width))
 input.move(2,300,320)
 input.move(1,105,202)
 assert.equal(input.pedal,0)
 assert.equal(input.steer(x,step,-3,3),null)
 input.move(1,107+Math.min(width*.185,100),150)
 assert.equal(input.pedal,1)
 input.move(1,107+Math.min(width*.185,100),250)
 assert.equal(input.pedal,-1)
 input.end(1)
 input.interrupt(1)
 assert.equal(input.pedal,0)
 for(let i=0;i<25;i++)advance()
 assert(Math.abs(x-2)<.001)
 assert.equal(input.steer(x,step,-3,3),null)
 input.begin(3,220,300,x,width)
 input.move(3,0,340)
 for(let i=0;i<25;i++)advance()
 assert(Math.abs(x+3.14)<.001)
 input.interrupt(3)
 assert.equal(input.pedal,0)
 assert.equal(input.steer(x,step,-3,3),null)
}
let speed=32
for(let i=0;i<200;i++)speed=shoulderSpeed(speed,.05)
assert.equal(speed,12)
assert.equal(shoulderSpeed(0,.05),0)
