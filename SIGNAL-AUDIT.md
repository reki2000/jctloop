# 交差点の道路名照合

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)・[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。Geofabrik 関東の同一ファイルで osm-crossings.py の後に python3 osm-signal-audit.py kanto-latest.osm.pbf を実行。

信号・交差点ノードを含む車道の名称、別名、路線番号を比較。名称が一致しなくても、交差道路側だけに信号がある場合や通称道路の区間外を走る場合があります。候補を自動削除しません。

無名候補は収録線の25 mごとの点から22 m以内、登録済みの名称から進行距離で100 m超離れた無名信号のノード数。交差点数とは異なり、横断歩道の信号も含みます。名前は推定しません。

|通り|採用候補|道路名一致|要確認|無名候補|
|---|---:|---:|---:|---:|
|青山通り|10|10|0|2|
|白山通り|10|10|0|13|
|環七通り|29|22|7|16|
|環八通り|36|24|12|24|
|春日通り|7|6|1|2|
|川越街道|13|13|0|30|
|第一京浜|5|4|1|21|
|第二京浜|14|10|4|11|
|駒沢通り|2|2|0|2|
|甲州街道|10|7|3|6|
|目黒通り|9|2|7|10|
|明治通り|9|7|2|7|
|目白通り|8|3|5|8|
|中山道|7|7|0|13|
|六本木通り|11|8|3|13|
|芝・芝浦ふ頭連絡路|3|0|3|10|
|新宿通り|6|5|1|7|
|昭和通り|17|15|2|25|
|外堀通り|9|6|3|4|
|玉川通り|6|6|0|11|
|内堀通り|2|2|0|1|
|山手通り|19|14|5|10|
|靖国通り|11|5|6|4|

## 現地位置を確認する候補

|通り|順方向 m|OSM|接続道路の名称・番号|
|---|---:|---|---|
|環七通り|8|[大和町](https://www.openstreetmap.org/node/1755074387)|17、中山道|
|環七通り|5625|[豊中公園入口](https://www.openstreetmap.org/node/260561170)|豊中通り|
|環七通り|6819|[丸山陸橋](https://www.openstreetmap.org/node/1064956465)|440、新青梅街道|
|環七通り|8285|[大和陸橋](https://www.openstreetmap.org/node/744295418)|25、早稲田通り|
|環七通り|9575|[高円寺陸橋下](https://www.openstreetmap.org/node/1800744173)|4、5、青梅街道|
|環七通り|15010|[若林陸橋](https://www.openstreetmap.org/node/318663040)|423、淡島通り|
|環七通り|21448|[南千束](https://www.openstreetmap.org/node/1858137843)|2、中原街道|
|環八通り|147|[谷原一丁目](https://www.openstreetmap.org/node/549774212)|8、目白通り|
|環八通り|1518|[南田中五丁目](https://www.openstreetmap.org/node/309297027)|443、笹目通り|
|環八通り|2982|[井荻駅前](https://www.openstreetmap.org/node/602893352)|名称・番号なし|
|環八通り|4819|[四面道](https://www.openstreetmap.org/node/12319916321)|名称・番号なし|
|環八通り|5377|[東電荻窪支社前](https://www.openstreetmap.org/node/990224854)|すずらん通り|
|環八通り|6825|[環八五日市交差点](https://www.openstreetmap.org/node/286897403)|7、五日市街道|
|環八通り|6975|[環八井の頭交差点](https://www.openstreetmap.org/node/849977558)|413、井ノ頭通り|
|環八通り|8857|[上高井戸一丁目](https://www.openstreetmap.org/node/3837120023)|20、甲州街道|
|環八通り|12805|[三本杉陸橋](https://www.openstreetmap.org/node/278271733)|3、世田谷通り|
|環八通り|17288|[等々力不動前](https://www.openstreetmap.org/node/270494828)|312、東京都道312号白金台町等々力線、目黒通り|
|環八通り|23600|[千鳥一丁目](https://www.openstreetmap.org/node/1145335023)|1、421、池上通り、第二京浜|
|環八通り|24175|[池上駅](https://www.openstreetmap.org/node/260103917)|421、池上通り|
|春日通り|3625|[湯島中坂下](https://www.openstreetmap.org/node/951077687)|452、中坂、昌平橋通り|
|第一京浜|1050|[世界貿易センタービル前](https://www.openstreetmap.org/node/1482491178)|名称・番号なし|
|第二京浜|200|[四の橋](https://www.openstreetmap.org/node/1104628773)|416、明治通り、薬園坂|
|第二京浜|2018|[上大崎](https://www.openstreetmap.org/node/13293668814)|418、北品川四谷線|
|第二京浜|6594|[松原橋](https://www.openstreetmap.org/node/7603145314)|318、環七通り|
|第二京浜|6800|[馬込特別出張所](https://www.openstreetmap.org/node/1372115351)|名称・番号なし|
|甲州街道|4275|[大原](https://www.openstreetmap.org/node/279077026)|318、環七通り|
|甲州街道|5000|[松原](https://www.openstreetmap.org/node/8303122012)|20|
|甲州街道|9675|[松葉通り入口](https://www.openstreetmap.org/node/473027387)|旧甲州街道、松葉通り|
|目黒通り|1175|[恵比寿三丁目](https://www.openstreetmap.org/node/1064064323)|305、418、北里通り、外苑西通り|
|目黒通り|6350|[柿の木坂](https://www.openstreetmap.org/node/278277925)|416、柿の木坂通り、駒沢通り|
|目黒通り|6950|[東京医療センター前](https://www.openstreetmap.org/node/196979139)|416、426、自由通り、駒沢通り|
|目黒通り|9200|[中町四丁目](https://www.openstreetmap.org/node/283012383)|416、用賀中町通り、駒沢通り|
|目黒通り|9569|[中町幼稚園前](https://www.openstreetmap.org/node/601480845)|416、駒沢通り|
|目黒通り|9675|[上野毛四丁目](https://www.openstreetmap.org/node/537933410)|416、駒沢通り|
|目黒通り|9875|[多摩美大前](https://www.openstreetmap.org/node/281386970)|416、466、環八通り、駒沢通り|
|明治通り|2017|[新宿四丁目南](https://www.openstreetmap.org/node/472383017)|名称・番号なし|
|明治通り|3909|[神宮前一丁目](https://www.openstreetmap.org/node/1531160696)|名称・番号なし|
|目白通り|4500|[豊島園通り入口](https://www.openstreetmap.org/node/299231950)|439、千川通り、豊島園通り|
|目白通り|4675|[文化センター入口](https://www.openstreetmap.org/node/260562403)|439、千川通り|
|目白通り|4850|[練馬駅前](https://www.openstreetmap.org/node/299226139)|439、千川通り|
|目白通り|4950|[練馬消防署前](https://www.openstreetmap.org/node/299226147)|439、442、千川通り、庚申通り、弁天通り商店街|
|目白通り|5232|[豊玉上二丁目](https://www.openstreetmap.org/node/260562413)|439、千川通り|
|六本木通り|349|[国会正門前](https://www.openstreetmap.org/node/6282086596)|176、247、国会通り、東京都道一七六号線|
|六本木通り|3675|[高樹町](https://www.openstreetmap.org/node/5931757063)|(高樹町)、412、霞ヶ関渋谷線(霞町陸橋)|
|六本木通り|4000|[南青山七丁目](https://www.openstreetmap.org/node/5931757073)|412|
|芝・芝浦ふ頭連絡路|325|[芝四丁目](https://www.openstreetmap.org/node/31295413)|130、15、国道130号、旧東海道、旧海岸通り、第一京浜|
|芝・芝浦ふ頭連絡路|528|[芝浦一丁目](https://www.openstreetmap.org/node/31295378)|130、国道130号、旧海岸通り|
|芝・芝浦ふ頭連絡路|775|[南浜橋](https://www.openstreetmap.org/node/31253690)|130、316、国道130号、旧海岸通り、海岸通り|
|新宿通り|2600|[四谷見附北](https://www.openstreetmap.org/node/1482464204)|405、三栄通り、外堀通り|
|昭和通り|1314|[新京橋](https://www.openstreetmap.org/node/10944330519)|銀座桜通り|
|昭和通り|5775|[上野駅](https://www.openstreetmap.org/node/9420286533)|463、浅草通り|
|外堀通り|1525|[赤坂五丁目交番前](https://www.openstreetmap.org/node/499189994)|413、赤坂通り|
|外堀通り|3225|[麹町六丁目](https://www.openstreetmap.org/node/12466784287)|名称・番号なし|
|外堀通り|5530|[飯田橋](https://www.openstreetmap.org/node/3790158141)|25、大久保通り|
|山手通り|7683|[東京工芸大学前](https://www.openstreetmap.org/node/318832158)|本郷通り|
|山手通り|10125|[代々木神園町](https://www.openstreetmap.org/node/1520546994)|859、代々木淀橋線|
|山手通り|12093|[神泉駅入口](https://www.openstreetmap.org/node/258037424)|317、旧山手通り、特別区道第389号路線、裏渋谷通り|
|山手通り|12325|[神泉町](https://www.openstreetmap.org/node/366856257)|246、317、旧山手通り、旧山手通り(神泉町)、玉川通り、玉川通り(神泉町)|
|山手通り|13022|[都立一商前](https://www.openstreetmap.org/node/244091677)|名称・番号なし|
|靖国通り|4897|[千代田区役所](https://www.openstreetmap.org/node/1083575927)|401、内堀通り、竹平通り|
|靖国通り|5525|[税務署前](https://www.openstreetmap.org/node/631509614)|神田警察通り|
|靖国通り|5774|[神田警察署前](https://www.openstreetmap.org/node/1072641932)|神田警察通り|
|靖国通り|6000|[美土代町](https://www.openstreetmap.org/node/1033242729)|403、本郷通り、神田警察通り|
|靖国通り|6225|[司町](https://www.openstreetmap.org/node/271662660)|405、外堀通り、神田警察通り|
|靖国通り|6589|[神田駅前](https://www.openstreetmap.org/node/13094126856)|17、中央通り、神田ふれあい通り|

## 無名信号の確認先

- 青山通り　[12148853782](https://www.openstreetmap.org/node/12148853782)、[12148853784](https://www.openstreetmap.org/node/12148853784)
- 白山通り　[261021739](https://www.openstreetmap.org/node/261021739)、[563665444](https://www.openstreetmap.org/node/563665444)、[1070481848](https://www.openstreetmap.org/node/1070481848)、[1436878295](https://www.openstreetmap.org/node/1436878295)、[1436878320](https://www.openstreetmap.org/node/1436878320)、[1854214113](https://www.openstreetmap.org/node/1854214113)、[7365561206](https://www.openstreetmap.org/node/7365561206)、[7365694608](https://www.openstreetmap.org/node/7365694608)、[7365694611](https://www.openstreetmap.org/node/7365694611)、[12601140176](https://www.openstreetmap.org/node/12601140176)、[12601140178](https://www.openstreetmap.org/node/12601140178)、[13437834922](https://www.openstreetmap.org/node/13437834922)、[13437834923](https://www.openstreetmap.org/node/13437834923)
- 環七通り　[279077052](https://www.openstreetmap.org/node/279077052)、[307676170](https://www.openstreetmap.org/node/307676170)、[307676187](https://www.openstreetmap.org/node/307676187)、[307676203](https://www.openstreetmap.org/node/307676203)、[810710002](https://www.openstreetmap.org/node/810710002)、[1195341275](https://www.openstreetmap.org/node/1195341275)、[1218984306](https://www.openstreetmap.org/node/1218984306)、[1405917947](https://www.openstreetmap.org/node/1405917947)、[1405917979](https://www.openstreetmap.org/node/1405917979)、[1744144999](https://www.openstreetmap.org/node/1744144999)、[1744145000](https://www.openstreetmap.org/node/1744145000)、[9353122123](https://www.openstreetmap.org/node/9353122123)、[9353122124](https://www.openstreetmap.org/node/9353122124)、[10588956641](https://www.openstreetmap.org/node/10588956641)、[10663388363](https://www.openstreetmap.org/node/10663388363)、[12064597804](https://www.openstreetmap.org/node/12064597804)
- 環八通り　[269668900](https://www.openstreetmap.org/node/269668900)、[286841743](https://www.openstreetmap.org/node/286841743)、[309295438](https://www.openstreetmap.org/node/309295438)、[309295450](https://www.openstreetmap.org/node/309295450)、[309683506](https://www.openstreetmap.org/node/309683506)、[313856285](https://www.openstreetmap.org/node/313856285)、[313856298](https://www.openstreetmap.org/node/313856298)、[313856306](https://www.openstreetmap.org/node/313856306)、[393128417](https://www.openstreetmap.org/node/393128417)、[409646703](https://www.openstreetmap.org/node/409646703)、[409646707](https://www.openstreetmap.org/node/409646707)、[632466817](https://www.openstreetmap.org/node/632466817)、[632466835](https://www.openstreetmap.org/node/632466835)、[632466836](https://www.openstreetmap.org/node/632466836)、[664915928](https://www.openstreetmap.org/node/664915928)、[994764933](https://www.openstreetmap.org/node/994764933)、[3902588670](https://www.openstreetmap.org/node/3902588670)、[8932811484](https://www.openstreetmap.org/node/8932811484)、[10648240301](https://www.openstreetmap.org/node/10648240301)、[10648240302](https://www.openstreetmap.org/node/10648240302)、[10648240303](https://www.openstreetmap.org/node/10648240303)、[10648240304](https://www.openstreetmap.org/node/10648240304)、[13984920995](https://www.openstreetmap.org/node/13984920995)、[14023693644](https://www.openstreetmap.org/node/14023693644)
- 春日通り　[410487246](https://www.openstreetmap.org/node/410487246)、[9982863940](https://www.openstreetmap.org/node/9982863940)
- 川越街道　[426886056](https://www.openstreetmap.org/node/426886056)、[426886140](https://www.openstreetmap.org/node/426886140)、[426886308](https://www.openstreetmap.org/node/426886308)、[426886309](https://www.openstreetmap.org/node/426886309)、[587685462](https://www.openstreetmap.org/node/587685462)、[587686043](https://www.openstreetmap.org/node/587686043)、[604481590](https://www.openstreetmap.org/node/604481590)、[616665686](https://www.openstreetmap.org/node/616665686)、[638244177](https://www.openstreetmap.org/node/638244177)、[698696061](https://www.openstreetmap.org/node/698696061)、[1664966642](https://www.openstreetmap.org/node/1664966642)、[1927811993](https://www.openstreetmap.org/node/1927811993)、[1927812003](https://www.openstreetmap.org/node/1927812003)、[1927812022](https://www.openstreetmap.org/node/1927812022)、[1946838931](https://www.openstreetmap.org/node/1946838931)、[1946839554](https://www.openstreetmap.org/node/1946839554)、[1947247266](https://www.openstreetmap.org/node/1947247266)、[1947247305](https://www.openstreetmap.org/node/1947247305)、[1947247309](https://www.openstreetmap.org/node/1947247309)、[1947247325](https://www.openstreetmap.org/node/1947247325)、[1966731533](https://www.openstreetmap.org/node/1966731533)、[1966731546](https://www.openstreetmap.org/node/1966731546)、[2088357291](https://www.openstreetmap.org/node/2088357291)、[2088357292](https://www.openstreetmap.org/node/2088357292)、[2091430008](https://www.openstreetmap.org/node/2091430008)、[2550597442](https://www.openstreetmap.org/node/2550597442)、[2809024919](https://www.openstreetmap.org/node/2809024919)、[8744494087](https://www.openstreetmap.org/node/8744494087)、[13746965058](https://www.openstreetmap.org/node/13746965058)、[13746965061](https://www.openstreetmap.org/node/13746965061)
- 第一京浜　[281679473](https://www.openstreetmap.org/node/281679473)、[387769198](https://www.openstreetmap.org/node/387769198)、[574325756](https://www.openstreetmap.org/node/574325756)、[574325784](https://www.openstreetmap.org/node/574325784)、[574325785](https://www.openstreetmap.org/node/574325785)、[574325786](https://www.openstreetmap.org/node/574325786)、[574325788](https://www.openstreetmap.org/node/574325788)、[574325789](https://www.openstreetmap.org/node/574325789)、[1145335908](https://www.openstreetmap.org/node/1145335908)、[1145336161](https://www.openstreetmap.org/node/1145336161)、[1287847915](https://www.openstreetmap.org/node/1287847915)、[1293571916](https://www.openstreetmap.org/node/1293571916)、[1294781638](https://www.openstreetmap.org/node/1294781638)、[1642975298](https://www.openstreetmap.org/node/1642975298)、[9991574404](https://www.openstreetmap.org/node/9991574404)、[9991674498](https://www.openstreetmap.org/node/9991674498)、[9991674501](https://www.openstreetmap.org/node/9991674501)、[10294958752](https://www.openstreetmap.org/node/10294958752)、[12114187287](https://www.openstreetmap.org/node/12114187287)、[12114187288](https://www.openstreetmap.org/node/12114187288)、[12114187290](https://www.openstreetmap.org/node/12114187290)
- 第二京浜　[269670237](https://www.openstreetmap.org/node/269670237)、[288380338](https://www.openstreetmap.org/node/288380338)、[1287725542](https://www.openstreetmap.org/node/1287725542)、[1287725585](https://www.openstreetmap.org/node/1287725585)、[1287847875](https://www.openstreetmap.org/node/1287847875)、[1958418798](https://www.openstreetmap.org/node/1958418798)、[2390251538](https://www.openstreetmap.org/node/2390251538)、[2392456645](https://www.openstreetmap.org/node/2392456645)、[2392456712](https://www.openstreetmap.org/node/2392456712)、[4090276932](https://www.openstreetmap.org/node/4090276932)、[6048927576](https://www.openstreetmap.org/node/6048927576)
- 駒沢通り　[621918634](https://www.openstreetmap.org/node/621918634)、[621918646](https://www.openstreetmap.org/node/621918646)
- 甲州街道　[573345744](https://www.openstreetmap.org/node/573345744)、[6501381486](https://www.openstreetmap.org/node/6501381486)、[8302977000](https://www.openstreetmap.org/node/8302977000)、[8302977003](https://www.openstreetmap.org/node/8302977003)、[10605608268](https://www.openstreetmap.org/node/10605608268)、[14532783418](https://www.openstreetmap.org/node/14532783418)
- 目黒通り　[614221477](https://www.openstreetmap.org/node/614221477)、[696436734](https://www.openstreetmap.org/node/696436734)、[1064064146](https://www.openstreetmap.org/node/1064064146)、[1312648722](https://www.openstreetmap.org/node/1312648722)、[1685413753](https://www.openstreetmap.org/node/1685413753)、[2706852260](https://www.openstreetmap.org/node/2706852260)、[2706852261](https://www.openstreetmap.org/node/2706852261)、[8639445624](https://www.openstreetmap.org/node/8639445624)、[9524522299](https://www.openstreetmap.org/node/9524522299)、[9524522315](https://www.openstreetmap.org/node/9524522315)
- 明治通り　[1188553824](https://www.openstreetmap.org/node/1188553824)、[1562273123](https://www.openstreetmap.org/node/1562273123)、[8639445624](https://www.openstreetmap.org/node/8639445624)、[12487666881](https://www.openstreetmap.org/node/12487666881)、[12487666882](https://www.openstreetmap.org/node/12487666882)、[12487666883](https://www.openstreetmap.org/node/12487666883)、[12487666884](https://www.openstreetmap.org/node/12487666884)
- 目白通り　[260562641](https://www.openstreetmap.org/node/260562641)、[300377475](https://www.openstreetmap.org/node/300377475)、[305587837](https://www.openstreetmap.org/node/305587837)、[1105702895](https://www.openstreetmap.org/node/1105702895)、[1105702928](https://www.openstreetmap.org/node/1105702928)、[1311927855](https://www.openstreetmap.org/node/1311927855)、[1311980532](https://www.openstreetmap.org/node/1311980532)、[5601078056](https://www.openstreetmap.org/node/5601078056)
- 中山道　[1310341651](https://www.openstreetmap.org/node/1310341651)、[1310583486](https://www.openstreetmap.org/node/1310583486)、[1884564432](https://www.openstreetmap.org/node/1884564432)、[1884564435](https://www.openstreetmap.org/node/1884564435)、[1884564437](https://www.openstreetmap.org/node/1884564437)、[1884564441](https://www.openstreetmap.org/node/1884564441)、[1884564442](https://www.openstreetmap.org/node/1884564442)、[1884564443](https://www.openstreetmap.org/node/1884564443)、[1884564448](https://www.openstreetmap.org/node/1884564448)、[1884564452](https://www.openstreetmap.org/node/1884564452)、[2105868835](https://www.openstreetmap.org/node/2105868835)、[10221157854](https://www.openstreetmap.org/node/10221157854)、[10221157859](https://www.openstreetmap.org/node/10221157859)
- 六本木通り　[256206911](https://www.openstreetmap.org/node/256206911)、[1126262335](https://www.openstreetmap.org/node/1126262335)、[1372075693](https://www.openstreetmap.org/node/1372075693)、[1609826526](https://www.openstreetmap.org/node/1609826526)、[6796536986](https://www.openstreetmap.org/node/6796536986)、[8579310773](https://www.openstreetmap.org/node/8579310773)、[8661686441](https://www.openstreetmap.org/node/8661686441)、[8661686442](https://www.openstreetmap.org/node/8661686442)、[9589365567](https://www.openstreetmap.org/node/9589365567)、[11690747988](https://www.openstreetmap.org/node/11690747988)、[13108217770](https://www.openstreetmap.org/node/13108217770)、[13108217771](https://www.openstreetmap.org/node/13108217771)、[14325400650](https://www.openstreetmap.org/node/14325400650)
- 芝・芝浦ふ頭連絡路　[31252812](https://www.openstreetmap.org/node/31252812)、[1832774294](https://www.openstreetmap.org/node/1832774294)、[1872890500](https://www.openstreetmap.org/node/1872890500)、[9991674498](https://www.openstreetmap.org/node/9991674498)、[9991674499](https://www.openstreetmap.org/node/9991674499)、[9991674500](https://www.openstreetmap.org/node/9991674500)、[9991674501](https://www.openstreetmap.org/node/9991674501)、[14166650871](https://www.openstreetmap.org/node/14166650871)、[14166650875](https://www.openstreetmap.org/node/14166650875)、[14166650876](https://www.openstreetmap.org/node/14166650876)
- 新宿通り　[346605248](https://www.openstreetmap.org/node/346605248)、[473169520](https://www.openstreetmap.org/node/473169520)、[627244188](https://www.openstreetmap.org/node/627244188)、[8594202129](https://www.openstreetmap.org/node/8594202129)、[9764704043](https://www.openstreetmap.org/node/9764704043)、[10250918547](https://www.openstreetmap.org/node/10250918547)、[12404949857](https://www.openstreetmap.org/node/12404949857)
- 昭和通り　[384444599](https://www.openstreetmap.org/node/384444599)、[600889996](https://www.openstreetmap.org/node/600889996)、[603506147](https://www.openstreetmap.org/node/603506147)、[603506317](https://www.openstreetmap.org/node/603506317)、[614602587](https://www.openstreetmap.org/node/614602587)、[1065600870](https://www.openstreetmap.org/node/1065600870)、[1065600871](https://www.openstreetmap.org/node/1065600871)、[1130812648](https://www.openstreetmap.org/node/1130812648)、[2128389347](https://www.openstreetmap.org/node/2128389347)、[2128389352](https://www.openstreetmap.org/node/2128389352)、[2172319428](https://www.openstreetmap.org/node/2172319428)、[9593466353](https://www.openstreetmap.org/node/9593466353)、[10591048498](https://www.openstreetmap.org/node/10591048498)、[10591048500](https://www.openstreetmap.org/node/10591048500)、[11971895870](https://www.openstreetmap.org/node/11971895870)、[13061635965](https://www.openstreetmap.org/node/13061635965)、[13256250764](https://www.openstreetmap.org/node/13256250764)、[13273892233](https://www.openstreetmap.org/node/13273892233)、[13273892236](https://www.openstreetmap.org/node/13273892236)、[13417169395](https://www.openstreetmap.org/node/13417169395)、[13417169396](https://www.openstreetmap.org/node/13417169396)、[13417169397](https://www.openstreetmap.org/node/13417169397)、[13417200802](https://www.openstreetmap.org/node/13417200802)、[13417200803](https://www.openstreetmap.org/node/13417200803)、[13417200807](https://www.openstreetmap.org/node/13417200807)
- 外堀通り　[1312608983](https://www.openstreetmap.org/node/1312608983)、[2282509768](https://www.openstreetmap.org/node/2282509768)、[2398039255](https://www.openstreetmap.org/node/2398039255)、[11861393782](https://www.openstreetmap.org/node/11861393782)
- 玉川通り　[621951669](https://www.openstreetmap.org/node/621951669)、[631576869](https://www.openstreetmap.org/node/631576869)、[650998487](https://www.openstreetmap.org/node/650998487)、[927641090](https://www.openstreetmap.org/node/927641090)、[2863969785](https://www.openstreetmap.org/node/2863969785)、[10204485207](https://www.openstreetmap.org/node/10204485207)、[10204485208](https://www.openstreetmap.org/node/10204485208)、[10219242885](https://www.openstreetmap.org/node/10219242885)、[10802399451](https://www.openstreetmap.org/node/10802399451)、[13472590968](https://www.openstreetmap.org/node/13472590968)、[13472590982](https://www.openstreetmap.org/node/13472590982)
- 内堀通り　[7498941577](https://www.openstreetmap.org/node/7498941577)
- 山手通り　[258037420](https://www.openstreetmap.org/node/258037420)、[356646903](https://www.openstreetmap.org/node/356646903)、[631495156](https://www.openstreetmap.org/node/631495156)、[638243926](https://www.openstreetmap.org/node/638243926)、[732207942](https://www.openstreetmap.org/node/732207942)、[1304682619](https://www.openstreetmap.org/node/1304682619)、[1927812092](https://www.openstreetmap.org/node/1927812092)、[9799134652](https://www.openstreetmap.org/node/9799134652)、[9799134654](https://www.openstreetmap.org/node/9799134654)、[12860250884](https://www.openstreetmap.org/node/12860250884)
- 靖国通り　[1072642164](https://www.openstreetmap.org/node/1072642164)、[1082040342](https://www.openstreetmap.org/node/1082040342)、[1093866621](https://www.openstreetmap.org/node/1093866621)、[10605462454](https://www.openstreetmap.org/node/10605462454)
