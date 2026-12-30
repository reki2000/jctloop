import {asset} from './assets.js'
// Compact binary form of the readable files in data/. A packed file is a
// short JSON header (names, landmarks, list lengths) followed by one stream
// of small integers per column. Coordinates change little from one point to
// the next, so differences are stored instead of positions.

// scale: units per metre kept in the file. order: how often each column is
// differenced. Straight roads have almost constant steps, hence 2.
const formats={
 network:{scale:1,order:[2,2,1],split:rows=>[rows.map(({path,...road})=>road),rows.map(r=>r.path)],
  join:(meta,lists)=>meta.map((road,i)=>({...road,path:lists[i]}))},
 // Sorted by 100 m cell. The order inside each cell is kept.
 towers:{scale:1,order:[1,1,0,0,0],split:rows=>[0,[byCell(rows)]],join:(_,[rows])=>rows},
 highways:{scale:1,order:[1,1],split:rows=>[0,rows],join:(_,lists)=>lists},
 // Outline of each building behind its height.
 city:{scale:10,order:[1,1],split:rows=>[rows.map(r=>r[0]),rows.map(r=>pairs(r.slice(1)))],
  join:(heights,lists)=>lists.map((p,i)=>[heights[i],...p.flat()])},
 west:{scale:10,order:[2,2],split:([path,cuts])=>[cuts,[path]],join:(cuts,[path])=>[path,cuts]}
}
export const packed=Object.keys(formats)

const pairs=flat=>Array.from({length:flat.length/2},(_,i)=>flat.slice(2*i,2*i+2))
function byCell(rows){
 const key=v=>Math.floor(v/100)
 return rows.slice().sort((a,b)=>key(a[1])-key(b[1])||key(a[0])-key(b[0]))
}

export function pack(name,data){
 const {scale,order,split}=formats[name],[meta,lists]=split(data),bytes=[]
 order.forEach((depth,column)=>{
  for(const list of lists){
   let last=0,step=0
   for(const row of list){
    const v=Math.round(row[column]*scale)
    if(v/scale!==row[column])throw Error(`${name}: ${row[column]} needs a finer scale`)
    const change=depth?v-last:v
    let n=depth>1?change-step:change
    last=v;step=change
    n=n<0?-2*n-1:2*n
    while(n>127){bytes.push(n%128+128);n=Math.floor(n/128)}
    bytes.push(n)
   }
  }
 })
 const head=new TextEncoder().encode(JSON.stringify([meta,lists.map(l=>l.length)]))
 const file=new Uint8Array(4+head.length+bytes.length)
 new DataView(file.buffer).setUint32(0,head.length)
 file.set(head,4);file.set(bytes,4+head.length)
 return file
}

export function unpack(name,file){
 const {scale,order,join}=formats[name]
 const size=new DataView(file.buffer,file.byteOffset).getUint32(0)
 const [meta,lengths]=JSON.parse(new TextDecoder().decode(file.subarray(4,4+size)))
 const lists=lengths.map(n=>Array.from({length:n},()=>Array(order.length)))
 let at=4+size
 order.forEach((depth,column)=>{
  for(const list of lists){
   let last=0,step=0
   for(const row of list){
    let n=0,unit=1,byte
    do{byte=file[at++];n+=(byte&127)*unit;unit*=128}while(byte>127)
    n=n%2?-(n+1)/2:n/2
    if(depth>1)n=step+=n
    if(depth)n=last+=n
    row[column]=n/scale
   }
  }
 })
 return join(meta,lists)
}

// Files are deflated at build time. Static hosts do not compress them.
export async function load(name){
 const response=await fetch(asset(name+'.bin'))
 if(!response.ok)throw Error(name+'.bin: '+response.status)
 const stream=response.body.pipeThrough(new DecompressionStream('deflate'))
 return unpack(name,new Uint8Array(await new Response(stream).arrayBuffer()))
}
