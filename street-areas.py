"""Clip Tokyo census town polygons to each street. See STREET-AREAS.md."""
import json, sys
from pathlib import Path
import shapefile
from shapely import STRtree, make_valid
from shapely.geometry import shape, LineString

names, polygons = [], []
for ward in range(13101, 13124):
    with shapefile.Reader(str(Path(sys.argv[1])/f'{ward}.zip'), encoding='cp932') as data:
        for feature in data.iterShapeRecords():
            name = feature.record.S_NAME
            if not name or name in ('水面調査区','‐','-'): continue
            names.append(feature.record.CITY_NAME+' '+name)
            polygons.append(make_valid(shape(feature.shape.__geo_interface__)))
tree = STRtree(polygons)
streets = json.loads(Path('street-nodes.json').read_text())
areas = {}
for feature in json.loads(Path('data/roads.geojson').read_text())['features']:
    code = feature['properties']['code']
    if code not in streets: continue
    points = feature['geometry']['coordinates']
    spans = {}
    for i,(a,b) in enumerate(zip(points,points[1:])):
        segment = LineString([a[:2],b[:2]])
        if not segment.length: continue
        for j in tree.query(segment,predicate='intersects'):
            cut = segment.intersection(polygons[j])
            for part in getattr(cut,'geoms',[cut]):
                if part.geom_type!='LineString' or not part.length: continue
                start,end = sorted(round((i+segment.project(p,normalized=True))*25,1) for p in part.boundary.geoms)
                if start < end: spans.setdefault(names[j],[]).append((start,end))
    rows=[]
    for name,pieces in spans.items():
        merged=[]
        for start,end in sorted(pieces):
            if merged and start<=merged[-1][1]: merged[-1][1]=max(end,merged[-1][1])
            else: merged.append([start,end,name])
        rows.extend(merged)
    areas[code]=sorted(rows)
Path('street-areas.json').write_text(json.dumps(areas,ensure_ascii=False,separators=(',',':'))+'\n')
print(len(areas),sum(map(len,areas.values())))
