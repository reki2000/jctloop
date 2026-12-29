import {westernEvents} from './west.js'

// Shared boundaries on the 75 m Tokyo–Hakata grid. Keep the change of
// road window clear of the decision at Suita.
export const legs=[
 ['E1M',346725,519750,'名神・吹田経由','Meishin via Suita','小牧','吹田方面','Komaki','Suita'],
 ['E2A',519750,1062375,'中国道・関門道','Chugoku / Kanmon','吹田方面','門司','Suita','Moji'],
 ['E3',1062375,1152600,'九州道・福岡都市高速','Kyushu / Fukuoka','門司','博多駅','Moji','Hakata']
]
const branches=westernEvents().filter(e=>e[0]>346725&&e[1].includes('JCT'))
const codes=['E41','C3Y','E8','E1AK','E88','E88O','E1AT','E26','H7','E2K','E27','E29H','E29','SHO','E73Y','E73O','E54','E74','E74H','E2Y','MINE','E2S','E10','FC']
function junction(id,name,english,route,side,back,forward,branch,reverse=false){
 const plus=route+'+',minus=route+'-',out=side+(reverse?'-':'+'),into=side+(reverse?'+':'-')
 return {id,name:name+'JCT',english,exits:{[plus]:[out],[minus]:[out]},ends:{[into]:[plus,minus]},
  panels:{[plus]:forward,[minus]:back,[out]:branch}}
}
const tokyo=['E1A','静岡　東京','Shizuoka   Tokyo'],nagoya=['E1A','豊田　名古屋','Toyota   Nagoya']
export const westernSites=[
 junction('inasa','浜松いなさ','Hamamatsu-Inasa','E1AW','E69',tokyo,nagoya,['E69','三ヶ日　東名','Mikkabi   Tomei'],true),
 {id:'toyotaEast',name:'豊田東JCT',english:'Toyota-Higashi',exits:{'E1AI+':['E1AW-'],'E1AI-':['E1AW-']},ends:{'E1AW+':['E1AI-','E1AI+']},panels:{'E1AI+':['C3','土岐　東海環状道','Toki   Tokai-Kanjo'],'E1AI-':['E1A','豊田　四日市','Toyota   Yokkaichi'],'E1AW-':tokyo}},
 ...branches.map(([m,j,en,code,,ja,eng],i)=>{
  const [road]=legs.find(([,a,b])=>m>=a&&m<b)
  const [from,to]=road==='E1M'?[['小牧','Komaki'],['大阪','Osaka']]:road==='E2A'?[['大阪','Osaka'],['下関','Shimonoseki']]:[['門司','Moji'],['博多','Hakata']]
  const site=junction('west'+i,j.split('JCT')[0],en.split(' JCT')[0],road,codes[i],[code,...from],[code,...to],
   [codes[i].match(/^[EC]\d+/)?.[0]||'',ja.split('　')[1].replace(/と分岐$/,'').replace(/^[EC]\d+A?/,''),eng.split('Branch: ')[1]])
  return {...site,station:m}
 })
]
function join(a,b,forward,back,rev=false){
 const to=b+(rev?'-':'+')
 return {at:[a,b],joins:[[a+'+',to],[b+(rev?'+':'-'),a+'-']],panels:{[to]:forward,[a+'-']:back}}
}
export const westernJoins=[
 join('E1','E1M',['E1','名神　大阪','Meishin   Osaka'],['E1','東名　東京','Tomei   Tokyo']),
 join('E1M','E2A',['E2A','中国道　下関','Chugoku   Shimonoseki'],['E1','名神　京都','Meishin   Kyoto']),
 join('E2A','E3',['E3','九州道　福岡','Kyushu   Fukuoka'],['E2A','関門橋　下関','Kanmon   Shimonoseki']),
 join('E1A','E1AW',nagoya,['E1A','新秦野　仮想区間','Shin-Hadano   Simulated']),
]
