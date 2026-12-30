import * as T from 'three'
import {rooftop,inset,finish} from './rooftops.js'

// Buildings gathered into one mesh per 260 m square, plus one for open steel
// frames. Indexed quads keep adjacent bays on a single face and there are no
// meshes per window or per roof part. 'panel' holds the size of the face in
// metres, then the seed of the building with ten times the finish added.
const parapet=1
const sheet=()=>({p:[],n:[],uv:[],panel:[],index:[]})

// A face runs between real corners. Collinear splits and the facets of
// curved walls share one run, so only its two ends get a blank margin.
function runs(ring){
  const edges=ring.map(([a,b],i)=>{
    const [c,d]=ring[(i+1)%ring.length]
    return {a,b,c,d,w:Math.hypot(c-a,d-b)}
  }).filter(e=>e.w>=.01)
  const sharp=(e,f)=>((e.c-e.a)*(f.c-f.a)+(e.d-e.b)*(f.d-f.b))/(e.w*f.w)<.86
  const first=Math.max(0,edges.findIndex((e,i)=>sharp(edges.at(i-1),e)))
  let run
  for(let k=0;k<edges.length;k++){
    const e=edges[(first+k)%edges.length]
    if(!k||sharp(edges[(first+k-1)%edges.length],e))run={length:0}
    e.run=run;e.from=run.length;run.length+=e.w
  }
  return edges
}
function lid({p,n,uv,panel,index},ring,y,mark){
  const start=p.length/3
  for(const [a,b] of ring){p.push(a,y,b);n.push(0,127,0);uv.push(0,0);panel.push(1,1,mark)}
  const faces=ring.length===4?[[0,2,1],[0,3,2]]:T.ShapeUtils.triangulateShape(ring.map(([a,b])=>new T.Vector2(a,b)),[]).map(([a,b,c])=>[a,c,b])
  for(const f of faces)index.push(...f.map(i=>start+i))
}
function walls(sheet,ring,base,h,mark,front){
  const {p,n,uv,panel,index}=sheet
  const top=base+h
  for(const {a,b,c,d,w,run,from} of runs(ring)){
    const start=p.length/3
    p.push(a,base,b,c,base,d,c,top,d,a,top,b)
    const u=from/run.length*65535,v=(from+w)/run.length*65535
    uv.push(u,0,v,0,v,65535,u,65535)
    const nx=Math.round(127*(d-b)/w),nz=Math.round(-127*(c-a)/w)
    const facing=front&&nx*(front.x-(a+c)/2)+nz*(front.z-(b+d)/2)>0
    const finishMark=facing&&run.length>=3?mark+70:mark
    for(let k=0;k<4;k++){n.push(nx,0,nz);panel.push(run.length,h,finishMark)}
    index.push(start,start+1,start+2,start,start+2,start+3)
    // Solid canopy below the fascia, kept inside the ends of each face.
    if(facing&&w>=4&&front.distance<55&&h>=3.4){
      const dx=(c-a)/w,dz=(d-b)/w,depth=.65+.45*mark
      const point=(u,v)=>[a+u*dx+v*dz,b+u*dz-v*dx]
      const rim=[point(.26,depth),point(w-.26,depth),point(w-.26,.02),point(.26,.02)]
      const y=base+h*.73,trim=mark+10*finish.wall
      walls(sheet,rim,y,.14,trim)
      lid(sheet,rim,y+.14,trim)
      lid(sheet,rim,y,trim)
    }
  }
}
// The flat top of a parapet between its outer and inner outline.
function coping({p,n,uv,panel,index},outer,inner,y,mark){
  const start=p.length/3,count=outer.length
  for(const [a,b] of [...outer,...inner]){p.push(a,y,b);n.push(0,127,0);uv.push(0,0);panel.push(1,1,mark)}
  for(let i=0;i<count;i++){
    const j=(i+1)%count
    index.push(start+i,start+count+j,start+j,start+i,start+count+i,start+count+j)
  }
}

export function blocks(){
  const chunks=new Map()
  return {
    // ring: outline as [x, z] corners, counter-clockwise by the shoelace sum.
    add(ring,base,height,front){
      const [x,z]=ring[0],key=Math.floor(x/260)+','+Math.floor(z/260)
      if(!chunks.has(key))chunks.set(key,[sheet(),sheet()])
      const [solid,open]=chunks.get(key),seed=Math.abs(Math.sin(x*6.81+z*.76)),top=base+height
      if(front){
        const lobby=Math.min(4,height*.48)
        walls(solid,ring,-14,base+14,seed+10*finish.wall)
        walls(solid,ring,base,lobby,seed,front)
        walls(solid,ring,base+lobby,height-lobby,seed)
      }else walls(solid,ring,base,height,seed)
      // Low roofs are seen from above, so they lie behind their parapet.
      const inner=height<45&&inset(ring,.32),roof=inner?top-parapet:top
      lid(solid,ring,roof,seed)
      if(inner){
        coping(solid,ring,inner,top,seed+10*finish.wall)
        walls(solid,inner.slice().reverse(),roof,parapet,seed+10*finish.wall)
      }
      for(const [outline,from,tall,what] of rooftop(ring,height,seed)){
        const sheet=what===finish.frame?open:solid,mark=seed+10*what
        walls(sheet,outline,roof+from,tall,mark)
        if(what!==finish.frame)lid(sheet,outline,roof+from+tall,what===finish.windows?seed:mark)
      }
    },
    // Pairs of a geometry and whether it holds open frames.
    *build(){
      for(const pair of chunks.values())for(const [k,{p,n,uv,panel,index}] of pair.entries()){
        if(!index.length)continue
        const g=new T.BufferGeometry()
        g.setIndex(index)
        g.setAttribute('position',new T.Float32BufferAttribute(p,3))
        g.setAttribute('normal',new T.Int8BufferAttribute(n,3,true))
        g.setAttribute('uv',new T.Uint16BufferAttribute(uv,2,true))
        g.setAttribute('panel',new T.Float32BufferAttribute(panel,3))
        g.computeBoundingSphere()
        yield [g,k===1]
      }
    }
  }
}
// Rows hold a height and the corners of a building of the scanned city.
export function cityBlocks(data){
  const city=blocks()
  for(const [height,...flat] of data){
    if(height<=0)continue
    city.add(Array.from({length:flat.length/2},(_,i)=>[flat[2*i],flat[2*i+1]]),-14,height)
  }
  return city
}
