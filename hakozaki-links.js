import {CatmullRomCurve3,Vector3} from 'three'
import {decks} from './carriageways.js'
import {rotaryPoint,rotaryEvents} from './hakozaki.js'

// Stations on the reference carriageway. The surveyed road is reused up
// to the split and after the merge. Ramp control points are estimates.
export function hakozakiLinks(roads){
 function arm(code,rev,index){
  const rid=roads.findIndex(r=>r.code===code),r=roads[rid],n=r.path.length-1
  const start=(rev?n-index:index)*25,layout=decks(code,n*25,rev,[])
  const point=i=>{
   const [x,z,h]=r.path[index+(rev?-i:i)]
   return [x,z,h+layout(start+i*25).own/.28]
  }
  return {rid,rev,start,point,only:true,rotaryLink:true}
 }
 const local=(x,z)=>[3410+x*Math.cos(.535)+z*Math.sin(.535),-215-x*Math.sin(.535)+z*Math.cos(.535)]
 function ramp(a,b,via){
  const c=new CatmullRomCurve3([a,...via,b].map(([x,z])=>new Vector3(x,0,z)))
  const samples=c.getSpacedPoints(Math.round(c.getLength()/25))
  return samples.map(({x,z},i)=>{
   if(i===0)return a
   if(i===samples.length-1)return b
   const t=i/(samples.length-1)
   return [x,z,a[2]+(b[2]-a[2])*t*t*(3-2*t)]
  })
 }
 function connect(code,ja,en,src,dest,first,last,down,up){
  const path=Array.from({length:13},(_,i)=>src.point(i-11))
  path.push(...ramp(path.at(-1),rotaryPoint(first),down).slice(1))
  const enter=(path.length-1)*25,shift=enter-first
  for(let m=first+25;m<=last;m+=25)path.push(rotaryPoint(m))
  const leave=last+shift
  path.push(...ramp(path.at(-1),dest.point(-1),up).slice(1),dest.point(0),dest.point(1),dest.point(2),dest.point(3))
  const merge=(path.length-4)*25
  const signs=[]
  for(const e of rotaryEvents()){
   const m=e[0]+(e[0]<first?800:0)
   if(m>=first&&m<last-20)signs.push([m+shift,...e.slice(1)])
  }
  const target=dest.rid===roads.findIndex(r=>r.code==='9')?['9 深川・湾岸線','9 Fukagawa / Bayshore']:dest.rev?['6 江戸橋・C1','6 Edobashi / C1']:['6 向島・両国','6 Mukojima / Ryogoku']
  signs.push([275,'箱崎ロータリーへ','Hakozaki rotary','sight',null,'下層へ','Lower deck'],
   [leave,...target,'sight',null,'本線へ合流','Return to mainline'])
  signs.sort((a,b)=>a[0]-b[0])
  return {code,ja,en,path,ev:[],access:{src,dest,enter,leave,merge,shift,signs,target}}
 }
 return [
  connect('HR6','6号下り → 箱崎PA → 9号深川線','Route 6 outbound → PA → Route 9',arm('6M',false,28),arm('9',false,20),150,575,
   [local(-215,-61),local(-105,-49),local(-35,-40)], [local(-84,49),local(-113,101),local(-114,225)]),
  connect('HRC','6号上り → 箱崎PA → 江戸橋','Route 6 inbound → PA → Edobashi',arm('6M',true,66),arm('6M',true,28),400,550,
   [local(335,-50),local(278,12),local(205,40)], [local(-110,42),local(-232,23),local(-330,-13)]),
  connect('HR9','9号上り → 箱崎ロータリー → 向島','Route 9 inbound → Rotary → Mukojima',arm('9',true,20),arm('6M',false,66),625,1050,
   [local(-61,276),local(-48,139),local(-53,60)], [local(207,-54),local(320,-80)])
 ]
}
