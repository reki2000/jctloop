import {buildMovements} from './movements.js'
import {interchanges,continuations} from './movements-data.js'
import {fits} from './movement-fits.js'

// Reuse the exact fitted paths of the manual junctions, including the
// right-hand fork for Tokyo at Fujioka. Each leg uses its own station grid.
export function shinshu(roads){
 const changes=['4-E20','E20-SN','SN-E18']
 const forks=buildMovements(roads,fits,null,interchanges.filter(s=>s.id==='fujioka'),
  continuations.filter(s=>changes.includes(s.at.join('-'))))
 let road=roads.find(r=>r.code==='4'),points=road.path,start=0,rev=false
 const path=[],ev=[]
 for(const id of ['4-E204+>','E20-SNE20+>','SN-E18SN+>','fujiokaE18-',null]){
  const f=forks[id],end=f?f.at:points.length*25,base=path.length*25-start
  const full=(points.length-1)*25
  for(const [m,...info] of road.ev){
   const at=rev?full-m:m
   if(at>=start&&at<end)ev.push([base+at,...info])
  }
  path.push(...points.slice(start/25,end/25))
  if(!f)break
  const leg=f.right||f.left
  road=roads[leg.rid];points=leg.path;start=leg.start;rev=leg.rev
 }
 ev.sort((a,b)=>a[0]-b[0])
 return {code:'ALPS',ja:'東京 → 松本 → 軽井沢 → 東京',en:'Tokyo → Matsumoto → Karuizawa → Tokyo',group:1,forwardOnly:true,path,ev}
}
