import {add,geometry} from './kit.js'
import {carriageway,extraLine,outerLane} from './cross-section.js'
import {lanePaint} from './surfaces.js'
const {laneWidth,lane:laneX}=carriageway

// Lane separators, hatching, arrows and coloured guidance on the asphalt.
export function* roadPaint({oneWay,track,origin,L,at,align,widen,added,lanes,spiral,split,junctionTraits,strip,block,plate,piece,o}){
 if(spiral){
  for(const pos of [spiral.start+155,spiral.end-775,spiral.end-350]){
   if(pos<origin||pos>origin+L)continue
   plate(pos-origin,-3.8,4.3,1.5,1.5,c=>{
    c.fillStyle='#fff';c.strokeStyle='#cf2929';c.lineWidth=20
    c.beginPath();c.ellipse(256,96,225,85,0,0,Math.PI*2);c.fill();c.stroke()
    c.fillStyle='#193554';c.textAlign='center';c.font='bold 110px Arial'
    c.save();c.scale(2.35,1);c.fillText('40',109,135);c.restore()
   })
  }
  for(const side of [-1,1]){
   const color=side<0?0x176ba1:0xb74337
   for(let m=Math.max(origin,spiral.start+195);m<Math.min(origin+L,spiral.end);m+=5){
    block(m-origin,side*laneX,.018,2.95,.022,5.15,color)
   }
  }
 }
 yield* strip(-.085,.022,.085,.022,lanePaint,1,true)
 if(!oneWay)yield* strip(-.08,.026,.08,.026,lanePaint,1,true,true)
 // Additional lane separators and tapered hatch marks on both carriageways.
 for(const opposite of oneWay?[false]:[false,true]){
  const points=[],uv=[],side=opposite?1:-1
  function paint(d,x,e,z,width){
   const p=(m,u)=>at(m,side*u,.042,opposite,true)
   const a=p(d,x),b=p(d,x+width),c=p(e,z+width),f=p(e,z)
   for(const v of [a,b,c,a,c,f])points.push(v.x,v.y,v.z)
   uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
  }
  for(let d=-48;d<L+64;d+=4){
 if((d+48)%1200===0)yield
   const extra=widen(d)+(opposite?0:added(d))
   for(let n=0;n<(added(d)?1:2);n++){
    const extent=extra-n*laneWidth,x=extraLine(n)
    if(extent<.28)continue
    if((origin+d)%12===0)paint(d,x-.08,d+4,x-.08,.16)
    if(extent<2.65&&(origin+d)%8===0)paint(d,x+.08,d+2,x+extent-.18,.21)
   }
  }
  if(points.length){const g=geometry(points,uv);g.computeVertexNormals();add(g,lanePaint,track)}
 }
 for(const end of lanes.warnings){
  const d=end-origin-400
  if(d< -400||d>L)continue
  if(d>=0){
  block(d,-6.5,1.8,.16,3.6,.16,0xa7b6c3)
  plate(d,-6.5,3.5,4.6,1.85,c=>{
   c.fillStyle='#ffbe17';c.fillRect(0,0,512,192)
   c.fillStyle='#131a22';c.font='bold 75px sans-serif';c.textAlign='center'
   c.fillText('車線減少',256,86);c.font='bold 44px sans-serif';c.fillText('LANES END   400 m',256,158)
  })
  }
  const lost=Math.round((widen(d)-widen(end-origin))/laneWidth)
  for(let lane=0;lane<lost;lane++)for(const back of [340,270,204]){
   const m=end-origin-back-(lost-1-lane)*115,edge=outerLane(widen(d),lane)
   if(m<0||m>L)continue
   for(let k=0;k<20;k++){
    const x=-edge+k*.065
    align(o,m+k*.45,x,.054,true);o.scale.set(.23+(k>13?(20-k)*.18:0),.018,.51);piece(0xfff0bf)
   }
  }
 }
 // Direction colours on the approach, such as Hakozaki from Edobashi.
 const {laneColours}=junctionTraits
 if(laneColours&&split>0){
  for(let m=split-300;m<split-8;m+=8){
   for(const side of [-1,1]){
    const color=laneColours[side<0?0:1][0]
    block(m,side*laneX,.037,.26,.025,5,color)
    if((split-m)%32===12){
     for(let k=0;k<8;k++)for(const sign of [-1,1])
      block(m+2-k*.18,side*2+sign*k*.095,.053,.23,.018,.25,color)
    }
   }
  }
 }
}
