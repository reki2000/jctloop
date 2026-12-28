import {bayExits,coastalExits} from './road-map.js'
import {airportLinks} from './airport-links.js'
import {horikiriLinks} from './horikiri.js'
import {itabashiLinks} from './itabashi.js'
import {nishiShinjuku} from './nishi-shinjuku.js'
import {ohashiLinks} from './ohashi.js'
import {coastalLinks} from './coastal-links.js'
import {cityLinks} from './city-links.js'
// Direction pairs from Shutoko's Edobashi and Hakozaki diagrams.
// The 25 m game coordinates below are interpolated, not survey points.
export function eastJunctions(network){
 const id=code=>network.findIndex(r=>r.code===code)
 const c=id('C1'),six=id('6M'),nine=id('9')
 const outer=network[c].path.slice().reverse()
 const m=network[six].path.slice(),f=network[nine].path.slice()
 const at=(outer.length-3)*25
 const entry=outer.slice(-3,-1)
 // C1's sampling seam lies in the middle of the turn toward Ginza.
 // Start the next lap with the same position and tangent as the approach.
 const ginza=outer.slice()
 ginza.splice(0,6,...entry,[2590,-440,4],[2590,-416,4],[2577,-393,3],[2559,-370,3])
 m.splice(0,6,...entry,[2603,-457,4],[2628,-448,4],[2651,-433,4],[2672,-414,3])
 for(let i=6;i<21;i++){
  const [x,z,h]=m[i],q=(21-i)/15
  m[i]=[x-15*q,z-40*q,h]
 }
 for(let i=6;i<19;i++){
  const [x,z,h]=outer[i],q=(19-i)/13
  ginza[i]=[x+16*q,z-25*q,h]
 }
 const edo={section:'edo',rid:c,rev:true,name:'江戸橋JCT',at,side:1,
  ja:'左 6 箱崎・向島　／　右 C1 銀座',en:'Left 6 Hakozaki / Right C1 Ginza',
  left:{section:'edo',rid:six,rev:false,name:'江戸橋JCT',side:1,path:m,alt:ginza.slice(0,13),start:0},
  right:{section:'edo',rid:c,rev:true,name:'江戸橋JCT',side:-1,path:ginza,alt:m.slice(0,13),start:0}}
 const i=network[six].ev.find(e=>e[1]==='箱崎JCT')[0]/25-2
 const through=m.slice(i,i+13)
 f.splice(0,5,through[0],through[1],[3285,-156,2],[3305,-140,2],[3320,-119,2])
 for(let j=5;j<18;j++){
  const [x,z,h]=f[j],q=(18-j)/13
  f[j]=[x-28*q,z-35*q,h]
 }
 const hako={section:'hako',rid:six,rev:false,name:'箱崎JCT',at:i*25,side:1,
  ja:'左 6 両国・向島　／　右 9 深川・湾岸線',en:'Left 6 Ryogoku / Right 9 Fukagawa',
  right:{section:'hako',rid:nine,rev:false,name:'箱崎JCT',side:-1,path:f,alt:through,start:0}}
 // Inbound Mukojima. Share the first two samples on each leg so
 // the car and camera preserve their heading across a route change.
 const inbound=network[six].path.slice().reverse()
 const split=inbound.length-1-41
 const straight=inbound.slice(split,split+13)
 const south=network[nine].path.slice()
 south.splice(0,5,straight[0],straight[1],[3295,-154,2],[3299,-130,2],[3313,-108,2])
 for(let j=5;j<19;j++){
  const [x,z,h]=south[j],q=(19-j)/14
  south[j]=[x-32*q,z-20*q,h]
 }
 const hakoUp={section:'hakoUp',rid:six,rev:true,name:'箱崎JCT',at:split*25,side:-1,
  ja:'左 9 深川・湾岸線　／　右 6 江戸橋',en:'Left 9 Fukagawa / Right 6 Edobashi',
  left:{section:'hakoUp',rid:nine,rev:false,name:'箱崎JCT',side:1,path:south,alt:straight,start:0}}
 const start=inbound.slice(-3,-1)
 const toGinza=outer.slice(),toKanda=network[c].path.slice()
 toGinza.splice(0,5,...start,[2599,-439,3],[2579,-424,3],[2563,-403,3])
 toKanda.splice(0,5,...start,[2602,-456,4],[2579,-467,4],[2555,-475,4])
 for(let j=5;j<20;j++){
  const q=(20-j)/15
  const [x,z,h]=outer[j], [u,v,w]=toKanda[j]
  toGinza[j]=[x+10*q,z-36*q,h]
  toKanda[j]=[u+48*q,v+6*q,w]
 }
 const edoUp={section:'edoUp',rid:six,rev:true,name:'江戸橋JCT',at:(inbound.length-3)*25,side:1,
  ja:'左 C1 銀座・横浜　／　右 C1 神田橋・北池袋',en:'Left C1 Ginza / Right C1 Kandabashi',
  left:{section:'edoUp',rid:c,rev:true,name:'江戸橋JCT',side:1,path:toGinza,alt:toKanda.slice(0,13),start:0},
  right:{section:'edoUp',rid:c,rev:false,name:'江戸橋JCT',side:-1,path:toKanda,alt:toGinza.slice(0,13),start:0}}
 edo.seam=edoUp.seam=true
 return {edo,hako,hakoUp,edoUp,...cityLinks(network),...coastalLinks(network),...ohashiLinks(network),...nishiShinjuku(network),...itabashiLinks(network),...horikiriLinks(network),...airportLinks(network)}
}

// Keep the current fork visible until both legs are behind the driver.
export function upcoming(network,east,kanda,rid,rev,start){
 const list=network[rid].code==='C1'?(rev?[east.hamaOut,east.ichiOut,east.taniOut,east.miyakeOut,kanda,east.edo]:[east.miyakeIn,east.taniIn,east.ichiIn,east.hamaIn,east.ginza]):
  rid===east.oiIn.rid?(rev?[...bayExits(network,east,true),east.ohashiOut,east.nishiOut,east.itaOut,east.kohOuter,east.kosuOuter,east.horiOuter,east.komaOuter]:[east.horiInner,east.kosuInner,east.kohInner,east.itaIn,east.kumaIn,east.nishiIn,east.ohashiIn,east.oiIn,...bayExits(network,east,false)]):
  rev&&rid===east.kohUp.rid?[east.kohUp]:
  rev&&rid===east.kosuUp.rid?[east.kosuUp]:
  rid===east.itaUp.rid?(rev?[east.itaUp,east.kumaUp]:[east.itaDown]):
  rid===east.showaMerge.rid?[rev?east.showaMerge:east.tokaiMerge]:
  rid===east.hamaUp.rid?(rev?[east.showa,east.hamaUp]:[east.shibaOut]):
  rid===east.ariake.rid?[rev?east.shibaUp:east.ariake]:
  !rev&&rid===east.shinonome.rid?[east.shinonome]:
  rev&&rid===east.ichiUp.rid?[east.ichiUp]:
  rid===east.taniUp.rid?(rev?[east.ohashiUp,east.taniUp]:[east.ohashiDown]):
  rev&&rid===east.miyakeUp.rid?[east.nishiUp,east.miyakeUp]:
  rev&&rid===east.ryoUp.rid?[east.komaUp,east.ryoUp]:
  rev&&rid===east.uenoUp.rid?[east.uenoUp]:
  rid===east.bayEast.rid?coastalExits(network,east,rid,rev):
  rid===east.fukagawa.rid?(rev?[east.fukagawa]:[east.tatsumi]):
  rid===east.hako.rid?(rev?[east.hakoUp,east.edoUp]:[east.hako,east.ryo,east.horiDown]):[]
 return list.filter(f=>f.at>=start)
}

// Manual drives also include Takebashi and forks reached only via a connector.
export function manualForks(network,east,kanda,takebashi,rid,rev,start,entry){
 let list=upcoming(network,east,kanda,rid,rev,start)
 if(entry?.coastal||['miyakeUp','taniUp','ichiUp'].includes(entry?.section)){
  list=list.filter(f=>f.name!==entry.name)
 }
 // The Route 5 inbound ramp joins at Takebashi's C1 decision station.
 // That decision belongs to cars approaching on C1.
 const take=entry?.section==='up'?null:takebashi.find(f=>f.rid===rid&&f.rev===rev&&f.at>=start)
 if(take)list.push(take)
 list.sort((a,b)=>a.at-b.at)
 const next=connectorFork(east,entry)
 if(next)list.unshift(next)
 return list
}

export function connectorFork(east,entry){
 return entry===east.oiEast.left?east.oiLink:entry===east.ginza.left?east.ueno:entry?.next
}

export function activate(fork){
 if(fork.section==='nishiFork')return fork.at-480
 if(fork.section==='oiLink')return fork.at-120
 if(['shibaOut','hamaUp'].includes(fork.section))return fork.at-300
 if(fork.section==="ueno")return 64
 return fork.at-(fork.section==='hako'||fork.section==='edoUp'?540:740)
}
