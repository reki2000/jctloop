"""Regenerate the street strips with mapbox-vector-tile 2 and Shapely 2.
GSI experimental_bvmap building layer, zoom 14. Cache tiles outside the repo.
"""
import json,math,sys,urllib.request
from pathlib import Path
import mapbox_vector_tile as m
from shapely.geometry import Polygon,LineString,box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from shapely import STRtree
from building_clearance import road_fragment
import street_corridors

cache=Path(sys.argv[1])
cache.mkdir(parents=True,exist_ok=True)
profiles=street_corridors.profiles()
roads={code:LineString([(x,z) for x,z,_ in profiles[code]]) for code in ['ROPP','SHOWA','SHIBA']}
region=unary_union(list(roads.values())).buffer(105)
def xy(a,b):
 return ((a/16384*360-319.75)*90500,(35.68-math.degrees(math.atan(math.sinh(math.pi*(1-b/8192)))))*111000)
out=[]
for a in range(14548,14556):
 for b in range(6449,6457):
  if not box(*xy(a,b),*xy(a+1,b+1)).intersects(region):continue
  print(a,b,flush=True)
  tile=cache/f'{a}-{b}'
  if not tile.exists():
   tile.write_bytes(urllib.request.urlopen(f'https://cyberjapandata.gsi.go.jp/xyz/experimental_bvmap/14/{a}/{b}.pbf',timeout=30).read())
  layer=m.decode(tile.read_bytes(),default_options={'y_coord_down':True})['building']
  for f in layer['features']:
   g=f['geometry']
   if g['type']!='Polygon':continue
   p=Polygon([xy(a+i/layer['extent'],b+j/layer['extent']) for i,j in g['coordinates'][0]]).buffer(0)
   if p.geom_type=='Polygon' and p.area>18 and region.contains(p.centroid):out.append(p)
# Remove duplicate fragments in tile margins. Reserve space for the game's
# two carriageways and pavements in either driving direction.
towers=json.load(open('data/towers.json'))
sites=[box(x-w/2,z-l/2,x+w/2,z+l/2) for x,z,w,l,h in towers]
tree=STRtree(sites)
seen={}
rows={k:[] for k in roads}
corridors={code:unary_union([seg.buffer(w) for seg,w in street_corridors.segments(profiles[code])]) for code in roads}
for p in sorted(out,key=lambda p:-p.area):
 key=min(roads,key=lambda k:roads[k].distance(p.centroid))
 line=roads[key]
 if line.distance(p.centroid)>90:continue
 x,z=p.centroid.coords[0]
 cell=int(x//100),int(z//100)
 if any(q.intersection(p).area>.35*p.area for i in range(-1,2) for j in range(-1,2) for q in seen.get((cell[0]+i,cell[1]+j),[])):continue
 seen.setdefault(cell,[]).append(p)
 # Match a simplified tower by overlap. Unmatched buildings have no measured height.
 score,i=max([(p.intersection(sites[i]).area/p.union(sites[i]).area,i) for i in tree.query(p)],default=(0,None))
 height=towers[i][4] if score>.28 else 0
 shape=p.difference(corridors[key]).simplify(.65)
 if shape.is_empty:continue
 if shape.geom_type=='MultiPolygon':shape=max(shape.geoms,key=lambda q:q.area)
 if shape.geom_type!='Polygon' or shape.area<24 or shape.buffer(-1.4).is_empty:continue
 if corridors[key].intersects(p) and road_fragment(p,shape,height):continue
 ring=list(orient(shape).exterior.coords)[:-1]
 rows[key].append([height,*[v for x,z in ring for v in (round(139.75+x/90500,6),round(35.68-z/111000,6))]])
print({k:(len(v),sum(bool(r[0]) for r in v)) for k,v in rows.items()})
Path('street-footprints.json').write_text(json.dumps(rows,separators=(',',':'))+'\n')
