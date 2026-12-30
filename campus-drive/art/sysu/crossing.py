"""Metric section for a grade-separated link underneath University Town Ring Road.
The six way centrelines are surveyed. The slopes, width, profile and clearance
are authored dimensions. All renderers and the route bake share the samples.
"""
from math import hypot
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union

lane_ids={str(1387922839+j) for j in (0,1,2,3,5,6)}


def underpass(streets):
    x,z=-844.10,-3161.55
    length=hypot(.7227,.69116)
    dx,dz=.7227/length,-.69116/length
    def point(a,b):return [round(x+a*dx-b*dz,4),round(z+a*dz+b*dx,4)]
    def local(p):
        u,v=p[0]-x,p[1]-z
        return (u*dx+v*dz,v*dx-u*dz)
    service=[]
    for t in streets:
        if t.get('id') in lane_ids:
            t['ramp']=1
            service.append(LineString([local(p) for p in t['p']]))
    assert len(service)==6
    def sample(b):
        axis=LineString([(-42,b),(40,b)])
        left,right=sorted(line.intersection(axis).x for line in service if axis.intersects(line))
        return (right+left)*.5
    # The roof retains the upper service drive on the residential side.
    lo,north,south,hi=-55,-23,46,105
    depth=5.18
    def ease(t):
        # Two rounded grade transitions with a constant slope between.
        t=max(0,min(1,t));edge=.19
        if t<edge:return .5*t*t/(edge*(1-edge))
        if t>1-edge:return 1-ease(1-t)
        return (t-.5*edge)/(1-edge)
    rows=[]
    for b in range(lo,hi+1):
        a=sample(b)
        if b< -30 or b>48:
            a=sum(w*sample(max(lo,min(hi,b+i))) for w,i in [(.09,-2),(.2,-1),(.42,0),(.2,1),(.09,2)])
        slope=(sample(b+.46)-sample(b-.46))/.92
        half=6.18+.49*min(2.2,slope*slope)+min(1,max(0,(-42-b)/12))
        y=-depth*min(ease((b-lo)/(north-lo)),ease((hi-b)/(hi-south)))
        rows.append([round(a,4),round(half,4),round(y,5)])
    def ring(b0,b1,extra):
        sides=[]
        for sgn in [-1,1]:
            side=[]
            for b in range(b0,b1+1):
                a,w,_=rows[b-lo]
                side.append(point(a+sgn*(w+extra),b))
            sides.append(side)
        return sides[0]+sides[1][::-1]
    mouths=[ring(lo,north,.025),ring(south,hi,.025)]
    hole=unary_union([Polygon(p) for p in mouths])
    covered=ring(north,south,.078)
    # Keep the upper road and the avenue along the southern edge of campus.
    # Remove only asphalt that belongs to the two depressed ramps.
    visible=[]
    for r in streets:
        area=LineString(r['p']).buffer(r['w']/2,quad_segs=3)
        if r.get('ramp'):
            area=area.difference(Polygon(covered).buffer(.23))
        visible.append(area)
    road=unary_union(visible).difference(hole)
    return dict(x=x,z=z,dx=dx,dz=dz,lo=lo,hi=hi,north=north,south=south,depth=depth,
                rows=rows,mouths=mouths,covered=covered),hole,road
