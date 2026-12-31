# 東京の沿道建築 11棟

「東京の通り・一般道」で各通りの★から開始できます。昭和通りは「秋葉原駅・総武線高架」、共立女子大学と博物館は共通の開始地点です。

[PLATEAU](https://www.mlit.go.jp/plateau/) の建物底面に[地理院の地図](https://github.com/gsi-cyberjapan/experimental_bvmap)の注記や店舗の公開座標を重ね、[GML ID](frontage-sites.json)で通常棟を置き換えました。高さは建物データの値です。離れはゲーム用に簡略化し道路付近を切り取った底面から収録線までの最短距離で、実際の歩道幅や敷地の後退距離とは異なります。地図は底面の重心に開きます。

収録線には現地との差があります。特に「外堀通り」の起点側は乃木坂付近を通るため、国立新美術館が見えます。実際の外堀通り沿いという意味ではありません。大学はキャンパスのうち対象の棟のみです。Street Viewとの同一視点の比較は未確認です。外観の参考写真は Wikimedia Commons で、博物館は大学全体の写真を参照しました。塔の断面、出入口、看板や窓割りは推定です。

|収録道路|対象棟|離れ|高さ|参考|
|---|---|---:|---:|---|
|昭和通り|[ヨドバシAkiba](https://maps.gsi.go.jp/#17/35.698815/139.774746/)|45 m|59.1 m|[写真](https://commons.wikimedia.org/wiki/File:Yodobashi-Akiba_2015.JPG)|
|明治通り|[ラフォーレ原宿](https://maps.gsi.go.jp/#17/35.669142/139.705409/)|24 m|39.1 m|[写真](https://commons.wikimedia.org/wiki/File:Laforet_Harajuku_2024_%281%29.jpg)|
|外堀通り|[セブン＆アイ本社](https://maps.gsi.go.jp/#17/35.685772/139.734226/)|21 m|64.6 m|[写真](https://commons.wikimedia.org/wiki/File:Seven_%26_i_Holdings_Headquaters.jpg)|
|内堀通り|[警視庁本部](https://maps.gsi.go.jp/#17/35.676664/139.751991/)|21 m|120.4 m|[写真](https://commons.wikimedia.org/wiki/File:Keishicho.jpg)|
|靖国通り|[共立女子大学](https://maps.gsi.go.jp/#17/35.693542/139.758085/)|22 m|69.8 m|[写真](https://commons.wikimedia.org/wiki/File:Kyoritsu_Women%27s_Educational_Institution_%28Kanda-Hitotsubashi_Campus%29.jpg)|
|靖国通り|[共立女子大学博物館](https://maps.gsi.go.jp/#17/35.693877/139.756360/)|22 m|36.8 m|[写真](https://commons.wikimedia.org/wiki/File:Kyoritsu_Women%27s_Educational_Institution_%28Kanda-Hitotsubashi_Campus%29.jpg)|
|内堀通り|[東京国立近代美術館](https://maps.gsi.go.jp/#17/35.690498/139.754579/)|22 m|24.1 m|[写真](https://commons.wikimedia.org/wiki/File:National_Museum_of_Modern_Art_Tokyo.jpg)|
|六本木通り|[アーク森ビル](https://maps.gsi.go.jp/#17/35.667606/139.740499/)|23 m|147.4 m|[写真](https://commons.wikimedia.org/wiki/File:ARK_Mori_Building_2018.jpg)|
|六本木通り|[六本木ヒルズ森タワー](https://maps.gsi.go.jp/#17/35.660098/139.728978/)|22 m|235.0 m|[写真](https://commons.wikimedia.org/wiki/File:Mori_Tower_-_Roppongi%2C_Tokyo%2C_Japan_-_DSC06760.JPG)|
|外堀通り|[国立新美術館](https://maps.gsi.go.jp/#17/35.665132/139.726541/)|22 m|31.1 m|[写真](https://commons.wikimedia.org/wiki/File:2018_National_Art_Center%2C_Tokyo_2.jpg)|
|山手通り|[東京工芸大学中野キャンパス](https://maps.gsi.go.jp/#17/35.693046/139.679862/)|35 m|20.7 m|[写真](https://commons.wikimedia.org/wiki/File:Tokyo_Polytechnic_University_Nakano_Campus_Building1.jpg)|

## 走行視点

7099cb7 と今回の比較。順方向、昼、乾燥、交通なし、512×288、建物の更新を60回実行後に撮影。高架で上層階が隠れる六本木通りでは、塔の下に広がる低層部を分けました。国立新美術館は曲面ガラス、ラフォーレは白い面と広告枠、警視庁は水平窓で見分けられます。山手通りは手前の植栽と建物が重なり、正面からの識別は難しいままです。撮影時間にはソフトウェア描画と画像取得が含まれ、実機での連続走行のフレーム時間は未測定です。

|開始位置|変更前|変更後|
|---|---|---|
|六本木通り 1250 m|![before](docs/street-frontage/before-1.jpg)|![after](docs/street-frontage/after-1.jpg)|
|六本木通り 1375 m|![before](docs/street-frontage/before-2.jpg)|![after](docs/street-frontage/after-2.jpg)|
|六本木通り 2500 m|![before](docs/street-frontage/before-3.jpg)|![after](docs/street-frontage/after-3.jpg)|
|六本木通り 2650 m|![before](docs/street-frontage/before-4.jpg)|![after](docs/street-frontage/after-4.jpg)|
|外堀通り 500 m|![before](docs/street-frontage/before-5.jpg)|![after](docs/street-frontage/after-5.jpg)|
|外堀通り 600 m|![before](docs/street-frontage/before-6.jpg)|![after](docs/street-frontage/after-6.jpg)|
|外堀通り 3200 m|![before](docs/street-frontage/before-7.jpg)|![after](docs/street-frontage/after-7.jpg)|
|内堀通り 3025 m|![before](docs/street-frontage/before-8.jpg)|![after](docs/street-frontage/after-8.jpg)|
|靖国通り 5050 m|![before](docs/street-frontage/before-9.jpg)|![after](docs/street-frontage/after-9.jpg)|
|靖国通り 5250 m|![before](docs/street-frontage/before-10.jpg)|![after](docs/street-frontage/after-10.jpg)|
|六本木通り 2750 m|![before](docs/street-frontage/before-11.jpg)|![after](docs/street-frontage/after-11.jpg)|
|外堀通り 3260 m|![before](docs/street-frontage/before-12.jpg)|![after](docs/street-frontage/after-12.jpg)|
|山手通り 7400 m|![before](docs/street-frontage/before-13.jpg)|![after](docs/street-frontage/after-13.jpg)|
|明治通り 4200 m|![before](docs/street-frontage/before-14.jpg)|![after](docs/street-frontage/after-14.jpg)|
|明治通り 4250 m|![before](docs/street-frontage/before-15.jpg)|![after](docs/street-frontage/after-15.jpg)|
|昭和通り 4100 m|![before](docs/street-frontage/before-16.jpg)|![after](docs/street-frontage/after-16.jpg)|
|昭和通り 4150 m|![before](docs/street-frontage/before-17.jpg)|![after](docs/street-frontage/after-17.jpg)|
|内堀通り 900 m|![before](docs/street-frontage/before-18.jpg)|![after](docs/street-frontage/after-18.jpg)|
|内堀通り 975 m|![before](docs/street-frontage/before-19.jpg)|![after](docs/street-frontage/after-19.jpg)|
|内堀通り 3090 m|![before](docs/street-frontage/before-20.jpg)|![after](docs/street-frontage/after-20.jpg)|
