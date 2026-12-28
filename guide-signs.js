// Draw at 512 x 192. Reference: Shutoko Drivers' Site, guidance examples 4–7.
const green='#008445'
function face(c){
 c.fillStyle=green
 c.fillRect(0,0,512,192)
 c.strokeStyle=c.fillStyle='white'
 c.lineWidth=3
 c.strokeRect(3,3,506,186)
 c.textAlign='center'
 c.lineJoin='round'
}
function text(c,label,x,y,size,width){
 c.font='bold '+size+'px Arial, sans-serif'
 c.fillText(label,x,y,width)
}
function mark(c,id,x,y){
 const code=String(id).replace(/^(1|6)[UHMS]$/,'$1')
 c.save()
 c.translate(x,y)
 c.scale(1.14,1)
 c.beginPath()
 if(/^C\d/.test(code))c.arc(0,0,27,0,Math.PI*2)
 else if(/^E/.test(code))c.roundRect(-32,-23,64,46,4)
 else{
  c.moveTo(-25,-26);c.lineTo(25,-26);c.lineTo(25,1)
  c.arc(0,1,25,0,Math.PI);c.closePath()
 }
 c.stroke()
 text(c,code,0,12,35,code.startsWith('E')?57:44)
 c.restore()
}
function arrow(c,x,y,angle,length,color='white'){
 c.save();c.translate(x,y);c.rotate(angle)
 c.fillStyle=color
 c.beginPath()
 c.moveTo(0,0);c.lineTo(24,34);c.lineTo(8,34);c.lineTo(8,length)
 c.lineTo(-8,length);c.lineTo(-8,34);c.lineTo(-24,34);c.closePath();c.fill()
 c.restore()
}
export const takebashi=[
 ['5','北池袋','Kita-ikebukuro','E17','関越道','KAN-ETSU EXP'],
 ['C1','神田橋','Kandabashi','6','箱崎','Hakozaki']
]
export function advanceSign(c,rows,turn,distance){
 face(c)
 for(const [i,[code,jp,en,next,j2,e2]] of rows.entries()){
  const x=i?410:102,side=i?1:-1
  mark(c,code,x-side*47,41)
  text(c,jp,x,112,39,174)
  text(c,en,x,142,23,177)
  if(next)text(c,next+' '+j2+'  '+e2,x,173,20,175)
  if(!turn||side===turn)arrow(c,256+side*61,44,side*.78,87)
 }
 if(turn)arrow(c,256,14,0,122)
 else c.fillRect(248,102,16,34)
 text(c,distance,256,173,30,106)
}
export function directionSign(c,row,side,diagonal,color,distance){
 face(c)
 const [code,jp,en,next,j2,e2]=row
 const x=side<0?177:335,m=side<0?315:197
 arrow(c,side<0?384:128,21,diagonal?side*.54:0,diagonal?165:149,color)
 if(next){
  mark(c,code,m,49);mark(c,next,m,138)
  for(const [n,a,b] of [[0,jp,en],[88,j2,e2]]){
   text(c,a,x,n+53,42,188);text(c,b,x,n+81,24,188)
  }
 }else{
  mark(c,code,m,47)
  text(c,jp,x,106,52,319);text(c,en,x,147,29,319)
  if(distance)text(c,distance,x,46,30,146)
 }
}
export function exitSign(c,j,e,number,distance){
 c.save();c.scale(2,4/3);face(c)
 text(c,j.replace(/^\S+\s+(?=.+ 出口$)/,s=>/\d/.test(s)?'':s).replace(/ 出口$/,''),174,71,59,306)
 text(c,e.replace(/^[A-Z]?\d+ /,'').replace(/ (Entry\/Exit|Exit)$/,''),174,111,32,304)
 c.fillRect(38,128,272,46);c.fillStyle=green
 text(c,'出口  '+number,174,164,37,257)
 if(distance){
  c.fillStyle='white';c.fillRect(429,25,16,109)
  arrow(c,361,36,-.82,105)
  text(c,distance,414,172,34,152)
 }else arrow(c,360,25,-.53,165)
 c.restore()
}

export function parkingSign(c,j,e,advance){
 c.save();c.scale(2,4/3);face(c)
 c.fillRect(33,30,104,130)
 c.fillStyle='#115398'
 text(c,'P',85,139,121,96)
 c.fillStyle='white'
 text(c,j.replace(/PA 入口$/,''),248,90,59,193)
 text(c,e,248,138,29,190)
 arrow(c,370,32,-.54,advance?114:148)
 if(advance)text(c,'300 m',420,164,32,139)
 c.restore()
}

// Route 6 inbound, Hakozaki. The lower badges identify onward routes.
export const hakoInbound=[
 ['9','深川','Fukagawa','B','湾岸線','Bayshore'],
 ['6','江戸橋','Edobashi','C1','銀座','Ginza']
]
function junctionName(c,jp,en){
  c.fillStyle='white';c.fillRect(0,0,512,192)
  c.strokeStyle=c.fillStyle=green;c.lineWidth=6;c.strokeRect(8,4,496,184)
  c.textAlign='center'
  text(c,jp,256,68,64,442)
  text(c,en,256,120,48,444)
  text(c,'JCT',256,169,45,355)
}
export function hakoPanel(c,side){
 if(!side)return junctionName(c,"箱 崎","Hakozaki")
 face(c)
 const left=side<0,[route,,,next,jp,en]=hakoInbound[left?0:1]
 const x=left?320:180
 mark(c,route,x,53);mark(c,next,x,137)
 arrow(c,left?384:105,23,left?-.49:0,152)
 text(c,jp,left?150:361,90,58,232)
 text(c,en,left?150:361,142,33,235)
}

export function leftCurveWarning(c){
 c.save()
 c.scale(512,192)
 c.fillStyle='#eceee9';c.fillRect(0,0,1,1)
 c.fillStyle='#151819'
 for(const x of [.12,.88])for(const y of [.12,.88]){
  c.beginPath();c.arc(x,y,.093,0,Math.PI*2);c.fill()
 }
 c.translate(.5,.5);c.rotate(Math.PI/4)
 c.fillStyle='#ffca1f';c.fillRect(-.325,-.325,.65,.65)
 c.strokeStyle=c.fillStyle='#151819';c.lineWidth=.017
 c.strokeRect(-.325,-.325,.65,.65)
 c.rotate(-Math.PI/4);c.lineWidth=.074
 c.beginPath();c.moveTo(.15,.22);c.quadraticCurveTo(.14,-.115,-.095,-.115);c.stroke()
 c.beginPath();c.moveTo(-.22,-.115);c.lineTo(-.062,-.233);c.lineTo(-.062,.003);c.closePath();c.fill()
 c.restore()
}

export const edoInbound=[
 ['C1','銀座','Ginza','1','横浜','Yokohama'],
 ['C1','神田橋','Kandabashi','5','北池袋','Kita-ikebukuro']
]
export function edoPanel(c,side){
 if(!side)return junctionName(c,'江戸橋','Edobashi')
 face(c)
 const left=side<0,[route,jp,en,next,j2,e2]=edoInbound[left?0:1]
 const x=left?215:240
 mark(c,route,left?341:98,51)
 mark(c,next,left?341:98,138)
 arrow(c,left?405:38,28,left?-.49:0,145)
 text(c,jp,x,49,39,165);text(c,en,x,79,27,168)
 text(c,j2,x,135,39,165);text(c,e2,x,165,27,168)
 c.save()
 c.translate(left?65:417,0)
 if(left){
  c.fillStyle='#1266a2';c.fillRect(-49,10,98,98)
  for(let i=0;i<5;i++){
   c.strokeStyle=['#f46','#fb4','#fd6','#6d9','#7cf'][i]
   c.beginPath();c.moveTo(-46,47+i*4);c.lineTo(-12,13+i*4);c.stroke()
  }
  c.strokeStyle='white'
  c.fillRect(-19,27,5,76);c.fillRect(-6,27,5,76)
  c.beginPath();c.moveTo(-47,94);c.lineTo(46,76);c.moveTo(-47,86);c.lineTo(-17,30)
  c.quadraticCurveTo(9,67,46,65);c.stroke()
  text(c,'レインボーブリッジ',0,137,23,112)
  text(c,'Rainbow Bridge',0,164,19,110)
 }else{
  c.fillRect(-82,18,2,156)
  c.strokeRect(-30,19,60,65)
  for(const d of [-1,1]){c.beginPath();c.moveTo(d*7,24);c.lineTo(d*17,78);c.stroke()}
  c.fillRect(-23,42,46,5)
  text(c,'中央道',0,122,34,143);text(c,'Chuo',0,155,26,135)
 }
 c.restore()
}

// Two playable choices from Ginza. The 9 and 6 destinations share the
// eastern ramp until Hakozaki, so keep them together on the right.
export function edoRingPanel(c,side,outer){
 if(!side)return junctionName(c,'江戸橋','Edobashi')
 face(c)
 const left=side<0
 if(outer){
  arrow(c,left?37:475,24,side*.46,153)
  const x=left?239:271
  mark(c,left?'6':'C1',left?429:77,50)
  text(c,left?'湾岸線':'羽田',x,48,40,204)
  text(c,left?'Bayshore':'Haneda',x,79,27,199)
  text(c,left?'箱崎':'銀座',x,132,42,194)
  text(c,left?'Hakozaki':'Ginza',x,166,28,183)
  for(const [i,code] of (left?['9','7','B']:['1','11','2']).entries()){
   c.save();c.translate((left?391:27)+i*46,131);c.scale(.62,.72)
   mark(c,code,0,0);c.restore()
  }
  return
 }
 const rows=left?[['C1','神田橋','Kandabashi'],['1','上野','Ueno']]:
  [['9','湾岸線','Bayshore'],['6','箱崎','Hakozaki']]
 const x=left?190:315
 for(const [i,[code,jp,en]] of rows.entries()){
  mark(c,code,x-127,49+i*89)
  text(c,jp,x,43+i*89,38,166)
  text(c,en,x,74+i*89,25,169)
 }
 arrow(c,left?390:108,165,Math.PI,141)
}
