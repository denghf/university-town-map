"""Lan Garden's northern buildings, in the island's local metre grid.

Surveyed footprint and number of floors. The gallery between 1A and 1B
appears on both municipal and campus maps. Its open storeys are inferred.
The atria and stairs are scenery for the walk, not a floor plan of labs.
"""
from circulation import Floors,Portal,rect,pair,root,strip
from shapely.geometry import Polygon,LineString
import math,json
from math import sin,cos,atan2,pi

# Long axis of each atrium. Positive z points out of the south-facing windows.
frames=[["1A",19151464,-362.05,-4199.42,-0.0039],["1B",19151465,-251.854,-4234.565,-0.0039],["2",11576416,-130.1875,-4205.09,0.00125],["3",11576417,-77.48,-4116.82,-1.0675],["4",1388137570,-146.48,-4028.55,2.0978082854589353],["annex",1388137571,-154.835,-4133.79,1.0529856625593692]]
counts=[6,6,6,7,3,2]
heights=[4.66,4.66,4.85,4.85,4.942,4.85]
keys=['兰园1号A座','兰园1号B座','兰园2号','兰园3号','兰园4号','兰园3号附楼']
group=['计算机学院 电子与信息工程学院','药学院','光电材料与技术','生命科学','实验楼','附楼']

def meet_x(p,q,x):
    t=(x-p[0])/(q[0]-p[0])
    return (x,p[1]+t*(q[1]-p[1]))
def meet_z(p,q,z):
    t=(z-p[1])/(q[1]-p[1])
    return (p[0]+t*(q[0]-p[0]),z)

def midpoint(a,b):
    return [(x+y)*.5 for x,y in zip(a,b)]
def at(a,b,t):
    return [x+(y-x)*t for x,y in zip(a,b)]
def face(a,b,point):
    return Portal(*point,atan2(b[1]-a[1],b[0]-a[0]))
def boundary(p,i):return p[i],p[(i+1)%len(p)]

class Unit:
    def __init__(self,survey,index):
        key,way,X,Z,angle=frames[index]
        self.id=str(way)
        self.b=next(b for b in survey['buildings'] if b['id']==self.id)
        self.angle=angle
        self.x=X;self.z=Z
        self.c=cos(angle);self.s=sin(angle)
        self.edges=[self.local(p) for p in self.b['p']]
        self.hole=[self.local(p) for p in self.b['holes'][0]] if index<4 else []
        self.name=keys[index]
        self.n=index
        self.i=key
        h=heights[index]
        self.f=Floors(X,Z,h,round(h/.167),2.556,counts[index])
        self.outer=self.b['entry']['edge']
        self.ext=face(*boundary(self.edges,self.outer),self.local(self.b['entry']['center']))
        self.slots={k:[] for k in range(self.f.count)}
        self.beds=[]
        self.courts=[]
        self.garden=[]
        self.tables=[]
    def local(self,p):
        x,z=p[0]-self.x,p[1]-self.z
        return [x*self.c+z*self.s,z*self.c-x*self.s]
    def world(self,p):
        u,v=p
        return (self.x+u*self.c-v*self.s,self.z+u*self.s+v*self.c)
    def place(self,k,title,p,angle,**kw):
        self.f.place(k,self.name+title,self.name,p,angle,group[self.n]+' '+self.name+' '+title,**kw)
    def entry(self):
        p=self.f
        f=self.ext
        p.gate(0,f,self.name,4.124,self.local(self.b['entry']['foot']))
        p.gates[-1]['edge']=self.outer
        p.gates[-1]['kind']='entry'
    def check(self):
        q=self.f.compile()
        footprint=Polygon(self.edges,[self.hole] if self.hole else [])
        for k,level in enumerate(q['levels']):
            for s in level['slabs']:
                slab=Polygon(s['p'],s['holes'])
                err=slab.difference(footprint.buffer(.132))
                assert err.area<.012,(self.i,k,round(err.area,2),err.bounds)
    def compile(self):
        self.check()
        return self.f.compile(id=self.id,name=self.name,angle=self.angle,key=self.i,
            edge=self.outer,court=[pair(a) for a in self.hole],garden=self.garden,beds=self.beds,
            tables=self.tables,walks=self.courts)

def staircase(unit,x,z,sign,at_level,span=9.914):
    p=unit.f
    y=z+3.28*sign
    x2=x+span
    for k in range(p.count-1):
        left,right=(x,x2) if k%2==0 else (x2,x)
        v=y if k%2 else z
        p.stair(k,(left,v),(right,v))
    for k in range(p.count):
        active=x2 if k%2 else x
        turn=active+(2.336 if k%2 else -2.336)
        l,r=min(active,turn),max(active,turn)
        t,u=min(z,y),max(z,y)
        p.fill(k,rect(l-(1.84 if k%2==0 else 0),t-1.719,
                       r+(1.84 if k%2==1 else 0),u+1.718))
        if k<p.count-1 or k%2:p.path(k,[(active,z),(turn,z)])
        p.path(k,[(turn,z),(turn,y)])
        if 0<k<p.count-1 or k>0 and k%2==0:p.path(k,[(turn,y),(active,y)])
        at_level(k,turn,z)

def loop(unit):
    p=unit.f
    hole=Polygon(unit.hole)
    x0,z0,x1,z1=hole.bounds
    a=x0-2.879;b=x1+2.879
    t=z0-2.879;r=z1+2.879
    inner=hole.buffer(.053,join_style=2)
    deck=rect(a-2.426,t-2.426,b+2.426,r+2.426).difference(inner)
    for k in range(p.count):
        p.fill(k,deck)
    def joint(k,u,v):
        assert u in (a,b) or v in (t,r)
        unit.slots[k].append((u,v))
    def stair_joint(k,u,z):
        v=t if z<0 else r
        p.walk(k,[(u,z),(u,v)],3.294)
        joint(k,u,v)
    # The two lecture blocks have paired turns on the southern wing. The
    # angled east building shares its long side with a planted forecourt.
    if unit.n==2:staircase(unit,-17.855,-18.241,-1,stair_joint)
    elif unit.n==3:staircase(unit,-12.144,16.104,1,stair_joint,10.336)
    else:staircase(unit,-7.312,18.447,1,stair_joint)
    unit.entry()
    gate=unit.ext
    u,z=gate.x,gate.z
    if unit.n==0:
        lobby=[(u,z),(-36.382,21.648),(-26.385,21.644),(-26.385,12.117),(a,12.117)]
        p.fill(0,rect(-42.878,13.22,-25.041,27.515))
    elif unit.n==1:
        lobby=[(u,z),(30.651,z),(24.889,z),(24.889,-13.641),(b,-13.641)]
        p.fill(0,rect(23.111,-24.719,36.269,-9.427))
    elif unit.n==2:
        lobby=[(u,z),(-.316,-23.416),(-.31,-17.428),(-.31,t)]
        p.fill(0,rect(-7.834,-29.174,8.293,-13.547))
    else:
        lobby=[(u,z),(-33.746,-6.393),(-28.825,-6.376),(a,-6.376)]
        p.fill(0,rect(-39.162,-16.924,-28.011,4.655))
    p.walk(0,lobby,5.094)
    joint(0,*lobby[-1])
    unit.place(0,'门厅',lobby[1],gate.a)
    # Reach the open courtyard from the two facing corridors. The windows
    # of the upper storeys look down into the same garden and paving.
    gates={}
    entries=[(1,-1),(3,1)] if unit.n<2 else [(3,-1),(5,1)]
    for edge,sign in entries:
        front,back=boundary(unit.hole,edge)
        u=.03 if unit.n!=3 else 4.152
        x,z=meet_x(front,back,u)
        portal=face(front,back,(x,z))
        p.gate(0,portal,'庭院',3.131)
        p.gates[-1].update(kind='atrium',edge=edge)
        q=t if sign==-1 else r
        p.path(0,[(x,z),(x,q)])
        joint(0,x,q)
        gates[edge]=(x,z)
    for k in range(p.count):
        for i,start in enumerate(unit.hole):
            a1,b1=boundary(unit.hole,i)
            ang=atan2(b1[1]-a1[1],b1[0]-a1[0])
            d=math.dist(a1,b1)
            p.cuts[k].append(strip([a1,b1],.91).buffer(.129))
            intervals=[(.173,d-.171)]
            if i in gates and not k:
                m=math.dist(a1,gates[i])
                intervals=[(.169,m-1.59),(m+1.59,d-.176)]
            for w,l in intervals:
                f=Portal(*at(a1,b1,(w+l)*.5/d),ang)
                p.glass.append(dict(**f.info(),width=l-w,level=k,key='court',edge=i))
    first,last=gates.values()
    c=(first[0],-.44 if unit.n!=3 else -1.28)
    unit.courts.append([[*pair(q),0] for q in (first,c,last)])
    unit.place(0,'内院',c,-1.16,outdoor=True)
    for j in range(2):
        x=first[0]-7.72 if j==0 else first[0]+7.73
        unit.courts.append([[*pair(q),0] for q in (c,(x,c[1]))])
    for sign in [-1,1]:
        for left in [-1,1]:
            u=first[0]+7.812*left
            v=c[1]+sign*4.743
            unit.beds.append([round(u,3),round(v,3),5.894,2.361])
            assert hole.contains(rect(u-5.9,v-2.38,u+5.9,v+2.38))
    for k in range(1,p.count):
        # Different viewpoints on each floor keep the map useful when the
        # closest stair changes with the current landing.
        q=(.03,t) if k%2 else (a,-.517)
        joint(k,*q)
        unit.place(k,['一层','二层','三层','四层','五层','六层','七层'][k]+'回廊',q,pi if k%2 else pi/2)
    return a,t,b,r

def join(a,b):
    plane=-4213.204
    y=a.f.h
    points=[]
    for unit,edge,left in ((a,23,False),(b,4,True)):
        q,r=boundary(unit.b['p'],edge)
        mark=meet_z(q,r,plane)
        u,v=unit.local(mark)
        portal=face(*boundary(unit.edges,edge),(u,v))
        m,n,x,z=unit.loop
        t=u+(13.657 if left else -6.715)
        w=m if left else x
        s=z if left else n
        for k in (1,2,3):
            unit.f.gate(k,portal,'空中连廊',4.018)
            unit.f.gates[-1].update(kind='link',edge=edge)
            deck=[(u,v),(t,v),(t,s),(w,s)]
            unit.f.walk(k,deck,5.092)
            unit.slots[k].append((w,s))
        points.append(pair(mark))
    near,far=points
    center=pair(midpoint(near,far))
    paths=[[[*q,round(y*k,4)]for q in (near,center,far)]for k in (1,2,3)]
    return dict(plane=plane,west=near[0],east=far[0],h=y,x=center[0],z=center[1],paths=paths)
def finish(unit):
    a,t,b,r=unit.loop
    for k in range(unit.f.count):
        slots=set(unit.slots[k]+[(a,t),(a,r),(b,t),(b,r)])
        for x in (a,b):
            unit.f.path(k,sorted(q for q in slots if q[0]==x))
        for z in (t,r):
            unit.f.path(k,sorted(q for q in slots if q[1]==z))
    return unit.compile()

def generate():
    survey=json.loads((root/'data/sysu.json').read_text())
    units=[Unit(survey,k) for k in range(4)]
    for u in units:u.loop=loop(u)
    gallery=join(*units[:2])
    from podium import plateau
    terrace=plateau(Unit(survey,5),units[2],units[3])
    from lan_four import generate as four
    result=dict(blocks=[finish(u) for u in units],gallery=gallery,podium=terrace,four=four(Unit(survey,4)))
    (root/'data'/'lan.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
    return result
if __name__=='__main__':
    s=generate()
    for a in s['blocks']:print(a['name'],len(a['places']),len(a['paths']))
