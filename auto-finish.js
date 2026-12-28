import * as T from 'three'

// Traffic supplies its base colour through vertices and shares one finish.
export function finish(glass=false,color=null){
 const mat=new T.MeshPhysicalMaterial({
  color:color??0xffffff,vertexColors:color===null,side:T.DoubleSide,
  metalness:glass?.24:.46,roughness:glass?.105:.26,
  clearcoat:glass?.8:1,clearcoatRoughness:glass?.055:.12,
  ior:glass?1.52:1.48
 })
 mat.name=glass?'glass':'paint'
 return mat
}
