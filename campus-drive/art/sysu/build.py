"""Rebuild the East Campus layers from an offline OSM snapshot.
© OpenStreetMap contributors, ODbL 1.0. Project axes and metres match GDUT.
Run with Shapely 2, Python 3.9+ and Node 22 from campus-drive.
"""
from pathlib import Path
import collections, json, math, random, subprocess
from shapely import make_valid, prepare
from shapely.geometry import Polygon, LineString as L, Point as P, box
from shapely.geometry.polygon import orient
from shapely.ops import polygonize, unary_union, nearest_points
from survey import ways, rels, pois
from entries import entrances
from directory import apply_record
from boundary import portals, perimeter
from crossing import underpass
from public_life import transport, trails
from amenities import layout, tree_wells, lay_aprons
from public_space import beds, residence_walks, accessible_paths, paving

root = Path(__file__).resolve().parents[2]
rng = random.Random(20261229)
old = json.loads(subprocess.check_output(['node','--input-type=module','-e',
    "import map from './src/sysu/originalRegion.js'; console.log(JSON.stringify(map))"],cwd=root))
def parts(g, typ='Polygon'):
    if g.is_empty: return
    if g.geom_type==typ: yield g
    elif hasattr(g, 'geoms'):
        for i in g.geoms: yield from parts(i,typ)
def poly(key):
    if key in ways: return make_valid(Polygon(ways[key][1]))
    pairs=rels[key][1]
    def rings(label):return unary_union(list(polygonize([L(ways[k][1]) for k,r in pairs if r==label and k in ways])))
    return rings('outer').difference(rings('inner'))
def coords(line,close=False):
    xy=[]
    for x,z in line.coords:
        p=[round(x,2),round(z,2)]
        if not xy or xy[-1]!=p: xy.append(p)
    if close and xy and xy[0]==xy[-1]: xy.pop()
    return xy
def shape(p):
    q=orient(p,sign=-1)
    return dict(p=coords(q.exterior,True),holes=[coords(h,True) for h in q.interiors if Polygon(h).area>.05])
def shapes(geom,tol=0.10):
    return [shape(i) for i in parts(geom.simplify(tol)) if i.area>.1]
def kerb_shapes(g):
    # A 0.18 m border around a 300 m block may have no stable horizontal
    # bridge for the ear cutter. Two open strips preserve both edges. The
    # browser area comparison in tests/surfaces.mjs guards against filled plots.
    out=[]
    for obj in parts(g.simplify(.048)):
        if obj.area<=.1:continue
        if len(obj.interiors)!=1:
            out.append(shape(obj))
            continue
        x0,y0,x1,y1=obj.bounds
        a,b,c,d=obj.interiors[0].bounds
        y=round((b+d)*.5,2)
        for rect in [box(x0-1,y0-1,x1+1,y),box(x0-1,y,x1+1,y1+1)]:
            out.extend(shape(p) for p in parts(obj.intersection(rect)) if p.area>.01)
    return out
def flat(ring):return [n for p in ring for n in p]
def unflat(seq):return list(zip(seq[::2],seq[1::2]))
def bounds(g):return [round(n,2) for n in g.bounds]
def fromshape(g):return Polygon(g['p'], g.get('holes',[]))
def center(g):return [round(g.centroid.x,2),round(g.centroid.y,2)]
def geo(k):return poly(str(k))
territory=geo(13970366)
assert 985000<territory.area<1100000 and len(territory.geoms)==2
zone=territory.buffer(1.2)
water_ids=[19157639,19159565,19159889]
wet=unary_union([geo(i) for i in water_ids]).intersection(territory.buffer(3))
import business_site
import mingde_service
wet=business_site.promenade(wet)
print('Map',bounds(territory),round(territory.area),'water',round(wet.area))
buildings=[]; courts=[]; lawns=[]; spans=[]; routes=[]; sidewalk=[]; traces=[]
aliases={
'1387973422':'综合训练馆','1387973436':'体育馆','1388478306':'南实验楼A座','1388478307':'南实验楼B座',
'1388478308':'南实验楼C座','1388137571':'兰园3号楼','1388144102':'兰园5号楼B座','19150548':'东校园图书馆',
'1388478313':'传播与设计学院','1387922851':'学生活动中心','1387922852':'校医院门诊部',
'19151653':'兰园6号楼','19151464':'兰园1号楼A座','19151465':'兰园1号楼B座','11576416':'兰园2号楼',
'11576417':'兰园3号楼实验区','1388144104':'国家超级计算广州中心','1387338453':'教学区南门岗亭',
'1388507280':'环科大楼','1387983600':'东田径场看台'}
# Broad campus-facing names follow the current university directory. Some OSM
# labels predate the change to garden numbers. Keep the original as a synonym.
for k,(t,p) in [*ways.items(),*rels.items()]:
    b=t.get('building') or t.get('proposed:building')
    if not b and not t.get('sport') and not t.get('landuse')=='grass' and not t.get('man_made')=='bridge': continue
    if k in ways and (len(p)<4 or p[0]!=p[-1]):continue
    g=poly(k)
    if g.is_empty or not territory.contains(g.representative_point()): continue
    if b and b!='roof':
        if g.area<8: continue
        n=aliases.get(k,t.get('name',''))
        category='hall'
        if b=='dormitory':category='dorm'
        elif b=='bridge':category='link'
        elif b=='grandstand':category='stand'
        elif k=='19150548':category='library'
        elif k=='1387973436':category='gym'
        elif k=='1387973422':category='pool'
        elif k=='1387338453':category='booth'
        elif k in ('1387823528','1387819180'):category='dining'
        elif k.startswith('13880557'):category='class'
        elif k in ('1388410636','7790088'):category='admin'
        elif k in ('1388144104','19151464','19151465','1388144102','11576416','11576417','19151653','19150549','1388137570','1388137571'):category='research'
        elif '实验' in n or '环科' in n:category='lab'
        elif '工学院楼' in n:category='engineering'
        elif '北学院' in n:category='north'
        f=int(t.get('building:levels',{'stand':'2','pool':'2','booth':'1'}.get(category,'4')))
        h=round(float(t.get('height') or {'library':32.8,'gym':21.6,'pool':8.8,'stand':10.4,'dining':17.4}.get(category,f*(3.18 if category=='dorm' else 3.95)+.65)),2)
        for q in parts(g):
            if q.area<8:continue
            row=dict(id=k,name=n,kind=category,floors=f,height=h,c=center(q),bounds=bounds(q),**shape(q.simplify(.075)))
            if k=='1387922834':
                # The open light wells of Gezhi 3 are estimates based on the
                # four roof bays visible in the 2025 residential aerial.
                # Keep the entire surveyed outside boundary and public door.
                a,z0=row['p'][6];b,z1=row['p'][7]
                alpha=math.atan2(z1-z0,b-a)
                def at(u,v):
                    s,t=u+62.5,v-40.24
                    return [round(a+s*math.cos(alpha)-t*math.sin(alpha),2),round(z0+s*math.sin(alpha)+t*math.cos(alpha),2)]
                for u in [-34.52,34.61]:
                    for v in [-24.84,24.92]:
                        r=[at(u+x,v+z) for x,z in [(-15.59,-4.09),(15.59,-4.09),(16.07,-3.61),(16.07,3.61),(15.59,4.09),(-15.59,4.09),(-16.07,3.61),(-16.07,-3.61)]]
                        assert q.contains(Polygon(r).buffer(3.9))
                        row['holes'].append(r)
                row['estimatedCourts']=4
            if t.get('name') and t.get('name')!=n:row['alias']=t['name']
            if t.get('proposed:building'):row['proposed']=True
            if t.get('ref'):row['ref']=t['ref']
            buildings.append(apply_record(row))
    elif t.get('sport') and t['sport']!='swimming':
        for q in parts(g):
            if q.area>40 and t.get('leisure')=='pitch':courts.append(dict(sport=t['sport'],id=k,c=center(q),bounds=bounds(q),**shape(q)))
    elif t.get('landuse')=='grass':lawns.extend(shapes(g))
    elif t.get('man_made')=='bridge' and k!='1387990368':spans.extend(shapes(g))
# The official visitor map and the municipal plan show a connecting volume
# omitted from the older OSM footprints of the two Lan 1 wings. The large
# south-facing notch is preserved. The open undercroft is interpretive.
gallery=Polygon([(-325.438,-4221.675),(-294.971,-4221.675),(-294.971,-4205.654),
    (-302.235,-4205.654),(-311.74,-4197.191),(-325.438,-4197.191)])
buildings.append(dict(id='lan-1-link',name='',kind='link',floors=3,height=19.67,
    c=center(gallery),bounds=bounds(gallery),**shape(gallery),plan='A-1',inferred=1))
# The pool roof and the two outdoor running tracks are separate semantic surfaces.
# T-2. The 2026 plan shows two sets of ten 2.5 m lanes. Retain the
# OSM centres and way IDs, replacing the earlier eight-lane widths.
pools=[]
for k in [1387973420,1387973421]:
    x,z=center(geo(k))
    bath=box(x-12.5,z-25,x+12.5,z+25)
    pools.append(dict(**shape(bath),c=[x,z],bounds=bounds(bath),id=str(k),lanes=10,level=2))
tracks=[dict(**shape(geo(k)), c=center(geo(k)),bounds=bounds(geo(k)),id=str(k)) for k in [19149443,19149546]]
solids=unary_union([fromshape(b) for b in buildings if b['kind']!='link'])
def route(points,width,name='',key='',bridge=False,foot=False,tunnel=False,extra=False):
    line=L(points)
    if line.length<.3:return
    r=dict(p=coords(line.simplify(.08)),w=width)
    if name:r['name']=name
    if key:r['id']=key
    if bridge:r['bridge']=1
    if tunnel:r['tunnel']=1
    if extra:r['inferred']=1
    if foot:sidewalk.append(r)
    else:routes.append(r)
def path(points,w=3.3,**kw):route(points,w,foot=True,extra=True,**kw)
def road(points,w=7.8,**kw):route(points,w,extra=True,**kw)
roadmask=unary_union([territory.buffer(2),geo(1387990368).buffer(.25)])
for k,(t,p) in ways.items():
    h=t.get('highway')
    if h not in ('footway','steps','service','pedestrian','residential','cycleway','path') or t.get('area')=='yes' or len(p)<2:continue
    l=L(p)
    if not roadmask.intersects(l):continue
    foot=h in ('footway','steps','pedestrian','cycleway','path')
    if not foot and not territory.intersects(l):continue
    bridge=bool(t.get('bridge'))
    tunnel=bool(t.get('tunnel'))
    name=t.get('name','')
    w=4.0 if foot else (5.3 if t.get('oneway')=='yes' else 7.6)
    if name=='逸仙大道':w=8.4
    if k in ('1387129837','1454804394','1551641573','1454804395','1454804397','1485666018'):w=9
    if k in ('1388060439','1388060440'):w=4.5
    if k in ('1387922844','1387922845','1387922840','1387922841','1387922839','1387922842'):w=5.35
    if k in ('1388426355',):continue
    for segment in parts(l if tunnel else l.intersection(territory.buffer(24)),'LineString'):
        route(segment.coords,w,name,k,bridge,foot,tunnel)
# Supplement the paths omitted by OSM using the public campus map and known
# door alignments. These are game routes, never presented as public access.
path([(-490.5,-4201),(-490.5,-4147),(-490.5,-4098),(-490.5,-4030)],5.25)
path([(-540,-3962),(-435,-3962)],7.6)
path([(-554,-3890),(-438,-3890),(-424,-3890)],9)
path([(-541,-3754),(-435,-3754)],12)
path([(-541,-4031),(-541,-3962)],4)
path([(-438,-3962),(-438,-3754)],5)
for x in [-514.9,-464.7,-541,-438]:
    path([(x,-3755),(x,-3736)],4.4)
path([(-548,-3746),(-438,-3746)],15.2)
path([(-461,-3888),(-461,-3754)],3.3)
path([(-436,-3891),(-424,-3891)],4)
for z in [-3954.19,-3911.29,-3868.24,-3825.18,-3782.19]:
    path([(-439,z),(-410.19,z)],3.5)
for z in [-3942.56,-3899.97,-3856.57,-3813.44]:
    path([(-438,z),(-343,z)],2.84)
path([(-544,-3749),(-544,-3591)],5)
path([(-435,-3750),(-435,-3594)],5)
path([(-550,-3623),(-436,-3623)],4)
path([(-489,-3635.1),(-489,-3545)],6)
path([(-736,-3482),(-533,-3482)],5.3)
path([(-738,-3422),(-652,-3422),(-648,-3414),(-534,-3414)],2.95)
path([(-536,-3586),(-387,-3586)],5)
path([(-450,-3587),(-450,-3424)],4.8)
path([(-731,-3485),(-732,-3355)],5)
path([(-654,-3479),(-654,-3382)],4)
path([(-562,-3983),(-544,-3960),(-554,-3931)],3.8)
path([(-637,-3784),(-624,-3769),(-598,-3763),(-566,-3761),(-554,-3773),(-548,-3814)],3.2)
path([(-864,-3654),(-906,-3620),(-965,-3576),(-1026,-3526),(-1092,-3474)],3)
path([(-847,-3680),(-787,-3726),(-731,-3770),(-696,-3798),(-682,-3827)],3,name="林带预留一")
path([(-681,-3755),(-704,-3782)],3.5,name="林带预留二")
path([(-667.4,-3548),(-667.4,-3563),(-649,-3575),(-621,-3582)],4.3)
# Pedestrian overpass with two 25 m ramp runs. No pedestrian intersection
# with the ring road below. Endpoints must meet the paths on their own side.
overpass=[[-579.61,-3397.66],[-608.02,-3385.57],[-580.44,-3320.09],[-604.47,-3308.78]]
path([(-579.61,-3397.66),(-584.2,-3382),(-587,-3373)],4.8)
path([(-587,-3373),(-548,-3390),(-541.59,-3402),(-541.59,-3405.5)],4)
path([(-541.60,-3408.59),(-541.6,-3414),(-578,-3414)],4.6)
residence_walks(path)
from west_paths import west_paths
west_paths(path,road)
from south_walks import southern
southern(path)
business_site.perimeter(path)
path([(-317.14,-4181.03),(-315.44,-4191.04),(-315.22,-4201.84),
      (-314.19,-4213.25),(-312.99,-4222.53),(-303.33,-4230.41),
      (-300.92,-4240.28),(-301.71,-4257.749),(-294.28,-4269.32),
      (-271.39,-4271.37),(-242.19,-4273.21),(-222.84,-4272.38),
      (-207.567,-4270.612),(-206.534,-4252.79)],3.292)
# December 2026. The published works notice closes the west end of
# Beigang Village Street. Model the closed area with hoarding rather than
# letting navigation lead to the former temporary buildings.
sites=unary_union([fromshape(q) for q in buildings if q['kind']=='works'])
lots=Polygon([(-835,-2883),(-738,-2974),(-708,-2941),(-681,-2944),
              (-669,-2939),(-640,-2908),(-602,-2851),(-717,-2765),
              (-777,-2810),(-815,-2857)])
west=next(q for q in routes if q.get('id')=='1387147924')
changes=next(q for q in routes if q.get('id')=='1387825389')
west['p']=west['p'][8:]
routes.remove(changes)
active=unary_union([L(q['p']).buffer(q['w']*.5+1.13) for q in routes])
lots=lots.difference(active).simplify(.261)
assert sites.difference(lots).area<.1
works=[shape(q) for q in parts(lots) if q.area>20]
cranes=[[-708.2,-2851.4,33.6,.594,44],[-778.4,-2923.1,24.6,.689,31.5]]
assert all(lots.contains(P(x,z).buffer(2.8)) for x,z,*_ in cranes)
assert not sites.intersects(P(cranes[0][0],cranes[0][1]).buffer(1.7))
print('works',round(lots.area),[len(b['p']) for b in works])
# A pedestrian link skirting the work fence to the garden road.
path([(-709,-2766.5),(-659.01,-2803.22),(-608.12,-2840.62),(-583.94,-2858.68)],3.38)
# On-site landing clearings are fictional, chosen for rotor clearance.
pads=[dict(name='中大中轴草坪',x=-489.7,z=-3996,angle=3.141593),dict(name='中大西田径场',x=-798,z=-3361,angle=.92),dict(name='中大东田径场',x=-301,z=-3540,angle=-.83)]
gate=geo(1387129833)
# Preserve the grade of the city streets and cut the actual ramp openings.
crossing,mouths,visibleStreet=underpass(routes)
# Reduce all old summary layers overlapping this site, even at the Z=-3600
# seam. Other universities retain their original trajectories and meshes.
remove={}; replacements=[]
for key in ['buildings','infill','roads','plots']:
    idx=[]
    for i,o in enumerate(old[key]):
        if key=='infill':
            x,z,w,d=o[:4];g=box(x-w/2,z-d/2,x+w/2,z+d/2)
        elif key=='roads':
            g=L(unflat(o[2]))
            if not g.intersects(zone):continue
            if o[0]>=10 and not territory.contains(g.interpolate(.5,normalized=True)):continue
            idx.append(i)
            for s in parts(g.difference(territory.buffer(.2)),'LineString'):
                if s.length>1:replacements.append([o[0],o[1],flat(coords(s))])
            continue
        else:
            ps=unflat(o[-1])
            if len(ps)<3: continue
            g=Polygon(ps).buffer(0)
        if not g.is_empty and zone.intersects(g) and (zone.contains(g.representative_point()) or (key!='plots' and zone.intersection(g).area>.2*g.area)):idx.append(i)
    remove[key]=idx
rest=[];remove['water']=[]
for i,loops in enumerate(old['water']):
    g=Polygon(unflat(loops[0]),[unflat(h) for h in loops[1:]]).buffer(0)
    if not g.intersects(zone):continue
    remove['water'].append(i)
    rest.extend(parts(g.difference(zone)))
patches=shapes(unary_union([wet,*rest]),.21)
waterPatch=[[flat(r['p']),*[flat(h) for h in r['holes']]] for r in patches]
courtArea=unary_union([fromshape(q) for q in courts]+[Polygon(t['p']) for t in tracks])
sidewalk=accessible_paths(sidewalk,solids,lots,courtArea,wet,unary_union([fromshape(g) for g in spans]))
# Surface boundaries are polygons, so junctions have no overlapping sheets.
# Build continuous roads, kerbs, paved promenades and plaza inlays separately.
street=unary_union([L(r['p']).buffer(r['w']/2,quad_segs=3) for r in routes])
import woodland
wood_paths=woodland.walks()
wood_bridge=next(q for q in wood_paths if q['name']=='月影坡人行桥')
wood_bridge['bridge']=1
sidewalk.append(wood_bridge)
sidewalkMap=unary_union([L(r['p']).buffer(r['w']/2,quad_segs=3) for r in sidewalk])
bridges=unary_union([fromshape(g) for g in spans]+[L(r['p']).buffer(r['w']/2+1.1,quad_segs=2) for r in routes+sidewalk if r.get('bridge')])
bridgeWet=wet.intersection(street.buffer(.65).union(sidewalkMap.buffer(.35)))
bridges=bridges.union(bridgeWet)
# The on-campus water runs below the road decks as a separate surface.
# Keep the combined edge in waterPatch for vehicle and pedestrian bounds.
river=shapes(wet,.14)
channel=unary_union([fromshape(q) for q in river])
cutWater=shapes(unary_union(rest).difference(bridges.buffer(-.04)).difference(channel),.059)
waterView=[[flat(r['p']),*[flat(h) for h in r['holes']]] for r in cutWater]
bankRails=[]
walkCar=street.union(sidewalkMap)
for q in parts(bridges.boundary.intersection(wet.buffer(-.18)).difference(walkCar.buffer(.11)),'LineString'):
    if q.length<2.1:continue
    bankRails.append(coords(q.simplify(.09)))
court5=Polygon([(-281.14,-4063.02),(-219.76,-4063.28),(-226.152,-4036.31),(-242.914,-4039.316),(-268.846,-4042.333),(-282.31,-4051.14)])
plazas=unary_union([court5,box(-509,-4156,-472,-4152),box(-545,-3765,-434,-3720),
        box(-542,-3627,-435,-3611),box(-525,-3583,-454,-3543),box(-696,-3560,-640,-3547),P(-489.67,-3933.6).buffer(8.2)])
pedWall=solids.union(lots).buffer(.1,quad_segs=2)
gardens=beds()
promenade=paving(territory,plazas,gardens,street,sidewalkMap,solids,pedWall,wet,bridges,courtArea)
print('Walkable pavement before entries',round(promenade.area),'sqm')
keepclear=unary_union([wet.buffer(1),solids.buffer(2),street.buffer(1.25),sidewalkMap.buffer(.65),courtArea.buffer(2),L(overpass).buffer(5),bridges,
    lots.buffer(1.73),box(-507,-3588,-473,-3540),box(-677,-3564,-656,-3545),
    box(-537,-3766,-442,-3716),box(-520,-4176,-460,-4025),box(-501,-4031,-479,-3763),
    *[P(p['x'],p['z']).buffer(14) for p in pads]])
plant=territory.buffer(-2).difference(keepclear)
# Only garden beds or specific street-tree well positions permit planting.
forest=plant.difference(promenade.buffer(.73,quad_segs=2))
prepare(forest)
prepare(plant)
trees=[];treecells=collections.defaultdict(list)
def tree(x,z,size=9,typ=None,regular=0,dist=5.2):
    if not plant.contains(P(x,z)):return False
    i,j=math.floor(x/10),math.floor(z/10)
    for a in range(i-1,i+2):
        for b in range(j-1,j+2):
            if any((x-X)**2+(z-Z)**2<dist**2 for X,Z in treecells[a,b]):return False
    treecells[i,j].append((x,z))
    trees.append([round(x,2),round(z,2),typ if typ!=None else rng.choice([0,1,2,4,5]),round(size,2),regular])
    return True
for x in [-521,-508.6,-470.3,-458,-536,-443]:
    for z in range(-4020,-3764,9):tree(x,z,rng.uniform(9.2,12.6),3 if x in (-521,-458) else 1,1)
for x in [-523,-455]:
    for z in range(-4135,-4060,9): tree(x,z,10.5,3,1)
lights=[];seats=[]
for i,r in enumerate(routes):
    l=L(r['p'])
    if r.get('bridge') or r.get('tunnel'):continue
    typ=rng.choice([0,1,2,4,5])
    for j in range(6,int(l.length)-3,9):
        x,z=l.interpolate(j).coords[0]
        a,b=l.interpolate(j+1).coords[0]
        m=math.hypot(a-x,b-z)
        if m<.1:continue
        u,v=(a-x)/m,(b-z)/m
        for side in [-1,1]:
            width=side*(r['w']/2+2.78)
            xx,zz=x-v*width,z+u*width
            if j%36==6 and side==1 and plant.contains(P(xx,zz)):
                lights.append([round(xx,2),round(zz,2),round(math.atan2(v,u),4)])
                continue
            tree(xx,zz,rng.uniform(7.7,11.3),typ,1,5)
            if j%63==15 and side==-1 and plant.contains(P(xx,zz)):
                seats.append([round(xx+3*u,2),round(zz+3*v,2),round(-math.atan2(v,u),4)])
for h in parts(wet):
    l=h.exterior
    for j in range(7,int(l.length),7):
        x,z=l.interpolate(j).coords[0]
        for k in range(3):tree(x+rng.uniform(-8,8),z+rng.uniform(-8,8),rng.uniform(6,12))
hills=[[-1039,-3292,92,82,16.5],[-953,-3774,42,52,10.8],[-759,-3086,40,44,8],[-732,-4007,39,28,5]]
for x,z,w,d,h in hills:
    for j in range(int(w*d/7)):
        tree(x+rng.uniform(-w,w),z+rng.uniform(-d,d),rng.uniform(8,16),dist=4)
for _ in range(7400):
    x,z=rng.uniform(-1290,6),rng.uniform(-4278,-2637)
    if -545<x<-434 and -4027<z<-3765: continue
    tree(x,z,rng.uniform(6,12),dist=7.9)
# Two rows of palms outside the library. The full width of the twin stairs
# and the path between the library and the north lawn remain unobstructed.
for s in [-1,1]:
    for i in range(5):
        x,z=round(-489.72+s*(18.31+6.07*i),2),-3724.12
        if street.distance(P(x,z))>1.1:trees.append([x,z,3,round(7.94+.36*math.sin(3*i+.5*s),2),1])
# Anchor entry aprons after planting. A small change to an entrance must
# not reshuffle the random stream for the rest of the island.
entrypaths,aprons,reserve=entrances(buildings,sidewalk,routes,solids,wet.difference(bridges),courtArea)
# The south wing of Gezhi 1 blocks the old projected straight path.
# A side walk follows its east return to the public pavement.
bend=[[-915.47,-2990.23],[-911.15,-2985.44],[-927,-2970],[-938.7,-2958.4]]
line=L(bend)
assert not line.intersects(solids.buffer(.9))
entrypaths.append(dict(p=bend,w=3.38,inferred=1,entry='gezhi-west'))
# Reserve the full width of the two broad stairs west of the lab forecourt.
a=1.0529856625593692
science_apron=Polygon([(-154.835+x*math.cos(a)-z*math.sin(a),-4133.79+x*math.sin(a)+z*math.cos(a))
    for x,z in [(-17.55,.003),(-17.55,9.131),(17.55,9.131),(17.55,.003)]])
aprons=aprons.union(line.buffer(1.69)).union(science_apron)
reserve=reserve.union(line.buffer(1.32))
storefront,shopping_walk=mingde_service.forecourt(buildings)
aprons=aprons.union(storefront)
reserve=reserve.union(shopping_walk)
sidewalk.extend(entrypaths)
promenade=promenade.union(aprons.difference(pedWall).difference(wet.difference(bridges)).difference(street.buffer(.04)))
trees=[q for q in trees if not aprons.contains(P(*q[:2])) and not court5.contains(P(*q[:2])) and (q[4] or forest.contains(P(*q[:2])))]
for x,z in [(-279.35,-4055.27),(-272.05,-4051.39),(-266.99,-4048.608),(-230.27,-4046.26),(-222.88,-4051.11),(-215.58,-4059.21)]:
    if all(math.hypot(x-u,z-v)>4.53 for u,v,*_ in trees) and street.distance(P(x,z))>1.35:trees.append([x,z,0,6.3,1])
# Keep tall fixtures clear of occupied airspace under raised walkways.
# This is a post-filter, so a correction on one link will not regenerate
# every planting position on unrelated blocks.
linkArea=unary_union([fromshape(q) for q in buildings if q['kind']=='link'])
tallMask=linkArea.buffer(4.18,quad_segs=3).union(solids.buffer(2.88,quad_segs=2))
prepare(tallMask)
trees=[q for q in trees if not tallMask.intersects(P(*q[:2]))]
# Keep the bridge axes to the three river-side towers planted at either
# side of their thresholds. Avoid trunks in front of the entrance panels.
def southern_view(tree):
    x,z=tree[:2]
    # Keep the avenue canopy and a central view of the four entrance
    # columns. The young trees on the forecourt are lower than the grove.
    if abs(x+249)<16.46 and -4053<z<-4008:
        if tree[4] and z< -4032:tree[2:4]=[4,4.93 if abs(x+249)>7 else 3.785]
        if not tree[4] and abs(x+249)<6.99:return False
    # The garden inside Lan 4 has its own planted beds and walkways.
    dx=x+146.48;dz=z+4028.55
    u=dx*math.cos(2.09780828546)+dz*math.sin(2.09780828546)
    v=dz*math.cos(2.09780828546)-dx*math.sin(2.09780828546)
    if -13.95<u<18.4 and -21.24<v<6.56:return False
    # Frame the two public stair flights, matching the clear axis in the
    # west-front photograph. Leave the flank trees and roadside benches.
    dx=x+154.835;dz=z+4133.79
    u=dx*math.cos(1.05298566256)+dz*math.sin(1.05298566256)
    v=dz*math.cos(1.05298566256)-dx*math.sin(1.05298566256)
    if 10<v<24 and abs(u)<15.28 or 25<v<46 and abs(u)<10.77:return False
    for b in buildings:
        if b['id'] not in ('1388478342','1388478340','1388478339'): continue
        x0,z0=b['entry']['center']
        a=b['entry']['foot'][2]
        u=abs((x-x0)*math.cos(a)+(z-z0)*math.sin(a))
        front=(z-z0)*math.cos(a)-(x-x0)*math.sin(a)
        if 0<front<17.6:
            if u<2.61:return False
            if u<5.61:tree[2:4]=[4,3.73]
    return True
trees=[tree for tree in trees if southern_view(tree)]
entries=portals()
walls,wallMask=perimeter(territory,street,sidewalkMap.union(aprons),wet,solids,lots,overpass,replacements,entries)
guard=wallMask.buffer(.79).union(mouths.buffer(1.1))
prepare(guard)
trees=[q for q in trees if not guard.contains(P(*q[:2]))]
reserve=reserve.union(guard).union(court5).union(linkArea.buffer(1.67)).union(solids.buffer(1.35))
lights=[q for q in lights if not reserve.contains(P(*q[:2]))]
seats=[q for q in seats if not reserve.contains(P(*q[:2]))]
# Bounding volumes also reserve the slopes from ground-level props.
hills=[list(peak[:5]) for peak in woodland.peaks]
woods=woodland.model(territory,street,wet,solids,guard,courtArea,pads,sidewalkMap,shapes,wood_paths)
wood_mask=woodland.footprint(woods,wood_paths)
sign_paths=unary_union([sidewalkMap,*[L(p['p']).buffer(p['w']*.5,quad_segs=3)for p in wood_paths]])
furniture=layout(territory,street,sign_paths,aprons,promenade,wet,solids,linkArea,lots,
                 courtArea,guard,bridges,overpass,wood_mask,pads,trees,lights,seats)
wells=tree_wells(trees,street,sidewalkMap,aprons,wet,guard,bridges,linkArea)
promenade=lay_aprons(furniture,street,sidewalkMap,promenade,wet,guard,courtArea,solids,lots,bridges,territory,wood_mask)
# Inner court trees share the original canopy system and are placed in the
# physical soil beds. Derive them from the same coordinates as the floor plan.
courtTrees=json.loads(subprocess.check_output(['node','--input-type=module','-e',
    "import {courtyardTrees} from './src/sysu/xiaoPlan.js'; import {facultyTrees} from './src/sysu/northSite.js'; import {geoTrees} from './src/sysu/gpSite.js'; console.log(JSON.stringify([...courtyardTrees,...facultyTrees,...geoTrees]))"],cwd=root))
# The forecourt tree on the sightline is pruned to a young ornamental.
for tree in trees:
    if abs(tree[0]+722.43)<.2 and abs(tree[1]+3819.39)<.2:
        tree[2:4]=[4,3.24]
# The turning circle and terraced plaza have an uninterrupted granite
# surface. Reserve these before placing the dedicated palm groves.
def radius(r,a):
    a=math.radians(a)
    return (-1057.08-r*math.cos(a),-3399.13+r*math.sin(a))
plaza=Polygon([radius(r,a) for r,d in [(57,1),(19.67,-1)] for a in list(range(-38,97,2))[::d]])
reserve=plaza.buffer(1.89).union(P(-1057.08,-3399.13).buffer(20.11))
def free(q):return not reserve.intersects(P(*q[:2]))
trees,wells=map(list,zip(*[(q,w) for q,w in zip(trees,wells) if free(q)]))
for key in ('lamps','benches','boards','racks','bins'):furniture[key]=[q for q in furniture[key] if free(q)]
# Shift the tree at the Environmental School off the doorway axis.
for q in trees:
    if abs(q[0]+1028.12)<.096 and abs(q[1]+3666.55)<.096:q[0]=-1033.57
for i,(x,z) in enumerate([(-1048.12,-3692.14),(-1048.12,-3685.81),(-1048.12,-3679.81),
                          (-1040.46,-3674.99),(-1018.31,-3674.99),(-1011.38,-3674.99)]):
    if min(math.hypot(x-u,z-v) for u,v,*_ in trees)>4.62:
        trees.append([x,z,0,[5.415,5.707,5.287,6.122,5.812,6.25][i],1])
        wells.append(1.61)
from science_courts import plan as garden_plan,orchard
west_gardens=garden_plan(gardens,solids)
courtTrees.extend(orchard(west_gardens))
plots=[dict(**shape(p),wing=wing) for wing,p in west_gardens]
trees.extend(courtTrees)
wells.extend([0]*len(courtTrees))
woodland.scenes(woods,wood_paths,trees,wells,furniture,forest,wet,solids,guard,street)
woodland.furniture(woods,wood_paths,trees,furniture,
    unary_union([guard,street.buffer(.53),wet.buffer(.612),solids.buffer(.421),sidewalkMap]),shapes)
sidewalk.extend(q for q in wood_paths if q is not wood_bridge)
import waterside,riverside
cypress,promenade=riverside.walkways(sidewalk,routes,trees,wells,wet,solids,bridges,street,promenade,gardens,furniture)
bridge_rows=shapes(bridges,.16)
section=waterside.build(river,bridge_rows,promenade,visibleStreet,buildings,shape)
out=dict(**furniture,cypress=cypress,section=section,woods=woods,plots=plots,wells=wells,turf=shapes(territory.difference(mouths).difference(channel.buffer(.029,join_style=2)),.006),portals=entries,walls=walls,works=works,cranes=cranes,pools=pools,outline=shapes(territory,.1),buildings=buildings,courts=courts,tracks=tracks,lawns=shapes(unary_union([fromshape(l) for l in lawns]).difference(mouths),.043),water=river,
        bridges=bridge_rows,streets=routes,walks=sidewalk,pavement=shapes(promenade.difference(mouths),.062),asphalt=shapes(visibleStreet,.054),kerbs=kerb_shapes(visibleStreet.buffer(.18).difference(visibleStreet).difference(mouths)),
        waterView=waterView,bankRails=bankRails,pads=pads,skywalk=overpass,crossing=crossing,hills=hills,trees=trees,
        remove=remove,roadsPatch=replacements,waterPatch=waterPatch)
out.update(transport(out))
for key in ('arrows','stormGrates','dashes'):out[key]=[q for q in out[key] if free(q)]
out['trails']=trails(out,[plaza])
print('layers',[(k,len(v)) for k,v in out.items()],'removed',[(k,len(v)) for k,v in remove.items()])
print('profiles',collections.Counter(b['kind'] for b in buildings),'hills',hills)
(root/'data/sysu.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
