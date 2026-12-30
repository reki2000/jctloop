import * as T from 'three'
import tiles from './coast.json' with {type:'json'}
import {convert} from './map-roads.js'
import {water} from './water.js'

// GSI waterarea rings, clipped to tile bounds. Preserve islands as holes.
export function shoreline(track,at,length,grid,candidates=tiles){
 const samples=[]
 for(let d=0;d<length+400;d+=400)samples.push(at(Math.min(d,length)))
 const ring=row=>{
  const points=[]
  for(let i=0;i<row.length;i+=2){
   const [x,z]=convert(row[i],row[i+1],grid)
   points.push(new T.Vector2(x,-z))
  }
  return points
 }
 for(const [a,b,c,d,polygons] of candidates){
  const [left,top]=convert(a,b,grid),[right,bottom]=convert(c,d,grid)
  if(!samples.some(({x,z})=>x>left-1400&&x<right+1400&&z>top-1400&&z<bottom+1400))continue
  const shapes=polygons.map(([outer,...holes])=>{
   const shape=new T.Shape(ring(outer))
   shape.holes=holes.map(h=>new T.Path(ring(h)))
   return shape
  })
  const sea=new T.Mesh(new T.ShapeGeometry(shapes),water)
  sea.rotation.x=-Math.PI/2
  sea.position.y=-12
  track.add(sea)
 }
}
