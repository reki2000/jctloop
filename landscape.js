import {reserved,hill} from './korakuen.js'
import {forecourts} from './forecourt.js'
import {verge,randomStreet} from './street-detail.js'
import {hasFrontage,streetBuildings,nearRamp} from './street-buildings.js'
import {elevation} from './routes.js'
import {mapped,terrain} from './relief.js'
import {shoreline} from './coast.js'
import * as T from 'three'
import {add,flat,tex,cube} from './kit.js'
import {cell} from './city-map.js'
import {overlapsLandmark} from './landmark-data.js'
import {lowerDeck,rotaryEntry} from './hakozaki.js'
import {crossSection} from './ramp-traffic.js'
import {carriageway} from './cross-section.js'
import {waterways} from './rivers.js'
import {park,crown,leaves,bark,palette} from './kitanomaru.js'
import {tunnelStages} from './structures.js'
import {roadside} from './waterfront.js'
import {tomeiScenery} from './tomei.js'
import {tokaiScenery,hakataStation} from './tokai-scenery.js'
import {countryside,isCountry} from './countryside.js'
import {foliageTiles} from './scenery-batch.js'
import {roadMat,lanePaint} from './surfaces.js'
import {blocks} from './blocks.js'
import {raise,buildings,frames} from './town.js'
import {buildingLayer} from './building-lod.js'
import {footprint} from './plateau.js'
import {ridge,hills,pine,green,lining,ivory,navy,slate,white,red,maroon,railWhite} from './scenery-materials.js'
const {sin}=Math

// Everything beside the road. Models are collected by material and turned
// into instanced meshes at the end.
export function* landscape(plan,offset,west,bridge,events,net,towers,reverse=false,fork=null,hakoAccess=null){
 const {track,at,align,L,widen,layout,ranges,ramps,rotaryPlate,alternatePoint,foliage}=plan

 const local=d=>d-offset, nearby=(d,r=1300)=>d>offset-r&&d<offset+L+r
 const groups=new Map()
 // Batch repeated scenery by material to keep long stretches cheap.
 function model(geometry,material){
   const m=new T.Object3D()
   if(!groups.has(material))groups.set(material,{geometry,items:[]})
   groups.get(material).items.push(m)
   return m
 }
 function mountain(d,x,height,r,mat){
   let m=model(mat===pine?hills:ridge,mat);m.position.copy(at(local(d),x,height/2-20));m.scale.set(r,height,r);return m
 }
 function beam(a,b,width,mat){
   let m=model(cube,mat);m.scale.set(width,width,a.distanceTo(b));m.position.lerpVectors(a,b,.5);m.lookAt(b)
 }
 // Samples of a connecting ramp lie up to 30 m apart, so parts that follow
 // one another along the road need stretching to meet.
 const stretch=d=>Math.max(1,at(d+6).distanceTo(at(d-6))/12)
 function bar(d,x,y,w,h,z,mat){let m=model(cube,mat);m.scale.set(w,h,z<7?z:z*stretch(local(d)));align(m,local(d),x,y);return m}
 function panel(d,x,y,w,h,draw){
   const t=tex(1024,256,draw);t.userData.sign=true
   const m=add(new T.PlaneGeometry(w,h),flat(0xffffff,t),track)
   m.material.alphaTest=.3
   align(m,local(d),x,y)
 }
 const random=n=>.5+.5*sin(n*47.682+sin(n*1.31)*509)
 const lots=blocks()
 const layer=plan.street?buildingLayer(track,[buildings,frames]):null
 if(layer)track.userData.buildings=layer
 function apartment(x,base,z,w,h,l){
   if(net&&overlapsLandmark(x,z,w,l))return
   lots.add([[x-w/2,z-l/2],[x+w/2,z-l/2],[x+w/2,z+l/2],[x-w/2,z+l/2]],base,h)
 }
 if(hakoAccess&&nearby(hakoAccess.src.start,300)){
  const gate=hakoAccess.src.start
  for(const ahead of [200,35]){
   const m=gate-ahead
   bar(m,-5.35,3.6,.22,7.2,.22,lining)
   bar(m,-3.6,7.12,4,.2,.21,lining)
   panel(m-.2,-3.6,6.3,6.4,1.55,c=>{
    c.fillStyle='#00613d';c.fillRect(0,0,1024,256)
    c.fillStyle='white';c.font='bold 88px sans-serif';c.textAlign='center'
    c.fillText('↖ 箱崎ロータリー  '+ahead+'m',512,105,970)
    c.font='bold 60px sans-serif';c.fillText('Hakozaki → '+hakoAccess.target[1],512,207,960)
   })
  }
  for(let m=gate-105;m<gate;m+=6)bar(m,-2.66,.035,.18,.025,3.8,ivory)
 }
 if(rotaryPlate||net?.code==='6M'&&nearby(reverse?(net.path.length-1)*25-1050:1050,350)||net?.code==='9'&&nearby(0,350)){
  yield* lowerDeck({model,cube,practice:!!rotaryPlate,plate:rotaryPlate,access:net?.access,over:net?.over,
   paint:{pavement:roadMat,white:lanePaint,grey:lining,blue:navy,amber:ivory,dark:slate}})
 }
 const entry601=rotaryEntry(net)
 if(entry601){
  // Follow the exact cross-section used for the merging vehicle.
  for(let u=1;u<160;u+=2){
   if(u>1&&u%32===1)yield
   const {edge,width,height}=crossSection(u,false)
   const d=entry601-u
   bar(d,edge-width/2,height-.42,width+.12,.8,2.65,roadMat)
   bar(d,edge-width,height+.44,.25,.92,2.65,lining)
   if(u>68)bar(d,edge,height+.44,.25,.92,2.65,lining)
   if(u>50||u%8<4)bar(d,edge-.28,height+.022,.13,.03,2.4,lanePaint)
   if(u>20)bar(d,edge-width+.28,height+.022,.13,.03,2.4,lanePaint)
  }
 }
 if(net?.access){
  const {enter,leave,signs}=net.access
  for(let m=0;m<L;m+=2){
   if(m>=enter&&m<leave-2)continue
   if(m&&m%64===0)yield
   const d=Math.min(m+1,L)
   bar(d,0,-.41,carriageway.access.width,.8,2.45,roadMat)
   for(const side of [-1,1]){
    bar(d,side*carriageway.access.line,.026,.14,.03,2.4,lanePaint)
    bar(d,side*5.16,.45,.35,.96,2.4,lining)
   }
   if(m%8<4)bar(d,0,.025,.13,.03,2.25,white)
  }
  for(const [m,j,e] of signs){
   yield
   const d=m-12
   rotaryPlate(d,0,5.6,7.8,1.65,c=>{
    c.fillStyle=j==='箱崎PA'?'#174cb1':'#00613d';c.fillRect(0,0,512,192)
    c.textAlign='center';c.fillStyle='white';c.font='bold 50px sans-serif';c.fillText(j,256,84,480)
    c.font='bold 32px sans-serif';c.fillText(e,256,148,480)
   },true)
   bar(d,0,6.53,10.6,.3,.32,lining)
   bar(d,5,3.25,.26,6.5,.26,lining)
  }
 }
 yield
 const hasTerrain=west&&(!net||mapped(net.code))
 if(hasTerrain)yield* terrain(plan,!net)
 else if(net||!west)shoreline(track,at,L,net?'network':'local',plan.coast)
 const river=net&&net.code!=='E1'?waterways({track,events,offset,length:L,at,bar,beam,reverse,widen,fork}):()=>false
 const overWater=m=>{
  if(river(m))return true
  if(net?.code==='E2A'&&Math.abs((reverse?plan.total-m:m)-535500)<850)return true
  if(!hasTerrain)return false
  const {x,z}=at(m-offset)
  return elevation(x,z,!net)<0
 }
 if(net?.code==='C1')yield* park({fork,ramps:ramps,offset,length:L,total:(net.path.length-1)*25,reverse,model,bar,beam,at,random,splitActive:!!alternatePoint})
 const banked=yield* countryside(plan,{net,reverse,cube,model,beam,random,overWater})
 const isMountain=west&&(!net||net.code==='E1')
 yield
 if(!isMountain)yield* tunnelStages({ranges,offset,length:L,bar,panel,layout,fork,ramps:ramps,extra:m=>widen(m-offset)})
 yield
 roadside({roads:plan.nearby?.road,model,cube,track,offset,length:L,at,bar,beam,panel,net,reverse,events,random,ramps:ramps,localRainbow:west?0:bridge})
 const isE1=net?.code==='E1'
 yield
 const tokai=west&&(isE1||!net)?tomeiScenery({net,total:plan.total,reverse,offset,length:L,events,at,bar,beam,panel,random}):null
 yield
 if(net&&!isE1){
   const grid=new Map(),visited=new Set()
   // Draw four blocks out, but only test nearby buildings against the road.
   function include(p,other){
    const center=cell(p.x,p.z),radius=visited.has(center)?1:4
    visited.add(center)
    for(let j=-radius;j<=radius;j++)for(let i=-radius;i<=radius;i++){
     const k=cell(p.x+i*100,p.z+j*100)
     if(!grid.has(k))grid.set(k,[])
     if(Math.abs(i)>1||Math.abs(j)>1)continue
     grid.get(k).push(p)
     if(other)grid.get(k).push(other)
    }
   }
   for(let d=0;d<=L;d+=10){
    if(d%500===0)yield
    const p=at(d),other=at(d,0,0,true)
    if(plan.street&&widen(d)>0)include(at(d,-widen(d),0,false,true),at(d,widen(d),0,true,true))
    include(p,other)
   }
   for(const end of plan.street?.ends||[])include(end)
   // The leg not taken is drawn as well, and stays drawn when it is chosen.
   if(fork)for(let i=0;i<Math.min(12,fork.path.length-1);i++)for(const t of [0,.34,.67]){
    const [a,b]=[fork.path[i],fork.path[i+1]],p=new T.Vector3(a[0]+(b[0]-a[0])*t,at(0).y,a[1]+(b[1]-a[1])*t)
    include(p)
   }
   const street=hasFrontage(net.code)&&streetBuildings(net)
   let count=0
   // Keep the guide strip clear. Tie tree pits to route stations between lamps.
   const soil=plan.street&&flat(0x54483b)
   if(plan.street)for(const {tree,d,x,seed} of verge(plan)){
    if(!tree||overWater(offset+d))continue
    const scale=.82+.46*randomStreet(seed+33)
    const spread=.84+.56*randomStreet(Math.floor(seed/160))
    const height=3.65+1.4*scale
    const foot=at(d,x,.16),top=at(d,x,height),joint=at(d,x,2.55+.52*scale)
    bar(offset+d,x,.18,1.28,.04,1.85,soil)
    beam(foot,top,.19*scale,bark)
    for(let i=0;i<4;i++){
     const a=seed+i*2.1,leaf=model(crown,leaves)
     const radius=i===3?0:(.65+.35*randomStreet(a))*spread
     leaf.position.copy(top)
     leaf.position.x+=radius*Math.sin(a)
     leaf.position.z+=radius*Math.cos(a)
     leaf.position.y+=i===3?1.28*scale:randomStreet(a+7)-.5
     leaf.scale.set(1.14*spread,1.53*scale,1.24*spread)
     leaf.userData.tint=palette[Math.floor(randomStreet(a+19)*palette.length)]
     if(i<3)beam(joint,leaf.position,.085*scale,bark)
    }
   }
   const nearby=plan.nearby
   const district=plan.street&&nearby?.korakuen
   const surveyed=layer&&nearby?.plateau
   const occupied=new Map()
   const footprints=surveyed?surveyed.map(({id,value})=>({id,...footprint(value)})):nearby?(nearby.front||[]).map(i=>i.value):street?.sites||[]
   for(const {id,x,z,ring,front,height} of footprints){
    const samples=grid.get(cell(x,z))
    if(!samples||district&&reserved(x,z)||overlapsLandmark(x,z,10,10))continue
    // A ramp may diverge from the reference street.
    if((plan.street||fork)&&samples.some(p=>nearRamp(ring,p)))continue
    if(layer){
     const rise=district?hill(x,z):0
     const keyId=id??'gsi:'+x+','+z
     layer.add(rise?keyId+':hongo':keyId,ring,front.y+rise,height,front)
     const key=cell(x,z)
     if(!occupied.has(key))occupied.set(key,[])
     occupied.get(key).push(ring)
    }else lots.add(ring,front.y,height,front)
    if(++count%128===0)yield
   }
   if(layer)yield* forecourts(plan,occupied)
   const candidates=nearby?(nearby.tower||[]).map(i=>i.value):[...grid.keys()].flatMap(tile=>towers.get(tile)||[])
   for(const [x,z,w,l,h] of candidates){
    const samples=grid.get(cell(x,z))
    if(!samples||district&&reserved(x,z,w,l)||!nearby&&street&&street.nearest(x,z).distance<=90)continue
    if(Math.abs(x-3410)<240&&Math.abs(z+215)<165)continue
    if(samples.some(p=>Math.abs(p.x-x)<w/2+14&&Math.abs(p.z-z)<l/2+14))continue
    if(layer){
     if(overlapsLandmark(x,z,w,l)||overlapsSurvey(occupied,x,z,w,l))continue
     const ring=[[x-w/2,z-l/2],[x+w/2,z-l/2],[x+w/2,z+l/2],[x-w/2,z+l/2]]
     layer.add('tower:'+x+','+z+','+w+','+l+','+h,ring,-14,h)
    }else apartment(x,-14,z,w,h,l)
    if(++count%128===0)yield
   }
   if(!plan.street&&net.group&&count<60)for(let d=0;d<L;d+=65)for(let side of [-1,1]){
    if(overWater(offset+d))continue
    const country=isCountry(net.code),lone=country&&random(d*.77+side)>.18
    const p=at(d,side*((banked(d)?95:42)+random(d)*39))
    if(grid.get(cell(p.x,p.z))?.some(v=>Math.hypot(v.x-p.x,v.z-p.z)<31))continue
    if(net.code==='CA'||net.code==='B'||hasTerrain&&elevation(p.x,p.z)<0)continue
    if(net.group&&p.y>12){
     if(hasTerrain)continue
     // A bend or a ramp may bring the road back towards the slope.
     const foot=at(d,side*100),off=v=>Math.hypot((v.x??v[0])-foot.x,(v.z??v[1])-foot.z)<78
     if(!grid.get(cell(foot.x,foot.z))?.some(off)&&!fork?.path.some(off))mountain(offset+d,side*100,55+random(d)*35,65,green)
     continue
    }
    // Few tall buildings stand among the fields.
    if(lone)continue
    apartment(p.x,p.y-15,p.z,23,22+random(d+side)*(country?24:45),24)
   }
 }
 // Raised one square at a time between the steps of the road.
 for(const _ of raise(lots,track))yield
 if(net?.code==='E3')hakataStation({reverse,offset,L,endAt:plan.total,bar,panel})
 if(tokai)tokaiScenery(plan,{offset,net,reverse,tokai,local,nearby,random,bar,mountain,panel})
 if(west&&bridge&&nearby(bridge,600)){
   for(let z of [-230,230]){
     for(let s of [-1,1])bar(bridge+z,s*7,30,3,99,4,railWhite)
     for(let y of [16,66,76])bar(bridge+z,0,y,15,3,4,railWhite)
     for(let s of [-1,1])beam(at(local(bridge+z),-6*s,18),at(local(bridge+z),6*s,64),.7,railWhite)
   }
   for(let s of [-1,1])for(let j=-460;j<460;j+=20){
     const point=z=>at(local(bridge+z),s*6.4,12+65*Math.pow(Math.min(Math.abs(z),460-Math.abs(z))/230,2))
     beam(point(j),point(j+20),.63,railWhite);beam(point(j),at(local(bridge+j),s*6.4),.13,railWhite)
   }
 }
 for(let [d,jp,,,,,,,,kind] of events)if(d>offset&&d<offset+L&&/JCT/.test(jp)&&kind!=='passing'&&kind!=='choice'){

   bar(d+9,-7.8,1,5,1.25,.25,white)
   for(let j=-2;j<=2;j++)bar(d+8.8,-7.8+j,1,.49,1.22,.15,red).rotateZ(-.4)
   if(west){
     bar(d+9,-7.8,2.4,4,1.12,.2,maroon)
     panel(d+8.84,-7.8,2.4,3.96,.99,c=>{
       c.fillStyle='white';c.textAlign='center';c.font='bold 132px sans-serif';c.fillText('通行止',512,138);c.font='bold 80px Arial';c.fillText('ROAD CLOSED',512,230)
     })
   }
 }
 for(const [mat,{geometry,items}] of groups){
  yield
  if(geometry.userData.far){
   for(const set of foliageTiles(items,geometry,geometry.userData.far,mat)){
    if(set){track.add(set);foliage.push(set)}
    yield
   }
   continue
  }
   const m=new T.InstancedMesh(geometry,mat,items.length)
   for(let i=0;i<items.length;i++){
    if(i&&i%512===0)yield
    items[i].updateMatrix();m.setMatrixAt(i,items[i].matrix)
   }
   track.add(m)
 }
}

// Do not draw the legacy rectangular proxy through a surveyed building.
function overlapsSurvey(occupied,x,z,w,l){
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  for(const ring of occupied.get(cell(x+i*100,z+j*100))||[]){
   if(ring.every(([a])=>a<x-w/2)||ring.every(([a])=>a>x+w/2))continue
   if(ring.every(([,b])=>b<z-l/2)||ring.every(([,b])=>b>z+l/2))continue
   return true
  }
 }
 return false
}
