import {carriageway} from './cross-section.js'

// OSM crossing stations; signed stair runs from the left and right landings
// in forward station order. Dimensions are approximations (STREET-ROADS.md).
const showa=[
 [257.5,'銀座東八丁目歩道橋',[-13,14],[-13]],
 [1189.6,'銀座一歩道橋',[-15.5,15.8],[-24.8,14.2]],
 [1688.5,'宝町歩道橋',[13],[13]],
 [2102.6,'江戸橋歩道橋',[-18,13],[-22,14]]
]
export function footbridges({roadCode,origin,total,reverse,L}){
 if(roadCode!=='SHOWA')return []
 const dir=reverse?-1:1
 return showa.map(([m,name,left,right])=>({
  d:(reverse?total-m:m)-origin,name,dir,left,right
 })).filter(({d})=>d>=-36&&d<L+36)
}

export function drawFootbridge(plan,{d,name,dir,left,right}){
 const {at,block,o,piece,plate}=plan
 const mid=carriageway.spacing/2,top=5.94,steel=0x799c9c,rail=0xd6e1dc
 const offset=side=>side<0?-7.7:carriageway.spacing+7.7
 const span=at(d,offset(-1)).distanceTo(at(d,offset(1)))
 block(d,mid,top-.4,span+1.8,.8,2.4,steel)
 for(const s of [-1,1]){
  block(d+s*1.18,mid,top-.72,span+1.8,.12,.12,rail)
  for(const h of [.37,.72,1.15])block(d+s*1.15,mid,top+h,span-1.8,.065,.075,rail)
  const n=Math.ceil((span-1.8)/1.3)
  for(let i=0;i<=n;i++){
   o.position.lerpVectors(at(d+s*1.15,offset(-1),top+.57),at(d+s*1.15,offset(1),top+.57),.9/span+(1-1.8/span)*i/n)
   o.rotation.set(0,0,0);o.scale.set(.07,1.16,.07);piece(rail)
  }
 }
 plate(d-1.24,mid,top-.39,4.9,.72,c=>{
  c.fillStyle='#f3f3eb';c.fillRect(0,0,512,192)
  c.fillStyle='#214d6b';c.font='bold 116px sans-serif';c.textAlign='center'
  c.fillText(name,256,137,480)
 })
 for(const side of [-1,1]){
  const x=offset(side),runs=side*dir<0?left:right
  block(d,x,2.65,.75,4.98,.84,steel)
  block(d,x,.34,1.1,.36,1.2,0xb0aea6)
  block(d,x+side*.84,top+.54,.09,1.08,2.4,rail)
  for(const s of [-1,1]){
   const run=runs.find(r=>Math.sign(r)===s*dir)
   if(!run){
    block(d+s*1.15,x,top+.54,1.8,1.08,.09,rail)
    continue
   }
   const length=Math.abs(run)-1.2
   const station=t=>d+s*(1.2+length*t)
   const height=t=>top-(top-.16)*t
   const steps=34
   for(let i=0;i<steps;i++){
    block(station((i+.5)/steps),x,height(i/steps)-.105,1.74,.21,length/steps+.025,0xc4c1b6)
   }
   for(const edge of [-1,1]){
    const point=(t,h)=>at(station(t),x+edge*.83,height(t)+h)
    for(let i=0;i<=10;i++){
     block(station(i/10),x+edge*.83,height(i/10)+.53,.065,1.12,.065,rail)
     if(!i)continue
     for(const h of [-.1,.55,1.09]){
      const a=point((i-1)/10,h),b=point(i/10,h)
      o.position.lerpVectors(a,b,.5);o.lookAt(b)
      o.scale.set(.09,h<0?.34:.07,a.distanceTo(b)+.02);piece(h<0?steel:rail)
     }
    }
   }
  }
 }
}
