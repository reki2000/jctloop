# 鉄道が一般道を横切る8か所

「東京の通り・一般道」から各道路の★付き開始地点を選ぶ。街区代表点の距離順ではなく、地理院ベクトルタイルの線路と収録道路の線分が交わる場所を抽出した。駅の高架部は駅名ラベルと線路に重なるPLATEAU建築物を選んだ。5駅とも駅全体の再現ではなく、該当する高架部を対象とする。

「交差位置」は収録線の順方向で25 mごとの点の間を補間したゲーム内距離。「駅の離れ」はクリップ前のPLATEAU底面と収録道路基準線との最短平面距離。0 mは道路の上に底面が重なることを示す。秋葉原駅の総武線側は約94 m西に離れているため、線路のみが道路上を横断する。駅を交差点には移さない。

|通り|地図|交差位置|駅の離れ|
|---|---|---:|---:|
|春日通り|[御徒町駅](https://maps.gsi.go.jp/#17/35.706471/139.774631/)|4,059 m|0.0 m|
|環八通り|[高井戸駅](https://maps.gsi.go.jp/#17/35.683223/139.615538/)|7,588 m|0.0 m|
|環八通り|[練馬高野台駅](https://maps.gsi.go.jp/#17/35.740041/139.617874/)|1,142 m|8.1 m|
|環七通り|[野方駅](https://maps.gsi.go.jp/#17/35.719458/139.653856/)|7,201 m|0.0 m|
|環七通り|[中央線・総武線](https://maps.gsi.go.jp/#17/35.705459/139.654871/)|8,758 m|—|
|環八通り|[小田急小田原線](https://maps.gsi.go.jp/#17/35.645769/139.618230/)|11,794 m|—|
|第二京浜|[東急大井町線](https://maps.gsi.go.jp/#17/35.606808/139.714120/)|5,341 m|—|
|昭和通り|[秋葉原駅](https://maps.gsi.go.jp/#17/35.698171/139.775515/)|4,161 m|94.4 m|

## データと近似範囲

- [国土地理院ベクトルタイル提供実験](https://github.com/gsi-cyberjapan/experimental_bvmap)のズーム14で railway、label を参照。railState が1の横断部を起点に前後の線形をつなぎ、東京座標へ変換。駅前後で線路の高さが変わる区間では高架長を近似した。線形・路線コードは [street-rail.json](street-rail.json) に記録。
- [PLATEAU 2025年度・東京23区](https://www.mlit.go.jp/plateau/opendata/)のLOD1底面を0.1 m単位で結合。[5件の建物ID・底面・高さ](station-floors.json)を通常の沿道モデルから分離し、車道の上をまたぐ形のまま使う。線路と建物のH3セルの和で登録。通常棟は[底面の抽出手順](BUILDING-REALISM.md#下道のplateau沿道モデル)を参照。
- 屋根の輪郭に底面を使用。梁、改札、駅名表示、壁面、列車の姿と停止位置、鉄道・首都高の上下間隔は生成による近似。秋葉原で首都高1号の桁を持ち上げ、線路と重なる橋脚を省いた。列車は静止。Street Viewの同一視点比較や実際の桁下高の実測は未実施。
- 検査は `node scene-index-test.mjs`。各交差部の正逆方向でH3取得が一意であること、駅の外周点と屋根が一致すること、橋脚が収録道路に入らないことを確認する。

## 車載視点の比較

変更前は 0f43733。昼、乾燥、順方向、512×288。交通とHUDを省き、建物LODを更新後に撮影。

|通り・起点からの距離|変更前|変更後|
|---|---|---|
|春日通り 3,960 m|![変更前](docs/street-rail/before-1.jpg)|![変更後](docs/street-rail/after-1.jpg)|
|春日通り 4,010 m|![変更前](docs/street-rail/before-2.jpg)|![変更後](docs/street-rail/after-2.jpg)|
|環八 7,480 m|![変更前](docs/street-rail/before-3.jpg)|![変更後](docs/street-rail/after-3.jpg)|
|環八 7,540 m|![変更前](docs/street-rail/before-4.jpg)|![変更後](docs/street-rail/after-4.jpg)|
|環七 8,675 m|![変更前](docs/street-rail/before-5.jpg)|![変更後](docs/street-rail/after-5.jpg)|
|第二京浜 5,250 m|![変更前](docs/street-rail/before-6.jpg)|![変更後](docs/street-rail/after-6.jpg)|
|環八 11,700 m|![変更前](docs/street-rail/before-7.jpg)|![変更後](docs/street-rail/after-7.jpg)|
|環八 1,050 m|![変更前](docs/street-rail/before-8.jpg)|![変更後](docs/street-rail/after-8.jpg)|
|昭和通り 4,060 m|![変更前](docs/street-rail/before-9.jpg)|![変更後](docs/street-rail/after-9.jpg)|
|環七 7,110 m|![変更前](docs/street-rail/before-10.jpg)|![変更後](docs/street-rail/after-10.jpg)|

Chromium・SwiftShaderでの10視点平均は、描画回数が145.2から152.1、三角形数が349,923から360,891。底面への切り替えと高架追加を合わせた差分。実機のフレーム時間は未計測。
