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
