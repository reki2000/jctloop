import {turnPath} from './street-turn.js'
import {registerHooks} from 'node:module'
import {regionalTour} from './regional-tour.js'
import rows from './data/network.json' with {type:'json'}
import {buildRoadMap} from './road-map.js'
import {laneProfile} from './lanes.js'
import {roadOrigin,renderRoad} from './road-window.js'
import * as T from 'three'
import {mkdirSync,writeFileSync} from 'node:fs'
import {streetPlan} from './street-profile.js'

// Isolate the street geometry from the unrelated E1 browser asset loader.
registerHooks({load(url,ctx,next){if(url.endsWith('/routes.js'))return {shortCircuit:true,format:'module',source:'export const westDistance=d=>d'};return next(url,ctx)}})
const {alignment}=await import('./alignment.js')
const out='street-audit'
mkdirSync(out,{recursive:true})
const {legs}=regionalTour(buildRoadMap(rows),process.argv.includes('--mixed'))
let prev,first,results=[],seams=[],n=0
function seam(a,b,l){let gap=a.distanceTo(b);seams.push([l.code,l.visit+1,gap])}
for(const l of legs){
 let {start,end,code,rev,points}=l,total=(points.length-1)*25
 // The game forwards the preceding deck height on every regional transfer.
 const joinHeight=prev?{start,y:prev.y}:null
 for(let m=start;m<end;){
 const origin=roadOrigin(m,null,l),stop=Math.min(end,(Math.floor(m/3000)+1)*3000)
 const path=renderRoad((l.deck??points).slice(0,end/25+1),null,l.turnOut?null:l.wrap,origin/25,origin/25+193)
 const plan=alignment(new T.Group(),path,[],origin,true,25,code,total,rev,[],laneProfile(code,total,rev),null,null,null,joinHeight,null,l)
 const {at,L}=plan,s=streetPlan(plan,l),drive=turnPath(plan,l),car=d=>drive(d,-2,0,false,true)
 if(m===start){if(prev)seam(prev,car(m-origin),l);else first=car(m-origin)}
 // Keep motorway approaches for seam checks but they have no street walks.
 if(!l.limit){prev=car(stop-origin);m=stop;continue}
 // Use the same four-metre triangles and crossing gaps as track-parts.strip.
 const mesh=[]
 const grid=new Map(),cell=x=>Math.floor(x/16),key=(x,z)=>x*100000+z
 function strip(d,x,X,opp,type){
 const a=at(d,x,.16,opp),b=at(d,X,.16,opp),c=at(d+4,X,.16,opp),e=at(d+4,x,.16,opp)
 mesh.push({type,vertices:[a,b,c,e]})
 const box=new T.Box3().setFromPoints([a,b,c,e]).expandByScalar(3)
 const obj={d:d+origin,type,tris:[[a,b,c],[a,c,e]]}
 for(let i=cell(box.min.x);i<=cell(box.max.x);i++)for(let j=cell(box.min.z);j<=cell(box.max.z);j++){
 const k=key(i,j);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(obj)
 }
 }
 for(let d=-48;d<L+64;d+=4){
 if(s.turn(d+2)<0)continue
 for(const opp of [false,true])mesh.push({type:'road',vertices:[at(d,-5,0,opp),at(d,5,0,opp),at(d+4,5,0,opp),at(d+4,-5,0,opp)]})
 if(!s.ground(d+2)||s.atCrossing(d+2))continue
 strip(d,-5,-9,false,'walk');strip(d,5,9,true,'oppositeWalk')
 if(s.turn(d+2)>=22)strip(d,5,6.25,false,'median')
 }
 const box=new T.Box3(new T.Vector3(-1,-.3,-2.35),new T.Vector3(1,1.6,2.35))
 const triangle=new T.Triangle()
 const begin=m,index=results.length
 let last={}
 for(;m<stop;m+=.5){
 n++
 const d=m-origin,p=car(d),f=p.clone().sub(car(d-2)).setY(0).normalize()
 function local(v){let x=v.x-p.x,z=v.z-p.z;return new T.Vector3(z*f.x-x*f.z,v.y-p.y,x*f.x+z*f.z)}
 for(const o of grid.get(key(cell(p.x),cell(p.z)))??[]){
 if(!o.tris.some(t=>box.intersectsTriangle(triangle.set(...t.map(local)))))continue
 let r=last[o.type]
 if(!r||m-r.to>1){
 r=last[o.type]={code,section:l.visit+1,type:o.type,from:m,to:m,other:o.d,km:(l.base+m-start)/1000}
 results.push(r)
 }
 r.to=m
 }
 }
 const hits=results.slice(index)
 if(hits.length&&process.argv.includes('--images')){
  const file='section-'+(l.visit+1)+'-'+origin+'.svg'
  for(const hit of hits)hit.image=file
  draw(file,mesh,car,origin,begin,stop,hits)
 }
 prev=car(stop-origin)
 }
}
seam(prev,first,legs[0])
const summary={samples:n,sections:legs.length,roads:new Set(legs.map(l=>l.code)).size,
 walk:results.filter(r=>r.type!=='median').length,median:results.filter(r=>r.type==='median').length,
 maxGap:Math.max(...seams.map(a=>a[2]))}
console.log(summary)
if(process.argv.includes("--check")&&(results.length||summary.maxGap>.05))process.exitCode=1
writeFileSync(out+'/report.json',JSON.stringify({summary,results,seams},null,2))

// North up. Centre the 200 m square on the first contact of this window.
function draw(file,mesh,car,origin,begin,stop,hits){
 const center=car(hits[0].from-origin)
 const point=p=>(p.x-center.x).toFixed(2)+','+(p.z-center.z).toFixed(2)
 const svg=['<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="-100 -100 200 200">',
 '<rect x="-100" y="-100" width="200" height="200" fill="#152636"/>']
 for(const layer of ['road','median','walk','oppositeWalk']){
  const color=layer==='road'?'#607387':layer==='median'?'#84bd83':'#edc187'
  for(const {type,vertices} of mesh){
   if(type!==layer||vertices.every(v=>v.distanceTo(center)>170))continue
   svg.push(`<polygon fill="${color}" stroke="${color}" stroke-width=".1" points="${vertices.map(point).join(' ')}"/>`)
  }
 }
 function trace(a,b,color){
  const path=[]
  for(let m=a;m<=b;m+=.5)path.push(point(car(m-origin)))
  svg.push(`<polyline fill="none" stroke="${color}" stroke-linecap="round" stroke-width="1.7" points="${path.join(' ')}"/>`)
 }
 trace(begin,stop,'#29eeff')
 for(const h of hits)trace(h.from,h.to,'#ff4242')
 svg.push('</svg>')
 writeFileSync(out+'/'+file,svg.join('\n'))
}
