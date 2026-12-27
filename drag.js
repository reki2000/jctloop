// Drag distance selects a lateral position. The car moves at its normal
// steering speed even when a short swipe finishes between animation frames.
export function dragInput(){
 let id=null,startX,startY,base,scale,target=null,pedal=0
 function cancel(){id=null;target=null;pedal=0}
 return {
  begin(pointer,x,y,lateral,width){
   if(id!==null)return false
   id=pointer;startX=x;startY=y;base=lateral
   scale=Math.min(100,Math.max(58,width*.185))
   target=null;pedal=0
   return true
  },
  move(pointer,x,y){
   if(pointer!==id)return
   const dx=x-startX,dy=y-startY
   const lateral=Math.sign(dx)*Math.max(0,Math.abs(dx)-7)*4/scale
   if(lateral||target!==null)target=base+lateral
   const threshold=pedal?15:28
   pedal=Math.abs(dy)>threshold?-Math.sign(dy):0
  },
  end(pointer){
   if(pointer===id){id=null;pedal=0}
  },
  interrupt(pointer){if(pointer===id)cancel()},
  cancel,
  shift(delta){
   if(id!==null)base+=delta
   if(target!==null)target+=delta
  },
  get pedal(){return pedal},
  steer(x,dt,left,right){
   if(target===null)return null
   const goal=Math.max(left,Math.min(right,target))
   const delta=goal-x,step=5.4*dt
   if(id===null&&Math.abs(delta)<.001)target=null
   return step?Math.max(-1,Math.min(1,delta/step)):0
  }
 }
}

export function shoulderSpeed(v,dt){
 // Shoulder drag must not pin the vehicle at a standstill or override braking.
 return Math.max(Math.min(v,12),v-34*dt)
}
