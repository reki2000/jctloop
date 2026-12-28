import * as T from 'three'
import {add} from './kit.js'
import {westDistance} from './routes.js'
import {mountainTunnels} from './mountain-tunnels.js'
import {fuji} from './fuji.js'
import {white,red,maroon,navy,slate,railWhite,green,rock,pine,urban} from './scenery-materials.js'
const {sin}=Math

// Landmarks and terrain between Tokyo and Hakata.
export function tokaiScenery(plan,{offset,net,reverse,tokai,local,nearby,random,bar,mountain,panel}){
 const {track,at,L}=plan,isE1=net?.code==='E1'
 const ref=d=>isE1&&reverse?(net.path.length-1)*25-d:d
 const orientation=isE1&&reverse?-1:1
 // Keep terrain clear of the carriageway even on winding mountain roads.
 let center=[]
 for(let d=0;d<L+30;d+=30)center.push(at(d),at(d,0,0,true))
 function clear(p,r){return center.every(c=>(p.x-c.x)**2+(p.z-c.z)**2>(r+12)**2)}
 for(let d=Math.ceil(offset/95)*95;d<offset+L;d+=95){
   let j=ref(d),city=j<30000||Math.abs(j-345000)<33000||Math.abs(j-512000)<33000||j>1144000
   let sea=tokai.river(d)||Math.abs(j-1055250)<920||Math.abs(j-251000)<650
   if(sea)continue
   for(let s of [-1,1]){
     if(city){
       for(let k=0;k<3;k++){
         let h=22+random(d+k*s)*72,x=s*(45+random(d*s+k)*95)
         if(clear(at(local(d+k*28),x),20))bar(d+k*28,x,h/2-15,25,h,25,urban).rotation.y=0
       }
     }else if(!(j>81200&&j<88000&&s*orientation>0||j>130000&&j<146000&&s*orientation<0)){
       for(let [x,h,r,mat] of [[360,135+95*sin(d*.032),245,rock],[129,55+30*sin(d*.022),90,green]]){
         if(clear(at(local(d),s*x),r))mountain(d,s*x,h,r,mat)
       }
       for(let j=0;j<10;j++){
           let z=d+9*j,x=s*((s>0?35:24)+random(d+j)*16),h=21+random(d-j)*10
           mountain(z,x,h,6,pine);mountain(z,x,h-4,10,pine)
         }
     }
   }
 }
 const fujiD=tokai.station(84000)
 if(nearby(fujiD)){
   fuji(track,at(local(fujiD),orientation*440,-14))
   for(let d=fujiD-1100;d<fujiD+1000;d+=85)if(nearby(d,300)&&clear(at(local(d),150*orientation),99))mountain(d,150*orientation,34+sin(d)*6,99,green)
 }
 // A ship passing the Yui coast, plus fishing boats at Lake Hamana.
 for(let [mark,side] of [[135970,-142],[136410,-235],[250930,120],[251140,-105],[1055450,170]]){
   const d=tokai.station(mark),x=side*orientation
   if(!nearby(d))continue
   bar(d,x,-11,26,7,91,maroon);bar(d,x,-6,25,4,86,navy)
   bar(d+26,x,1,18,12,15,railWhite);bar(d+26,x,4,19,2,16,navy)
   for(let j=0;j<4;j++)bar(d-30+j*12,x,-1,20,7,11,j%2?maroon:slate)
   bar(d+26,x,12,1,13,1,railWhite)
 }
 // Kyoto skyline, tapering white observation tower with red antenna.
 if(nearby(westDistance(485000))){
   const p=at(local(westDistance(485000)),-115)
   function tier(y,r,R,h,mat){
     let o=add(new T.CylinderGeometry(r,R,h,20),mat,track)
     o.position.copy(p);o.position.y+=y
   }
   bar(westDistance(485000),-115,8,51,40,44,urban)
   tier(58,3,12,60,railWhite);tier(90,10,4,6,railWhite)
   tier(96,10,10,6,navy);tier(101,7,10,4,railWhite)
   for(let j=0;j<5;j++)tier(106+j*5,1,1,5,j%2?railWhite:red)
 }
 mountainTunnels(plan,{offset,local,bar,mountain,clear})
 if(westDistance(1155800)-offset<L&&westDistance(1155800)>offset){
   let end=offset+L
   bar(end+25,0,17,138,46,24,urban)
   for(let j=-15;j<=15;j++)bar(end+12.5,j*4.4,17,.45,45,.65,railWhite)
   for(let j=0;j<9;j++)bar(end+12,0,j*4.6,138,.3,.5,slate)
   bar(end+10,0,7,74,1,8,railWhite);bar(end+11,0,11,26,6,1,navy)
   panel(end+10.2,0,11,24,6,c=>{
     c.fillStyle='white';c.font='bold 118px sans-serif';c.textAlign='center';c.fillText('博多駅 HAKATA',512,166,940)
   })
   for(let j=0;j<16;j++)for(let k=0;k<2;k++)bar(end-2+k*.6,j*.6-4.5,.042,.6,.02,.6,(k+j)%2?white:navy)
 }
}
