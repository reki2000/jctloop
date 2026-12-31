# 交差点の道路名照合

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)・[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。Geofabrik 関東の同一ファイルで osm-crossings.py の後に python3 osm-signal-audit.py kanto-latest.osm.pbf を実行。

信号・交差点ノードを含む車道の名称、別名、路線番号を比較。名称が一致しなくても、交差道路側だけに信号がある場合や通称道路の区間外を走る場合があります。候補を自動削除しません。

無名候補は収録線の25 mごとの点から22 m以内、登録済みの名称から進行距離で100 m超離れた無名信号のノード数。車道で直接隣接する異なるノードが3つ以上の信号を分岐候補とし、残りを横断タグありとその他に分けます。立体交差・分離車道・停止線側の信号は別途確認が必要です。名前は推定しません。

|通り|採用候補|道路名一致|要確認|無名分岐候補|横断タグあり（2枝以下）|その他（2枝以下）|
|---|---:|---:|---:|---:|---:|---:|
|青山通り|10|10|0|0|0|2|
|白山通り|10|10|0|6|0|7|
|環七通り|23|22|1|8|0|12|
|環八通り|29|25|4|13|0|13|
|春日通り|7|6|1|1|0|1|
|川越街道|13|13|0|25|1|4|
|第一京浜|5|4|1|11|1|9|
|第二京浜|13|10|3|8|0|5|
|駒沢通り|2|2|0|2|0|0|
|甲州街道|8|7|1|3|0|4|
|目黒通り|9|2|7|6|0|4|
|明治通り|9|8|1|1|0|6|
|目白通り|8|3|5|8|0|0|
|中山道|7|7|0|13|0|0|
|六本木通り|11|10|1|2|0|11|
|芝・芝浦ふ頭連絡路|3|0|3|2|0|8|
|新宿通り|6|5|1|3|0|4|
|昭和通り|17|17|0|9|0|16|
|外堀通り|9|7|2|2|0|2|
|玉川通り|6|6|0|1|0|10|
|内堀通り|2|2|0|1|0|0|
|山手通り|19|14|5|7|0|3|
|靖国通り|11|5|6|3|0|1|
|レインボーブリッジ下層・臨港道路|0|0|0|0|0|2|

## 現地位置を確認する候補

|通り|順方向 m|OSM|接続道路の名称・番号|車道の枝数|
|---|---:|---|---|---:|
|環七通り|5625|[豊中公園入口](https://www.openstreetmap.org/node/260561170)|豊中通り|4|
|環八通り|147|[谷原一丁目](https://www.openstreetmap.org/node/549774212)|8、目白通り|4|
|環八通り|1518|[南田中五丁目](https://www.openstreetmap.org/node/309297027)|443、笹目通り|4|
|環八通り|23600|[千鳥一丁目](https://www.openstreetmap.org/node/1145335023)|1、421、池上通り、第二京浜|4|
|環八通り|24175|[池上駅](https://www.openstreetmap.org/node/260103917)|421、池上通り|4|
|春日通り|3625|[湯島中坂下](https://www.openstreetmap.org/node/951077687)|452、中坂、昌平橋通り|4|
|第一京浜|1050|[世界貿易センタービル前](https://www.openstreetmap.org/node/1482491178)|名称・番号なし|2|
|第二京浜|200|[四の橋](https://www.openstreetmap.org/node/1104628773)|416、明治通り、薬園坂|4|
|第二京浜|1990|[上大崎](https://www.openstreetmap.org/node/1064064089)|312、418、北品川四谷線、目黒通り|4|
|第二京浜|6800|[馬込特別出張所](https://www.openstreetmap.org/node/1372115351)|名称・番号なし|4|
|甲州街道|9675|[松葉通り入口](https://www.openstreetmap.org/node/473027387)|旧甲州街道、松葉通り|3|
|目黒通り|1175|[恵比寿三丁目](https://www.openstreetmap.org/node/1064064323)|305、418、北里通り、外苑西通り|4|
|目黒通り|6350|[柿の木坂](https://www.openstreetmap.org/node/278277925)|416、柿の木坂通り、駒沢通り|4|
|目黒通り|6950|[東京医療センター前](https://www.openstreetmap.org/node/196979139)|416、426、自由通り、駒沢通り|5|
|目黒通り|9200|[中町四丁目](https://www.openstreetmap.org/node/283012383)|416、用賀中町通り、駒沢通り|4|
|目黒通り|9569|[中町幼稚園前](https://www.openstreetmap.org/node/601480845)|416、駒沢通り|4|
|目黒通り|9675|[上野毛四丁目](https://www.openstreetmap.org/node/537933410)|416、駒沢通り|4|
|目黒通り|9875|[多摩美大前](https://www.openstreetmap.org/node/281386970)|416、466、環八通り、駒沢通り|4|
|明治通り|2017|[新宿四丁目南](https://www.openstreetmap.org/node/472383017)|名称・番号なし|2|
|目白通り|4500|[豊島園通り入口](https://www.openstreetmap.org/node/299231950)|439、千川通り、豊島園通り|4|
|目白通り|4675|[文化センター入口](https://www.openstreetmap.org/node/260562403)|439、千川通り|5|
|目白通り|4850|[練馬駅前](https://www.openstreetmap.org/node/299226139)|439、千川通り|3|
|目白通り|4950|[練馬消防署前](https://www.openstreetmap.org/node/299226147)|439、442、千川通り、庚申通り、弁天通り商店街|5|
|目白通り|5232|[豊玉上二丁目](https://www.openstreetmap.org/node/260562413)|439、千川通り|3|
|六本木通り|349|[国会正門前](https://www.openstreetmap.org/node/6282086596)|176、247、国会通り、東京都道一七六号線|3|
|芝・芝浦ふ頭連絡路|325|[芝四丁目](https://www.openstreetmap.org/node/31295413)|130、15、国道130号、旧東海道、旧海岸通り、第一京浜|4|
|芝・芝浦ふ頭連絡路|528|[芝浦一丁目](https://www.openstreetmap.org/node/31295378)|130、国道130号、旧海岸通り|4|
|芝・芝浦ふ頭連絡路|775|[南浜橋](https://www.openstreetmap.org/node/31253690)|130、316、国道130号、旧海岸通り、海岸通り|4|
|新宿通り|2600|[四谷見附北](https://www.openstreetmap.org/node/1482464204)|405、三栄通り、外堀通り|4|
|外堀通り|1525|[赤坂五丁目交番前](https://www.openstreetmap.org/node/499189994)|413、赤坂通り|4|
|外堀通り|3212|[麹町六丁目](https://www.openstreetmap.org/node/346602366)|20、新宿通り、麹町大通り|4|
|山手通り|7683|[東京工芸大学前](https://www.openstreetmap.org/node/318832158)|本郷通り|4|
|山手通り|10125|[代々木神園町](https://www.openstreetmap.org/node/1520546994)|859、代々木淀橋線|2|
|山手通り|12093|[神泉駅入口](https://www.openstreetmap.org/node/258037424)|317、旧山手通り、特別区道第389号路線、裏渋谷通り|4|
|山手通り|12325|[神泉町](https://www.openstreetmap.org/node/366856257)|246、317、旧山手通り、旧山手通り(神泉町)、玉川通り、玉川通り(神泉町)|4|
|山手通り|13022|[都立一商前](https://www.openstreetmap.org/node/244091677)|名称・番号なし|4|
|靖国通り|4897|[千代田区役所](https://www.openstreetmap.org/node/1083575927)|401、内堀通り、竹平通り|4|
|靖国通り|5525|[税務署前](https://www.openstreetmap.org/node/631509614)|神田警察通り|4|
|靖国通り|5774|[神田警察署前](https://www.openstreetmap.org/node/1072641932)|神田警察通り|4|
|靖国通り|6000|[美土代町](https://www.openstreetmap.org/node/1033242729)|403、本郷通り、神田警察通り|4|
|靖国通り|6225|[司町](https://www.openstreetmap.org/node/271662660)|405、外堀通り、神田警察通り|4|
|靖国通り|6589|[神田駅前](https://www.openstreetmap.org/node/13094126856)|17、中央通り、神田ふれあい通り|4|

## 個別照合の記録

上表の要確認は名称の機械的不一致です。以下は調査時点の候補ごとに車道の接続と階層を確認した結果です。距離は変更前の順方向距離です。保留は名称を維持し、路線の線形を別途確認します。地理院の列は[地理院地図ベクトル](https://maps.gsi.go.jp/vector/)の地上道路から抽出した3枝以上の最寄り分岐までの距離（25 m以内）です。変更先があれば変更先で計測。「—」は条件内に該当なし。異なる階層や別の道路の分岐もあり、距離だけでは道路名を確定できません。

|通り|旧 m|調査対象|処理|根拠の車道|地理院 m|所見|
|---|---:|---|---|---|---:|---|
|環七通り|8|[大和町](https://www.openstreetmap.org/node/1755074387)|立体交差・本線から除外|[178083775](https://www.openstreetmap.org/way/178083775)|—|環七本線は中山道の上層|
|環七通り|5625|[豊中公園入口](https://www.openstreetmap.org/node/260561170)|保留|[1365521785](https://www.openstreetmap.org/way/1365521785)|0.6|豊中通り側。環七本線との横ずれを調査|
|環七通り|6819|[丸山陸橋](https://www.openstreetmap.org/node/1064956465)|立体交差・本線から除外|[91655821](https://www.openstreetmap.org/way/91655821)|—|新青梅街道を越える本線|
|環七通り|8285|[大和陸橋](https://www.openstreetmap.org/node/744295418)|立体交差・本線から除外|[75890780](https://www.openstreetmap.org/way/75890780)|—|早稲田通りを越える本線|
|環七通り|9575|[高円寺陸橋下](https://www.openstreetmap.org/node/1800744173)|立体交差・本線から除外|[385929759](https://www.openstreetmap.org/way/385929759)|6.1|青梅街道を越える本線|
|環七通り|15010|[若林陸橋](https://www.openstreetmap.org/node/318663040)|立体交差・本線から除外|[1391344155](https://www.openstreetmap.org/way/1391344155)|—|淡島通りが環七の上層|
|環七通り|21448|[南千束](https://www.openstreetmap.org/node/1858137843)|立体交差・本線から除外|[107049199](https://www.openstreetmap.org/way/107049199)|22.1|中原街道を越える本線|
|環八通り|147|[谷原一丁目](https://www.openstreetmap.org/node/549774212)|保留|[867183653](https://www.openstreetmap.org/way/867183653)|6.1|目白通りに接続。環八の起点区間を調査|
|環八通り|1518|[南田中五丁目](https://www.openstreetmap.org/node/309297027)|保留|[85714339](https://www.openstreetmap.org/way/85714339)|—|笹目通りとの区間境界を調査|
|環八通り|2982|[井荻駅前](https://www.openstreetmap.org/node/602893352)|立体交差・本線から除外|[85711621](https://www.openstreetmap.org/way/85711621)|—|環八本線は地下。収録高架の上下関係を要修正|
|環八通り|6825|[環八五日市交差点](https://www.openstreetmap.org/node/286897403)|立体交差・本線から除外|[26201561](https://www.openstreetmap.org/way/26201561)|5.1|五日市街道を越える本線|
|環八通り|6975|[環八井の頭交差点](https://www.openstreetmap.org/node/849977558)|立体交差・本線から除外|[26201561](https://www.openstreetmap.org/way/26201561)|1.8|井ノ頭通りを越える本線|
|環八通り|8857|[上高井戸一丁目](https://www.openstreetmap.org/node/3837120023)|立体交差・本線から除外|[28571566](https://www.openstreetmap.org/way/28571566)|—|甲州街道を越える本線|
|環八通り|12805|[三本杉陸橋](https://www.openstreetmap.org/node/278271733)|立体交差・本線から除外|[25532735](https://www.openstreetmap.org/way/25532735)|—|世田谷通りを越える本線|
|環八通り|17288|[等々力不動前](https://www.openstreetmap.org/node/270494828)|立体交差・本線から除外|[229959531](https://www.openstreetmap.org/way/229959531)|—|目黒通り下の環八本線|
|環八通り|23600|[千鳥一丁目](https://www.openstreetmap.org/node/1145335023)|保留|[296805554](https://www.openstreetmap.org/way/296805554)|7.6|池上通りと第二京浜の交差。収録終端の経路を調査|
|環八通り|24175|[池上駅](https://www.openstreetmap.org/node/260103917)|保留|[296805554](https://www.openstreetmap.org/way/296805554)|1.2|池上通り上。収録終端の経路を調査|
|春日通り|3625|[湯島中坂下](https://www.openstreetmap.org/node/951077687)|保留|[89234350](https://www.openstreetmap.org/way/89234350)|2.0|中坂と昌平橋通りの交差。春日通りとの横ずれを調査|
|第一京浜|1050|[世界貿易センタービル前](https://www.openstreetmap.org/node/1482491178)|保留|[59254370](https://www.openstreetmap.org/way/59254370)|1.3|無名の道路にある信号。7 m先の接続先も無名で第一京浜との対応は未確定|
|第二京浜|200|[四の橋](https://www.openstreetmap.org/node/1104628773)|保留|[853217518](https://www.openstreetmap.org/way/853217518)|5.2|明治通りと薬園坂の交差。第二京浜の起点区間を調査|
|第二京浜|2018|[上大崎](https://www.openstreetmap.org/node/13293668814)|[変更先](https://www.openstreetmap.org/node/1064064089)|[253812416](https://www.openstreetmap.org/way/253812416)|11.8|北品川四谷線側から目黒通りとの交点へ。第二京浜の起点区間を調査|
|第二京浜|6594|[松原橋](https://www.openstreetmap.org/node/7603145314)|立体交差・本線から除外|[37705781](https://www.openstreetmap.org/way/37705781)|—|第二京浜は環七の上層。側道との離れも要確認|
|第二京浜|6800|[馬込特別出張所](https://www.openstreetmap.org/node/1372115351)|保留|[201538480](https://www.openstreetmap.org/way/201538480)|1.1|無名道路の交差。第二京浜との横ずれを調査|
|甲州街道|4275|[大原](https://www.openstreetmap.org/node/279077026)|立体交差・本線から除外|[28916834](https://www.openstreetmap.org/way/28916834)|13.3|甲州街道本線は掘割。地上は連絡路|
|甲州街道|5000|[松原](https://www.openstreetmap.org/node/8303122012)|立体交差・本線から除外|[28210954](https://www.openstreetmap.org/way/28210954)|18.5|甲州街道本線は井ノ頭通りの上層|
|甲州街道|9675|[松葉通り入口](https://www.openstreetmap.org/node/473027387)|保留|[270493292](https://www.openstreetmap.org/way/270493292)|1.3|旧甲州街道と松葉通りの交差。新旧道の選択を調査|
|目黒通り|1175|[恵比寿三丁目](https://www.openstreetmap.org/node/1064064323)|保留|[91584489](https://www.openstreetmap.org/way/91584489)|5.7|外苑西通りと北里通りの交差。目黒通りとの対応を調査|
|目黒通り|6350|[柿の木坂](https://www.openstreetmap.org/node/278277925)|保留|[309829220](https://www.openstreetmap.org/way/309829220)|1.4|駒沢通り上。目黒通りとして収録した経路を調査|
|目黒通り|6950|[東京医療センター前](https://www.openstreetmap.org/node/196979139)|保留|[1564620072](https://www.openstreetmap.org/way/1564620072)|0.6|駒沢通り上。目黒通りとして収録した経路を調査|
|目黒通り|9200|[中町四丁目](https://www.openstreetmap.org/node/283012383)|保留|[1470032234](https://www.openstreetmap.org/way/1470032234)|3.0|駒沢通り上。目黒通りとして収録した経路を調査|
|目黒通り|9569|[中町幼稚園前](https://www.openstreetmap.org/node/601480845)|保留|[258374011](https://www.openstreetmap.org/way/258374011)|—|駒沢通り上。目黒通りとして収録した経路を調査|
|目黒通り|9675|[上野毛四丁目](https://www.openstreetmap.org/node/537933410)|保留|[258374011](https://www.openstreetmap.org/way/258374011)|0.4|駒沢通り上。目黒通りとして収録した経路を調査|
|目黒通り|9875|[多摩美大前](https://www.openstreetmap.org/node/281386970)|保留|[1107344523](https://www.openstreetmap.org/way/1107344523)|6.2|駒沢通り上。目黒通りとして収録した経路を調査|
|明治通り|2017|[新宿四丁目南](https://www.openstreetmap.org/node/472383017)|保留|[285908110](https://www.openstreetmap.org/way/285908110)|—|18 m先で明治通りに接続。同名の本線信号は収録線から48 m以上離れる|
|明治通り|3909|[神宮前一丁目](https://www.openstreetmap.org/node/1531160696)|[変更先](https://www.openstreetmap.org/node/307397021)|[1061981261](https://www.openstreetmap.org/way/1061981261)|10.8|明治通り上の同名信号へ|
|目白通り|4500|[豊島園通り入口](https://www.openstreetmap.org/node/299231950)|保留|[257770580](https://www.openstreetmap.org/way/257770580)|0.9|千川通り上。練馬駅周辺の目白通りの経路を調査|
|目白通り|4675|[文化センター入口](https://www.openstreetmap.org/node/260562403)|保留|[257770580](https://www.openstreetmap.org/way/257770580)|1.8|千川通り上。練馬駅周辺の目白通りの経路を調査|
|目白通り|4850|[練馬駅前](https://www.openstreetmap.org/node/299226139)|保留|[257770581](https://www.openstreetmap.org/way/257770581)|1.1|千川通り上。練馬駅周辺の目白通りの経路を調査|
|目白通り|4950|[練馬消防署前](https://www.openstreetmap.org/node/299226147)|保留|[268469284](https://www.openstreetmap.org/way/268469284)|3.5|千川通り上。練馬駅周辺の目白通りの経路を調査|
|目白通り|5232|[豊玉上二丁目](https://www.openstreetmap.org/node/260562413)|保留|[268469284](https://www.openstreetmap.org/way/268469284)|—|千川通り上。練馬駅周辺の目白通りの経路を調査|
|六本木通り|349|[国会正門前](https://www.openstreetmap.org/node/6282086596)|保留|[1548843311](https://www.openstreetmap.org/way/1548843311)|17.4|都道176号と国会通りの交差。六本木通りの起点を調査|
|六本木通り|3675|[高樹町](https://www.openstreetmap.org/node/5931757063)|[変更先](https://www.openstreetmap.org/node/981913610)|[935686679](https://www.openstreetmap.org/way/935686679)|14.2|日赤通りと六本木通りの交点へ|
|六本木通り|4000|[南青山七丁目](https://www.openstreetmap.org/node/5931757073)|[変更先](https://www.openstreetmap.org/node/1080348844)|[775539561](https://www.openstreetmap.org/way/775539561)|12.1|側道から六本木通りの交点へ|
|芝・芝浦ふ頭連絡路|325|[芝四丁目](https://www.openstreetmap.org/node/31295413)|連絡路として維持|[1033723439](https://www.openstreetmap.org/way/1033723439)|6.7|芝・芝浦ふ頭連絡路の国道130号区間|
|芝・芝浦ふ頭連絡路|528|[芝浦一丁目](https://www.openstreetmap.org/node/31295378)|連絡路として維持|[4848900](https://www.openstreetmap.org/way/4848900)|10.7|芝・芝浦ふ頭連絡路の国道130号区間|
|芝・芝浦ふ頭連絡路|775|[南浜橋](https://www.openstreetmap.org/node/31253690)|連絡路として維持|[59254368](https://www.openstreetmap.org/way/59254368)|12.5|芝・芝浦ふ頭連絡路の国道130号区間|
|新宿通り|2600|[四谷見附北](https://www.openstreetmap.org/node/1482464204)|保留|[692518691](https://www.openstreetmap.org/way/692518691)|6.0|三栄通りと外堀通りの交差。新宿通りとの横ずれを調査|
|昭和通り|1314|[新京橋](https://www.openstreetmap.org/node/10944330519)|[変更先](https://www.openstreetmap.org/node/1070638350)|[23489017](https://www.openstreetmap.org/way/23489017)|2.5|銀座桜通りから昭和通りとの交点へ|
|昭和通り|5775|[上野駅](https://www.openstreetmap.org/node/9420286533)|[変更先](https://www.openstreetmap.org/node/460049585)|[24024044](https://www.openstreetmap.org/way/24024044)|2.9|浅草通りから昭和通りとの交点へ|
|外堀通り|1525|[赤坂五丁目交番前](https://www.openstreetmap.org/node/499189994)|保留|[548879640](https://www.openstreetmap.org/way/548879640)|2.9|赤坂通り上。外堀通りの乃木坂付近の線形を調査|
|外堀通り|3225|[麹町六丁目](https://www.openstreetmap.org/node/12466784287)|[変更先](https://www.openstreetmap.org/node/346602366)|[1347764362](https://www.openstreetmap.org/way/1347764362)|—|無名道路から新宿通りとの交点へ。外堀通りの経路を調査|
|外堀通り|5530|[飯田橋](https://www.openstreetmap.org/node/3790158141)|[変更先](https://www.openstreetmap.org/node/3790158115)|[459813997](https://www.openstreetmap.org/way/459813997)|9.0|大久保通りから外堀通りとの交点へ|
|山手通り|7683|[東京工芸大学前](https://www.openstreetmap.org/node/318832158)|保留|[512242933](https://www.openstreetmap.org/way/512242933)|0.6|本郷通り側。山手通りとの横ずれを調査|
|山手通り|10125|[代々木神園町](https://www.openstreetmap.org/node/1520546994)|保留|[214777823](https://www.openstreetmap.org/way/214777823)|2.5|代々木淀橋線の信号。側道への接続と山手通りの経路を調査|
|山手通り|12093|[神泉駅入口](https://www.openstreetmap.org/node/258037424)|保留|[813227199](https://www.openstreetmap.org/way/813227199)|—|旧山手通りと裏渋谷通りの交差。新旧道の選択を調査|
|山手通り|12325|[神泉町](https://www.openstreetmap.org/node/366856257)|保留|[384643145](https://www.openstreetmap.org/way/384643145)|3.7|旧山手通り・玉川通り側道の交差。新旧道の選択を調査|
|山手通り|13022|[都立一商前](https://www.openstreetmap.org/node/244091677)|保留|[56251674](https://www.openstreetmap.org/way/56251674)|—|無名道路の交差。山手通りの経路を調査|
|靖国通り|4897|[千代田区役所](https://www.openstreetmap.org/node/1083575927)|保留|[181242766](https://www.openstreetmap.org/way/181242766)|—|内堀通りと竹平通りの交差。靖国通りとの対応を調査|
|靖国通り|5525|[税務署前](https://www.openstreetmap.org/node/631509614)|保留|[1143901797](https://www.openstreetmap.org/way/1143901797)|2.7|神田警察通り上。靖国通りとして収録した経路を調査|
|靖国通り|5774|[神田警察署前](https://www.openstreetmap.org/node/1072641932)|保留|[958539563](https://www.openstreetmap.org/way/958539563)|0.7|神田警察通り上。靖国通りとして収録した経路を調査|
|靖国通り|6000|[美土代町](https://www.openstreetmap.org/node/1033242729)|保留|[958539563](https://www.openstreetmap.org/way/958539563)|6.1|神田警察通り上。靖国通りとして収録した経路を調査|
|靖国通り|6225|[司町](https://www.openstreetmap.org/node/271662660)|保留|[264017278](https://www.openstreetmap.org/way/264017278)|1.0|神田警察通り上。靖国通りとして収録した経路を調査|
|靖国通り|6589|[神田駅前](https://www.openstreetmap.org/node/13094126856)|保留|[162538295](https://www.openstreetmap.org/way/162538295)|—|中央通り・神田ふれあい通りの交差。靖国通りの終端を調査|

## 無名信号の確認先（3枝以上）

- 白山通り　[261021739](https://www.openstreetmap.org/node/261021739)、[563665444](https://www.openstreetmap.org/node/563665444)、[1070481848](https://www.openstreetmap.org/node/1070481848)、[1436878295](https://www.openstreetmap.org/node/1436878295)、[1436878320](https://www.openstreetmap.org/node/1436878320)、[1854214113](https://www.openstreetmap.org/node/1854214113)
- 環七通り　[279077052](https://www.openstreetmap.org/node/279077052)、[307676170](https://www.openstreetmap.org/node/307676170)、[307676187](https://www.openstreetmap.org/node/307676187)、[1195341275](https://www.openstreetmap.org/node/1195341275)、[1218984306](https://www.openstreetmap.org/node/1218984306)、[1405917979](https://www.openstreetmap.org/node/1405917979)、[1744144999](https://www.openstreetmap.org/node/1744144999)、[1744145000](https://www.openstreetmap.org/node/1744145000)
- 環八通り　[269668900](https://www.openstreetmap.org/node/269668900)、[286841743](https://www.openstreetmap.org/node/286841743)、[309295438](https://www.openstreetmap.org/node/309295438)、[309295450](https://www.openstreetmap.org/node/309295450)、[309683506](https://www.openstreetmap.org/node/309683506)、[313856306](https://www.openstreetmap.org/node/313856306)、[393128417](https://www.openstreetmap.org/node/393128417)、[409646703](https://www.openstreetmap.org/node/409646703)、[409646707](https://www.openstreetmap.org/node/409646707)、[632466817](https://www.openstreetmap.org/node/632466817)、[632466835](https://www.openstreetmap.org/node/632466835)、[632466836](https://www.openstreetmap.org/node/632466836)、[664915928](https://www.openstreetmap.org/node/664915928)
- 春日通り　[410487246](https://www.openstreetmap.org/node/410487246)
- 川越街道　[426886056](https://www.openstreetmap.org/node/426886056)、[426886140](https://www.openstreetmap.org/node/426886140)、[426886308](https://www.openstreetmap.org/node/426886308)、[426886309](https://www.openstreetmap.org/node/426886309)、[587685462](https://www.openstreetmap.org/node/587685462)、[604481590](https://www.openstreetmap.org/node/604481590)、[616665686](https://www.openstreetmap.org/node/616665686)、[638244177](https://www.openstreetmap.org/node/638244177)、[698696061](https://www.openstreetmap.org/node/698696061)、[1664966642](https://www.openstreetmap.org/node/1664966642)、[1927811993](https://www.openstreetmap.org/node/1927811993)、[1927812003](https://www.openstreetmap.org/node/1927812003)、[1927812022](https://www.openstreetmap.org/node/1927812022)、[1946838931](https://www.openstreetmap.org/node/1946838931)、[1946839554](https://www.openstreetmap.org/node/1946839554)、[1947247266](https://www.openstreetmap.org/node/1947247266)、[1947247305](https://www.openstreetmap.org/node/1947247305)、[1947247309](https://www.openstreetmap.org/node/1947247309)、[1947247325](https://www.openstreetmap.org/node/1947247325)、[1966731533](https://www.openstreetmap.org/node/1966731533)、[1966731546](https://www.openstreetmap.org/node/1966731546)、[2088357291](https://www.openstreetmap.org/node/2088357291)、[2088357292](https://www.openstreetmap.org/node/2088357292)、[2550597442](https://www.openstreetmap.org/node/2550597442)、[2809024919](https://www.openstreetmap.org/node/2809024919)
- 第一京浜　[281679473](https://www.openstreetmap.org/node/281679473)、[574325784](https://www.openstreetmap.org/node/574325784)、[574325785](https://www.openstreetmap.org/node/574325785)、[574325786](https://www.openstreetmap.org/node/574325786)、[574325788](https://www.openstreetmap.org/node/574325788)、[574325789](https://www.openstreetmap.org/node/574325789)、[1145335908](https://www.openstreetmap.org/node/1145335908)、[1287847915](https://www.openstreetmap.org/node/1287847915)、[1293571916](https://www.openstreetmap.org/node/1293571916)、[1294781638](https://www.openstreetmap.org/node/1294781638)、[1642975298](https://www.openstreetmap.org/node/1642975298)
- 第二京浜　[269670237](https://www.openstreetmap.org/node/269670237)、[288380338](https://www.openstreetmap.org/node/288380338)、[1287725542](https://www.openstreetmap.org/node/1287725542)、[1287725585](https://www.openstreetmap.org/node/1287725585)、[1287847875](https://www.openstreetmap.org/node/1287847875)、[1958418798](https://www.openstreetmap.org/node/1958418798)、[4090276932](https://www.openstreetmap.org/node/4090276932)、[6048927576](https://www.openstreetmap.org/node/6048927576)
- 駒沢通り　[621918634](https://www.openstreetmap.org/node/621918634)、[621918646](https://www.openstreetmap.org/node/621918646)
- 甲州街道　[573345744](https://www.openstreetmap.org/node/573345744)、[8302977000](https://www.openstreetmap.org/node/8302977000)、[8302977003](https://www.openstreetmap.org/node/8302977003)
- 目黒通り　[614221477](https://www.openstreetmap.org/node/614221477)、[696436734](https://www.openstreetmap.org/node/696436734)、[1312648722](https://www.openstreetmap.org/node/1312648722)、[1685413753](https://www.openstreetmap.org/node/1685413753)、[2706852260](https://www.openstreetmap.org/node/2706852260)、[2706852261](https://www.openstreetmap.org/node/2706852261)
- 明治通り　[1562273123](https://www.openstreetmap.org/node/1562273123)
- 目白通り　[260562641](https://www.openstreetmap.org/node/260562641)、[300377475](https://www.openstreetmap.org/node/300377475)、[305587837](https://www.openstreetmap.org/node/305587837)、[1105702895](https://www.openstreetmap.org/node/1105702895)、[1105702928](https://www.openstreetmap.org/node/1105702928)、[1311927855](https://www.openstreetmap.org/node/1311927855)、[1311980532](https://www.openstreetmap.org/node/1311980532)、[5601078056](https://www.openstreetmap.org/node/5601078056)
- 中山道　[1310341651](https://www.openstreetmap.org/node/1310341651)、[1310583486](https://www.openstreetmap.org/node/1310583486)、[1884564432](https://www.openstreetmap.org/node/1884564432)、[1884564435](https://www.openstreetmap.org/node/1884564435)、[1884564437](https://www.openstreetmap.org/node/1884564437)、[1884564441](https://www.openstreetmap.org/node/1884564441)、[1884564442](https://www.openstreetmap.org/node/1884564442)、[1884564443](https://www.openstreetmap.org/node/1884564443)、[1884564448](https://www.openstreetmap.org/node/1884564448)、[1884564452](https://www.openstreetmap.org/node/1884564452)、[2105868835](https://www.openstreetmap.org/node/2105868835)、[10221157854](https://www.openstreetmap.org/node/10221157854)、[10221157859](https://www.openstreetmap.org/node/10221157859)
- 六本木通り　[256206911](https://www.openstreetmap.org/node/256206911)、[1372075693](https://www.openstreetmap.org/node/1372075693)
- 芝・芝浦ふ頭連絡路　[31252812](https://www.openstreetmap.org/node/31252812)、[1832774294](https://www.openstreetmap.org/node/1832774294)
- 新宿通り　[346605248](https://www.openstreetmap.org/node/346605248)、[473169520](https://www.openstreetmap.org/node/473169520)、[627244188](https://www.openstreetmap.org/node/627244188)
- 昭和通り　[384444599](https://www.openstreetmap.org/node/384444599)、[600889996](https://www.openstreetmap.org/node/600889996)、[603506147](https://www.openstreetmap.org/node/603506147)、[603506317](https://www.openstreetmap.org/node/603506317)、[614602587](https://www.openstreetmap.org/node/614602587)、[1065600870](https://www.openstreetmap.org/node/1065600870)、[1065600871](https://www.openstreetmap.org/node/1065600871)、[1130812648](https://www.openstreetmap.org/node/1130812648)、[2172319428](https://www.openstreetmap.org/node/2172319428)
- 外堀通り　[2282509768](https://www.openstreetmap.org/node/2282509768)、[2398039255](https://www.openstreetmap.org/node/2398039255)
- 玉川通り　[650998487](https://www.openstreetmap.org/node/650998487)
- 内堀通り　[7498941577](https://www.openstreetmap.org/node/7498941577)
- 山手通り　[258037420](https://www.openstreetmap.org/node/258037420)、[356646903](https://www.openstreetmap.org/node/356646903)、[631495156](https://www.openstreetmap.org/node/631495156)、[638243926](https://www.openstreetmap.org/node/638243926)、[732207942](https://www.openstreetmap.org/node/732207942)、[1304682619](https://www.openstreetmap.org/node/1304682619)、[1927812092](https://www.openstreetmap.org/node/1927812092)
- 靖国通り　[1072642164](https://www.openstreetmap.org/node/1072642164)、[1082040342](https://www.openstreetmap.org/node/1082040342)、[1093866621](https://www.openstreetmap.org/node/1093866621)
