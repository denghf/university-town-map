"""Shared raised forecourt of the micro/nano and life science buildings.

The plan locates two broad stairs on either side of a planted divider.
We use the same 4.85 m sill on either side, a reconstruction from public
architectural photographs. The subsurface parking area is not playable.
"""
from math import pi
from circulation import pair
from shapely.geometry import Polygon

def plateau(unit,left,right):
    from lan_plan import boundary,meet_z,face
    z=-38.677
    p=unit.f
    edges=list(map(pair,unit.edges))
    edges[9]=[-17.12,-12.07]
    edges[10]=[17.206,-12.07]
    terrace=Polygon(edges)
    p.fill(1,terrace)
    p.cuts[1].append(terrace.buffer(.296))
    # The landing meets the four flights with no virtual step across the
    # garden strips separating each pair of flights.
    run=12.07
    u=[-13.833,-8.841,8.841,13.833]
    for x in u:
        p.stair(0,(x,0),(x,-run),4.197,31)
        p.steps[-1]['exposed']=True
        p.path(1,[(x,-run),(x,-16.717)])
    axis=[(x,5.917)for x in [*u[:2],0.,*u[2:]]]
    extra=[[[*pair(q),0] for q in axis]]
    extra.append([ [0,6.8,0],[0,5.917,0] ])
    for x in u:extra.append([[x,5.917,0],[x,0,0]])
    p.path(1,[(x,-16.717)for x in [*u[:2],0.,*u[2:]]])
    p.path(1,[(0,-16.717),(0,-26.2),(0,z),(0,-52.05),(0,-60.203)])
    for x in (-13.833,13.833):
        p.path(1,[(x,-16.717),(x,-26.2),(x,z),(x,-52.05),(0,-52.05)])
    p.path(1,[(-13.833,-26.2),(0,-26.2),(13.833,-26.2)])
    # The main door axes meet the deck exactly on each surveyed wall. Every
    # walk inside the two wings is independently clipped to its footprint.
    gates=[]
    for a,j,side in [(left,4,-1),(right,11,1)]:
        l,r=boundary(a.b['p'],j)
        k=meet_z(unit.local(l),unit.local(r),z)
        world=unit.world(k)
        x,v=a.local(world)
        port=face(*boundary(a.edges,j),(x,v))
        a.f.gate(1,port,'科学广场',4.732)
        a.f.gates[-1].update(kind='podium',edge=j)
        a.f.fill(1,port.space(-6.171,0,6.171,8.991))
        turn=port.at(0,5.12)
        to=(turn[0],a.loop[3 if side<0 else 1])
        a.f.walk(1,[(x,v),turn,to],4.172)
        a.slots[1].append(to)
        a.place(1,'广场门厅',turn,port.a+pi)
        p.path(1,[(0,z),(13.833*side,z),k])
        gates.append([*pair(k),port.a+a.angle-unit.angle])
    for title,xy,a in [('生命楼、微纳楼平台',(0,z),-.837),('双阶花园',(0,-16.717),.973),
                       ('平台东端',(0,-60.203),pi)]:
        p.place(1,title,unit.name,xy,a,'兰园2号 兰园3号 微纳楼 生命楼 大台阶 科研广场',outdoor=True,podium=True)
    # Both ends of a flight have their own floor and route. These labels
    # are game wayfinding, not an underground car park entrance.
    for title,x in [('科研广场阶前',0.),('微纳楼侧阶口',-13.833),('生命楼侧阶口',13.833)]:
        p.place(0,title,unit.name,(x,5.917),0,'科研广场 地面 一楼 大台阶 兰园3号附楼',outdoor=True,podium=True)
    for title,x,v,a in [('广场花阶眺台',0,-26.2,pi),('微纳楼前接廊',-13.833,z,-pi/2),
                        ('生命楼前接廊',13.833,z,pi/2),('广场树池休息区',0,-52.05,-pi/2)]:
        p.place(1,title,unit.name,(x,v),a,'科研广场 二楼 露天平台 兰园3号附楼',outdoor=True,podium=True)
    p.path(1,[(0,-26.2),(6.967,-26.2),(6.967,-24.494)])
    p.place(1,'科研广场日晷',unit.name,(6.967,-24.494),pi,'平台 二层 日晷小品',outdoor=True,podium=True,simulated=True)
    result=p.compile(name=unit.name,id=unit.id,key=unit.i,angle=unit.angle,
                     court=[],beds=[],walks=extra,portals=gates)
    for s in result['levels'][1]['slabs']:s['open']=True
    return result
