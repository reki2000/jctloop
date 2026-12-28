import {finish} from './auto-finish.js'
import * as T from 'three'
import {coach} from './coach.js'
import {exhaust} from './exhaust.js'
import {liveries,cargoMaterial,cargoGeometry} from './liveries.js'
import {spokeGeometry,blurDisc} from './wheels.js'

// Width (without mirrors) and overall length in metres. The rear faces +Z.
export const dimensions = [[1.7,4.4],[1.48,3.39],[2.25,8.4],[1.85,4.95],[2.49,11.95],[1.87,4.77],[1.86,4.66]]
const names = ['JPN Taxi','Kei van','4t freight','Minivan','10t freight','Sports sedan','SUV']
const finishes = [0x182943,0xbcded0,0x2b6393,0xe5e8ef,0x20827d,0xa42236,0x4b5a4c]
const graphite=0x181d28, tyre=0x0d1016, chrome=0xabb6c7, glass=0x203647
const red=0xff182d, amber=0xffb335, headlamp=0xf3f6ff
const bodyMat=new T.MeshStandardMaterial({vertexColors:true,metalness:.28,roughness:.35,side:T.DoubleSide})
const windowMat=finish(true),paintMat=finish()
const lampMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const block=new T.BoxGeometry()
const axle=new T.CylinderGeometry(1,1,1,24).rotateZ(Math.PI/2)
const templates=[]
const radii=[.32,.277,.415,.35,.505,.338,.365]
function axles(k){
  const l=dimensions[k][1]/2
  return k===4?[-l+1.35,-l+3.1,l-3.05,l-1.75]:k===2?[-l+1.1,l-1.7]:[-l*.62,l*.61]
}
// Where trafficWheels places the turning spokes over each static rim.
export const wheels=dimensions.map(([width],k)=>({x:width/2+.026,radius:radii[k],z:axles(k)}))

// Belt lines and roof lines, half width / height / distance, traced by eye
// from side and quarter photographs of comparable production cars.
const designs={
  0:{rail:[[.64,.76,-2.13],[.76,.83,-2.06],[.82,.92,-1.85],[.845,1,-1.35],[.85,1.03,-.8],[.85,1.04,1],[.845,1.04,1.7],[.8,1.03,2.08],[.73,1.02,2.15]],
    roof:[[.78,.99,-1.25],[.73,1.3,-.85],[.68,1.58,-.4],[.66,1.7,.2],[.655,1.71,1],[.66,1.66,1.65],[.7,1.42,1.93],[.77,1.04,2.08]],
    screen:[2/7,5/7],cowl:-1.25,deck:2.07,arch:.375,pillars:[[0,.13,'paint'],[.42,.45,'trim'],[.63,.72,'trim'],[.86,1,'paint']],doors:[-.86,.2,1.28],handles:[-.02,1.1]},
  1:{rail:[[.61,.88,-1.63],[.69,.96,-1.55],[.73,1.02,-1.3],[.74,1.05,-.9],[.74,1.06,.8],[.735,1.06,1.42],[.69,1.06,1.65]],
    roof:[[.685,1.04,-1.26],[.665,1.36,-1.02],[.64,1.63,-.74],[.63,1.76,-.3],[.63,1.77,.5],[.635,1.74,1.3],[.655,1.48,1.52],[.69,1.07,1.6]],
    screen:[2/7,5/7],cowl:-1.26,deck:1.59,arch:.325,bow:[.07,.04],pillars:[[0,.1,'paint'],[.44,.48,'trim'],[.66,1,'paint']],doors:[-.75,.08,1.05],handles:[-.06,.2]},
  3:{rail:[[.72,.9,-2.4],[.85,.97,-2.32],[.905,1.03,-2.05],[.922,1.08,-1.5],[.925,1.1,-.6],[.925,1.11,1.5],[.915,1.11,2.1],[.86,1.1,2.36],[.8,1.1,2.42]],
    roof:[[.85,1.06,-1.62],[.8,1.36,-1.16],[.75,1.68,-.62],[.735,1.86,.1],[.735,1.89,1],[.735,1.84,1.95],[.765,1.58,2.2],[.835,1.11,2.35]],
    screen:[2/7,5/7],cowl:-1.62,deck:2.35,arch:.41,bow:[.13,.06],pillars:[[0,.1,'paint'],[.38,.41,'trim'],[.6,.64,'trim'],[.86,1,'paint']],doors:[-1.1,.1,1.32],handles:[-.12,.3]},
  5:{rail:[[.7,.63,-2.26],[.82,.69,-2.18],[.895,.76,-1.98],[.93,.86,-1.45],[.927,.925,-.8],[.92,.945,.2],[.932,.965,1.2],[.92,.985,1.75],[.86,.985,2.17],[.76,.95,2.31]],
    roof:[[.82,.925,-.8],[.73,1.16,-.36],[.655,1.355,.08],[.63,1.41,.5],[.645,1.37,1],[.7,1.19,1.4],[.79,.975,1.74]],
    screen:[2/6,4/6],cowl:-.8,deck:1.72,arch:.4,bow:[.12,.07],sill:.18,pillars:[[0,.07,'paint'],[.47,.51,'trim'],[.79,1,'paint']],doors:[-.6,.42,1.18],handles:[.27,1.22]},
  6:{rail:[[.74,.84,-2.22],[.855,.91,-2.14],[.91,.97,-1.95],[.93,1.03,-1.4],[.925,1.06,-.85],[.915,1.08,.2],[.93,1.1,1.1],[.93,1.12,1.7],[.87,1.12,2.1],[.79,1.1,2.25]],
    roof:[[.83,1.045,-.98],[.75,1.33,-.5],[.69,1.55,0],[.675,1.615,.55],[.68,1.58,1.2],[.7,1.46,1.7],[.75,1.28,1.93],[.82,1.12,2.08]],
    screen:[2/7,5/7],cowl:-.98,deck:2.07,arch:.445,sill:.27,flare:.035,bow:[.12,.06],pillars:[[0,.08,'paint'],[.45,.49,'trim'],[.71,.84,'paint'],[.95,1,'paint']],doors:[-.72,.3,1.2],handles:[.14,1.12]}
}

// Compile the painted surfaces and self-lit details into four shared batches
// per vehicle, plus one printed cargo body for the trucks. Repeated traffic
// shares immutable meshes, with independent transforms.
export function vehicle(i,livery=0){
  const k=i%dimensions.length,truck=k===2||k===4
  const key=k+':'+(truck?livery%liveries.length:0)
  templates[key] ??= build(k,truck?liveries[livery%liveries.length]:null)
  return templates[key].clone()
}
// A selectable car has its own finishes, turning wheels and brake lamps.
export function playerVehicle(k,color){
  const group=build(k,null,color,1.7,true),{radius,z}=wheels[k],hubs=group.userData.hubs=[]
  const alloy=new T.MeshStandardMaterial({color:0xaab3bf,metalness:.6,roughness:.28})
  for(const s of [-1,1])for(const at of z){
    const hub=new T.Group()
    hub.position.set(s*(dimensions[k][0]/2),radius,at)
    const face=new T.Mesh(spokeGeometry(radius*.68,.018,.04),alloy)
    face.position.x=s*.022
    hub.add(face,blurDisc(radius*.66,s,s*.034))
    group.add(hub);hubs.push(hub)
  }
  // Polished twin finishers either side of the skid plate.
  if(k===6){
    const rear=designs[k].rail.at(-1)[2]
    group.add(exhaust([-1,1].flatMap(s=>[.55,.68].map(x=>({x:s*x,y:.304,z:rear+.15,r:.055,slash:.3,heat:false}))),
      [-1,1].map(s=>({x:s*.615,y:.304,z:rear+.088,w:.142,h:.07}))))
  }
  return group
}

function build(k,livery,color,quality=.75,player=false){
  const group=new T.Group()
  group.name=names[k]
  const [width,length]=dimensions[k],w=width/2,l=length/2
  const paint=color??livery?.cab??finishes[k],truck=k===2||k===4, taxi=k===0,kei=k===1,sport=k===5,suv=k===6
  const bins=Array.from({length:player?5:4},()=>({p:[],n:[],c:[]}))
  const tone=new T.Color()
  function bin(c,lit){return bins[lit===2&&player?4:lit?1:c===glass?2:c===paint?3:0]}
  // Accept any triangle soup with normals, keeping one draw per finish.
  function append(g,c,lit=false,x=0,y=0,z=0,a=1,b=1,d=1){
    const {p,n,c:colors}=bin(c,lit),{position,normal}=g.attributes,index=g.index?.array
    tone.set(c)
    for(let q=0;q<(index?.length??position.count);q++){
      const j=index?index[q]:q
      p.push(x+a*position.getX(j),y+b*position.getY(j),z+d*position.getZ(j))
      n.push(normal.getX(j),normal.getY(j),normal.getZ(j))
      colors.push(tone.r,tone.g,tone.b)
    }
  }
  const part=(x,y,z,a,b,d,c,lit=false,shape=block)=>append(shape,c,lit,x,y,z,a,b,d)
  // Horizontal rings with bevelled corners give a raked windscreen and rounded shoulders.
  function loft(rows,c){
    const p=[],index=[],arc=6
    rows.forEach(([y,r,front,rear,cut],j)=>{
      for(let corner=0;corner<4;corner++){
        const sx=corner===0||corner===3?-1:1,sz=corner<2?-1:1
        for(let q=0;q<=arc;q++){
          const angle=Math.PI+(corner+q/arc)*Math.PI/2
          p.push(sx*(r-cut)+cut*Math.cos(angle),y,(sz<0?front:rear)-sz*cut+cut*Math.sin(angle))
        }
      }
      const m=4*(arc+1)
      if(j)for(let q=0;q<m;q++){
        const e=(q+1)%m,l=(j-1)*m,h=j*m
        index.push(l+q,h+q,h+e,l+q,h+e,l+e)
      }
    })
    const m=4*(arc+1),top=(rows.length-1)*m
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setIndex(index);g.computeVertexNormals();append(g,c)
    const lid=[]
    for(let q=1;q<m-1;q++)lid.push(top,top+q+1,top+q)
    g.setIndex(lid);g.computeVertexNormals();append(g,c)
  }
  const {radius,z:wheelZ}=wheels[k]
  part(0,.029,0,width*.98,.02,length*.98,0x080c15,true)
  part(0,radius,0,width*.81,radius*.68,length*.88,tyre)
  for(const s of [-1,1]){
    for(const z of wheelZ){
      part(s*(w-.123),radius,z,.245,radius,radius,tyre,false,axle)
      part(s*(w+.002),radius,z,.016,radius*.64,radius*.64,chrome,false,axle)
      part(s*(w+.013),radius,z,.016,radius*.57,radius*.57,graphite,false,axle)
      part(s*(w+.028),radius,z,.027,radius*.2,radius*.2,chrome,false,axle)
    }
  }
  if(truck){
    const top=k===4?3.77:3.36,bed=radius*2+.15,cab=-l+(k===4?2.43:1.99)
    loft([[.42,w-.15,-l+.06,cab,.2],[.6,w-.1,-l+.01,cab,.24],[1.1,w-.08,-l,cab,.26],[1.5,w-.08,-l+.02,cab,.26],[1.62,w-.085,-l+.05,cab,.26]],paint)
    loft([[1.62,w-.085,-l+.05,cab,.26],[2.05,w-.1,-l+.15,cab,.25],[2.46,w-.13,-l+.28,cab,.24]],glass)
    // Roof, then an air deflector sweeping up to the cargo body.
    loft([[2.46,w-.125,-l+.27,cab,.24],[2.58,w-.15,-l+.36,cab,.24],[2.68,w-.21,-l+.52,cab,.24]],paint)
    loft([[2.66,w-.24,-l+.66,cab,.2],[2.66+(top-2.84)*.5,w-.24,-l+.95,cab,.2],[top-.26,w-.26,-l+1.24,cab,.2],[top-.18,w-.33,-l+1.42,cab,.2]],paint)
    for(const s of [-1,1]){
      // Solid rear quarter, front pillars, door line and step.
      part(s*(w-.103),2.04,cab-.24,.05,.86,.46,paint)
      part(s*(w-.075),1.05,cab-.52,.012,1.08,.014,graphite)
      part(s*(w-.066),1.42,cab-.68,.03,.035,.17,chrome)
      part(s*(w-.09),.52,-l+radius*2+.72,.09,.09,.5,graphite)
    }
    part(0,1.68,-l+.03,width*.62,.035,.03,graphite)
    part(0,.77,-l,.93,.5,.04,graphite)
    for(let j=0;j<4;j++)part(0,.59+.1*j,-l-.03,.89,.022,.02,chrome)
    part(0,(top+bed)/2,(cab+l)/2,width-.02,top-bed,l-cab-.18,livery.body)
    for(const y of [bed+.03,top-.03])part(0,y,(cab+l)/2,width+.02,.06,l-cab-.16,chrome)
    const back=l-.09
    part(0,(top+bed)/2,back,width-.11,top-bed-.1,.026,livery.body)
    part(0,(top+bed)/2,back+.02,.037,top-bed,.04,graphite)
    part(0,bed-.17,back,width-.05,.3,.12,graphite)
    part(0,.4,back,width-.16,.17,.15,chrome)
    for(const s of [-1,1]){
      part(s*(w+.12),1.99,-l+.33,.15,.4,.16,graphite)
      part(s*(w-.02),2.14,-l+.33,.32,.05,.05,chrome)
      part(s*(w-.43),.92,-l,.39,.17,.035,headlamp,true)
      part(s*(w-.03),bed+.08,(cab+l)/2,.09,.13,l-cab-.2,paint)
      for(let z=cab+.35;z<l;z+=1.45)part(s*w,bed-.03,z,.04,.055,.12,amber,true)
      for(let j=0;j<3;j++){
        part(s*(w-.11),bed+.39+j*(top-bed-.78)/2,back+.03,.21,.093,.05,chrome)
        part(s*(w-.18-.17*j),bed-.155,back+.065,.14,.13,.029,j?red:amber,true)
      }
      for(const x of [.22,.68]){
        part(x*w*s,(top+bed)/2,back+.043,.036,top-bed-.04,.046,0x636d80)
        part(x*w*s,bed+.51,back+.054,.2,.066,.065,graphite)
      }
      part(s*(w-.2),top-.09,back+.04,.21,.052,.03,red,true)
      part(s*(w-.39),.4,back+.081,.33,.063,.019,red,true)
      part(s*(w-.21),.41,wheelZ.at(-1)+radius+.13,.43,.52,.06,tyre)
    }
  }else{
    const top=[1.755,1.81,0,1.93,0,1.45,1.66][k]
    const design={...designs[k],wheels:wheelZ,axle:radius}
    const kinds={paint:[paint],glass:[glass],trim:[graphite],tail:[red,2],lamp:[headlamp,true],lens:[0x7f1520,2],amber:[amber,true],chrome:[chrome],clad:[0x23272d]}
    const c=coach(design,(kind,g)=>append(g,...kinds[kind]),quality)
    for(const s of [-1,1]){
      for(const z of design.doors)c.seam(z,s)
      for(const z of design.handles)c.onSide('chrome',s,z-.09,z+.09,.8,.835,.022)
      c.mirror(design.cowl+.42,s)
      for(const z of wheelZ)c.lip(suv?'clad':'paint',z,s,suv?.034:.014)
      // Rocker panel between the wheels.
      part(s*(w-.075),design.sill??.2,(wheelZ[0]+wheelZ[1])/2,.07,suv?.13:.06,wheelZ[1]-wheelZ[0]-2*design.arch-.04,graphite)
      // Head lamps wrap round the wings.
      const low=taxi||kei?.6:suv?.76:.68,high=taxi||kei?.95:suv?.95:.93,f=design.rail[0][2]
      c.onEnd('trim',0,s*.48,s,low,high,.006);c.onEnd('lamp',0,s*.54,s,low+.05,high-.05,.012)
      c.onSide('trim',s,f,f+(kei?.16:.3),low,high,.006);c.onSide('lamp',s,f,f+(kei?.11:.2),low+.05,high-.05,.012)
    }
    const f=design.rail[0][2],r=design.rail.at(-1)[2]
    // Grille, lower intake and bumper line.
    c.onEnd('trim',0,-.46,.46,suv?.45:sport?.3:.48,suv?.86:sport?.82:.74,.01)
    for(let j=0;j<(suv?4:3);j++){const u=(suv?.52:sport?.4:.54)+j*.085;c.onEnd('chrome',0,-.43,.43,u,u+.014,.02)}
    c.onEnd('trim',0,-.8,.8,.06,.22,.008)
    c.onEnd('trim',1,-.84,.84,.03,.2,.01)
    if(suv||sport)c.onEnd('chrome',1,-.6,.6,.07,.1,.02)
    if(suv){
      // Full-width light bar, roof rails, spoiler and skid plate.
      c.onEnd('lens',1,-.99,.99,.74,.84,.012);c.onEnd('tail',1,-.97,.97,.775,.805,.018)
      for(const s of [-1,1]){
        c.onSide('lens',s,r-.32,r,.75,.85,.008);c.onSide('tail',s,r-.3,r,.785,.812,.013)
        c.tube('trim',c.run(6,t=>{const p=c.canopy(s*.93,.36+t*.34);return [p[0],p[1]+.05*Math.sin(Math.PI*Math.min(1,Math.min(t,1-t)*8)*.5),p[2]]}),.016)
      }
      c.patch('paint',12,3,(t,u)=>{const p=c.canopy((1-t*2)*.96,.69+.035*u);return [p[0],p[1]+.008+.03*u,p[2]+.05*u]})
      part(0,.33,r+.07,.8,.07,.05,chrome)
    }else if(sport){
      c.onEnd('lens',1,-.99,.99,.71,.86,.01)
      for(const s of [-1,1]){
        c.onEnd('tail',1,s*.4,s*.97,.76,.81,.016);c.onSide('lens',s,r-.34,r,.72,.87,.008)
        part(s*(w-.36),.25,r+.005,.2,.075,.07,chrome);part(s*(w-.36),.25,r+.042,.16,.05,.008,tyre)
      }
      c.patch('paint',12,2,(t,u)=>{const [x,y]=c.belt(r-.16),a=1-t*2;return [a*(x-.08),y+.03*(1-a*a)+.012+.045*u*u,r-.16+.15*u]})
    }else for(const s of [-1,1]){
      // Upright lamps at the corners of the tailgate.
      c.onEnd('lens',1,s*.76,s*.99,.42,.97,.01);c.onEnd('tail',1,s*.8,s*.96,.62,.92,.018);c.onEnd('amber',1,s*.8,s*.96,.48,.56,.018)
      c.onSide('lens',s,r-.12,r,.42,.97,.007)
      if(!kei)c.patch('lens',3,4,(t,u)=>{const p=c.canopy(s*(.9+.09*t),.8+.17*u);return [p[0],p[1],p[2]+.012]})
    }
    if(!suv&&!sport)c.onEnd('chrome',1,-.62,.62,.62,.66,.014)
    if(taxi)for(const s of [-1,1])c.onSide('amber',s,-1,1.6,.55,.6,.006)
    // High brake lamp under the roof edge and a tailgate shut line.
    c.patch('tail',6,1,(t,u)=>{const p=c.canopy((t*2-1)*.3,design.screen[1]+.015+.014*u);return [p[0],p[1]+.006,p[2]+.012]})
    c.onEnd('trim',1,-.72,.72,.29,.3,.006)
    if(taxi){
      part(0,top+.021,0,.63,.061,.28,graphite)
      part(0,top+.138,0,.56,.204,.245,0xffe59a,true)
      // Geometric TAXI lettering keeps the sign legible without loading a font.
      const glyphs=['111010010010010','010101111101101','101101010101101','111010010010111']
      glyphs.forEach((bits,j)=>[...bits].forEach((bit,b)=>{
        if(bit==='1')part(-.21+j*.12+(b%3)*.03,top+.196-Math.floor(b/3)*.03,.124,.03,.03,.008,graphite)
      }))
    }
  }
  const y=truck?radius*2:.53,rearZ=truck?l:designs[k].rail.at(-1)[2]+(designs[k].bow?.[1]??.08)+.035
  part(0,y,rearZ+.004,.37,.19,.032,graphite)
  part(0,y,rearZ+.023,.34,.163,.01,kei?0xffcb24:taxi||truck?0x14674e:0xf6f5ea,true)
  for(let j=0;j<4;j++)part((j-1.5)*.069,y-.012,rearZ+.03,.032+j*.004,.076,.006,taxi||truck?headlamp:graphite,true)
  bins.forEach(({p,n,c},i)=>{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(c,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
    const shared=[bodyMat,lampMat,windowMat,paintMat,lampMat][i]
    const mesh=new T.Mesh(g,player&&i>1?shared.clone():shared)
    if(i===4)mesh.name='brake'
    group.add(mesh)
  })
  if(truck){
    const top=k===4?3.77:3.36,bed=radius*2+.15,cab=-l+(k===4?2.43:1.99)
    const cargo=new T.Mesh(cargoGeometry(width,bed+.06,top-.06,cab+.1,l-.09,livery.index),cargoMaterial())
    cargo.name='cargo';group.add(cargo)
  }
  return group
}
