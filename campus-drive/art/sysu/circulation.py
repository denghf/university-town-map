"""Small floor-plan builder for public building interiors in the island model.
All distances use the same local metre grid as the mesh and the route graph.
A floor's visible walls, stairs and doors are also its collision boundaries.
"""
import json
import math
from pathlib import Path
from shapely import set_precision
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union

root=Path(__file__).resolve().parents[2]
def strip(p,width):
    return LineString(p).buffer(width/2,cap_style='flat',join_style='mitre')

def rect(a,b,c,d):return Polygon([(a,b),(a,d),(c,d),(c,b)])

def rings(g,kind):
    if g.is_empty:return
    if g.geom_type==kind:yield g
    elif hasattr(g,'geoms'):
        for o in g.geoms:yield from rings(o,kind)

def pair(p):return [round(v,4) for v in p]
def coords(s):return [pair(q) for q in s.coords]
def polygon(g):
    return dict(p=coords(g.exterior)[:-1],holes=[coords(h)[:-1] for h in g.interiors])

class Portal:
    def __init__(self,x,z,a):
        self.x=x;self.z=z;self.a=a
        self.c=math.cos(a);self.s=math.sin(a)
    def at(self,u,d):
        return (self.x+u*self.c+d*self.s,self.z+u*self.s-d*self.c)
    def space(self,l,t,r,b):
        return Polygon([self.at(u,d) for u,d in [(l,t),(l,b),(r,b),(r,t)]])
    def info(self):return dict(x=self.x,z=self.z,a=self.a)

class Floors:
    def __init__(self,x,z,height,n,width,count,elevations=None):
        self.elevations=elevations
        if elevations:
            assert len(elevations)==count+1 and elevations[0]==0 and all(a<b for a,b in zip(elevations,elevations[1:]))
        self.x=x;self.z=z;self.h=height;self.n=n;self.w=width;self.count=count
        self.steps=[];self.gates=[];self.glass=[];self.places=[];self.paths=[]
        self.surfaces=[[] for _ in range(count)]
        self.cuts=[[] for _ in range(count)]
        self.obstacles=[[] for _ in range(count)]
    def level(self,k):
        return self.elevations[k] if self.elevations else k*self.h
    def fill(self,k,*areas):
        self.surfaces[k].extend(areas)
    def path(self,k,p):
        self.paths.append([[*pair(q),round(self.level(k),4)] for q in p])
    def walk(self,k,p,width=3.5):
        self.path(k,p)
        self.fill(k,strip(p,width))
    def gate(self,k,f,name,width=2.924,outer=None):
        self.gates.append(dict(**f.info(),label=name,level=k,width=width))
        self.cuts[k].append(f.space(-4.04,-.297,4.04,.267))
        if outer is not None:self.path(k,[outer,f.at(0,0)])
    def stair(self,k,a,b,width=None,n=None):
        w=width or self.w
        self.steps.append(dict(level=k,start=pair(a),end=pair(b),w=w,n=n or self.n))
        self.paths.append([[*pair(a),round(self.level(k),4)],[*pair(b),round(self.level(k+1),4)]])
        cut=strip([a,b],w)
        for i in (k,k+1):
            self.cuts[i].append(cut.buffer(.017))
            self.obstacles[i].append(cut)
    def window(self,k,f,length,key='glass'):
        self.cuts[k].append(f.space(-length*.5,-.72,length*.5,.73))
        self.glass.append(dict(**f.info(),width=length,level=k,key=key))
    def place(self,k,name,group,p,a,alias='',**kwargs):
        self.places.append(dict(name=name,building=group,x=round(self.x+p[0],4),z=round(self.z+p[1],4),
          angle=a,alt=round(self.level(k),4),floor=k+1,alias=alias,**kwargs))
    def layers(self):
        for k,areas in enumerate(self.surfaces):
            space=set_precision(unary_union(areas),.001)
            space=space.buffer(.013,join_style=2).buffer(-.013,join_style=2)
            space=set_precision(space.difference(unary_union(self.obstacles[k])),.001).simplify(.006)
            walls=space.boundary.difference(unary_union(self.cuts[k]))
            for i,path in enumerate(self.paths):
                if path[0][2]!=path[-1][2] or abs(self.level(k)-path[0][2])>.1:continue
                line=LineString([p[:2] for p in path])
                if any(step.get('exposed') and line.distance(Point(step['start']))<.025 for step in self.steps):continue
                if not any(line.distance(Point(g['x'],g['z']))<.02 for g in self.gates):
                    assert space.buffer(.029).covers(line),(i,line,space.distance(line))
            yield dict(slabs=[polygon(p) for p in rings(space,'Polygon') if p.area>.014],
                       walls=[coords(p.simplify(.036)) for p in rings(walls,'LineString') if p.length>.065])
    def compile(self,**extra):
        if self.elevations:extra["elevations"]=self.elevations
        return dict(x=self.x,z=self.z,h=self.h,n=self.n,w=self.w,paths=self.paths,levels=list(self.layers()),
                  gates=self.gates,stairs=self.steps,glass=self.glass,places=self.places,**extra)
    def write(self,name,**extra):
        data=self.compile(**extra)
        (root/'data'/name).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
        return data
