# 東京の一般道の交差点名

白山通りの「★ 水道橋・東京ドームシティ」から順方向に走ると、信号の上に水道橋の看板が見えます。交差点の中心を通過すると地図横の字幕に「水道橋　通過」と表示します。看板の英語名には OpenStreetMap の name:en がある場合だけその表記を使います。

![水道橋の信号と交差点名](docs/suidobashi-signal.jpg)

## 取得と再生成

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) のデータを [Geofabrik 関東](https://download.geofabrik.de/asia/japan/kanto.html) から取得。加工した [名称一覧](osm-crossings.json) は [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) で提供します。行の順は収録道路の順方向距離（m）、日本語名、英語名、OSM ノード ID です。

道路変更後は data/network.json と street-nodes.json を先に更新します。

```sh
python3 -m pip install osmium
python3 osm-crossings.py kanto-latest.osm.pbf
node street-profile-test.mjs
```

- 日本語名または名称がある交通信号・交差点ノードを道路線分に投影し、22 m以内から選択。近接する信号は同名なら100 m、異名なら55 m未満で道路に近い候補を優先します。
- 既存の道路交差位置に30 m以内で合わせます。描画時は55 m未満にある既存の交差点を優先して名前を結び付け、該当する交差点がなければ信号と横断歩道を設けます。道路の形状や接続先は変更しません。
- 23路線の253候補のうち一般道の単独走行では高架区間の6件を除く延べ247件。複数路線が通る同じ交差点は路線別に数えます。周回では折り返しや接続の位置に応じて対象が変わります。
- 看板と字幕は同じ描画区間の交差点情報を参照します。逆方向も進行距離が中心をまたいだ時に一度だけ表示します。開始地点の変更で飛ばした区間は表示しません。
- 道路中心線の位置ずれにより近隣道路との誤対応や取りこぼしがあり得ます。交差点名の現地表記、標識の形式、信号機の設置位置は全件の現地確認をしていません。
