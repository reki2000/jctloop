// What stands on a flat Tokyo roof, seen from an elevated road. The layout
// follows photographs along the Shuto Expressway: a lift tower against one end
// of the building, plant behind louvres or in rows, tanks on the lift tower,
// a top floor stepped back from the street, hoardings on steel frames, and a
// louvred crown set in from the glass on towers.
export const finish={windows:0,wall:1,louvre:2,plant:3,tank:4,hoarding:5,frame:6}
const fract=v=>v-Math.floor(v)

// The same rule as in the shader of facade.js.
export function buildingKind(seed,height){
  const kind=Math.floor(fract(seed*13.17)*4)
  return height>85&&kind===3?0:kind
}
export function area(ring){
  let sum=0
  ring.forEach(([a,b],i)=>{const [c,d]=ring[(i+1)%ring.length];sum+=a*d-b*c})
  return sum/2
}
// Move every side of a counter-clockwise outline inwards by m metres. Returns
// nothing where the outline is too narrow or too jagged for that.
export function inset(ring,m){
  const n=ring.length,out=[]
  for(let i=0;i<n;i++){
    const [a,b]=ring[(i+n-1)%n],[c,d]=ring[i],[e,f]=ring[(i+1)%n]
    const w=Math.hypot(c-a,d-b),l=Math.hypot(e-c,f-d)
    if(w<.05||l<.05)return
    const nx=-(d-b)/w,nz=(c-a)/w,mx=-(f-d)/l,mz=(e-c)/l
    const k=1+nx*mx+nz*mz
    if(k<.35)return
    out.push([c+m*(nx+mx)/k,d+m*(nz+mz)/k])
  }
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    if((ring[j][0]-ring[i][0])*(out[j][0]-out[i][0])+(ring[j][1]-ring[i][1])*(out[j][1]-out[i][1])<=0)return
  }
  return out
}
export function inside(ring,x,z){
  let odd=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[c,d]=ring[j]
    if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)odd=!odd
  }
  return odd
}
// A rectangle within the outline, along its longest side.
export function deck(ring){
  let ux=1,uz=0,longest=0
  ring.forEach(([a,b],i)=>{
    const [c,d]=ring[(i+1)%ring.length],w=Math.hypot(c-a,d-b)
    if(w>longest){longest=w;ux=(c-a)/w;uz=(d-b)/w}
  })
  const us=ring.map(([x,z])=>x*ux+z*uz),vs=ring.map(([x,z])=>z*ux-x*uz)
  const u0=Math.min(...us),u1=Math.max(...us),v0=Math.min(...vs),v1=Math.max(...vs)
  const cu=(u0+u1)/2,cv=(v0+v1)/2
  const point=(u,v)=>[(cu+u)*ux-(cv+v)*uz,(cu+u)*uz+(cv+v)*ux]
  let w=u1-u0-.8,l=v1-v0-.8
  for(let i=0;i<9&&w>3&&l>3;i++){
    const fits=[-1,-.5,0,.5,1].every(t=>[[t,-1],[t,1],[-1,t],[1,t]].every(([a,b])=>inside(ring,...point(a*w/2,b*l/2))))
    if(fits)return {w,l,box:(u,v,a,b)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>point(u+i*a/2,v+j*b/2))}
    w*=.88;l*=.88
  }
}

// Parts as [outline, height above the roof, height of the part, finish].
export function rooftop(ring,height,seed){
  const site=deck(ring),parts=[]
  if(!site)return parts
  const {w,l,box}=site,kind=buildingKind(seed,height)
  const r=i=>fract(Math.sin(seed*977.1+i*78.233)*43758.5453)
  const put=(u,v,a,b,from,tall,what)=>parts.push([box(u,v,a,b),from,tall,what])
  const mast=(u,v,from,tall)=>put(u,v,.11,.11,from,tall,finish.wall)
  if(height>60){
    // Cooling towers and lift motors of a tower hide behind one tall screen.
    const crown=r(1)<.68&&inset(ring,1.3),tall=2.2+1.3*r(2)
    if(crown){
      parts.push([crown,0,tall,finish.louvre],[inset(ring,1.7)??crown,tall,.8,finish.frame])
      if(r(3)<.5)put((r(4)-.5)*w*.4,0,w*.22,l*.3,tall,1.1,finish.wall)
    }else{
      put(0,0,w*.72,l*.66,0,tall,finish.louvre)
      put((r(4)-.5)*w*.3,0,w*.26,l*.4,tall,1.1,finish.wall)
    }
    mast((r(5)-.5)*w*.3,(r(6)-.5)*l*.3,tall,2.5+2*r(7))
    return parts
  }
  // The top floor steps back where a street limits the height of the front.
  let floor=0,W=w,L=l
  if(kind&&height>14&&height<42&&w>10&&l>8&&r(8)<.12){
    W=w-2.4;L=l-3.2;floor=3
    put(0,0,W,L,0,floor,finish.windows)
  }
  const end=r(9)<.5?-1:1,front=r(10)<.5?-1:1
  const board=!floor&&height>12&&height<42&&w>8&&l>5&&r(11)<.1
  // Up to an eighth of the building area may stand above the height limit.
  let shaft=0
  if(height>13||w*l>90){
    const size=Math.min(w*l/8,46)
    const deep=Math.min(L*.72,Math.max(2.4,Math.sqrt(size)*(.9+.5*r(12)))),wide=Math.min(W*.42,Math.max(2.2,size/deep))
    const u=end*(W/2-wide/2-.2),v=(board?-front:(r(13)<.6?front:0))*(L/2-deep/2-.2),tall=floor?1.3:height>24&&r(14)<.35?2.9:2.2
    shaft=wide
    put(u,v,wide,deep,floor,tall,finish.wall)
    if(r(15)<(kind===1?.3:.12)&&deep>2.5&&!floor){
      put(u,v,1.4,1.4,tall,.25,finish.plant)
      put(u,v,1.8,1.8,tall+.25,1.1,finish.tank)
    }else if(r(16)<.3)mast(u,v,floor+tall,1.5+1.5*r(17))
  }
  const free=W-shaft-2.4,middle=-end*(shaft+.8)/2
  if(free>3){
    if((kind===0||kind===2)&&L>7&&W*L>130)put(middle,0,free*(.55+.3*r(18)),L*(.4+.25*r(19)),floor,1.5+.4*r(20),finish.louvre)
    else{
      const units=Math.max(1,Math.round(Math.min(free,3+7*r(21))/1.35))*1.35,row=board?-front*L*.12:0
      put(middle,row-1.1,units,.85,floor,1.3,finish.plant)
      if(L>7&&r(22)<.55)put(middle,row+1.3,units*.6,.85,floor,1.3,finish.plant)
    }
  }
  if(board){
    const wide=Math.min(w*.8,8),tall=wide*.42,v=front*(l/2-.35)
    put(0,v-front*.45,wide*.96,.7,0,1.2+tall*.94,finish.frame)
    put(0,v,wide,.22,1.2,tall,finish.hoarding)
    put(0,v-front*.17,wide,.1,1.2,tall,finish.wall) // its plain back
  }else if(!floor&&height<45&&r(23)<(kind===1?.55:.25)){
    const rail=inset(ring,.16)
    if(rail)parts.push([rail,1,.75,finish.frame])
  }
  return parts
}
