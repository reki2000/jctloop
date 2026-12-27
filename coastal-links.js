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
export function coastalLinks(network){
 const result={}
 function road(code,rev,index){
  const rid=network.findIndex(r=>r.code===code),p=network[rid].path
  return {rid,rev,path:rev?p.slice().reverse():p,index:rev?p.length-1-index:index}
 }
 function add(section,name,source,lead,left,right,signs){
  const {rid,rev,path,index}=source,i=index-lead
  const f={section,name:name+'JCT',rid,rev,at:i*25,side:right?1:-1,seam:!!(left&&right)||!signs,only:!signs,signs}
  function leg([dest,advance,n],side){
   const j=dest.index-advance
   return {rid:dest.rid,rev:dest.rev,start:j*25,path:join(path,i,dest.path,j,n,section.endsWith('West')),section,name:f.name,side,coastal:true,only:f.only}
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
   const fork=result[section]
   fork.shift=fork.left.shift=shift
   fork.ja=fork.ja.replace('左 ','左端 ').replace('右 ','直進 ')
   fork.en=fork.en.replace('Left ','Far left ').replace('Right ','Ahead ')
  }
  add(key,name,road(code,false,end),7,[road('B',false,bay),4,13],[road('B',true,bay),4,13],
   [['B','葛西　千葉','Kasai   Chiba'],['B','大井　横浜','Oi   Yokohama']])
 }
 return result
}
