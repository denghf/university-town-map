"""Fit public entrances to mapped walls. All door alignments except the
landmarks are design estimates. The route geometry returned here is used
both in the game floor and in the graph checked by roads.mjs.
"""
from math import hypot, atan2
from shapely import prepare, STRtree
from shapely.ops import unary_union
from shapely.geometry import Polygon, LineString, Point

# Edges are indexed in the frozen survey. Rerun the checks if it changes.
fixed={
    # South public door clear of the skywalk ramp and the north return of
    # Gezhi 2, where the court remains open to the circulation loop.
    '1387922851':(2,.28),'1387922852':(6,.5),
    '19151653':(0,.5),
    '19151464':(4,.5),'19151465':(26,.5),'11576416':(18,.5),'11576417':(17,.5),
    '1388137570':(1,.5),'1388137571':(9,.5),
    '19147384':(17,.5),'1387922835':(9,.5),
    '1388055742':(11,.5),'1388055743':(9,.5),'1388055744':(6,.5),
    '1388055724':(7,.5),'1388055745':(13,.5), '1388144104':(10,.5),
    '1387823528':(16,.5),'1387819180':(30,.5),'7790088':(9,.49),
    '1388410636':(30,.5),
    '1388478342':(11,.5),'1388478340':(9,.5),'1388478339':(9,.5),
    '1388507278':(11,.5),'1388507275':(15,.5),'1388507276':(6,.5),
    '1388478306':(5,.5),'1388478307':(11,.5),'1388478308':(9,.5),
    '1388478313':(13,.5),'1388507280':(25,.5),
    # The two circular rotundas on the lake sit at the apex of a short
    # chamfer. Main entrance and neighbouring wing receive separate paths.
    '1388507281':(0,.5),'1388507283':(0,.5),
    '1388507282':(23,.5),'1388507284':(31,.5),
}
def entrances(buildings,paths,streets,solids,water,pitches):
    access=[(LineString(r['p']),r.get('w',3.5)) for r in paths+streets if not r.get('tunnel')]
    lines=[p for p,_ in access]
    index=STRtree(lines)
    wall=solids.buffer(.45).union(water.buffer(.38))
    prepare(wall)
    footpaths=[];aprons=[];protect=[]
    def xy(p):return [round(p[0],2),round(p[1],2)]
    def consider(q):
        ring=q['p']
        for i,(x,z) in enumerate(ring):
            a,b=ring[(i+1)%len(ring)]
            length=hypot(a-x,b-z)
            arch=q['id'] in ('1388507282','1388507284')
            if length<5.7 and not arch:continue
            u,v=(a-x)/length,(b-z)/length
            special=fixed.get(q['id'])
            if special is not None and special[0]!=i:continue
            for f in ([special[1]] if special else [.5,.28,.72] if length>18 else [.5]):
                t=length*f
                center=(x+t*u,z+t*v)
                def at(amount,side=0):return (center[0]-v*amount+u*side,center[1]+u*amount+v*side)
                width=min(length-.4,5.3 if q['kind']=='dorm' else 7.8)
                base=4.8 if q['kind']=='dorm' else 6.8
                if arch:width,base=7.3,8.75
                if q['id']=='7790088':base=8.2
                if q['kind']=='class':base=7.5
                dist=base
                while dist>2.95 and wall.intersects(LineString([at(.61),at(dist+.51)])):dist-=.7
                if dist<2.95:continue
                if not special and wall.intersects(Polygon([at(.58,-width/2),at(.58,width/2),at(2.39,width/2),at(2.39,-width/2)])):continue
                spot=Point(at(dist))
                if pitches.contains(spot): continue
                nearby=index.query(spot.buffer(98,quad_segs=3))
                options=[]
                for j in sorted(nearby,key=lambda i:lines[i].distance(spot))[:14]:
                    line,w=access[j]
                    end=line.interpolate(line.project(spot))
                    gap=spot.distance(end)
                    if wall.intersects(LineString([at(dist),end.coords[0]])):continue
                    if pitches.intersects(LineString([at(dist),end.coords[0]])):continue
                    alignment=((end.x-spot.x)*(-v)+(end.y-spot.y)*u)/max(gap,.001)
                    cost=gap+.35*max(0,w-5)+max(0,-alignment)*7
                    if arch:cost+=max(0,1-alignment)*23
                    options.append((cost,xy(end.coords[0])))
                cost,end=min(options) if options else (115,None)
                score=cost+abs(f-.5)*21-max(min(length,29)*.39,0)-abs(u)*1.7+(base-dist)*2.86
                entry=dict(edge=i,t=round(t,3),w=round(width,2),center=xy(center),
                           foot=[*xy(at(dist)),round(atan2(v,u),6)])
                p=[entry['center'],entry['foot'][:2]]
                if end and hypot(end[0]-p[-1][0],end[1]-p[-1][1])>.045:p.append(end)
                apron=Polygon([at(.01,-width*.626),at(.01,width*.626),
                    at(dist+.66,width*.673),at(dist+.66,-width*.673)])
                yield score,entry,p,apron
    unresolved=[]
    for b in buildings:
        if not b['name'] or b['kind'] in ('link','stand','gym','pool','library'):continue
        row=min(consider(b),key=lambda q:q[0],default=None)
        if row is None:
            unresolved.append(b['name'])
            continue
        score,entry,p,apron=row
        if score>80:unresolved.append(b['name']+'（门外无连接点）')
        b['entry']=entry
        protect.append(LineString(p).buffer(1.2,quad_segs=2))
        aprons.extend([apron,LineString(p).buffer(1.66,quad_segs=2)])
        path_width=4.79 if b['id'] in ('1388507282','1388507284') else 3.32
        if path_width>4:aprons.append(LineString(p).buffer(path_width/2,quad_segs=2))
        footpaths.append(dict(p=p,w=path_width,inferred=1,entry=b['id']))
    print('Anchored doorways',len(footpaths),'unresolved',unresolved)
    return footpaths,unary_union(aprons),unary_union(protect)
