import {add} from './kit.js'
import {facadeMaterial,cityGeometry} from './facade.js'
import {scene} from './stage.js'

// Buildings of the Tokyo courses, in fixed blocks culled by distance.
export const buildings=facadeMaterial()
let blocks=[],hidden=false
export function city(data){
 blocks=cityGeometry(data).map(g=>add(g,buildings,scene))
 showCity(!hidden)
}
export function showCity(visible){
 hidden=!visible
 for(const g of blocks)g.visible=visible
}
export function cullCity(eye){
 if(hidden)return
 for(const g of blocks){
  if(!g.geometry.boundingSphere)g.geometry.computeBoundingSphere()
  g.visible=g.geometry.boundingSphere.center.distanceToSquared(eye)<630000
 }
}
