import {geographic} from './geography.js'
import {exitStreet,isStreet} from './tokyo-streets.js'
import {rampType} from './interchanges.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {eastJunctions,manualForks,connectorFork} from './east-junctions.js'
import {hakozakiLinks} from './hakozaki-links.js'
import {kandabashi} from './junction-build.js'
import {junctionAtlas,matchesSite} from './junction-atlas.js'
import {buildRoadMap} from './road-map.js'
import {approaches,follow} from './takebashi.js'

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const roads=buildRoadMap(JSON.parse(read('data/network.json')))
const east=eastJunctions(roads),takebashi=approaches(roads),kanda=kandabashi(roads)
const approach=(rid,rev)=>{
 const {code}=roads[rid]
 const directions={
  H1:['時計回り'], HU:['梅田出口'],
  C1:['内回り','外回り'], C2:['内回り','外回り'], C3:['外回り','内回り'],
  C4:['外回り','内回り'], C4E:['外回り','内回り'],
  B:['東行き','西行き'], 'B-L':['湾岸方面','羽田方面']
 }
 return code+' '+(directions[code]??['下り','上り'])[Number(rev)]
}
const rows=[]
const seen=new Set()
function record(fork,via=''){
 const {rid,rev,at,section}=fork,name=fork.name??'竹橋JCT'
 // In the shared bay section, the same ramp can have two route stations.
 const key=JSON.stringify([rid,rev,at,section,via])
 if(seen.has(key))return
 seen.add(key)
 assert(at>=0&&at<(roads[rid].path.length-1)*25,key)
 const threshold=fork.shared||section==='outer'?4:fork.shift||(section==='bayNine'?7.5:0)
 const left=fork.only?'自動合流':fork.shared?'左2車線':threshold?'左端':'左側'
 const right=fork.shared?'右2車線':threshold?'その他':'右側'
 const pick=x=>follow(fork,at-1,at,x)
 const source=approach(rid,rev)
 const describe=(leg,side)=>{
  if(!leg)return `${source} 継続`
  assert(leg.path[leg.start/25]&&leg.path[leg.start/25+1],`${key} ${side}`)
  const next=connectorFork(leg)
  if(next){
   assert.equal(manualForks(roads,east,kanda,takebashi,leg.rid,leg.rev,leg.start,leg)[0],next,key)
   assert(next.at>leg.start,key)
   record(next,`${source}${via?'・'+via:''}から`)
   return next===east.ueno?'江戸橋JCT 上野分岐へ':`${next.name}の連絡路内で再分岐`
  }
  return `${approach(leg.rid,leg.rev)}${rid===leg.rid&&rev===leg.rev?' 継続':''}`
 }
 const leftLeg=pick(-threshold-1),rightLeg=pick(2)
 assert.equal(leftLeg,fork.closed?undefined:fork.left,key)
 assert.equal(rightLeg,fork.closed?undefined:fork.only?fork.left:fork.right,key)
 if(threshold){
  // The boundary belongs to the lanes that stay to the right.
  assert.equal(pick(-threshold),rightLeg,key)
 }
 const leftCell=fork.closed?describe(leftLeg,'left'):`${left} → ${describe(leftLeg,'left')}`
 const rightCell=fork.only?'':fork.closed?'右側 → 閉鎖':`${right} → ${describe(rightLeg,'right')}`
 const incoming=via?`${via}進入した連絡路`:source
 rows.push([name,incoming,leftCell,rightCell])
}

for(const rid of roads.keys()){
 for(const rev of [false,true]){
  for(const fork of manualForks(roads,east,kanda,takebashi,rid,rev,0))record(fork)
 }
}
rows.sort((a,b)=>a[0].localeCompare(b[0],'ja'))
const sites=new Set(rows.map(([name])=>name.replace(' 上野分岐','')))
const historic=kandabashi(roads,true)
const yaesu=follow(historic,historic.at-1,historic.at,2)
assert.equal(roads[yaesu.rid].code,'Y')
const links=hakozakiLinks(roads)
const rotary=links.map(({access:{src,options}})=>{
 const exits=options.map(({path,access:{dest,enter,leave,merge}})=>{
  assert(275<enter&&enter<leave&&leave<merge)
  assert(path[merge/25]&&dest.path[dest.start/25]&&dest.path[dest.start/25+1])
  return approach(dest.rid,dest.rev)
 })
 assert.equal(new Set(exits).size,3)
 return [approach(src.rid,src.rev),exits.join('、')]
})
const table=(header,body)=>[header,header.map(()=>'---'),...body].map(row=>'| '+row.join(' | ')+' |').join('\n')
// The event's x,z attributes locate the nearby station, not the exit.
// Compare the actual through-road sample to each surface polyline.
const streets=roads.filter(r=>isStreet(r.code)||r.code==='RB')
const streetRows=[],survey=[]
function nearestStreet(road,m,direction,name){
 const point=road.path[m/25]
 assert(point,road.code+' '+name+' '+m)
 const [lon,lat]=geographic(...point.slice(0,2))
 const [x,z]=point
 let best=Infinity,street,station
 for(const r of streets)for(let i=1;i<r.path.length;i++){
  const [u,v]=r.path[i-1],dx=r.path[i][0]-u,dz=r.path[i][1]-v
  const t=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)))
  const dist=(x-u-t*dx)**2+(z-v-t*dz)**2
  if(dist<best){
   best=dist;street=r.ja;station=Math.round((i-1+t)*25)
  }
 }
 const map='['+name+'](https://maps.gsi.go.jp/#17/'+lat.toFixed(6)+'/'+lon.toFixed(6)+'/)'
 return [road.code,direction,map,street,station,Math.round(Math.sqrt(best))]
}
for(const road of roads)for(const [m,name,,,,,,,,,ramps] of road.ev){
 if(!ramps||name.includes('JCT')||road.code==='C2'&&m>46125||road.code==='B'&&name==='中環大井南')continue
 for(const rev of [false,true]){
  if(!['exit','both'].includes(rampType(road,name,m,rev,ramps)))continue
  const code=exitStreet(road.code,rev,name)
  if(code)assert(Object.values(east).some(f=>roads[f.rid]===road&&f.rev===rev&&f.name===name&&roads[f.left?.rid]?.code===code),name)
  const direction=['C1','C2','8'].includes(road.code)?['内回り','外回り']:road.code==='B'?['東行き','西行き']:road.code==='Y'?['南行き','北行き']:['下り','上り']
  if(!code)survey.push(nearestStreet(road,m,direction[+rev],name))
  streetRows.push([road.code,direction[+rev],name,code?roads.find(r=>r.code===code).ja:'未接続'])
 }
}
const missing=streetRows.filter(row=>row[3]==='未接続')
assert.equal(survey.length,missing.length)
survey.sort((a,b)=>a[5]-b[5])
const byRoute=Object.entries(Object.groupBy(missing,row=>row[0]))
 .sort(([a,x],[b,y])=>y.length-x.length||(a<b?-1:1))
 .map(([route,items])=>[route,items.length,items.map(([,dir,name])=>name+'（'+dir+'）').join('、')])
const markdown=`# 手動走行のJCT接続台帳

広域道路の手動走行に登録された${sites.size}か所のJCTの進路を、${rows.length}件の進入方向・分岐段階に分けて掲載する。C2と湾岸線の共用区間は、ゲーム内で選んだ路線ごとに距離と分岐が登録されるため、両方を掲載する。路線記号はゲーム内のデータに対応する。6Mは向島線、6Sは三郷線、1Hは羽田線、1Uは上野線。

下の一覧はゲーム内の進路判定を示す。進入車線の「左側」「右側」はゲーム内の道路中心から見た区分。分岐後の車線幅や実際の車線ごとの行き先、未実装の進路、現地の規制や実測寸法の確認は[ロードマップ](ROADMAP.md)で管理する。現地資料へのリンクもロードマップに掲載している。

${table(['JCT','進入方向','進路','もう一方の進路'],rows)}

神田橋は通行止め前の練習コースを選んだ場合に限り、右側から${approach(yaesu.rid,yaesu.rev)}（八重洲線）へ進める。

## 箱崎ロータリー

左端から下層へ進入し、ロータリー走行中またはPA停車中に復帰先を選ぶ。以下の3方向からそれぞれ3方向へ復帰できる。

${table(['進入方向','復帰方向'],rotary)}

## 首都高の出口と一般道

ゲームの出入口方向データがある出口を方向別に掲載。C2と湾岸線の共用部は湾岸線側に集計。未接続は一般道へ手動で走り抜けられないことを表します。箱崎ロータリーから高速へ戻る進路は上表を参照してください。

${table(['路線','方向','出口','手動走行の接続先'],streetRows)}

## 一般道未接続の作業一覧

[依頼台帳の R04](ROADMAP.md#依頼別の作業順) で追跡。方向別に全${streetRows.length}件、接続済み${streetRows.length-missing.length}件、未接続${missing.length}件。未接続の多い路線から表示する。同名でも進行方向が異なれば別の作業とする。地図と実走で接続を確認し、接続データを更新して再生成する。

${table(['路線','残件','出口と方向'],byRoute)}

### 未接続出口の調査順

収録した本線の出口イベント位置から一般道の中心線までの平面距離で並べた。出口名は本線側の地理院地図へのリンク。一般道の距離は順方向の起点基準。数値はメートル単位で四捨五入。高架の直下や川の対岸も近くなるため、実際のランプの着地点、接続可否、進行方向は別途確認する。

${table(['路線','方向','出口','最寄りの収録一般道','一般道の距離','離れ'],survey)}

道幅・高低差の確認やブラウザでの実走は個別の検証項目。台帳を更新するには \`npm run junctions:ledger --silent > JUNCTIONS.md\` を実行する。\`npm test\` で台帳と進路判定の一致を確認する。
`
if(process.argv.includes('--check')){
 const {sites:atlas}=junctionAtlas(roads,east,takebashi,links)
 assert.deepEqual(new Set(atlas.map(s=>s.name)),sites)
 for(const site of atlas){
  assert.equal(site.points.length,rows.filter(([name])=>name.replace(' 上野分岐','')===site.name).length,site.name)
  assert(Number.isFinite(site.width+site.height)&&site.lines.length,site.name)
  assert(matchesSite(site,site.name))
 }
 assert.equal(atlas.find(s=>s.name===east.hako.name).lower.length,links.reduce((n,r)=>n+r.access.options.length,0))
 assert(matchesSite(atlas.find(s=>s.name==='高谷JCT'),'高谷 ｃ３'))
 assert.equal(read('JUNCTIONS.md'),markdown,'Run npm run junctions:ledger --silent > JUNCTIONS.md')
 console.log(`Junction ledger matches ${rows.length} approach decisions and 9 Hakozaki rotary movements`)
}else process.stdout.write(markdown)
