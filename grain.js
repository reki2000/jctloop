import * as T from 'three'

// Outdoor materials without a texture per object. One tiling noise sheet is
// read in world space, so hills, slopes, piers and the ground need no UVs and
// never repeat from one instance to the next.
const size=256
let sheet
// Channels: soft clouds, leafy clumps, fine grain, vertical streaks.
function noiseSheet(){
 let state=6151
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const field=(cols,rows)=>{
  const grid=Float32Array.from({length:cols*rows},random)
  const at=(x,y)=>grid[(y%rows)*cols+x%cols]
  return (u,v)=>{
   const x=Math.floor(u*=cols),y=Math.floor(v*=rows)
   u-=x;v-=y;u*=u*(3-2*u);v*=v*(3-2*v)
   return (at(x,y)*(1-u)+at(x+1,y)*u)*(1-v)+(at(x,y+1)*(1-u)+at(x+1,y+1)*u)*v
  }
 }
 const octaves=[4,8,16,32,64].map(n=>field(n,n)),lines=field(128,4),drips=field(47,7)
 // Rounded crowns around scattered points, brightest at the top of each.
 const crowns=Array.from({length:420},()=>[random(),random(),.026+.034*random(),.55+.45*random()])
 const leaves=new Float32Array(size*size)
 for(const [a,b,r,top] of crowns){
  const reach=Math.ceil(r*size),cx=Math.floor(a*size),cy=Math.floor(b*size)
  for(let j=-reach;j<=reach;j++)for(let i=-reach;i<=reach;i++){
   const q=(i*i+j*j)/(r*size)**2
   if(q>=1)continue
   const k=((cy+j+size)%size)*size+(cx+i+size)%size
   leaves[k]=Math.max(leaves[k],top*Math.sqrt(1-q))
  }
 }
 const data=new Uint8Array(size*size*4)
 for(let y=0,k=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size
  let cloud=0,gain=.5
  for(const f of octaves){cloud+=gain*f(u,v);gain*=.5}
  data[k++]=255*Math.min(1,cloud*1.03)
  data[k++]=255*Math.min(1,.8*leaves[y*size+x]+.2*random())
  data[k++]=255*random()
  data[k++]=255*(.6*lines(u,v)+.4*drips(u,v))
 }
 const t=new T.DataTexture(data,size,size)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
 t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
 return t
}
export const wild={value:0}
export const noise=()=>sheet??={value:noiseSheet()}

// Each finish edits 'c' (linear colour) and may tilt 'n' (world normal).
const finishes={
 // Weathered cast concrete: soft blotches, grain and rain streaks.
 concrete:`
  vec2 q=abs(n.y)>.6?P.xz:vec2(dot(P.xz,normalize(vec2(-n.z,n.x)+1e-4)),P.y);
  float cloud=read(q/19.).r,fine=read(q/3.1).b,drip=read(vec2(q.x/7.,q.y/43.)).a;
  c*=.66+.5*cloud+.16*(fine-.5)*near;
  if(abs(n.y)<.6){
   c*=1.-.3*smoothstep(.5,.85,drip);
   // Lifts of formwork, one every 2.4 m.
   float lift=abs(fract(P.y/2.4)-.5)*2.4,thin=max(fwidth(P.y),.012);
   c*=1.-.35*smoothstep(1.2-thin*1.6,1.2-thin*.4,lift)*clamp(.03/thin,0.,1.);
  }`,
 // Painted steel: chalky patches and a little dirt washed down the sides.
 steel:`
  vec2 q=abs(n.y)>.6?P.xz:vec2(dot(P.xz,normalize(vec2(-n.z,n.x)+1e-4)),P.y);
  c*=.8+.28*read(q/13.).r+.14*(read(q/2.7).b-.5)*near;
  if(abs(n.y)<.6)c=mix(c,c*vec3(.66,.6,.54),.6*smoothstep(.55,.9,read(vec2(q.x/5.,q.y/31.)).a));`,
 // Forest seen as crowns from close by and as rolling texture further off.
 forest:`
  vec3 w=pow(abs(n),vec3(3.));w/=w.x+w.y+w.z;
  vec3 big=w.x*read(P.zy/47.).rgb+w.y*read(P.xz/47.).rgb+w.z*read(P.xy/47.).rgb;
  vec3 mid=w.x*read(P.zy/19.+.37).rgb+w.y*read(P.xz/19.+.37).rgb+w.z*read(P.xy/19.+.37).rgb;
  float macro=read(P.xz/390.).r,stand=read(P.xz/131.+.2).r;
  float crown=mix(big.g,mid.g,.45);
  c=mix(c*vec3(.62,.8,.72),c*vec3(1.28,1.16,.8),smoothstep(.3,.72,macro*.6+stand*.4));
  c*=.26+.95*crown*crown+.25*mid.r;
  n=normalize(n+vec3(0.,.55*(crown-.35),0.));`,
 // Everything between the buildings: low roofs and streets in town, fields
 // and woods beyond. 'wild' is the share of open country.
 land:`
  vec2 lot=vec2(12.,10.),turned=mat2(.94,.342,-.342,.94)*P.xz;
  float macro=read(P.xz/610.).r,soft=read(P.xz/97.).r,fine=read(P.xz/6.).b;
  vec2 k=floor(turned/lot),e=abs(fract(turned/lot)-.5)*lot;
  vec2 street=abs(fract(turned/(lot*vec2(6.,4.)))-.5)*lot*vec2(6.,4.);
  float px=max(length(fwidth(turned)),.02);
  float h=hash(k),g=hash(k+7.7);
  vec3 roof=h<.42?mix(vec3(.17,.18,.2),vec3(.3,.31,.33),g):h<.68?mix(vec3(.3,.17,.12),vec3(.36,.27,.2),g):h<.86?vec3(.5,.5,.48)*(.7+.4*g):vec3(.1,.17,.08);
  vec2 inside=1.-smoothstep(vec2(1.2)-px,vec2(1.2)+px,lot*.5-e-.3-1.3*vec2(g,h));
  float home=(1.-inside.x)*(1.-inside.y);
  float ridge=.72+.5*step(0.,fract((g>.5?turned.y/lot.y:turned.x/lot.x))-.5);
  float road=max(smoothstep(lot.x*3.-3.,lot.x*3.-2.6,street.x),smoothstep(lot.y*2.-3.,lot.y*2.-2.6,street.y));
  vec3 town=mix(vec3(.12,.125,.115)*(.7+.6*soft),roof*ridge,home);
  town=mix(town,vec3(.115,.12,.13)*(.85+.3*fine),road);
  town=mix(town,vec3(.2,.2,.195)*(.75+.5*soft),smoothstep(1.2,6.,px));
  vec2 plot=floor(turned/vec2(54.,31.)),rim=abs(fract(turned/vec2(54.,31.))-.5)*vec2(54.,31.);
  float crop=hash(plot+3.1);
  vec3 field=mix(vec3(.12,.17,.045),vec3(.24,.23,.09),crop)*(.75+.5*soft);
  field=mix(field,vec3(.17,.16,.11),max(step(26.,rim.x),step(14.6,rim.y))*(1.-smoothstep(1.,5.,px)));
  field=mix(field,vec3(.045,.085,.035)*(.75+.5*read(P.xz/29.).r+.5*read(P.xz/5.1).g*near),smoothstep(.5,.56,macro));
  float edge=.78-.62*wild;
  c=mix(town,field,smoothstep(edge-.02,edge+.02,macro*.6+soft*.4));
  c*=(.62+.2*fine*near)*(.8+.4*soft);`,
 // One tree crown. Its outline is broken up where the surface turns away.
 leaf:`
  vec3 w=pow(abs(n),vec3(3.));w/=w.x+w.y+w.z;
  vec2 tuft=w.x*read(P.zy/9.3).gb+w.y*read(P.xz/9.3).gb+w.z*read(P.xy/9.3).gb;
  float small=w.x*read(P.zy/3.7).g+w.y*read(P.xz/3.7).g+w.z*read(P.xy/3.7).g;
  float leafy=mix(tuft.x,mix(tuft.x,small,.5),near);
  float facing=abs(dot(n,normalize(cameraPosition-P)));
  if(facing<.8*(1.-leafy)-.1)discard;
  c*=(.35+1.25*leafy)*(.72+.4*smoothstep(-.6,.8,n.y));
  n=normalize(n+vec3(0.,.6*(leafy-.4),0.));`,
 grass:`
  float macro=read(P.xz/83.).r,tuft=read(P.xz/5.3).g,fine=read(P.xz/1.7).b;
  c=mix(c*vec3(.75,.85,.8),c*vec3(1.25,1.05,.8),smoothstep(.35,.68,macro));
  c*=.72+.4*tuft*near+.2*(fine-.5)*near;`,
}
export function natural(material,finish){
 material.onBeforeCompile=shader=>{
  shader.uniforms.grains=noise();shader.uniforms.wild=wild
  shader.vertexShader='varying vec3 vGround,vFace;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vec4 ground=vec4(transformed,1.);vec3 face=normal;
   #ifdef USE_INSTANCING
    ground=instanceMatrix*ground;
    mat3 turn=mat3(instanceMatrix);
    face=turn*(face/vec3(dot(turn[0],turn[0]),dot(turn[1],turn[1]),dot(turn[2],turn[2])));
   #endif
   vGround=(modelMatrix*ground).xyz;vFace=mat3(modelMatrix)*face;`)
  shader.fragmentShader='varying vec3 vGround,vFace;uniform sampler2D grains;uniform float wild;\nfloat hash(vec2 p){p=fract(p*vec2(.1031,.11369));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}\nvec4 read(vec2 p){return texture2D(grains,p);}\n'+shader.fragmentShader
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {
    vec3 P=vGround,n=normalize(vFace),c=diffuseColor.rgb,was=n;
    float away=distance(P,cameraPosition),near=1.-smoothstep(60.,240.,away);
    if(!gl_FrontFacing)was=n=-n;
    ${finishes[finish]}
    diffuseColor.rgb=c;
    if(n!=was)normal=normalize(normal+mat3(viewMatrix)*(n-was));
   }`)
 }
 material.customProgramCacheKey=()=>finish
 return material
}
