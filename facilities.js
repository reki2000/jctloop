// Approximate distances along the game's reference direction, in metres.
// +/- restricts one-sided mainline plazas to the relevant carriageway.
const plazas={
 '6S':[[7050,'八潮','Yashio',-1]],
 '3':[[11225,'用賀','Yoga',-1]],
 '4':[[8925,'永福','Eifuku',-1]],
 E1:[[6500,'東京','Tokyo']],
 E17:[[5900,'新座','Niiza']],
 E20:[[24000,'八王子','Hachioji']],
 CA:[[14350,'木更津金田','Kisarazu-Kaneda']],
 E83:[[420,'玉川','Tamagawa',-1],[15900,'保土ヶ谷','Hodogaya',1]],
 E4:[[4600,'浦和','Urawa']],
 E6:[[4100,'三郷','Misato']],
}
const sights={
 '11':[[1500,'レインボーブリッジ','Rainbow Bridge']],
 B:[[13400,'本牧ふ頭・コンテナ埠頭','Honmoku container terminal'],[16500,'横浜ベイブリッジ','Yokohama Bay Bridge']],
 CA:[[4600,'東京湾アクアトンネル','Tokyo Bay Aqua Tunnel'],[11300,'アクアブリッジ','Aqua Bridge']]
}
export function facilities(code,total,reverse){
 const distance=m=>reverse?total-m:m
 return [
 ...(plazas[code]||[]).filter(a=>!a[3]||a[3]===(reverse?-1:1)).map(([m,j,e])=>
 [distance(m),j+'料金所',e+' Toll Gate','toll',null,'ETC専用レーン　20 km/h 以下','ETC lane · 20 km/h max']),
 ...(sights[code]||[]).map(([m,j,e])=>[distance(m),j,e,'sight',null,'沿線のランドマーク','Landmark'])
 ].filter(a=>a[0]>0&&a[0]<total)
}
