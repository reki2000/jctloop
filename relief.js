import {lakeGrid} from './lakes.js'
import * as T from 'three'
import {water} from './water.js'
import {natural} from './grain.js'
import {elevation} from './routes.js'
import {westernSites} from './western-junctions.js'

const country=new Set(['E17','E18','E20','E6','E51','E68','SN','ALPS','R354','R477','R135','R16','E85','E83','E83Y','E84','E84S','E16','E16B','F2','H1','H2','H3','H4','H5','H6','H11','H12','H13','H14','H15','H16','H17','HU','C3','C4','C4E','E1','E1A','E1AW','E1AI','E69','E52','E19','NS','E1M','E2A','E3',
 ...westernSites.map(s=>Object.keys(s.ends)[0].slice(0,-1))])
const land=natural(new T.MeshLambertMaterial({color:0x73915e}),'forest')
export const mapped=code=>country.has(code)

// Keep vertices on a fixed grid when the active road window changes.
// Cut back slopes beside both decks and the unselected arm of a fork.
export function* terrain({track,at,L,fork},west){
 const step=40,reach=2200,points=[]
 for(let m=0;m<=L;m+=25)points.push(at(m),at(m,0,0,true))
 if(fork)for(const [x,z,h] of fork.path)points.push({x,z,y:h*.28})
 const xs=points.map(p=>p.x),zs=points.map(p=>p.z)
 const min=a=>Math.floor((Math.min(...a)-reach)/step)*step
 const x0=min(xs),z0=min(zs)
 const width=Math.ceil((Math.max(...xs)+reach-x0)/step)+1
 const rows=Math.ceil((Math.max(...zs)+reach-z0)/step)+1
 const limit=new Float32Array(width*rows).fill(Infinity)
 for(const {x,y,z} of points){
  const col=Math.round((x-x0)/step),row=Math.round((z-z0)/step)
  for(let i=col-4;i<=col+4;i++)for(let j=row-4;j<=row+4;j++){
   const d=Math.hypot(x0+i*step-x,z0+j*step-z),index=j*width+i
   limit[index]=Math.min(limit[index],y-9+Math.max(0,d-85)*.55)
  }
 }
 const wet=lakeGrid(x0,z0,step,width,rows,west)
 const positions=[],faces=[],sea=[],surface=[]
 for(let j=0;j<rows;j++){
  if(!(j%12))yield
  for(let i=0;i<width;i++){
   const x=x0+i*step,z=z0+j*step,k=j*width+i,h=elevation(x,z,west)
   if(h<0&&wet[k]<0)wet[k]=0
   const y=wet[k]>=0?-13.9+.28*wet[k]:Math.min(-10.1+.28*h,limit[k])
   positions.push(x,y,z)
   if(!i||!j)continue
   const a=k-width-1,b=k-width,c=k-1
   faces.push(a,c,b,b,c,k)
   const level=Math.max(wet[a],wet[b],wet[c],wet[k])
   if(level>=0){
    const i=surface.length/3
    for(const n of [a,b,c,k])surface.push(positions[n*3],-12+.28*level,positions[n*3+2])
    sea.push(i,i+2,i+1,i+1,i+2,i+3)
   }
  }
 }
 function mesh(indices,mat,vertices){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setIndex(indices);g.computeVertexNormals()
  track.add(new T.Mesh(g,mat))
 }
 mesh(faces,land,positions)
 if(sea.length)mesh(sea,water,surface)
}
