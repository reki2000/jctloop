import {streetLevel,streetHeight} from './street-profile.js'
import {isStreet} from './tokyo-streets.js'
import {upperDeck} from './rainbow-upper.js'
import {pierClear} from './piers.js'
import {viaducts} from './street-viaducts.js'
import {lowerOffset,deckGap,lowerSpan,railStart,railEnd,trains} from './rainbow.js'
import {boothAt,crossSection} from './ramp-traffic.js'
import * as T from 'three'
import {natural} from './grain.js'
import {wallLining,ceiling} from './tunnel-lining.js'
const paint=c=>natural(new T.MeshLambertMaterial({color:c}),'steel'),lit=c=>new T.MeshBasicMaterial({color:c})
const steel=paint(0xb5c6d3),silver=paint(0xe8f3ff),night=paint(0x284056),red=paint(0xd63b26),blue=paint(0x216b91),gold=paint(0xe69831),glass=paint(0x266074)
const ice=lit(0xcdffff),lamp=lit(0xffbb45),signal=lit(0x63ffba),violet=lit(0x6747d3),beacon=lit(0xff3322)

// [station, main span, tower above sea, deck above sea, form, approach]
// The sea plane is 12 m below the network datum. Approach lengths are
// estimates, with a common saddle across Daikoku between the two spans.
export const aquaBore=[240,9190]
export function rainShelters(code,total,reverse,ranges){
 if(code==='RB')return [reverse?[total-lowerSpan[1],total-lowerSpan[0]]:lowerSpan]
 if(code!=='CA')return [...ranges,...viaducts(code,total,reverse)]
 const [a,b]=aquaBore
 return [...ranges,reverse?[total-b,total-a]:[a,b]]
}
export const bridges={
 E2A:[[535500,712,133,65,'suspension',2000]],
 B:[[16500,460,172,61,'twin',1650],[19650,510,180,61,'single',1650]],
 '11':[[1500,570,126,62,'suspension',1450]]
}
export function bridgeElevation(code,m,h){
 if(isStreet(code))return streetHeight(code,m)
 if(code==='RB'){
  const [a,b]=lowerSpan
  const station=Math.max(a,Math.min(b,m))
  const level=bridgeElevation('11',station-lowerOffset,0)-deckGap
  const t=Math.min(1,Math.abs(station-m)/(m<a?a-250:3650-b))
  return level+(streetLevel-level)*t*t*(3-2*t)
 }
 const list=bridges[code]
 if(!list)return h
 let total=0,target=0
 for(const [mid,span,,deck,,run] of list){
  const t=Math.max(0,Math.min(1,(run-Math.abs(mid-m))/(run-span/2)))
  const w=t*t*(3-2*t)
  total+=w;target+=w*(deck-12)
 }
 return h*(1-total)+target
}

function face(j,e,color='#124e63'){
 return c=>{
  c.fillStyle=color;c.fillRect(0,0,1024,256)
  c.textAlign='center';c.fillStyle='white'
  c.font='bold 126px sans-serif';c.fillText(j,512,139,970)
  c.font='bold 73px Arial';c.fillText(e,512,226,950)
 }
}
export function roadside({roads,model,cube,track,offset,length,at,bar,beam,panel,net,reverse,events,random,ramps,localRainbow=0}){
 const near=(d,pad=0)=>d>=offset-pad&&d<offset+length+pad
 const point=(d,x,y)=>at(d-offset,x,y)
 function gate(d,x,y,full,name,etc=false){
  if(!near(d,35))return
  const w=full?10.2:5.35
  bar(d,x,y+5.88,w,.45,7.8,steel)
  bar(d,x,y+5.64,w,.16,7.85,night)
  bar(d,x,y+6.17,w,.16,7.9,ice)
  for(const side of [-1,1]){
   const edge=x+side*(w/2-.39)
   bar(d,edge,y+2.8,.46,5.6,.68,steel)
   bar(d,edge,y+1.32,.92,2.64,2.8,night)
   bar(d,edge,y+1.92,.95,1,2.83,glass)
   bar(d,edge,y+2.62,1.1,.15,3,silver)
   bar(d,edge,y+.21,1.05,.42,8.5,steel)
   for(let z=-3;z<=3;z+=2)bar(d+z,edge,y+.93,.15,.19,.21,lamp)
  }
  for(const lane of full?[-2,2]:[0]){
   bar(d,x+lane,y+5.5,.25,.12,6.9,ice)
   bar(d-3.58,x+lane,y+5.34,3.5,1,.5,violet)
   panel(d-3.86,x+lane,y+5.34,3.45,.95,face(etc?'ETC 専用':full?'ETC':'料金所',etc||full?'20 km/h':'TOLL',etc||full?'#5533ab':'#126343'))
   bar(d-3.88,x+lane-1.54,y+5.33,.18,.62,.06,signal)
  }
  if(full){
   bar(d,0,.2,.54,.4,10,steel)
   for(const z of [-4,3]){
    bar(d+z,0,.94,.32,1.88,.42,gold)
    bar(d+z,0,1.89,.4,.36,.48,night)
    bar(d+z-.25,0,1.9,.22,.12,.04,signal)
   }
   bar(d,0,7.25,8.7,2.1,.3,night)
   panel(d-.17,0,7.25,8.65,2.06,face(name,'TOLL GATE'))
   for(let i=0;i<7;i++)for(const s of [-1,1])bar(d-13-i*6,2*s,.037,3.1,.022,.32,silver)
  }
 }
 for(const [d,j,,kind] of events)if(kind==='toll')gate(d,0,0,true,j)
 for(const {from,dir,toll,linked,etc} of ramps)if(toll){
  const {edge,width,height}=crossSection(boothAt,linked)
  gate(offset+from+dir*boothAt,edge-width/2,height,false,null,etc)
 }
 const lower=net?.code==='RB'
 const expressway=(lower||net?.code==='SHIBA')&&upperDeck(roads,bridgeElevation,mat=>model(cube,mat),steel,silver,night,ice)
 const code=localRainbow||lower?'11':net?.code
 if(!['CA','B','K5','K3','11','E2A'].includes(code))return
 const total=localRainbow?length:(net.path.length-1)*25
 const D=m=>reverse?total-m:m
 const X=x=>reverse?-x:x
 const box=(m,x,y,...args)=>bar(D(m),X(x)+(lower?4.5:0),y+(lower?deckGap:0),...args)
 const P=(m,x,y)=>point(D(m),X(x)+(lower?4.5:0),y+(lower?deckGap:0))
 const line=(a,b,w,mat)=>beam(P(...a),P(...b),w,mat)
 if(code==='CA'){
  for(let m=aquaBore[0];m<aquaBore[1];m+=12)if(near(D(m),18)){
   box(m,0,10.25,13,.8,12.4,ceiling)
   for(const s of [-1,1]){
    box(m,s*5.44,3.35,.4,7,12.35,wallLining)
    box(m,s*5.21,2.1,.05,.33,12.35,blue)
    const roof=box(m,s*4.13,8.18,.45,4.64,12.45,ceiling)
    roof.rotateZ(s*.62)
    box(m,s*4.3,7.22,.34,.13,7.6,m%60?ice:lamp)
    box(m,s*5.21,1.45,.07,.17,1.1,signal)
   }
  }
  if(near(D(9500),750)){
   box(9500,X(-68),-6,117,11,510,steel)
   for(let floor=0;floor<5;floor++){
    box(9500,X(-69),1+floor*4,94,3.9,218,floor>2?glass:night)
    box(9500,X(-69),3+floor*4,99,.63,222,silver)
    box(9500,X(-19),3.4+floor*4,.21,.22,220,ice)
   }
   for(let i=-98;i<=98;i+=14)box(9500+i,X(-20),10,1.2,21,1.3,steel)
   for(const m of [9385,9615])panel(D(m),-56,14,54,12,face('海ほたる','UMIHOTARU  ·  PA'))
   for(let i=0;i<4;i++)box(9480+i*13,X(-66),24,18,5,11,silver)
   for(let i=0;i<2;i++){
    const m=9440+i*30
    box(m,X(-44),34,2,31,2,silver)
    line([m,X(-44),49],[m+22,X(-44),21],1.2,silver)
    box(m,X(-44),50,1,1,1,beacon)
   }
  }
  for(let m=9800;m<14100;m+=95)if(near(D(m)))box(m,0,-7,7,12,4,steel)
 }
 // The carriageway frame already flips on reverse runs. Keep the pylons
 // outside both shoulders and the single cable plane over the median.
 if(bridges[code]){
  for(const [station,span,height,deck,kind] of bridges[code]){
   const mid=localRainbow||station+(lower?lowerOffset:0)
   const top=height-deck
   if(!near(D(mid),code==='11'?1500:1000))continue
   if(code==='11'){
    const shift=mid-1500
    const rail=(m,x,y)=>P(m+shift,X(5.625+x),y-deckGap)
    const part=(m,x,y,...args)=>box(m+shift,X(5.625+x),y-deckGap,...args)
    for(let m=railStart-25;m<railEnd;m+=10){
     if(!near(D(m+shift),60))continue
     if(lower){
      if(!expressway)part(m,0,deckGap-.65,23,1.3,10.4,steel)
      part(m,0,deckGap-1.55,31.7,.55,1.2,silver)
     }else{
      part(m,0,-.65,33,1.1,10.5,night)
      part(m,0,deckGap-1.55,31.7,.9,1.2,silver)
      for(const s of [-1,1])part(m,10*s,.04,.15,.04,5,ice)
     }
     for(const s of [-1,1]){
      part(m,s*2,-.12,3.8,.35,10.4,steel)
      for(const lane of [1,3])part(m,s*lane,.11,.32,.15,10.4,night)
      part(m,s*4,.65,.26,1.3,10.4,silver)
      part(m,s*15,-.2,2,.6,10.4,steel)
      part(m,s*16,.9,.2,1.8,10.4,silver)
      part(m,s*15.6,4.9,.5,10.1,.55,silver)
      beam(rail(m-5,s*15.6,.25),rail(m+5,s*15.6,9),.41,steel)
      part(m,s*12,8,.23,.19,3.8,ice)
     }
    }
    trains(track,rail,cube)
   }
   if(!localRainbow&&!lower)for(const side of [-1,1])for(let delta=span/2+85;delta<1450;delta+=85){
    const m=mid+side*delta
    if(!near(D(m),90)||code==='11'&&Math.abs(m-mid)<1000)continue
    const rise=P(m,0,0).y+12
    if(rise<15)continue
    for(const x of [0,X(11)]){
     if(!pierClear(roads,P(m,x,0),code,m))continue
     const column=box(m,x,-rise/2-1,3.8,rise-2,4,steel)
     column.lookAt(P(m-2,x,0).setY(column.position.y))
     box(m,x,-2,11,1.8,4,silver)
    }
   }
   const left=X(code==='11'?-12:-8),right=X(code==='11'?23:19),center=X(5.5)
   for(const tower of [mid-span/2,mid+span/2]){
    for(const x of [left,right]){
     const h=kind==='single'?12:top
     box(tower,x,(h-deck)/2,3.2,h+deck,5,silver)
     if(kind==='single')line([tower,x,h],[tower,center,58],3.5,silver)
     else box(tower,x,top+.5,.85,1,.85,beacon)
    }
    if(kind==='single'){
     box(tower,center,(top+57)/2,3,top-57,4,silver)
     box(tower,center,top+.5,1,1,1,beacon)
    }else{
     for(const y of [18,top-5])line([tower,left,y],[tower,right,y],3.4,silver)
     line([tower,left,top-7],[tower,right,top-7],.52,ice)
    }
    if(kind!=='suspension')for(const x of kind==='single'?[center]:[left,right]){
     for(const side of [-1,1])for(let i=1;i<=15;i++){
      line([tower,x,top-i*2],[tower+side*i*span/31,x,.1],.28,silver)
     }
    }
   }
   if(kind==='suspension')for(const x of [left,right]){
    const cable=i=>[mid+i*span/40,x,8+(top-8)*(Math.min(Math.abs(i),40-Math.abs(i))/20)**2]
    for(let i=-30;i<30;i++){
     line(cable(i),cable(i+1),.85,silver)
     line(cable(i),[cable(i)[0],x,0],.2,steel)
    }
   }
  }
 }
 if(code==='B'||code==='K3'){
  for(let i=0;i<7;i++){
   const m=code==='B'?12400+i*290:total-1100+i*150
   if(!near(D(m),680))continue
   const x=code==='B'?105:-125
   box(m,x,-7,124,10,220,steel)
   for(const z of [-14,14])for(const s of [-15,15]){
    box(m+z,x+s,22,3,48,3,red)
    box(m+z,x+s,36,3.1,6,3.1,silver)
   }
   box(m,x,47,104,4,32,red)
   box(m,x,60,4,27,4,red)
   line([m,x,73],[m,x+86,47],1.4,silver)
   box(m,x+46,47,82,2,6,red)
   box(m,x,74,1,1,1,beacon)
   for(let k=0;k<40;k++)box(m+32+(k%10)*6,x-44+Math.floor(k/10)*13,1,12,6,5.6,[red,blue,gold,night][(i+k*3)%4])
  }
 }
}
