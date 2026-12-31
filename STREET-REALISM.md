# 東京下道の実景比較と改善案

**最初に試すのは、一般道の標識と路面矢印、歩道と建物の間の使い方、高架下の明暗の3点。** 芝、六本木、原宿の違いが運転席から読めるかで評価する。建物モデルの頂点数を増やす前に、小さな画面でも識別できる形・色・配置を変える。

## 比較の範囲

- Google Maps は本人確認画面（HTTP 429）で停止。**Street Viewの実画像との照合は0/20**。各行のSVは再調査用のリンクで、実際に表示されるパノラマ位置・向き・年代は未確認。
- ゲーム20地点に対し、Wikimedia Commonsの現地写真20枚を目視した。近隣、同じ通りの別区間、駅や高架上からの写真を含む。現地写真の列には写真から読める特徴のみを記した。特定地点の設備の有無・現在の車線数・規制を確定する根拠にはしない。写真は出典ページをリンクし、ゲームの素材には使わない。
- ゲームは版 `42f62ae` の単独路線・順方向、昼、乾燥、車載視点。比較用にローカルで距離を固定し、HUDと同方向交通を省き、建物更新を描画前に60回実行した。512×288。初回だけ建物が少なかった箇所（01、05、10など）は、欠損と判定しない。走行時の速度評価には使えない。
- 座標は道路サンプルの緯度・経度、方位は次の25 m点への北起算の概算。SVは水平画角80°を指定した。ゲームは縦60°、16対9で水平約92°。精密な重ね合わせには実際のカメラの位置・画角と撮影車線を合わせ直す。

## 20地点の比較

地点番号をクリックするとゲーム画像を拡大できる。距離はゲーム内起点からのメートル数。右端の記号は後述の改善案。

|ゲーム|道路・距離・SV候補|現地写真で確認した特徴|ゲームで見える差と提案|
|---|---|---|---|
|[![01](docs/street-study/01.jpg)](docs/street-study/01.jpg)|01 第一京浜 KEI1 1500 m<br>[SV 35.652829, 139.754517・199°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.652829,139.754517&heading=199&pitch=0&fov=80)|[芝二丁目の青い案内板、車線ごとの進行矢印、歩道側の柵](https://commons.wikimedia.org/wiki/File:%E6%9D%B1%E4%BA%AC%E9%83%BD%E6%B8%AF%E5%8C%BA%E8%8A%9D2%E4%B8%81%E7%9B%AE%E4%BB%98%E8%BF%91.jpg)|緑の直進看板と白破線が支配的。分岐情報を車線矢印と青い方面板に配分。A|
|[![02](docs/street-study/02.jpg)](docs/street-study/02.jpg)|02 第一京浜 KEI1 4900 m<br>[SV 35.625802, 139.738377・191°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.625802,139.738377&heading=191&pitch=0&fov=80)|[八ツ山橋付近の親柱、金属柵、鉄道トラスと曲がる歩道（品川駅前とは別地点）](https://commons.wikimedia.org/wiki/File:Yatuyamabashi_01.jpg)|道路際に空が抜け、敷地境界が読みづらい。鉄道・橋の実位置を確認してフェンスと橋台を配置。B・C|
|[![03](docs/street-study/03.jpg)](docs/street-study/03.jpg)|03 昭和通り SHOWA 3800 m<br>[SV 35.694937, 139.775228・6°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.694937,139.775228&heading=6&pitch=0&fov=80)|[神田の高架上からの夜景。連続する道路灯と側方の小さな窓明かり](https://commons.wikimedia.org/wiki/File:%E9%A6%96%E9%83%BD%E9%AB%98%E9%80%9F1%E5%8F%B7%E4%B8%8A%E9%87%8E%E7%B7%9A-%E7%A5%9E%E7%94%B0.jpg)|昼の桁裏が一様。写真は照明間隔と光源の種類の参考に限定し、高架下の照度は別途測る。C・F|
|[![04](docs/street-study/04.jpg)](docs/street-study/04.jpg)|04 昭和通り SHOWA 4550 m<br>[SV 35.701676, 139.775679・5°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.701676,139.775679&heading=5&pitch=0&fov=80)|[和泉橋からの神田川。護岸、橋の側面、運河沿いの背面壁](https://commons.wikimedia.org/wiki/File:%E5%8D%83%E4%BB%A3%E7%94%B0%E5%8C%BA%E5%B2%A9%E6%9C%AC%E7%94%BA%E3%83%BB%E7%A5%9E%E7%94%B0%E4%BD%90%E4%B9%85%E9%96%93%E7%94%BA%E3%83%BB%E7%A5%9E%E7%94%B0%E4%BD%90%E4%B9%85%E9%96%93%E6%B2%B3%E5%B2%B8_%E7%A5%9E%E7%94%B0%E5%B7%9D%E5%92%8C%E6%B3%89%E6%A9%8B_20251010.jpg)|横断歩道の先も同じ店舗帯と高架が続く。水路交点で川側立面と欄干を切り替える。B・C|
|[![05](docs/street-study/05.jpg)](docs/street-study/05.jpg)|05 六本木通り ROPP 1150 m<br>[SV 35.670702, 139.741969・195°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.670702,139.741969&heading=195&pitch=0&fov=80)|[六本木二丁目の高架下で梁、太い支柱、日向と影が重なる](https://commons.wikimedia.org/wiki/File:Roppongi-2%28ni%29chome_intersection_Minato_Tokyo.JPG)|前方で高架が唐突に始まり、端面が目立つ。進入側の桁端、支承と落ち影を優先。C|
|[![06](docs/street-study/06.jpg)](docs/street-study/06.jpg)|06 六本木通り ROPP 1500 m<br>[SV 35.668071, 139.739980・220°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.668071,139.739980&heading=220&pitch=0&fov=80)|[六本木通りの長い水平窓、張り出す階と細い縁](https://commons.wikimedia.org/wiki/File:Tokyo_todo_412.jpg)|左右のガラス面は縦横の格子が強い。低層部と上階で窓の奥行き・腰壁の連続長を分ける。E|
|[![07](docs/street-study/07.jpg)](docs/street-study/07.jpg)|07 青山通り AOYA 1300 m<br>[SV 35.675058, 139.731163・245°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.675058,139.731163&heading=245&pitch=0&fov=80)|[外苑前方面の交差点に高さの違う屋上看板と角地広告](https://commons.wikimedia.org/wiki/File:Route246-Gaien-mae01.jpg)|左の通行止めと右の空地が強く目立つ。角地の用途と看板面を確認し、広告は正面と妻面に限定。B・E|
|[![08](docs/street-study/08.jpg)](docs/street-study/08.jpg)|08 青山通り AOYA 3450 m<br>[SV 35.665150, 139.711364・215°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.665150,139.711364&heading=215&pitch=0&fov=80)|[青山学院付近の中央植栽帯、橙色線、左右で量の違う街路樹](https://commons.wikimedia.org/wiki/File:Route246-Aoyama-Gakuin.jpg)|同じ高さの緑帯と両側の丸い樹冠が反復。中央帯の幅と植栽列を別々に生成。A・D|
|[![09](docs/street-study/09.jpg)](docs/street-study/09.jpg)|09 靖国通り YASU 1950 m<br>[SV 35.690972, 139.721923・96°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.690972,139.721923&heading=96&pitch=0&fov=80)|[曙橋からの俯瞰。中央の導流線、色付き線、間口の細い店舗群](https://commons.wikimedia.org/wiki/File:Yasukuni-dori_Ave._seen_from_Akebonobashi_bridge.JPG)|連続する中央植栽と広い歩道が均質。中央線と分離帯を区間別に使い分ける。A・B|
|[![10](docs/street-study/10.jpg)](docs/street-study/10.jpg)|10 靖国通り YASU 5500 m<br>[SV 35.693009, 139.759536・99°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.693009,139.759536&heading=99&pitch=0&fov=80)|[神保町駅A3入口の階段、壁タイル、低い駅名板と手すり](https://commons.wikimedia.org/wiki/File:Jimbocho-Sta-A3.JPG)|横断歩道の先の足元が平坦。出口位置を取得して歩道に階段の開口部と案内を置く。B・E|
|[![11](docs/street-study/11.jpg)](docs/street-study/11.jpg)|11 環七通り KAN7 6200 m<br>[SV 35.728235, 139.654717・220°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.728235,139.654717&heading=220&pitch=0&fov=80)|[野方・丸山陸橋の横断桁、橋脚下の柵、青い路面矢印](https://commons.wikimedia.org/wiki/File:%E4%B8%AD%E9%87%8E%E5%8C%BA%E9%87%8E%E6%96%B9%E3%83%BB%E4%B8%B8%E5%B1%B1_%E4%B8%B8%E5%B1%B1%E9%99%B8%E6%A9%8B%E4%BF%A1%E5%8F%B7_20260504.jpg)|視界に横断構造がない。交差位置と上下関係を先に調べ、縦断高架と別に横断桁を構築。A・C|
|[![12](docs/street-study/12.jpg)](docs/street-study/12.jpg)|12 環七通り KAN7 12800 m<br>[SV 35.669867, 139.661211・161°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.669867,139.661211&heading=161&pitch=0&fov=80)|[大原交差点の斜めの高架、路線表示、車止め、点字ブロックの折れ](https://commons.wikimedia.org/wiki/File:Ohara_crossing_2025-06-01.jpg)|見通しのよい直線が続く。交差点で柵を切り、横断方向へ誘導ブロックを曲げる。B・C|
|[![13](docs/street-study/13.jpg)](docs/street-study/13.jpg)|13 芝・芝浦ふ頭連絡路 SHIBA 300 m<br>[SV 35.648998, 139.752968・67°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.648998,139.752968&heading=67&pitch=0&fov=80)|[芝浦ふ頭駅入口の庇、階段、案内帯（この地点よりふ頭側）](https://commons.wikimedia.org/wiki/File:%E8%8A%9D%E6%B5%A6%E3%81%B5%E9%A0%AD%E9%A7%85%E5%87%BA%E5%85%A5%E5%8F%A3.jpg)|交差点角に平らな店先と広い余白。駅周辺で入口と歩道のつながりを検証。B・E|
|[![14](docs/street-study/14.jpg)](docs/street-study/14.jpg)|14 芝・芝浦ふ頭連絡路 SHIBA 1250 m<br>[SV 35.644026, 139.757789・185°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.644026,139.757789&heading=185&pitch=0&fov=80)|[芝浦ふ頭駅の長い側壁、上方の軌道、横切る連絡通路](https://commons.wikimedia.org/wiki/File:Shibaurafuto-Sta.JPG)|上空の板と沿道ビルの間に構造のつながりが乏しい。駅舎の支持部と連絡通路を一組で生成。C|
|[![15](docs/street-study/15.jpg)](docs/street-study/15.jpg)|15 駒沢通り KOMA 600 m<br>[SV 35.645297, 139.700829・205°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.645297,139.700829&heading=205&pitch=0&fov=80)|[鎗ヶ崎の角地に細長い建物と斜めの横断歩道](https://commons.wikimedia.org/wiki/File:%E6%B8%8B%E8%B0%B7%E5%8C%BA%E6%81%B5%E6%AF%94%E5%AF%BF%E8%A5%BF%E3%83%BB%E6%81%B5%E6%AF%94%E5%AF%BF%E5%8D%97%E3%83%BB%E7%8C%BF%E6%A5%BD%E7%94%BA_%E9%8E%97%E3%83%B6%E5%B4%8E%E4%BF%A1%E5%8F%B7_20260502.jpg)|規則的な生け垣と正面向きの店が並ぶ。斜交角で隅切りを作り、入口を角に回す。A・E|
|[![16](docs/street-study/16.jpg)](docs/street-study/16.jpg)|16 駒沢通り KOMA 1100 m<br>[SV 35.642043, 139.697066・234°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.642043,139.697066&heading=234&pitch=0&fov=80)|[中目黒付近の旧写真。手前の柵、掘り下げられた車道、上を渡る構造](https://commons.wikimedia.org/wiki/File:Nakameguro200505.jpg)|前方が平面道路に見える。現況と位置を再確認してから側壁・高低差を採用。C|
|[![17](docs/street-study/17.jpg)](docs/street-study/17.jpg)|17 明治通り MEIJ 3800 m<br>[SV 35.673279, 139.707811・180°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.673279,139.707811&heading=180&pitch=0&fov=80)|[原宿の街路樹の枝越しに壁面と窓が見える](https://commons.wikimedia.org/wiki/File:Meiji-Dori_Avenue_in_Harajuku.JPG)|球形の葉塊で視線が切れ、背後の面が隠れる。枝下高と樹冠の透過率を変える。D|
|[![18](docs/street-study/18.jpg)](docs/street-study/18.jpg)|18 明治通り MEIJ 5500 m<br>[SV 35.659387, 139.701519・177°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.659387,139.701519&heading=177&pitch=0&fov=80)|[渋谷駅東口交差点の高架と歩道橋、広い誘導線と影](https://commons.wikimedia.org/wiki/File:%E6%B8%8B%E8%B0%B7%E9%A7%85%E6%9D%B1%E5%8F%A3%E4%BA%A4%E5%B7%AE%E7%82%B90001.jpg)|ビルの間が大きく開く。歩道橋の階段・支柱・桁を道路の高さ別に接続。A・C|
|[![19](docs/street-study/19.jpg)](docs/street-study/19.jpg)|19 山手通り YAMA 13750 m<br>[SV 35.645433, 139.704488・147°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.645433,139.704488&heading=147&pitch=0&fov=80)|[中目黒駅付近の夜景。街灯、窓、縁石沿いの小さな光源](https://commons.wikimedia.org/wiki/File:%E5%B1%B1%E6%89%8B%E9%80%9A%E3%82%8A_%E6%9D%B1%E6%80%A5%E6%9D%B1%E6%A8%AA%E7%B7%9A%E4%B8%AD%E7%9B%AE%E9%BB%92%E9%A7%85_2025%E5%B9%B49%E6%9C%885%E6%97%A5%E3%81%AE%E6%9D%B1%E4%BA%AC_202509051953_IMG_7808.jpg)|昼の道路は沿道設備の密度が低い。夜間の対応画像を追加し、光源の高さと分布を比較。B・F|
|[![20](docs/street-study/20.jpg)](docs/street-study/20.jpg)|20 山手通り YAMA 12200 m<br>[SV 35.655118, 139.692577・150°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=35.655118,139.692577&heading=150&pitch=0&fov=80)|[大橋JCTの高速側から見た分岐。防護壁、案内板、斜線帯が重なる](https://commons.wikimedia.org/wiki/File:%E5%A4%A7%E6%A9%8B%E3%82%B8%E3%83%A3%E3%83%B3%E3%82%AF%E3%82%B7%E3%83%A7%E3%83%B3.jpg)|下道の画面では空が広い。上層の形状と遮蔽だけを照合し、高速の標識や壁は下道に複製しない。C・F|

## 生成処理の提案

### A　最優先・標識と舗装を車線に合わせる（01、08、09、11、15、18）

- `guide-signs.js` と `sign-boards.js` で一般道の方面案内と高速入口の案内を分ける。一般道の方面案内には青地・白文字を使い、入口の緑は接続する部分に限定する。内部コードの KEI1 等を実在の路線番号として出さない。確認した国道番号・通り名・方面名を採用する。
- `lanes.js` と交差点の接続情報から各進入車線の中心線を逆にたどり、停止線までの距離を基準に矢印、破線から実線への移行、導流帯を配置する。接続先のない車線に直進・右左折を指示しない。規制色、自転車ナビマーク、一方通行は根拠がある区間のみ。
- `road-surfaces.js` には既に補修跡、亀裂、タイヤ痕がある。追加するのは路肩の排水溝、集水桝、マンホール、上下水道工事の細い切り継ぎ。道路方向と横断方向の座標で形を保持し、車輪が通る帯では塗装の縁を局所的に薄くする。遠方では線幅を画素単位で平滑化する。

### B　最優先・歩道と建物の間をつなぐ（01、02、04、10、12、13）

歩道端から建物外周に向けて2 m間隔で線を伸ばし、最初に当たる壁までを店先の奥行きとする。隣接サンプルが同じ壁に当たる区間をまとめ、玄関、搬入口、植栽、設備を置ける範囲に分割する。建物が見つからない場合は水面・鉄道・空地・データ欠落を区別してから扱う。

横断歩道、点字ブロック、段差解消部、建物入口を先に確保する。残る区間に車止め、柵、電源箱、駐輪ラック、街灯を幅と向き込みで配置する。現行の `pavement.js` のタイル模様に加え、乗り入れ部で縁石を下げて舗装材を変える。仮設の通行止め表示と信号を遮らない。

### C　最優先・高架とその影を一緒に生成（03〜06、11、12、14、18、20）

`street-viaducts.js` は指定区間に沿って床版・縦桁・橋脚を反復する。横断する橋、斜交する道路、駅の軌道はH3近傍の道路・鉄道・河川の交差候補から抽出し、上下関係が確認できたものだけ別の軸で組み立てる。交点の角度と幅から必要な桁長を求め、車道・歩道・河川を避けて支持点を選ぶ。置けなければ梁を延ばせるか調査し、支持点がないまま桁を出さない。

近景では支承、横桁、排水管、点検通路、継ぎ目からの雨だれを追加する。中景では桁の凹凸を法線と遮蔽テクスチャに焼き、遠景では輪郭だけを残す。高架下の暗さは床版・建物への上向き遮蔽率で間接光を弱め、既存の太陽影と二重に黒くしない。進入・退出時は露出を緩やかに補間し、前方信号の色と空の階調を維持する。

### D　次点・並木と低木の反復を減らす（07〜09、17）

`landscape.js` の32 m周期と3個の葉塊を基準にした配置を、街区ごとの樹種・植樹間隔・剪定高に変更する。道路の基準方向に固定した乱数で候補を置き、見通し、開口部、電線、隣の樹冠との衝突で間引く。生け垣は連続した帯にして、刈り込み面の微小な高低差と足元の空隙を付ける。近景の葉は房単位の透過板と逆光時の透過光、中景は簡略樹冠、遠景は幹と輪郭を残す。影は幹と樹冠で濃さを変える。

### E　次点・店舗と外壁に奥行きを出す（06、07、09、10、13、15）

`blocks.js` と `frontage-layout.js` にある入口の凹みと庇を生かす。PLATEAU外周から道路側の連続壁を取り、柱位置を間口の分割点にする。用途に応じて店舗、ロビー、搬入口、閉店シャッターを割り当てる。隣の建物まで店舗帯がつながらないよう端部に壁や縦樋を残す。角地は2面で1店舗を共有し、背面は室外機、避難階段、小窓に切り替える。

近景ガラスは視線に応じた反射と、窓の奥の簡易室内を合成する。室内は窓からの視線と仮想箱の交点で棚や天井を描き、全室の立体モデルは作らない。夜は店舗ごとに点灯をまとめ、閉店時は看板も減光する。文字は架空の屋号を使用する。

### F　仕上げ・材質と光の整合（03、05、09、19、20）

1. 建物の簡易外形を近景の影生成に使う。柱脚、縁石、生け垣、庇下には足元の狭い範囲だけ接触影を加える。建物面全体を暗くしない。
2. 雨天は道路横断勾配と排水位置から湿潤度を決め、白線・骨材・金属蓋で反射の粗さを変える。映り込みは空と近傍の光源から先に計算し、画面空間反射は高品質設定でのみ比較する。
3. 夜は街灯と店内の発光を分け、明るい光源にだけ弱いにじみを入れる。路面矢印・信号を読み取れる状態を優先する。薄い霞は既存の距離霧と統合する。

## 試作と判定

|順番|比較方法|合格条件の案|
|---|---|---|
|1　芝01と曙橋09|案内板だけ、路面だけ、両方の3通りを撮る|一般道と高速入口を区別でき、矢印と接続先の矛盾がない|
|2　六本木05・06と大原12|晴天の高架進入前後を同じ速度で走る|構造物が路面を貫通せず、桁に支持点があり、日陰でも信号と路面標示が読める|
|3　神保町10・原宿17|店先、植栽、接触影を個別に切り替える|入口と点字ブロック上の障害物がゼロ。逆方向、再訪、区画境界でも配置が変わらない|
|4　全20地点|昼・夜・雨で同じカメラを再現し、初回と再訪を別に集計|既存の歩道・分離帯監査を通す。新しい構造物には車体と歩行空間の別検査を追加。フレーム時間の95パーセンタイル、描画回数、LRU容量を同一端末で比較する|

生成の単位は道路区間・街区・建物の安定したIDとし、H3で重複取得しても1回だけ描く。3段階LOD・LRUの既存機構に載せ、低負荷設定では反射・葉の透過・影の順に切り替えて負荷を測る。

## 実装後の比較

一般道の直進案内を青に変更した。交差点まで車線幅が保たれる場合に直進矢印と実線を描き、周回ルートの接続部では矢印を省く。側溝、マンホール、点字ブロック、柵、車止めと植栽には道路上の距離を使う。街路樹の枝ぶりと低木の高さ、中央分離帯の切れ目に変化を付けた。

歩道から2 mごとに外側の壁を探し、同じ建物に届いた隣接点の間だけ店先の舗装と影を生成する。近景に袖看板、配管、室外機を追加した。店舗には視点に応じた奥行きと夜間の閉店表現がある。高架下は既存の並走区間から桁、排水管、橋脚の警戒色と路面の陰影を生成する。雨天は路肩と路面のむらに応じて反射の粗さが変わる。

店舗や植栽、排水設備の位置は生成例で、現地の個別設備を実測したものではない。交差する高架の追加、専用右左折車線の実測、画面空間反射、夜景の光のにじみは未実装。特に02・07では沿道に空白が残る。

|地点・順方向|変更前|変更後|
|---|---|---|
|01 第一京浜 1500 m|![変更前01](docs/street-study/01.jpg)|![変更後01](docs/street-after/01.jpg)|
|02 第一京浜 4900 m|![変更前02](docs/street-study/02.jpg)|![変更後02](docs/street-after/02.jpg)|
|03 昭和通り 3800 m|![変更前03](docs/street-study/03.jpg)|![変更後03](docs/street-after/03.jpg)|
|04 昭和通り 4550 m|![変更前04](docs/street-study/04.jpg)|![変更後04](docs/street-after/04.jpg)|
|05 六本木通り 1150 m|![変更前05](docs/street-study/05.jpg)|![変更後05](docs/street-after/05.jpg)|
|06 六本木通り 1500 m|![変更前06](docs/street-study/06.jpg)|![変更後06](docs/street-after/06.jpg)|
|07 青山通り 1300 m|![変更前07](docs/street-study/07.jpg)|![変更後07](docs/street-after/07.jpg)|
|08 青山通り 3450 m|![変更前08](docs/street-study/08.jpg)|![変更後08](docs/street-after/08.jpg)|
|09 靖国通り 1950 m|![変更前09](docs/street-study/09.jpg)|![変更後09](docs/street-after/09.jpg)|
|10 靖国通り 5500 m|![変更前10](docs/street-study/10.jpg)|![変更後10](docs/street-after/10.jpg)|
|11 環七通り 6200 m|![変更前11](docs/street-study/11.jpg)|![変更後11](docs/street-after/11.jpg)|
|12 環七通り 12800 m|![変更前12](docs/street-study/12.jpg)|![変更後12](docs/street-after/12.jpg)|
|13 芝・芝浦ふ頭連絡路 300 m|![変更前13](docs/street-study/13.jpg)|![変更後13](docs/street-after/13.jpg)|
|14 芝・芝浦ふ頭連絡路 1250 m|![変更前14](docs/street-study/14.jpg)|![変更後14](docs/street-after/14.jpg)|
|15 駒沢通り 600 m|![変更前15](docs/street-study/15.jpg)|![変更後15](docs/street-after/15.jpg)|
|16 駒沢通り 1100 m|![変更前16](docs/street-study/16.jpg)|![変更後16](docs/street-after/16.jpg)|
|17 明治通り 3800 m|![変更前17](docs/street-study/17.jpg)|![変更後17](docs/street-after/17.jpg)|
|18 明治通り 5500 m|![変更前18](docs/street-study/18.jpg)|![変更後18](docs/street-after/18.jpg)|
|19 山手通り 13750 m|![変更前19](docs/street-study/19.jpg)|![変更後19](docs/street-after/19.jpg)|
|20 山手通り 12200 m|![変更前20](docs/street-study/20.jpg)|![変更後20](docs/street-after/20.jpg)|

追加の雨天確認は[昭和通りの夜](docs/street-after/03-night-rain.jpg)と[山手通りの昼](docs/street-after/19-rain.jpg)の2地点。全地点の夜間・雨天比較と、実際の歩行経路全体での干渉検査は未実施。

### 計測条件

Chromium・SwiftShader、512×288、車載視点、昼、乾燥。変更前の3397229で再撮影した20枚は上の既存画像と一致した。各地点で建物LODの更新を60回行った後の描画を比較した。設備を240 m四方にまとめ、視野外と800 mより遠い区画を除外した。平均描画回数は149.9から155.7、平均三角形数は327,486から342,123に増えた。
