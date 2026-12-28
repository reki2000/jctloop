import assert from 'node:assert/strict'
import * as T from 'three'
import {wetTraffic,contactShadows} from './wet-traffic.js'
import {exposedRain} from './structures.js'

const scene=new T.Scene(),car=new T.Group(),camera=new T.PerspectiveCamera()
const tex=()=>new T.Texture()
const effects=wetTraffic(scene,tex,1)
const [lights,mist]=scene.children
const rainAt=(m,wet)=>exposedRain([[100,200]],m,wet)
function frame(station,speed=30,wet=1,dir=1,brake=false){
 effects.begin()
 effects.vehicle(car,2,4,speed,brake,station,dir,wet,.3,2,camera,rainAt,1)
 effects.end()
 return [lights.count,mist.count]
}
assert.deepEqual(frame(40),[4,12])
const red=lights.instanceColor.getX(2)
assert.deepEqual(frame(40,0,1,1,true),[4,0])
assert(lights.instanceColor.getX(2)>red)
assert.deepEqual(frame(40,30,0),[0,0])
assert(!lights.visible&&!mist.visible)
assert.deepEqual(frame(110),[0,0])
assert.deepEqual(frame(95),[2,12])
assert.deepEqual(frame(95,30,1,-1),[2,0])
assert.deepEqual(frame(214),[2,0])
assert.deepEqual(frame(240),[4,12])
for(const m of [lights,mist])assert(m.instanceMatrix.array.every(Number.isFinite))
camera.position.z=150
assert.deepEqual(frame(40),[0,0])
const shadow=contactShadows(tex)
shadow(car,2,4)
assert.equal(car.children[0].material.depthWrite,false)
console.log('Vehicle reflections, spray, portals and contact shadows passed')
