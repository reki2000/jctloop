import data from './data/lakes.json' with {type:'json'}
import {project} from './geography.js'

// MLIT W09-05 shoreline rings. The lake surface follows the same vertical
// scale as the terrain, including lakes well above the sea plane.
function lakes(west){
 return data.map(({name,height,rings})=>{
  const projected=rings.map(r=>r.map(([x,y])=>west?[(x-139.626402)*91300,(35.627268-y)*111000]:project([x,y])))
  const xs=projected.flat().map(p=>p[0]),zs=projected.flat().map(p=>p[1])
  return {name,height,rings:projected,left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...zs),bottom:Math.max(...zs)}
 })
}
const grids={network:lakes(false),west:lakes(true)}
export function lakeGrid(x,z,step,width,rows,west=false){
 const levels=new Float32Array(width*rows).fill(-1)
 for(const lake of grids[west?'west':'network']){
  if(lake.right<x||lake.left>x+width*step||lake.bottom<z||lake.top>z+rows*step)continue
  for(let j=0;j<rows;j++){
   const y=z+j*step,edges=[]
   for(const ring of lake.rings)for(let i=1;i<ring.length;i++){
    const [a,b]=ring[i-1],[c,d]=ring[i]
    if((b>y)!==(d>y))edges.push(a+(c-a)*(y-b)/(d-b))
   }
   edges.sort((a,b)=>a-b)
   const col=u=>Math.min(width,Math.max(0,Math.ceil((u-x)/step)))
   for(let i=1;i<edges.length;i+=2)levels.fill(lake.height,j*width+col(edges[i-1]),j*width+col(edges[i]))
  }
 }
 return levels
}
export function drawLakes(g,X,Y,grid,view){
 if(!grids[grid])return
 g.fillStyle='#246b90'
 for(const lake of grids[grid]){
  if(!view&&(X(lake.left)>g.canvas.width||X(lake.right)<0||Y(lake.top)>g.canvas.height||Y(lake.bottom)<0))continue
  g.beginPath()
  for(const ring of lake.rings){
   g.moveTo(X(ring[0][0]),Y(ring[0][1]))
   for(const [x,y] of ring)g.lineTo(X(x),Y(y))
  }
  g.fill('evenodd')
 }
}
