import {boothAt,crossSection} from './ramp-traffic.js'
import * as T from 'three'
const paint=c=>new T.MeshLambertMaterial({color:c}),lit=c=>new T.MeshBasicMaterial({color:c})
const steel=paint(0xb5c6d3),silver=paint(0xe8f3ff),night=paint(0x284056),red=paint(0xd63b26),blue=paint(0x216b91),gold=paint(0xe69831),glass=paint(0x266074),water=paint(0x14526a)
const ice=lit(0xcdffff),lamp=lit(0xffbb45),signal=lit(0x63ffba),violet=lit(0x6747d3),beacon=lit(0xff3322)

function face(j,e,color='#124e63'){
 return c=>{
  c.fillStyle=color;c.fillRect(0,0,1024,256)
  c.textAlign='center';c.fillStyle='white'
  c.font='bold 126px sans-serif';c.fillText(j,512,139,970)
  c.font='bold 73px Arial';c.fillText(e,512,226,950)
 }
}
export function roadside({offset,length,at,bar,beam,panel,net,reverse,events,random,ramps}){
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
 const code=net?.code
 if(!['CA','B','K5','K3'].includes(code))return
 const total=(net.path.length-1)*25
 const D=m=>reverse?total-m:m
 const X=x=>reverse?-x:x
 const box=(m,x,...args)=>bar(D(m),X(x),...args)
 const P=(m,x,y)=>point(D(m),X(x),y)
 const line=(a,b,w,mat)=>beam(P(...a),P(...b),w,mat)
 if(code==='CA'||code==='B'||code==='K5'){
  for(let i=0;i<13;i++){
   const d=offset+length*i/12
   if(code==='CA'&&D(d)>15000||code==='B'&&(D(d)<11000||D(d)>29000))continue
   const sea=bar(d,0,-12,3400,1,920,water);sea.rotation.set(0,0,0);sea.position.y=-12.5
   for(let k=0;k<45;k++){
    const ripple=bar(d+random(k+i)*320,(random(k*4+i)-.5)*1500,-12,6+random(k)*18,.04,.34,blue)
    ripple.position.y=-11.94
   }
  }
 }
 if(code==='CA'){
  for(let m=240;m<9190;m+=12)if(near(D(m),18)){
   box(m,0,10.25,13,.8,12.4,night)
   for(const s of [-1,1]){
    box(m,s*5.44,3.35,.4,7,12.35,steel)
    box(m,s*5.21,2.1,.05,.33,12.35,blue)
    const roof=box(m,s*4.13,8.18,.45,4.64,12.45,night)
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
 if(code==='B'){
  for(const [mid,span,top] of [[15900,460,118],[19650,510,130]]){
   if(!near(D(mid),1000))continue
   for(const tower of [mid-span/2,mid+span/2]){
    for(const x of [X(-8),X(19)]){
     box(tower,x,top*.46,3.2,top*1.1,5,silver)
     box(tower,x,top+1,.85,.85,.85,beacon)
     for(const side of [-1,1])for(let i=1;i<=15;i++){
      line([tower,x,top-i*2],[tower+side*i*span/31,x,.1],.24,silver)
     }
    }
    for(const y of [18,top-7])box(tower,X(5.5),y,29,3.4,5,silver)
    box(tower,X(5.5),top-9,28,.4,5.2,ice)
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
 if(code==='B'||code==='K5'){
  const mid=code==='B'?17425:total-220
  if(near(D(mid),640))for(let level=0;level<2;level++){
   const center=P(mid,-102,0),r=64+level*19
   const loop=a=>center.clone().add(new T.Vector3(r*Math.cos(a),11+level*7+4*Math.sin(a),r*Math.sin(a)))
   for(let i=0;i<80;i++){
    const a=i*Math.PI/40,p=loop(a),q=loop(a+Math.PI/40)
    const deck=box(mid,0,0,7,1.25,p.distanceTo(q)+.4,steel)
    deck.position.lerpVectors(p,q,.5);deck.lookAt(q)
    for(const s of [-1,1]){
     const rail=box(mid,0,0,.3,.94,deck.scale.z,silver)
     rail.position.copy(deck.position);rail.quaternion.copy(deck.quaternion);rail.translateX(s*3.35);rail.translateY(1)
    }
    if(!(i%8)){
     const pillar=box(mid,0,0,3,p.y+12,3,steel)
     pillar.position.copy(p);pillar.position.y=(p.y-12)/2
    }
   }
  }
 }
}
