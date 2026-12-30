import {joinChapters} from './tour-seams.js'
import {direction} from './road-map.js'
import {roadGroups} from './courses.js'

// Each row places a side trip on its parent route. These are demo chapter
// changes, not claims that a turn or a U-turn is legal at the nearest sample.
const streets=[
 ['SHOWA','KEI1'],['SHOWA','KASU'],['SHOWA','YASU'],['KEI1','SHIBA'],['SHIBA','RB'],
 ['KASU','HAKU'],['HAKU','NAKA'],['NAKA','KAN7'],['KAN7','KAWA'],
 ['KAN7','MEJI'],['MEJI','KAN8'],['KAN8','TAMA'],['TAMA','ROPP'],
 ['TAMA','AOYA'],['TAMA','MEIJ'],['MEIJ','KOS'],['KOS','YAMA'],
 ['YAMA','KOMA'],['YAMA','MEGU'],['KAN7','KEI2'],['YASU','SOTO'],
 ['SOTO','SHIN'],['SHIN','UCHI']
]
const motorways=[
 ['SHOWA','1U'],['1U','C1'],['C1','1H'],['1H','K1'],['K1','K2'],
 ['K1','K3'],['K3','R16'],['K3','E16'],['E16','E16B'],['E16B','B'],
 ['B','K5'],['B','K6'],['B','10'],['B','11'],['B','B-L'],['B','1-L'],
 ['K1','K7'],['K2','E83'],['E83','E83Y'],['C1','2'],['C1','3'],['3','E1'],
 ['C1','4'],['4','E20'],['E20','C4'],['C1','5'],['5','C3'],['C3','E17'],
 ['C1','6M'],['6M','9'],['6M','7'],['6M','C2'],['C2','6S'],['C2','S1']
]
const limits={
 E1:[null,'横浜町田IC'],E20:[null,'八王子JCT'],C4:['高尾山IC','青梅IC'],
 E16:[null,'釜利谷JCT'],E17:[null,'大泉JCT/IC']
}
function route(network,code){
 const rid=network.findIndex(r=>r.code===code),road=network[rid]
 const [a,b]=limits[code]||[]
 const station=name=>road.ev.find(e=>e[1]===name)[0]/25
 return {code,rid,road,lo:a?station(a):0,hi:b?station(b):road.path.length-1,branches:[]}
}
// Find neighbouring samples with a coarse scan then refine locally. Avoid
// starting a new chapter for the last few metres of a road.
function closest(a,b){
 let best=Infinity,x,y
 const scan=(i,j)=>{
  const p=a.road.path[i],q=b.road.path[j],d=(p[0]-q[0])**2+(p[1]-q[1])**2
  if(d<best){best=d;x=i;y=j}
 }
 for(let i=a.lo;i<=a.hi;i+=5)for(let j=b.lo;j<=b.hi;j+=5)scan(i,j)
 const u=x,v=y
 for(let i=Math.max(a.lo,u-6);i<=Math.min(a.hi,u+6);i++)
  for(let j=Math.max(b.lo,v-6);j<=Math.min(b.hi,v+6);j++)scan(i,j)
 const snap=(r,k)=>k-r.lo<5?r.lo:r.hi-k<5?r.hi:k
 return [snap(a,x),snap(b,y)]
}

export function regionalBranches(network,mixed=true){
 const root=route(network,'SHOWA'),roads=new Map([[root.code,root]])
 for(const [parent,code] of mixed?[...streets,...motorways]:streets){
  const a=roads.get(parent),b=route(network,code)
  const [at,start]=closest(a,b)
  a.branches.push({at,start,b})
  roads.set(code,b)
 }
 return roads
}
export function regionalTour(network,mixed=false){
 const root=regionalBranches(network,mixed).get('SHOWA')
 const labels=mixed?['東京・横浜','Tokyo & Yokohama']:['東京下道','Tokyo streets']
 const legs=[],tracks=[],visits=[],path=[],streetCodes=new Set(roadGroups[0].roads.map(r=>r[0]))
 function visit(r,entry){
  const {road,rid,code,lo,hi}=r,last=road.path.length-1
  const byDir=[false,true].map(rev=>{
   const track={points:road.path,code,rev,when:new Float64Array(last).fill(NaN)}
   tracks.push(track)
   return track
  })
  let pos=entry
  function drive(to){
   if(pos===to)return
   const rev=to<pos,start=(rev?last-pos:pos)*25,end=(rev?last-to:to)*25
   const points=direction(road,rev),base=path.length*25
   const leg={rid,code,rev,start,end,points,base,turns:[],visit:legs.length,limit:streetCodes.has(code)?50/3.6:null}
   legs.push(leg)
   visits.push({ring:code,rev,turns:[[road.ja,road.en]]})
   const when=byDir[+rev].when
   for(let j=start/25;j<end/25;j++){
    path.push(points[j])
    when[rev?last-j-1:j]=(path.length)*25
   }
   pos=to
  }
  const branches=r.branches.sort((a,b)=>a.at-b.at)
  for(const {at,start,b} of branches.filter(t=>t.at>=entry)){
   drive(at);visit(b,start)
  }
  drive(hi)
  for(const {at,start,b} of branches.filter(t=>t.at<entry).reverse()){
   drive(at);visit(b,start)
  }
  drive(lo);drive(entry)
 }
 visit(root,root.lo)
 const length=path.length*25
 joinChapters(path,legs)
 path.push(path[0])
 const sections=legs.map(l=>l.points.slice(l.start/25,l.end/25+1))
 const paint={tracks,percent:m=>Math.max(0,Math.min(100,Math.floor(m*100/length)))}
 return {labels,sections,regional:true,legs,visits,path,length,paint,index:0,
  get current(){return legs[this.index]},
  distance(d){return this.current.base+d-this.current.start},
  advance(){this.index=(this.index+1)%legs.length;return this.current}}
}
