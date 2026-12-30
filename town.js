import {add} from './kit.js'
import {facadeMaterial,frameMaterial} from './facade.js'
import {buildingLayer} from './building-lod.js'
import {scene} from './stage.js'

// Buildings of the Tokyo courses, in fixed blocks culled by distance.
export const buildings=facadeMaterial(),frames=frameMaterial()
// Add the gathered buildings of a stretch of road or of the city to a group.
export function* raise(gathered,parent){
 for(const [g,open] of gathered.build())yield add(g,open?frames:buildings,parent)
}
let cityLayer,hidden=false
export function city(data){
 cityLayer?.detach()
 cityLayer=buildingLayer(scene,[buildings,frames])
 for(const [i,[height,...flat]] of data.entries()){
  if(height<=0)continue
  const ring=Array.from({length:flat.length/2},(_,j)=>[flat[2*j],flat[2*j+1]])
  cityLayer.add('city:'+i,ring,-14,height)
 }
}
export function showCity(visible){
 hidden=!visible
 if(hidden)cityLayer?.detach()
}
export function cullCity(eye){
 if(!hidden)cityLayer?.update(eye)
}
