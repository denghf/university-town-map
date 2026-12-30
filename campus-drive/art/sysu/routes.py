"""Node the public paths, campus roads and lanes in a local metric projection.
When roads intersect in plan but not in height they receive separate vertices.
Uses the two existing local data sets. No online router, keys or location calls.
"""
import json, math, subprocess
from pathlib import Path
from shapely.geometry import LineString,Point,Polygon,box
from shapely.ops import unary_union
from shapely import STRtree

root = Path(__file__).resolve().parents[2]
from north_plan import generate as make_north
make_north()
from geography_plan import generate as make_geo
make_geo()
from riverside_plan import generate as make_riverside
make_riverside()
from computing_plan import generate as make_computing
make_computing()
from conference_plan import generate as make_conference
make_conference()
from mingde_service import generate as make_services
make_services()
from lan_plan import generate as make_lan
make_lan()
from business_plan import generate as make_business
make_business()
from south_science import generate as make_south
make_south()
from environment_plan import generate as make_environment
make_environment()
from walkway import generate
generate()
east=json.loads((root/'data/sysu.json').read_text())
gdut=json.loads((root/'data/map.json').read_text())
town=json.loads(subprocess.check_output(['node','--input-type=module','-e',
 "import region from './src/regionData.js'; console.log(JSON.stringify({roads:region.roads,paths:region.paths}))"],cwd=root))
deck=east['crossing']
cut=unary_union([LineString(q['p']) for q in east['streets'] if q.get('ramp')])
from woodland import height_at
def grade(x,z,a,b,lower=False):
    if lower:
        q=(z-deck['z'])*deck['dx']-(x-deck['x'])*deck['dz']
        if deck['lo']<=q<deck['hi']:
            j=math.floor(q)-deck['lo'];t=q-math.floor(q)
            return (1-t)*deck['rows'][j][2]+t*deck['rows'][j+1][2]
    if abs(z+815)<19 and abs(x+259)<82 and abs(a)>.88:
        u=min(1,(82-abs(x+259))/56)
        return 5.72*u*u*(3-2*u)
    if -1168<x<-620 and -4100<z<-2997:return height_at(east['woods'],x,z)
    return 0

roads=[LineString(q['p']) for q in east['streets']+gdut['roads'] if q['w']>=3.4]
paths=[LineString(q['p']) for q in east['walks'] if not (q.get('bridge') and q['p'][0][1]>-3400 and q['p'][0][0]>-630)]
paths.extend(LineString(p) for p in gdut['paths'] if len(p)>=2)
extent=box(-3290,-4500,2120,795)
for w,h,p in town['roads']:
    if h or len(p)<4:continue
    line=LineString(list(zip(p[::2],p[1::2])))
    if line.intersects(extent):roads.append(line)
for p in town['paths']:
    if len(p)>3:paths.append(LineString(list(zip(p[::2],p[1::2]))))
links=json.loads(subprocess.check_output(['node','--input-type=module','-e',
 "import {indoorLinks} from './src/sysu/rooms.js'; console.log(JSON.stringify(indoorLinks))"],cwd=root))
# Only connect the outdoor segment. Do not create shortcuts through walls
# where a projected route crosses a ground-level path.
for link in links:
 if any(abs(p[2])>.04 for p in link[:2]):continue
 if not any(Polygon(b['p'],b['holes']).contains(Point(*link[0][:2])) for b in east['buildings'] if b['kind']!='link'):
   paths.append(LineString([p[:2] for p in link[:2]]))
tree=STRtree(roads)
graph=unary_union(roads+paths)
pts={}
edges={}
def node(x,z,y):
    k=(round(x*10),round(z*10),round(y*10))
    return pts.setdefault(k,len(pts))
def edge(a,b,t):
    if a==b:return
    k=min(a,b),max(a,b)
    edges[k]=min(t,edges.get(k,t))
def run(p,q,kind,bridge=0):
    x,z=p;u,v=q
    d=math.hypot(u-x,v-z)
    if d<.01:return
    lower=-943<x<-720 and -3270<z<-3000 and cut.distance(Point((x+u)*.5,(z+v)*.5))<.042
    grove=kind==1 and any(abs(x-row['x'])<139 and abs(z-row['z'])<119 for row in east['woods'])
    n=math.ceil(d/(1.558 if grove else 2.25 if lower else 4.4 if bridge else (9 if -1400<x<40 and z<-2540 else 14)))
    prev=None
    for i in range(n+1):
        t=i/n
        X=x+t*(u-x);Z=z+t*(v-z)
        y=grade(X,Z,(u-x)/d,(v-z)/d,lower)
        if bridge:y=(min(1,t*1.18) if bridge==1 else min(1,(1-t)*1.17) if bridge==3 else 1)*6.2
        m=node(X,Z,y)
        if prev is not None:edge(prev,m,kind)
        prev=m
for line in graph.geoms:
    if not line.intersects(extent):continue
    points=list(line.coords)
    pt=line.interpolate(.5,normalized=True)
    kind=0 if tree.geometries[tree.nearest(pt)].distance(pt)<.04 else 1
    for p,q in zip(points,points[1:]):run(p,q,kind)
for i,(p,q) in enumerate(zip(east['skywalk'],east['skywalk'][1:]),1):run(p,q,2,i)
# Join small snapped-line gaps and missing footpath links at entries.
# The runner tests suggested links against the actual game collisions.
nodes=list(pts)
valence=[[0,0] for _ in nodes]
for (a,b),kind in edges.items():
    for i in [a,b]:
        if kind==0:valence[i][0]+=1
        valence[i][1]+=1
spots=[Point(x/10,z/10) for x,z,y in nodes]
near=STRtree(spots)
for i,point in enumerate(spots):
    if abs(nodes[i][2])>1:continue
    for mode in [0,1]:
        if valence[i][mode]!=1:continue
        reach=14.5 if mode==0 else 18
        candidates=[]
        for j in near.query(point.buffer(reach,quad_segs=2)):
            j=int(j)
            if abs(nodes[j][2])>1 or i==j or valence[j][mode]==0 or (min(i,j),max(i,j)) in edges:continue
            d=point.distance(spots[j])
            if .1<=d<=reach:candidates.append((d,j))
        for d,j in sorted(candidates)[:6]:edge(i,j,3+mode)
# Type 5 links are local interior walkways and stairs. Subdivide every
# two metres before running the same collision check as the public paths.
for link in links:
    for p,q in zip(link,link[1:]):
        steps=math.ceil(math.dist(p,q)/1.9)
        prev=node(*p)
        for j in range(1,steps+1):
            cur=node(*(a+(b-a)*j/steps for a,b in zip(p,q)))
            edge(prev,cur,5)
            prev=cur
nodes=list(pts)
cache=root/'.cache'
cache.mkdir(exist_ok=True)
(cache/'segments.json').write_text(json.dumps([nodes,[[a,b,t] for (a,b),t in edges.items()]],separators=(',',':')))
print('Source survey',len(nodes),'points',len(edges),'segments')
