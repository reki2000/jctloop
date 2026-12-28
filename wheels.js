import * as T from 'three'

const spokes=5,pitch=2*Math.PI/spokes
// Rolling without slip aliases on a 60 Hz display: five spokes appear to stop
// or reverse above about 50 km/h. Compress each frame's step below half a
// spoke pitch. It stays monotonic with speed, and blurring conveys the rest.
export function rollStep(metres,radius){
 const limit=pitch*.42
 return limit*(1-Math.exp(-Math.max(0,metres)/radius/limit))
}
export const spokeBlur=v=>{
 const t=Math.min(1,Math.max(0,(v-7)/22))
 return .92*t*t*(3-2*t)
}

// Averaged spokes with a faint five-lobe pattern, so rotation still reads.
// Built from raw texels because the vehicle tests run without a DOM.
function blurTexture(){
 const n=64,data=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=(i+.5)/n*2-1,y=(j+.5)/n*2-1,r=Math.hypot(x,y)
  const silver=r<.2?.8:Math.min(1,.42+.12*Math.cos(spokes*Math.atan2(y,x))+.1*Math.cos(r*26))
  data.set([26+150*silver,31+158*silver,41+164*silver,255],(j*n+i)*4)
 }
 const map=new T.DataTexture(data,n,n)
 map.colorSpace=T.SRGBColorSpace
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}
const blurMaterial=new T.MeshLambertMaterial({map:blurTexture(),transparent:true,opacity:0,depthWrite:false})

// Paired spokes lying in the wheel plane. The axle runs along X.
export function spokeGeometry(radius,thickness,width){
 const p=[],n=[]
 for(let k=0;k<spokes;k++)for(const side of [-1,1]){
  const g=new T.BoxGeometry(thickness,radius*.86,width).translate(0,radius*.53,side*radius*.13)
   .rotateX(k*pitch).toNonIndexed()
  p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array)
 }
 return new T.BufferGeometry()
  .setAttribute('position',new T.Float32BufferAttribute(p,3))
  .setAttribute('normal',new T.Float32BufferAttribute(n,3))
}
export function blurDisc(radius,side,x){
 const mesh=new T.Mesh(new T.CircleGeometry(radius,36).rotateY(side*Math.PI/2),blurMaterial)
 mesh.position.x=x;mesh.name='blur'
 return mesh
}
export function rollPlayer(hubs,v,dt,radius){
 const step=rollStep(v*dt,radius)
 for(const hub of hubs)hub.rotation.x=(hub.rotation.x-step)%(2*Math.PI)
 blurMaterial.opacity=spokeBlur(v)
}

// One instanced draw covers every nearby traffic wheel.
export function trafficWheels(scene,capacity){
 const mesh=new T.InstancedMesh(spokeGeometry(1,1,.13),
  new T.MeshStandardMaterial({color:0xabb6c7,metalness:.4,roughness:.35}),capacity)
 mesh.frustumCulled=false;mesh.count=0
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(mesh)
 const stamp=new T.Object3D(),turn=new T.Quaternion(),axis=new T.Vector3(1,0,0)
 return {
  begin(){mesh.count=0},
  vehicle(car,{x,radius,z},v,dt,camera){
   const roll=car.userData.roll=((car.userData.roll||0)-rollStep(v*dt,radius))%(2*Math.PI)
   if(camera.position.distanceToSquared(car.position)>80**2)return
   turn.setFromAxisAngle(axis,roll)
   for(const side of [-1,1])for(const dz of z){
    if(mesh.count===capacity)return
    stamp.position.set(side*x,radius,dz).applyQuaternion(car.quaternion).add(car.position)
    stamp.quaternion.copy(car.quaternion).multiply(turn)
    stamp.scale.set(.018,radius*.6,radius*.6);stamp.updateMatrix()
    mesh.setMatrixAt(mesh.count++,stamp.matrix)
   }
  },
  end(){mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true}
 }
}
