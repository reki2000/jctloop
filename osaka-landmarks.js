import * as T from 'three'

const V=T.Vector3
const gold=0xf7bc41,ivory=0xfff4dc,red=0xd63323,steel=0xa2b3bc,glass=0x326485
const taper=new T.CylinderGeometry(.42,1,1,24)
const roof=new T.CylinderGeometry(.55,1,1,4,1,false,Math.PI/4)

// All dimensions are local metres. The same silhouettes remain at each
// distance, with fewer mullions, roof ornaments and lattice members.
export function osakaModel(kind,step,{box,beam,ring,sphere}){
 if(kind==='sun'){
  box(0,31,0,12,62,12,ivory,taper)
  box(0,63,0,6,7,2,gold,sphere)
  box(0,37,8,6,6,2,0xe2d7c5,sphere)
  box(0,37,-8,5,5,1,0x19232d,sphere)
  for(const s of [-1,1]){
   box(2*s,64,1.9,2.5,.85,.9,0x27201a)
   box(2*s,38,10,2,.7,.4,0x503721)
   for(let i=0;i<16;i+=step){
    const t=i/16
    const p=u=>new V(s*(5+20*u),29+13*u*u,0)
    beam(p(t),p(t+step/16),7-5*t,ivory)
    const stripe=u=>new V(s*(5+2*Math.sin(10*u)),5+25*u,10-4*u)
    beam(stripe(t),stripe(t+step/16),1.7,red)
   }
  }
  box(0,36,10,1,2,1,ivory,sphere)
  box(0,33,10,2,.5,.6,0x572519)
  box(0,1,0,104,2,71,0x64994b,sphere)
  for(let i=0;i<48;i+=step){
   const a=i*Math.PI/24
   box(80*Math.cos(a),6,52*Math.sin(a),7,7,7,i%3?0x357447:0x749741,sphere)
  }
 }else if(kind==='harukas'){
  for(const [x,y,w,h,d] of [[0,0,127,82,76],[7,82,102,92,64],[16,174,79,126,53]]){
   box(x,y+h/2,0,w,h,d,glass)
   for(let i=2;i<h;i+=4*step)box(x,y+i,0,w+.6,.7,d+.6,steel)
   for(let i=2;i<w;i+=5*step)box(x-w/2+i,y+h/2,0,.6,h,d+1,0xaacdd7)
   box(x,y+h-2,0,w+1,4,d+1,0x91bac8)
  }
 }else if(kind==='osakaCastle'){
  box(0,6,0,48,12,37,0x8a8271)
  for(let i=0;i<5;i++){
   const w=39-5*i,y=12+i*8
   box(0,y+4,0,w,8,w*.78,ivory)
   box(0,y+8,0,(w+11)*.71,6,(w*.78+11)*.71,0x30776a,roof)
   for(let j=1;j<w-1;j+=3*step)box(j-w/2,y+4,0,1.5,3,w*.78+.3,0x303934)
   for(const s of [-1,1])box(s*(w/2+4),y+7,0,2,2,w*.78+9,gold)
  }
  for(const s of [-1,1])box(6*s,53,0,1.4,4,2,gold)
 }else if(kind==='tsutenkaku'){
  for(const s of [-1,1])for(const t of [-1,1]){
   const p=(u,side=s)=>new V(side*(4+12*(1-u)**3),78*u,t*(4+12*(1-u)**3))
   for(let i=0;i<16;i+=step){
    beam(p(i/16),p((i+step)/16),1.8,steel)
    beam(p(i/16),p((i+step)/16,-s),.8,steel)
   }
  }
  box(0,20,0,27,5,27,steel)
  for(let i=0;i<4;i++)ring(78+4*i,11-i*.7,4,i%2?glass:steel)
  ring(94,7,4,red);ring(102,1,12,ivory)
 }else if(kind==='kyocera'){
  ring(22,113,44,steel)
  box(0,42,0,115,30,115,0xdae0e4,sphere)
  for(let i=0;i<64;i+=step){
   const a=i*Math.PI/32
   for(let j=0;j<3;j++)box(115*Math.cos(a),23+j*9+5*Math.sin(6*a),115*Math.sin(a),11,5,12*step,j===1?glass:ivory,undefined,a)
  }
 }else if(kind==='gateTower'){
  // The Umeda ramp occupies floors 5–7. Leave a full-width void,
  // including clearance for parapets, trucks and the chase camera.
  ring(9,15,18,steel);ring(46,15,36,steel)
  for(let i=1;i<16;i+=step)if(i<4||i>7)ring(i*4,15.25,2.2,glass)
  for(const side of [-1,1]){
   box(0,23,side*13,16,10,5,steel)
   // Service shafts flank the independent expressway deck.
   box(0,32,side*15,7,64,5,ivory)
   box(0,32,side*17.6,3,62,.4,glass)
  }
  for(let i=0;i<48;i+=step){
   const a=i*Math.PI/24,x=15.25*Math.cos(a),z=15.25*Math.sin(a)
   box(x,46,z,.5,36,.5,steel)
   box(x,9,z,.5,18,.5,steel)
  }
 }
}
