import assert from 'node:assert/strict'
import * as T from 'three'
import {roadSurfaces} from './road-surfaces.js'
import {exposedRain} from './structures.js'

const {roadMat,paint,parapetMat,weather}=roadSurfaces(()=>new T.Texture())
const surfaces=[roadMat,paint,parapetMat]
const maps=surfaces.map(m=>m.map)
assert.equal(new Set(maps).size,3)
assert.equal(roadMat.bumpMap,roadMat.roughnessMap)
assert.equal(roadMat.bumpMap.colorSpace,T.NoColorSpace)
const dry=roadMat.roughness,dayPaint=paint.emissiveIntensity
const light=roadMat.color.clone()
weather(1,0)
assert(roadMat.roughness<dry && roadMat.color.r<light.r)
assert(paint.emissiveIntensity>dayPaint)
weather(exposedRain([[50,80]],60,1),1)
assert.equal(roadMat.roughness,dry)
assert(roadMat.color.equals(light))
surfaces.forEach((m,i)=>assert.equal(m.map,maps[i]))
console.log('Shared surface materials, wetness and tunnel recovery passed')
