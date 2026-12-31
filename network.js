import {loadPlateau} from './plateau.js'
import {isStreet,exitStreet} from './tokyo-streets.js'
import {shinshu} from './shinshu.js'
import {hakozakiLinks} from './hakozaki-links.js'
import {rotary,rotaryEvents} from './hakozaki.js'
import {cityMap} from './city-map.js'
import {entranceInfo} from './etc.js'
import {load} from './pack.js'
import {buildRoadMap,direction} from './road-map.js'
import {interchanges,junction,rampType} from './interchanges.js'
const [rows,towers,plateau]=await Promise.all([load('network'),load('towers'),loadPlateau()])
export {plateau}
export const network=buildRoadMap(rows)
export const buildings=cityMap(network,towers)
export const label=r=>({E14T:'E14',E14K:'E14',E1M:'E1',E1AW:'E1A',E1AI:'E1A',E16B:'E16',C4E:'C4',E51N:'E51',E50H:'E50',E84S:'E84',E83Y:'E83'}[r.code]||r.code)
for(const r of network){
 const extra=interchanges[r.code]||[]
 r.ev=r.ev.filter(e=>!extra.some(a=>a[1]===e[1]))
 // These two ramps belong to adjacent routes at the same interchange.
 if(r.code==='B')r.ev=r.ev.filter(e=>e[1]!=='中環大井南')
 if(r.code==='E1AW')r.ev=r.ev.filter(e=>e[1]!=='駒門SIC')
 r.ev.push(...extra)
 r.ev.sort((a,b)=>a[0]-b[0])
}
network.push(shinshu(network))
export const roadCount=network.length
export const hakoLinks=hakozakiLinks(network)
network.push(rotary,...hakoLinks.flatMap(r=>r.access.options))
export function access(r,row,rev){
 const [d,j]=row
 if(isStreet(r.code)||['RB','R354','R477'].includes(r.code))return 'link'
 if(j==='博多駅'||j==='関門橋')return 'link'
 if(['E1M','E2A','E3'].includes(r.code)){
  if(['中国吹田IC','水城IC','金の隈IC'].includes(j))return rev?'exit':'entry'
  if(['門司港IC','大野城IC','月隈IC','半道橋IC'].includes(j))return rev?'entry':'exit'
 }
 if(j==='小松川JCT'&&!rev)return null
 if(j==='東海JCT'||j==='昭和島JCT'){
  if(r.code==='B-L')return (j==='昭和島JCT')===rev?'junction':null
  if(!rev)return null
 }
 return j.includes('JCT')?'junction':rampType(r,j,d,rev,row[10])
}
export function prepare(i,rev,paths,names,lessons,stops){
 const r=network[i],len=(r.path.length-1)*25
 paths[6]=direction(r,rev)
 names[11]=lessons[6]=[label(r)+' '+r.ja,label(r)+' '+r.en]
 stops.length=16
 if(r===rotary)return rotaryEvents()
 if(r.access)return r.access.signs.map(e=>e.slice())
 return r.ev.filter(row=>access(r,row,rev)).map(row=>{
 let [d,j,e,x,z,s,a,rail,m,b,ramps]=row
 const n=s?stops.push([x/3,z/3,s,a])-1:null
 const dirs=['東','南東','南','南西','西','北西','北','北東'],eng=['E','SE','S','SW','W','NW','N','NE']
 const kind=access(r,row,rev)
 if(rev&&/^(E1M|E2A|E3)$/.test(r.code))e=e.replace(/ (Entry|Exit)$/,kind==='entry'?' Entry':' Exit')
 const branch=junction(r,j,network,label)
 const type=branch?'junction':kind
 const exit=ramps&&!branch&&(kind==='exit'||kind==='both')
 const destination=exit&&network.find(v=>v.code===exitStreet(r.code,rev,j))
 const local=exit?(destination?'　手動走行 → '+destination.ja:'　一般道未接続'):''
 const localEn=exit?(destination?' · Manual → '+destination.en:' · No playable street'):''
 const site=entranceInfo(r.code,j,d,rev,type)
 const [jp,en]=branch||({entry:['入口・本線合流','Entry / Merge'],exit:['出口・一般道','Exit / Local road'],both:['出口・入口合流','Exit / Merge'],rest:['休憩施設','Rest area'],link:['路線接続','Road link']}[type])
 if(!r.group&&!branch&&['entry','exit','both'].includes(type)&&!/[出入]口/.test(j)){
  j+=type==='both'?' 出入口':type==='entry'?' 入口':' 出口'
  e+=type==='both'?' Entry/Exit':type==='entry'?' Entry':' Exit'
 }
 if(site?.number){j=site.number+' '+j;e=site.number+' '+e}
 const info=ramps?'　入口 '+ramps[0]+' / 出口 '+ramps[1]:''
 const tr=v=>v.replaceAll('内回り','inner').replaceAll('外回り','outer').replaceAll('上り','inbound').replaceAll('下り','outbound').replaceAll('東行き','east').replaceAll('西行き','west').replaceAll('北行き','north').replaceAll('南行き','south').replaceAll('、',', ')
 return [rev?len-d:d,j,e,label(r),n,row[11]?'':rail+'・駅の'+dirs[b]+' 約'+m+'m'+info+local,row[11]?'':eng[b]+' of station · '+m+' m'+(ramps?' · Entry '+tr(ramps[0])+' / Exit '+tr(ramps[1]):'')+localEn,site?.etc?(type==='both'?'出入口・入口はETC専用':'ETC専用入口・本線合流'):jp,site?.etc?(type==='both'?'Exit / ETC-only entry':'ETC-only entry · Merge'):en,type,site,row[11]]
 }).sort((a,b)=>a[0]-b[0])
}
