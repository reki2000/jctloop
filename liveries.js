import * as T from 'three'

// Fictional hauliers. Each has a cab colour, body colour and printed art.
export const liveries=[
 {ja:'クジラ物流',en:'KUJIRA LOGI',cab:0x1f5fa8,body:0xf2f5f7,ink:'#1f5fa8',accent:'#58b6e6',tel:'鯨のように、でっかく運ぶ。',logo:'whale',style:'wave'},
 {ja:'ソラマメ冷凍便',en:'SORAMAME COLD CHAIN',cab:0xe9eef0,body:0xffffff,ink:'#1d7a46',accent:'#9ccf3c',tel:'-25℃  冷凍・冷蔵',logo:'bean',style:'band'},
 {ja:'月見運輸',en:'TSUKIMI TRANSPORT',cab:0x26304e,body:0x232c49,ink:'#f6d365',accent:'#f0b429',tel:'深夜も安全運転',logo:'moon',style:'dark'},
 {ja:'アカネ急配',en:'AKANE EXPRESS',cab:0xc8372d,body:0xf6f1e6,ink:'#c8372d',accent:'#f08a3c',tel:'関東一円 当日配送',logo:'arrow',style:'slash'},
 {ja:'トビウオ便',en:'TOBIUO LINE',cab:0x178c8c,body:0xe5f3f1,ink:'#0f6d72',accent:'#ffcf3f',tel:'港から街へ',logo:'fish',style:'wave'},
 {ja:'ムギワラ製パン',en:'MUGIWARA BAKERY',cab:0xf0c14b,body:0xfdf4dc,ink:'#8a4b1f',accent:'#e39a3b',tel:'焼きたてをお届け中',logo:'bread',style:'band'}
].map((l,index)=>({...l,index}))

export function logo(c,kind,x,y,r,ink,accent){
 c.save();c.translate(x,y);c.scale(r/100,r/100);c.lineCap=c.lineJoin='round'
 const fill=(color,draw)=>{c.fillStyle=color;c.beginPath();draw();c.fill()}
 if(kind==='whale'){
  fill(ink,()=>{c.moveTo(-95,5);c.bezierCurveTo(-90,-62,20,-72,55,-12);c.quadraticCurveTo(72,2,82,-32);c.quadraticCurveTo(58,-42,56,-66);c.quadraticCurveTo(86,-64,92,-44);c.quadraticCurveTo(104,-62,128,-58);c.quadraticCurveTo(122,-34,100,-28);c.bezierCurveTo(98,62,-86,72,-95,5)})
  fill('#fff',()=>c.arc(-58,-4,7,0,7))
  c.strokeStyle=accent;c.lineWidth=9;for(const s of [-1,1]){c.beginPath();c.moveTo(-30,-62);c.quadraticCurveTo(-30,-92,-30+s*28,-88);c.stroke()}
 }else if(kind==='bean'){
  fill(ink,()=>{c.moveTo(-80,-20);c.bezierCurveTo(-70,-90,70,-90,80,-10);c.bezierCurveTo(84,50,30,66,14,28);c.bezierCurveTo(0,0,-20,4,-32,28);c.bezierCurveTo(-54,62,-90,30,-80,-20)})
  c.strokeStyle='#fff';c.lineWidth=8;for(let i=0;i<3;i++){const a=i*Math.PI/3;c.beginPath();c.moveTo(-26*Math.cos(a),-34-26*Math.sin(a));c.lineTo(26*Math.cos(a),-34+26*Math.sin(a));c.stroke()}
  c.fillStyle=accent;c.beginPath();c.ellipse(62,-74,30,13,-.6,0,7);c.fill()
 }else if(kind==='moon'){
  fill(ink,()=>c.arc(0,0,82,0,7))
  fill('#232c49',()=>c.ellipse(-8,18,34,26,0,0,7));fill('#232c49',()=>{c.ellipse(-22,-22,9,28,-.2,0,7);c.ellipse(4,-24,9,28,.2,0,7)})
 }else if(kind==='arrow'){
  fill(ink,()=>{c.moveTo(-95,48);c.lineTo(-45,-52);c.lineTo(20,-52);c.lineTo(20,-86);c.lineTo(105,-2);c.lineTo(20,82);c.lineTo(20,48)})
  fill(accent,()=>{c.moveTo(-50,28);c.lineTo(-22,-30);c.lineTo(8,-30);c.lineTo(-20,28)})
 }else if(kind==='fish'){
  fill(ink,()=>{c.moveTo(-98,0);c.quadraticCurveTo(-20,-52,62,-6);c.lineTo(104,-42);c.lineTo(92,2);c.lineTo(108,44);c.lineTo(62,10);c.quadraticCurveTo(-20,46,-98,0)})
  fill(accent,()=>{c.moveTo(-34,-24);c.quadraticCurveTo(10,-104,84,-88);c.quadraticCurveTo(40,-56,16,-22)})
  fill('#fff',()=>c.arc(-66,-5,7,0,7))
 }else{
  fill(accent,()=>{c.moveTo(-80,60);c.lineTo(-80,-8);c.bezierCurveTo(-120,-80,-30,-88,0,-62);c.bezierCurveTo(30,-88,120,-80,80,-8);c.lineTo(80,60)})
  c.strokeStyle=ink;c.lineWidth=10;c.stroke()
  for(const s of [-34,0,34]){c.beginPath();c.moveTo(s-10,30);c.lineTo(s+10,-16);c.stroke()}
 }
 c.restore()
}

// Six rows of one shared sheet: side art on the left, rear doors on the right.
const rows=liveries.length,sideShare=.82
let material
export function cargoMaterial(){
 if(material)return material
 material=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,metalness:.05,side:T.DoubleSide})
 if(typeof document==='undefined')return material
 const canvas=document.createElement('canvas')
 canvas.width=2048;canvas.height=256*rows
 const c=canvas.getContext('2d')
 for(const l of liveries){
  const y=l.index*256,w=2048*sideShare,base='#'+l.body.toString(16).padStart(6,'0')
  c.save();c.beginPath();c.rect(0,y,2048,256);c.clip()
  c.fillStyle=base;c.fillRect(0,y,2048,256)
  c.save();c.beginPath();c.rect(0,y,w,256);c.clip()
  if(l.style==='wave')for(const [k,color] of [[0,l.accent],[26,l.ink]]){
   c.fillStyle=color;c.beginPath();c.moveTo(0,y+256)
   for(let x=0;x<=w;x+=16)c.lineTo(x,y+202+k-22*Math.sin(x/150+k)-x/w*18)
   c.lineTo(w,y+256);c.fill()
  }
  if(l.style==='band'){c.fillStyle=l.ink;c.fillRect(0,y+206,w,50);c.fillStyle=l.accent;c.fillRect(0,y+192,w,14)}
  if(l.style==='dark'){
   c.fillStyle=l.accent;c.fillRect(0,y+226,w,8)
   c.fillStyle='#ffffffb0';for(let i=0;i<60;i++)c.fillRect(i*397%w,y+(i*73)%200,2+i%3,2+i%3)
  }
  if(l.style==='slash')for(const [x,width,color] of [[1240,190,l.ink],[1450,70,l.accent],[1545,30,l.ink]]){
   c.fillStyle=color;c.beginPath();c.moveTo(x+110,y);c.lineTo(x+110+width,y);c.lineTo(x+width,y+256);c.lineTo(x,y+256);c.fill()
  }
  logo(c,l.logo,190,y+112,92,l.ink,l.accent)
  c.fillStyle=l.ink;c.textBaseline='alphabetic';c.textAlign='left'
  c.font='900 118px "Hiragino Kaku Gothic ProN","Yu Gothic UI","Noto Sans JP",sans-serif';c.fillText(l.ja,335,y+124,880)
  c.font='italic 700 50px Barlow,Arial,sans-serif';c.fillText(l.en,340,y+180,620)
  c.font='700 34px "Hiragino Kaku Gothic ProN","Yu Gothic UI","Noto Sans JP",sans-serif'
  if(l.style!=='slash')c.fillText(l.tel,1270,y+112,380)
  // Panel joints and light road grime along the lower edge.
  c.fillStyle='#1118';for(let x=0;x<w;x+=w/9)c.fillRect(x,y,1.5,256)
  c.restore()
  const grime=c.createLinearGradient(0,y+170,0,y+256);grime.addColorStop(0,'#35302800');grime.addColorStop(1,'#35302848')
  c.fillStyle=grime;c.fillRect(0,y+170,2048,86)
  const x=w,r=2048-w
  c.fillStyle='#1119';c.fillRect(x+r/2-1,y,3,256)
  logo(c,l.logo,x+r/2,y+78,46,l.ink,l.accent)
  c.fillStyle=l.ink;c.textAlign='center';c.font='900 46px "Hiragino Kaku Gothic ProN","Yu Gothic UI","Noto Sans JP",sans-serif';c.fillText(l.ja,x+r/2,y+168,r-36)
  c.font='700 24px Barlow,Arial,sans-serif';c.fillText(l.en,x+r/2,y+202,r-40)
  c.restore()
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 material.map=map
 return material
}

// Two side panels and the rear doors, just proud of the cargo body.
export function cargoGeometry(width,low,high,front,back,row){
 const p=[],n=[],uv=[],x=width/2+.004,z=back+.018
 const v0=1-(row+1)/rows,v1=1-row/rows,inset=.004
 function face(a,b,normal,u0,u1){
  for(const [q,h,u] of [[a,low,u0],[b,low,u1],[b,high,u1],[a,low,u0],[b,high,u1],[a,high,u0]]){
   p.push(q[0],h,q[1]);n.push(...normal);uv.push(u,h===low?v0+inset:v1-inset)
  }
 }
 face([-x,front],[-x,back],[-1,0,0],.001,sideShare-.002)
 face([x,back],[x,front],[1,0,0],.001,sideShare-.002)
 face([-x+.07,z],[x-.07,z],[0,0,1],sideShare+.002,.999)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 return g
}
