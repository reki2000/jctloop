// Photographic references in ROADMAP.md. Distances are game stations.
export const curvePanels={
 kosuUp:{turn:1,start:78,end:194,height:3.05,tint:0x738391,spacing:4},
 hakoUp:{turn:-1,start:65,end:181,height:2.55,tint:0xbac4ca,spacing:8}
}

// Build on the outside of the bend, in the same frame on either side
// of the route switch. Positive depth is into the parapet.
export function curveWall(spec,sample,box){
 const {start,end,height,tint,spacing}=spec
 for(let m=start;m<end;m+=2){
  const p=(depth,y)=>sample(m,depth,y)
  const put=(depth,y,w,h,l,color,tilt=0)=>{
   const center=p(depth,y)
   const aim=sample(m+1,depth,y)
   box(center,aim,w,h,l,color,tilt)
  }
  const rise=height-.85
  put(.24,.85+rise/2,.14,rise,2.05,tint)
  put(.23,height,.21,.09,2.06,0xd2d8dc)
  put(.13,2.34,.1,.06,2.05,0x52616c)
  const post=sample(m-1,.21,.85+rise/2)
  box(post,sample(m,.21,.85+rise/2),.25,rise+.14,.13,0x586671,0)
  if((m-start)%spacing)continue
  put(.10,1.84,.08,.88,1.91,0xf2f1e9)
  // A chevron points down the road. Its projected direction follows
  // the side of the carriageway on which the wall stands.
  for(const sign of [-1,1])put(.045,1.84+sign*.178,.055,.17,1.0,0xb81e20,sign*.39)
  put(.055,2.42,.09,.12,.19,0xffb331)
 }
}
