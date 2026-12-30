"""Prepare PLATEAU street rows for pack-plateau.mjs (offline build step).

Run from the repository root with a directory for the downloaded 3D Tiles.
Requires numpy, Shapely 2, pyproj, DracoPy 2 and the Node project dependencies.
"""
import concurrent.futures
import json
import math
from pathlib import Path
import struct
import subprocess
import sys
import urllib.parse
import urllib.request

import DracoPy
import numpy as np
import pyproj
import shapely as sh
from shapely.geometry import box, LineString, Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union

root=Path(sys.argv[1])
root.mkdir(parents=True,exist_ok=True)
codes=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {urban} from './street-profile.js'
import rows from './data/network.json' with {type:'json'}
console.log(JSON.stringify(rows.map(r=>r.code).filter(urban)))
"""]))
roads=[r for r in json.load(open('data/network.json')) if r['code'] in codes]
lines=[LineString([p[:2] for p in r['path']]) for r in roads]
# The catalogue uses both legacy batched models and glTF feature tables.
def tiles():
 catalogue='https://api.plateauview.mlit.go.jp/datacatalog/plateau-datasets'
 datasets=json.load(urllib.request.urlopen(catalogue))['datasets']
 sources={d['city_code']:d['url'] for d in datasets if d['year']==2025 and
          d['id'].endswith('_bldg_lod1') and '13101'<=d['city_code']<='13123'}
 if len(sources)!=23:raise ValueError('Expected 23 Tokyo ward sources')
 bounds=unary_union([l.buffer(125) for l in lines])
 sh.prepare(bounds)
 def visit(node):
  if node.get('children'):
   for child in node['children']:yield from visit(child)
  elif 'content' in node:
   x,y,X,Y=map(math.degrees,node['boundingVolume']['region'][:4])
   if bounds.intersects(box((x-139.75)*90500,(35.68-Y)*111000,(X-139.75)*90500,(35.68-y)*111000)):
    yield node['content']['uri']
 for code,url in sorted(sources.items()):
  for uri in visit(json.load(urllib.request.urlopen(url))['root']):
   name=uri.replace('/','-') if uri.endswith('.glb') else uri.split('/')[-1]
   yield urllib.parse.urljoin(url,uri),root/(code+'-'+name)

def fetch(job):
 url,p=job
 if not p.exists():
  tmp=p.with_suffix('.part')
  subprocess.run(['curl','-fsSL','--retry','2',url,'-o',str(tmp)],check=True)
  tmp.replace(p)
 return p

def load(p):
 b=open(p,'rb').read()
 f,g,h,i=struct.unpack_from('<4I',b,12)
 feat=json.loads(b[28:28+f])
 batch=json.loads(b[28+f+g:28+f+g+h])
 ht=batch["bldg:measuredHeight"]
 if isinstance(ht,dict): batch["bldg:measuredHeight"]=np.frombuffer(b,dtype="<f8",count=feat["BATCH_LENGTH"],offset=28+f+g+h+ht["byteOffset"]).tolist()
 o=28+f+g+h+i
 n=struct.unpack_from('<I',b,o+12)[0]
 gl=json.loads(b[o+20:o+20+n])
 return feat,batch,gl,b[o+28+n:]
def load_glb(p):
 b=p.read_bytes()
 size=struct.unpack_from('<I',b,12)[0]
 g=json.loads(b[20:20+size])
 def view(i):
  v=g['bufferViews'][i]
  start=28+size+v.get('byteOffset',0)
  return b[start:start+v['byteLength']]
 props=g['extensions']['EXT_structural_metadata']['propertyTables'][0]['properties']
 ids=props['gml_id']
 offsets=np.frombuffer(view(ids['stringOffsets']),dtype='<u4')
 values=view(ids['values'])
 names=[values[a:b].decode() for a,b in zip(offsets,offsets[1:])]
 heights=np.frombuffer(view(props['bldg:measuredHeight']['values']),dtype='<f8')
 x,y,z=g['nodes'][0]['translation']
 g['extensions']['CESIUM_RTC']={'center':[x,-z,y]}
 data=g['meshes'][0]['primitives'][0]['extensions']['KHR_draco_mesh_compression']
 return {},{'gml_id':names,'bldg:measuredHeight':heights},g,view(data['bufferView'])
tf=pyproj.Transformer.from_crs(4978,4979,always_xy=True)
area=unary_union([l.buffer(131) for l in lines]);sh.prepare(area)
def coords(v,c):
 x,y,z=v.T
 a,b,h=tf.transform(x+c[0],-z+c[1],y+c[2])
 return np.stack(((a-139.75)*90500,(35.68-b)*111000,h),axis=1)
def extract(p):
 f,t,g,b=load_glb(p) if p.suffix==".glb" else load(p)
 c=g['extensions']['CESIUM_RTC']['center']
 m=DracoPy.decode(b)
 xyz,norm,ids=[a['data'] for a in sorted(m.attributes,key=lambda a:a['unique_id'])]
 ids=ids.ravel().astype(int)
 batches,first=np.unique(ids,return_index=True)
 X=coords(xyz[first].astype(float),c)
 mask=np.zeros(int(ids.max())+1,bool)
 mask[batches]=sh.contains_xy(area,X[:,0],X[:,1])
 up=np.array([c[0],c[2],-c[1]])/6371000
 tri=m.faces
 tri=tri[mask[ids[tri[:,0]]]&((norm[tri[:,0]]*up).sum(axis=1)>.9)]
 if len(tri)==0:return []
 i=ids[tri[:,0]]
 order=np.argsort(i)
 v=coords(xyz[tri[order]].reshape(-1,3).astype(float),c).reshape(-1,3,3)
 polys=sh.polygons(v[:,:,:2])
 rows=[]
 for idx,j,k in zip(*np.unique(i[order],return_index=True,return_counts=True)):
  geom=sh.union_all(polys[j:j+k],grid_size=.1)
  if geom.geom_type=='MultiPolygon':geom=max(geom.geoms,key=lambda q:q.area)
  if geom.geom_type!='Polygon' or geom.area<24:continue
  h=t['bldg:measuredHeight'][idx]
  if not h or h<3 or h>500:continue
  rows.append([t['gml_id'][idx],round(h,1),list(geom.exterior.coords)])
 return rows
segments=[(r['code'],LineString([a,b])) for r,l in zip(roads,lines) for a,b in zip(l.coords,list(l.coords)[1:]) if a!=b]
tree=sh.STRtree([s for _,s in segments])
def clip(row):
 id,h,coords=row
 p=Polygon(coords)
 if not p.is_valid:return
 mid=p.centroid
 i=tree.nearest(mid)
 if tree.geometries[i].distance(mid)>90:return
 candidates=tree.query(p,predicate='dwithin',distance=23)
 if len(candidates):
  cut=sh.union_all([tree.geometries[i].buffer(22,quad_segs=4) for i in candidates])
  p=p.difference(cut)
  if p.geom_type=='MultiPolygon':p=max(p.geoms,key=lambda q:q.area)
 if p.geom_type!='Polygon' or p.area<24 or p.buffer(-1.35).is_empty:return
 p=sh.set_precision(p.simplify(.45),.1)
 if p.geom_type!='Polygon' or p.is_empty:return
 mid=p.centroid
 code,seg=segments[tree.nearest(mid)]
 front=seg.interpolate(seg.project(mid))
 x,z=round(mid.x*10),round(mid.y*10)
 return [code,round(h*10),x,z,round(front.x*10)-x,round(front.y*10)-z,*[c for a,b in list(orient(p).exterior.coords)[:-1] for c in (round(a*10)-x,round(b*10)-z)]]

def prepare(p):
 out=p.with_suffix('.rows')
 if out.exists():return
 rows={}
 for raw in extract(p):
  shape=clip(raw)
  if shape:rows[raw[0]]=shape
 out.write_text(json.dumps(rows))

if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(5) as workers:
  for tile in workers.map(fetch,list(tiles())):prepare(tile)
