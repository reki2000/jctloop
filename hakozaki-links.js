import {CatmullRomCurve3,Vector3} from 'three'
import {decks} from './carriageways.js'
import {rotary,rotaryPoint,rotaryEvents} from './hakozaki.js'

export const rotaryEntryStation=275

// Pieces of both decks of Routes 6 and 9 as seen from the lower road, less
// those the path itself runs on. Every second piece stands on two posts
// where nothing passes underneath.
function overhead(roads,path){
 const pieces=[]
 for(const [code,from,to] of [['6M',300,1900],['9',0,900]]){
  const road=roads.find(r=>r.code===code).path,layout=decks(code,(road.length-1)*25,false,[])
  for(const outbound of [true,false]){
   const point=i=>{
    const [x,z,h]=road[i],p=road[Math.max(0,i-1)],q=road[i+1],{x:side,own,other}=layout(i*25)
    const k=(outbound?0:side)/Math.hypot(q[0]-p[0],q[1]-p[1])
    return [x-(q[1]-p[1])*k,h*.28+(outbound?own:other),z+(q[0]-p[0])*k]
   }
   for(let i=from/25;i<to/25;i++)pieces.push({a:point(i),b:point(i+1),i})
  }
 }
 // Test the entire beam against the driven spline. A midpoint check
 // misses the end of a 25 m slab cutting across a curved exit.
 const curve=new CatmullRomCurve3(path.map(([x,z,h])=>new Vector3(x,h*.28,z)))
 const along=curve.getPoints((path.length-1)*10).map(p=>p.toArray())
 for(let i=0;i<800;i+=2){
  const [x,z,h]=rotaryPoint(i)
  along.push([x,h*.28,z])
 }
 const middle=({a,b})=>a.map((v,k)=>(v+b[k])/2)
 const kept=pieces.filter(({a,b})=>{
  const dx=b[0]-a[0],dz=b[2]-a[2],length2=dx*dx+dz*dz
  return !along.some(([x,y,z])=>{
   const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/length2))
   return Math.abs(y-a[1]-t*(b[1]-a[1]))<4.5&&
    Math.hypot(x-a[0]-t*dx,z-a[2]-t*dz)<11.5
  })
 })
 const centres=kept.map(middle)
 for(const [n,p] of kept.entries()){
  if(p.i%2)continue
  const [x,y,z]=centres[n],dx=p.b[0]-p.a[0],dz=p.b[2]-p.a[2],k=6.4/Math.hypot(dx,dz)
  const posts=[-1,1].map(s=>[x-dz*k*s,z+dx*k*s])
  const free=([u,v])=>!along.some(q=>q[1]<y-3&&Math.hypot(q[0]-u,q[2]-v)<14)&&
   !centres.some((c,m)=>m!==n&&c[1]<y-3&&Math.hypot(c[0]-u,c[2]-v)<6.2)
  if(posts.every(free))p.posts=posts
 }
 return kept
}

// Stations on the reference carriageway. The surveyed road is reused up
// to the split and after the merge. Ramp control points are estimates.
export function hakozakiLinks(roads){
 function arm(code,rev,index,offset=0){
  const rid=roads.findIndex(r=>r.code===code),r=roads[rid],n=r.path.length-1
  const start=(rev?n-index:index)*25,layout=decks(code,n*25,rev,[])
  const path=rev?r.path.slice().reverse():r.path.slice()
  const k=start/25
  // The common survey line represents both directions. Carry the
  // returning deck through the join, then taper into the shared grid.
  if(offset){
   const dx=path[k+1][0]-path[k-1][0],dz=path[k+1][1]-path[k-1][1]
   const scale=offset/Math.hypot(dx,dz)
   for(let i=-13;i<14;i++){
    const [x,z,h]=path[k+i]
    const t=Math.max(0,(Math.abs(i)-3)/11),w=scale*(1-t*t*(3-2*t))
    path[k+i]=[x+dz*w,z-dx*w,h]
   }
  }
  const point=i=>{
   const [x,z,h]=path[k+i]
   return [x,z,h+layout(start+i*25).own/.28]
  }
  return {rid,rev,start,point,path,only:true,rotaryLink:true}
 }
 const local=(x,z)=>[3410+x*Math.cos(.535)+z*Math.sin(.535),-215-x*Math.sin(.535)+z*Math.cos(.535)]
 function ramp(a,b,via){
  const c=new CatmullRomCurve3([a,...via,b].map(([x,z])=>new Vector3(x,0,z)))
  const samples=c.getSpacedPoints(Math.round(c.getLength()/25))
  return samples.map(({x,z},i)=>{
   if(i===0)return a
   if(i===samples.length-1)return b
   const t=i/(samples.length-1)
   return [x,z,a[2]+(b[2]-a[2])*t*t*(3-2*t)]
  })
 }
 function connect({code,ja,en,src,first,down},exit){
  const {code:id,dest,station,up}=exit
  const last=station%800+(station%800<first?800:0)
  if(id!==code){
   code+='-'+id
   ja=ja.split(' → ')[0]+' → 箱崎 → '+exit.ja.split(' → ').at(-1)
   en=en.split(' → ')[0]+' → Hakozaki → '+exit.en.split(' → ').at(-1)
  }
  const path=Array.from({length:13},(_,i)=>src.point(i-11))
  path.push(...ramp(path.at(-1),rotaryPoint(first),down).slice(1))
  const enter=(path.length-1)*25,shift=enter-first
  for(let m=first+25;m<=last;m+=25)path.push(rotaryPoint(m))
  const leave=last+shift
  path.push(...ramp(path.at(-1),dest.point(-1),up).slice(1),dest.point(0),dest.point(1),dest.point(2),dest.point(3))
  const merge=(path.length-4)*25
  const signs=[]
  for(const e of rotaryEvents()){
   const m=e[0]+(e[0]<first?800:0)
   if(m>=first&&m<last-20)signs.push([m+shift,...e.slice(1)])
  }
  const target=dest.rid===roads.findIndex(r=>r.code==='9')?['9 深川・湾岸線','9 Fukagawa / Bayshore']:dest.rev?['6 江戸橋・C1','6 Edobashi / C1']:['6 向島・両国','6 Mukojima / Ryogoku']
  signs.push([rotaryEntryStation,'箱崎ロータリーへ','Hakozaki rotary','sight',null,'下層へ','Lower deck'],
   [leave,...target,'sight',null,'本線へ合流','Return to mainline'])
  signs.sort((a,b)=>a[0]-b[0])
  const returnFork={at:merge,only:true,seam:true,left:dest,
   tail:Array.from({length:25},(_,i)=>dest.point(i))}
  return {code,ja,en,path,ev:[],over:overhead(roads,path),access:{src,dest,enter,leave,merge,shift,signs,target,returnFork}}
 }
 function approach(code,ja,en,src,dest,first,station,down,up){
  return {code,ja,en,src,dest,first,station,down,up}
 }
 const arms=[
  approach('HR6','6号下り → 箱崎PA → 9号深川線','Route 6 outbound → PA → Route 9',arm('6M',false,28),arm('9',false,20,14),150,575,
   [local(-215,-61),local(-105,-49),local(-35,-40)], [local(-69,61),local(-80,121),local(-76,237),local(-35,342)]),
  approach('HRC','6号上り → 箱崎PA → 江戸橋','Route 6 inbound → PA → Edobashi',arm('6M',true,66),arm('6M',true,28,14),400,550,
   [local(335,-50),local(278,12),local(205,40)], [local(-94,12),local(-232,0),local(-330,-10)]),
  approach('HR9','9号上り → 箱崎ロータリー → 向島','Route 9 inbound → Rotary → Mukojima',arm('9',true,20),arm('6M',false,66,15),650,1050,
   [local(-87,290),local(-115,184),local(-110,95),local(-92,56)], [local(207,-54),local(320,-88),local(432,-111)])
 ]
 rotary.over=overhead(roads,rotary.path)
 const exits=[arms[2],arms[1],arms[0]]
 return arms.map(arm=>{
  const options=exits.map(exit=>connect(arm,exit))
  for(const r of options)Object.defineProperty(r.access,'options',{value:options})
  return options[exits.indexOf(arm)]
 })
}

// Keep a full interpolation segment and a camera look-ahead on the
// common pavement. Never snap back to an exit that has already passed.
export function canSwitch(current,next,d){
 return !!current?.access&&current!==next&&current.access.src===next?.access?.src&&
  d+40<Math.min(current.access.leave,next.access.leave)
}
