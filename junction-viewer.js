import {junctionAtlas,matchesSite} from './junction-atlas.js'
import {gestures,changeView} from './map-view.js'
import rivers from './rivers.json' with {type:'json'}

const colors=['#63d8fa','#b8a0ff','#65e5ad','#f48eba']
const ramp='#ffab55',lower='#ff86b9',ink='#081522'
const waters=Object.values(rivers).flatMap(rows=>rows.flatMap(row=>row[4]))
function fit(site,w,h){
 const span=Math.min(w,h)*Math.max((site.width+140)/w,(site.height+140)/h,530/Math.min(w,h))*1.15
 return {span,x:0,y:0}
}

function paint(canvas,atlas,site,buildings,view){
 const w=canvas.width,h=canvas.height,small=!view
 view??=fit(site,w,h)
 const g=canvas.getContext('2d'),scale=Math.min(w,h)/view.span
 const cx=site.x-view.x,cz=site.z-view.y
 const X=x=>w/2+(x-cx)*scale,Y=z=>h/2+(z-cz)*scale
 const unit=small?1:Math.min(2,Math.max(1,w/850))
 function path(points){
  g.beginPath()
  for(const [x,z] of points)g.lineTo(X(x),Y(z))
 }
 function stroke(color,width){
  g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 g.fillStyle='#112234';g.fillRect(0,0,w,h)
 g.lineJoin='round';g.lineCap='round'
 const step=10**Math.floor(Math.log10(view.span/4))
 const meters=[1,2,5,10].map(n=>n*step).find(n=>n*scale>=Math.min(w,h)*.1)
 g.beginPath()
 for(let x=X(0)%(meters*scale);x<w;x+=meters*scale){g.moveTo(x,0);g.lineTo(x,h)}
 for(let y=Y(0)%(meters*scale);y<h;y+=meters*scale){g.moveTo(0,y);g.lineTo(w,y)}
 stroke('#1d3549',1)
 const dx=w/(2*scale),dz=h/(2*scale)
 if(!small){
  for(const poly of waters){
   if(!poly.length||Math.abs(poly[0][0]-cx)>dx+4000||Math.abs(poly[0][1]-cz)>dz+4000)continue
   path(poly);g.fillStyle='#123d53';g.fill()
  }
  if(scale>.18&&(dx+dz)<7000){
   g.fillStyle='#20384c'
   for(let i=Math.floor((cx-dx)/100);i<=(cx+dx)/100;i++)for(let j=Math.floor((cz-dz)/100);j<=(cz+dz)/100;j++){
    for(const [x,z,a,b] of buildings.get(i+','+j)||[])g.fillRect(X(x-a*.46),Y(z-b*.46),a*.92*scale,b*.92*scale)
   }
  }
 }
 const tracks=new Map()
 for(const s of atlas.stretches){
  if(s.x0>cx+dx||s.x1<cx-dx||s.z0>cz+dz||s.z1<cz-dz)continue
  if(!tracks.has(s.code))tracks.set(s.code,[])
  tracks.get(s.code).push(s.points)
 }
 const width=Math.min(35*unit,Math.max(small?7:10*unit,scale*20))
 for(const [code,parts] of tracks)if(!site.codes.includes(code)){
  for(const p of parts){path(p);stroke('#344b60',width*.42)}
 }
 for(const [i,code] of site.codes.entries()){
  const parts=tracks.get(code)||[]
  for(const [color,size] of [[ink,width+4],[colors[i%colors.length],width],['#243c53',width*.69],[colors[i%colors.length],1]]){
   for(const p of parts){path(p);stroke(color,size)}
  }
 }
 for(const [lines,color] of [[site.lines,ramp],[site.lower||[],lower]]){
  for(const [c,size] of [[ink,width*.53+3],[color,width*.53]])for(const p of lines){
   path(p);stroke(c,size)
  }
 }
 if(!small){
  g.fillStyle='#743710'
  for(const points of site.lines){
   let gap=0
   for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[x,z]=points[i]
    gap+=Math.hypot(x-a,z-b)*scale
    if(gap<125*unit)continue
    gap=0
    g.save();g.translate(X((a+x)/2),Y((b+z)/2));g.rotate(Math.atan2(z-b,x-a))
    const r=width*.25
    g.beginPath();g.moveTo(r*1.6,0);g.lineTo(-r,-r);g.lineTo(-r,r);g.fill();g.restore()
   }
  }
 }
 for(const [x,z] of site.points){
  g.beginPath();g.arc(X(x),Y(z),small?3:5*unit,0,Math.PI*2)
  g.fillStyle=ink;g.fill();stroke('#ffdc91',small?1.5:2.5*unit)
 }
 if(small)return
 g.font='bold '+16*unit+'px sans-serif';g.textBaseline='middle';g.textAlign='center'
 const labels=[]
 for(const [i,code] of site.codes.entries()){
  if(code==='HR')continue
  const candidates=(tracks.get(code)||[]).flat().map(([x,z])=>[X(x),Y(z)])
   .filter(([x,y])=>x>48*unit&&x<w-48*unit&&y>50*unit&&y<h-60*unit)
  const edge=([x,y])=>Math.min(x,w-x,y,h-y)
  candidates.sort((a,b)=>edge(a)-edge(b))
  for(const [x,y] of candidates){
   if(labels.some(([u,v,k])=>Math.hypot(x-u,y-v)<(k===code?Math.max(w,h)*.55:90*unit)))continue
   if(site.points.some(([u,v])=>Math.hypot(x-X(u),y-Y(v))<44*unit))continue
   labels.push([x,y,code])
   const size=g.measureText(code).width/2+11*unit
   g.beginPath();g.roundRect(x-size,y-14*unit,size*2,28*unit,5*unit)
   g.fillStyle=colors[i%colors.length];g.fill();stroke(ink,2)
   g.fillStyle=ink;g.fillText(code,x,y)
  }
 }
 g.fillStyle='#fff';g.fillText('↑ N',w-32*unit,22*unit)
 const x=20*unit,y=h-18*unit
 g.beginPath();g.moveTo(x,y-5*unit);g.lineTo(x,y);g.lineTo(x+meters*scale,y);g.lineTo(x+meters*scale,y-5*unit)
 stroke('#fff',2*unit)
 g.textAlign='left';g.fillText(meters+' m',x,y-16*unit)
}

let atlas
export function openViewer(modal,article,en,network,east,choices,links,buildings){
 atlas??=junctionAtlas(network,east,choices,links)
 const t=(ja,english)=>en?english:ja
 const name=s=>en?s.english||s.name:s.name
 article.innerHTML=`<section class="atlas">
  <h2>${t('JCTビューア','Junction viewer')}</h2>
  <div class="atlasList">
   <div class="atlasSearch"><input type="search" aria-label="${t('検索','Search')}" placeholder="${t('地点名・路線番号で検索　例：大橋、C3','Search by junction or route')}"><output></output></div>
   <div class="atlasGrid"></div><p hidden>${t('一致する地点がありません','No matching junctions')}</p>
  </div>
  <div class="atlasDetail" hidden>
   <div class="atlasBar"><button data-action="back">‹ ${t('一覧','List')}</button><strong></strong>
    <button data-action="prev" aria-label="${t('前へ','Previous')}">←</button><button data-action="next" aria-label="${t('次へ','Next')}">→</button></div>
   <canvas></canvas>
   <div class="atlasBar"><button data-action="minus" aria-label="${t('縮小','Zoom out')}">−</button><button data-action="plus" aria-label="${t('拡大','Zoom in')}">＋</button>
    <button data-action="fit">${t('全体','Fit')}</button><button data-action="save" title="${t('全体図を保存','Save full diagram')}">PNG ↓</button></div>
   <p></p>
  </div></section>`
 const root=article.firstElementChild,get=s=>root.querySelector(s)
 const list=get('.atlasList'),grid=get('.atlasGrid'),detail=get('.atlasDetail'),canvas=get('canvas'),query=get('input')
 const pending=new Map()
 let frame
 function previews(){
  if(frame||list.hidden)return
  frame=requestAnimationFrame(()=>{
   frame=null
   if(list.hidden)return
   const {top,bottom}=modal.getBoundingClientRect()
   for(const [thumb,site] of pending){
    const rect=thumb.getBoundingClientRect()
    if(!rect.width||rect.bottom<top-180||rect.top>bottom+180)continue
    paint(thumb,atlas,site,buildings)
    pending.delete(thumb)
   }
  })
 }
 modal.addEventListener('scroll',previews)
 let filtered,current,view,scroll=0
 const cards=atlas.sites.map(s=>{
  const card=document.createElement('button'),thumb=document.createElement('canvas')
  thumb.width=450;thumb.height=276;pending.set(thumb,s)
  const caption=document.createElement('span'),routes=document.createElement('small')
  caption.textContent=name(s);routes.textContent=s.codes.join(' · ')
  card.append(thumb,caption,routes);grid.append(card)
  card.onclick=()=>{scroll=modal.scrollTop;show(s)}
  return card
 })
 function filter(){
  filtered=atlas.sites.filter((s,i)=>{
   const match=matchesSite(s,query.value)
   cards[i].hidden=!match
   return match
  })
  get('output').textContent=filtered.length+' / '+cards.length
  get('.atlasList p').hidden=!!filtered.length
  previews()
 }
 function render(){
  if(!current||!canvas.clientWidth||!canvas.clientHeight)return
  const dpr=Math.min(2,devicePixelRatio)
  const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;view=null}
  if(!view){view=fit(current,w,h);gestures(canvas,view,render)}
  view.span=Math.min(view.span,fit(current,w,h).span*3)
  paint(canvas,atlas,current,buildings,view)
 }
 function show(s){
  current=s;view=null
  list.hidden=true;detail.hidden=false;modal.scrollTop=0
  get('strong').textContent=name(s)
  canvas.setAttribute('aria-label',name(s))
  get('.atlasDetail p').textContent=[
   t('本線は路線別に色分け。オレンジは接続経路、丸は進路判定点。','Route colors mark main roads. Orange marks connections and circles mark decisions.'),
   s.lower?t('ピンクは箱崎ロータリー経由。','Pink shows rotary access.'):'',
   s.historic?t('八重洲線は通行止め前の経路。','Historic Yaesu connection.'):'',
   t('線幅は模式表示で、高低差は省略。','Schematic widths. Elevation omitted.')
  ].join(' ')
  render()
  get('[data-action=back]').focus({preventScroll:true})
 }
 function action(id){
  if(!current)return
  if(id==='back'){
   const card=cards[atlas.sites.indexOf(current)]
   current=null;detail.hidden=true;list.hidden=false;modal.scrollTop=scroll
   card.focus({preventScroll:true});previews();return
  }
  if(id==='prev'||id==='next')return show(filtered[(filtered.indexOf(current)+(id==='prev'?-1:1)+filtered.length)%filtered.length])
  if(id==='save'){
   const image=document.createElement('canvas'),map=document.createElement('canvas'),link=document.createElement('a')
   image.width=map.width=1600;image.height=1300;map.height=1050
   paint(map,atlas,current,buildings,fit(current,map.width,map.height))
   const g=image.getContext('2d')
   g.fillStyle=ink;g.fillRect(0,0,image.width,image.height);g.drawImage(map,0,150)
   g.fillStyle=colors[0];g.font='bold 23px sans-serif';g.fillText('JCT LOOP    /    '+t('道路接続図','JUNCTION ATLAS'),44,50)
   g.fillStyle='white';g.font='bold 46px sans-serif';g.fillText(name(current),44,114,1080)
   let x=1556
   g.font='bold 32px sans-serif';g.textAlign='right'
   for(let i=current.codes.length-1;i>=0;i--){
    g.fillStyle=colors[i%colors.length];g.fillText(current.codes[i],x,108)
    x-=g.measureText(current.codes[i]).width+32
   }
   g.textAlign='left';g.font='24px sans-serif';g.fillStyle='white'
   g.fillText(get('.atlasDetail p').textContent,44,1260,1512)
   link.download=name(current).replaceAll('/','-')+'.png'
   link.href=image.toDataURL();link.click();return
  }
  if(id==='fit')view=null
  else changeView(view,id==='plus'?1.4:1/1.4,{x:0,y:0},{x:0,y:0})
  render()
 }
 for(const button of detail.querySelectorAll('button'))button.onclick=()=>action(button.dataset.action)
 const resize=new ResizeObserver(()=>current?render():previews())
 resize.observe(grid)
 resize.observe(canvas)
 const keys=e=>{
  if(!current)return
  if(e.key==='Escape'){e.preventDefault();action('back')}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();action(e.key==='ArrowRight'?'next':'prev')}
 }
 modal.addEventListener('keydown',keys)
 modal.addEventListener('close',()=>{
  cancelAnimationFrame(frame)
  resize.disconnect()
  modal.removeEventListener('scroll',previews)
  modal.removeEventListener('keydown',keys)
  root.remove()
 },{once:true})
 query.oninput=filter
 filter();modal.showModal();modal.scrollTop=0
}
