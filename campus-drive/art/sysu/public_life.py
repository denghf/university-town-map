"""Physical surface checks for ambient pedestrians, riders and road furniture.
Background paths are in map metres. The engine independently checks them with
the final static collision geometry before creating any actors.
"""
from math import atan2, hypot, pi, cos, sin
from random import Random
from shapely import prepare, STRtree
from shapely.geometry import Point as P, LineString as L, Polygon, box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union, substring
from shapely.affinity import scale
from amenities import rect


def pieces(g):
    if g.is_empty:return
    if g.geom_type=='LineString' and g.length>.1:yield g
    elif hasattr(g,'geoms'):
        for p in g.geoms:yield from pieces(p)


targets=[
 (-514.7,-4165),(-467,-4165),(-507,-4102),(-475,-4101),(-545,-4031),(-437,-4032),
 (-551,-3962),(-436,-3953),(-551,-3890),(-436,-3891),(-558,-3768),(-437,-3774),
 (-489.7,-3594),(-541.65,-3481.87),(-618.1,-3258),(-574.4,-2851),
 (-622,-3151),(-661,-3056),(-562,-2981),(-733,-3001),(-840,-3107),(-692,-3257),
 (-648,-3564),(-742,-3491),(-784,-3519),(-884,-3471),(-936,-3690),(-557,-3530),
 (-345,-3912),(-262,-4020),(-377,-3575),(-367,-3668),(-477,-2921),(-454,-2877)]


def across(x,z,a,d):
    return (x+cos(a)*d,z-sin(a)*d)


def transport(s):
    lanes=[q for q in s['streets'] if not q.get('ramp')]
    sections=[L(r['p']) for r in lanes]
    nearest=STRtree(sections)
    road=unary_union([Polygon(r['p'],r['holes']).buffer(0) for r in s['asphalt']])
    fringe=road.boundary
    prepare(road)
    paint=[]
    avoids=[]
    for x,z in targets:
        pt=P(x,z)
        i=int(nearest.nearest(pt))
        p=sections[i]
        w=lanes[i]['w']
        if w<5.25 or p.distance(pt)>10 or p.length<8:continue
        distance=p.project(pt)
        for off in [0,3,-3,6,-6,9,-9]:
            d=min(p.length-3,max(3,distance+off))
            ux,uz=p.interpolate(d-1.72).coords[0]
            vx,vz=p.interpolate(d+1.72).coords[0]
            u,v=p.interpolate(d).coords[0]
            a=atan2(vx-ux,vz-uz)
            if not road.contains(rect(u,v,a,w-.67,3.17)):continue
            if any(hypot(u-a0,v-b0)<17 for a0,b0,*_ in paint):continue
            paint.append([round(u,2),round(v,2),round(a,5),w])
            avoids.append(rect(u,v,a,w+1.4,4.85))
            break
    covered=unary_union(avoids)
    drains=[];stripes=[];arrows=[]
    # Stop longitudinal markings at a junction. Test the union boundary
    # on both sides instead of assuming the next survey node is a turn.
    edge=fringe.buffer(.35,quad_segs=1)
    prepare(edge);prepare(covered)
    for lane,p in zip(lanes,sections):
        if p.length<8:continue
        w=lane['w'];main=lane.get('name') in ('谷风路','逸仙大道','贝岗村大街') or w>=8.45
        for j in range(3,int(p.length)-1,3):
            u,v=p.interpolate(j).coords[0]
            x,z=p.interpolate(j-1.51).coords[0];X,Z=p.interpolate(j+1.51).coords[0]
            a=atan2(X-x,Z-z)
            if hypot(X-x,Z-z)<2.97:continue
            if covered.intersects(P(u,v)):continue
            good=[side for side in [-1,1] if edge.contains(P(*across(u,v,a,w*.5*side)))]
            if j%36 in (9,27):
                side=1 if j%36==9 else -1
                if side in good:
                    xx,zz=across(u,v,a,(w*.5-.234)*side)
                    if road.contains(rect(xx,zz,a,.324,.825)):
                        drains.append([round(xx,2),round(zz,2),round(a,5)])
            if not main or len(good)!=2:continue
            if lane.get('name')=='逸仙大道' and j%45==21:
                if 5<j<p.length-4 and not rect(u,v,a,1.8,4.48).intersects(covered):
                    arrows.append([round(u,2),round(v,2),round(a,5)])
            elif j%6==3 and not rect(u,v,a,.14,2.69).intersects(covered):
                stripes.append([round(u,2),round(v,2),round(a,5)])
    print('Road detail',len(paint),'crossings',len(arrows),'arrows',len(stripes),'dashes',len(drains),'drains')
    return dict(zebras=paint,stormGrates=drains,dashes=stripes,arrows=arrows)


def trails(s,extra=()):
    rng=Random(373810)
    imp=list(extra)
    def trace(key):
        return [Polygon(b['p'],b.get('holes',[])).buffer(0) for b in s[key]]
    # A centred entrance has door leaves and casings beyond the facade.
    # Keep background crowds out of those returns and raised planters.
    for b in s['buildings']:
        if b['id'] in ('1388478306','1388478307','1388478308') and b.get('entry'):
            imp.append(P(*b['entry']['center']).buffer(3.68,quad_segs=5))
    for key in ('buildings','works','courts','water','bridges','plots'):
        imp.extend(trace(key))
    imp.extend([Polygon(b['p']) for b in s['tracks']])
    imp.extend(L(p).buffer(.46) for p in s['walls'])
    imp.extend(P(x,z).buffer(.38,quad_segs=2) for x,z,_ in s['lamps'])
    for q in s['portals']:imp.extend(Polygon(p['p']).buffer(.17) for p in q['piers'])
    imp.extend(P(x,z).buffer(.422,quad_segs=2) for x,z,*_ in s['cypress']['trees'])
    for i,(x,z,*_) in enumerate(s['trees']):
        r=s['wells'][i]*.5+.1 if s['wells'][i] else .326
        imp.append(box(x-r,z-r,x+r,z+r))
    for key,w,d in [('bins',1.23,.62),('racks',5.58,2.41),('benches',2.03,.7),('boards',3.28,.71),('signs',.32,.32)]:
        imp.extend(rect(x,z,a,w,d) for x,z,a,*_ in s[key])
    imp.extend([box(-506,-4160,-475,-4139),box(-503,-4107,-478,-4058),
                box(-493,-3937,-486,-3930),box(-506,-3740,-472,-3715),
                box(-504,-3559,-476,-3539),box(-682,-3559,-654,-3514),
                L(s['skywalk']).buffer(3.68),Polygon(s['crossing']['covered'])])
    imp.extend([Polygon(q) for q in s['crossing']['mouths']])
    imp.extend(P(t['x'],t['z']).buffer(11.5) for t in s['pads'])
    imp.extend(scale(P(x,z).buffer(1),w+.29,d+.29) for x,z,w,d,h in s['hills'])
    blocked=unary_union(imp)
    paving=unary_union(trace('pavement')).difference(blocked)
    street=unary_union(trace('asphalt')).difference(blocked)
    safe=paving.buffer(-.46,quad_segs=2)
    pairs=paving.buffer(-1.13,quad_segs=2)
    wheels=street.buffer(-.721,quad_segs=2)
    prepare(pairs);prepare(wheels);prepare(safe)
    # Each pair follows the same centre line at the same pace. Bicycle
    # routes are continuous closed curves with both U-turns inside the lane.
    lines=[];riders=[]
    for q in s['walks']:
        if q.get('bridge'):continue
        lines.extend(pieces(L(q['p']).intersection(safe)))
    for row in s['streets']:
        if row.get('ramp') or row.get('bridge'):continue
        l=L(row['p'])
        if l.length<32:continue
        for side in (-1,1):
            off=l.offset_curve(side*(.5*row['w']+.86),quad_segs=4)
            lines.extend(pieces(off.intersection(safe)))
        if row['w']>=7.3 and l.length>62:
            for part in pieces(l.intersection(wheels)):
                if part.length<59:continue
                segment=substring(part,4,part.length-4)
                track=segment.buffer(min(row['w']*.27,2.22),quad_segs=10)
                if track.geom_type!='Polygon':continue
                path=L(orient(track,sign=-1).exterior.coords)
                if wheels.contains(path):
                    riders.append(path)
    data=[];accepted=[];pair_count=0
    def record(k,p):
        return [k,[[round(x,2),round(z,2)] for x,z in p.simplify(.038).coords]]
    # These public promenades include short pieces of bridges and entry
    # aprons omitted from the automatic pavement scan. Each is checked again
    # at runtime against the actual piers, statue and pedestrian collisions.
    for k,p in [
        (2,[(-490.71,-4161.65),(-490.67,-4145.2),(-490.71,-4062.12)]),
        (0,[(-488.92,-4133.61),(-489.21,-4072.21),(-489.04,-4036.18)]),
        (0,[(-490.55,-4024.81),(-490.3,-3941.26)]),
        (2,[(-490.16,-3925.33),(-490.16,-3780.79)]),
        (0,[(-527.18,-3741.36),(-510.02,-3741.36),(-476.07,-3741.36),(-451.23,-3741.36)]),
        (0,[(-537.57,-3569.13),(-507.21,-3569.13),(-462.39,-3569.13)]),
        (0,[(-663.65,-3550.53),(-685.01,-3550.53)]),
        (0,[(-541.59,-3450.74),(-541.58,-3415.92),(-541.57,-3402.48)]),
        (0,[(-437.36,-3961.39),(-416.1,-3961.39)]),
        (0,[(-439.01,-3950.03),(-439.14,-3755.27)]),
        (0,[(-546.22,-3762.55),(-525.57,-3762.55)]),
        (0,[(-648.24,-3010.72),(-558.2,-3038.66)])]:
        data.append(record(k,L(p)))
    for p in sorted(lines,key=lambda p:-p.length):
        if p.length<29:continue
        path=substring(p,.681,p.length-.681)
        if any(path.hausdorff_distance(q)<3.15 or path.intersection(f).length>min(q.length,path.length)*.74 for q,f in accepted if q.distance(p)<4):
            continue
        if not safe.contains(path.simplify(.038)):continue
        accepted.append((path,path.buffer(2.86,quad_segs=2)))
        mode=2 if pairs.contains(path) and rng.random()<.485 else 0
        pair_count+=int(mode==2)
        data.append(record(mode,path))
        if len(data)>=238:break
    cnt=len(data)
    for p in sorted(riders,key=lambda p:-p.length)[:34]:
        data.append(record(1,p))
    print('Life',cnt,'walks',pair_count,'pairs',len(data)-cnt,'bicycle circuits')
    return data
