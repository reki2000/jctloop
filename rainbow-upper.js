import * as T from 'three'
import {pierClear} from './piers.js'
import {railStart,railEnd} from './rainbow.js'

// Draw the expressway in its own survey coordinates. The lower road
// loops away from it at Shibaura, so a fixed offset from RB is inadequate.
export function upperDeck(roads,level,box,steel,silver,asphalt,white){
 const road=roads?.find(i=>i.value.code==='11')?.value.road
 if(!road)return false
 const curve=new T.CatmullRomCurve3(road.path.map(([x,z,h],i)=>new T.Vector3(x,level('11',i*25,h*.28),z)))
 const length=(road.path.length-1)*25
 const up=new T.Vector3(0,1,0)
 for(let m=0;m<length;m+=10){
  const a=curve.getPoint(m/length),b=curve.getPoint(Math.min(1,(m+10)/length))
  const axis=b.clone().sub(a),right=axis.clone().cross(up).normalize()
  const center=a.clone().lerp(b,.5).addScaledVector(right,5.625)
  function part(x,y,w,h,l,mat,vertical=false){
   const obj=box(mat)
   obj.position.copy(center).addScaledVector(right,x)
   obj.position.y+=y
   obj.scale.set(w,h,l)
   obj.lookAt(obj.position.clone().add(vertical?axis.clone().setY(0):axis))
  }
  const len=axis.length()+.55
  part(0,-.78,23,1.3,len,steel)
  part(0,-.07,22.6,.14,len,asphalt)
  part(0,.48,.48,1,len,silver)
  for(const side of [-1,1]){
   part(side*11,.58,.38,1.25,len,silver)
   part(side*10,.02,.16,.04,len,white)
   part(side*5.625,.02,.16,.04,4,white)
   part(side*8,-1.68,1.15,.64,len,steel)
  }
  if(m%40||m>=railStart&&m<=railEnd||!pierClear(roads,center,'11',m+5))continue
  const height=center.y+14-2.5
  if(height<1)continue
  part(0,-2.05,19,1.3,3,silver)
  part(0,-2.5-height/2,3,height,3,steel,true)
 }
 return true
}
