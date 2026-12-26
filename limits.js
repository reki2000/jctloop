// Sample the actual horizontal Catmull-Rom centerline, then propagate
// braking limits back along the path using v0² = v1² + 2 a Δs.
import {CatmullRomCurve3,Vector3} from 'three'
export function profile(path,west,fast,events,spacing=75){
 const curve=new CatmullRomCurve3(path.map(([x,z])=>new Vector3(x,0,z)))
 curve.arcLengthDivisions=path.length*12
 const length=west?(path.length-1)*spacing:curve.getLength(),n=Math.ceil(length/(west&&spacing===75?15:4)),step=length/n
 const speed=new Float32Array(n+1),points=west?curve.getPoints(n):curve.getSpacedPoints(n)
 const max=fast?1000/3.6:west?44:33, brake=fast?17:8
 speed.fill(max)
 for(let i=1;i<n;i++){
   const a=points[i-1],b=points[i],c=points[i+1]
   const curvature=2*Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))/(a.distanceTo(b)*b.distanceTo(c)*c.distanceTo(a)||1)
   speed[i]=Math.min(max,Math.sqrt(10/Math.max(curvature,1e-6)))
 }
 for(let [d] of events){
   for(let i=Math.max(0,Math.floor((d-(west?430:100))/step));i<=Math.min(n,(d+80)/step);i++)speed[i]=Math.min(speed[i],west?61:34)
 }
 for(const [d,,,type] of events)if(type==='toll'){
  for(let i=Math.max(0,Math.floor((d-28)/step));i<=Math.min(n,Math.ceil((d+12)/step));i++)speed[i]=5.3
 }
 for(let i=n-1;i>=0;i--)speed[i]=Math.min(speed[i],Math.sqrt(speed[i+1]**2+2*brake*step))
 return {speed,step,brake}
}
