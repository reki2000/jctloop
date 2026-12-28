import * as T from 'three'

// A textured footprint avoids projecting the whole vehicle twice and keeps
// contact shadows visible outside the directional light's shadow camera.
export function contactShadows(tex){
 const map=tex(128,128,c=>{
  for(let i=0;i<22;i++){
   c.fillStyle='rgba(255,255,255,.085)'
   c.beginPath();c.roundRect(3+i,3+i,122-2*i,122-2*i,19-i*.55);c.fill()
  }
 })
 const material=new T.MeshBasicMaterial({map,color:0x080a12,transparent:true,depthWrite:false})
 const plane=new T.PlaneGeometry().rotateX(-Math.PI/2)
 return (group,w,l)=>{
  const mesh=new T.Mesh(plane,material)
  mesh.scale.set(w*1.46,1,l*1.22)
  mesh.position.y=.037
  group.add(mesh)
 }
}

export function wetTraffic(scene,tex,capacity){
 const streak=tex(64,256,c=>{
  for(let y=0;y<256;y++){
   const width=9+6*Math.sin(y*.19)+5*Math.cos(y*.73)
   const alpha=(.52+.23*Math.sin(y*5.6)+.22*Math.cos(y*1.73))*Math.sin(Math.PI*y/256)**1.3
   const g=c.createLinearGradient(32-width,0,32+width,0)
   g.addColorStop(0,'transparent');g.addColorStop(.5,'white');g.addColorStop(1,'transparent')
   c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(0,y,64,1)
  }
 })
 const vapor=tex(96,96,c=>{
  const g=c.createRadialGradient(48,48,0,48,48,48)
  g.addColorStop(0,'#ffffffba');g.addColorStop(.55,'#ffffff62');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,96,96)
  c.globalCompositeOperation='destination-out'
  for(let i=0;i<640;i++){
   c.fillStyle='#0002';c.fillRect((i*37.31)%96,(i*13.47)%96,3,3)
  }
 })
 const quad=new T.PlaneGeometry()
 function batch(map,count){
  const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const mesh=new T.InstancedMesh(quad,material,count)
  mesh.frustumCulled=false;mesh.count=0
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(mesh)
  return mesh
 }
 const lights=batch(streak,4*capacity),mist=batch(vapor,12*capacity)
 mist.material.blending=T.NormalBlending
 mist.material.opacity=.24
 const stamp=new T.Object3D(),color=new T.Color()
 const ground=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2)
 function put(batch,car,x,y,z,w,h,rotation,tint,power){
  stamp.position.set(x,y,z).applyQuaternion(car.quaternion).add(car.position)
  stamp.quaternion.copy(rotation)
  if(batch===lights)stamp.quaternion.premultiply(car.quaternion)
  stamp.scale.set(w,h,1);stamp.updateMatrix()
  batch.setMatrixAt(batch.count,stamp.matrix)
  batch.setColorAt(batch.count++,color.set(tint).multiplyScalar(power))
 }
 function vehicle(car,w,l,speed,stop,station,dir,wet,day,time,camera,rainAt,id){
  if(wet<.01||!car.visible||camera.position.distanceToSquared(car.position)>110**2)return
  const rain=rainAt(station,wet)
  if(rain<.01)return
  const amount=Math.min(1,Math.max(0,(speed-2)/27))
  for(const end of [-1,1]){
   const front=end<0,length=front?5.6:3.8
   const z=end*(l/2+length*.45)
   const strength=Math.min(rain,rainAt(station-dir*end*(l/2+length),wet))
   if(strength<.01)continue
   const power=strength*(1.48-.75*day)*(front?.84:stop?1.65:.86)
   for(const side of [-1,1])
    put(lights,car,side*w*.35,.018,z,1.22,length,ground,front?0xffedcb:0xff192e,power)
  }
  if(!amount||camera.position.distanceToSquared(car.position)>60**2)return
  const spray=amount*Math.min(rain,rainAt(station-dir*(l/2+4),wet))
  if(spray<.01)return
  for(const side of [-1,1])for(let j=0;j<6;j++){
   const t=(time*2.15+j/6+id*.27+side*.07+1)%1
   const x=side*(w*.4+t*(.35+.19*Math.sin(j*4+id)))
   const y=.12+amount*t*(1.14-.64*t)
   const scale=Math.sqrt(spray*(1-t))
   const z=l/2+(.85+2.9*amount)*t
   put(mist,car,x,y,z,(.66+t*2.25)*scale,(.45+t*1.65)*scale,camera.quaternion,0xb4cce0,.34+.46*day)
  }
 }
 return {vehicle,begin(){lights.count=mist.count=0},end(){
  for(const mesh of [lights,mist]){
   mesh.visible=mesh.count>0
   if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
  }
 }}
}
