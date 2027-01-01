// Dampen alternating lateral errors in the sampled map before building
// junctions or slicing the route into streaming windows. Equal curvature
// on adjacent spans needs no correction (unlike averaging positions).
export function smoothRoad(path,limit=.9){
 const n=path.length
 if(n<3)return path
 const length=new Float64Array(n),nx=new Float64Array(n),ny=new Float64Array(n)
 const bend=new Float64Array(n),shift=new Float64Array(n)
 for(let i=1;i<n;i++){
  length[i]=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
 }
 for(let i=1;i<n-1;i++){
  const dx=path[i+1][0]-path[i-1][0],dy=path[i+1][1]-path[i-1][1]
  const span=Math.hypot(dx,dy)
  if(span<1||Math.min(length[i],length[i+1])<1)continue
  nx[i]=-dy/span
  ny[i]=dx/span
 }
 for(let pass=0;pass<12;pass++){
  for(let i=1;i<n-1;i++){
   if(!nx[i]&&!ny[i])continue
   const a=length[i],b=length[i+1]
   // Signed difference to the chord at the original sample station.
   const before=(path[i-1][0]-path[i][0])*nx[i]+(path[i-1][1]-path[i][1])*ny[i]
   const after=(path[i+1][0]-path[i][0])*nx[i]+(path[i+1][1]-path[i][1])*ny[i]
   bend[i]=((before+shift[i-1])*b+(after+shift[i+1])*a)/(a+b)-shift[i]
  }
  for(let i=1;i<n-1;i++){
   const correction=.46*(bend[i]-.5*(bend[i-1]+bend[i+1]))
   shift[i]=Math.max(-limit,Math.min(limit,shift[i]+correction))
  }
 }
 return path.map((p,i)=>{
  if(!shift[i])return p
  const q=p.slice()
  q[0]+=shift[i]*nx[i]
  q[1]+=shift[i]*ny[i]
  return q
 })
}

// An offset sidewalk folds across the inside lane at an abrupt right angle.
// Round just the apex of sharp street corners on the 25 m reference grid.
export function streetLine(path){
 const line=smoothRoad(path)
 return line.map((p,i)=>{
  if(!i||i===line.length-1)return p
  const a=line[i-1],b=line[i+1]
  const x=a[0]-p[0],z=a[1]-p[1],u=b[0]-p[0],v=b[1]-p[1]
  if(x*u+z*v<=-.34*Math.hypot(x,z)*Math.hypot(u,v))return p
  return [p[0]+.25*(x+u),p[1]+.25*(z+v),...p.slice(2)]
 })
}
