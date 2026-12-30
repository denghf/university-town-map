"""Walkable gallery linking the west science courts. Building alignments
come from the map, circulation, wall finishes and staircases are estimated.
The same model writes tread profiles, swept corridors and their route lines.
"""
import json
import math
from pathlib import Path
from shapely import set_precision
from shapely.geometry import Point, LineString as Line, Polygon, box
from shapely.ops import unary_union

ROOT=Path(__file__).resolve().parents[2]
X,Z=-1000,-3600
H=4.644
N=27
W=2.646
D=10.584
lo=[];hi=[];stairs=[];paths=[];gates=[];spots=[]

def rect(a,b,r):
    return Line([a,b]).buffer(r,cap_style=2)

def travel(chain,h=0):
    paths.append([[*p,h] for p in chain])

def lower(points,width=3.99):
    lo.append(Line(points).buffer(width/2,join_style=2,cap_style=2))
    travel(points)

def upper(points,width=3.035):
    hi.append(Line(points).buffer(width/2,join_style=2,cap_style=2))
    travel(points,H)

def step(start,end):
    assert abs(math.dist(start,end)-D)<.01
    stairs.append([start,end])
    paths.append([[*start,0],[*end,H]])

def door(coord,angle,entry,outer):
    a=math.radians(angle)
    x,z=coord
    u,v=math.cos(a),math.sin(a)
    mask=rect([x-3*u,z-3*v],[x+3*u,z+3*v],1.32)
    gates.append((mask,coord,a,entry))
    if outer:travel([outer,[x,z]])

def point(name,building,p,a,h=0,alias=''):
    spots.append(dict(name=name,building=building,alias='北实验楼  '
                      '樱园 空中连廊 '+alias,x=p[0]+X,z=p[1]+Z,
                      angle=math.radians(a),floor=1+int(h>0),alt=h))

# The body, lower exit from B103 and very first stair are built with
# the Environment public floors. Meet the covered bridge at its end.
upper([(-2.774,-78.411),(-2.774,-73.197),(-2.774,-68.173),(-.789,-68.173),(-.789,-61.632),
       (-.789,-54.202),(-.789,-49.081),(-2.232,-46.11),(-2.232,-37.393),(-2.232,-23.628)],2.575)
hi.append(box(-4.174,-69.517,.512,-66.713))

point('环科连廊','樱园2号',(-.789,-61.632),180,H,'环境大楼 天桥')

# A: diagonal through lobby, east stair and gallery overlooking the court.
theta=-.670497489433332
def a(u,d):
    return 47.14+u*math.cos(theta)+d*math.sin(theta),6.01+u*math.sin(theta)-d*math.cos(theta)
A0=a(5.365,7.371); A1=a(5.365+D,7.371)
Aentry=a(0,0)
lower([Aentry,a(0,7.371),a(0,14.778)],5.498)
lower([a(0,7.371),A0],3.587)
lo.append(rect(a(-5.597,7.371),a(3.541,7.371),5.436))
door(Aentry,math.degrees(theta),'北实验楼 A 座',(51.37,11.34))
door(a(0,14.778),math.degrees(theta)+180,'内庭 A',(34.627,-9.688))
travel([(34.627,-9.688),(34.772,-11.769),(38.75,-13.31)])
step(A0,A1)
hi.append(rect(A1,a(19.67,7.371),2.187))
upper([A1,a(18.41,7.371),a(27.242,7.371),a(27.242,26.835),(49.835,-37.393),
       (31.118,-37.393),(5.919,-37.393),(-2.232,-37.393)])
upper([(-2.232,-23.628),(-2.232,-16.073),(-2.232,-8.632),(-2.232,-3.738),
       (-26.721,-3.738),(-44.451,-3.738),(-52.211,-3.738),(-52.211,8.303),(-52.211,16.018)],2.802)
hi.append(box(-4.232,-39.191,1.761,-34.913))
point('北楼 A 座门廊','樱园3号A座',a(0,7.371),-39)
point('北楼 A 座空廊','樱园3号A座',(31.118,-37.393),-90,H)
point('北楼 AB 连廊','樱园3号A座',(-2.232,-16.073),0,H)

# B: a separate north door to the service lane. A second passage leads
# beneath the upper wing into the planted court.
B0=(-31.042,2.237); B1=(B0[0]-D,B0[1])
lower([(-26.7,-7.605),(-26.7,2.237),(-26.7,10.218)],5.02)
lower([(-26.7,2.237),B0],3.175)
lo.append(box(-30.197,-4.769,-21.564,7.141))
door((-26.7,-7.605),179.811,'北实验楼 B 座',(-26.72,-14.4))
door((-26.7,10.218),-.197,'内庭 B',(-26.7,13.204))

step(B0,B1)
upper([B1,(-44.451,2.237),(-44.451,-3.738)])
hi.append(box(-46.109,-.596,B1[0],4.511))
upper([(-52.211,16.018),(-52.156,23.213),(-52.11,30.771),(-52.11,40.774)],2.779)
point('北楼 B 座门廊','樱园3号B座',(-26.7,2.237),89)
point('北楼 BC 连廊','樱园3号B座',(-52.156,23.213),180,H)

# C: garden room and an eastbound straight stair returning to the bridge.
C0=(-71.608,40.774); C1=(C0[0]+D,C0[1])
lower([(-77.635,31.611),(-77.635,40.774),(-77.635,45.813)],5.762)
lower([(-77.635,40.774),C0],3.759)
lo.append(box(-83.813,35.493,-72.711,47.774))
lower([(-77.635,45.813),(-70.234,45.813),(-70.234,48.953)],3.149)
door((-77.635,31.611),179.976,'北实验楼 C 座',(-77.64,24.81))
door((-70.234,48.953),-.05,'内庭 C',(-70.234,52.542))
step(C0,C1)
upper([C1,(-58.43,40.774),(-52.11,40.774)])
hi.append(box(-54.02,38.733,-49.831,42.822))
point('北楼 C 座门廊','樱园3号C座',(-77.635,40.774),96)
point('北楼 C 座楼梯口','樱园3号C座',(-58.43,40.774),-88,H)

from science_courts import arcsA,arcsB,arcsC
# Keep garden targets on the exact walked arc. Simplifying a curve for
# pavement triangles must not remove a stop or flatten a corner into soil.
for walk in [arcsA,arcsB,arcsC]:travel(walk)
for letter,p,orient in [('A',arcsA[5],-4),('B',arcsB[7],174),('C',arcsC[15],-105)]:
    point('北楼 '+letter+' 座内庭','樱园3号'+letter+'座',p,orient,0,'花园 园景')
    spots[-1].update(court=True,outdoor=True,floor=0)

def generate():
    from north_science import North
    import sys
    value=North(sys.modules[__name__]).export()
    file=ROOT/'data/west-gallery.json'
    file.write_text(json.dumps(value,ensure_ascii=False,separators=(',',':'))+'\n')
    return value
if __name__=='__main__':
    value=generate()
    print('West skyways',len(value['stairs']),'flights',len(value['gates']),'gates')
