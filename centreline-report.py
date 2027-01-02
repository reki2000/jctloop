"""Summarise the output of audit-centrelines.py, keeping one map link per street."""
import json
import sys
from collections import defaultdict

roads = {r['code']: r['ja'] for r in json.load(open('data/network.json'))}
rows = json.load(sys.stdin)
groups = defaultdict(list)
for code, gid, length, height, lat, lon in rows:
    groups[code].append((length, gid, lat, lon))
print('# 下道の中心線と建物の照合候補')
print()
print('PLATEAUの道路沿いの抽出対象から、切り取り前のLOD1底面と収録中心線が平面上で1 m以上重なる組を集計。')
print('建物はGML ID単位。中庭の穴、上下関係、建物内通路は区別していない。地図は路線ごとに重なりが最長の区間内を示す。')
print('全区間の実測を意味しない。未収録の建物や23区外は判定できない。')
print()
print(f'候補がある路線は{len(groups)}路線。延べ{len(rows):,}件、重複を除くと{len({r[1] for r in rows}):,}棟。')
print()
print('|路線|件数|最長の重なり|該当建物のGML ID|')
print('|---|---:|---:|---|')
for code, hits in sorted(groups.items(), key=lambda item: -len(item[1])):
    length, gid, lat, lon = max(hits)
    link = f'https://maps.gsi.go.jp/#18/{lat:.6f}/{lon:.6f}/'
    print(f'|{roads[code]} ({code})|{len(hits)}|[{length} m]({link})|{gid}|')
print("""
道路更新時は [PLATEAU再取得手順](BUILDING-REALISM.md#下道のplateau沿道モデル) と同じ生タイルで次を実行。全件のJSONは道路コード、GML ID、重なり長と建物高（m）、重なり部分の緯度・経度の順。
実道と立体交差を照合してから収録経路を修正し、再抽出後に該当IDを確認する。

```sh
python3 audit-centrelines.py "$TILES" > /tmp/centreline-hits.json
python3 centreline-report.py < /tmp/centreline-hits.json > CENTRELINES.md
```""")
