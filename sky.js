import * as T from 'three'
import {add} from './kit.js'
import {scene,light,sun,sunDirection,shadowReach} from './stage.js'
import {noise} from './grain.js'

// Clouds lie on a flat layer overhead and take their light from the side of
// the sun, which is also the direction of the shadows on the road.
const sky=add(new T.SphereGeometry(1400,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{day:{value:0},wet:{value:0},sun:{value:sunDirection},grains:noise()},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;uniform float day,wet;uniform vec3 sun;uniform sampler2D grains;
float layer(vec2 p){return texture2D(grains,p*.031).r*.5+texture2D(grains,p*vec2(.083,.097)+.31).r*.31+texture2D(grains,p*.29+.7).r*.19;}
void main(){vec3 d=normalize(v);float h=max(d.y,0.),dusk=1.-abs(day*2.-1.);
vec3 low=mix(mix(vec3(.13,.17,.29),vec3(.77,.86,.93),day),vec3(.96,.66,.47),dusk);
vec3 high=mix(vec3(.012,.024,.085),vec3(.17,.40,.74),day);
vec3 col=mix(low,high,1.-exp(-h*4.2));
float to=max(dot(d,sun),0.);
vec3 warm=mix(vec3(1.,.55,.26),vec3(1.,.95,.86),smoothstep(.45,1.,day));
col+=warm*(pow(to,7.)*.16+pow(to,60.)*.3)*smoothstep(0.,.35,day);
vec2 p=d.xz/(h+.11);
float n=layer(p),shade=clamp(.5+(n-layer(p+normalize(sun.xz)*.55))*5.5,0.,1.);
float cover=smoothstep(.5-.08*wet,.64,n)*smoothstep(.015,.14,h);
vec3 lit=mix(mix(vec3(.15,.17,.26),vec3(1.),day),vec3(1.,.72,.53),dusk);
vec3 dark=mix(mix(vec3(.05,.06,.12),vec3(.70,.76,.84),day),vec3(.47,.42,.52),dusk);
vec3 cloud=mix(dark,lit,shade)+warm*pow(to,24.)*.25*day;
col=mix(col,cloud,cover*(.62+.3*day));
col+=warm*1.6*smoothstep(.9998,.99992,to)*(1.-.8*cover)*smoothstep(.1,.5,day);
gl_FragColor=vec4(mix(min(col,1.),vec3(.40,.44,.49)*(day*.95+.16)*(.62+.75*n),wet*.93),1.);}`}),scene)
sky.renderOrder=-100
const rain=new T.BufferGeometry(),drops=new Float32Array(1000*6)
for(let i=0;i<drops.length;i+=6){let x=Math.random()*40-20,y=Math.random()*25,z=Math.random()*40-20;drops.set([x,y,z,x+.04,y-.55,z],i)}
rain.setAttribute('position',new T.BufferAttribute(drops,3))
const lines=new T.LineSegments(rain,new T.LineBasicMaterial({transparent:true,color:0xc3daff}));scene.add(lines)

const up=new T.Vector3(0,1,0),across=new T.Vector3(),along=new T.Vector3()
// Time of day and weather around the camera. The sun follows the car so
// that its small shadow frustum always covers the road ahead.
export function sunlight(cam,ahead,day,wet,precipitation){
 sky.position.copy(cam.position);sky.material.uniforms.day.value=day;sky.material.uniforms.wet.value=wet
 scene.fog.density=.00165+precipitation*.0023;scene.fog.color.set(0x293454).lerp(new T.Color(0xc4dbea),day).lerp(new T.Color(0xeeb08a),Math.sin(day*Math.PI)*.7).lerp(new T.Color(0x657288),wet*.72)
 sun.shadow.intensity=(.42+.58*day)*(1-.65*wet)
 sun.target.position.copy(ahead)
 sunDirection.set(-.48,.2+.9*day*day,.89).normalize()
 // Move in whole texels, or the edges of still shadows would crawl.
 const texel=2*shadowReach/sun.shadow.mapSize.x
 across.crossVectors(up,sunDirection).normalize();along.crossVectors(sunDirection,across)
 for(const axis of [across,along]){
  const s=ahead.dot(axis)
  sun.target.position.addScaledVector(axis,Math.round(s/texel)*texel-s)
 }
 sun.position.copy(sun.target.position).addScaledVector(sunDirection,95)
 sun.color.set(0xffb37e).lerp(new T.Color(0xfff5e6),day).lerp(new T.Color(0xc7dcff),wet*.7)
 scene.environmentIntensity=.48+day*.84
 light.intensity=.62+day*1.33+wet*day*.7;sun.intensity=(.3+day*3.35)*(1-.72*wet)
 lines.visible=precipitation>.01;lines.material.opacity=.39*precipitation;lines.position.copy(cam.position);lines.position.y-=7
 for(let i=1;i<drops.length;i+=6){drops[i]=(drops[i]+24.5)%25;drops[i+3]=drops[i]-.55}rain.attributes.position.needsUpdate=true
}
