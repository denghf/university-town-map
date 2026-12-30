"""Build the shared surveyed bank profile and bearing lines for river decks.

Only plan contours are measured. The section, pitch of the bridge piers
and locally softened lengths of bank are for this walkable interpretation.
The slab edges are sampled independently of the centreline navigation graph.
"""
from math import ceil, hypot
from shapely.geometry import Point, Polygon, LineString
from shapely.ops import unary_union

def line_grid(q):
    """Return concrete bearing axes clipped to a single wet deck."""
    x,z=q.centroid.coords[0]
    hull=q.minimum_rotated_rectangle.exterior.coords[:]
    edges=sorted([(hypot(c-a,d-b),c-a,d-b) for (a,b),(c,d) in zip(hull,hull[1:])])
    length,dx,dz=edges[-1]
    dx,dz=dx/length,dz/length
    bearings=[]
    spans=max(2,ceil(length/11.4))
    middle=(spans-1)/2
    inner=q.buffer(-.64)
    if inner.is_empty:return bearings
    for j in range(spans):
        u=length*(j-middle)/spans
        position=Point(x+dx*u,z+dz*u)
        if not inner.contains(position):continue
        arc=LineString([(position.x-s*dz*length,position.y+s*dx*length) for s in [-1,1]])
        slice_=inner.intersection(arc)
        for line in getattr(slice_,'geoms',[slice_]):
            if line.is_empty or not isinstance(line,LineString) or line.length<1.5:continue
            a,b=line.coords[0],line.coords[-1]
            bearings.append([round(v,3) for v in (*a,*b)])
    return bearings

def build(water, bridge_rings, paving, asphalt, building_rows, shape):
    pool=unary_union([Polygon(w['p'],w['holes']) for w in water])
    outer=unary_union([paving,asphalt])
    slopes=[]
    spans=[]
    bridges=[]
    for i,q in enumerate(bridge_rings):
        slab=Polygon(q['p'],q['holes'])
        wet=pool.intersection(slab)
        if wet.area<1.:continue
        bridges.append(slab)
        bearings=line_grid(wet) if wet.area>56 else []
        spans.append(dict(deck=i,piers=bearings))
    deck=unary_union(bridges)
    for w in water:
        for ring in [w['p'],*w['holes']]:
            chain=[]
            for a,b in zip(ring,ring[1:]+ring[:1]):
                length=hypot(b[0]-a[0],b[1]-a[1])
                n=max(1,ceil(length/2.526))
                for i in range(n):
                    x,z=[round(c+(d-c)*i/n,4) for c,d in zip(a,b)]
                    chain.append((x,z))
            def right(p,t):
                d=max(.001,hypot(t[0]-p[0],t[1]-p[1]))
                return (t[1]-p[1])/d,(p[0]-t[0])/d
            params=[]
            for i,a in enumerate(chain):
                b,c=chain[i-1],chain[(i+1)%len(chain)]
                l,r=right(b,a),right(a,c)
                # Both winding orders use the normal into water.
                h=max(.926,1+l[0]*r[0]+l[1]*r[1])
                u,v=(l[0]+r[0])/h,(l[1]+r[1])/h
                probe=Point(a[0]-u*.9,a[1]-v*.9)
                length=outer.distance(probe)
                bridge=deck.distance(Point(*a))
                # The north side of the Gu and wooded reaches show
                # sloping banks with grass above a narrow pebble course.
                soft=min(1,max(0,length-.04),max(0,bridge-.42)*.58)
                if a[0]>-473:soft*=.86
                if not pool.contains(Point(a[0]+2.81*u,a[1]+2.81*v)):soft=0
                params.append([*a,u,v,soft,bridge])
            # Limit the change of section across a bend. Do not let faces
            # fold around small-radius concave details near a culvert.
            delta=[]
            for i,(x,z,u,v,t,d) in enumerate(params):
                t=(t*2+params[i-1][4]+params[(i+1)%len(params)][4])*.25
                limit=.158+2.295*t
                for j in [i-1,(i+1)%len(params)]:
                    a,b,c,e=params[j][:4]
                    gap=hypot(a-x,b-z)
                    inward=((x-a)*(c-u)+(z-b)*(e-v))/max(gap,.001)
                    if inward>0:limit=min(limit,gap*.555/inward)
                while limit>.064 and not pool.contains(Point(x+u*limit,z+v*limit)):limit*=.5
                delta.append([x,z,round(u*limit,4),round(v*limit,4),round(min(t,limit*.6),3),round(min(6,d),2)])
            slopes.append(delta)
    foundations=[]
    for b in building_rows:
        base=Polygon(b['p'],b['holes']).intersection(pool.buffer(.85))
        if base.area>6 and base.intersection(pool).area>5:
            for s in getattr(base,'geoms',[base]):
                if s.area>1:foundations.append(shape(s.simplify(.041)))
    print('River cross-sections',sum(map(len,slopes)), 'decks',len(spans),
          'bearings',sum(len(s['piers']) for s in spans),'wet foundations',len(foundations))
    return dict(banks=slopes,spans=spans,foundations=foundations,level=-1.736)
