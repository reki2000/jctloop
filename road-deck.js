import {support} from './piers.js'
import {paving as streetPaving} from './pavement.js'
import {hasFrontage} from './street-buildings.js'
import {streetViaduct} from './street-viaducts.js'
import {isStreet} from './tokyo-streets.js'
import {elevatedJoint} from './joints.js'
import * as T from 'three'
import {flat} from './kit.js'
import {lampPosts,postAt} from './lamp-post.js'
import {carriageway} from './cross-section.js'
import {roadMat,wall,lanePaint} from './surfaces.js'
const {line:edgeLine,lineWidth,half}=carriageway

// Both carriageways: asphalt, edge lines, parapets, joints and girders.
export function* roadDeck(plan){
 const {origin,L,at,layout,widen,shelters,open,fork,split,edge,added,gap,junctionTraits,joints,strip,walls,block,lamps,o,align,track}=plan
 const posts=[]
 // The post faces the traffic beside it, on either side of the road.
 const post=(d,x,y,s)=>{align(o,d,x,y);o.scale.set(1,1,1);if(s<0)o.rotateY(Math.PI);o.updateMatrix();posts.push(o.matrix.clone())}
 yield* strip(-half,0,half,0,roadMat,18)
 if(isStreet(plan.roadCode)){
  streetViaduct(plan)
  const surfaces=hasFrontage(plan.roadCode)&&streetPaving()
  const curb=flat(0x9b9991),paving=flat(0x787976)
  yield* strip(-half,0,half,0,roadMat,18,false,true)
  yield* strip(half,.1,carriageway.spacing-half,.1,curb)
  for(const opposite of [false,true]){
   const side=opposite?1:-1
   for(const edge of [-edgeLine,edgeLine])yield* strip(edge,.02,edge+.12,.02,lanePaint,1,false,opposite)
   yield* strip(side*half,0,side*half,.16,curb,1,false,opposite)
   yield* strip(side*half,.16,side*9,.16,surfaces.walk||paving,surfaces?4:1,false,opposite)
   if(surfaces)yield* strip(side*9,.16,side*42,.16,surfaces.lot,4.125,false,opposite)
   else yield* strip(side*9,.16,side*19,-1.2,paving,1,false,opposite)
   for(let d=Math.ceil(origin/32)*32-origin;d<L;d+=32){
    if(fork&&Math.abs(d-split)<300||open(d))continue
    const x=opposite?carriageway.spacing+6:-6
    post(d,x,.16,side)
    block(d,x,1,.32,1.9,.32,0x55616a)
    if(!surfaces)block(d+12,x,.55,1,.8,5,0x52744a)
   }
  }
  if(posts.length)track.add(lampPosts(posts))
  return
 }
 const concrete=new T.MeshBasicMaterial({map:wall,side:T.DoubleSide})
 for(let s of [-1,1]){
 yield* strip(s*edgeLine,.02,s*(edgeLine+lineWidth),.02,lanePaint)
 // End each solid at an opening instead of bridging across the ramp.
 const face=(m,x,h)=>{
  let u=s*(carriageway.wall+x)
  if(fork&&m>=split)u=edge(m-split,u,fork.side,fork.own)
  else if(s<0)u-=added(m)
  return at(m,u,h)
 }
 let begin=-48
 for(let m=-48;m<L+64;m+=4){
  if(!gap(m,s)&&!(s<0&&open(m+2)))continue
  yield* walls.stages(begin,m,face,.86,-.43,true)
  begin=m+4
 }
 yield
 yield* walls.stages(begin,L+64,face,.86,-.43,true)
 yield* strip(s*carriageway.trim,.23,s*(carriageway.trim+.03),.33,flat(0x62686c))
 }
 if(!plan.oneWay)yield* strip(-half,0,half,0,roadMat,18,false,true)
 // Transverse expansion joints at stable world intervals.
 for(let d=Math.ceil(origin/72)*72-origin;d<L;d+=72){
  if(open(d)||!elevatedJoint(plan,d))continue
  joints.push(d)
  const w=widen(d)
  block(d,-w/2,.012,9.38+w,.017,.14,0x212934)
  block(d+.09,-w/2,.012,9.38+w,.017,.035,0x899398)
 }
 const joist=flat(0x4a5055)
 if(!plan.oneWay){
 for(const side of [-1,1]){
  yield* strip(side*edgeLine,.025,side*(edgeLine+carriageway.far.lineWidth),.025,lanePaint,1,false,true)
  yield* walls.stages(-48,L+64,(m,x,h)=>at(m,side*(carriageway.far.wall+x),h,true),1.05,-.45)
  yield* strip(side*carriageway.far.girder,-.4,side*carriageway.far.girder,-1.15,joist,1,false,true)
 }
 yield* strip(-half,-.42,half,-.42,joist,1,false,true)
 yield* strip(-4.6,-1.14,4.6,-1.14,concrete,8,false,true)
 }
 for(let d=-40;d<L+60;d+=4)for(let s of [-1,1]){
 if(s<0&&(d+40)%400===0)yield
 if(s<0&&added(d)>0)continue
 if(gap(d,s)||s<0&&open(d)||fork&&s===fork.side&&d>=split&&d<split+228)continue
 // A street light takes the place of a rail post.
 const underGate=plan.roadCode==='HU'&&Math.abs(origin+d-1525)<30
 const lit=!underGate&&(d+(s===1?20:0))%40===0
 if(!lit)block(d,s*half,1.05,.11,.55,.14,0x7b8183)
 if(d%12===0)block(d,s*carriageway.delineator,.7,.12,.115,.27,0xffb229)
 if(lit&&!shelters.some(([a,b])=>d+origin>=a&&d+origin<=b)){
 const overhead=layout(origin+d);if(overhead.x<10.7&&overhead.other>overhead.own)continue
 post(d,s*(half+postAt),0,s)
 block(d,s*3.34,8.66,.86,.05,.24,0xfff2bf)
 lamps.push({position:at(d,s*3.34,8.58),w:3.3,h:2.5,color:0xffc175})
 }}
 if(!plan.oneWay)for(let d=(8-origin%8)%8;d<L;d+=8){
  if((d+origin)%400===0)yield
  let profile=layout(origin+d),x=profile.x,y=profile.other-profile.own
  for(let s of [-1,1])block(d,x+s*5,y+1.08,.17,.14,.16,0xffc56a)
  if((d+origin)%40===0){
   if(x>=10.8){
    if(plan.roadCode!=='11'&&!open(d)&&!gap(d,1))support(plan,d,x,y)
   }
   else if(y>6)for(let s of [-1,1])if(!gap(d,s)&&!(junctionTraits.stack==='cover'&&s<0&&Math.abs(d-split)<120))block(d,s*5.6,y/2-1,.62,y,.84,0x8b8d89)
   if((x>10.8||y>0)&&plan.roadCode!=='RB'){post(d,x+5.2,y+.17,1)
   block(d,x+3.37,y+8.83,.86,.05,.24,0xffe8bc)}
  }
 }
 if(posts.length)track.add(lampPosts(posts))
}
