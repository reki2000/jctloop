# 東京の一般道の交差点名

白山通りの「★ 水道橋・東京ドームシティ」から順方向に走ると、信号の上に水道橋の看板が見えます。交差点の中心を通過すると地図横の字幕に「水道橋交差点　通過」と表示します。看板の英語名には OpenStreetMap の name:en がある場合だけその表記を使います。

![水道橋の信号と交差点名](docs/suidobashi-signal.jpg)

## 取得と再生成

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) のデータを [Geofabrik 関東](https://download.geofabrik.de/asia/japan/kanto.html) から取得。加工した [名称一覧](osm-crossings.json) は [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) で提供します。行の順は収録道路の順方向距離（m）、日本語名、英語名、OSM ノード ID です。

道路変更後は data/network.json と street-nodes.json を先に更新します。

```sh
python3 -m pip install osmium "mapbox-vector-tile>=2,<3"
python3 osm-crossings.py kanto-latest.osm.pbf
python3 street-nodes.py TILE_CACHE kanto-latest.osm.pbf
python3 osm-signal-audit.py kanto-latest.osm.pbf
node project-roads.mjs
node street-profile-test.mjs
```

- 日本語名または名称がある交通信号・交差点ノードを道路線分に投影し、原則22 m以内から選択。近接する信号は同名なら100 m、異名なら55 m未満で道路に近い候補を優先します。
- 既存の道路交差位置に30 m以内で合わせます。描画時は55 m未満にある既存の交差点を優先して名前を結び付け、該当する交差点がなければ信号と横断歩道を設けます。道路の形状や接続先は変更しません。
- 23路線の237候補のうち一般道の単独走行では高架区間の1件を除く延べ236件。複数路線が通る同じ交差点は路線別に数えます。周回では折り返しや接続の位置に応じて対象が変わります。
- 看板と字幕は同じ描画区間の交差点情報を参照します。逆方向も進行距離が中心をまたいだ時に一度だけ表示します。開始地点の変更で飛ばした区間は表示しません。
- 道路中心線の位置ずれにより近隣道路との誤対応や取りこぼしがあり得ます。交差点名の現地表記、標識の形式、信号機の設置位置は全件の現地確認をしていません。

## 案内地点と信号の照合

「この先」と地点送りは、道路ごとに登録したOSMノードIDで信号を選びます。地名との文字列一致や街区の代表点は使いません。分岐は道路の接続IDから取得し、周回の乗り換えは進路を決める位置を優先します。町名の表示は[町丁の範囲](STREET-AREAS.md)を参照します。

## 分岐と交差点の区別

手動走行で同じ名前の分岐と信号が異なる地点にあれば、案内一覧と地点送りに両方を表示します。甲州街道の順方向では初台交差点が1,550 m、首都高への初台分岐が1,900 mです。分岐の誘導内容は分岐側に保持します。同じ距離なら一度だけ表示します。周回で指定された乗り換えの判定は変更しません。

[白山通り](https://www.openstreetmap.org/node/1478206243)と[春日通り](https://www.openstreetmap.org/node/888744905)では、道路の案内地点「春日」に信号の「春日町」を対応付けました。他の道路に一律に「町」を付ける処理はありません。

[OSM道路名照合表](SIGNAL-AUDIT.md)の道路名は車道に登録された名称です。名称の一致だけでは進行方向や高さを確定できません。無名信号の一覧は現地調査用で、ゲーム本体には追加していません。

![オフライン版で初台交差点へ移動し、次の初台分岐を表示](docs/hatsudai-skip.png)

### 無名信号の再調査

`osm-crossings.py` と同じ関東PBFで `python3 osm-signal-audit.py kanto-latest.osm.pbf` を実行します。`street-nodes.json` の路線は名称採用が0件でも調査します。件数は路線別の延べノード数です。

- 対象車道は OSM の primary、secondary、trunk と各 link、tertiary、unclassified、residential。信号ノードの直前・直後にある異なるノードIDを数えます。way の分割や同じ枝の重複では数が増えません。
- 3枝以上を現地照合リストに残します。2枝以下では crossing タグ（no を除く）または traffic_signals=crossing の有無も集計します。タグなしでも横断歩道の可能性があります。
- 枝数だけでは走行中の道路と平面交差するか判断できません。とくに陸橋・地下道では道路の高さと信号のある側道を別々に確認します。交差点名を確認できるまで、近隣の町名による補完は行いません。

### 環八通りの本線と側道

関東PBFの接続・道路種別・上下関係を照合し、収録路線とノードIDの組み合わせで例外を指定します。道路形状を更新した場合は距離とIDを再確認します。

- 四面道の[信号](https://www.openstreetmap.org/node/12319916321)は[交差道路](https://www.openstreetmap.org/way/1332107080)上です。環八の[側道](https://www.openstreetmap.org/way/1360039922)が地上の交差点に接続し、本線は[北側](https://www.openstreetmap.org/way/28159472)と[南側](https://www.openstreetmap.org/way/230067693)で layer=-1 です。本線の平面交差点から除外します。
- 東電荻窪支社前は[すずらん通り](https://www.openstreetmap.org/way/1352004090)の[信号](https://www.openstreetmap.org/node/990224854)から西に約15 mの[交差点](https://www.openstreetmap.org/node/286841411)で[環八本線](https://www.openstreetmap.org/way/176714107)と接続します。収録線とのずれを考慮し、このIDだけ投影の上限を22 mから40 mに広げ、両方向の共通案内に採用します。

### 本線と交差道路の再照合

[個別照合の記録](SIGNAL-AUDIT.md#個別照合の記録)の63件は調査開始時の路線とOSMノードIDで識別します。[判定データ](signal-review.json)の m は当時の収録道路上の距離で、道路の形状を変更した場合は再照合が必要です。地名の代表点には使いません。

- exclude は本線と異なる階層にある信号群です。同じ路線の近接ノードも除外し、地上の道路データから同じ距離に無名交差点が再生成されるのを防ぎます。周回の乗り換えは残します。15件のうち5件は既に描画時に除外されていました。
- prefer は車道の接続または本線上の信号を確認できた8件の採用IDです。limit はその路線・IDだけの投影距離上限です。案内用に参照していた高樹町と飯田橋のIDも道路原本で更新しました。
- 上記以外は収録線に沿った案内を維持します。国道130号の3件は連絡路内です。37件では通りの収録経路に疑問が残り、上大崎・麹町六丁目もID変更後に路線名との不一致が残ります。経路と実道の検証はR05で追跡します。
- street-nodes.py に関東PBFを追加指定すると、通常の道路ノード出力を変更せず、国土地理院の実験用ベクトルタイル（experimental_bvmap、ズーム14）から抽出した地上の分岐との距離を判定データに記録します。道路幅などの抽出条件は通常生成と共通です。GSIで近くに分岐があっても同じ通りとは限りません。
- street-profile-test.mjs で単独・区間指定と東京下道周回・東京横浜混合周回の両方向を確認します。折り返しと乗り換えには個別の表示条件があります。立体交差の橋や掘割の形状は別の作業です。
