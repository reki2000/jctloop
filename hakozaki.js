// Lower deck based on the posted rotary plan, PA photographs and the
// 6M axis. Dimensions are fitted to the game's 25 m grid.
const R=125/Math.PI,A=137.5,theta=.535
const cos=Math.cos(theta),sin=Math.sin(theta)
function local(d){
 d=(d+800)%800
 if(d<275)return [d-A,-R]
 if(d<400)return [A+R*Math.sin((d-275)/R),-R*Math.cos((d-275)/R)]
 if(d<675)return [A-(d-400),R]
 return [-A-R*Math.sin((d-675)/R),R*Math.cos((d-675)/R)]
}
export function rotaryPoint(d){
 const [x,z]=local(d)
 return [3410+x*cos+z*sin,-215-x*sin+z*cos,-28]
}
const stops=[
 [60,'601 箱崎入口','601 Hakozaki entry'],
 [145,'6 都心環状線から合流','6 From C1'],
 [235,'604 浜町出口','604 Hamacho exit'],
 [270,'6 向島・7 小松川','6 Mukojima / 7 Komatsugawa'],
 [300,'603 清洲橋出口','603 Kiyosubashi exit'],
 [385,'6 向島方面から合流','6 From Mukojima'],
 [430,'箱崎PA','Hakozaki PA'],
 [505,'604 浜町入口','604 Hamacho entry'],
 [540,'6 都心環状線方面','6 To C1'],
 [575,'9 深川・湾岸線','9 Fukagawa / Bayshore'],
 [610,'9 深川方面から合流','9 From Fukagawa'],
 [665,'602 箱崎出口','602 Hakozaki exit']]
export const rotary={code:'HR',ja:'箱崎ロータリー・一周練習',en:'Hakozaki rotary practice',
 path:Object.freeze(Array.from({length:33},(_,i)=>rotaryPoint(i*25))),ev:[]}
export const rotaryEvents=()=>stops.map(([d,j,e])=>[d,j,e,'sight',null,'下層・右回り一方通行','Lower level · clockwise only'])

// Instanced road furniture. Local x runs northeast along the Mukojima line.
export function lowerDeck({model,cube,paint,practice,plate}){
 function block(x,y,z,w,h,l,mat,angle=0){
  const o=model(cube,mat)
  o.position.set(3410+x*cos+z*sin,y-(practice?7.84:12.8),-215-x*sin+z*cos)
  o.rotation.y=theta-angle;o.scale.set(w,h,l)
 }
 const {pavement,white,grey,blue,amber,dark}=paint
 for(let d=0;d<800;d+=2){
  const [x,z]=local(d),[u,v]=local(d+2),a=Math.atan2(v-z,u-x)
  const strip=(offset,y,width,height,mat,len=2.5)=>block((x+u)/2-offset*Math.sin(a),y,(z+v)/2+offset*Math.cos(a),len,height,width,mat,a)
  strip(0,-.42,10.8,.8,pavement)
  for(const s of [-1,1]){
   if(s===-1&&d>=406&&d<478)continue
   strip(4.55*s,.025,.14,.025,white)
   strip(5.15*s,.42,.36,.92,grey)
   if(!(d%10))strip(4.93*s,.73,.1,.18,amber,.28)
  }
  if(d%8<4&&(d<265||d>412&&d<670))strip(0,.025,.14,.02,white)
  if(!(d%40))strip(0,-3.6,3.5,6,dark,2.4)
 }
 // Shared parking apron on the southeast side. Keep the westbound
 // carriageway free; the training lap remains on the rotary.
 block(94,-.41,R+11,74,.8,14,pavement)
 for(let i=0;i<15;i++)block(72+i*2.8,.03,R+14,.11,.03,5.4,white)
 for(const x of [76,87,93,104]){
  block(x,.72,R+14,1.85,1.42,4.4,grey)
  block(x,1.51,R+14,1.7,.47,2.55,dark)
 }
 block(58,2,R+12,22,4,10,grey)
 block(58,4.1,R+12,23,.4,11,blue)
 for(let i=0;i<7;i++)block(49+3*i,2,R+6.95,2.6,2,.15,dark)
 if(!practice)return
 for(const s of [-1,1]){
  block(0,8+s*1.1,s*8,500,1.35,14,grey)
  for(let x=-220;x<230;x+=30){
   block(x,.05,s*8,2.6,13,3.8,grey)
   block(x,6.24,s*8,4,1,13,dark)
   block(x,5.67,s*13,1,.18,1,amber)
  }
 }
 // Only the rotary is playable here. Number boards identify the
 // adjoining roads without suggesting that every stub can be entered.
 for(const [m,j,e] of stops){
  const pa=m===430
  plate(m-10,pa?-4:0,pa?2.7:5.6,pa?2.8:6.9,1.6,c=>{
   c.fillStyle=pa?'#174cb1':'#00613d';c.fillRect(0,0,512,192)
   c.strokeStyle=c.fillStyle='white';c.lineWidth=5;c.strokeRect(5,5,502,182)
   c.textAlign='center';c.font='bold 48px sans-serif';c.fillText(pa?'P 箱崎':j,256,83,480)
   c.font='bold 32px sans-serif';c.fillText(e,256,145,480)
  },true)
  if(!pa){
   const [x,z]=local(m-10),[u,v]=local(m-9),a=Math.atan2(v-z,u-x)
   block(x,6.55,z,.32,.32,10.6,grey,a)
   for(const s of [-1,1])block(x-5*s*Math.sin(a),3.25,z+5*s*Math.cos(a),.23,6.5,.23,grey,a)
  }
 }
}
