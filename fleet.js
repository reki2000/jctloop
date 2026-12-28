import {finish} from './auto-finish.js'
import * as T from 'three'

// Width (without mirrors) and overall length in metres. The rear faces +Z.
export const dimensions = [[1.7,4.4],[1.48,3.39],[2.25,8.4],[1.85,4.95],[2.49,11.95],[1.87,4.77]]
const names = ['JPN Taxi','Kei van','4t freight','Minivan','10t freight','Sports sedan']
const finishes = [0x182943,0xbcded0,0x2b6393,0xe5e8ef,0x20827d,0xa42236]
const graphite=0x181d28, tyre=0x0d1016, chrome=0xabb6c7, glass=0x203647
const red=0xff182d, amber=0xffb335, headlamp=0xf3f6ff
const bodyMat=new T.MeshStandardMaterial({vertexColors:true,metalness:.28,roughness:.35,side:T.DoubleSide})
const windowMat=finish(true),paintMat=finish()
const lampMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const block=new T.BoxGeometry()
const axle=new T.CylinderGeometry(1,1,1,24).rotateZ(Math.PI/2)
const templates=[]
const radii=[.32,.277,.415,.35,.505,.338]
function axles(k){
  const l=dimensions[k][1]/2
  return k===4?[-l+1.35,-l+3.1,l-3.05,l-1.75]:k===2?[-l+1.1,l-1.7]:[-l*.62,l*.61]
}
// Where trafficWheels places the turning spokes over each static rim.
export const wheels=dimensions.map(([width],k)=>({x:width/2+.026,radius:radii[k],z:axles(k)}))

// Compile the painted surfaces and self-lit details into four shared batches per vehicle.
// Repeated traffic shares immutable meshes, with independent transforms.
export function vehicle(i){
  const k=i%dimensions.length
  templates[k] ??= build(k)
  return templates[k].clone()
}

function build(k){
  const group=new T.Group()
  group.name=names[k]
  const [width,length]=dimensions[k],w=width/2,l=length/2
  const paint=finishes[k],truck=k===2||k===4, taxi=k===0,kei=k===1,sport=k===5
  const bins=Array.from({length:4},()=>({p:[],c:[]}))
  const color=new T.Color()
  function vertex(x,y,z,c,lit=false){
    const {p,c:colors}=bins[lit?1:c===glass?2:c===paint?3:0]
    p.push(x,y,z)
    color.set(c)
    colors.push(color.r,color.g,color.b)
  }
  function part(x,y,z,a,b,d,c,lit=false,shape=block){
    const pos=shape.attributes.position,index=shape.index.array
    for(const j of index)vertex(x+a*pos.getX(j),y+b*pos.getY(j),z+d*pos.getZ(j),c,lit)
  }
  // Horizontal rings with bevelled corners give a raked windscreen and rounded shoulders.
  function loft(rows,c){
    let last
    for(const [y,r,front,rear,cut] of rows){
      const ring=[]
      for(let corner=0;corner<4;corner++){
        const sx=corner===0||corner===3?-1:1,sz=corner<2?-1:1
        for(let n=0;n<5;n++){
          const angle=Math.PI+(corner+n/4)*Math.PI/2
          ring.push([sx*(r-cut)+cut*Math.cos(angle),y,(sz<0?front:rear)-sz*cut+cut*Math.sin(angle)])
        }
      }
      if(last)for(let j=0;j<ring.length;j++){
        const m=(j+1)%ring.length
        for(const p of [last[j],ring[j],ring[m],last[j],ring[m],last[m]])vertex(...p,c)
      }
      last=ring
    }
    for(let j=1;j<last.length-1;j++)for(const p of [last[0],last[j],last[j+1]])vertex(...p,c)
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
    loft([[.44,w-.13,-l+.03,cab,.15],[1.59,w-.08,-l,cab,.15]],paint)
    loft([[1.59,w-.08,-l,cab,.15],[2.52,w-.12,-l+.21,cab,.15]],glass)
    loft([[2.52,w-.12,-l+.21,cab,.15],[2.68,w-.16,-l+.25,cab,.15],[top-.18,w-.22,cab-.65,cab,.13]],paint)
    part(0,.77,-l,.93,.5,.04,graphite)
    for(let j=0;j<4;j++)part(0,.59+.1*j,-l-.03,.89,.022,.02,chrome)
    part(0,(top+bed)/2,(cab+l)/2,width,top-bed,l-cab-.18,0xc5cdd4)
    const back=l-.09
    part(0,(top+bed)/2,back,width-.11,top-bed-.1,.026,0xe3e7ea)
    part(0,(top+bed)/2,back+.02,.037,top-bed,.04,graphite)
    part(0,bed-.17,back,width-.05,.3,.12,graphite)
    part(0,.4,back,width-.16,.17,.15,chrome)
    for(const s of [-1,1]){
      part(s*(w+.12),1.99,-l+.33,.15,.4,.16,graphite)
      part(s*(w-.02),2.14,-l+.33,.32,.05,.05,chrome)
      part(s*(w-.43),.92,-l,.39,.17,.035,headlamp,true)
      part(s*(w-.03),bed+.08,(cab+l)/2,.09,.13,l-cab-.2,paint)
      for(let y=bed+.3;y<top-.1;y+=.19)part(s*w,y,(cab+l)/2,.018,.027,l-cab-.28,chrome)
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
    const top=[1.74,1.81,0,1.94,0,1.44][k],belt=sport?.89:kei?1.05:1.03
    const front=-l*(sport?.42:kei?.76:.61),rear=l*(sport?.56:.966)
    const rearTop=rear-(sport?.64:taxi?.28:.105),frontTop=front+(kei?.33:sport?.72:.61)
    loft([[.21,w-.085,-l+.08,l-.08,.18],[.4,w-.023,-l,l,.145],
          [belt-.21,w,-l+.072,l-.018,.14],[belt,w-.042,-l+.32,l-.072,.13]],paint)
    loft([[belt,w-.04,front,rear,.105],[top-.092,w-.119,frontTop,rearTop,.12]],glass)
    loft([[top-.104,w-.11,frontTop-.025,rearTop+.052,.115],[top,w-.187,frontTop+.04,rearTop,.125]],paint)
    part(0,belt-.016,0,width-.07,.035,length-.58,chrome)
    part(0,.293,l-.03,width-.31,.123,.09,graphite)
    part(0,belt-.115,l-.028,width-.35,.034,.053,chrome)
    part(0,belt-.315,l-.018,.083,.072,.047,chrome)
    part(0,top-.13,rearTop+.027,.435,.04,.037,red,true)
    part(0,.58,-l,.72,.225,.036,graphite)
    for(const s of [-1,1]){
      for(const z of [.02,rearTop-.21])part(s*(w-.104),(top+belt-.09)/2,z,.106,top-belt-.09,.107,graphite)
      part(s*(w+.04),belt+.059,front+.15,.205,.116,.187,paint)
      part(s*(w+.048),belt+.071,front+.245,.151,.076,.016,chrome)
      for(let z of [-.164,.76])part(s*(w-.017),belt-.125,z,.044,.034,.157,chrome)
      const lampX=s*(w-.27),lampY=belt-.264
      part(lampX,lampY,-l+.02,.39,.118,.083,graphite)
      part(lampX,lampY+.04,-l-.024,.362,.014,.009,headlamp,true)
      for(const dx of [-.09,.01,.11])
        part(lampX+dx*s,lampY-.01,-l-.025,.073,.043,.011,headlamp,true)
      if(sport){
        part(s*(w-.356),.713,l-.013,.6,.101,.045,graphite)
        part(s*(w-.365),.715,l+.013,.56,.043,.021,red,true)
        part(s*(w-.26),.265,l-.012,.205,.097,.083,chrome)
        part(s*(w-.26),.265,l+.032,.158,.066,.008,tyre)
      }else{
        part(s*(w-.184),.784,l-.027,.183,.371,.073,graphite)
        for(let j=0;j<5;j++)part(s*(w-.185),.714+j*.05,l+.014,.135,.038,.016,red,true)
        part(s*(w-.185),.648,l+.014,.135,.048,.016,amber,true)
        part(s*(w-.311),.908,l,.291,.055,.046,red,true)
      }
      if(taxi)part(s*w,.711,.01,.015,.073,2.13,0xeac17c)
    }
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
  if(!truck){
    const h=sport?.89:kei?1.05:1.03
    for(let s of [-1,1]){
      part(s*(w-.01),.252,0,.055,.087,length*.61,graphite)
      part(s*(w-.026),h-.024,0,.019,.018,length*.83,chrome)
      for(let z of [-.12,.83])part(s*(w-.009),h-.108,z,.036,.032,.181,chrome)
      part(s*(w-.24),.32,l-.008,.156,.03,.031,red,true)
    }
    part(0,.255,l-.024,width*.77,.085,.09,graphite)
    part(0,h-.14,l-.016,width*.56,.025,.041,chrome)
  }
  const y=truck?radius*2:.499
  part(0,y,l+.004,.37,.19,.032,graphite)
  part(0,y,l+.023,.34,.163,.01,kei?0xffcb24:taxi||truck?0x14674e:0xf6f5ea,true)
  for(let j=0;j<4;j++)part((j-1.5)*.069,y-.012,l+.03,.032+j*.004,.076,.006,taxi||truck?headlamp:graphite,true)
  bins.forEach(({p,c},i)=>{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(c,3))
    if(i!==1)g.computeVertexNormals()
    group.add(new T.Mesh(g,[bodyMat,lampMat,windowMat,paintMat][i]))
  })
  return group
}
