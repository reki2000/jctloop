import * as T from 'three'

// The through span shares the upper deck's 25 m stations. The lower
// approach winds around Shibaura before joining under the expressway.
export const lowerOffset=425,deckGap=10
export const railStart=1100,railEnd=2500
export const lowerSpan=[railStart+lowerOffset,railEnd+lowerOffset]

const shell=new T.MeshLambertMaterial({color:0xe1e9ee})
const windowGlass=new T.MeshPhongMaterial({color:0x132c45,shininess:75})
const line=new T.MeshBasicMaterial({color:0x20c9d3})
const headlight=new T.MeshBasicMaterial({color:0xfff7ce})
const rear=new T.MeshBasicMaterial({color:0xff4821})

// Six articulated cars on each guideway. Sample each car separately on
// the bend rather than rotating the entire train about a single pivot.
export function trains(track,point,cube){
 const cars=[]
 for(const side of [-1,1])for(let i=0;i<6;i++){
  const car=new T.Group()
  function box(mat,x,y,z,w,h,l){
   const m=new T.Mesh(cube,mat)
   m.position.set(x,y,z);m.scale.set(w,h,l)
   car.add(m)
  }
  box(shell,0,1.88,0,2.46,2.95,8.65)
  box(windowGlass,0,2.32,0,2.5,1.3,8.68)
  box(line,0,1.43,0,2.51,.25,8.7)
  for(const z of [-3.9,-2,0,2,3.9])box(shell,0,2.3,z,2.52,1.37,.14)
  box(shell,0,3.44,0,1.65,.28,6)
  if(!i||i===5)for(const x of [-.84,.84])box(i?rear:headlight,x,1.1,i?-4.37:4.37,.37,.21,.09)
  track.add(car);cars.push({car,side,i})
 }
 track.userData.trainTime=seconds=>{
  for(const {car,side,i} of cars){
   const progress=(seconds*14+(side>0?380:355))%(railEnd-railStart+105)-i*9.1
   const m=side>0?railStart+progress:railEnd-progress
   car.visible=m>=railStart+5&&m<=railEnd-5
   if(!car.visible)continue
   car.position.copy(point(m,side*2,0))
   car.lookAt(point(m+side*3,side*2,0))
  }
 }
 track.userData.trainTime(0)
}
