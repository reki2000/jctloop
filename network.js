export const [network,towers]=await Promise.all(['network','towers'].map(n=>fetch('./'+n+'.json').then(r=>r.json())))
const label=r=>({E14T:'E14',E14K:'E14',E1AW:'E1A',E16B:'E16',C4E:'C4',E51N:'E51',E50H:'E50',E84S:'E84',E83Y:'E83'}[r.code]||r.code)
export function choose(host,en,launch){
 const t=(a,b)=>en?b:a
 host.innerHTML='<h3>'+t('首都圏の路線','Expressway network')+' · '+network.length+'</h3><input id="search" placeholder="'+t('路線・IC・JCT・駅を検索','Road, IC, JCT or station')+'"><select id="roads" size="5"></select><canvas width="900" height="310"></canvas><label>'+t('逆方向','Reverse')+'<input type="checkbox" id="reverse"></label><label>'+t('開始地点','Start')+'<select id="begin"></select></label><button id="launch">'+t('この路線を走る　→','Start route　→')+'</button>'
 const $=id=>host.querySelector('#'+id),list=$('roads'),flip=$('reverse'),begin=$('begin')
 function update(){
  const r=network[list.value],g=host.querySelector('canvas').getContext('2d')
  g.clearRect(0,0,900,310);begin.innerHTML='';$('launch').disabled=!r
  if(!r)return
  begin.add(new Option(t('全区間','Entire road'),0))
  for(const e of flip.checked?[...r.ev].reverse():r.ev)begin.add(new Option(e[1+en]+' · '+e[5+en]+t('駅',' Station'),Math.max(0,(flip.checked?(r.path.length-1)*25-e[0]:e[0])-350)))
  const xs=r.path.map(p=>p[0]),ys=r.path.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y,k=Math.min(820/w,240/h)
  const X=a=>450+(a-x-w/2)*k,Y=a=>155+(a-y-h/2)*k
  function line(p,c,b){g.beginPath();for(const [i,j] of p)g.lineTo(X(i),Y(j));g.strokeStyle=c;g.lineWidth=b;g.stroke()}
  for(const q of network)line(q.path,'#304259',2)
  line(r.path,'#55e8f5',6)
  const [a,b]=r.path.at(flip.checked?-1:0);g.fillStyle='#d4ff36';g.beginPath();g.arc(X(a),Y(b),11,0,7);g.fill()
  g.fillStyle='white';g.font='bold 23px Arial';g.fillText('↑ N',10,27)
 }
 function filter(){
  const q=$('search').value.trim().toLowerCase();list.innerHTML=''
  network.forEach((r,i)=>{if([r.code,r.ja,r.en,...r.ev.flat()].join(' ').toLowerCase().includes(q))list.add(new Option((r.group?'':'首都高 ')+(label(r))+'　'+(en?r.en:r.ja)+'　'+((r.path.length-1)/40).toFixed(1)+' km',i))})
  list.selectedIndex=0;update()
 }
 $('search').oninput=filter;flip.onchange=list.onchange=update
 $('launch').onclick=()=>launch(+list.value,flip.checked,+begin.value)
 filter()
}
export function prepare(i,rev,paths,names,lessons,stops){
 const r=network[i],len=(r.path.length-1)*25
 paths[6]=rev?[...r.path].reverse():r.path
 names[11]=lessons[6]=[label(r)+' '+r.ja,label(r)+' '+r.en]
 stops.length=16
 return r.ev.map(([d,j,e,x,z,s,a,rail,m,b,ramps])=>{
 const n=stops.push([x/3,z/3,s,a])-1
 const dirs=['東','南東','南','南西','西','北西','北','北東'],eng=['E','SE','S','SW','W','NW','N','NE']
 const info=ramps?'　入口 '+ramps[0]+' / 出口 '+ramps[1]:''
 const tr=v=>v.replaceAll('内回り','inner').replaceAll('外回り','outer').replaceAll('上り','inbound').replaceAll('下り','outbound').replaceAll('東行き','east').replaceAll('西行き','west').replaceAll('北行き','north').replaceAll('南行き','south').replaceAll('、',', ')
 return [rev?len-d:d,j,e,label(r),n,rail+'・駅の'+dirs[b]+' 約'+m+'m'+info,eng[b]+' of station · '+m+' m'+(ramps?' · Entry '+tr(ramps[0])+' / Exit '+tr(ramps[1]):'')]
 }).sort((a,b)=>a[0]-b[0])
}
