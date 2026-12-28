import * as T from 'three'

// Inside a tunnel the deck is lit by its lamps, not by the sun. Points are
// placed along the road by their distance from the car, ahead or behind,
// which follows every bend closely enough over the length in view.
const none=()=>new T.Vector2(1e6,1e6)
const uniforms={
 bores:{value:[none(),none(),none()]},
 carAt:{value:new T.Vector3()},heading:{value:new T.Vector3(0,0,1)}
}
export function lightTunnels(ranges,m,position,ahead){
 const near=ranges.filter(([a,b])=>b>m-200&&a<m+2500).sort((p,q)=>p[0]-q[0])
 uniforms.bores.value.forEach((v,i)=>near[i]?v.set(near[i][0]-m,near[i][1]-m):v.set(1e6,1e6))
 uniforms.carAt.value.copy(position)
 uniforms.heading.value.subVectors(ahead,position).normalize()
}
// For a lit material. 'pool' is a GLSL value from 0 between lamps to 1.
export function underLamps(shader,pool='.5'){
 Object.assign(shader.uniforms,uniforms)
 shader.vertexShader='varying vec3 vPlace;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  vec4 place=vec4(transformed,1.);
  #ifdef USE_INSTANCING
   place=instanceMatrix*place;
  #endif
  vPlace=(modelMatrix*place).xyz;`)
 shader.fragmentShader='varying vec3 vPlace;uniform vec2 bores[3];uniform vec3 carAt,heading;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  {
   vec3 off=vPlace-carAt;
   float along=length(off)*(dot(off,heading)<0.?-1.:1.),inside=0.;
   for(int i=0;i<3;i++)inside=max(inside,smoothstep(0.,22.,along-bores[i].x)*smoothstep(0.,22.,bores[i].y-along));
   outgoingLight=mix(outgoingLight,diffuseColor.rgb*vec3(.86,.75,.6)*(.62+.5*(${pool})),inside);
  }
  #include <opaque_fragment>`)
}
