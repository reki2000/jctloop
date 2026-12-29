import * as T from 'three'
import {natural} from './grain.js'
import {water as sea} from './water.js'
import {wallLining,ceiling} from './tunnel-lining.js'

// Approximate game chainages in metres along the Tokyo–Komaki reference.
// Widths, structures and portals are scenic models, not survey drawings.
// The network and the long drive were projected with slightly different
// east-west scales. Interpolate between shared N06-23 interchange anchors.
const anchors=[[0,0],[34050,33900],[40200,40050],[83850,83425],[88950,88500],[146625,145900],[162150,161350],[346700,345900]]
const crossings=[
  [3365,510,'多摩川','Tama River'],[13108,150,'鶴見川','Tsurumi River'],
  [34450,560,'相模川','Sagami River'],[60650,380,'酒匂川','Sakawa River'],
  [126550,870,'富士川','Fuji River'],[164200,775,'安倍川','Abe River'],
  [183700,1090,'大井川','Oi River'],[228800,1030,'天竜川','Tenryu River'],
  [247300,655,'浜名湖','Lake Hamana'],[250600,530,'浜名湖','Lake Hamana'],
  [274500,360,'豊川','Toyo River'],[297900,435,'矢作川','Yahagi River']
]
const bores=[
  [62800,480,'吾妻山','Azumayama'],[64650,645,'高松','Takamatsu'],
  [67300,1780,'都夫良野','Toburano'],[74900,380,'小山','Oyama'],
  [143120,735,'興津','Okitsu'],[166600,2400,'日本坂','Nihonzaka'],
  [201800,630,'小笠山','Ogasayama'],[258700,470,'宇利','Uri']
]
const oxide=natural(new T.MeshLambertMaterial({color:0xba4b35}),'steel')
const beamSteel=natural(new T.MeshLambertMaterial({color:0x537986}),'steel')
const bank=natural(new T.MeshLambertMaterial({color:0x81857d}),'concrete')
const girder=natural(new T.MeshLambertMaterial({color:0x626c7a}),'steel')
const portal=natural(new T.MeshLambertMaterial({color:0xaaa99f}),'concrete')
const tile=new T.MeshBasicMaterial({color:0x65676b})
const fluorescent=new T.MeshBasicMaterial({color:0xffe5ac})

// long: the drive to Hakata, whose own stations the anchors are given in.
export function tomeiStation(d,total,reverse,long=false){
    if(long)return reverse?total-d:d
    let i=1
    while(i<anchors.length-1&&d>anchors[i][0])i++
    const [a,b]=anchors[i-1],[c,e]=anchors[i]
    const s=b+(d-a)*(e-b)/(c-a)
    return reverse?total-s:s
  }
export function tomeiBridge(m,total,reverse,long){
 return crossings.some(([d,w])=>Math.abs(m-tomeiStation(d,total,reverse,long))<w/2)
}
export function mountainBores(total,reverse,long){
  return bores.map(([start,len])=>[tomeiStation(start,total,reverse,long),tomeiStation(start+len,total,reverse,long)].sort((a,b)=>a-b))
}

export function tomeiScenery({net,total,reverse,offset,length,events,at,bar,beam,panel,random}){
  const station=d=>tomeiStation(d,total,reverse,!net)
  const end=offset+length
  const near=(d,pad=0)=>d>=offset-pad&&d<=end+pad
  const point=(d,x=0,y=0,other=false)=>at(d-offset,x,y,other)
  function sign(d,x,y,ja,en){
    if(!near(d))return
    panel(d,x,y,4,1,c=>{
      c.fillStyle='#144b5c';c.fillRect(0,0,1024,256)
      c.strokeStyle='#fff';c.lineWidth=9;c.strokeRect(6,6,1012,244)
      c.fillStyle='white';c.textAlign='center';c.font='bold 110px sans-serif';c.fillText(ja,512,130,965)
      c.font='bold 69px sans-serif';c.fillText(en,512,219,960)
    })
    bar(d+.13,x,y/2,.15,y,.15,girder)
  }
  const spans=[]
  for(const [start,len,ja,en] of bores){
    const [a,b]=[station(start),station(start+len)].sort((x,y)=>x-y)
    if(a>end+150||b<offset-150)continue
    sign(a-52,-8.1,3.3,ja+'トンネル',en+' Tunnel')
    // Opposite bore follows its own vertical profile in the Ashigara hills.
    for(let d=Math.max(a,offset);d<Math.min(b,end);d+=15){
      const e=Math.min(b,d+15,end)
      for(let side of [-1,1]){
        const x=5.38*side
        const wall=bar(d,x,0,.32,4,e-d+.3,wallLining)
        const p=point(d,x,1.9,true),q=point(e,x,1.9,true)
        wall.position.lerpVectors(p,q,.5);wall.lookAt(q);wall.scale.z=p.distanceTo(q)+.24
        beam(point(d,side*4.4,5.4,true),point(e,side*4.4,5.4,true),.17,fluorescent)
      }
      const roof=bar(d,0,0,11.2,.55,e-d+.3,ceiling)
      const p=point(d,0,7.5,true),q=point(e,0,7.5,true)
      roof.position.lerpVectors(p,q,.5);roof.lookAt(q);roof.scale.z=p.distanceTo(q)+.24
      for(let side of [-1,1]){
        const p=point(d,side*4.2,5.65,true),q=point(e,side*4.2,5.65,true)
        const slab=bar(d,0,0,.46,5,e-d+.3,ceiling)
        slab.position.lerpVectors(p,q,.5);slab.lookAt(q);slab.rotateZ(side*.57)
      }
    }
  }
  for(const [ref,width,ja,en] of crossings){
    const d=station(ref)
    if(!near(d,width/2+150))continue
    spans.push([d,width])
    if(ref>14000)sign(d-width/2-15,-7.7,3.4,ja,en)
    // Level water below the lowest point of both decks.
    const level=Math.min(...[-.5,-.25,0,.25,.5].map(k=>point(d+width*k).y))-11
    const water=bar(d,0,0,1250,.24,width,sea)
    water.position.y=level;water.rotation.order='YXZ';water.rotation.x=water.rotation.z=0
    for(const k of [-1,1]){
      const berm=bar(d+k*width/2,0,0,950,7,27,bank)
      berm.position.y=level+2;berm.quaternion.copy(water.quaternion)
      if(!near(d+k*width/2,50))continue
      for(let j=-5;j<=5;j++){
        if(j>=0&&j<2)continue
        const post=bar(d+k*width/2,j*24,0,1,8,1,portal)
        post.position.y=level+6
      }
    }
    const truss=width>480, steel=width>800?oxide:beamSteel
    for(let s=d-width/2;s<d+width/2;s+=32){
      if(!near(s,60))continue
      const e=Math.min(s+32,d+width/2)
      bar(s,0,-8,2.5,13,3,girder)
      bar(s,0,-1.9,10.7,1.5,3,portal)
      for(const side of [-1,1]){
        const x=side<0?-6.05:17.3
        beam(point(s,x,-.66),point(e,x,-.66),1.1,steel)
        if(!truss)continue
        beam(point(s,x,0),point(s,x,7),.46,steel)
        beam(point(s,x,7),point(e,x,7),.44,steel)
        for(let i=0;i<4;i++)beam(point(s+(e-s)*i/4,x,i%2?7:0),point(s+(e-s)*(i+1)/4,x,i%2?0:7),.28,steel)
      }
    }
  }
  // Curved, grade-separated JCT flyovers. The two centre spans have no
  // columns over either carriageway. The nearest deck is 14 m overhead.
  for(const [d,name] of events){
    if(!name.includes('JCT')||!near(d,180)||(!net&&(reverse?total-d:d)>346695))continue
    const count=/海老名|御殿場|清水|豊田|小牧/.test(name)?2:1
    for(let layer=0;layer<count;layer++){
      const f=layer?1:-1
      const v=(x,h,side=0)=>point(d+f*(x*.68+x*x*.0017)+layer*48+side,x,16+layer*8+h)
      for(let x=-128;x<144;x+=16){
        const a=v(x,0),b=v(x+16,0)
        const deck=(h,w,t,mat,z=0)=>{
          const m=bar(d,0,0,w,t,a.distanceTo(b)+.72,mat)
          m.position.lerpVectors(v(x,h,z),v(x+16,h,z),.5);m.lookAt(v(x+16,h,z))
        }
        deck(0,10,1.1,girder)
        deck(-1.05,8.3,1.1,beamSteel)
        for(let k of [-1,1]){
          deck(1,.38,1.1,portal,k*5.4)
          deck(1.66,.19,.23,tile,k*5.4)
        }
        if(x%32===0&&(x<=-32||x>=32)){
          const p=bar(d,0,0,2.8,33,2.8,portal)
          p.position.copy(a);p.position.y-=17.7
        }
      }
    }
  }
  return {station,river:d=>spans.some(([mid,w])=>Math.abs(d-mid)<w/2+90)}
}
