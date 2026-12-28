// Cross-section in metres from the traffic face, positive away from traffic.
// Estimated proportions from the Kosuge (Misato inbound) and Hakozaki photos.
export function parapetBatch(emit){
 const vertices=[],uv=[],colors=[]
 const vertex=emit||function(p,u,v,light){
  vertices.push(p.x,p.y,p.z)
  uv.push(u,v)
  colors.push(light,light,light)
 }
 function* sweep(start,end,point,height,foot,rail){
  if(end<=start)return
  const profile=rail?[[.18,foot],[.18,height],[.32,height],[.32,foot]]:[[0,foot],[0,.17],[.14,height-.055],[.195,height],[.465,height],[.51,height-.045],[.51,foot]]
  const shade=rail?[1,1.28,.72,.46]:[.56,1,1.1,1.23,.94,.74,.43]
  const ring=m=>profile.map(([x,y])=>point(m,x,y))
  const u=i=>rail?(i===0||i===3 ? .68 : .96):Math.max(.06,Math.min(.98,profile[i][1]/height))
  function cap(points,flip){
   for(let i=1;i<profile.length-1;i++){
    for(const k of flip?[0,i+1,i]:[0,i,i+1])
     vertex(points[k],.32+.6*(profile[k][1]-foot)/(height-foot),.1+profile[k][0]/6,.96)
   }
  }
  let a=ring(start)
  cap(a,true)
  for(let m=start;m<end;m+=4){
   if((m-start)%256===0)yield
   const next=Math.min(end,m+4),b=ring(next)
   for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length,c=shade[i]
    vertex(a[i],u(i),m/6,c);vertex(a[j],u(j),m/6,c);vertex(b[j],u(j),next/6,c)
    vertex(a[i],u(i),m/6,c);vertex(b[j],u(j),next/6,c);vertex(b[i],u(i),next/6,c)
   }
   a=b
  }
  cap(a,false)
 }
 function* stages(start,end,point,height=.9,foot=-.43,rails=false){
  yield* sweep(start,end,point,height,foot,false)
  if(rails)for(const y of [1,1.24])yield* sweep(start,end,point,y+.08,y,true)
 }
 function run(...args){for(const _ of stages(...args)){} }
 return {run,stages,vertices,uv,colors}
}
