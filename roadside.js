import {carriageway} from './cross-section.js'
import {add,geometry} from './kit.js'
import {roadMat,lanePaint} from './surfaces.js'
// Emergency lay-bys widen the deck and carry the parapet around them.
// How far an emergency bay widens the road, by distance from its middle.
export const bayWidth=u=>Math.max(0,Math.min(3.8,(46-Math.abs(u))*.19))
export function* layBys({track,at,walls,bays}){
 const width=bayWidth
 for(const d of bays){
  yield
  const ribbon=(mat,edges,from,to,period)=>{
   const points=[],uv=[]
   for(let u=from;u<to;u+=2){
    const [a,b]=edges(u),[c,e]=edges(u+2),h=mat===roadMat?-.012:.014
    const A=at(d+u,a,h),B=at(d+u,b,h),C=at(d+u+2,e,h),D=at(d+u+2,c,h)
    for(const v of [A,B,C,A,C,D])points.push(v.x,v.y,v.z)
    const k=u/period,l=(u+2)/period
    uv.push(a/10,k,b/10,k,e/10,l,a/10,k,e/10,l,c/10,l)
   }
   const g=geometry(points,uv);g.computeVertexNormals()
   add(g,mat,track).receiveShadow=true
  }
  ribbon(roadMat,u=>[-carriageway.half-width(u),-4.3],-46,46,18)
  ribbon(lanePaint,u=>[-4.46-width(u),-4.32-width(u)],-46,46,12)
  yield* walls.stages(-46,46,(u,x,h)=>at(d+u,-carriageway.far.wall-width(u)-x,h),.88,-.48)
 }
}
// Scenic props only. Spacings are anchored to route metres across streamed sections.
export function equipment({widen,origin,length,at,block,events,boards,ramps,layout,plate,code,tubes,fork}){
 const bays=[]
 const reserved=[...boards.map(b=>b.pos),...events.map(e=>e[0])]
 const free=(m,r)=>!reserved.some(p=>Math.abs(p-m)<r)&&!ramps.some(({from,dir})=>Math.abs(m-from-dir*74)<r+120)
 function each(period,start,fn){
  for(let m=start+Math.ceil((origin-start)/period)*period;m<origin+length;m+=period)fn(m-origin,Math.round((m-start)/period))
 }
 function post(d,x,y,w,h,text,bg,fg='#fff'){
  block(d,x,y/2,.09,y,.12,0xadbcc4)
  plate(d,x,y,w,h,c=>{
   c.fillStyle=bg;c.fillRect(0,0,512,192)
   c.fillStyle=c.strokeStyle=fg;c.lineWidth=6;c.strokeRect(6,6,500,180)
   c.font='bold 122px sans-serif';c.textAlign='center';c.fillText(text,256,137,474)
  })
 }
 each(1800,760,(d,i)=>{
  // Beside a fork the outer lane belongs to a ramp.
  if(fork&&d+origin>fork.at-420&&d+origin<fork.at+400)return
  if(!free(d,115)||tubes.some(([a,b])=>d+origin>a-65&&d+origin<b+65)||code==='CA'&&origin+d<9500)return
  bays.push(d);reserved.push(d)
  post(d-52,-5.47,3.45,4.6,1.6,'非常駐車帯','#076a51')
  post(d+14,-8,3,2.8,1.2,'☎ 非常電話','#fff','#07583b')
  block(d+14,-8,1.17,.67,2.28,.83,0xf3a22c)
  block(d+14,-8,1.51,.72,1.1,.88,0x22495a)
  block(d+14,-8,2.32,.9,.16,1,0xefffff)
  for(let j=0;j<4;j++){
   block(d+24,-7.92+j*.8,.56,.33,1.11,.33,0xff551c)
   block(d+24,-7.92+j*.8,.84,.35,.18,.35,0xfff7ec)
  }
 })
 each(4300,1540,d=>{
  if(!free(d,85)||layout(origin+d).x<10)return
  reserved.push(d)
  post(d-165,-5.75,3.3,4.7,1.55,'速度自動取締機','#196496')
  for(const s of [-1,1]){
   block(d,s*5.23,3.1,.26,6.2,.28,0xadbac1)
   block(d,s*carriageway.lane,5.68,.94,.76,1.3,0xbec9d4)
   block(d-.67,s*carriageway.lane,5.62,.71,.53,.07,0x142839)
   block(d-.72,s*carriageway.lane+.19,5.66,.19,.19,.07,0xd94932)
   block(d-.72,s*carriageway.lane-.15,5.65,.22,.22,.07,0x466b79)
  }
  for(const y of [6.1,6.95])block(d,-widen(d)/2,y,10.8+widen(d),.16,.52,0xa6afb9)
  for(let i=-5;i<=5;i++)block(d,i,6.5,.09,1.33,.12,0xbec6d6,(i%2?.82:-.82))
 })
 each(2400,2120,(d,i)=>{
  if(!free(d,125)||layout(origin+d).x<10)return
  reserved.push(d)
  block(d,-5.4,3.6,.37,7.2,.42,0x8d99a7)
  block(d,-1.4,6.72,8.5,2.06,.55,0x30383b)
  const message=['車間距離を十分に','わき見運転注意','早めのライト点灯','全席シートベルト'][i%4]
  plate(d-.32,-1.4,6.72,8.2,1.8,c=>{
   c.fillStyle='#141b20';c.fillRect(0,0,512,192)
   c.fillStyle='#ffac26';c.textAlign='center';c.font='bold 68px sans-serif'
   c.fillText(message,256,119,470)
   c.fillStyle='#0006';for(let j=0;j<192;j+=5)c.fillRect(0,j,512,1)
  })
 })
 each(500,500,(d,i)=>{
  if(free(d,32))post(d,-5.15,1.69,1.18,.53,((origin+d)/1000).toFixed(1),'#166846')
 })
 let last=-500
 each(40,120,d=>{
  if(d<110||d>length-50||d-last<330||!free(d,112))return
  const p=at(d),a=p.clone().sub(at(d-40)).normalize(),b=at(d+40).sub(p).normalize()
  const turn=b.cross(a).y
  if(Math.abs(turn)<.105)return
  last=d
  const s=Math.sign(turn)
  post(d-96,-5.55,3.2,4,1.55,s>0?'右カーブ注意':'左カーブ注意','#ffbe12','#171f2a')
  for(let k=-2;k<=4;k++){
   const z=d+k*15,x=-s*4.87
   block(z,x,1.55,.09,1.5,.09,0x9ca4aa)
   block(z,x,2.03,1.55,1.03,.12,0xffc51b)
   for(const j of [-1,1])block(z-.083,x,2.03+j*.21,.87,.18,.06,0x191919,-j*s*.55)
   block(z,x,2.66,.15,.16,.16,0xff8822)
  }
 })
 return bays
}
