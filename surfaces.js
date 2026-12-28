import * as T from 'three'
import {flat,metal,tex,glowTex} from './kit.js'
import {roadSurfaces} from './road-surfaces.js'
import {dressTunnels} from './tunnel-lining.js'
import {natural} from './grain.js'
import {lampBatch} from './lamps.js'

// Materials of the road and its structures, shared by all windows.
dressTunnels(tex)
export const {roadMat,wall,paint:lanePaint,parapetMat,weather:surfaceWeather}=roadSurfaces(tex)
export const lampLights=lampBatch(glowTex)
export const cushionMaterials=[0x262c31,0xd63523,0xf9f8ed,0xe84b2d].map(c=>flat(c))
export const cutStone=natural(new T.MeshLambertMaterial({color:0xa3a5a0,side:T.DoubleSide}),'concrete')
export const cutGrass=natural(new T.MeshLambertMaterial({color:0x4c6231,side:T.DoubleSide}),'grass')
// Posts, lamps and other small blocks. The palest ones are lit from inside.
export const fittings=new T.MeshLambertMaterial()
fittings.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
  float glow=smoothstep(.55,.8,diffuseColor.r)*step(.1,diffuseColor.r-diffuseColor.b);
  totalEmissiveRadiance+=diffuseColor.rgb*glow;diffuseColor.rgb*=1.-glow;`)
}
export const cityEntry=metal(0xa23939),ringEntry=metal(0x225996)
