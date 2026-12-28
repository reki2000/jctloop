import {entryEnvelope} from './portal-entries.js'
// GSI experimental_bvmap, zoom 14. Projected endpoints in the same local
// coordinates as N06. lvOrder is a stacking order, not an absolute height.
import {bayOffset,bayLimits} from './bay-stations.js'
import data from './structures.json' with {type:'json'}
import * as T from 'three'
const [tubes,segments]=data
const V=T.Vector3,up=new V(0,1,0)
// Distances are absolute stations in driving order, including reverse trips.
// Fade outside portals, keeping both the car and trailing camera sheltered.
export function exposedRain(ranges,m,wet){
 if(!wet)return 0
 let exposure=1
 for(const [a,b] of ranges){
  if(m>=a&&m<=b+10)return 0
  exposure=Math.min(exposure,(m<a?a-m:m-b-10)/18)
 }
 return wet*exposure
}
export function tunnels(code,total,reverse){
 // Bridge short classification gaps in the continuous Yamate Tunnel.
 const runs=[]
 const rows=code==='C2'?[
  ...tubes.C2.filter(([a])=>a<bayLimits[0]+bayOffset),
  ...tubes.B.filter(([a])=>a>=bayLimits[0]&&a<bayLimits[1]).map(([a,b])=>[a+bayOffset,b+bayOffset])
 ]:tubes[code]||[]
 for(const [a,b] of rows){
  if(code==='C2'&&a>=27175&&a<=45425&&runs.at(-1)?.[0]===27175)runs.at(-1)[1]=b
  else runs.push([a,Math.min(total,b)])
 }
 return reverse?runs.reverse().map(([a,b])=>[total-b,total-a]):runs
}
const grey=new T.MeshLambertMaterial({color:0x939eaa}),slate=new T.MeshLambertMaterial({color:0x414e5b})
const grass=new T.MeshLambertMaterial({color:0x426649})
const lamps=new T.MeshBasicMaterial({color:0xffdd9c}),green=new T.MeshBasicMaterial({color:0x29ca92})
export function underground(options){for(const _ of tunnelStages(options)){} }
export function* tunnelStages({ranges,offset,length,bar,panel,layout,extra,fork,ramps=[]}){
 const entries=ramps.filter(r=>r.portal)
 const entryAt=m=>entryEnvelope(entries,m-offset)
 const mouth=d=>(fork?.section==='bayNine'||fork?.section.startsWith('miyake')||fork?.section.startsWith('ohashi')||fork?.section.startsWith('nishi'))&&d>=fork.at-15&&d<fork.at+165
 for(const [start,end] of ranges){
  if(start>offset+length||end<offset)continue
  for(let d=Math.max(start,offset);d<Math.min(end,offset+length);d+=8){
   if((d-Math.max(start,offset))%128===0)yield
   const n=Math.min(8,end-d),m=d+n/2
   const twin=layout(m).x>10&&Math.abs(layout(m).other-layout(m).own)<1
   if(twin)bar(m,11.25,9.85,12.5+extra(m),.6,n+.52,slate).translateX(extra(m)/2)
   bar(m,0,9.85,12.5+extra(m),.6,n+.52,slate).translateX(-extra(m)/2)
   for(const s of [-1,1]){
    if(mouth(m)&&s===fork.side)continue
    // Keep the opposite tube untouched. Subdivide near the entry
    // where the outer wall curves sharply away from the main deck.
    if(s<0&&(entryAt(d)||entryAt(d+n))){
     for(let i=0;i<n;i+=2){
      const len=Math.min(2,n-i),q=d+i+len/2
      const {outer,inner,height,u}=entryAt(q)||{outer:-5.57,inner:0,height:0,u:0}
      bar(q,outer,4.9+height/2,.48,10.2-height,len+.5,grey)
      bar(q,outer+.27,1.79+height,.08,.35,len+.33,slate)
      const w=-outer-4.8
      bar(q,outer+w/2,9.85,w+.6,.6,len+.6,slate)
      bar(q,outer+.75,8.55,.24,.14,len+.1,lamps)
      if(u>98){
       bar(q,inner+.35,4.9+height/2,.42,10-height,len+.5,grey)
       bar(q,-5.57,4.9,.52,10,len+.5,grey)
      }
     }
    }else{
     bar(m,s*5.57,3.7,.52,7.5,n+.54,grey)
     bar(m,s*5.28,1.79,.08,.35,n+.37,slate)
     bar(m,s*4.33,8.28,.46,3.9,n+.55,slate).rotateZ(s*.68)
     bar(m,s*4.57,7.25,.23,.13,Math.min(n,4.7),lamps)
    }
    if(twin){
     bar(m,11.25+s*5.57,3.7,.45,7.5,n+.54,grey)
     bar(m,11.25+s*4.33,8.28,.46,3.9,n+.55,slate).rotateZ(s*.68)
     bar(m,11.25+s*4.57,7.25,.23,.13,Math.min(n,4.7),lamps)
    }
    if((s>0||!entryAt(m))&&Math.floor(d/8)%9===0)bar(m,s*5.19,2.2,.12,.32,1.6,green)
   }
  }
  for(const d of [start,end])if(d>=offset&&d<=offset+length){
   const dir=d===start?1:-1
   for(const s of [-1,1]){
    if(mouth(d)&&s===fork.side)continue
    const left=Math.min(...[0,4,8,13].map(j=>entryAt(d+dir*j)?.outer??-5.57))
    const x=s===1?24:Math.min(-13,left-7)
    bar(d+dir*6,x,3,13,16,13,grey)
    bar(d+dir*6,x,11.5,13,.96,13,grass)
    for(let j=0;j<6;j++)bar(d+dir*3,x+j*2-5,12.6,2.2,1+(j%3),3,grass)
   }
   bar(d+dir*5,5.6,10.9,25+2*extra(d),1.2,11,grey)
   bar(d+dir*5,5.6,11.7,26+2*extra(d),.5,11,grass)
  }
  for(const d of [start,end])if(d>=offset&&d<=offset+length){
   bar(d,0,10.43,14+extra(d),1.65,2,grey).translateX(-extra(d)/2)
   for(const s of [-1,1])if(!mouth(d)||s!==fork.side){
    const wall=s<0?entryAt(d):null
    bar(d,wall?wall.outer-.85:s*6.4,5,1.36,10,2,grey)
    if(wall)bar(d,wall.outer/2-2,10.43,-wall.outer-3,1.65,2,grey)
   }
   if(d===start)panel(d-1.03,0,10.44,6.6,1.45,c=>{
    c.fillStyle='#144938';c.fillRect(0,0,1024,256)
    c.textAlign='center';c.fillStyle='white';c.font='bold 110px sans-serif'
    c.fillText('トンネル　'+Math.round((end-start)/10)*10+' m',512,162,974)
   })
  }
 }
}
const deckMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
export function* interchange({track,at,offset,length,net,events,bar,localCourse}){
 if(net?.group||!net&&!localCourse)return
 const hubs=[]
 for(const [m,j] of events){
  if(!j.includes('JCT')||m<offset-260||m>offset+length+260)continue
  const p=at(m-offset)
  if(!net){
   // The five short training runs use a smaller local map and a different origin.
   const node=localCourse.find(a=>a[0]===j)
   if(!node)continue
   hubs.push({p,x:node[1],z:node[2]})
  }else hubs.push({p,x:p.x,z:p.z})
 }
 if(!hubs.length)return
 const vertices=[],colors=[],supports=[],nodes=new Map(),edges=[]
 const nearest=(x,z)=>hubs.find(h=>(h.x-x)**2+(h.z-z)**2<405**2)
 const around=[]
 for(let d=0;d<=length;d+=8)around.push(at(d),at(d,0,0,true))
 function node(h,x,z,level){
  const key=x+','+z
  if(nodes.has(key))return nodes.get(key)
  const p=new V(h.p.x+x-h.x,h.p.y+12+level*7,h.p.z+z-h.z)
  let dist=Infinity,foot
  for(const v of around){
   const r=(p.x-v.x)**2+(p.z-v.z)**2
   if(r<625)p.y=Math.max(p.y,v.y+12)
   if(r<dist){dist=r;foot=v}
  }
  const a={p,dist,foot,links:[],visible:0}
  nodes.set(key,a)
  return a
 }
 let scanned=0
 for(const [x,z,X,Z,order,w,type] of segments){
  if(++scanned%512===0)yield
  if(type===2704)continue
  // The bespoke stacked Goshikizakura Bridge replaces both map traces.
  if(net?.code==="C2"&&Math.min(x,X)<1080&&x>630&&Math.abs(z+9454+.56*(x-908))<44)continue
  const hub=nearest(x,z)
  if(!hub)continue
  const a=node(hub,x,z,order),b=node(hub,X,Z,order)
  a.links.push(b);b.links.push(a)
  edges.push([a,b,w])
 }
 // Blend the height steps between adjacent fragments of the same ramp.
 for(let pass=0;pass<8;pass++){
  for(const a of nodes.values())a.y=(a.p.y*2+a.links.reduce((v,q)=>v+q.p.y,0))/(a.links.length+2)
  for(const a of nodes.values())a.p.y=a.y
 }
 function quad(a,b,c,d,tint){
  const color=new T.Color(tint)
  for(const p of [a,b,c,a,c,d]){vertices.push(p.x,p.y,p.z);colors.push(color.r,color.g,color.b)}
 }
 // Cull whole parallel runs, not individual gaps in an elevated deck.
 const runs=edges.filter(([a,b])=>{
  if(a.dist<110&&b.dist<110)return false
  a.visible++;b.visible++
  return true
 })
 const active=runs.filter(([a,b])=>a.visible+b.visible>2||a.p.distanceTo(b.p)>50)
 for(const [a,b,w] of active){
  if(++scanned%64===0)yield
  const v=b.p.clone().sub(a.p),span=v.length()
  if(span<.5||span>220)continue
  const tangent=v.normalize(),side=tangent.clone().cross(up).normalize()
  // Suppress duplicate centre lines over the playable carriageway.

  const width=w>=3?6.2:w===2?4.3:2.9
  const point=(t,x,y)=>(t?b:a).p.clone().addScaledVector(tangent,t?.66:-.66).addScaledVector(side,x).addScaledVector(up,y)
  const strip=(x,y,u,h,c)=>quad(point(0,x,y),point(1,x,y),point(1,u,h),point(0,u,h),c)
  strip(-width,0,width,0,0x37414a)
  strip(-width,-1.37,width,-1.37,0x495e6c)
  for(const s of [-1,1]){
   strip(s*width,-1.4,s*width,.03,0x627c87)
   strip(s*width,0,s*width,1.1,0xbcc8cb)
   strip(s*width,1.1,s*(width-.26),1.1,0xdce7eb)
   strip(s*(width-.32),.04,s*(width-.45),.04,0xeeeece)
   strip(s*width,-.28,s*width,-.16,0x94aeb7)
  }
  for(const node of [a,b]){
   const end=node.visible===1
   if(!end&&node.dist<370)continue
   const base=node.p.clone()
   if(node.dist<370){
    const away=base.clone().sub(node.foot);away.y=0
    base.addScaledVector(away.normalize(),21-Math.sqrt(node.dist))
    // The cantilever is outside both traffic envelopes.
    if(around.some(q=>(q.x-base.x)**2+(q.z-base.z)**2<120))continue
   }
   if(!supports.every(p=>p.distanceToSquared(base)>(end?95:1120)))continue
   const a={p:base}
   if(end&&node.dist<370){
    const arm=bar(offset,0,0,2.1,1.6,base.distanceTo(node.p)+2,grey)
    arm.position.lerpVectors(base,node.p,.5);arm.lookAt(node.p);arm.position.y-=1.84
   }
   supports.push(a.p)
   const pier=bar(offset,0,0,1.8,a.p.y+12,2.2,grey)
   pier.position.copy(a.p);pier.position.y=(a.p.y-14)/2;pier.lookAt(pier.position.clone().add(side))
   const cap=bar(offset,0,0,2.3,1.42,width*1.9,grey)
   cap.position.copy(a.p);cap.position.y-=1.9;cap.quaternion.copy(pier.quaternion)
  }
 }
 if(!vertices.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 const mesh=new T.Mesh(g,deckMat);mesh.castShadow=mesh.receiveShadow=true;track.add(mesh)
}
