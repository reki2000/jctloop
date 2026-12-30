// A key, harmonic cycle, rhythm and melodic contour for each road.
// Codes, not menu positions, determine the score. Digits are scale degrees.
const themes={
 SHOWA:['Under the Beams','03543210'],ROPP:['Glass After Six','42467542'],
 KOS:['Westbound Signs','02465432'],TAMA:['River Steps','45764210'],
 MEJI:['Leaflight','24572431'],RB:['Double Horizon','04765424'],
 AOYA:['Boutique Blue','64245742'],MEIJ:['Crosswalk Swing','20425742'],
 YAMA:['Hidden Valley','03572130'],KOMA:['Cafe Corner','24205321'],
 SHIN:['East Gate','02472454'],YASU:['Lantern Row','40425310'],
 SOTO:['Moat Reflections','47542102'],UCHI:['Palace Dawn','02476420'],
 HAKU:['Paper Town','31425420'],KASU:['Hilltop Keys','24531240'],
 KAN7:['Seven Signals','04053242'],KAN8:['Outer Orbit','02424657'],
 KEI1:['South Platform','42024564'],KEI2:['Parallel Lines','25754202'],
 MEGU:['Cherry Light','75424210'],NAKA:['Old Milestones','02453204'],
 KAWA:['Northwest Train','20464230'],ALPS:['Mountain Letters','04797542'],
 HR:['Spiral Room','02464264'],C1:['Clockwork','04742531'],C2:['Night Tunnel','03575032'],
 E1:['Long Afternoon','02457420'],E1A:['Second Sunrise','42045764'],
 B:['Whitecaps','45797542'],K1:['Harbour Lights','02574204'],K7:['North Port','03565420'],
 H1:['Neon Canal','02474257'],H11:['Through the Tower','04764202']
}
const cycles=[[0,4,5,3,0,2,3,4],[5,3,0,4,5,1,3,4],[1,4,0,5,1,3,4,4],
 [0,2,3,1,5,4,3,4],[3,4,2,5,1,4,0,0],[5,4,3,2,1,2,3,4]]
const grooves=[
 [0,3,6,10,16,19,24,28],[0,4,7,11,14,18,22,27],
 [0,2,6,8,15,20,26,29],[0,5,8,12,16,22,25,30]
]
export function score(code,day){
 let seed=17
 for(const c of code)seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0
 const pick=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 const [name,notes]=themes[code]||['Drive '+code,[0,2,4,6,1,3,5,7].map(i=>(i+pick(5))%8).join('')]
 const style=({SHOWA:0,ROPP:2,ALPS:1,K1:1,K3:2,K7:3,RB:0,H1:2})[code]??pick(4),key=36+pick(9),cycle=cycles[pick(cycles.length)]
 const bpm=(style===0?104:style===1?114:style===2?124:132)+pick(9)+(day?6:0)
 return {name,notes:[...notes].map(Number),style,key,cycle,bpm,day,groove:grooves[pick(4)],swing:pick(4)*.025}
}

const rate=24000,tau=2*Math.PI
// Each instrument is sampled once per pitch. Wrap tails into the opening
// bar so sustained chords and the last echoes survive the loop boundary.
export function renderScore(s,accent){
 const beat=Math.round(rate*60/s.bpm),length=beat*128
 const left=new Float32Array(length),right=new Float32Array(length)
 const bank=new Map(),scale=s.day?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10]
 function tone(kind,degree=0){
  const note=s.key+12*Math.floor(degree/7)+scale[degree%7]
  const key=kind+note
  if(bank.has(key))return bank.get(key)
  const size={bass:.55,keys:1.45,lead:.88,kick:.34,snare:.22,hat:.095}[kind]
  const wave=new Float32Array(rate*size)
  const hz=440*2**((note-69)/12)
  let noise=12345,last=0
  for(let i=0;i<wave.length;i++){
   const t=i/rate,p=tau*hz*t
   noise=Math.imul(16807,noise)>>>0
   const white=noise/2147483648-1
   let v
   if(kind==='kick')v=Math.sin(tau*(48*t+3.7*(1-Math.exp(-43*t))))*Math.exp(-14*t)
   else if(kind==='hat')v=(white-last)*Math.exp(-48*t)
   else if(kind==='snare')v=(white+.45*Math.sin(tau*186*t))*Math.exp(-21*t)
   else if(kind==='bass')v=(Math.sin(p)+.27*Math.sin(p*2))*Math.exp(-6*t)
   else if(kind==='keys')v=(Math.sin(p)+.62*Math.sin(p*1.004)+.22*Math.sin(2*p))*Math.exp(-3.4*t)
   else{
    const mod=(s.day?1.25:.65)*Math.exp(-7*t)*Math.sin(p*(1+s.style))
    if(s.style===0)v=(Math.sin(p)+.34*Math.sin(2.01*p)*Math.exp(-10*t))*Math.exp(-4*t)
    else if(s.style===1)v=(Math.sin(p)+.45*Math.sin(2*p)+.22*Math.sin(3*p))*Math.exp(-7*t)
    else if(s.style===2)v=(Math.sin(p+mod)+.22*Math.sin(p*2.002))*Math.exp(-(s.day?5:3.8)*t)
    else v=(Math.sin(p)+.32*Math.sin(3*p)+.14*Math.sin(5*p))*Math.exp(-5*t)
   }
   wave[i]=v*Math.min(1,i/(kind==='keys'?750:kind==='lead'?145:15),(wave.length-i)/300)
   last=white
  }
  bank.set(key,wave)
  return wave
 }
 function hit(wave,at,level,pan=0){
  const start=Math.round(at*beat),l=level*(1-pan),r=level*(1+pan)
  for(let i=0;i<wave.length;i++){
   const j=(start+i)%length
   left[j]+=l*wave[i];right[j]+=r*wave[i]
  }
 }
 for(let bar=0;bar<32;bar++){
  const t=bar*4,root=s.cycle[bar%8],bridge=bar>=16&&bar<20
  for(const [j,step] of [0,2,4,6].entries()){
   const chord=tone('keys',root+step+7)
   hit(chord,t+j*.027,.034,j%2?.38:-.38)
   if(!bridge)hit(chord,t+[2.5,1.5,2.75,2][s.style]+j*.018,.019,j%2?-.35:.35)
   if(s.style===3&&bar%8>=4)hit(tone('lead',root+step+7),t+1+j*.5,.025,.42)
  }
  for(const off of (bridge?[0,2]:s.style%2?[0,1.5,2,3.5]:[0,.75,2,2.75]))
   hit(tone('bass',root+(off===2?4:0)),t+off,.115)
  if(!bridge){
   for(const off of [[0,1.75,2.5],[0,1.5,2.75],[0,1,2,3],[0,.75,2,2.75]][s.style])hit(tone('kick'),t+off,.21)
   for(const off of (s.style===0?[2]:[1,3]))hit(tone('snare'),t+off,.105)
   for(let j=0;j<8;j++)hit(tone('hat'),t+j*.5+(j%2?s.swing:0),j%2?.045:.021,.26)
   if(bar%4===3)hit(accent,t+3.5,.064,-.35)
  }
  for(let j=0;j<8;j++){
   const step=s.groove[j]
   if(Math.floor(step/16)!==bar%2||bridge&&j%2||bar===31&&j>5)continue
   const off=t+(step%16)/4
   const answer=bar%4>=2
   const degree=s.notes[answer?7-j:j]+(answer?2:0)
   const pitch=14+root+degree+(bar>=24&&degree<4?7:0)-(root+degree>10||!s.day&&s.style===0?7:0)
   const lead=tone('lead',pitch)
   hit(lead,off,.078)
   hit(lead,off+.75,.021,-.6)
   hit(lead,off+1.5,.011,.6)
  }
 }
 return {left,right,rate}
}
