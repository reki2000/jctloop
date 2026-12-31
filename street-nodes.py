"""Generate street-nodes.json from GSI experimental_bvmap z14 using mapbox-vector-tile 2.
Run python3 street-nodes.py TILE_CACHE after npm run roads.
"""
import collections,json,math,sys,urllib.request
from pathlib import Path
import mapbox_vector_tile as m
from mapbox_vector_tile.Mapbox import vector_tile_pb2 as pb

cache=Path(sys.argv[1])
cache.mkdir(parents=True,exist_ok=True)
roads=json.load(open('data/network.json'))
graph=collections.defaultdict(set)
for x in range(14545,14555):
 for y in range(6444 if 14547<=x<=14552 else 6447,6458):
  tile=cache/f'{x}-{y}'
  if not tile.exists():
   tile.write_bytes(urllib.request.urlopen(f'https://cyberjapandata.gsi.go.jp/xyz/experimental_bvmap/14/{x}/{y}.pbf',timeout=30).read())
  raw=pb.tile()
  raw.ParseFromString(tile.read_bytes())
  layer=pb.tile()
  layer.layers.add().CopyFrom(next(l for l in raw.layers if l.name=='road'))
  data=m.decode(layer.SerializeToString(),default_options={'y_coord_down':True})['road']
  def xy(point):
   u,v=point
   lon=(x+u/data['extent'])*360/16384-319.75
   lat=35.68-math.degrees(math.atan(math.sinh(math.pi*(1-(y+v/data['extent'])/8192))))
   return round(90500*lon,1),round(111000*lat,1)
  for f in data['features']:
   p=f['properties']
   if p['rnkWidth']<2 or p['tollSect'] or p['lvOrder'] or p['rdCtg']==3 or p['ftCode'] not in (2701,2711):continue
   g=f['geometry']
   for path in g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]:
    pts=list(map(xy,path))
    for a,b in zip(pts,pts[1:]):
     if a!=b:graph[a].add(b);graph[b].add(a)
bins=collections.defaultdict(list)
for (x,z),n in graph.items():
 if len(n)>=3:bins[x//50,z//50].append((x,z))
# Optional independent cross-check against the same ground-level GSI network.
# Use the reviewed OSM node, not the projected game station.
if len(sys.argv)==3:
 import osmium
 reviews=json.load(open('signal-review.json'))
 ids={r.get('prefer',r['id']) for r in reviews}
 gaps={}
 for n in osmium.FileProcessor(sys.argv[2],osmium.osm.NODE).with_filter(osmium.filter.IdFilter(ids)):
  x,z=(n.location.lon-139.75)*90500,(35.68-n.location.lat)*111000
  d=min((math.dist((x,z),q) for a in (-1,0,1) for b in (-1,0,1)
         for q in bins[x//50+a,z//50+b]),default=math.inf)
  gaps[n.id]=round(d,1) if d<=25 else None
 for r in reviews:
  r['gsiGap']=gaps[r.get('prefer',r['id'])]
 Path('signal-review.json').write_text('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False) for r in reviews)+'\n]\n')
 sys.exit(0)
out={}
for r in roads:
 code=r['code']
 if code!='RB' and code not in open('tokyo-streets.js').read().split('export const isStreet=')[1].split('].includes')[0].split("'"):continue
 p=r['path']; nodes={}
 for i,(x,z,h) in enumerate(p):
  for a in range(-1,2):
   for b in range(-1,2):
    for u,v in bins[x//50+a,z//50+b]:
     dist=math.hypot(u-x,v-z)
     if dist<23 and dist<nodes.get((u,v),(24,))[0]:nodes[u,v]=(dist,i)
 selected=[]
 for (x,z),(d,i) in sorted(nodes.items(),key=lambda k:(k[1],k[0])):
  m=i*25
  if code=='RB' and 250<m<3650:continue
  if any(abs(m-s[0])<70 for s in selected):continue
  headings=[]
  for u,v in sorted(graph[x,z]):
   if math.dist((u,v),(x,z))<1:continue
   angle=round(math.degrees(math.atan2(v-z,u-x)))
   if all(abs((angle-h+180)%360-180)>15 for h in headings):headings.append(angle)
  if len(headings)<3:continue
  selected.append([m,*headings])
 if selected:out[code]=sorted(selected)
json.dump(out,open('street-nodes.json','w'),separators=(',',':'))
