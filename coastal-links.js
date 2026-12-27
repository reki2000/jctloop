// Distances use the game's 25 m sample grid. Blend into the existing road
// on its original chainage so downstream events and interchanges stay aligned.
function join(src,i,dest,j,n,flyover){
 const path=dest.slice(),back=Math.min(3,j)
 path.splice(j-back,back+2,...src.slice(i-back,i+2))
 const a=src[i+1],b=dest[j+n],arm=Math.hypot(b[0]-a[0],b[1]-a[1])/65
 const arc=[a],length=[0]
 for(let k=1;k<=80;k++){
  const t=k/80,u=1-t
  const p=a.map((v,h)=>u*u*u*v+3*u*u*t*(v+arm*(v-src[i][h]))+
   3*u*t*t*(b[h]-arm*(dest[j+n+1][h]-b[h]))+t*t*t*b[h])
  if(flyover){
   // Westbound ramps leave on the left before crossing above the B mainline.
   const lift=62*Math.sin(Math.PI*Math.min(1,t*2.5))**2/25
   p[0]+=(a[1]-src[i][1])*lift
   p[1]-=(a[0]-src[i][0])*lift
  }
  arc.push(p)
  length.push(length[k-1]+Math.hypot(p[0]-arc[k-1][0],p[1]-arc[k-1][1]))
 }
 let k=1
 for(let m=2;m<n;m++){
  const s=length[80]*(m-1)/(n-1)
  while(length[k]<s)k++
  const t=(s-length[k-1])/(length[k]-length[k-1])
  path[j+m]=arc[k].map((v,h)=>v*t+arc[k-1][h]*(1-t))
 }
 return path
}
// Oi has two hairpins. Fit each ramp through control points in the same
// projected coordinates as network.json and sample at ~25 m by arc length.
export function ramp(src,i,dest,via){
 const knots=[src[i],src[i+1],...via.map(([x,z,h=4])=>[x,z,h]),dest.path[dest.index],dest.path[dest.index+1]]
 const points=[src[i+1]],length=[0]
 for(let k=1;k<knots.length-2;k++){
  const [a,b,c,d]=knots.slice(k-1,k+3)
  for(let m=1;m<=24;m++){
   const t=m/24
   const p=b.map((v,h)=>v+.5*t*(c[h]-a[h]+t*(2*a[h]-5*v+4*c[h]-d[h]+t*(3*(v-c[h])+d[h]-a[h]))))
   const prev=points.at(-1)
   length.push(length.at(-1)+Math.hypot(p[0]-prev[0],p[1]-prev[1]))
   points.push(p)
  }
 }
 const count=Math.round(length.at(-1)/25),j=dest.index-count-1,path=dest.path.slice()
 path.splice(j-3,5,...src.slice(i-3,i+2))
 let k=1
 for(let m=1;m<count;m++){
  const s=length.at(-1)*m/count
  while(length[k]<s)k++
  const t=(s-length[k-1])/(length[k]-length[k-1])
  path[j+1+m]=points[k].map((v,h)=>points[k-1][h]*(1-t)+v*t)
 }
 return {path,start:j*25}
}
export function coastalLinks(network){
 const result={}
 function road(code,rev,index){
  const rid=network.findIndex(r=>r.code===code),p=network[rid].path
  return {rid,rev,path:rev?p.slice().reverse():p,index:rev?p.length-1-index:index}
 }
 function add(section,name,source,lead,left,right,signs){
  const {rid,rev,path,index}=source,i=index-lead
  const f={section,name:name+'JCT',rid,rev,at:i*25,side:right?1:-1,seam:!!(left&&right)||!signs,only:!signs,signs}
  function leg([dest,advance,n,via],side){
   const j=dest.index-advance
   const connection=via?ramp(path,i,dest,via):
    {start:j*25,path:join(path,i,dest.path,j,n,section.endsWith('West'))}
   return {rid:dest.rid,rev:dest.rev,...connection,section,name:f.name,side,coastal:true,only:f.only}
  }
  if(left)f.left=leg(left,1)
  if(right)f.right=leg(right,-1)
  for(const [link,other] of [[f.left,f.right],[f.right,f.left]]){
   if(link)link.alt=other?other.path.slice(other.start/25,other.start/25+13):path.slice(i,i+13)
  }
  f.ja=signs?'左 '+signs[0].slice(0,2).join(' ')+' ／ 右 '+signs[1].slice(0,2).join(' '):'1 羽田線 浜崎橋方面へ合流'
  f.en=signs?'Left '+signs[0][2]+' / Right '+signs[1][2]:'Merge onto Route 1 for Hamazakibashi'
  result[section]=f
 }
 function farLeft(f,shift){
  f.shift=f.left.shift=shift
  f.ja=f.ja.replace('左 ','左端 ').replace('右 ','直進 ')
  f.en=f.en.replace('Left ','Far left ').replace('Right ','Ahead ')
 }
 const ring=r=>road('C1',r,394),haneda=[road('1H',false,0),0,22]
 const ginza=['C1','銀座　箱崎','Ginza   Hakozaki'],west=['C1','芝公園　新宿','Shibakoen   Shinjuku']
 const south=['1','羽田　横浜','Haneda   Yokohama']
 add('hamaIn','浜崎橋',ring(false),5,null,haneda,[ginza,south])
 add('hamaOut','浜崎橋',ring(true),3,haneda,null,[south,west])
 add('hamaUp','浜崎橋',road('1H',true,0),6,[ring(true),4,13],[ring(false),5,13],[west,ginza])
 add('shibaOut','芝浦',road('1H',false,27),4,[road('11',false,0),0,24],null,[['11','台場　湾岸線','Daiba   Bayshore'],south])
 add('shibaUp','芝浦',road('11',true,0),5,[road('1H',true,27),5,12])
 for(const [key,name,code,end,bay] of [['ariake','有明','11',147,1784],['shinonome','東雲','10',91,1841]]){
  for(const rev of [false,true]){
   const section=key+(rev?'West':'East'),shift=rev&&code==='10'?7.5:4
   add(section,name,road('B',rev,bay),10,[road(code,true,end),0,rev?39:30],null,
    [[code,code==='11'?'台場　芝浦':'豊洲',code==='11'?'Daiba   Shibaura':'Toyosu'],['B',rev?'横浜':'千葉',rev?'Yokohama':'Chiba']])
   farLeft(result[section],shift)
  }
  add(key,name,road(code,false,end),7,[road('B',false,bay),4,13],[road('B',true,bay),4,13],
   [['B','葛西　千葉','Kasai   Chiba'],['B','大井　横浜','Oi   Yokohama']])
 }
 const c2=['C2','新宿　中央道','Shinjuku   Chuo'],bEast=['B','有明　千葉','Ariake   Chiba'],bWest=['B','横浜　空港','Yokohama   Airport']
 const yamate=road('C2',true,1821)
 add('oiIn','大井',road('C2',false,1823),0,
  [road('B',false,1640),0,0,[[268,7895],[298,7970],[352,8010],[414,8012],[464,7977],[482,7920]]],
  [road('B',true,1612),0,0,[[254,7910],[255,8010],[272,8096],[324,8150],[410,8185],[468,8240],[488,8320],[489,8430]]],
  [bEast,bWest])
 add('oiWest','大井',road('B',true,1641),0,
  [yamate,0,0,[[501,7950],[525,8050],[512,8126],[465,8170],[390,8173],[307,8140],[264,8084],[257,7990]]],
  null,[c2,bWest])
 add('oiEast','大井',road('B',false,1603),0,
  [yamate,0,0,[[464,8630],[432,8530],[419,8440],[397,8350],[355,8275],[290,8210],[259,8135],[256,8010]]],
  null,[['C2','新宿　1 芝浦','Shinjuku   Shibaura'],bEast])
 farLeft(result.oiEast,4)
 farLeft(result.oiWest,4)
 // Only eastbound traffic can take the Oi connector to the Haneda line.
 const approach=result.oiEast.left
 add('oiLink','大井',{...approach,index:approach.start/25+15},0,
  [road('1H',true,201),0,0,[[350,8308],[285,8241],[206,8190],[130,8138],[81,8076],[71,7980]]],
  null,[['1','芝浦　都心環状','Shibaura   C1'],c2])
 return result
}
