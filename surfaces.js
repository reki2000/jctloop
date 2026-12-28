import * as T from 'three'
import {flat,metal,tex,glowTex} from './kit.js'
import {roadSurfaces} from './road-surfaces.js'
import {dressTunnels} from './tunnel-lining.js'
import {lampBatch} from './lamps.js'

// Materials of the road and its structures, shared by all windows.
dressTunnels(tex)
export const {roadMat,wall,paint:lanePaint,parapetMat,weather:surfaceWeather}=roadSurfaces(tex)
export const lampLights=lampBatch(glowTex)
export const cushionMaterials=[0x262c31,0xd63523,0xf9f8ed,0xe84b2d].map(c=>flat(c))
export const cutStone=new T.MeshLambertMaterial({color:0x757f83,side:T.DoubleSide})
export const cutGrass=new T.MeshLambertMaterial({color:0x435d40,side:T.DoubleSide})
export const cityEntry=metal(0xa23939),ringEntry=metal(0x225996)
