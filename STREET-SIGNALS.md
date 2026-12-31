# 東京の一般道の交差点名

白山通りの「★ 水道橋・東京ドームシティ」から順方向に走ると、信号の上に水道橋の看板が見えます。交差点の中心を通過すると地図横の字幕に「水道橋　通過」と表示します。看板の英語名には OpenStreetMap の name:en がある場合だけその表記を使います。

![水道橋の信号と交差点名](docs/suidobashi-signal.jpg)

## 取得と再生成

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) のデータを [Geofabrik 関東](https://download.geofabrik.de/asia/japan/kanto.html) から取得。加工した [名称一覧](osm-crossings.json) は [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) で提供します。行の順は収録道路の順方向距離（m）、日本語名、英語名、OSM ノード ID です。

道路変更後は data/network.json と street-nodes.json を先に更新します。

```sh
python3 -m pip install osmium
python3 osm-crossings.py kanto-latest.osm.pbf
python3 osm-signal-audit.py kanto-latest.osm.pbf
node street-profile-test.mjs
```

- 日本語名または名称がある交通信号・交差点ノードを道路線分に投影し、22 m以内から選択。近接する信号は同名なら100 m、異名なら55 m未満で道路に近い候補を優先します。
- 既存の道路交差位置に30 m以内で合わせます。描画時は55 m未満にある既存の交差点を優先して名前を結び付け、該当する交差点がなければ信号と横断歩道を設けます。道路の形状や接続先は変更しません。
- 23路線の253候補のうち一般道の単独走行では高架区間の6件を除く延べ247件。複数路線が通る同じ交差点は路線別に数えます。周回では折り返しや接続の位置に応じて対象が変わります。
- 看板と字幕は同じ描画区間の交差点情報を参照します。逆方向も進行距離が中心をまたいだ時に一度だけ表示します。開始地点の変更で飛ばした区間は表示しません。
- 道路中心線の位置ずれにより近隣道路との誤対応や取りこぼしがあり得ます。交差点名の現地表記、標識の形式、信号機の設置位置は全件の現地確認をしていません。

## 案内地点と信号の照合

「この先」と地点送りは、同じ道路で名称が完全一致し、対応する信号が一つに定まる一般道の案内地点に限って信号の位置を使います。周回の乗り換えは進路を決める位置を優先します。ランプ、進路判定、走行線は変更していません。

下表は初回照合時の順方向距離（m）。信号位置は表示用に交差点へ合わせた値です。差の大きい順に同名の別地点や地域名との混同を点検します。全件を現地確認したわけではありません。

|収録道路|交差点とOSMの出典|元の案内|信号|差|
|---|---|---:|---:|---:|
|駒沢通り|[五本木](https://www.openstreetmap.org/node/278276648)|3450|2550|-900|
|六本木通り|[六本木](https://www.openstreetmap.org/node/10080070615)|1700|2400|700|
|青山通り|[青山一丁目](https://www.openstreetmap.org/node/1809616228)|1375|2000|625|
|新宿通り|[四谷三丁目](https://www.openstreetmap.org/node/295425305)|2325|1735|-590|
|玉川通り|[三軒茶屋](https://www.openstreetmap.org/node/295312433)|2675|3208|533|
|中山道|[志村坂上](https://www.openstreetmap.org/node/1884574901)|5375|4850|-525|
|甲州街道|[初台](https://www.openstreetmap.org/node/295429226)|2050|1550|-500|
|外堀通り|[水道橋](https://www.openstreetmap.org/node/3763656498)|7075|6600|-475|
|明治通り|[神宮前](https://www.openstreetmap.org/node/3790205545)|3950|4400|450|
|山手通り|[初台](https://www.openstreetmap.org/node/295429226)|8500|8950|450|
|駒沢通り|[鎗ヶ崎](https://www.openstreetmap.org/node/3809337791)|675|363|-312|
|玉川通り|[池尻](https://www.openstreetmap.org/node/617980804)|1825|2070|245|
|環七通り|[若林](https://www.openstreetmap.org/node/278280832)|16075|15848|-227|
|中山道|[舟渡](https://www.openstreetmap.org/node/1883980923)|7275|7075|-200|
|六本木通り|[高樹町](https://www.openstreetmap.org/node/5931757063)|3525|3675|150|
|環八通り|[千歳台](https://www.openstreetmap.org/node/313854096)|10400|10250|-150|
|外堀通り|[飯田橋](https://www.openstreetmap.org/node/3790158141)|5650|5530|-120|
|山手通り|[仲宿](https://www.openstreetmap.org/node/1927429708)|0|100|100|
|昭和通り|[入谷](https://www.openstreetmap.org/node/1065718057)|6875|6775|-100|
|白山通り|[水道橋](https://www.openstreetmap.org/node/3763656498)|525|575|50|
|春日通り|[本郷三丁目](https://www.openstreetmap.org/node/4543165503)|2825|2775|-50|
|山手通り|[熊野町](https://www.openstreetmap.org/node/261020992)|1350|1325|-25|
|白山通り|[白山下](https://www.openstreetmap.org/node/1172514825)|2525|2525|0|

## 分岐と交差点の区別

手動走行で同じ名前の分岐と信号が異なる地点にあれば、案内一覧と地点送りに両方を表示します。甲州街道の順方向では初台交差点が1,550 m、首都高への初台分岐が1,900 mです。分岐の誘導内容は分岐側に保持します。同じ距離なら一度だけ表示します。周回で指定された乗り換えの判定は変更しません。

[白山通り](https://www.openstreetmap.org/node/1478206243)と[春日通り](https://www.openstreetmap.org/node/888744905)では、道路の案内地点「春日」に信号の「春日町」を対応付けました。他の道路に一律に「町」を付ける処理はありません。

[OSM道路名照合表](SIGNAL-AUDIT.md)の道路名は車道に登録された名称です。名称の一致だけでは進行方向や高さを確定できません。無名信号の一覧は現地調査用で、ゲーム本体には追加していません。

![オフライン版で初台交差点へ移動し、次の初台分岐を表示](docs/hatsudai-skip.png)
