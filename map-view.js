// span is the ground distance across the shorter edge of the canvas.
// Pan offsets are screen-aligned metres, independent of pixel density.
export const nav={span:4200,heading:false}
export function changeView(view,factor,from,to){
 const old=view.span
 view.span=Math.min(3500000,Math.max(180,old/factor))
 view.x+=to.x*view.span-from.x*old
 view.y+=to.y*view.span-from.y*old
}
export function gestures(canvas,view,render){
 const fingers=new Map()
 function measure(){
  const [a,b=a]=fingers.values(),r=canvas.getBoundingClientRect()
  const size=Math.min(r.width,r.height)
  return {x:((a.clientX+b.clientX-r.width)/2-r.left)/size,
   y:((a.clientY+b.clientY-r.height)/2-r.top)/size,
   gap:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
 }
 canvas.onpointerdown=e=>{
  if(e.button||fingers.size>=2)return
  canvas.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,e)
 }
 canvas.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return
  const a=measure()
  fingers.set(e.pointerId,e)
  const b=measure()
  changeView(view,b.gap/a.gap,a,b)
  render()
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>fingers.delete(e.pointerId)
 canvas.onwheel=e=>{
  e.preventDefault()
  const r=canvas.getBoundingClientRect(),s=Math.min(r.width,r.height)
  const anchor={x:(e.clientX-r.left-r.width/2)/s,y:(e.clientY-r.top-r.height/2)/s}
  changeView(view,Math.exp(-Math.sign(e.deltaY)*.19),anchor,anchor)
  render()
 }
}

// Only include connections available on the current approach. In particular
// the historic Yaesu ramp is absent during the normal closure.
export function nextJunction(choice,pending,d){
 return [choice,...pending].find(f=>f&&f.at>=d)
}
export function exits(fork){
 if(!fork||fork.closed)return []
 return [fork.left,fork.right].filter(Boolean).map(leg=>{
  const start=leg.start/25
  return leg.path.slice(start,start+25)
 })
}
