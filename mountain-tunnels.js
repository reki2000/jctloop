import * as T from 'three'
import {add} from './kit.js'
import {surface} from './tunnel-depth.js'
import {wallLining,vault} from './tunnel-lining.js'
import {white,maroon,slate,railWhite,amber,green} from './scenery-materials.js'
const {sin,cos,PI}=Math

// Arched bores of the Tomei and the hillside around their mouths.
export function mountainTunnels({track,at,L,layout,ranges},{offset,local,bar,mountain,clear}){
 for(const [start,end] of ranges){
   if(start>offset+L||end<offset)continue
   // Swept vault with continuous seams, amber lights and a dark portal.
   const from=Math.max(start,offset),to=Math.min(end,offset+L),vertices=[],colors=[],uvs=[]
   const ring=(d,rx,ry)=>Array.from({length:21},(_,i)=>{
     let a=PI*i/20
     return at(local(d),rx*cos(a),3.4+ry*sin(a))
   })
   function band(a,b,shade,v=0,V=1){
     for(let j=0;j<a.length-1;j++){
       const c=new T.Color(shade).multiplyScalar(1-.4*Math.sin(j*.16))
       for(let v of [a[j],a[j+1],b[j],b[j],a[j+1],b[j+1]]){vertices.push(...v.toArray());colors.push(c.r,c.g,c.b)}
       const u=j/10,U=(j+1)/10
       uvs.push(u,v,U,v,u,V,u,V,U,v,U,V)
     }
   }
   for(let d=from;d<to;d+=8){
     let endD=Math.min(to,d+8),span=endD-d,mid=(endD+d)/2
     band(ring(d,5.45,5.8),ring(endD,5.45,5.8),0x6d6e72,d/8,endD/8)
     for(let s of [-1,1]){
       bar(mid,s*5.58,1.65,.32,3.6,span+.1,wallLining)
       bar(mid,s*5.36,2.15,.08,.24,span+.1,maroon)
       bar(mid,s*4.25,6.83,.2,.13,span*.55,amber)
       bar(mid,s*5.35,1.25,.19,.16,.33,white)
     }
   }
   for(let d of [start,end])if(d>=from&&d<=to){
     band(ring(d,5.45,5.8),ring(d,5.72,6.44),0xa2a8b0)
     const step=d===start?1:-1
     const arch=ring(d,5.72,6.44)
     const deck=layout(d),delta=deck.other-deck.own
     const high=12+Math.max(0,delta)
     band(arch,arch.map((_,i)=>at(local(d),5.72*cos(PI*i/20),high)),0x939c98)
     // Close the hillside around both mouths, leaving the actual
     // opposing bore clear even where the carriageways split vertically.
     const wall=(a,b,lo,hi)=>{
      if(b>a)bar(d+step*3.8,(a+b)/2,(lo+hi)/2,b-a,hi-lo,8,slate)
     }
     const foot=Math.min(-15,surface-at(local(d)).y-3)
     wall(-15,-5.72,foot,high)
     wall(5.72,deck.x-5.48,foot,high)
     wall(deck.x+5.48,deck.x+14,foot,high)
     wall(deck.x-5.48,deck.x+5.48,delta+8.3,high)
     wall(deck.x-5.48,deck.x+5.48,foot,delta-.4)
     wall(-5.72,5.72,foot,-.6)
     if(foot< -15||at(local(d)).y>surface+1.8){
      for(const [x,sign] of [[-14,-1],[deck.x+13,1]]){
       const edge=(w,y)=>at(local(d+step*1.5),x+sign*w,y,false,true)
       band([edge(0,foot),edge(16,foot),edge(41,foot)],
            [edge(0,high),edge(16,high*.68),edge(41,foot)],0x425636)
       mountain(d+step*22,x+sign*29,93,27,green)
      }
     }
     for(let s of [-1,1]){
       bar(d,s*5.51,1.3,.44,4.5,2,railWhite)
       const outer=s<0?-21:33
       if(clear(at(local(d),outer+s*8),14))bar(d+4*step,outer+s*8,1,27,20,8,slate)
       const side=s<0?-60:73
       if(clear(at(local(d+16*step),side),37))mountain(d+16*step,side,68,37,green)
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
   add(g,vault,track)
 }
}
