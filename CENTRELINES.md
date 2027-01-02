# 下道の中心線と建物の照合候補

PLATEAUの道路沿いの抽出対象から、切り取り前のLOD1底面と収録中心線が平面上で1 m以上重なる組を集計。
建物はGML ID単位。中庭の穴、上下関係、建物内通路は区別していない。地図は路線ごとに重なりが最長の区間内を示す。
全区間の実測を意味しない。未収録の建物や23区外は判定できない。

候補がある路線は22路線。延べ5,336件、重複を除くと5,325棟。

|路線|件数|最長の重なり|該当建物のGML ID|
|---|---:|---:|---|
|環七通り (KAN7)|796|[103.7 m](https://maps.gsi.go.jp/#18/35.690146/139.655699/)|bldg_3e89d62c-a998-4b2f-b625-73b2b947dd70|
|環八通り (KAN8)|665|[101.5 m](https://maps.gsi.go.jp/#18/35.633317/139.623175/)|bldg_1aa8deb7-fae0-4081-818f-4d63ff19affb|
|山手通り (YAMA)|437|[81.2 m](https://maps.gsi.go.jp/#18/35.651293/139.698131/)|bldg_f6859348-c4ce-481e-bae1-e4fb9f1a10f5|
|目白通り (MEJI)|383|[77.7 m](https://maps.gsi.go.jp/#18/35.737232/139.667852/)|bldg_adb9dd0f-f926-4f17-b974-206ae202f316|
|川越街道 (KAWA)|360|[68.2 m](https://maps.gsi.go.jp/#18/35.744302/139.702603/)|bldg_f91a237e-f1cf-444f-83bf-c2bbf77f2e85|
|目黒通り (MEGU)|318|[108.5 m](https://maps.gsi.go.jp/#18/35.621491/139.650248/)|bldg_6e87e7b0-4922-4ea9-9f24-b326263aaaa9|
|第一京浜 (KEI1)|283|[122.3 m](https://maps.gsi.go.jp/#18/35.627862/139.738865/)|bldg_83853798-2d19-4233-a924-1bf382b1608d|
|第二京浜 (KEI2)|266|[80.3 m](https://maps.gsi.go.jp/#18/35.622585/139.718399/)|bldg_ed3edb56-8279-4ff8-9bb1-faf434e61a33|
|甲州街道 (KOS)|239|[173.4 m](https://maps.gsi.go.jp/#18/35.688851/139.701153/)|bldg_6a5be1be-eea6-45ce-80cb-5a228581b362|
|玉川通り (TAMA)|224|[53.1 m](https://maps.gsi.go.jp/#18/35.640167/139.667869/)|bldg_bb1d4eee-27ad-42ca-8fae-610c5ccf1f64|
|明治通り (MEIJ)|219|[251.5 m](https://maps.gsi.go.jp/#18/35.661943/139.701665/)|bldg_4f0d9244-2b54-4391-9ed9-fe2908d1ecd8|
|靖国通り (YASU)|200|[85.3 m](https://maps.gsi.go.jp/#18/35.694304/139.751415/)|bldg_9e18d22c-18d0-43d1-9998-425bc632da4a|
|中山道 (NAKA)|191|[80.7 m](https://maps.gsi.go.jp/#18/35.753620/139.708107/)|bldg_88a4263c-eb4d-4c9b-9ed6-446e0d988cda|
|春日通り (KASU)|183|[59.5 m](https://maps.gsi.go.jp/#18/35.717962/139.739289/)|bldg_c6a01a55-ed5a-4acc-a926-b23361bc8912|
|外堀通り (SOTO)|150|[119.5 m](https://maps.gsi.go.jp/#18/35.671689/139.734749/)|bldg_ae32f7bd-9cf7-4640-a07d-b550357c87fd|
|駒沢通り (KOMA)|136|[78.8 m](https://maps.gsi.go.jp/#18/35.637259/139.690727/)|bldg_b683fd2a-7e57-4e3d-8d7d-bd050a5b12e2|
|新宿通り (SHIN)|131|[76.1 m](https://maps.gsi.go.jp/#18/35.689208/139.705465/)|bldg_8f3e65be-f23b-425a-ba44-5ce0516640d8|
|白山通り (HAKU)|91|[70.6 m](https://maps.gsi.go.jp/#18/35.700221/139.756131/)|bldg_8f646c99-0e59-4705-936a-58e5e60aedbd|
|青山通り (AOYA)|29|[140.9 m](https://maps.gsi.go.jp/#18/35.659077/139.703747/)|bldg_9ad5b600-360f-4627-8a89-fca39aad5576|
|六本木通り (ROPP)|16|[47.7 m](https://maps.gsi.go.jp/#18/35.657905/139.704005/)|bldg_d99a8074-5068-42d9-9c82-10e735b6fb08|
|内堀通り (UCHI)|13|[93.9 m](https://maps.gsi.go.jp/#18/35.676055/139.760905/)|bldg_c18c40a7-fd39-40f9-a503-09e3a56215ff|
|昭和通り (SHOWA)|6|[66.8 m](https://maps.gsi.go.jp/#18/35.665928/139.761853/)|bldg_5b7108c8-13e9-47f4-a6ac-18a94da20853|

道路更新時は [PLATEAU再取得手順](BUILDING-REALISM.md#下道のplateau沿道モデル) と同じ生タイルで次を実行。全件のJSONは道路コード、GML ID、重なり長と建物高（m）、重なり部分の緯度・経度の順。
実道と立体交差を照合してから収録経路を修正し、再抽出後に該当IDを確認する。

```sh
python3 audit-centrelines.py "$TILES" > /tmp/centreline-hits.json
python3 centreline-report.py < /tmp/centreline-hits.json > CENTRELINES.md
```
