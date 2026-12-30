"""Public garden boundaries and inferred stone path, in island metres.
Vegetation and paving modules are designed for the visualisation. See docs/谷河与活水来湖.md.
"""
import math, random
from shapely.geometry import Point, Polygon, LineString, box
from shapely.ops import unary_union, nearest_points
from shapely import prepare

# Midlines between adjacent green polygons on the public site plan. Keep
# them in metres so a build can be reproduced without the planning PDF.
WINDING=[
 (-863.64,-3644.04),(-856.22,-3650.09),(-852.53,-3654.95),
 (-849.44,-3659.42),(-843.79,-3662.90),(-836.66,-3666.53),(-829.54,-3670.16),
 (-822.24,-3673.14),(-814.54,-3674.61),(-806.78,-3676.97),(-799.72,-3680.90),
 (-793.72,-3686.22),(-788.22,-3691.27),(-781.83,-3694.91),(-775.10,-3699.12),
 (-768.29,-3703.38),(-761.93,-3708.18),(-756.22,-3713.77),(-751.07,-3720.09),
 (-745.80,-3725.65),(-742.01,-3729.22),(-735.39,-3732.74),(-729.29,-3738.11),
 (-724.30,-3744.40),(-718.34,-3749.47),(-711.58,-3753.30),(-704.14,-3756.44),
 (-697.30,-3760.38),(-692.89,-3763.57),(-686.62,-3766.89),(-679.37,-3770.31),
 (-672.76,-3775.11),(-667.88,-3781.65),(-664.85,-3789.20),(-664.18,-3797.22),
 (-665.55,-3805.25),(-669.11,-3812.62),(-673.59,-3819.25),(-678.16,-3825.87),
 (-683.40,-3829.38)]
NORTH=[
 (-689.90,-3837.83),(-689.69,-3842.93),(-689.82,-3850.14),(-691.20,-3858.08),
 (-694.23,-3865.37),(-696.33,-3873.21),(-699.79,-3880.47),(-704.57,-3887.00),
 (-710.55,-3892.45),(-717.51,-3896.69),(-725.17,-3899.36),(-733.27,-3900.59),
 (-741.38,-3900.29),(-749.22,-3899.97),(-757.06,-3900.43),(-764.95,-3901.82),
 (-772.39,-3904.05),(-778.53,-3908.51),(-783.84,-3914.22),(-788.03,-3920.82),
 (-791.31,-3930.11)]

def curve(pts):
    parts=[pts[0]]
    for a,b in zip(pts,pts[1:]):
        for t in (.217,.783):
            parts.append(tuple(x*(1-t)+y*t for x,y in zip(a,b)))
    return LineString([*parts,pts[-1]]).simplify(.119)

def point(path,k):
    p=path.interpolate(k)
    a=path.interpolate(max(0,k-.46))
    b=path.interpolate(min(path.length,k+.46))
    d=a.distance(b)
    return p.x,p.y,(b.x-a.x)/d,(b.y-a.y)/d


def walkways(walks,streets,trees,wells,wet,buildings,bridges,street,paving,gardens,amenities):
    # Reserve canopy generation in the same order across the island, then
    # replace the two schematic paths. None of these lines is a service road.
    paths=[curve(WINDING),curve(NORTH)]
    lanes=unary_union([LineString(q['p']) for q in streets])
    for i,side in [(0,0),(1,-1)]:
        pts=list(paths[i].coords)
        pts[side]=nearest_points(Point(pts[side]),lanes)[1].coords[0]
        paths[i]=LineString(pts)
    removed=[q for q in walks if q.get('name') in ('林带预留一','林带预留二')]
    assert len(removed)==2
    other=[LineString(q['p']).buffer(q['w']*.5+.22,quad_segs=2) for q in walks if q not in removed]
    protected=unary_union([*other,bridges,street.buffer(1.534),buildings.buffer(1.18)])
    prepare(protected)
    for q,path,name,w in zip(removed,paths,['谷河水杉径','北学院楼石板路'],[1.45,1.49]):
        assert path.distance(wet)>1.5 and path.distance(buildings)>1.24
        old=LineString(q['p']).buffer(q['w']*.5+.3)
        paving=paving.difference(old.intersection(gardens).difference(protected))
        q.update(p=[[round(x,3),round(z,3)] for x,z in path.coords],name=name,w=w,stone=1)
        paving=paving.difference(path.buffer(1.19).difference(protected))
    return plant(paths,trees,wells,wet,buildings,street,protected,paving,amenities),paving

def plant(paths,trees,wells,wet,buildings,street,protected,paving,amenities):
    rng=random.Random(62601)
    along=unary_union(paths)
    corridor=along.buffer(17.1)
    edge=wet.boundary.intersection(corridor)
    trees_keep=[]
    for t,well in zip(trees,wells):
        p=Point(*t[:2])
        # Replace only the scattered trees close to the two new alignments.
        if p.distance(along)<1.79 or (not t[4] and p.distance(along)<18 and
            (p.distance(edge)<6.97 or p.distance(along)<5.23)):continue
        trees_keep.append((t,well))
    trees[:],wells[:]=map(list,zip(*trees_keep))
    nearby=[Point(x,z) for x,z,*_ in trees if -900<x<-600 and -3954<z<-3614]
    fixtures=unary_union([Point(x,z).buffer(1.31) for key in ['lamps','bins','seats','boards','benches','racks','signs']
                          for x,z,*_ in amenities.get(key,[]) if -890<x<-609 and -3940<z<-3624])
    blocked=unary_union([buildings.buffer(2.8),street.buffer(.83),protected.buffer(.586),paving.buffer(.659),
                         along.buffer(1.51),wet.buffer(1.22),fixtures])
    prepare(blocked)
    conifers=[]
    def tree(p,i,inner):
        if blocked.contains(p) or min(e.distance(p) for e in nearby)<4.188:return False
        x,z=p.xy
        height=rng.uniform(11.07,16.46)*(1.04 if inner else .941)
        nearby.append(p)
        r=rng.uniform(2.74,3.78)
        pigment=(.447+.263*math.sin(x[0]*.057-z[0]*.014)+rng.uniform(-.422,.41))
        conifers.append([round(x[0],2),round(z[0],2),round(height,2),round(r,2),round(max(0,min(.999,pigment)),3),i])
        return True
    flags=[]
    for i,path in enumerate(paths):
        start=rng.uniform(4.7,7.6)
        while start<path.length-2:
            x,z,u,v=point(path,start)
            loc=Point(x,z)
            bank=nearest_points(loc,wet)[1]
            dist=bank.distance(loc)
            setback=rng.uniform(1.64,2.72)
            if dist>2.94:tree(LineString([bank,loc]).interpolate(setback),i,False)
            start+=rng.uniform(5.43,6.724)
        for k in range(6,int(path.length)-3,8):
            x,z,u,v=point(path,k+rng.uniform(-1.11,.81))
            dist=rng.uniform(2.552,5.96)
            if rng.random()<.946:tree(Point(x+v*dist,z-u*dist),i,True)
            if rng.random()<.525:tree(Point(x-v*2.72,z+u*2.72),i,False)
        gap=.589
        for j in range(int(path.length/gap)):
            x,z,u,v=point(path,j*gap+.24)
            if protected.intersects(Point(x,z).buffer(.268)):continue
            shift=rng.uniform(-.044,.044)
            flags.append([round(x+v*shift,3),round(z-u*shift,3),round(-math.atan2(v,u)+rng.uniform(-.016,.016),4),
                          round(rng.uniform(.403,.487),3),round(rng.uniform(1.33,1.581),3),i])
    print('River garden:',len(conifers),'conifers,',len(flags),'stones,',len(trees),'other trees')
    return dict(trees=conifers,stones=flags)
