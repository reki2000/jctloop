import * as T from 'three'

// All street and warning lights of one road window in a single draw. The
// shading matches a sprite: additive, always facing the camera, with fog.
const reach=Math.sqrt(50000)
export function lampBatch(map){
 const material=new T.ShaderMaterial({
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),map:{value:map},steady:{value:1},flash:{value:1}},
  vertexShader:`
attribute vec3 place;attribute vec2 size;attribute vec3 tint;attribute float warning;
uniform float steady,flash;varying vec2 vUv;varying vec4 light;
#include <fog_pars_vertex>
void main(){
 vUv=uv;light=vec4(tint,mix(steady,flash,warning));
 vec4 mvPosition=modelViewMatrix*vec4(place,1.);
 // Collapse distant lights instead of filling overlapping specks.
 float near=step(length(mvPosition.xyz),${reach.toFixed(2)});
 mvPosition.xy+=position.xy*size*near;
 gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`,
  fragmentShader:`
uniform sampler2D map;varying vec2 vUv;varying vec4 light;
#include <fog_pars_fragment>
void main(){
 gl_FragColor=texture2D(map,vUv)*light;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
}`,fog:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const quad=new T.PlaneGeometry(1,1)
 return {
  // Lights are {position,w,h,color,warning}.
  build(lights){
   const g=new T.InstancedBufferGeometry()
   g.index=quad.index
   g.setAttribute('position',quad.attributes.position);g.setAttribute('uv',quad.attributes.uv)
   const data=(size,f)=>new T.InstancedBufferAttribute(Float32Array.from(lights.flatMap(f)),size)
   g.setAttribute('place',data(3,l=>l.position.toArray()))
   g.setAttribute('size',data(2,l=>[l.w,l.h]))
   g.setAttribute('tint',data(3,l=>new T.Color(l.color).toArray()))
   g.setAttribute('warning',data(1,l=>[+!!l.warning]))
   g.instanceCount=lights.length
   g.boundingSphere=new T.Sphere().setFromPoints(lights.map(l=>l.position))
   g.boundingSphere.radius+=4
   const mesh=new T.Mesh(g,material)
   mesh.userData.lamps=true
   return mesh
  },
  update(day,elapsed){
   material.uniforms.steady.value=1-day*.88
   material.uniforms.flash.value=elapsed%1<.5?1:.16
  }
 }
}
