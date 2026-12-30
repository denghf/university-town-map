"""East Campus perimeter. Location follows the OSM wall ways and gate nodes.
The opening widths and guard desk positions are for this game. In particular
they do not describe present visitor policy, hours or real-world access.
"""
from math import sin, cos
from shapely.geometry import Point, LineString, Polygon, box
from shapely.ops import unary_union, linemerge
from survey import ways, nodes


def split(g):
    if g.is_empty:
        return
    if g.geom_type == 'LineString':
        yield g
    elif hasattr(g, 'geoms'):
        for h in g.geoms:
            yield from split(h)


def portals():
    records = [
        ('12848160620','生活区北门','谷风路 生活区大门 格致园北门','NORTH GATE',-2.385,[5.47,5.47]),
        ('12848580906','教学区西门','谷风路 西门','WEST GATE',.761,[5.53,5.53]),
        ('12848581012','体育馆门','教学区南门 体育馆南门 人行天桥','GYMNASIUM',.2495,[4.582,3.88]),
        ('12848710597','贝岗门','贝岗村大街 大学城中大西路 贝岗村口','BEIGANG',1.851,[5.51,5.51]),
        ('12848719111','明德园门','人行天桥南侧 明德园北门','MINGDE',-3.045,[9.73,6.74])]
    result = []
    for key,name,alias,en,a,widths in records:
        x,z = nodes[key]
        booth = name=='体育馆门'
        if booth:
            x,z=-541.595,-3407.045
        def loc(u,v):
            return [round(x+u*cos(a)+v*sin(a),3),round(z-u*sin(a)+v*cos(a),3)]
        def rect(u,w,d):
            return dict(p=[loc(u+i*w/2,j*d/2) for i,j in [(-1,-1),(-1,1),(1,1),(1,-1)]],holes=[])
        bodies = []
        for sign,span in zip([-1,1],widths):
            w,d=(1.105,1.176)
            if booth:
                w,d=(2.938,3.15) if sign<0 else (.985,1.032)
            bodies.append(rect(span*sign,w,d))
        # The west ticket window is part of OSM gatehouse 1387338453.
        # The eastern pier follows the public 2019-04-17 T-1 concept.
        readers=[-2.812,-1.942,1.948,3.078] if booth else []
        if booth:bodies.append(dict(p=[loc(u,v) for u,v in [(4.167,.952),(5.48,1.357),(5.48,1.616),(4.167,1.271)]],holes=[]))
        bodies.extend(rect(u,.313,1.157) for u in readers)
        result.append(dict(readers=readers,id=key,name=name,en=en,alias=alias,x=x,z=z,a=a,booth=booth,
                         widths=widths,piers=bodies))
    return result


def perimeter(territory,streets,walks,water,built,works,overpass,roads_patch,entries):
    walls=[]
    band=territory.boundary.buffer(4)
    for key,(tags,coords) in ways.items():
        if tags.get('barrier')!='wall':
            continue
        line=LineString(coords)
        if line.intersection(band).length>.8*line.length:
            walls.append(line)
    assert len(walls)==15
    gates = [Polygon(q['p']) for item in entries for q in item['piers']]
    streets=unary_union([streets,*[LineString(list(zip(p[::2],p[1::2]))).buffer(w/2) for w,_,p in roads_patch]])
    reserve=unary_union([
        streets.buffer(1.3), walks.buffer(.78), water.buffer(.56), built.buffer(.33),
        LineString(overpass).buffer(3.37), works.buffer(.4),
        box(-528,-4204,-452,-4138),
        *[g.buffer(-.08) for g in gates],
        *[Point(t['x'],t['z']).buffer(max(t['widths'])-.08) for t in entries if t['booth'] or t['name']!='明德园门']])
    paths=[]
    for line in split(linemerge(walls).difference(reserve)):
        if line.length<1.78:
            continue
        path=[]
        for x,z in line.simplify(.135).coords:
            p=[round(x,2),round(z,2)]
            if not path or Point(p).distance(Point(path[-1]))>.59:
                path.append(p)
        if len(path)>1:
            paths.append(path)
    print('Boundary',len(paths),'runs of',round(sum(LineString(q).length for q in paths)),'m',len(entries),'side gates')
    mask=unary_union([*[LineString(line).buffer(.43) for line in paths],*[g.buffer(.62) for g in gates]])
    return paths,mask
