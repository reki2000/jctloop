import {asset} from './assets.js'
import {geographic} from './geography.js'

// GSI DEM tiles. A byte stores four times the square root of metres,
// reserving 255 for water. Coastal tiles add one bit per pixel at z12.
export function reliefData(bytes){
 const heights=new Map(),shores=new Map(),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.length)
 for(let i=0;i<bytes.length;){
  const high=view.getUint16(i,true)===12,x=view.getUint16(i+2,true),y=view.getUint16(i+4,true)
  const n=high?8192:65536
  i+=6
  if(i+n>bytes.length)throw Error('Incomplete elevation tile')
  ;(high?shores:heights).set(x*4096+y,bytes.subarray(i,i+n))
  i+=n
 }
 function sample(x,y){
  const tile=heights.get((x>>8)*4096+(y>>8))
  return tile?.[(y&255)*256+(x&255)]??255
 }
 return (x,z,west=false)=>{
  const [lon,lat]=geographic(x,z,west)
  const u=(lon+180)/360*262144,v=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*131072
  const shore=shores.get((u>>6)*4096+(v>>6)),bit=((v*4)&255)*256+((u*4)&255)
  if(shore?shore[bit>>3]&(128>>(bit&7)):sample(u,v)===255)return -1
  const i=Math.floor(u-.5),j=Math.floor(v-.5),dx=u-.5-i,dy=v-.5-j
  const h=b=>b===255?0:b*b/16
  const row=k=>h(sample(i,k))*(1-dx)+h(sample(i+1,k))*dx
  return row(j)*(1-dy)+row(j+1)*dy
 }
}
export async function loadRelief(){
 const response=await fetch(asset('relief.bin'))
 if(!response.ok)throw Error('relief.bin: '+response.status)
 const stream=response.body.pipeThrough(new DecompressionStream('deflate'))
 return reliefData(new Uint8Array(await new Response(stream).arrayBuffer()))
}
