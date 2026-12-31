// Named buildings replace the ordinary LOD mesh, never a second model
// at a nearby district label. All local coordinates below are metres.
import * as T from 'three'
import sites from './frontage-sites.json' with {type:'json'}

export function frontageSite(id){
 return id.startsWith('pt:bldg_')?sites[id.slice(3).replace(/:hongo$/,'')]:undefined
}
const materials=new Map()
function material(site){
 if(materials.has(site))return materials.get(site)
 let map=null
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas')
  c.width=512;c.height=128
  const ctx=c.getContext('2d')
  ctx.fillStyle='#fff';ctx.fillRect(0,0,512,128)
  ctx.fillStyle=['akiba','nihonbashi','akasaka','meguro'].includes(site.kind)?'#ab211c':'#172c38'
  ctx.fillRect(0,0,512,92)
  ctx.fillStyle='#fff';ctx.font='bold 56px sans-serif'
  ctx.textAlign='center';ctx.fillText(site.label,256,65,484)
  map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 }
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.52,map})
 materials.set(site,mat)
 return mat
}

export function frontageMesh(site,lod,ring,base,height,front){
 const {kind,face,glass}=site
 const positions=[],colors=[],uv=[],indices=[]
 const near=lod===0,far=lod===2
 const dark=0x233645,light=0xeeeae1,metal=0x859499
 function vertex([x,z],h,color,u=.5,v=.12){
  positions.push(x,base+h,z)
  colors.push(color.r,color.g,color.b)
  uv.push(u,v)
 }
 function cap(path,y,c){
  const k=positions.length/3,color=new T.Color(c)
  for(const p of path)vertex(p,y,color)
  for(const [i,j,l] of T.ShapeUtils.triangulateShape(path.map(([x,z])=>new T.Vector2(x,z)),[]))
   indices.push(k+i,k+l,k+j)
 }
 function panel(a,b,y,h,c,letter=false){
  const k=positions.length/3,color=new T.Color(c)
  const [u,v,X,Y]=letter?[.99,.30,.01,.99]:[.5,.12,.5,.12]
  vertex(a,y,color,u,v);vertex(b,y,color,X,v)
  vertex(b,y+h,color,X,Y);vertex(a,y+h,color,u,Y)
  indices.push(k,k+3,k+2,k,k+2,k+1)
 }
 function edges(path,fn){
  for(let i=0;i<path.length;i++){
   const a=path[i],b=path[(i+1)%path.length],dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz)
   if(w<.02)continue
   const pt=(s,d=0)=>[a[0]+(dx*s+dz*d)/w,a[1]+(dz*s-dx*d)/w]
   const strip=(y,h,d,c,start=0,end=w,sign=false)=>panel(pt(start,d),pt(end,d),y,h,c,sign)
   fn({a,b,w,pt,strip})
  }
 }
 function volume(path,y,h,c,top=c){
  edges(path,({a,b})=>panel(a,b,y,h,c))
  cap(path,y+h,top)
 }
 function oval(x,z,w,d,n=near?36:far?12:24){
  return Array.from({length:n},(_,i)=>{
   const t=i*2*Math.PI/n
   return [x+w*Math.cos(t),z+d*Math.sin(t)]
  })
 }
 const center=new T.Box2().setFromPoints(ring.map(p=>new T.Vector2(...p))).getCenter(new T.Vector2())
 const podium={mori:23,ark:17,police:65}[kind]??height
 volume(ring,-3,podium+3,far?glass:face,metal)
 if(kind==='mori'){
  // The tower rises above a much wider irregular shopping podium.
  const x=center.x-12,z=center.y-26
  const shell=oval(x,z,43,41)
  volume(shell,podium,height-podium-8,glass)
  volume(oval(x,z,39,37),height-8,8,metal)
  if(!far)edges(shell,({pt,w,strip})=>{
   for(let y=podium+2;y<height-9;y+=near?4:8)strip(y,.55,.18,0xa1bdca)
   strip(podium,height-podium-8,.25,light,0,.35)
   const a=pt(0,.25),b=pt(0,1.2)
   if(near)panel(a,b,podium,height-podium-8,metal)
  })
  for(const s of [-1,1])volume(oval(x+s*31,z-16,10,13,16),podium,height-podium-3,0x819eac)
 }else if(kind==='ark'||kind==='police'){
  const ark=kind==='ark',x=center.x-(ark?51:0),z=center.y+(ark?63:0)
  const outline=ark?[[-29,-20],[29,-20],[29,20],[-29,20]].map(([u,v])=>[x+.56*u-.83*v,z+.83*u+.56*v]):oval(x,z,7,7,12)
  if(ark){
   volume(outline,podium,height-podium,glass,metal)
   edges(outline,({strip,w})=>{
    if(!far)for(let u=0;u<w;u+=near?1.65:3.3)strip(podium,height-podium,.25,face,u,u+.38)
    strip(height-5,5,.4,light)
    strip(podium,height-podium,.6,metal,w/2-1.5,w/2+1.5)
   })
  }else{
   for(const s of [-1,1]){
    const shaft=oval(x+s*21,z,4,4,12)
    volume(shaft,podium,33,steelColor(s))
    for(let h=70;h<99;h+=5)volume(oval(x+s*21,z,6,6,12),h,1.3,metal)
    volume(oval(x+s*21,z,.7,.7,8),98,height-98,steelColor(s))
   }
  }
 }
 function steelColor(side){return side===1?0xae4638:0x5a6871}
 if(!far){
  let best,score=-Infinity
  edges(ring,({w,pt,strip})=>{
   const [mx,mz]=pt(w/2),[nx,nz]=pt(w/2,1)
   const facing=((front.x-mx)*(nx-mx)+(front.z-mz)*(nz-mz))/Math.max(.1,Math.hypot(front.x-mx,front.z-mz))
   const rank=facing*Math.min(w,36)-Math.hypot(mx-front.x,mz-front.z)*.09
   if(w>7&&rank>score){best={w,pt,strip};score=rank}
   strip(0,4.9,.04,dark)
   strip(4.9,.46,.45,light)
   if(near)for(let j=0;j<w;j+=3)strip(0,4.9,.15,metal,j,Math.min(w,j+.17))
   if(kind==='art'){
    // Vertical fins follow a wave rather than a flat sheet of glass.
    const n=Math.ceil(w/(near?1.4:3))
    const wave=t=>pt(t*w,.25+1.65*Math.sin(Math.PI*t)**2*(1+.55*Math.sin(t*w*.24)))
    for(let i=0;i<n;i++){
     const a=wave(i/n),b=wave((i+1)/n)
     panel(a,b,0,podium-.7,glass)
     panel(a,pt(i*w/n,0),0,podium-.7,light)
     for(let y=4;y<podium;y+=3.2)panel(a,b,y,.25,face)
    }
   }else if(kind==='keika'||kind==='craft'){
    const craft=kind==='craft'
    const bays=Math.max(1,Math.round(w/(craft?7:6)))
    for(let y=6;y+2.75<podium-1;y+=4.1){
     strip(y,2.75,.09,glass)
     if(near)for(let j=1.5;j<w;j+=1.5)strip(y,2.75,.16,metal,j,Math.min(w,j+.1))
     strip(y-.35,.35,craft?.28:.95,light)
     if(!craft)strip(y+.62,.12,.98,metal)
    }
    for(let i=0;i<bays;i++){
     const x=i*w/bays
     strip(5.36,podium-5.36,.38,face,x,Math.min(w,x+.68))
    }
    if(craft&&w>24){
     const l=w*.36,r=w*.64
     strip(podium-15,14,.52,glass,l,r)
     for(let j=l;j<r;j+=1.7)strip(podium-15,14,.63,light,j,Math.min(r,j+.16))
     strip(podium-1,.66,1.1,dark,l-.8,r+.8)
    }
   }else if(kind==='hiroo'||kind==='okubo'){
    const hiroo=kind==='hiroo'
    for(let y=6;y+1.7<podium-2;y+=hiroo?4.1:3.8){
     strip(y,hiroo?1.7:1.28,.08,glass,w*.07,w*.93)
     strip(y-.22,.22,.24,light)
     if(near)for(let j=w*.07;j<w*.93;j+=2.25)
      strip(y,1.7,.15,face,j,Math.min(w,j+.22))
    }
    if(w>10){
     const left=w*(hiroo?.56:.68)
     strip(5.36,podium-5.36,.33,face,left,left+w*.18)
     if(!hiroo)for(let y=8;y+1.2<podium-3;y+=3.8)
      strip(y,1.2,.38,glass,left+w*.05,left+w*.13)
    }
   }else if(kind==='toc'){
    // Continuous brick spandrels and pale mullions across the wholesale floors.
    for(let y=6;y+2.6<podium-3;y+=4){
     strip(y,2.6,.08,glass)
     strip(y-.22,.24,.31,light)
     if(near)for(let j=1.5;j<w;j+=1.5)strip(y,2.6,.18,dark,j,Math.min(w,j+.09))
    }
    for(let j=0;j<w;j+=7.5)strip(5.4,podium-5.4,.32,light,j,Math.min(w,j+.36))
    strip(11,1.1,.56,face)
   }else if(['nihonbashi','akasaka','meguro'].includes(kind)){
    const meguro=kind==='meguro',continuous=kind==='akasaka'
    const count=Math.max(1,Math.round(w/(meguro?8:6)))
    for(let y=6;y+2.4<podium;y+=meguro?4.1:3.85){
     strip(y,continuous?1.65:2.32,.08,glass)
     if(!continuous)for(let j=0;j<count;j++){
      const x=j*w/count
      strip(y,2.32,.19,face,x,Math.min(w,x+(meguro?1:.5)))
     }
     if(near)for(let j=1.5;j<w;j+=1.5)strip(y,continuous?1.65:2.32,.15,metal,j,Math.min(w,j+.1))
     if(meguro||continuous)strip(y-.36,.36,meguro?.86:.42,light)
    }
    strip(4.65,.22,.48,0xc63523)
   }else if(kind==='akiba'){
    strip(6,31,.12,dark)
    const palette=[0xc9422e,0x275174,0xe2e1d9,0x9e2f2b,0x2c343f]
    const n=Math.floor(w/6)
    for(let j=0;j<n;j++){
     const l=j*w/n+.35,r=(j+1)*w/n-.35
     strip(9,25,.23,palette[j%5],l,r)
     for(let h=10;h<33;h+=4)strip(h,1.25,.31,j%5===2?dark:light,l+.5,r-.5)
    }
    if(near)for(let j=0;j<w;j+=1.8)strip(38,19,.25,metal,j,j+.26)
   }else if(kind==='laforet'){
    strip(5,3,.12,glass)
    strip(10,15,.1,light)
    strip(30,1,.24,metal)
    if(w>12)strip(12,11,.28,0x925862,w*.17,w*.82)
   }else if(kind==='momat'){
    strip(5,3,.1,glass);strip(8,3,.22,0xb6aa95)
    strip(11,4,.18,dark);strip(15,8,.2,light)
    strip(22,.85,.38,metal)
   }else{
    const pitch=kind==='university'||kind==='gallery'?3.7:4.2
    for(let y=6;y+pitch*.58<podium;y+=pitch){
     strip(y,pitch*.58,.08,glass)
     strip(y-.25,.26,.23,metal)
    }
    if(kind==='seven')strip(podium-9,8,.17,metal)
    const spacing=kind==='kogei'?1.6:3.3
    if(near||kind==='university')for(let j=0;j<w;j+=spacing)
     strip(5.4,podium-5.4,.28,face,j,Math.min(w,j+(kind==='university'?1.6:.27)))
   }
  })
  if(best){
   const {w,strip,pt}=best,span=Math.min(w*.94,24),l=(w-span)/2,r=w-l
   const height=kind==='akiba'?4:2.3
   const signBase=kind==='toc'?podium-height-.15:kind==='art'?6:5.5
   strip(signBase,height,kind==='art'?3.1:.62,0xffffff,l,r,true)
   if(near){
    const canopy=[pt(l,.12),pt(r,.12),pt(r,3),pt(l,3)]
    volume(canopy,4.38,.44,metal,light)
    for(const x of [l+.45,r-.45])volume(oval(...pt(x,2.55),.21,.21,6),0,4.38,light)
    strip(0,4,.16,glass,l,r)
    for(let x=l;x<r;x+=1.65)strip(0,4,.24,light,x,x+.1)
    strip(3.88,.15,.28,0xffebb2,l,r)
   }
  }
 }
 const g=new T.BufferGeometry()
 for(const [name,array,size] of [['position',positions,3],['color',colors,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(array,size))
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
 const mesh=new T.Mesh(g,material(site))
 mesh.name=site.label
 mesh.castShadow=near;mesh.receiveShadow=true
 return mesh
}
