import {finish} from './auto-finish.js'
import * as T from 'three'
import {spokeGeometry,blurDisc} from './wheels.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Original procedural mesh. Visual references only, Wikimedia Commons:
// Tesla Model 3 (2023) Autofrühling Ulm IMG 9282 / IMG 9324;
// Tesla Model 3 Performance (Facelift) – h 01012025. No photo assets.
export function tesla(){
  const car=new T.Group(), body=new Map(), V=T.Vector3
  car.name='Model 3'
  const paint=finish(false,0xc32236),glass=finish(true,0x122235)
  const trim=new T.MeshStandardMaterial({color:0x0c1018,roughness:.32,metalness:.47})
  const rubber=new T.MeshStandardMaterial({color:0x111216,roughness:.93})
  const silver=new T.MeshStandardMaterial({color:0xb6c2d1,roughness:.19,metalness:.78})
  const led=new T.MeshStandardMaterial({color:0x971023,emissive:0xff0a0a,emissiveIntensity:1.8})
  const white=new T.MeshBasicMaterial({color:0xfcfaff})
  const hubs=car.userData.hubs=[]
  let batches=body
  function push(g,mat,x=0,y=0,z=0){
    g.translate(x,y,z)
    if(!batches.has(mat))batches.set(mat,[])
    const mesh=g.index?g.toNonIndexed():g
    mesh.deleteAttribute('uv')
    batches.get(mat).push(mesh)
  }
  const box=(x,y,z,w,h,d,m)=>push(new T.BoxGeometry(w,h,d),m,x,y,z)
  function patch(m,cols,rows,f){
    const p=[],indices=[]
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      p.push(...f(i/cols,j/rows))
      if(i&&j){const a=j*(cols+1)+i;indices.push(a-cols-2,a-cols-1,a,a-cols-2,a,a-1)}
    }
    const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setIndex(indices);g.computeVertexNormals();push(g,m)
  }
  function line(m,pts,r){
    const curve=new T.CatmullRomCurve3(pts.map(p=>new V(...p)))
    push(new T.TubeGeometry(curve,pts.length*4,r,7),m)
  }
  // Lateral half-width, height and distance of each fore/aft section.
  const stations=[
    [.59,.49,-2.352],[.79,.63,-2.238],[.884,.735,-1.92],[.918,.826,-1.42],
    [.907,.901,-1.03],[.894,.92,-.48],[.893,.922,0],[.905,.933,.65],
    [.925,.968,1.37],[.903,.981,1.91],[.851,.969,2.205],[.697,.937,2.332]]
  const rail=new T.CatmullRomCurve3(stations.map(p=>new V(...p)))
  for(const s of [-1,1]){
    patch(paint,128,13,(t,u)=>{
      const {x,y,z}=rail.getPoint(t)
      const dz=Math.min(1,Math.abs(Math.abs(z)-1.438)/.376)
      const bottom=dz===1?.146:.34+.38*Math.sqrt(1-dz**2)
      const edge=Math.max(0,(Math.abs(z)-2.05)*.52)
      return [s*(x-.065*(1-u)**3+.018*Math.sin(2*u*Math.PI)-.046*u**6),T.MathUtils.lerp(bottom+edge,y,u),z]
    })
    for(const [a,b] of [[0,4/11],[8.72/11,1]]){
      patch(paint,25,16,(t,u)=>{
        const {x,y,z}=rail.getPoint(a+t*(b-a))
        return [s*(x-.046)*u,y+.047*(1-u*u),z]
      })
    }
    // Each wheel is a separate group about its axle so that it can turn.
    for(const z of [-1.438,1.438]){
      const hub=new T.Group(),x=0
      hub.position.set(s*.808,.337,z);car.add(hub);hubs.push(hub)
      batches=new Map()
      push(new T.CylinderGeometry(.337,.337,.225,48).rotateZ(Math.PI/2),rubber,x,0,0)
      for(const [radius,thickness,m] of [[.294,.042,rubber],[.244,.012,silver],[.197,.011,trim]]){
        push(new T.TorusGeometry(radius,thickness,10,48).rotateY(Math.PI/2),m,x+s*.095,0,0)
      }
      push(new T.CylinderGeometry(.225,.225,.014,32).rotateZ(Math.PI/2),trim,x+s*.119,0,0)
      push(spokeGeometry(.235,.014,.03),silver,x+s*.13,0,0)
      push(new T.CylinderGeometry(.057,.057,.02,20).rotateZ(Math.PI/2),trim,x+s*.137,0,0)
      compile(hub)
      hub.add(blurDisc(.24,s,s*.1385))
      batches=body
    }
    box(s*.851,.18,0,.052,.071,2.23,trim)
    for(const z of [-.14,.92])box(s*.898,.823,z,.023,.025,.174,trim)
    line(trim,[[s*.83,.93,-.92],[s*.978,.993,-.866]],.028)
    push(new T.SphereGeometry(1,18,12).scale(.118,.052,.078),paint,s*.975,1.012,-.88)
    push(new T.SphereGeometry(1,18,12).scale(.1,.043,.013),glass,s*.973,1.01,-.817)
  }
  // Continuous panoramic glass, tapering pillars and fastback.
  const roof=new T.CatmullRomCurve3([
    [.846,.902,-1.035],[.742,1.134,-.65],[.684,1.34,-.21],[.683,1.397,.29],
    [.687,1.353,.75],[.702,1.186,1.29],[.756,.996,1.719]].map(p=>new V(...p)))
  function canopy(t,u){
    const {x,y,z}=roof.getPoint(t)
    return [x*u,y+.046*(1-u*u),z]
  }
  patch(glass,32,50,(u,t)=>canopy(t,2*u-1))
  for(const s of [-1,1]){
    patch(glass,46,8,(t,u)=>{
      const [x,y,z]=canopy(t,s),b=rail.getPoint(4/11+(4.72/11)*t)
      return [T.MathUtils.lerp(x,s*(b.x-.046),u),T.MathUtils.lerp(y,b.y-.012,u),T.MathUtils.lerp(z,b.z,u)]
    })
    const edge=Array.from({length:19},(_,i)=>canopy(i/18,s))
    line(paint,edge,.032)
    line(trim,edge.map(([x,y,z])=>[x+s*.022,y-.03,z]),.013)
    line(trim,[[s*.676,1.39,.19],[s*.855,.917,.17]],.028)
    patch(paint,16,8,(u,t)=>{
      const [x,y,z]=canopy(.72+t*.28,s)
      return [T.MathUtils.lerp(x,s*.89,u),T.MathUtils.lerp(y,.942,u),T.MathUtils.lerp(z,1.11+t*.62,u)]
    })
    line(trim,[[s*.847,.915,-1.02],[s*.86,.924,.06],[s*.87,.951,1.23]],.011)
  }
  for(const t of [.36,.66])line(trim,Array.from({length:13},(_,j)=>canopy(t,j/6-1)),.01)
  // Curved trunk, rocker and front bumper.
  for(const s of [-1,1]){
    const rear=s>0
    patch(paint,40,14,(t,u)=>{
      let a=2*t-1
      return [a*(rear?.71:.61),rear?.262+.72*u-.042*a*a:.247+.289*u-.04*a*a,s*((rear?2.337:2.352)+.026*Math.sin(2*u*Math.PI))]
    })
  }
  box(0,.23,2.265,1.444,.135,.172,trim)
  box(0,.32,-2.341,1.076,.099,.041,trim)
  for(const s of [-1,1]){
    const mirror=p=>p.map(([x,y,z])=>[s*x,y,z])
    const tail=mirror([[.305,.808,2.345],[.54,.806,2.345],[.709,.804,2.34],[.794,.808,2.291],[.849,.847,2.198],[.862,.871,2.067]])
    line(trim,tail,.073)
    line(led,mirror([[.315,.806,2.414],[.595,.801,2.419],[.722,.8,2.41],[.781,.831,2.37],[.754,.879,2.37],[.561,.891,2.396],[.354,.876,2.396]]),.014)
    line(white,mirror([[.401,.838,2.415],[.592,.837,2.417],[.68,.837,2.411]]),.007)
    line(led,mirror([[.804,.83,2.341],[.888,.878,2.205],[.9,.885,2.13]]),.01)
    line(led,mirror([[.419,.334,2.367],[.645,.341,2.367]]),.009)
    line(trim,mirror([[.67,.747,2.351],[.57,.58,2.332],[.5,.557,2.332],[.001,.556,2.332]]),.004)
    line(trim,mirror([[.4,.558,-2.344],[.649,.605,-2.299],[.813,.698,-2.076]]),.044)
    line(white,mirror([[.4,.561,-2.389],[.65,.608,-2.342],[.836,.716,-2.084]]),.012)
  }
  line(trim,[[-.816,.952,2.22],[-.59,.977,2.337],[0,.993,2.353],[.59,.977,2.337],[.816,.952,2.22]],.012)
  box(0,.671,2.353,.386,.201,.034,trim)
  if(typeof document!=='undefined'){
    function decal(y,z,w,h,draw){
      let c=document.createElement('canvas');c.width=512;c.height=256
      draw(c.getContext('2d'))
      let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
      const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}))
      m.position.set(0,y,z);car.add(m)
    }
    decal(.671,2.373,.364,.183,c=>{
      c.fillStyle='#f5f5f1';c.fillRect(0,0,512,256);c.fillStyle='#184538'
      c.font='bold 58px sans-serif';c.textAlign='center';c.fillText('品川  300',256,72)
      c.font='bold 111px sans-serif';c.fillText('20-24',289,210)
      c.font='bold 57px sans-serif';c.fillText('わ',63,206)
    })
    decal(.865,2.339,.422,.077,c=>{
      c.font='bold 155px Arial';c.fillStyle='#ddd';c.textAlign='center';c.fillText('T E S L A',256,172,494)
    })
  }
  function compile(group){
    for(const [mat,parts] of batches){
      mat.side=T.DoubleSide
      const m=new T.Mesh(mergeGeometries(parts),mat)
      m.name=mat===led?'brake':mat===glass?'glass':mat===paint?'paint':'detail'
      m.castShadow=m.receiveShadow=mat!==led&&mat!==white
      group.add(m)
    }
  }
  compile(car)
  return car
}
