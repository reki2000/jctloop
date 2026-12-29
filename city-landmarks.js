import * as T from 'three'

const tank=new T.CylinderGeometry(1,1,1,16)
const inverted=new T.CylinderGeometry(1,.36,1,4,1,false,Math.PI/4)
const roof=new T.CylinderGeometry(.2,1,1,8)
const octagon=new T.CylinderGeometry(1,1,1,8)
const cab=new T.CylinderGeometry(1,.68,1,16)
const fuselage=new T.SphereGeometry(1,12,8)
const ivory=0xebe9de,bronze=0xb49765
const foliage=new T.IcosahedronGeometry(1,1)
const greens=[0x234935,0x3f6436,0x526f39,0x315738,0x607d43]
const stone=0xc7bda5,steel=0xb4bfc5,blue=0x365e77,slate=0x495462

// A stable footprint at every LOD. Wider crowns replace groups of trees.
function grove({radius,halfSpan,height,x,z},step,box){
 const spacing=19*step
 let seed=(x*37+z*13)|0
 function random(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return seed/4294967296
 }
 const cols=Math.floor((halfSpan+radius)/spacing),rows=Math.floor(radius/spacing)
 for(let i=-cols;i<=cols;i++)for(let j=-rows;j<=rows;j++){
  const u=(i+random()*.6-.3)*spacing,v=(j+random()*.6-.3)*spacing
  if(Math.hypot(Math.max(0,Math.abs(u)-halfSpan),v)>radius-spacing*.35)continue
  const h=i===0&&j===0?height:height*(.67+random()*.32)
  const r=spacing*(.76+random()*.28)
  if(step===1)box(u,h*.3,v,1.6,h*.6,1.6,0x49382c)
  box(u,h*.64,v,r,h*.36,r,greens[Math.floor(random()*greens.length)],foliage)
 }
}

export function cityModel(site,step,box){
 const {kind,height:h}=site
 // Bands stand for several floors in the distance.
 function tower(x,z,w,d,top,wall,trim,base=0){
  box(x,(base+top)/2,z,w,top-base,d,wall)
  for(let y=base+4;y<top-2;y+=4*step)box(x,y,z,w+1,1.3,d+1,trim)
 }
 switch(kind){
 case 'airport':
  box(0,1,0,330,2,185,0x838988)
  box(0,48,-34,8,96,8,steel,tank)
  box(0,97,-34,17,13,17,ivory,cab)
  box(0,106,-34,19,7,19,blue,cab)
  box(0,110,-34,20,2,20,ivory,tank)
  box(0,113,-34,1,4,1,slate,tank)
  for(const x of [-120,-45,45,120]){
   box(x,7,23,4,4,31,ivory,fuselage)
   for(const s of [-1,1])box(x+s*15,7,22,32,1.8,7,steel,undefined,-s*.31)
   box(x,9,-1,22,1,5,ivory)
   box(x,14,0,1.8,13,8,blue)
   if(step<4)for(const s of [-1,1]){
    box(x+s*11,5,27,2,2,5,blue,fuselage)
    if(step===1)for(let i=-4;i<=5;i++)box(x+s*3.8,8,23+i*3,.6,.7,1,slate)
   }
   for(let i=0;i<8;i+=step)box(x,2.1,57+i*4,1,.2,2,0xfaba31)
  }
  break
 case 'bigSight':
  box(0,8,0,154,16,154,blue)
  for(const x of [-37,37])for(const z of [-37,37]){
   box(x,21,z,24,12,24,slate)
   box(x,41,z,50,30,50,steel,inverted)
   box(x,57,z,71,2,71,ivory)
   box(x,57.5,z,54,1.2,54,steel)
   for(let j=0;j<8;j+=step)box(x-21+6*j,58.25,z,2,.4,42,ivory)
   for(let i=0;i<8;i+=step){
    const w=22+5.4*i
    box(x,28+3.5*i,z,w,.6,w,0x647889)
   }
  }
  break
 case 'resort':
  for(const i of [-1,0,1]){
   const x=i*174,top=h-Math.abs(i)*10
   tower(x,0,112,44,top,i===0?stone:ivory,blue)
   for(const s of [-1,1]){
    tower(x+s*64,13,22,72,top-5,ivory,bronze)
    box(x+s*64,top-4,13,24,2,74,0x448178)
   }
   box(x,8,28,145,16,36,stone)
  }
  break
 case 'stadium':{
  const count=96/step
  // Tangent slabs form an elliptical stand with an open roof.
  box(0,4,0,104,8,125,0x598451,tank)
  for(let i=0;i<count;i++){
   const a=i*2*Math.PI/count,c=Math.cos(a),s=Math.sin(a)
   const angle=Math.atan2(118*s,143*c),width=2*Math.PI*154/count
   box(118*c,19,143*s,25,38,width,slate,undefined,angle)
   for(let j=0;j<8;j+=step){
    box(120*c,8+j*4,145*s,30,2,width,j%3?stone:0x4c704a,undefined,angle)
   }
   box(103*c,43,126*s,57,8,width,ivory,undefined,angle)
  }
  break
 }
 case 'budokan':
  box(0,10,0,52,20,52,stone,octagon)
  for(let i=0;i<16;i+=step){
   const a=i*Math.PI/8
   box(51*Math.cos(a),11,51*Math.sin(a),3,22,3,ivory)
  }
  box(0,21,0,61,5,61,0x367269,roof)
  box(0,24,0,46,6,46,slate,octagon)
  box(0,31,0,58,13,58,0x45897b,roof)
  box(0,39,0,3,6,3,0xffc245,octagon)
  break
 case 'toranomon':
  for(let i=0;i<32;i+=step){
   const t=(i+step/2)/32,w=61+26*Math.abs(2*t-1)
   const y=h*t
   box(0,y,0,w,h*step/32,55,blue)
   box(0,y,0,w+1,1,56,steel)
   for(const s of [-1,1])box(s*(w/2-2),y,0,4,h*step/32,57,0x7899af)
  }
  box(0,h-6,0,88,10,57,slate)
  break
 case 'sluice':
  for(let i=-3;i<=3;i++){
   const x=i*27
   box(x,13,0,5,26,13,stone)
   box(x,28,0,11,8,16,ivory)
   box(x,29,0,12,2,17,blue)
   if(i===3)continue
   box(x+13.5,11,0,23,13,4,0x327e94)
   for(let j=0;j<8;j+=step)box(x+13.5,5+1.6*j,0,22,.6,5,steel)
  }
  box(0,23,0,174,3,8,slate)
  break
 case 'warehouse':
  for(const row of [-1,1])for(const col of [-1,0,1]){
   const x=col*155,z=row*68,top=h-(col+1)*4-(row+1)*2
   box(x,(top-2)/2,z,139,top-2,86,0xabb6bb)
   box(x,top-1,z,142,2,89,0xe2e5df)
   box(x,top-6,z,140,3,87,blue)
   if(step<4){
    box(x,10,z-row*47,137,1,12,slate)
    for(let i=-5;i<=5;i+=step)box(x+i*12,5,z-row*43,8,8,1,0x39434f)
   }
   if(step===1)for(let i=-2;i<=2;i++){
    box(x+i*25,top+.4,z,4,.8,66,0x778792)
    box(x+i*25,3,z-row*55,6,6,15,i%2?steel:0xe4dcd1)
   }
  }
  break
 case 'refinery':
  for(const x of [-135,-45,45,135])for(const z of [-48,48]){
   box(x,17,z,39,34,39,0xbfc6be,tank)
   box(x,34,z,40,2,40,0xe3e3d7,tank)
   if(step===1)box(x,28,z,39.5,2,39.5,0xa0452d,tank)
  }
  for(const x of [-92,0,92]){
   const top=h-Math.abs(x)*.32
   for(let i=0;i<8;i+=step)box(x,(i+step/2)*top/8,-117,6,step*top/8,6,i/step%2?0xee5133:steel,tank)
   tower(x+25,-117,18,20,top*.72,slate,0xe9a24a)
  }
  for(let i=0;i<8;i+=step)box(0,7+i*4,0,358,2,3,0xdf9a52)
  break
 case 'grove':
  grove(site,step,box)
  break
 case 'diet':
  for(const s of [-1,1]){
   tower(s*53,0,76,39,21,stone,0x736756)
   box(s*80,13,0,23,26,50,stone)
   box(s*80,27,0,25,2,52,0x998e79)
  }
  box(0,15,0,43,30,54,stone)
  for(const s of [-1,1])for(let i=-7;i<=7;i+=step)
   box(i*2.6,16,s*28,1.6,25,3,0xebe1cb)
  box(0,36,0,27,12,27,stone)
  for(let i=0;i<12;i+=step){
   const size=31-2*i,dy=(h-42)/12
   box(0,42+(i+step/2)*dy,0,size,step*dy,size,0xa99f8d)
  }
  break
 case 'tocho':
  tower(0,0,108,47,150,slate,steel)
  for(const s of [-1,1]){
   tower(s*32,0,43,44,226,slate,steel,150)
   tower(s*32,0,33,34,h,steel,slate,226)
   for(const side of [-1,1]){
    box(s*32+side*18,112,0,5,224,48,steel)
    for(let i=-3;i<=3;i+=step)box(s*32+i*4,110,side*23.8,1.5,219,1,steel)
   }
  }
  break
 case 'scramble':
  tower(0,0,62,64,h-9,blue,0x81aab9)
  box(0,h-5,0,55,8,56,slate)
  for(const s of [-1,1]){
   box(0,h-1,s*31,62,2,2,steel)
   box(s*30,h-1,0,2,2,62,steel)
   for(let i=-4;i<=4;i+=step)box(i*6,107,s*33,1,214,1,steel)
  }
  box(0,23,0,76,46,72,0x618198)
  break
 case 'sakura':
  tower(0,0,60,53,h,0x53758b,steel)
  tower(-41,5,21,44,108,slate,stone)
  for(let i=0;i<4;i++)box(0,6+i*11,0,91-5*i,11,70-4*i,i%2?0x955c65:stone)
  break
 case 'opera':
  tower(0,0,56,53,h,steel,blue)
  box(0,h-9,0,58,12,55,slate)
  for(const s of [-1,1])box(s*23,h/2,0,5,h,57,0xd7d9d5)
  tower(48,0,40,55,52,stone,slate)
  break
 case 'sasazuka':
  tower(0,0,53,35,h,0x87796f,0xe1d8c9)
  tower(0,0,101,52,20,slate,stone)
  box(0,53,0,10,80,37,0x4c4441)
  break
 case 'shirokane':
  tower(51,0,71,51,h,slate,stone)
  tower(-52,0,72,49,147,slate,stone)
  for(const s of [-1,1])box(51+s*31,h/2,0,6,h,53,stone)
  box(0,10,0,199,20,66,stone)
  break
 case 'gateway':
  for(const s of [-1,1]){
   const top=s===1?h:159
   tower(s*80,0,114,65,top,blue,0x90b4bd)
   box(s*80,top-6,0,117,10,68,steel)
   for(let i=-5;i<=5;i+=step)box(s*80+i*10,top/2,0,2,top,68,steel)
  }
  for(let i=0;i<4;i++)box(0,5+i*9,0,306-9*i,9,104-6*i,i%2?0x557d64:stone)
  break
 default: throw new Error('Unknown landmark '+kind)
 }
}
