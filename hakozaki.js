import {carriageway} from './cross-section.js'
// Lower deck based on the posted rotary plan, PA photographs and the
// 6M axis. Dimensions are fitted to the game's 25 m grid.
const R=125/Math.PI,A=137.5,theta=.535
const cos=Math.cos(theta),sin=Math.sin(theta)
function local(d){
 d=(d+800)%800
 if(d<275)return [d-A,-R]
 if(d<400)return [A+R*Math.sin((d-275)/R),-R*Math.cos((d-275)/R)]
 if(d<675)return [A-(d-400),R]
 return [-A-R*Math.sin((d-675)/R),R*Math.cos((d-675)/R)]
}
// Metres below the upper decks. Leaves headroom under inbound Route 6, which
// runs 8 m below the outbound deck here.
const depth=12.8
export function rotaryPoint(d){
 const [x,z]=local(d)
 return [3410+x*cos+z*sin,-215-x*sin+z*cos,-depth/.28]
}
const stops=[
 [60,'601 箱崎入口','601 Hakozaki entry'],
 [145,'6 都心環状線から合流','6 From C1'],
 [235,'604 浜町出口','604 Hamacho exit'],
 [270,'6 向島・7 小松川','6 Mukojima / 7 Komatsugawa'],
 [300,'603 清洲橋出口','603 Kiyosubashi exit'],
 [385,'6 向島方面から合流','6 From Mukojima'],
 [440,'箱崎PA','Hakozaki PA'],
 [505,'604 浜町入口','604 Hamacho entry'],
 [540,'6 都心環状線方面','6 To C1'],
 [575,'9 深川・湾岸線','9 Fukagawa / Bayshore'],
 [610,'9 深川方面から合流','9 From Fukagawa'],
 [665,'602 箱崎出口','602 Hakozaki exit']]
export const rotary={code:'HR',ja:'箱崎ロータリー・一周練習',en:'Hakozaki rotary practice',
 path:Object.freeze(Array.from({length:33},(_,i)=>rotaryPoint(i*25))),ev:[]}
export const rotaryEvents=()=>stops.map(([d,j,e])=>[d,j,e,'sight',null,'下層・右回り一方通行','Lower level · clockwise only'])

// Instanced road furniture. Local x runs northeast along the Mukojima line.
export function* lowerDeck({model,cube,paint,practice,plate,access,over=[]}){
 function block(x,y,z,w,h,l,mat,angle=0){
  const o=model(cube,mat)
  o.position.set(3410+x*cos+z*sin,y-depth,-215-x*sin+z*cos)
  o.rotation.y=theta-angle;o.scale.set(w,h,l)
 }
 const {pavement,white,grey,blue,amber,dark}=paint
 for(let d=0;d<800;d+=2){
  if(d&&d%80===0)yield
  const [x,z]=local(d),[u,v]=local(d+2),a=Math.atan2(v-z,u-x)
  const strip=(offset,y,width,height,mat,len=2.5)=>block((x+u)/2-offset*Math.sin(a),y,(z+v)/2+offset*Math.cos(a),len,height,width,mat,a)
  strip(0,-.42,carriageway.access.width,.8,pavement)
  for(const s of [-1,1]){
   if(s===-1&&practice&&(!access||access.leave-access.shift>985)&&d>=90&&d<=162)continue
   if(access){
    const fromEntry=(d+access.shift-access.enter+800)%800
    const pastExit=(d+access.shift-access.leave+800)%800
    if(fromEntry>680||pastExit<120)continue
   }
   if(s===-1&&d>=406&&d<478)continue
   strip(carriageway.access.line*s,.025,.14,.025,white)
   strip(5.15*s,.42,.36,.92,grey)
   if(!(d%10))strip(4.93*s,.73,.1,.18,amber,.28)
  }
  if(d%8<4&&(d<265||d>412&&d<670))strip(0,.025,.14,.02,white)
  if(!(d%40))strip(0,-3.6,3.5,6,dark,2.4)
 }
 // Shared parking apron on the southeast side. Keep the westbound
 // carriageway free; the training lap remains on the rotary.
 block(94,-.41,R+11,74,.8,14,pavement)
 for(let i=0;i<20;i++)if(i<4||i>15)block(72+i*2.8,.03,R+14,.11,.03,5.4,white)
 for(const x of [73.4,76.2,118.2,121]){
  block(x,.72,R+14,1.85,1.42,4.4,grey)
  block(x,1.51,R+14,1.7,.47,2.55,dark)
 }
 // Parallel stopping space, open to the circulation aisle.
 for(const s of [-1,1])block(97.5+s*5,.035,R+13,.16,.04,3.5,white)
 block(97.5,.035,R+14.75,10,.04,.16,white)
 block(97.5,.035,R+11.25,10,.04,.16,white)
 block(58,2,R+12,22,4,10,grey)
 block(58,4.1,R+12,23,.4,11,blue)
 for(let i=0;i<7;i++)block(49+3*i,2,R+6.95,2.6,2,.15,dark)
 if(!practice)return
 // Routes 6 and 9 overhead, on their own alignment.
 for(const {a,b,posts} of over){
  const o=model(cube,grey)
  o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2-.52,(a[2]+b[2])/2)
  o.lookAt(b[0],b[1]-.52,b[2]);o.scale.set(10.8,1,Math.hypot(b[0]-a[0],b[2]-a[2])+.8)
  for(const side of [-1,1]){
   const wall=model(cube,grey)
   wall.position.copy(o.position);wall.quaternion.copy(o.quaternion)
   wall.translateX(side*5.22).translateY(.9);wall.scale.set(.36,.95,o.scale.z)
  }
  if(!posts)continue
  const beam=model(cube,dark)
  beam.position.copy(o.position);beam.quaternion.copy(o.quaternion)
  beam.translateY(-.95);beam.scale.set(14.6,.9,1.7)
  for(const [x,z] of posts){
   const post=model(cube,grey),top=o.position.y-.6,foot=-15
   post.position.set(x,(top+foot)/2,z);post.scale.set(1.5,top-foot,1.5)
  }
  const lamp=model(cube,amber)
  lamp.position.copy(o.position);lamp.quaternion.copy(o.quaternion)
  lamp.translateY(-1.48);lamp.scale.set(1,.16,1)
 }
 // Only the rotary and PA are playable here. Number boards identify the
 // adjoining roads without suggesting that every stub can be entered.
 if(access)return
 for(const [m,j,e] of stops){
  yield
  const pa=m===440
  plate(pa?395:m-10,pa?-4:0,pa?2.7:5.6,pa?2.8:6.9,1.6,c=>{
   c.fillStyle=pa?'#174cb1':'#00613d';c.fillRect(0,0,512,192)
   c.strokeStyle=c.fillStyle='white';c.lineWidth=5;c.strokeRect(5,5,502,182)
   c.textAlign='center';c.font='bold 48px sans-serif';c.fillText(pa?'P 箱崎':j,256,83,480)
   c.font='bold 32px sans-serif';c.fillText(e,256,145,480)
  },true)
  if(!pa){
   const [x,z]=local(m-10),[u,v]=local(m-9),a=Math.atan2(v-z,u-x)
   block(x,6.55,z,.32,.32,10.6,grey,a)
   for(const s of [-1,1])if(s>0||m!==145)block(x-5*s*Math.sin(a),3.25,z+5*s*Math.cos(a),.23,6.5,.23,grey,a)
  }
 }
}

// The short lower-deck apron has no separate deceleration ramp.
// Distances are measured along the same clockwise axis as the gantries.
export function rotaryParking(stop,auto){
 const shift=stop[0]-440,start=403+shift,end=475+shift,bay=stop[0]
 let entry=null,wait=3
 const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
 return {
  stop,
  approach:d=>d>=310+shift&&d<start,
  enter(before,d,x){
   if(entry!==null||before>=start||d<start||!auto&&x> -2.7)return false
   entry=x
   return true
  },
  active:d=>entry!==null&&d>=start&&d<end,
  point(d){
   const x=entry+(-13-entry)*smooth((d-shift-407)/29)+11*smooth((d-shift-444)/27)
   return {x,y:0}
  },
  get parked(){return wait>0&&wait<3},
  // ETA simulation gets an independent countdown, including any remaining dwell.
  predict(d){
   if(d>=end||entry===null&&(!auto||d>=start))return
   return rotarySpeed(wait)
  },
  speed(d,v,dt){
   const state=advance(d,v,dt,wait)
   wait=state.wait
   return state.v
  }
 }
 function advance(d,v,dt,left){
  if(d<start||d>=end)return {v,wait:left}
  if(d>=bay-1e-6&&left>0)return {v:0,wait:Math.max(0,left-dt)}
  const remaining=bay-d
  const limit=left>0?Math.min(remaining/dt,Math.sqrt(4*remaining),4+Math.max(0,416+shift-d)*.34):4
  return {v:Math.min(v,limit),wait:left}
 }
 function rotarySpeed(left){
  return (d,v,dt)=>{
   const state=advance(d,v,dt,left)
   left=state.wait
   return state.v
  }
 }
}

// Only build the 601 approach on itineraries passing its entire taper.
// Rotary chainage wraps once on the connections from Route 9 and Route 6.
export function rotaryEntry(net){
 if(net?.code==='HR')return 160
 const a=net?.access
 if(!a)return null
 const b=960+a.shift
 return a.enter<=b-160&&b+25<a.leave?b:null
}
export function addRotaryEntry(net,cars,d,auto,sizes){
 const b=rotaryEntry(net)
 if(!b||d<b-177||d>b-128||cars.some(c=>c.from601))return
 const [width,length]=sizes[cars.length]
 const cruise=(auto?35:40)/3.6
 cars.push({width,length,d:b-137,x:-2,v:6,cruise,stop:false,from601:true,
  trip:{start:b-160,end:b,a:null,b,gates:[]}})
}
