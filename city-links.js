// Hand-fitted 25 m connector samples. Preserve the approach tangent and
// blend the lateral adjustment out before the next interchange.
function connect(destination,index,entry,turn,offset,blend=14){
 const path=destination.slice()
 const prefix=[...entry,...turn]
 path.splice(index,prefix.length,...prefix)
 for(let k=0;k<blend;k++){
  const i=index+prefix.length+k,[x,z,h]=path[i],t=1-k/blend
  path[i]=[x+t*offset[0],z+t*offset[1],h]
 }
 return path
}
function pair(section,name,rid,rev,at,ja,en,left,right){
 for(const [leg,other,side] of [[left,right,1],[right,left,-1]]){
  Object.assign(leg,{section,name,side,alt:other.path.slice(other.start/25,other.start/25+13)})
 }
 return {section,name,rid,rev,at,ja,en,left,right,side:1,seam:true}
}
export function cityLinks(network){
 const id=code=>network.findIndex(r=>r.code===code)
 const c=id('C1'),six=id('6M'),nine=id('9'),one=id('1U')
 const ring=network[c].path,m=network[six].path,f=network[nine].path
 const entry=ring.slice(-3,-1)
 const west=connect(ring,0,entry,[[2581,-454,4],[2559,-468,4],[2534,-474,4]],[28,1])
 const east=connect(m,0,entry,[[2611,-439,3],[2636,-429,3],[2658,-413,3]],[-16,-19])
 const ginza=pair('ginza','江戸橋JCT',c,false,(ring.length-3)*25,
  '左 C1 神田橋・1 上野 ／ 右 6 箱崎','Left C1 Kandabashi / 1 Ueno · Right 6 Hakozaki',
  {rid:c,rev:false,path:west,start:0},{rid:six,rev:false,path:east,start:0})
 const u=6
 const north=connect(network[one].path,u,west.slice(u,u+2),[[2439,-493,4],[2431,-517,4],[2430,-543,4]],[-2,65])
 // Include the preceding tangent for the chase camera at nonzero starts.
 north.splice(0,u,...west.slice(0,u))
 const ueno={section:'ueno',name:'江戸橋JCT 上野分岐',rid:c,rev:false,at:u*25,side:1,
  ja:'左 C1 神田橋 ／ 右 1 上野',en:'Left C1 Kandabashi / Right 1 Ueno',
  right:{rid:one,rev:false,section:'ueno',name:'江戸橋JCT',side:-1,path:north,alt:west.slice(u,u+13),start:u*25}}
 const approach=f.slice(1,3).reverse()
 const h=network[six].ev.find(e=>e[1]==='箱崎JCT')[0]/25,b=m.length-1-h
 const towardCity=connect(m.slice().reverse(),b,approach,[[3282,-151,2],[3258,-151,2],[3235,-141,2]],[38,-21])
 const towardRiver=connect(m,h,approach,[[3307,-172,2],[3323,-192,2],[3344,-207,2]],[-23,10])
 const behind=f.slice(3,6).reverse()
 towardCity.splice(b-3,3,...behind)
 towardRiver.splice(h-3,3,...behind)
 const fukagawa=pair('fukagawa','箱崎JCT',nine,true,(f.length-3)*25,
  '左 6 江戸橋 ／ 右 6 両国・向島','Left 6 Edobashi / Right 6 Ryogoku',
  {rid:six,rev:true,path:towardCity,start:b*25},{rid:six,rev:false,path:towardRiver,start:h*25})
 // There is no direct connection from inbound Route 1 to Route 6
 // or to the Kandabashi side of C1.
 const up=network[one].path.slice().reverse()
 const outer=connect(ring.slice().reverse(),0,up.slice(-3,-1),
  [[2594,-444,4],[2589,-419,3],[2575,-396,3]],[21,-29])
 const uenoUp={section:'uenoUp',name:'江戸橋JCT',rid:one,rev:true,at:(up.length-3)*25,
  seam:true,only:true,ja:'C1 外回り　銀座・横浜方面',en:'C1 outer · Ginza / Yokohama',
  left:{rid:c,rev:true,section:'uenoUp',only:true,name:'江戸橋JCT',path:outer,start:0}}
 const seven=id('7'),k=network[seven].path
 const j=network[six].ev.find(e=>e[1]==='両国JCT')[0]/25-1
 const through=m.slice(j,j+13)
 const komatsugawa=connect(k,0,through.slice(0,2),[[3617,-1246,2],[3639,-1261,2]],[-16,13])
 const ryo={section:'ryo',name:'両国JCT',rid:six,rev:false,at:j*25,side:1,
  ja:'左 6 向島・三郷 ／ 右 7 錦糸町・京葉道路',en:'Left 6 Mukojima / Right 7 Keiyo Rd',
  right:{rid:seven,rev:false,section:'ryo',name:'両国JCT',side:-1,path:komatsugawa,alt:through,start:0}}
 // Inbound 7 joins 6 toward Hakozaki only.
 const inbound=k.slice().reverse(),r=m.length-1-(j+3)
 const towardHako=connect(m.slice().reverse(),r,inbound.slice(-3,-1),
  [[3596,-1231,2],[3579,-1215,2],[3561,-1198,2]],[0,0])
 towardHako.splice(r-3,3,...inbound.slice(-6,-3))
 const ryoUp={section:'ryoUp',name:'両国JCT',rid:seven,rev:true,at:(inbound.length-3)*25,
  seam:true,only:true,ja:'6 箱崎・江戸橋方面',en:'6 Hakozaki / Edobashi',
  left:{rid:six,rev:true,section:'ryoUp',only:true,name:'両国JCT',path:towardHako,start:r*25}}
 // Route 9 ends at a split onto the two directions of the Bayshore.
 const bay=id('B'),coast=network[bay].path
 const t=f.length-10,approach9=f.slice(t,t+2)
 function bayRamp(rev,end,points){
  const path=rev?coast.slice().reverse():coast.slice()
  const finish=rev?path.length-1-end:end
  const start=finish-points.length-2
  const turn=points.map(([x,z],i)=>[x,z,1+(path[finish][2]-1)*(i+1)/(points.length+1)])
  path.splice(start-3,finish-start+3,...f.slice(t-3,t),...approach9,...turn)
  return {rid:bay,rev,path,start:start*25}
 }
 const tatsumi=pair('tatsumi','辰巳JCT',nine,false,t*25,
  '左 B 千葉・東関東道 ／ 右 B 空港中央・横浜','Left B Chiba / Right B Haneda Airport · Yokohama',
  bayRamp(false,1911,[[5657,3794],[5667,3819],[5681,3842],[5698,3863],
   [5719,3882],[5741,3897],[5765,3906],[5790,3910],[5815,3909]]),
  bayRamp(true,1896,[[5653,3794],[5653,3819],[5651,3844],[5647,3869],
   [5641,3893],[5632,3916],[5621,3938],[5608,3959],[5592,3978],
   [5574,3995],[5554,4010],[5533,4023],[5511,4034]]))
 // Separate inbound ramps. Resample a cubic at uniform arc lengths within the
 // available Route 9 samples. The game distances are approximate.
 function inboundBay(rev){
  const src=rev?coast.slice().reverse():coast
  const i=rev?coast.length-1-1919:1891
  const path=f.slice().reverse(),end=49
  const a=src[i+1],z=path[end],p=src[i],q=path[end+1]
  const samples=[a],lengths=[0]
  for(let k=1;k<=160;k++){
   const u=k/160,v=1-u
   const pt=a.map((x,n)=>n===2?x*v+z[n]*u:
    x*v*v*v+3*v*v*u*(x+11*(x-p[n]))+3*v*u*u*(z[n]+19*(z[n]-q[n]))+z[n]*u*u*u)
   lengths.push(lengths[k-1]+Math.hypot(...pt.map((x,n)=>x-samples[k-1][n])))
   samples.push(pt)
  }
  const start=3,steps=end-start-1
  path.splice(start-3,5,...src.slice(i-3,i+2))
  for(let k=1;k<steps;k++){
   const d=k*lengths[160]/steps,j=lengths.findIndex(l=>l>=d)
   const w=(d-lengths[j-1])/(lengths[j]-lengths[j-1])
   path[start+1+k]=samples[j].map((x,n)=>x*w+samples[j-1][n]*(1-w))
  }
  const name='辰巳JCT',section='bayNine',pa=rev?'第二':'第一'
  return {section,name,rid:bay,rev,at:i*25,side:-1,
   ja:'左端 9 箱崎・辰巳'+pa+'PA ／ 直進 B '+(rev?'横浜':'千葉'),
   en:'Far left 9 Hakozaki / Ahead B '+(rev?'Yokohama':'Chiba'),
   left:{section,name,rid:nine,rev:true,side:1,path,start:start*25,alt:src.slice(i,i+13),
    stop:[(start+15)*25,'辰巳'+pa+'PA','Tatsumi No.'+(rev?2:1)+' PA','rest']}}
 }
 // Miyakezaka: preserve the two approach samples on each ramp.
 const four=id('4'),shinjuku=network[four].path,clockwise=ring.slice().reverse()
 const name='三宅坂JCT',outerIndex=ring.length-1-180
 const viaNorth=connect(shinjuku,0,ring.slice(173,175),
  [[-407,-23,17],[-409,2,18],[-420,24,18],[-441,38,19],[-465,45,19]],[59,-9])
 const viaSouth=connect(shinjuku,0,clockwise.slice(outerIndex,outerIndex+2),
  [[-351,33,17],[-376,33,18],[-401,36,19],[-426,40,19]], [73,-9])
 const miyakeIn={section:'miyakeIn',name,rid:c,rev:false,at:173*25,side:1,
  ja:'左 C1 霞が関・羽田 ／ 右 4 新宿・中央道',en:'Left C1 Kasumigaseki / Right 4 Shinjuku',
  right:{rid:four,rev:false,section:'miyakeIn',name,side:-1,path:viaNorth,alt:ring.slice(173,186),start:0}}
 const miyakeOut={section:'miyakeOut',name,rid:c,rev:true,at:outerIndex*25,side:-1,
  ja:'左 4 新宿・中央道 ／ 右 C1 竹橋・池袋',en:'Left 4 Shinjuku / Right C1 Takebashi',
  left:{rid:four,rev:false,section:'miyakeOut',name,side:1,path:viaSouth,alt:clockwise.slice(outerIndex,outerIndex+13),start:0}}
 const approach4=shinjuku.slice(6,8).reverse()
 const northIndex=ring.length-1-181,southIndex=171
 const toNorth=connect(clockwise,northIndex,approach4,
  [[-500,46,19],[-478,35,19],[-462,16,18],[-453,-8,18],[-448,-32,18],[-445,-57,18],[-444,-82,18]],[0,-12])
 const toSouth=connect(ring,southIndex,approach4,
  [[-500,49,19],[-475,47,19],[-450,46,19],[-425,46,18],[-400,46,18],[-375,46,17],
   [-350,47,17],[-325,49,16],[-300,53,16]],[-17,-10])
 for(const [path,i] of [[toNorth,northIndex],[toSouth,southIndex]])path.splice(i-3,3,...shinjuku.slice(8,11).reverse())
 const miyakeUp=pair('miyakeUp',name,four,true,(shinjuku.length-8)*25,
  '左 C1 竹橋・池袋 ／ 右 C1 霞が関・羽田','Left C1 Takebashi / Right C1 Kasumigaseki',
  {rid:c,rev:true,path:toNorth,start:northIndex*25},{rid:c,rev:false,path:toSouth,start:southIndex*25})
 // Tanimachi. The two Route 3 ramps share the Shibuya alignment
 // only after the tighter turn from Ichinohashi has straightened.
 const three=id('3'),shibuya=network[three].path
 const taniName='谷町JCT',southEntry=ring.length-1-265
 const viaKasumi=connect(shibuya,0,ring.slice(256,258),
  [[-1028,1460,18],[-1047,1476,19],[-1067,1492,19]],[54,-54],24)
 const viaIchino=connect(shibuya,0,clockwise.slice(southEntry,southEntry+2),
  [[-1014,1586,21],[-1024,1563,20],[-1042,1546,20],[-1065,1537,20],
   [-1090,1537,19],[-1113,1546,19],[-1135,1559,20]],[68,-44],24)
 const taniIn={section:'taniIn',name:taniName,rid:c,rev:false,at:256*25,side:1,
  ja:'左 C1 芝公園・湾岸線 ／ 右 3 渋谷・東名',en:'Left C1 Shibakoen / Right 3 Shibuya',
  right:{rid:three,rev:false,section:'taniIn',name:taniName,side:-1,path:viaKasumi,alt:ring.slice(256,269),start:0}}
 const taniOut={section:'taniOut',name:taniName,rid:c,rev:true,at:southEntry*25,side:-1,
  ja:'左 3 渋谷・東名 ／ 右 C1 霞が関・北池袋',en:'Left 3 Shibuya / Right C1 Kasumigaseki',
  left:{rid:three,rev:false,section:'taniOut',name:taniName,side:1,path:viaIchino,alt:clockwise.slice(southEntry,southEntry+13),start:0}}
 const approach3=shibuya.slice(6,8).reverse(),north3=ring.length-1-265,south3=256
 const toKasumi=connect(clockwise,north3,approach3,
  [[-1141,1561,20],[-1121,1546,19],[-1101,1531,19],[-1082,1515,19],
   [-1063,1499,19],[-1045,1482,19],[-1027,1464,19]],[-16,22])
 const toIchino=connect(ring,south3,approach3,
  [[-1141,1561,20],[-1118,1551,20],[-1094,1548,20],[-1070,1553,20],
   [-1050,1568,21],[-1035,1588,21],[-1025,1611,21],[-1021,1636,22]],[-4,0])
 for(const [path,i] of [[toKasumi,north3],[toIchino,south3]])path.splice(i-3,3,...shibuya.slice(8,11).reverse())
 const taniUp=pair('taniUp',taniName,three,true,(shibuya.length-8)*25,
  '左 C1 霞が関・北池袋 ／ 右 C1 芝公園・湾岸線','Left C1 Kasumigaseki / Right C1 Shibakoen',
  {rid:c,rev:true,path:toKasumi,start:north3*25},{rid:c,rev:false,path:toIchino,start:south3*25})
 // Ichinohashi: C1 bends east here. Route 2 continues south.
 const two=id('2'),meguro=network[two].path,ichi='一ノ橋JCT'
 const fromEast=ring.length-1-315
 const viaIikura=connect(meguro,0,ring.slice(306,308),
  [[-1139,2653,8],[-1132,2677,7],[-1128,2702,7],[-1127,2727,7],[-1129,2752,6]],[-8,-79],24)
 const viaShiba=connect(meguro,0,clockwise.slice(fromEast,fromEast+2),
  [[-1026,2715,6],[-1050,2722,6],[-1071,2735,6],[-1088,2753,6],
   [-1100,2775,6],[-1108,2799,6]], [16,-58],24)
 const ichiIn={section:'ichiIn',name:ichi,rid:c,rev:false,at:306*25,side:1,
  ja:'左 C1 芝公園・湾岸線 ／ 右 2 目黒・戸越',en:'Left C1 Shibakoen / Right 2 Meguro',
  right:{rid:two,rev:false,section:'ichiIn',name:ichi,side:-1,path:viaIikura,alt:ring.slice(306,319),start:0}}
 const ichiOut={section:'ichiOut',name:ichi,rid:c,rev:true,at:fromEast*25,side:-1,
  ja:'左 2 目黒・戸越 ／ 右 C1 渋谷・新宿',en:'Left 2 Meguro / Right C1 Shibuya',
  left:{rid:two,rev:false,section:'ichiOut',name:ichi,side:1,path:viaShiba,alt:clockwise.slice(fromEast,fromEast+13),start:0}}
 const approach2=meguro.slice(5,7).reverse(),toWest=ring.length-1-315,toEast=307
 const toIikura=connect(clockwise,toWest,approach2,
  [[-1113,2782,6],[-1112,2757,6],[-1114,2732,6],[-1119,2708,7],
   [-1127,2684,7],[-1137,2661,8],[-1148,2639,8]], [2,8])
 const toShiba=connect(ring,toEast,approach2,
  [[-1109,2783,6],[-1097,2761,6],[-1080,2743,6],[-1059,2730,6],
   [-1035,2722,6],[-1010,2719,6]],[-9,3])
 for(const [path,i] of [[toIikura,toWest],[toShiba,toEast]])path.splice(i-3,3,...meguro.slice(7,10).reverse())
 const ichiUp=pair('ichiUp',ichi,two,true,(meguro.length-7)*25,
  '左 C1 北池袋・新宿 ／ 右 C1 湾岸線・銀座','Left C1 Kita-ikebukuro / Right C1 Ginza',
  {rid:c,rev:true,path:toIikura,start:toWest*25},{rid:c,rev:false,path:toShiba,start:toEast*25})
 return {ichiIn,ichiOut,ichiUp,taniIn,taniOut,taniUp,ginza,ueno,fukagawa,uenoUp,ryo,ryoUp,tatsumi,bayEast:inboundBay(false),bayWest:inboundBay(true),
  miyakeIn,miyakeOut,miyakeUp}
}
