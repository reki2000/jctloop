// Four transfer corridors in inner-ring order. C2 enters at Itabashi
// and leaves at Kumanocho, so split the two directions independently.
const orders=['ETVH','TVHE']
const names={E:['江戸橋','辰巳'],T:['竹橋','熊野町'],V:['谷町','大橋'],H:['浜崎橋','有明']}
// Preserve the original bit indices. The two new bits represent
// Horikiri to Itabashi/Kumanocho in each direction.
const plannerMask=0xffff
export const complete=0x3ffff
function expand(mask,viaSix){
 let record=mask&plannerMask
 for(const rev of [0,1]){
  const south=1<<(10+rev*4),east=south<<1,north=1<<(16+rev)
  if(mask&east)record|=north
  if(viaSix){
   record&=~east
   if(mask&south)record|=east
  }
 }
 return record
}
export function migrateRecord(old){return expand(old,false)}
// With a chosen corridor only four junctions per ring are transfer
// points. Credit a combined arc only if both of its halves were driven.
function compress(record,viaSix){
 let mask=record&plannerMask
 for(const rev of [0,1]){
  const south=1<<(10+rev*4),east=south<<1,north=1<<(16+rev)
  if(viaSix){
   if(!(record&east))mask&=~south
   if(record&north)mask|=east
   else mask&=~east
  }else if(!(record&north))mask&=~east
 }
 return mask
}
export function sectors(road,rev){
 const ring=Number(road.code[1])-1
 const order=ring?'TVHEN':orders[ring]
 return [...order].map((key,i)=>{
  const name=key==='N'?'堀切':ring&&rev&&key==='T'?'板橋':names[key][ring]
  const start=road.ev.find(e=>e[1]===name+'JCT')[0]/25
  return {start,bit:i===4?1<<(16+Number(rev)):1<<(8*ring+4*Number(rev)+i)}
 })
}

function edges(road,ring,rev,from,viaSix){
 const order=orders[ring],bounds=sectors(road,rev),out=[]
 if(ring&&viaSix)bounds[3].start=bounds[4].start
 let i=order.indexOf(from),mask=0,meters=0
 for(let n=1;n<=3;n++){
  const next=(i+(rev?3:1))%4
  const sector=rev?next:i
  mask|=bounds[sector].bit
  meters+=25*((bounds[(sector+1)%4].start-bounds[sector].start+road.path.length-1)%(road.path.length-1))
  i=next
  const to=order[i]
  if(to==='T'&&rev!==!ring)continue
  for(const dir of ['-','+']){
   if(!ring&&to==='T'&&dir==='+')continue
   out.push({arc:from+(rev?'-':'+')+to,mask,next:to+dir,meters})
  }
  // The C1 data begins and ends at Edobashi.
  if(!ring&&to==='E')break
 }
 return out
}

// Search in transfer-count order, keeping the shortest ring distance
// for each identical approach and set of completed sectors.
export function planRings(network,done=0,origin='H-',viaSix=false){
 const fresh=!done||done===complete
 done=fresh?0:compress(done,viaSix)
 const graph=orders.map((order,i)=>{
  const road=network.find(r=>r.code==='C'+(i+1))
  return Object.fromEntries([...order].flatMap(k=>['-','+'].map(d=>[k+d,edges(road,i,d==='-',k,viaSix)])))
 })
 const target=fresh?plannerMask|65536:plannerMask
 const endpoints=['H-','H+','E-','E+','T-','T+','V-','V+']
 const start=endpoints.indexOf(origin)
 if(start<0)throw Error("Unknown ring origin")
 const states=graph.flatMap(g=>endpoints.map(k=>g[k]))
 for(const [i,list] of states.entries())for(const e of list){
  e.state=endpoints.indexOf(e.next)+(i<8?8:0)
  if(fresh&&e.next[0]==='T')e.mask|=65536
 }
 const stride=target+1
 const seen=new Uint8Array(stride*16)
 let layer=[{state:start,mask:done,meters:0}]
 while(layer.length){
  const queue=new Map()
  for(const s of layer){
   if(s.prev&&s.state===start&&s.mask===target){
    const steps=[]
    for(let p=s;p.prev;p=p.prev)steps.push(p.edge)
    return steps.reverse().map((edge,i)=>{
     let arc=edge.arc
     if(viaSix&&i%2)arc=arc.replaceAll('E','N')
     if(viaSix&&!(i%2)&&arc[2]==='E')arc=arc.slice(0,2)+'N'
     return {...edge,arc,mask:expand(edge.mask,viaSix)}
    })
   }
   seen[s.state*stride+s.mask]=1
   for(const e of states[s.state]){
    const mask=s.mask|e.mask,meters=s.meters+e.meters,id=e.state*stride+mask
    if(seen[id]||queue.get(id)?.meters<=meters)continue
    queue.set(id,{state:e.state,mask,meters,prev:s,edge:e})
   }
  }
  layer=[...queue.values()]
 }
 throw Error('No closed ring itinerary')
}
