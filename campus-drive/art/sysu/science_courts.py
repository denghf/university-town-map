"""West teaching gardens: recover two gardens hidden by the architectural
hatch in the 2026 plan. Visible outlines are sampled in the same metric frame.
The entrances, paths, species, shrubs and seats are game reconstructions.
"""
from math import cos,sin,radians
from shapely.geometry import Polygon,Point,LineString
from shapely.affinity import translate
from shapely.ops import unary_union

A=(26.64,-26.52)
B=(-17.56,29.61)
C=(-63.33,60.11)
def arc(o,r,a,b,n):
    return [(round(o[0]+r*cos(t),3),round(o[1]+r*sin(t),3))
            for t in [radians(a+(b-a)*i/n) for i in range(n+1)]]

def ground(p):
    return [(x-1000,z-3600) for x,z in p]

# Raised beds are opened up on either side of each central walk. The
# angular beds by the two diagonal façades are separated by radial paths.
patterns=[
 [(9.751,-15.134),(10.483,-20.811),(12.504,-22.734),(13.333,-26.471)]+arc(A,10.236,180,143,7),
 [(10.481,-12.297),(16.379,-4.161),(19.951,-2.467),(22.486,-4.251),(23.35,-3.536),(34.466,-12.437)]+arc(A,10.338,63,126,13),
 [(36.924,-14.836),(44.923,-19.316),(40.191,-26.474)]+arc(A,10.351,0,45,8),
 arc(A,3.379,0,180,22),
 [(-41.171,20.32),(-39.321,17.757),(-37.612,17.413),(-37.03,13.542),(-19.153,13.54)]+arc(B,10.963,262,184,15)+[(-40.436,28.832)],
 [(-36.969,31.963),(-32.486,38.637),(-30.686,38.521)]+arc(B,10.825,147,168,4),
 [(-15.053,13.605),(-9.552,13.598),(-4.651,19.716)]+arc(B,10.753,316,283,7),
 arc(B,3.516,144,320,21)
]
# Both radial paths in A and the circular walk in B lead back to the
# internal passages. The northern gallery is at 4.644 m above the paths.
arcsA=arc(A,6.883,139,50,9)
arcsB=arc(B,6.967,170,272,10)
arcsC=arc(C,3.562,229,589,36)
walkA=[(-2.34,-16.46),(3.7,-15.866),(9.186,-13.598),(16.618,-18.752)]+arcsA+[(34.828,-15.103),(38.75,-13.31)]
walkB=[(-52.71,21.03),(-46.437,21.213),(-43.411,23.119),(-42.706,28.88),(-40.34,30.439),(-31.969,30.378)]+arcsB+[(-17.149,15.891),(-17.725,12.094),(-23.657,12.107),(-26.7,13.204)]
walkC=[(-70.234,52.542),(-68.417,53.073)]+arcsC
def court_walks(path):
    path(ground(walkA),2.14)
    path(ground(walkB),2.221)
    path(ground(walkC),1.216)
    path(ground(arcsC[18:19]+[(-59.618,64.592),(-58.812,66.578),(-55.08,66.901),(-51.03,69.365),(-41.84,81.224),(-36.992,87.651)]),1.241)

def plan(beds,solids):
    beds3=[p for p in beds.geoms if -1076<p.bounds[0]<-1048 and -3549<p.bounds[1]<-3534]
    assert len(beds3)==5
    src=[Polygon(p) for p in patterns]+[translate(p,1000,3600) for p in beds3]
    mask=unary_union([LineString(s).buffer(1.046 if i!=2 else .663,quad_segs=4) for i,s in enumerate((walkA,walkB,walkC))])
    plots=[]
    for i,p in enumerate(src):
        assert p.is_valid,(i,p.wkt)
        plot=p.buffer(-(.093 if i<8 else .19),join_style=1,quad_segs=3).difference(mask).buffer(-.244,quad_segs=3).buffer(.244,quad_segs=4)
        if plot.geom_type!='Polygon':plot=max(plot.geoms,key=lambda g:g.area)
        poly=translate(plot.simplify(.047),-1000,-3600)
        assert poly.is_valid and poly.area>8 and solids.distance(poly)>1.456,(i,poly,solids.distance(poly))
        plots.append(('A' if i<4 else 'B' if i<8 else 'C',poly))
    return plots

def orchard(plots):
    trees=[]
    for i,(_,bed) in enumerate(plots):
        picks={
          0:[(13.98,-21.847)],1:[(17.369,-11.017),(24.83,-10.414),(29.344,-14.28)],
          2:[(38.556,-21.163)],3:[(26.618,-25.317)],
          4:[(-34.548,17.609),(-33.429,24.371),(-24.526,16.75)],5:[(-31.853,34.413)],
          6:[(-10.022,17.717)],7:[(-18.186,28.834)],
          8:[(-62.562,54.117)],9:[(-70.668,57.585)],10:[(-55.694,58.583)],
          11:[(-63.369,60.213)],12:[(-64.777,66.146)]
        }
        for j,(x,z) in enumerate(ground(picks[i])):
            if not bed.buffer(-.75).contains(Point(x,z)):
                q=bed.buffer(-.776).representative_point()
                x,z=round(q.x,2),round(q.y,2)
            kind=2 if i in (3,7,11) else [0,4,5,1,0][(i*3+j)%5]
            trees.append([round(x,3),round(z,3),kind,round(5.51+((7*i+j*5)%9)*.271,2),0])
    return trees
