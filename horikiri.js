import {ramp} from './coastal-links.js'

// Lane destinations from the Shutoko Kosuge/Horikiri diagram. The curves
// between the fixed 25 m samples are fitted, not survey coordinates.
export function horikiriLinks(network){
 function road(code,rev,sample){
  const rid=network.findIndex(r=>r.code===code)
  const path=network[rid].path.slice()
  if(rev)path.reverse()
  return {rid,rev,path,index:rev?path.length-1-sample:sample}
 }
 const north=['C2','小菅　東北道','Kosuge   Tohoku']
 const south=['C2','四つ木　湾岸線','Yotsugi   Bayshore']
 const city=['6','銀座　箱崎','Ginza   Hakozaki']
 function split(section,src,signs,left,right,shared=false){
  const name=section.startsWith('koma')?'小松川JCT':section.startsWith('koh')?'江北JCT':section.startsWith('kosu')?'小菅JCT':'堀切JCT'
  const {rid,rev,index,path}=src
  const label=(s,i)=>s[0]+' '+s[i]
  const f={name,section,rid,rev,at:index*25,signs,shared,side:shared?-1:right?1:-1,
   seam:!!(left&&right&&!shared),
   ja:'左 '+label(signs[0],1)+' ／ 右 '+label(signs[1],1),
   en:'Left '+label(signs[0],2)+' / Right '+label(signs[1],2)}
  for(const [dest,dir,side] of [[left,'left',1],[right,'right',-1]]){
   if(!dest)continue
   const [target,via]=dest
   let fit={path,start:f.at}
   if(via){
    // The destination radial grid starts at the centre of the JCT. Fit
    // the longer turn into its first samples without moving later exits.
    const pad=target.index<40?20:0
    const grid=pad?{...target,index:target.index+pad,path:Array(pad).concat(target.path)}:target
    fit=ramp(path,index,grid,via.map(([x,z,h=0])=>[x,z,h]))
    if(pad){
     const points=target.path.slice(),start=fit.start/25
     for(let k=0;k<target.index;k++){
      const t=k<2?start+k:start+1+(k-1)*(grid.index-start-1)/(target.index-1)
      const i=Math.floor(t)
      points[k]=fit.path[i].map((v,j)=>v+(fit.path[i+1][j]-v)*(t-i))
     }
     fit={path:points,start:0}
    }
   }
   f[dir]={...fit,name,section,rid:target.rid,rev:target.rev,shared,coastal:true,side}
  }
  for(const [leg,alt] of [[f.left,f.right],[f.right,f.left]]){
   if(leg)leg.alt=alt?alt.path.slice(alt.start/25,alt.start/25+13):path.slice(index,index+13)
  }
  return f
 }
 const kosuge=road('C2',true,493),up=road('6M',true,350)
 const misato=['6','三郷　常磐道','Misato   Joban'],west=['C2','江北　東北道','Kohoku   Tohoku']
 const horikiri=['C2','堀切　銀座','Horikiri   Ginza']
 const inner=road('C2',false,521),six=road('6S',false,36)
 const oji=['C2','大宮　東池袋','Omiya   Higashi-ikebukuro']
 const kawaguchi=['S1','東北道　川口','Tohoku   Kawaguchi']
 const kasai=['C2','葛西　湾岸線','Kasai   Bayshore']
 const s1=road('S1',false,36)
 return {
  // Only the Keiyo and Horikiri arms connect at Komatsugawa.
  komaOuter:split('komaOuter',road('C2',true,254),
   [['7','小松川　京葉道路','Komatsugawa   Keiyo'],['C2','葛西　湾岸線','Kasai   Bayshore']],
   [road('7',false,276),[[9943,-2260],[9963,-2180],[9988,-2130],[10050,-2111],[10172,-2116]]],null),
  komaUp:split('komaUp',road('7',true,294),
   [['C2','堀切　東北道','Horikiri   Tohoku'],['7','両国　都心環状','Ryogoku   C1']],
   [road('C2',false,259),[[10688,-2106],[10582,-2101],[10418,-2100,3],[10260,-2094,9],[10070,-2087,24],[9990,-2090,27],[9940,-2124,23],[9918,-2200,14]]],null),
  // Ogi-ohashi here is the C2 mainline. The entrance lane only feeds S1.
  kohInner:split('kohInner',road('C2',false,758),[oji,kawaguchi],null,
   [s1,[[1196,-9505,2],[1167,-9590,2],[1090,-9778,3],[942,-10036,3]]]),
  kohOuter:split('kohOuter',road('C2',true,772),[kawaguchi,kasai],
   [s1,[[1039,-9537,3],[1084,-9592,3],[1102,-9664,3],[1085,-9776,3],[942,-10036,3]]],null),
  kohUp:split('kohUp',road('S1',true,8),[kasai,oji],
   [road('C2',true,748),[[1124,-9696,2],[1170,-9574,2],[1236,-9384,2]]],
   [road('C2',false,780),[[1108,-9700,3],[1102,-9624,3],[1060,-9555,3],[973,-9491,3]]]),
  kosuInner:split('kosuInner',inner,[west,misato],[inner],
   [six,[[6427,-8085],[6430,-8210],[6402,-8360],[6372,-8580]]],true),
  kosuOuter:split('kosuOuter',road('C2',true,538),[misato,horikiri],
   [six,[[6320,-8237],[6385,-8285],[6391,-8412],[6369,-8620]]],null),
  kosuUp:split('kosuUp',road('6S',true,9),[horikiri,west],
   [road('C2',true,510),[[6414,-8305],[6422,-8140],[6420,-7940]]],
   [road('C2',false,546),[[6380,-8310],[6323,-8255],[6220,-8229]]]),
  horiDown:split('horiDown',road('6M',false,369),[north,south],
   [road('C2',false,498),[[6555,-7100],[6584,-7147],[6586,-7204],[6563,-7315]]],
   [road('C2',true,469),[[6560,-7080],[6613,-7055],[6667,-6985],[6730,-6880]]]),
  horiOuter:split('horiOuter',kosuge,[south,city],[kosuge],
   [up,[[6609,-7205],[6602,-7162],[6557,-7110],[6450,-7042]]],true),
  horiInner:split('horiInner',road('C2',false,475),[city,north],
   [up,[[6696,-7016],[6655,-7060],[6575,-7080],[6460,-7034]]],null)
 }
}

// The Misato inbound approach has two lanes toward Horikiri and one
// toward Kohoku. Carry the extra lane until the common section takes over.
export function kosugeLanes(lanes,code,rev,total,link){
 const incoming=code==='6S'&&rev
 const joining=link?.section==='kosuUp'&&rev
 if(!incoming&&!joining)return
 const extra=lanes.extra
 lanes.extra=m=>{
  const t=Math.max(0,Math.min(1,incoming?(m-total+980)/210:(link.start+560-m)/150))
  return Math.max(extra(m),3.5*t*t*(3-2*t))
 }
}
