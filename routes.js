const get=n=>fetch('./'+n+'.json').then(r=>r.json())
export const [data,C,[H,M,S,D],[W,cuts]]=await Promise.all(['city','path','extra','west'].map(get))
export const paths=[C,[...C.slice(0,33),...H],[...C.slice(0,13),...M],[...S,...C.slice(6)],[...C.slice(0,33),...H.slice(0,5),...D],W]
export const names=[
['C1 都心環状線・内回り','C1 Inner Loop'],
['1号羽田線','Route 1 Haneda'],
['2号目黒線','Route 2 Meguro'],
['3号渋谷線','Route 3 Shibuya'],
['11号台場線','Route 11 Daiba'],
['東名高速','Tomei'],['名神高速','Meishin'],['中国道','Chugoku'],['関門自動車道','Kanmon'],['九州道','Kyushu'],['福岡都市高速','Fukuoka Expressway']]
export const lessons=[
['谷町 → 汐留','Tanimachi → Shiodome','内回りの入口と出口を覚える','Learn the inner loop ramps'],
['浜崎橋 → 羽田方面','Hamazakibashi → Haneda-bound','汐留方面と羽田方面の分岐','Choose Haneda instead of Shiodome'],
['一ノ橋 → 目黒方面','Ichinohashi → Meguro-bound','麻布十番から南へ進む','Turn south at Azabu-juban'],
['青山 → 谷町 → 汐留','Aoyama → Tanimachi → Shiodome','渋谷線からC1に合流する','Join C1 from Route 3'],
['芝浦 → 台場方面','Shibaura → Daiba-bound','羽田線からレインボーブリッジへ','Head for Rainbow Bridge from Route 1'],
['東京IC → 博多駅','Tokyo IC → Hakata Station','特別コース　東名・名神・中国道経由','Special run via Tomei, Meishin and Chugoku']]
// Representative station locations from MLIT N02-23, converted to the
// PLATEAU route's local grid (one map unit = approximately three metres).
export const stops=[
[117,213,'六本木一丁目','Roppongi-itchome'],[296,306,'神谷町','Kamiyacho'],
[31,539,'麻布十番','Azabu-juban'],[452,643,'芝公園','Shibakoen'],
[679,580,'浜松町','Hamamatsucho'],[770,292,'汐留','Shiodome'],
[385,946,'田町','Tamachi'],[-25,1045,'白金高輪','Shirokane-takanawa'],
[-285,1249,'白金台','Shirokanedai'],[-122,299,'六本木','Roppongi'],
[-697,213,'表参道','Omotesando'],[741,813,'日の出','Hinode'],
[702,1080,'芝浦ふ頭','Shibaura-futo'],[-597,1414,'目黒','Meguro'],
[-398,717,'広尾','Hiro-o'],[280,596,'赤羽橋','Akabanebashi']]
// Distances are gameplay cues. N06-23 joint points cover entire interchanges,
// so individual ramp cues are spaced around their shared reference point.
let base=[
[535,'谷町JCT','Tanimachi JCT','C1',0,'六本木一丁目駅の北で3号線と接続。C1で飯倉へ','Route 3 joins north of the station. Stay on C1 for Iikura.'],
[1040,'飯倉 入口','Iikura Entry','C1',1,'神谷町駅の西。内回りは入口、外回りは出口','West of Kamiyacho. Entry on the inner loop, exit on the outer loop.'],
[1830,'一ノ橋JCT','Ichinohashi JCT','C1',2,'麻布十番駅の東。C1は芝公園へ、2号線は南へ','East of Azabu-juban. C1 turns east, Route 2 heads south.'],
[2740,'芝公園 出口','Shibakoen Exit','C1',3,'赤羽橋を過ぎると芝公園。両方向に出入口あり','After Akabanebashi, Shibakoen has ramps in both directions.'],
[3060,'芝公園 入口','Shibakoen Entry','C1',3,'都営三田線の芝公園駅付近で合流','Traffic joins near Shibakoen on the Mita Line.'],
[3970,'浜崎橋JCT','Hamazakibashi JCT','C1',4,'浜松町駅の南東。汐留へはC1を北上、南は羽田方面','Southeast of Hamamatsucho. C1 turns north, Route 1 south.'],
[5240,'汐留 出口','Shiodome Exit','C1',5,'汐留駅の東。内回りは出口、外回りは入口','East of Shiodome. Exit on the inner loop, entry on the outer loop.']]
let south=[...base.slice(0,5),[3970,'浜崎橋JCT','Hamazakibashi JCT','1',4,'浜松町駅の南東で1号羽田線へ。南へ進む','Take Route 1 south, southeast of Hamamatsucho.']]
export function events(i){
 if(i===0)return base
 if(i===1)return [...south,[4620,'芝浦JCT','Shibaura JCT','1',11,'日の出駅を過ぎたら台場線と分岐。1号線を南下','After Hinode, stay on Route 1 as Route 11 branches off.'],[5310,'芝浦 出入口','Shibaura Ramps','1',6,'田町駅の南東。芝浦は上下線とも出入口あり','Southeast of Tamachi. Ramps serve both directions.']]
 if(i===2)return [...base.slice(0,2),[1830,'一ノ橋JCT','Ichinohashi JCT','2',2,'麻布十番駅付近から2号線で南へ','Take Route 2 south near Azabu-juban.'],[2850,'古川橋付近','Furukawabashi','2',7,'白金高輪駅の北を西へ','Westbound, north of Shirokane-takanawa.'],[3760,'天現寺 出口','Tengenji Exit','2',14,'広尾駅の南東。下りは出口、上りは入口','Southeast of Hiro-o. Exit outbound, enter inbound.'],[5410,'目黒 出口','Meguro Exit','2',13,'目黒駅の北東。下りは出口、上りは入口','Northeast of Meguro. Exit outbound, enter inbound.']]
 if(i===3)return [[720,'高樹町 入口','Takagicho Entry','3',10,'表参道駅の南東。上りは入口、下りは出口','Southeast of Omotesando. Enter inbound, exit outbound.'],[1750,'六本木付近','Roppongi','3',9,'六本木駅付近から六本木通りに沿って北東へ','Head northeast along Roppongi-dori near the station.'],[2500,'谷町JCT','Tanimachi JCT','C1',0,'六本木一丁目駅の北でC1内回りに合流','Join C1 north of Roppongi-itchome toward Iikura.'],...base.slice(1).map(e=>[e[0]+1925,...e.slice(1)])]
 if(i===4)return [...south,[4620,'芝浦JCT','Shibaura JCT','11',11,'日の出駅の南で1号線から11号台場線へ','South of Hinode, take Route 11 toward Daiba.'],[5700,'レインボーブリッジ','Rainbow Bridge','11',12,'芝浦ふ頭駅の先で東に曲がり、お台場方面へ','Turn east past Shibaura-futo toward Odaiba.']]
 return [
 [34050,'海老名JCT','Ebina JCT','E1'],[68300,'都夫良野トンネル','Toburano Tunnel','E1'],[83850,'御殿場','Gotemba','E1'],[88950,'御殿場JCT','Gotemba JCT','E1'],[136000,'由比海岸','Yui Coast','E1'],[146625,'清水JCT','Shimizu JCT','E1'],[168000,'日本坂トンネル','Nihonzaka Tunnel','E1'],[251000,'浜名湖','Lake Hamana','E1'],[256050,'三ヶ日JCT','Mikkabi JCT','E1'],[304275,'豊田JCT','Toyota JCT','E1'],[340050,'小牧JCT','Komaki JCT','E1'],[cuts[1],'小牧IC','Komaki IC','E1'],[359700,'一宮JCT','Ichinomiya JCT','E1'],[389775,'関ヶ原','Sekigahara','E1'],[405525,'米原JCT','Maibara JCT','E1'],[467025,'草津JCT','Kusatsu JCT','E1'],[480600,'京都東','Kyoto East','E1'],[498375,'大山崎JCT','Oyamazaki JCT','E1'],[506625,'高槻JCT','Takatsuki JCT','E1'],[cuts[2],'吹田JCT','Suita JCT','E2A'],[534825,'宝塚','Takarazuka','E2A'],[549825,'神戸JCT','Kobe JCT','E2A'],[558525,'吉川JCT','Yokawa JCT','E2A'],[635550,'佐用JCT','Sayo JCT','E2A'],[669000,'津山','Tsuyama','E2A'],[693225,'落合JCT','Ochiai JCT','E2A'],[709275,'北房JCT','Hokubo JCT','E2A'],[805875,'三次東JCT','Miyoshi-higashi JCT','E2A'],[810900,'三次','Miyoshi','E2A'],[847950,'千代田JCT','Chiyoda JCT','E2A'],[860025,'広島北JCT','Hiroshima-kita JCT','E2A'],[991650,'山口JCT','Yamaguchi JCT','E2A'],[cuts[3],'下関IC','Shimonoseki IC','E2A'],[1059500,'関門橋','Kanmon Bridge','E2A'],[cuts[4],'門司IC','Moji IC','E3'],[1082100,'北九州JCT','Kitakyushu JCT','E3'],[cuts[5],'太宰府IC','Dazaifu IC','2'],[1150425,'月隈JCT','Tsukiguma JCT','2'],[1153425,'半道橋方面','Hanmichibashi','2']]
}
