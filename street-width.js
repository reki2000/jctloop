import {carriageway as road} from './cross-section.js'

// Representative MLIT R3 cross sections, in forward station order.
// [carriageway incl. median, median, combined sidewalks]. See STREET-ROADS.md.
// Keep the rendered median constant: wide structural reservations (e.g. the
// Ueno Line) are not extra traffic lanes.
const sections={
 KEI1:[[18,2.2,6],null,[27,1,6]],
 KEI2:[null,[21,1,4],[27.25,2.5,6.6]],
 KOS:[[16.7,.5,9],[32,10,7.6],[30,2.7,11.5]],
 NAKA:[null,[17.4,.3,8.4]],
 SHOWA:[null,[32.5,10.2,11.8]],
 TAMA:[null,[23,3,7]]
}
const median=road.spacing/2,divider=median-road.half
export const walkWidth=4
export const walkEdge=road.half+walkWidth
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
function sample(code,m,n){
 const row=sections[code]?.[n]
 if(!row)return [2*road.half+n*road.laneWidth,walkWidth]
 const [width,centre,walk]=row
 let pavement=(width-centre)/2,side=walk/2
 function blend(amount,w,c,s){
  pavement+=amount*((w-c)/2-pavement)
  side+=amount*(s/2-side)
 }
 if(code==='KEI1'&&n===2&&m>8000)blend(1,34,3,7.6)
 if(code==='KOS'&&n===2&&m>3000)blend(1,31,3.5,8.8)
 if(code==='NAKA')blend(smooth((3100-m)/200),30,5,10)
 if(code==='TAMA')blend(smooth((3425-m)/200),30.75,9.2,8.6)
 return [pavement,side]
}

// Convert the shared lane coordinates to the physical cross section.
// Interpolate alongside the painted lane tapers, including reverse travel.
export function streetSection(code,m,extra){
 const n=extra/road.laneWidth,i=Math.floor(n),t=n-i
 const a=sample(code,m,i),b=sample(code,m,i+1)
 const pavement=a[0]+t*(b[0]-a[0]),side=a[1]+t*(b[1]-a[1])
 return {pavement,side,half:divider+pavement+side,scale:pavement/(2*road.half+extra)}
}
export function streetOffset(section,x){
 const u=x-median,v=Math.abs(u)-divider
 if(v<=0)return u
 const {scale,pavement,side}=section
 const beyond=v-pavement/scale
 const width=beyond<=0?v*scale:pavement+Math.min(beyond,walkWidth)*side/walkWidth+Math.max(0,beyond-walkWidth)
 return Math.sign(u)*(divider+width)
}
