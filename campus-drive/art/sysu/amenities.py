"""Curated street furniture in street coordinates, not a second set of physics.
Locations are illustrative. Protect the full swept footprint, including sign
faces, bench backs, folding gates, tree wells and bicycle shelter overhangs.
"""
import math, random
from collections import defaultdict
from shapely import prepare
from shapely.geometry import Point as P, LineString as L, Polygon, box
from shapely.ops import nearest_points, unary_union

signs=[
    (-516.5,-4108.8,-.21,'逸仙大道','YIXIAN AVENUE'),
    (-485.5,-4021,3.14,'图书馆','LIBRARY'),
    (-532.6,-3968.3,2.7,'行政会议中心','CONFERENCE CENTER'),
    (-458.7,-3958,-2.8,'公共教学楼','TEACHING BLOCKS'),
    (-549.7,-3771.8,2.4,'活水来湖','HUOSHUILAI LAKE'),
    (-557.6,-3717,2.04,'南学院楼','SOUTH FACULTY'),
    (-425,-3598,-1.14,'体育馆　田径场','GYMNASIUM'),
    (-377,-4005,-2.3,'兰园　超算中心','COMPUTING CENTER'),
    (-848,-3629,-.69,'谷河','GU RIVER'),
    (-1038.86,-3410.36,2.383,'地理学院','GEOGRAPHY'),
    (-876,-3234,.75,'生活区','RESIDENCES'),
    (-622,-3301,3.14,'明德园','MINGDE GARDEN'),
    (-659,-3047,-.71,'第一、第二食堂','DINING HALLS'),
    (-538,-2846,3.14,'至善园','ZHISHAN GARDEN'),
    (-611,-2846,-.89,'第三、第四食堂','DINING HALLS'),
    (-629,-2819,.59,'慎思园','SHENSI GARDEN'),
    (-845,-3052,2.38,'格致园','GEZHI GARDEN'),
    (-649,-3570,.74,'综合训练馆','TRAINING CENTRE'),
    (-699,-3856,-1.06,'樱园一号','YING GARDEN'),
    (-342,-3820,1.14,'化学材料综合楼','CHEMISTRY AND MATERIALS'),
    (-695,-3186,-.87,'校医院','CAMPUS CLINIC'),
    (-769,-3126,.94,'学生活动中心','STUDENT CENTER'),
    (-560,-2987,1.37,'贝岗村大街','BEIGANG STREET'),
    (-291,-4025,1.56,'国家超级计算广州中心','SUPERCOMPUTER CENTER')]

boards=[
    (-510.15,-4134.91,1.57,'北门牌坊'),
    (-438.2,-3948.9,-1.57,'公共教学楼'),
    (-525.3,-3746.1,1.57,'东校园图书馆'),
    (-493.7,-3563.6,0,'体育馆'),
    (-882,-3439,.747,'樱园与筱园'),
    (-623,-3280.3,1.466,'明德园'),
    (-774.2,-3166.8,-.835,'学生活动中心'),
    (-558.2,-2905.3,1.41,'至善园')]

parking=[
    (-430,-3998,0),(-430,-3906,0),(-431,-3815,0),(-338,-3939,1.571),(-344,-3820,1.571),
    (-551,-3965,1.57),(-580,-3804,1.57),(-543,-3748,1.57),(-426,-3740,1.57),
    (-319,-4011,0),(-178,-4016,0),(-231,-4168,0),(-621,-4002,.586),
    (-712,-3894,.94),(-818,-3766,.645),(-977,-3588,.675),(-1130,-3421,.746),
    (-633,-3638,.913),(-755,-3572,.91),(-907,-3427,.64),(-979,-3361,.67),
    (-662,-3564,0),(-535,-3551,1.57),(-440,-3557,1.57),(-383,-3522,1.57),
    (-795,-3281,0),(-618,-3276,1.49),(-608,-3154,1.49),(-628,-3050,.09),
    (-734,-3160,.786),(-714,-3197,.76),(-862,-3044,.811),(-849,-2948,.79),
    (-633,-3005,.25),(-568,-3010,.17),(-557,-2936,.27),(-593,-2873,.21),
    (-484,-2920,.092),(-450,-2880,.088),(-475,-2808,1.49),(-400,-2750,.089),
    (-623,-2830,.654),(-699,-2761,.655),(-536,-2848,.1),(-545,-2773,.1)]


def rect(x,z,a,w,d):
    c,s=math.cos(a),math.sin(a)
    return Polygon([(x+c*u+s*v,z-s*u+c*v) for u,v in
                    [(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]])


def layout(territory,street,walks,aprons,paving,wet,buildings,links,works,
           grounds,guard,bridges,skywalk,hills,pads,trees,lights,seats):
    sky=unary_union([L(skywalk).buffer(3.8),links.buffer(.39)])
    hard=unary_union([street.buffer(.45),walks.buffer(.14),aprons.buffer(.44),wet.buffer(.76),
         bridges.buffer(.57),buildings.buffer(1.06),works.buffer(.87),grounds.buffer(.67),
         guard,sky,box(-507.5,-4184,-473.21,-4030),box(-494,-4032,-485,-3720),
         box(-508,-3741,-471,-3715),box(-505,-3565,-474,-3515),box(-680,-3556,-655,-3525),
         *[P(p['x'],p['z']).buffer(12.4) for p in pads],
         hills.buffer(.658,quad_segs=2)])
    free=territory.buffer(-.17).difference(hard)
    path=unary_union([street,walks])
    close=path.buffer(6.2)
    for g in [free,close,paving]:prepare(g)
    # Local occupancy for accepted furniture and individual tree trunks.
    occupied=defaultdict(list)
    def cells(g):
        x,z,X,Z=g.bounds
        for i in range(math.floor(x/12),math.floor(X/12)+1):
            for j in range(math.floor(z/12),math.floor(Z/12)+1):
                yield i,j
    def mark(g):
        for key in cells(g):occupied[key].append(g)
    for x,z,*_ in trees:mark(P(x,z).buffer(1.022,quad_segs=3))
    def test(p,w,d,margin):
        x,z,a=p[:3];center=P(x,z)
        if not close.contains(center) or not free.contains(center):return
        g=rect(x,z,a,w,d)
        if not free.contains(g):return
        m=g.buffer(margin,quad_segs=2)
        for k in cells(m):
            if any(m.intersects(o) for o in occupied[k]):return
        return m
    # Preferred anchors are sampled towards the nearest curb, then on a
    # staggered circle. Stop at the first clear, local, paved or verge site.
    def fit(p,w,d,margin,reach,angles=[0],toward=False,need_paved=False):
        x,z,a=p[:3]
        for i in range(reach+1):
            n=1 if not i else (10 if i<=4 else 18)
            for j in range(n):
                q=j*math.tau/n+i*.459
                u,v=round(x+i*math.cos(q),2),round(z+i*math.sin(q),2)
                spot=P(u,v)
                if not close.contains(spot) or not free.contains(spot):continue
                if need_paved and i<reach*.55 and not paving.contains(spot):continue
                if toward:
                    foot=nearest_points(spot,path)[1]
                    a=math.atan2(foot.x-u,foot.y-v)
                for angle in angles:
                    pos=[u,v,round(a+angle,4)]
                    area=test(pos,w,d,margin)
                    if area is not None:
                        mark(area)
                        return pos+list(p[3:])
    def collect(seq,*args,**kw):
        return [m for q in seq if (m:=fit(q,*args,**kw)) is not None]
    lamps=collect(lights,.42,.42,.23,2)
    plates=collect(signs,2.91,.312,.431,24,[0,.29,-.29])
    maps=collect(boards,3.311,.687,.592,25,toward=True,need_paved=True)
    lots=collect(parking,5.91,2.64,.413,23,[0,-.13,.13,math.pi*.5],need_paved=True)
    parked=[[x,z,a,1 if i in (0,2,5,8,12,15,20,22,25,28,31,34,37,42) else 0] for i,(x,z,a) in enumerate(lots)]
    benches=collect(seats,2.036,.631,.24,6,[0,-.19,.19])
    rng=random.Random(2336)
    targets=[(x+math.cos(a)*1.32,z+math.sin(a)*1.32,-a) for x,z,a in lamps if rng.random()>.61]
    bins=collect(targets,1.26,.619,.19,4)
    if len(maps)!=len(boards) or len(plates)!=len(signs):
        from collections import Counter
        print('No site for',Counter(q[3] for q in signs+boards)-Counter(q[3] for q in maps+plates))
    assert len(maps)==len(boards) and len(plates)==len(signs)
    print('Street furniture',len(lamps),'lights',len(benches),'benches',len(bins),'bins',len(plates),'signs',len(maps),'boards',len(parked),'racks')
    return dict(lamps=lamps,benches=benches,bins=bins,signs=plates,boards=maps,racks=parked)


def tree_wells(trees,street,walks,aprons,wet,guard,bridges,links):
    """Use the same measured planter in the game, Blender and collision grid."""
    blocked=unary_union([street.buffer(.113),walks.buffer(.031),aprons,wet.buffer(.11),guard,bridges,links])
    prepare(blocked)
    series=[]
    for x,z,kind,h,row in trees:
        if not row or kind==3:
            series.append(0)
            continue
        score=(x*31.85+z*11.79)%1
        size=round(1.832-.42*score,2)
        for width in [size,1.39,1.16,.988]:
            r=width*.5+.09
            if not blocked.intersects(box(x-r,z-r,x+r,z+r)):
                series.append(width)
                break
        else:
            series.append(0)
    print('Tree wells',sum(1 for n in series if n))
    return series


def lay_aprons(items,streets,paths,paved,wet,guard,courts,buildings,works,bridges,territory,hills):
    """Make short paved approaches to bicycle stands and information kiosks."""
    access=streets.union(paths)
    protect=unary_union([streets.buffer(.053),wet,guard,buildings,works,courts,bridges,
                         hills])
    more=[]
    for things,w,d in [('boards',3.77,2.63),('racks',6.21,2.978),('benches',2.34,1.112),('bins',1.409,.85)]:
        for x,z,a,*_ in items[things]:
            site=rect(x,z,a,w,d)
            more.append(site)
            if things in ('boards','racks'):
                p,q=nearest_points(site,access)
                if p.distance(q)>.19:
                    more.append(L([p,q]).buffer(1.05,quad_segs=4))
    extra=unary_union(more).intersection(territory).difference(protect)
    return paved.union(extra).buffer(.021,quad_segs=1).buffer(-.021,quad_segs=1)
