import * as T from 'three'

// Curved bodywork shared by the passenger cars. A design gives a belt line
// (half width, height, distance), the wheel positions and a roof line. All
// panels are sampled from the same functions, so edges and lamps always meet.
// Distances are in metres. The front faces -Z.
function curve(points){
 const n=points.length,z=points.map(p=>p[2])
 const channel=k=>{
  const v=points.map(p=>p[k]),h=[],d=[],m=[]
  for(let i=0;i<n-1;i++){h.push(z[i+1]-z[i]);d.push((v[i+1]-v[i])/h[i])}
  m.push(d[0])
  for(let i=1;i<n-1;i++)m.push(d[i-1]*d[i]<=0?0:3*(h[i-1]+h[i])/((2*h[i]+h[i-1])/d[i-1]+(h[i]+2*h[i-1])/d[i]))
  m.push(d[n-2])
  return at=>{
   let i=0
   while(i<n-2&&at>z[i+1])i++
   const t=Math.min(1,Math.max(0,(at-z[i])/h[i])),s=1-t
   return v[i]*s*s*(1+2*t)+m[i]*h[i]*t*s*s+v[i+1]*t*t*(3-2*t)-m[i+1]*h[i]*t*t*s
  }
 }
 const x=channel(0),y=channel(1)
 return at=>[x(at),y(at)]
}
const mix=(a,b,t)=>a+(b-a)*t

export function coach(design,emit,quality=1){
 const {rail,wheels,axle,arch,sill=.2,roof,screen,cowl,deck,bow=[.14,.08],tuck=.07,crease=.012,
  crown=.045,flare=.02,pillars=[],nose=.03,panorama=false}=design
 const belt=curve(rail),front=rail[0][2],back=rail.at(-1)[2]
 const ridge=new T.CatmullRomCurve3(roof.map(p=>new T.Vector3(...p)))
 const count=n=>Math.max(2,Math.round(n*quality))
 function patch(kind,columns,rows,f){
  const p=[],index=[],cols=Array.isArray(columns)?columns:Array.from({length:count(columns)+1},(_,i)=>i/count(columns))
  const n=cols.length
  for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
   p.push(...f(cols[i],j/rows))
   if(i&&j){const a=j*n+i;index.push(a-n-1,a-n,a,a-n-1,a,a-1)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setIndex(index);g.computeVertexNormals()
  emit(kind,g.toNonIndexed())
 }
 // Lower edge of the side panel, opened up over each wheel.
 function lower(z){
  let y=sill+Math.max(0,(front+.55-z)*.12)+Math.max(0,(z-back+.55)*.2)
  for(const w of wheels){
   const d=Math.abs(z-w)
   if(d<arch)y=Math.max(y,axle+Math.sqrt(arch*arch-d*d))
  }
  return y
 }
 function width(z,y){
  const [x,top]=belt(z),h=Math.min(1,Math.max(0,(y-sill)/(top-sill)))
  let lip=0
  for(const w of wheels){
   const d=Math.hypot(z-w,y-axle)-arch
   lip=Math.max(lip,Math.exp(-((d/.1)**2)))
  }
  return x-tuck*(1-h)**2.4+crease*Math.sin(h*Math.PI*2)-.045*h**7+flare*lip
 }
 const side=(z,u,s=1,lift=0)=>{
  const y=mix(lower(z),belt(z)[1],u)
  return [s*(width(z,y)+lift),y,z]
 }
 // Station list with both edges of every arch, where the lower line is sharp.
 const stations=[]
 const n=count(44)
 for(let i=0;i<=n;i++){
  const z=mix(front,back,i/n)
  if(!wheels.some(w=>Math.abs(z-w)<arch+.03))stations.push(z)
 }
 const steps=count(12)
 for(const w of wheels){
  stations.push(w-arch-.001,w+arch+.001)
  for(let i=0;i<=steps;i++)stations.push(w-arch*Math.cos(Math.PI*i/steps))
 }
 stations.sort((a,b)=>a-b)
 const round=a=>1-Math.abs(a)**2.4
 function nosePanel(a,u,lift=0,end=0){
  const z=end?back:front,s=end?1:-1,y=mix(lower(z),belt(z)[1],u)
  const bulge=bow[end]*round(a)+nose*Math.sin(Math.PI*u)*(1-a**4)-.05*(1-u)**2*(1-a**4)
  return [a*width(z,y),y,z+s*(bulge+lift)]
 }
 function lid(a,t,end){
  const z=end?mix(back,deck,t):mix(front,cowl,t),s=end?1:-1,[x,y]=belt(z)
  return [a*(x-.045),y+crown*(1-a*a)*Math.min(1,t*3),z+s*bow[end]*round(a)*(1-t)**3]
 }
 function canopy(a,t){
  const p=ridge.getPoint(t),edge=1-a*a
  return [a*p.x,p.y+.045*edge,p.z-.13*edge*(1-t)**3+.07*edge*t**3]
 }
 function window(t,u,s,lift=0){
  const [x,y,z]=canopy(s,t),[X,Y]=belt(Math.min(deck,Math.max(cowl,z)))
  return [mix(x,s*(X-.045),u)+s*(.022*Math.sin(Math.PI*u)+lift),mix(y,Y-.004,u),z]
 }
 const across=t=>t*2-1
 for(const s of [-1,1])patch('paint',stations,7,(z,u)=>side(z,u,s))
 for(const end of [0,1]){
  patch('paint',16,7,(t,u)=>nosePanel(across(t),u,0,end))
  patch('paint',16,end?6:9,(t,u)=>lid(across(t),u,end))
 }
 const parts=[[0,screen[0],'glass'],[screen[0],screen[1],panorama?'glass':'paint'],[screen[1],1,'glass']]
 for(const [a,b,kind] of parts)patch(kind,14,count(9),(t,u)=>canopy(across(t),mix(a,b,u)))
 for(const s of [-1,1]){
  let from=0
  const bands=[]
  for(const [a,b,kind] of [...pillars,[1,1,'glass']]){
   if(a>from)bands.push([from,a,'glass'])
   if(b>a)bands.push([a,b,kind])
   from=b
  }
  for(const [a,b,kind] of bands)patch(kind,Math.max(3,Math.ceil((b-a)*26)),3,(t,u)=>window(mix(a,b,t),u,s))
 }
 function tube(kind,points,r,segments=5){
  const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  emit(kind,new T.TubeGeometry(line,count(points.length*2),r,segments).toNonIndexed())
 }
 const run=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
 for(const s of [-1,1]){
  tube('paint',run(14,t=>canopy(s,t)),.026)
  tube('trim',run(10,t=>window(mix(.03,.97,t),1,s,.004)),.011,4)
 }
 return {side,window,canopy,tube,patch,run,belt,
  // Lamps, grilles and seams lie on the panel they belong to.
  onEnd(kind,end,a,b,low,high,lift=.008){
   patch(kind,Math.max(3,Math.ceil(Math.abs(b-a)*9)),3,(t,u)=>nosePanel(mix(a,b,t),mix(low,high,u),lift,end))
  },
  onSide(kind,s,a,b,low,high,lift=.008){
   patch(kind,Math.max(2,Math.ceil(Math.abs(b-a)*7)),3,(t,u)=>side(mix(a,b,t),mix(low,high,u),s,lift))
  },
  seam(z,s,low=.04,high=.99){patch('trim',1,7,(t,u)=>side(z+(t-.5)*.012,mix(low,high,u),s,.003))},
  lip(kind,w,s,r=.018){
   tube(kind,run(14,t=>{
    const z=w-(arch+.004)*Math.cos(Math.PI*t),y=axle+(arch+.004)*Math.sin(Math.PI*t)
    return [s*(width(z,y)+.002),y,z]
   }),r,5)
  },
  mirror(z,s){
   const [x,y]=belt(z)
   emit('paint',new T.SphereGeometry(1,12,8).scale(.115,.062,.075).translate(s*(x+.085),y+.085,z).toNonIndexed())
   emit('glass',new T.SphereGeometry(1,10,6).scale(.095,.048,.014).translate(s*(x+.085),y+.085,z+.066).toNonIndexed())
   tube('trim',[[s*(x-.05),y-.01,z-.02],[s*(x+.05),y+.05,z]],.018,4)
  }
 }
}
