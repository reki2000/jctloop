import * as T from 'three'
import {add} from './kit.js'
import {scene,light,sun} from './stage.js'

const sky=add(new T.SphereGeometry(1400,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{day:{value:0},wet:{value:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;uniform float day,wet;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
void main(){vec3 d=normalize(v);float h=max(d.y,0.);vec2 p=d.xz/(abs(d.y)+.05)*vec2(1.,3.);float n=noise(p)*.52+noise(p*2.)*.27+noise(p*5.)*.14+noise(p*12.)*.07;
float dusk=1.-abs(day*2.-1.);
vec3 a=mix(vec3(.13,.19,.34),vec3(.71,.88,1.),day);
a=mix(a,vec3(1.,.64,.43),dusk);
vec3 b=mix(vec3(.012,.026,.106),vec3(.13,.52,.94),day);
vec3 col=mix(a,b,1.-exp(-h*5.));
col=mix(col,mix(vec3(.36,.32,.51),vec3(1.,.87,.79),day),smoothstep(.46,.8,n)*(.45+day*.3)*smoothstep(0.,.06,h));
col+=vec3(1.,.52,.21)*pow(max(dot(d,normalize(vec3(-.48,.13,.89))),0.),20.)*dusk;
gl_FragColor=vec4(mix(col,vec3(.21,.27,.36)*(day+.47+n),wet*.84),1.);}`}),scene)
sky.renderOrder=-100
const rain=new T.BufferGeometry(),drops=new Float32Array(1000*6)
for(let i=0;i<drops.length;i+=6){let x=Math.random()*40-20,y=Math.random()*25,z=Math.random()*40-20;drops.set([x,y,z,x+.04,y-.55,z],i)}
rain.setAttribute('position',new T.BufferAttribute(drops,3))
const lines=new T.LineSegments(rain,new T.LineBasicMaterial({transparent:true,color:0xc3daff}));scene.add(lines)

// Time of day and weather around the camera. The sun follows the car so
// that its small shadow frustum always covers the road ahead.
export function sunlight(cam,ahead,day,wet,precipitation){
 sky.position.copy(cam.position);sky.material.uniforms.day.value=day;sky.material.uniforms.wet.value=wet
 scene.fog.density=.00165+precipitation*.0023;scene.fog.color.set(0x293454).lerp(new T.Color(0xc9e7fc),day).lerp(new T.Color(0xffb487),Math.sin(day*Math.PI)*.7).lerp(new T.Color(0x657288),wet*.72)
 sun.shadow.intensity=(.42+.58*day)*(1-.65*wet)
 sun.target.position.copy(ahead)
 sun.position.copy(sun.target.position).add(new T.Vector3(-48,22+day*38,25))
 sun.color.set(0xffb37e).lerp(new T.Color(0xfff5e6),day).lerp(new T.Color(0xc7dcff),wet*.7)
 scene.environmentIntensity=.48+day*.84
 light.intensity=1.05+day*1.7;sun.intensity=.45+day*2.1-wet*.42
 lines.visible=precipitation>.01;lines.material.opacity=.39*precipitation;lines.position.copy(cam.position);lines.position.y-=7
 for(let i=1;i<drops.length;i+=6){drops[i]=(drops[i]+24.5)%25;drops[i+3]=drops[i]-.55}rain.attributes.position.needsUpdate=true
}
