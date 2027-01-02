# 東京の通りの町名表示

地名は地域の呼び名です。走行画面のミニマップ下部には、その道路区間が通る町丁を表示します。「この先」、地点送り、地図のピンには町名だけの項目を登録しません。通りの起終点に添えた地域名は方向の説明です。

## 区間の求め方

[総務省統計局の令和2年国勢調査 小地域（町丁・字等）境界データ](https://www.e-stat.go.jp/gis/statmap-search?type=2)の東京23区を使用。収録道路の各線分と境界ポリゴンの共通部分を、順方向の道路距離に換算します。形状の中心点、町名ラベルの座標、最寄りの地名は使いません。

- street-areas.json の各行は区間の始まり、終わり、区と町丁の名前。単位はゲーム内のメートル。24路線、592の町丁名、739区間。離れた区間を同名だけでつなげません。
- 区間の始まりを含み、終わりを含めません。道路の終端だけは最後の区間に含めます。逆方向では道路全長から走行距離を引いて同じ範囲を検索します。
- 境界がない場所や町名のない水面では空欄です。行政上の町丁の範囲と、通称地名や駅周辺の範囲は異なります。統計の境界とゲームの道路中心線を使うため、現在の住居表示や左右の歩道の住所とは異なる場合があります。
- [街区の候補](public/tokyo-streets.html)とCSVは道路別の地域名と説明を保持します。施設はPLATEAUの底面、[交差点](STREET-SIGNALS.md)はOSMノードID、道路接続は接続IDをそれぞれ使います。地域名からこれらの位置を推定しません。

## 更新手順

東京の道路形状を変更したら境界データを再取得し、収録線と交差させます。町名の移動や境界改定は統計の版を記録してから反映します。

```sh
python3 -m pip install 'shapely>=2' pyshp
mkdir -p /tmp/townbounds
for ward in $(seq 13101 13123); do
  curl -fLsS "https://www.e-stat.go.jp/gis/statmap-search/data?dlserveyId=A002005212020&code=${ward}&coordSys=1&format=shape&downloadType=5" -o "/tmp/townbounds/${ward}.zip"
done
python3 street-areas.py /tmp/townbounds
npm run roads
node navigation-test.mjs
```

東京の一般道では data/roads.geojson の connections に道路接続ID、道路距離、英語表記、関連する信号ID（なければ null）を記載します。独立した交差点は signalIds にOSMノードIDを記載します。道路線形は引き続き緯度経度で管理します。名称から座標を逆引きする処理はありません。
