// A connector occupies the destination's distance grid. Earlier samples
// belong to a different approach. Never interpolate across that boundary.
export function roadOrigin(distance,entry){
 return Math.max(0,Math.floor(distance/3000)*3000-600,(entry?.start??0)-50)
}

// Round only the wrap of a continuous ring. Branches at Edobashi keep
// their separate survey tangents. Keep station indices and lap length.
export function roundSeam(end,start){
 const last=end.length-1,n=5
 const a=end[last-n],b=end[last],c=start[n]
 for(let i=-n+1;i<n;i++){
  const t=(i+n)/(2*n),u=1-t
  const p=a.map((v,k)=>u*u*v+2*u*t*b[k]+t*t*c[k])
  if(i<=0)end[last+i]=p
  if(i>=0)start[i]=p
 }
}

export function renderRoad(p,choice,wrap){
 const leg=choice?.shared?choice.right:choice?.seam?choice.left:null
 if(leg)return p.slice(0,choice.at/25).concat(leg.path.slice(leg.start/25,leg.start/25+25))
 return wrap?p.concat(wrap.slice(1,25)):p
}
