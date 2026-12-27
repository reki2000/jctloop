import {ramp} from './coastal-links.js'

// Route 4 connects only on the Takaido side. The inbound exit divides
// again underground. Distances and portal positions are estimates.
export function nishiShinjuku(network){
 const name='西新宿JCT'
 function road(code,rev,sample){
  const rid=network.findIndex(r=>r.code===code),path=network[rid].path.slice()
  if(rev)path.reverse()
  return {rid,rev,path,index:rev?path.length-1-sample:sample}
 }
 const north=['C2','池袋　東北道','Ikebukuro   Tohoku'],south=['C2','東名　湾岸線','Tomei   Bayshore']
 const west=['4','高井戸　中央道','Takaido   Chuo']
 function branch(section,src,dest,via,side,signs){
  const {rid,rev,path,index}=src
  const ja='左 '+signs[0].slice(0,2).join(' ')+' ／ 右 '+signs[1].slice(0,2).join(' ')
  const en='Left '+signs[0][2]+' / Right '+signs[1][2]
  const leg={...ramp(path,index,dest,via),name,section,coastal:true,side:-side,rid:dest.rid,rev:dest.rev,
   alt:path.slice(index,index+13)}
  if(section!=='nishiFork'){
   const up=section!=='nishiUp'
   leg.slope={start:leg.start,end:up?dest.index*25:leg.start+725,up,
    high:(up?dest.path[dest.index]:path[index])[2]*.28}
  }
  return {section,name,rid,rev,at:index*25,side,signs,ja,en,[side<0?'left':'right']:leg}
 }
 const takaido=road('4',false,266)
 const nishiIn=branch('nishiIn',road('C2',false,1324),takaido,
  [[-5835,-550],[-5795,-431],[-5745,-326],[-5743,-245],[-5804,-166],[-5930,-62],[-6100,82]],1,[south,west])
 const nishiOut=branch('nishiOut',road('C2',true,1362),takaido,
  [[-5525,66],[-5480,-90],[-5495,-189],[-5565,-242],[-5660,-222],[-5810,-119],[-6020,28]],1,[north,west])
 const nishiUp=branch('nishiUp',road('4',true,275),road('C2',false,1369),
  [[-6340,196],[-6180,101],[-6020,4],[-5840,-126],[-5680,-241],[-5585,-268],[-5510,-208],[-5504,-90],[-5550,90],[-5588,246]],
  -1,[['C2','池袋　東名','Ikebukuro   Tomei'],['4','新宿　都心環状','Shinjuku   C1']])
 const link=nishiUp.left
 link.next=branch('nishiFork',{...link,index:link.start/25+32},road('C2',true,1319),
  [[-5685,-352],[-5730,-467],[-5840,-652]],-1,[north,south])
 return {nishiIn,nishiOut,nishiUp}
}
export function rampHeight(slope,m,normal){
 if(!slope||m<slope.start-75||m>slope.end)return normal
 const t=Math.max(0,(m-slope.start)/(slope.end-slope.start))
 return -28+(slope.high+28)*(slope.up?t:1-t)
}
