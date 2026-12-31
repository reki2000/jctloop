import {entrances} from './frontage-layout.js'
import * as T from 'three'
import {rooftop,inset,finish,buildingKind,inside} from './rooftops.js'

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
  return ring.length===2?edges.slice(0,1):edges
}
function lid({p,n,uv,panel,index},ring,y,mark){
  const start=p.length/3
  for(const [a,b] of ring){p.push(a,y,b);n.push(0,127,0);uv.push(0,0);panel.push(1,1,mark)}
  const faces=ring.length===4?[[0,2,1],[0,3,2]]:T.ShapeUtils.triangulateShape(ring.map(([a,b])=>new T.Vector2(a,b)),[]).map(([a,b,c])=>[a,c,b])
  for(const f of faces)index.push(...f.map(i=>start+i))
}
function walls(sheet,ring,base,h,mark,front,upper=false,rear=mark,detail=true,decor=false){
  const {p,n,uv,panel,index}=sheet
  for(const {a,b,c,d,w,run,from} of runs(ring)){
    const dx=(c-a)/w,dz=(d-b)/w
    const point=(u,v)=>[a+u*dx+v*dz,b+u*dz-v*dx]
    const facing=front&&dz*(front.x-(a+c)/2)-dx*(front.z-(b+d)/2)>0
    const shop=facing&&!upper&&run.length>=3
    function face(left,right,bottom,top,depth=0){
      const start=p.length/3
      const [x,z]=point(left,depth),[X,Z]=point(right,depth)
      p.push(x,base+bottom,z,X,base+bottom,Z,X,base+top,Z,x,base+top,z)
      const u=(from+left)/run.length*65535,v=(from+right)/run.length*65535
      const lo=bottom/h*65535,hi=top/h*65535
      uv.push(u,lo,v,lo,v,hi,u,hi)
      for(let k=0;k<4;k++){
        n.push(Math.round(127*dz),0,Math.round(-127*dx))
        panel.push(run.length,h,shop?mark+70:front&&!facing?rear:mark)
      }
      index.push(start,start+1,start+2,start,start+2,start+3)
    }
    const near=detail&&facing&&front.distance<55&&w>=4
    const trim=mark+10*finish.wall
    let cursor=0
    if(near&&shop&&run.length===w){
      const lintel=h*.7
      for(const [left,right] of entrances(w,mark)){
        const back=[point(left,-.58),point(right,-.58)]
        if(!back.every(([x,z])=>inside(ring,x,z)))continue
        face(cursor,left,0,h)
        face(left,right,lintel,h)
        face(left,right,0,lintel,-.58)
        const opening=[point(left,0),point(right,0),back[1],back[0]]
        // Return walls terminate at the door. Leave the opening unobstructed.
        for(const i of [1,3])walls(sheet,[opening[i],opening[(i+1)%4]],base,lintel,trim)
        lid(sheet,opening,base+lintel,trim)
        lid(sheet,opening,base+.025,trim)
        cursor=right
      }
    }
    face(cursor,w,0,h)
    if(decor&&detail&&!upper&&front.distance<52&&w>=5){
      const trim=mark+10*finish.wall
      if(shop&&h>3.55&&mark<.72){
        // Project a two-sided tenant sign above head height. Sample the
        // same sign strip as the street-facing shop, including its seed.
        const a=point(.42,.04),b=point(.42,.97)
        walls(sheet,[a,b],base+h-.63,.52,80+mark)
        walls(sheet,[b,a],base+h-.63,.52,80+mark)
      }else if(!facing&&mark>.45){
        const box=[point(.5,.06),point(1.45,.06),point(1.45,.42),point(.5,.42)]
        walls(sheet,box,base+.35,.7,30+mark)
        lid(sheet,box,base+1.05,trim)
      }
      const pipe=[point(.13,.02),point(.26,.02),point(.26,.14),point(.13,.14)]
      walls(sheet,pipe,base,h,trim)
    }
    if(!near)continue
    function slab(left,right,depth,y,thickness){
      const rim=[point(left,depth),point(right,depth),point(right,.02),point(left,.02)]
      walls(sheet,rim,y,thickness,trim)
      lid(sheet,rim,y+thickness,trim)
      lid(sheet,rim,y,trim)
    }
    if(upper){
      if(buildingKind(mark,h)!==1||w<5)continue
      // Match the balcony sill and the height of a full floor in facade.js.
      const variant=(mark*19.31)%1,inner=h-Math.min(h*.18,.85+.45*variant)
      const floors=Math.max(1,Math.round(inner/(3.12*(.93+.14*variant))))
      for(let i=0;i<Math.min(floors,6);i++){
        const y=base+(i+12/64)*inner/floors
        slab(.56,w-.56,.81,y-.15,.15)
        const rail=[point(.56,.81),point(w-.56,.81),point(w-.56,.73),point(.56,.73)]
        walls(sheet,rail,y,.88,trim)
        lid(sheet,rail,y+.88,trim)
      }
    }else if(h>=3.4)slab(.26,w-.26,.65+.45*mark,base+h*.73,.14)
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

export function blocks(lod=0){
  const chunks=new Map()
  return {
    // ring: outline as [x, z] corners, counter-clockwise by the shoelace sum.
    add(ring,base,height,front,spec){
      const [x,z]=ring[0],key=Math.floor(x/260)+','+Math.floor(z/260)
      if(!chunks.has(key))chunks.set(key,[sheet(),sheet()])
      const [solid,open]=chunks.get(key),seed=spec?.seed??Math.abs(Math.sin(x*6.81+z*.76)),top=base+height
      if(lod===2){
        walls(solid,ring,-14,top+14,seed+10*finish.wall)
        lid(solid,ring,top,seed)
        return
      }
      if(front){
        const lobby=Math.min(4,height*.48)
        walls(solid,ring,-14,base+14,seed+10*finish.wall)
        const rear=spec?.rear??seed
        walls(solid,ring,base,lobby,spec?.shop??seed,front,false,rear,lod===0,!!spec)
        const rise=height-lobby,split=spec?.change?rise*spec.change/spec.storeys:rise
        walls(solid,ring,base+lobby,split,seed,front,true,rear,lod===0)
        if(split<rise)walls(solid,ring,base+lobby+split,rise-split,spec.upper,front,true,rear,lod===0)
      }else walls(solid,ring,base,height,seed)
      if(lod===1){lid(solid,ring,top,seed);return}
      // Low roofs are seen from above, so they lie behind their parapet.
      const inner=height<45&&inset(ring,.32),roof=inner?top-parapet:top
      lid(solid,ring,roof,seed)
      if(inner){
        coping(solid,ring,inner,top,seed+10*finish.wall)
        walls(solid,inner.slice().reverse(),roof,parapet,seed+10*finish.wall)
      }
      for(const [outline,from,tall,what] of rooftop(ring,height,spec?.roof??seed)){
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
