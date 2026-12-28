import {add,geometry} from './kit.js'
import {hasParkingLane} from './rest.js'
import {crossSection} from './ramp-traffic.js'
import {roadMat,lanePaint,cityEntry,ringEntry} from './surfaces.js'

// Entrance, exit and parking ramps beside the main road.
export function* rampDecks({track,origin,L,at,ranges,ramps,events,roadCode,o,piece,block,plate,walls}){
 // A taper grows from the shoulder, then drops away from the deck.
 const parkingBays=events.filter(e=>e[3]==='rest'&&(/^辰巳(第一|第二)PA$/.test(e[1])||hasParkingLane(roadCode,e[1])))
 for(const {from,dir,linked,length,approach} of ramps){
  yield
  const parkingBay=linked&&parkingBays.some(pa=>Math.abs(from+dir*length-pa[0]-145)<1)
  const point=(u,lift,outer)=>{
   const {edge,width,height}=crossSection(u,linked)
   return at(from+dir*u,edge-outer*width,lift+height)
  }
  function band(a,b,y,h,mat,start=0){
   const points=[],uv=[]
   for(let u=start;u<length;u+=4){
    if(parkingBay&&u>=120&&a>=.89)continue
    const next=Math.min(u+4,length)
    const A=point(u,y,a),B=point(u,h,b),C=point(next,h,b),D=point(next,y,a)
    for(const v of [A,B,C,A,C,D])points.push(v.x,v.y,v.z)
    const k=u/18,l=(u+4)/18
    uv.push(0,k,1,k,1,l,0,k,1,l,0,l)
   }
   const g=geometry(points,uv);g.computeVertexNormals()
   const m=add(g,mat,track);m.receiveShadow=true
  }
  band(0,1,-.012,-.012,roadMat)
  if(dir<0&&!linked&&from>=0&&from<L&&!ranges.some(([a,b])=>origin+from>=a&&origin+from-length<=b)){
   // Left-side merge warning outside tunnels.
   const m=from-94
   block(m,-5.22,2.15,.12,4.3,.12,0x7b8791)
   plate(m-.12,-5.22,3.63,1.68,1.68,c=>{
    c.scale(512,192)
    c.translate(.5,.5);c.rotate(Math.PI/4)
    c.fillStyle='#ffca18';c.fillRect(-.34,-.34,.68,.68)
    c.lineWidth=.025;c.strokeStyle='#181b20';c.strokeRect(-.31,-.31,.62,.62)
    c.rotate(-Math.PI/4);c.lineWidth=.07
    c.beginPath();c.moveTo(.035,.27);c.lineTo(.035,-.25)
    c.moveTo(-.15,.17);c.lineTo(-.15,.08);c.lineTo(.035,-.08);c.stroke()
   }).material.alphaTest=.4
  }
  if(dir<0&&!linked&&from>=0&&from<L){
   for(let u=6;u<=54;u+=6)block(from-u,-4.28,.044,.32,.022,2.7,0xf8fbff)
  }
  if(approach)band(.13,.87,.003,.003,approach==='703'?cityEntry:ringEntry,68)
  band(.89,.925,.012,.012,lanePaint)
  band(.08,.115,.012,.012,lanePaint,48)
  // The wall of the main road stops on its own four-metre grid. Reach it.
  const post=dir<0?Math.floor(from/4)*4+4:Math.ceil(from/4)*4-4
  for(const outside of [true,false]){
   const end=outside&&parkingBay?120:length
   yield* walls.stages(outside?-Math.abs(post-from):68,end,(u,x,h)=>{
    const section=crossSection(Math.max(0,u),linked)
    const lateral=section.edge+(outside?-section.width-x:x)
    return at(from+dir*u,lateral,section.height+h)
   },.88,-.48)
  }
  for(let u=12;u<length;u+=12){
   if(parkingBay&&u>=120)continue
   const p=point(u,.78,1)
   o.position.copy(p);o.lookAt(point(u-2,.78,1));o.scale.set(.18,.16,.21);piece(0xffbc36)
  }
 }
 for(const pa of parkingBays){
  const mid=pa[0]+145,points=[],uv=[]
  for(let i=-73.5;i<73.5;i+=3){
   const [A,B,C,D]=[[i,-25],[i,-17],[i+3,-17],[i+3,-25]].map(([m,x])=>at(mid+m,x,-1.655))
   for(const v of [A,B,C,A,C,D])points.push(v.x,v.y,v.z)
   const k=(i+80)/18,l=k+1/6
   uv.push(0,k,1,k,1,l,0,k,1,l,0,l)
  }
  const asphalt=geometry(points,uv);asphalt.computeVertexNormals()
  add(asphalt,roadMat,track).receiveShadow=true
  // Parking apron follows the curved deck between the two tapers.
  for(let i=-72;i<=72;i+=3){
   const m=mid+i
   block(m,-21,-1.85,8.1,.37,3.18,0x525760)
   block(m,-25,-1.19,.28,1,3.15,0xa5acb1)
   block(m,-20.8,-1.64,5.6,.04,.12,0xf0eee8)
   if(i%24===0){
    block(m,-24.6,1.2,.14,5.8,.14,0x79848e)
    block(m,-24.1,4.1,1.2,.16,.45,0xffefc2)
   }
   if(Math.abs(i)===72)block(m,-21,-1.19,8,1,.26,0xa5acb1)
  }
  plate(mid+36,-23,1.2,4.3,1.65,c=>{
   c.fillStyle='#105aa1';c.fillRect(0,0,512,192)
   c.fillStyle='white';c.textAlign='center';c.font='bold 62px sans-serif'
   c.fillText('P  '+pa[1],256,85,475)
   c.font='36px sans-serif';c.fillText(pa[2],256,150)
  })
 }
}
