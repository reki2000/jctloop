import {tex} from './kit.js'
import {hasParkingLane} from './rest.js'
import {sections} from './junction-data.js'
import {extent} from './fork-width.js'
import {advanceSign,directionSign,exitSign,parkingSign,hakoPanel,edoPanel,edoRingPanel,leftCurveWarning} from './guide-signs.js'

// Overhead gantries and roadside boards for junctions, exits and towns.
export function* signBoards({street,L,at,align,base,layout,widen,open,ramps,boards,roadCode,reverse,fork,split,added,lamps,block,plate,sign:board,rememberSign}){
 for(const {pos,j,e,hint,arrow,badge,town,signs,turn,shared,exitNumber,section} of boards){
  yield
  const {panel,centrePlate,curveWarning,gantry,laneColours}=sections[section]||{}
  if(signs&&!centrePlate){
   const three=gantry==='threeLanes'
   const outer=shared||sections[section].shift
   for(const side of [-1,1])block(pos,side*5.2,3.85,.18,7.7,.22,0xa2b0b9)
   for(const h of [5.6,7.65])block(pos,three?-1.75:outer?-3.5:0,h,three?14.2:outer?17.7:10.7,.14,.35,0x95a7b2)
   if(badge==='500 m'){
    plate(pos-.5,three?-1.75:outer?-3.5:0,6.55,8.15,2.7,c=>advanceSign(c,signs,turn,badge),true)
    continue
   }
   if(panel&&badge==='150 m'){
    plate(pos-.5,0,6.55,8.15,2.7,c=>advanceSign(c,signs,turn,badge),true)
    continue
   }
   if(panel&&badge==='40 m'){
    if(curveWarning)for(const m of [pos-8,pos+21]){
     if(m<0||m>=L)continue
     block(m+.35,-5,1.81,.12,3.62,.13,0x899398)
     plate(m,-4.8,4.25,1.37,1.37,leftCurveWarning)
     for(const side of [-1,1]){
      lamps.push({position:at(m-.17,-4.8+side*.52,4.25+side*.52),w:.56,h:.56,color:0xffb20a,warning:true})
     }
    }
    for(const side of [-1,0,1]){
     plate(pos-.5,side*3.12,6.6,side?4.28:1.83,side?2.15:1.8,c=>panel==='edoRing'?edoRingPanel(c,side,reverse):(panel==='edoUp'?edoPanel:hakoPanel)(c,side))
    }
    continue
   }
   for(const side of [-1,1]){
    const left=side<0
    const signX=three&&left?-4.1:shared?(left?-7.25:0):outer?(left?-3.38:0):side*2.48
    plate(pos-.5,signX,6.63,shared||three&&left?6.4:4.87,2.23,c=>{
     const color=laneColours?.[left?0:1][1]||'#fff'
     directionSign(c,signs[left?0:1],side,!turn||turn===side,color,badge==='150 m'?badge:'')
    },shared||three)
   }
   continue
  }
  if(signs){
   const extra=added(pos),center=-extra/2
   for(const x of [-5.2-extra,5.2])block(pos,x,3.95,.18,7.9,.24,0xabb4bf)
   for(const y of [5.8,7.95])block(pos,center,y,10.6+extra,.14,.28,0xc2cbd0)
   if(badge==='500 m'){
    plate(pos-.5,center,6.55,8.15,2.7,c=>advanceSign(c,signs,turn,badge),true)
   }else{
    const width=(10.6+extra-2.3)/2
    for(const side of [-1,1]){
     plate(pos-.5,center+side*(1.15+width/2),6.85,width,2.32,
      c=>directionSign(c,signs[side<0?0:1],side,!turn||side===turn),true)
    }
    plate(pos-.5,center,6.85,2.12,2.32,c=>{
     c.fillStyle='white';c.fillRect(0,0,512,192)
     c.strokeStyle=c.fillStyle='#00793b';c.lineWidth=7;c.strokeRect(8,5,496,182)
     c.textAlign='center';c.font='bold 61px sans-serif'
     c.fillText(centrePlate[0],256,69);c.font='bold 45px Arial';c.fillText(centrePlate[1],256,118)
     c.fillText(badge==='150 m'?'JCT 150 m':'JCT',256,168)
    },true)
   }
   continue
  }
  const overhead=layout(base+pos)
  const atEntry=ramps.some(r=>r.portal&&r.from>=pos&&r.from-pos<102)
  const side=!atEntry&&(town||open(pos)||(overhead.x<10.7&&overhead.other>overhead.own))
  const inset=fork&&pos>=split?5-extent(pos-split,fork.own,fork):0
  const center=inset?-fork.side*inset/2:-widen(pos)/2
  const x=side?(open(pos)?-11.8:-6.9):center,y=side?3.6:6.9
  if(side)block(pos,x,1.85,.16,3.7,.16,0x94a1b5)
  else{
   for(const s of [-1,1])if(!atEntry||s>0)block(pos,s*(5.2-(s===fork?.side?inset:0)),4,.18,8,.24,0x94a1b5)
   for(const h of [6.1,7.6])block(pos,center,h,10.7+widen(pos)-inset,.15,.32,0x8497ae)
  }
  const t=tex(1024,256,c=>{
   if(j.endsWith("PA 入口")&&hasParkingLane(roadCode,j.slice(0,-3)))return parkingSign(c,j,e,badge==="300 m")
   if(exitNumber&&!j.includes('・'))return exitSign(c,j,e,exitNumber,badge.endsWith(' m')?badge:'')
   if(street&&!town&&arrow==='↑'){
    c.fillStyle='#10458d';c.fillRect(0,0,1024,256)
    c.strokeStyle=c.fillStyle='#f3f4ec';c.lineWidth=6;c.strokeRect(8,8,1008,240)
    c.beginPath();c.moveTo(100,31);c.lineTo(159,107);c.lineTo(116,89)
    c.lineTo(116,217);c.lineTo(84,217);c.lineTo(84,89);c.lineTo(41,107);c.closePath();c.fill()
    const number={KEI1:15,KEI2:1,NAKA:17,TAMA:246,AOYA:246,KOS:20}[roadCode]
    const width=number?575:780
    c.font='bold 105px sans-serif';c.fillText(j,186,128,width)
    c.font='bold 49px Arial';c.fillText(e,188,206,width)
    if(number){
     c.beginPath();c.moveTo(782,56);c.quadraticCurveTo(880,31,978,56)
     c.quadraticCurveTo(977,159,880,217);c.quadraticCurveTo(783,159,782,56);c.stroke()
     c.textAlign='center';c.font='bold 69px Arial';c.fillText(number,880,148,159)
    }
    return
   }
   c.fillStyle=town?'#164a95':'#006846';c.fillRect(0,0,1024,256)
   c.strokeStyle=c.fillStyle='white';c.lineWidth=6;c.strokeRect(7,7,1010,242)
   if(town){
    c.textAlign='center';c.font='bold 110px sans-serif';c.fillText(j,512,132,965)
    c.font='bold 62px sans-serif';c.fillText(e,512,215,950);return
   }
   c.save();c.translate(82,88);c.rotate(arrow==='↖'?-.74:arrow==='↗'?.74:0)
   c.beginPath();c.moveTo(0,-58);c.lineTo(46,-10);c.lineTo(14,-10);c.lineTo(14,54)
   c.lineTo(-14,54);c.lineTo(-14,-10);c.lineTo(-46,-10);c.closePath();c.fill();c.restore()
   c.font='bold 75px sans-serif';c.fillText(j,160,93,610)
   c.font='bold 40px sans-serif';c.fillText(e,164,146,600)
   c.fillStyle='#e9ffad';c.font='bold 48px sans-serif';c.fillText(hint,30,222,960)
   c.fillStyle='#f7fff9';c.fillRect(788,30,205,110)
   c.fillStyle='#005c41';c.textAlign='center';c.font='bold 64px sans-serif';c.fillText(badge,891,107,183)
  })
  const sign=board(t,side?5.4:9.4-inset,side?1.55:2.45-inset*.18)
  align(sign,pos-.3,x,y,!side)
  rememberSign(sign)
 }
}
