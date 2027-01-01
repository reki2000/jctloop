import * as T from 'three'
import {walkEdge} from './street-width.js'
import {cell} from './city-map.js'

// First facade reached along the outward pavement normal. Keys are the
// original polygon objects so an alley never gets paved across two lots.
export function frontageHit(grid,p,axis,limit=24){
 let hit=null
 const tile=cell(p.x,p.z)
 const [i,j]=tile.split(',').map(Number)
 for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
  for(const ring of grid.get(u+','+v)||[]){
   for(let k=0;k<ring.length;k++){
    const [a,b]=ring[k],[c,d]=ring[(k+1)%ring.length]
    const x=c-a,z=d-b,den=axis.x*z-axis.z*x
    if(Math.abs(den)<1e-6)continue
    const t=((a-p.x)*z-(b-p.z)*x)/den
    const s=((a-p.x)*axis.z-(b-p.z)*axis.x)/den
    if(t<=0||t>=limit||s<0||s>1)continue
    limit=t
    hit={ring,t,wall:p.clone().addScaledVector(axis,t)}
   }
  }
 }
 return hit
}

const paving=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
export function* forecourts({at,L,street,track,open},grid){
 const xyz=[],rgb=[],indices=[]
 for(const opposite of [false,true]){
  const sign=opposite?1:-1
  let last
  for(let d=0;d<L;d+=2){
   if(d%500===0)yield
   if(!street.ground(d)||street.turn(d)<28||open(d)||street.atCrossing(d,19)){last=null;continue}
   const p=at(d,sign*walkEdge,.18,opposite)
   const axis=p.clone().sub(at(d,sign*(walkEdge-1),.18,opposite)).setY(0).normalize()
   const hit=frontageHit(grid,p,axis)
   if(!hit){last=null;continue}
   const start=xyz.length/3
   const [a,b]=hit.ring[0]
   const base=new T.Color([0x938e84,0x8c8981,0x767774,0x9e988e][Math.abs(Math.round(a+b))%4])
   for(const [s,f] of [[0,.78],[.15,1],[Math.max(.15,1-1.15/hit.t),.98],[1,.37]]){
    xyz.push(...p.clone().lerp(hit.wall,s).toArray())
    rgb.push(base.r*f,base.g*f,base.b*f)
   }
   if(last?.ring===hit.ring&&last.wall.distanceTo(hit.wall)<4.5){
    for(let j=start;j<start+3;j++)indices.push(j-4,j-3,j,j-3,j+1,j)
   }
   last=hit
  }
 }
 if(!indices.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(indices);g.computeVertexNormals()
 const mesh=new T.Mesh(g,paving)
 mesh.receiveShadow=true
 track.add(mesh)
}
