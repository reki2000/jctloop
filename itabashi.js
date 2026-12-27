import {ramp} from './coastal-links.js'

// The two routes have opposite stationing through the common section.
// Samples and elevations are estimates from the network and junction diagram.
export function itabashiLinks(network){
 function road(code,rev,sample){
  const rid=network.findIndex(r=>r.code===code),path=network[rid].path.slice()
  if(rev)path.reverse()
  return {rid,rev,path,index:rev?path.length-1-sample:sample}
 }
 const north=['5','大宮　関越道','Omiya   Kan-etsu'],south=['5','池袋　都心環状','Ikebukuro   C1']
 const east=['C2','江北　東北道','Kohoku   Tohoku'],west=['C2','新宿　東名','Shinjuku   Tomei']
 function fork(section,src,name,signs,left,right){
  const {rid,rev,index,path}=src,shared=!!(left&&right)
  function leg([dest,via],side){
   const fit=ramp(path,index,dest,via.map(([x,z])=>[x,z,29]))
   return {...fit,rid:dest.rid,rev:dest.rev,side,section,name,shared,coastal:true}
  }
  const f={section,rid,rev,at:index*25,name,signs,shared,side:left?-1:1}
  if(left)f.left=leg(left,1)
  if(right)f.right=leg(right,-1)
  for(const [l,other] of [[f.left,f.right],[f.right,f.left]]){
   if(l)l.alt=other?other.path.slice(other.start/25,other.start/25+13):path.slice(index,index+13)
  }
  f.ja=(shared?'左2車線 ':'左 ')+signs[0].slice(0,2).join(' ')+(shared?' ／ 右2車線 ':' ／ 右 ')+signs[1].slice(0,2).join(' ')
  f.en=(shared?'Left two ':'Left ')+signs[0][2]+(shared?' / Right two ':' / Right ')+signs[1][2]
  return f
 }
 const ita='板橋JCT',kuma='熊野町JCT'
 const toOmiya=[road('5',false,374),[[-3759,-7720],[-3755,-7910],[-3746,-8090]]]
 const toKohoku=[road('C2',true,987),[[-3750,-7710],[-3723,-7780],[-3676,-7813],[-3612,-7804],[-3508,-7768]]]
 const toCity=[road('5',true,297),[[-3821,-6910],[-3816,-6825],[-3786,-6738],[-3730,-6636]]]
 const toShinjuku=[road('C2',false,1063),[[-3818,-6950],[-3872,-6850],[-3960,-6710],[-4055,-6578]]]
 return {
  itaIn:fork('itaIn',road('C2',false,986),ita,[['C2','新宿　池袋','Shinjuku   Ikebukuro'],north],null,
   [road('5',false,378),[[-3380,-7738],[-3510,-7850],[-3650,-7970],[-3720,-8070],[-3765,-8200]]]),
  itaUp:fork('itaUp',road('5',true,382),ita,[east,['5','池袋　新宿','Ikebukuro   Shinjuku']],
   [road('C2',true,983),[[-3773,-8300],[-3705,-8130],[-3610,-7950],[-3530,-7835],[-3420,-7742]]],null),
  itaOut:fork('itaSplit',road('C2',true,1014),ita,[north,east],toOmiya,toKohoku),
  itaDown:fork('itaSplit',road('5',false,349),ita,[north,east],toOmiya,toKohoku),
  kumaIn:fork('kumaSplit',road('C2',false,1039),kuma,[south,west],toCity,toShinjuku),
  kumaUp:fork('kumaSplit',road('5',true,324),kuma,[south,west],toCity,toShinjuku)
 }
}

// Hold all four lanes right up to the gore. The selected pair then becomes
// a normal two-lane carriageway, with no lane-drop warning or merge assist.
export function sharedLanes(lanes,fork,link){
 const at=fork?.at??link.start,extra=lanes.extra
 lanes.extra=m=>{
  if(m<at-600||m>at+550)return extra(m)
  if(!fork||m>=at)return 0
  return Math.max(extra(m),7*Math.min(1,(m-at+600)/100))
 }
 lanes.warnings=lanes.warnings.filter(m=>Math.abs(m-at)>550)
}
