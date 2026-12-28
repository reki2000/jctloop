import * as T from 'three'

// Rivers, bays and lakes share one animated surface. Waves live in world
// space, so adjoining meshes and streamed road windows meet without seams.
const time={value:0},sunRain={value:new T.Vector2(1,0)}
export function setWater(seconds,day,wet){
 time.value=seconds%3600
 sunRain.value.set(day,wet)
}

// Tileable normals from summed directional waves with integer periods.
function waveNormals(){
 const n=256,data=new Uint8Array(n*n*4),waves=[]
 let seed=90217
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<46;i++){
  const f=2+Math.floor(random()**1.6*26),a=random()*Math.PI*2
  const kx=Math.round(f*Math.cos(a)),ky=Math.round(f*Math.sin(a))
  if(kx||ky)waves.push([kx,ky,random()*7,1/Math.hypot(kx,ky)**.62])
 }
 for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++){
  let dx=0,dy=0
  for(const [kx,ky,phase,amp] of waves){
   const s=amp*Math.cos((kx*x+ky*y)/n*Math.PI*2+phase),l=Math.hypot(kx,ky)
   dx+=s*kx/l;dy+=s*ky/l
  }
  data[k++]=Math.max(0,Math.min(255,127.5+42*dx));data[k++]=Math.max(0,Math.min(255,127.5+42*dy));data[k++]=255;data[k++]=255
 }
 const map=new T.DataTexture(data,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true
 return map
}

export const water=new T.MeshBasicMaterial({side:T.DoubleSide})
const normals=waveNormals()
water.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,{waves:{value:normals},clock:time,sunRain})
 shader.vertexShader='varying vec3 vSea;\n'+shader.vertexShader.replace('#include <project_vertex>',`
  #include <project_vertex>
  vec4 seaPoint=vec4(transformed,1.);
  #ifdef USE_INSTANCING
   seaPoint=instanceMatrix*seaPoint;
  #endif
  vSea=(modelMatrix*seaPoint).xyz;
 `)
 shader.fragmentShader=`varying vec3 vSea;uniform sampler2D waves;uniform float clock;uniform vec2 sunRain;
  float cell(float n){return fract(sin(n*127.1)*43758.5453);}
 `+shader.fragmentShader.replace('#include <map_fragment>',`
  // From a road below sea level the surface itself stays out of sight.
  if(cameraPosition.y<vSea.y)discard;
  float day=sunRain.x,rain=sunRain.y,dusk=1.-abs(day*2.-1.);
  vec2 q=vSea.xz;
  vec2 slope=(texture2D(waves,q/61.+clock*vec2(.011,.006)).xy-.5)*1.1
   +(texture2D(waves,q.yx/23.+clock*vec2(-.019,.013)).xy-.5)*.8
   +(texture2D(waves,q/7.3+clock*vec2(.031,-.042)).xy-.5)*(.45+.5*rain);
  vec3 eye=normalize(cameraPosition-vSea);
  float range=length(cameraPosition-vSea);
  vec3 n=normalize(vec3(slope.x*.34,1.,slope.y*.34));
  vec3 r=reflect(-eye,n);r.y=abs(r.y);
  float fresnel=.03+.97*pow(1.-clamp(dot(eye,n),0.,1.),4.);
  // The same sky colours as the dome, so the horizon and water agree.
  vec3 low=mix(mix(vec3(.13,.17,.29),vec3(.6,.74,.86),day),vec3(.96,.60,.41),dusk*(1.-rain));
  vec3 high=mix(vec3(.012,.024,.085),vec3(.11,.29,.58),day);
  vec3 sky=mix(low,high,1.-exp(-r.y*4.));
  sky=mix(sky,vec3(.21,.27,.36)*(day+.47),rain*.84);
  // Buildings on the far bank mirrored as wavering columns.
  float bearing=atan(r.x,r.z)*46.;
  float block=cell(floor(bearing));
  float tower=smoothstep(.09+.2*block,.03+.12*block,r.y)*step(.36,block);
  sky=mix(sky,low*mix(.35,.62,day),tower*.55);
  float lamp=smoothstep(.45,.1,abs(fract(bearing*1.7)-.5))*step(.62,cell(floor(bearing*1.7)+9.));
  vec3 glow=mix(vec3(1.,.62,.26),vec3(.62,.83,1.),step(.72,cell(floor(bearing*1.7)+3.)));
  sky+=glow*lamp*smoothstep(.26,.02,r.y)*(1.-smoothstep(.1,.75,day))*1.15;
  vec3 sun=normalize(vec3(-.48,.2+.9*day*day,.89));
  sky+=mix(vec3(1.,.55,.28),vec3(1.,.95,.84),day)*pow(max(dot(r,sun),0.),mix(90.,260.,day))*(1.-rain)*(.6+1.6*max(day,dusk));
  vec3 body=mix(vec3(.008,.022,.04),vec3(.022,.095,.125),day);
  body+=vec3(.012,.05,.052)*day*clamp(slope.x+slope.y+.4,0.,1.);
  vec3 tone=mix(body,sky,clamp(fresnel*1.15+.1,0.,1.));
  // Crests catch the light close to the road and settle into the distance.
  tone+=vec3(.5,.6,.65)*(.06+.3*day)*smoothstep(.36,.62,slope.x+slope.y*.6)*(1.-smoothstep(60.,420.,range));
  diffuseColor.rgb=tone;
 `)
}
