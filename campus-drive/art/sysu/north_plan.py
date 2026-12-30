"""North College teaching wings and three levels of the connector.
OSM footprint, heights from the public A-8 planning schedule. Exact rooms
and stairs are an interpretation. See the project survey notes for sources.
"""
from circulation import Floors,Portal,rect,Polygon,root,pair
from shapely.ops import unary_union
from shapely import set_precision
from math import pi,atan2
import json

X,Z,H=-800,-3880,4.219
A=-.6714
frame=(Portal(65.95,54.65,A),Portal(-19.15,121.26,A))
survey=json.loads((root/'data/sysu.json').read_text())
polys={q['id'][-1]:Polygon([(x-X,z-Z) for x,z in q['p']]) for q in survey['buildings'] if q['id'] in map(str,range(1388507281,1388507286))}
envelope=unary_union([p.buffer(.018) for p in polys.values()]).buffer(-.018)
core=unary_union([p.buffer(.018) for i,p in polys.items() if i!='5']).buffer(-.018)

def generate():
    f=Floors(X,Z,H,24,1.869,4)
    layout=[];endpoints=[];signs=[];crossings=[]
    def place(k,name,group,p,direction=0,alias=''):
        dept='信息管理学院 信管' if group in 'AB' else '政治与公共事务管理学院 政务'
        f.place(k,name,'樱园1号'+group+'座',p,direction,'樱园1号 北学院楼 '+dept+' '+alias,northCollege=True)
    def passage(k,pts,w=2.828):
        f.walk(k,pts,w)
        for p in (pts[0],pts[-1]): f.fill(k,rect(p[0]-w*.39,p[1]-w*.39,p[0]+w*.39,p[1]+w*.39))
    def row(k,group,d,front,rooms):
        # The door is a recess in a separate partition. Its opening,
        # furniture clearance and guide line share the same centre point.
        for title,key,L,R,far,cap in rooms:
            classroom=key=='lecture'
            cx=(L+R)/2
            u=R-1.327 if classroom else R-1.814 if key=='table' else cx
            v=front
            m=(far+v)*.5
            f.fill(k,rect(L,far,R,front+.258))
            spec=dict(group=group,k=k,name=title,kind=key,l=L,r=R,t=far,b=front,x=cx,z=m,door=u,seats=cap)
            layout.append(spec)
            if key!='library':
                f.window(k,Portal(cx,far,0),R-L-1.664,'study')
            pts=[(u,d),(u,v),(u,m)]
            if classroom:pts.append((L+2.171,m))
            elif key=='library':pts.append((cx,far+1.347))
            # Explicitly split the long gallery at each door. Interior links
            # on stacked floors do not participate in the outdoor 2-D union.
            for hall in f.paths:
                if abs(hall[0][2]-f.level(k))>.01 or hall[-1][2]!=hall[0][2]:continue
                for index,(p1,p2) in enumerate(zip(hall,hall[1:])):
                    if p1[1]!=p2[1] or abs(p1[1]-d)>.0002:continue
                    if min(p1[0],p2[0])<u<max(p1[0],p2[0]):
                        hall.insert(index+1,[round(u,4),p1[1],p1[2]])
                        break
            f.path(k,pts)
            place(k,title,group,pts[-1],pi/2 if classroom else -pi/2 if key=='table' else 0,'研讨 会议 教室' if cap else '自习')
    def stairs(q,k,group):
        # Returns grouped by landing. Both stair towers have continuous
        # 24-tread flights with the same metric rise as the enclosing slab.
        primary=group in 'BD'
        a,b=(.115,-7.066) if primary else (44.332,37.151)
        landing0,landing1=a+1.301,b-1.316
        u0,u1=landing0,landing1
        d0=18.119 if primary else 18.909
        d1=20.341 if primary else 21.108
        back=22.596 if primary else 22.776
        at=q.at
        f.fill(k,q.space(b-2.566,d0-1.214,a+2.486,back+.787))
        passage(k,[at(u0,back),at(u1,back)],1.904)
        for u in (u0,u1):
            f.path(k,[at(u,d0),at(u,d1),at(u,back)])
        if k<3:
            d=d0 if k%2==0 else d1
            l,r=(a,b) if k%2==0 else (b,a)
            f.stair(k,at(l,d),at(r,d))
            f.path(k,[at(u0 if k%2==0 else u1,d),at(l,d)])
            f.path(k+1,[at(r,d),at(u1 if k%2==0 else u0,d)])
        place(k,'樱园1号'+group+'座'+str(k+1)+'楼梯厅',group,at(u0,back),A+pi/2,'楼梯 北学院楼')
        return at(u0,back),at(u1,back)
    for j,q in enumerate(frame):
        info=not j
        primary='B' if info else 'D'
        other='A' if info else 'C'
        at=q.at
        spine=42.936 if info else -42.648
        bend=26.124 if info else 92.418
        walk_z=.915 if info else 66.954
        side=44.116
        # Open the left pane of the existing gallery and the right inner
        # court, preserving the original two-storey entrance rotundas.
        z0=20.82
        f.gates.append(dict(level=0,x=at(4.367,z0)[0],z=at(4.367,z0)[1],a=A+pi/2,label='楼梯厅',width=2.635,clearance=3.159))
        f.cuts[0].append(q.space(3.681,19.103,5.161,22.331))
        f.paths.append([[*pair(pt),0] for pt in [at(6.37,z0),at(4.367,z0)]])
        qdoor=at(side,28.648)
        f.gate(0,Portal(*qdoor,A+pi/2),other+' 座',2.969,at(38.066,29.057))
        for k in range(4):
            b0,b1=stairs(q,k,primary)
            a0,a1=stairs(q,k,other)
            bturn=(spine,bend)
            middle=(spine,walk_z)
            arch=at(.38,27.556)
            cross=at(48.841,28.648)
            rest=at(48.841,21.334)
            elbow=at(48.841,32.112)
            sideway=(81.949 if info else -3.363,walk_z)
            terminus=(10.362,-5.214) if info else (-75.192,55.191)
            offset=(spine,-5.214 if info else 55.191)
            passage(k,[b0,at(.38,23.482),arch,at(.38,35.195),bturn,middle,offset,terminus],3.282)
            corner=(47.789 if info else -37.928,walk_z)
            shoulder=(spine,walk_z-2.623)
            # The two inner returns carry deep brick piers. Turn behind
            # the returns, then rejoin the classroom wall past its jamb.
            passage(k,[shoulder,(corner[0],shoulder[1]),corner,sideway,elbow,cross,rest],2.788)
            f.path(k,[middle,shoulder,offset])
            passage(k,[a0,at(47.624,22.776),rest],2.077)
            if not k:
                f.fill(0,q.space(1.214,19.376,4.614,22.251))
                f.path(0,[at(4.367,z0),at(1.416,z0),b0])
                f.fill(0,q.space(side-.144,27.015,49.336,30.311))
                f.path(0,[qdoor,cross])
            else:
                passage(k,[b0,at(11.21,21.534),at(25.461,21.508),at(33.984,21.508),a1],3.127)
                # East and west wings share a real sky bridge. Retain the
                # two small differences of bearing at its end supports.
                seat=at(25.461,21.508)
                place(k,other+'–'+primary+'座'+str(k+1)+'楼内院廊',primary,seat,A+pi/2,'连廊 内庭')
            if k>=2:
                passage(k,[b0,at(6.257,19.239),at(6.257,8.758)],2.917)
                f.fill(k,q.space(-7.811,5.194,7.811,15.614))
                f.path(k,[at(6.257,8.758),at(0,8.758),at(-5.115,8.758)])
                area=('书目展廊' if info else '治理展廊') if k==2 else ('信管阅览厅' if info else '政务阅览厅')
                place(k,area,primary,at(0,8.758),A,'北学院楼')
                signs.append(dict(k=k,name=area,group=primary,x=q.x,z=q.z,a=q.a))
            place(k,primary+'座'+str(k+1)+'楼临水长廊',primary,bturn,pi/2,'景观廊')
            place(k,other+'座'+str(k+1)+'楼西窗',other,terminus,-pi*.5,'自习长廊')
            place(k,other+'–'+primary+'座'+str(k+1)+'楼花园廊',other,middle,-pi/2,'连廊 空廊')
            if k:
                if info:
                    passage(k,[b1,at(-10.318,21.248),at(-12.67,21.11)],2.348)
                else:
                    passage(k,[rest,at(52.239,20.615),at(54.159,20.616)],2.738)
            if info:
                passage(k,[bturn,(18.14,bend),(10.236,bend),(-16.45,bend)],2.062)
                place(k,'B座'+str(k+1)+'楼西廊',primary,(-16.45,bend),-pi/2)
                title=['学术阅览室','信管 B202 会议室','信管研讨室','信息资源自习室'][k]
                second=['校史资料室','信管 B204 会议室','信息检索室','信息资源研讨室'][k]
                row(k,primary,bend,25.087,[
                    (title,'table' if k in (1,2) else 'library',-2.447,12.398,20.516,20 if k in (1,2) else 0),
                    (second,'table' if k%2 else 'library',-18.237,-3.158,20.479,16 if k%2 else 0)])
            else:
                passage(k,[bturn,(-52.845,bend),(-77.132,bend),(-81.47,bend),(-81.47,95.211)],3.167)
                end=(-81.47,95.211)
                if not k:
                    key='D114 讲学厅'
                    front=(-96.44,95.211)
                    f.fill(k,rect(-102.835,88.016,-79.451,102.307))
                    f.window(k,Portal(-87.865,88.016,0),14.361,'policy')
                    f.path(k,[end,(-83.811,95.211),(-85.873,95.211),front])
                    place(k,key,primary,front,pi/2,'政务学院 讲学厅 公共管理 工作坊 报告厅 D114')
                    place(k,'D114 后排',primary,end,-pi/2,'政务学院 报告厅')
                else:
                    passage(k,[end,(-100.168,95.211)],3.618)
                    f.fill(k,rect(-103.113,92.211,-97.703,98.209))
                    f.window(k,Portal(-103.113,95.211,pi/2),4.79,'bend')
                    place(k,'D座'+str(k+1)+'楼弧窗',primary,(-100.168,95.211),-pi/2)
            if info:
                names=[['信管 A103 研讨室','信管 A104 讲学厅','信管 A105 教室'],['信管案例研讨室','信息资源教室','文献分析室'],['信管小组会议室','档案整理室','文献阅读室'],['信管学术沙龙','档案研习室','信息管理工作室']][k]
            else:
                names=[['政务研讨室','公共管理教室','案例教学室'],['政务小组会议室','政务研习室','公共政策教室'],['政务学术沙龙','公共行政教室','政务工作室'],['公共管理研讨室','公共管理工作室','公共管理阅读室']][k]
            orig=0 if info else -85.294
            southern=walk_z-1.414
            far=-6.249 if info else 59.986
            row(k,other,walk_z,southern,[
                (names[0],'table',orig+48.694,orig+57.399,far,14),
                (names[1],'lecture' if k<3 else 'library',orig+57.751,orig+69.379,far,55 if info and not k else 48 if k<3 else 0),
                (names[2],'lecture' if k<2 else 'library',orig+69.795,orig+81.963,far,58 if info and not k else 48 if k<2 else 0)])
    for k in range(1,4):
        left=frame[1].at(54.159,20.616)
        right=frame[0].at(-12.67,21.11)
        mid=((left[0]+right[0])*.5,(left[1]+right[1])*.5)
        passage(k,[left,mid,right],4.693)
        place(k,'北学院楼'+str(k+1)+'楼空中连廊','B',mid,pi/2+A,'北学院楼 架空桥 信管 政务')
        crossings.append([*pair(left),*pair(right)])
        for v in [-1,1]:
            a=atan2(right[1]-left[1],right[0]-left[0])
            view=Portal(*mid,a)
            point=view.at(0,v*2.345)
            f.window(k,Portal(*point,a+(pi if v==1 else 0)),36.101,'sky')
    for k in range(f.count):
        allowed=(envelope if k else core).buffer(-.512,join_style=2)
        if not k:
            for gate in f.gates:
                port=Portal(gate['x'],gate['z'],gate['a'])
                allowed=allowed.union(port.space(-1.621,-.234,1.621,2.316))
        f.surfaces[k]=[set_precision(unary_union(f.surfaces[k]).intersection(allowed),.001)]
    return f.write('north.json',angle=0,rooms=layout,signs=signs,bridge=crossings[0])

if __name__=='__main__':generate()
