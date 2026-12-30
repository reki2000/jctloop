import {carriageway} from './cross-section.js'
// Approximate grade-separated envelopes in metres along the reference direction.
// These are visual models, not surveyed deck elevations or lane assignments.
const structures={
 C1:[[3650,4180,5020,5510,7.9,10.9]],
 // Keep the inbound deck below the outbound deck through both Ryogoku
 // connectors. Use the same cross-section where Routes 6 and 7 meet.
 '6M':[[700,1150,2575,3100,-8.3,10.9],[8200,8830,9290,9650,10.5,11.25]],
 '7':[[-250,-125,125,525,-8.3,10.9]],
 C2:[[18500,19125,19625,20250,-8.6,11.25],[23650,24200,25750,26300,8.2,10.9]],
 E1:[[57800,59200,63500,64900,6,-3],[65500,67200,71200,73200,-7,-3],[74000,75500,78500,80100,5,-3]]
}
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
export function decks(code,length,reverse,events){
 const sections=structures[code]||[]
 const joins=events.filter(e=>e[1].includes('JCT')).map(e=>reverse?length-e[0]:e[0])
  .filter(j=>!sections.some(([start,,,end])=>j>=start-240&&j<=end+240))
 return station=>{
  const ref=reverse?length-station:station
  let dy=0,dx=carriageway.spacing
  if(code==='RB')dx+=9*smooth((ref-250)/750)*smooth((3650-ref)/700)
  for(const [a,b,c,d,h,width] of sections){
   if(ref<a||ref>d)continue
   const t=smooth((ref-a)/(b-a))*smooth((d-ref)/(d-c))
   dy+=h*t
   // Reach structural clearance before placing decks above each other.
   dx-=width*(width>0?smooth((t-.82)/.18):t)
  }
  if(!dy)for(const j of joins){
   const u=(ref-j)/240
   if(Math.abs(u)<1){dy=Math.max(dy,2.8*(1-u*u)**2)}
  }
  return {x:dx,own:reverse?dy:0,other:reverse?0:dy}
 }
}
