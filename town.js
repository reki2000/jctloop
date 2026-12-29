import {add} from './kit.js'
import {facadeMaterial,frameMaterial} from './facade.js'
import {cityBlocks} from './blocks.js'
import {scene} from './stage.js'

// Buildings of the Tokyo courses, in fixed blocks culled by distance.
export const buildings=facadeMaterial(),frames=frameMaterial()
// Add the gathered buildings of a stretch of road or of the city to a group.
export function* raise(gathered,parent){
 for(const [g,open] of gathered.build())yield add(g,open?frames:buildings,parent)
}
let blocks=[],hidden=false
export function city(data){
 blocks=[...raise(cityBlocks(data),scene)]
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
