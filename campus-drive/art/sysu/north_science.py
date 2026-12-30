"""Public circulation on the five storeys of the north science complex.

Use the original halls, stairs, bridge endpoints and court routes in
walkway.py. All other room placements and public displays are illustrative.
"""
from math import cos, sin, pi, dist
from pathlib import Path
from shapely.geometry import LineString, Point, box
from shapely.ops import unary_union
from circulation import Floors, Portal, strip, rect, pair
import json

class North(Floors):
    def __init__(self,source):
        super().__init__(source.X,source.Z,source.H,source.N,source.W,5)
        self.source=source
        self.rooms=[]
        self.exhibits=[]
        self.doors=[]
        self.fill(0,*source.lo)
        self.fill(1,*source.hi)
        for a,b in source.stairs:self.stair(0,a,b)
        for mask,(x,z),angle,label in source.gates:
            self.gates.append(dict(x=x,z=z,a=angle,label=label,width=2.573,level=0))
            self.cuts[0].append(mask)
        self.cuts[1].append(box(-4.17,-78.655,-1.377,-78.365))
        self.places.extend(source.spots)

    def say(self,k,name,wing,pos,angle=0,alias=''):
        self.place(k,name,'樱园3号'+wing+'座',pos,angle,'北实验楼 基础实验大楼 '+wing+'座 '+alias)

    def double(self,l,r,c,d,street,key):
        # Landings on alternating sides permit direct access at every floor.
        for k in range(1,5):
            for x in [l,r]:
                self.fill(k,rect(x-1.936,min(c,d,street)-1.491,x+1.936,max(c,d,street)+1.483))
                self.path(k,[(x,street),(x,c),(x,d)])
            who='北楼 '+key+' 座'+str(k+1)+'楼梯厅'
            self.say(k,who,key,(l,street),pi/2)
            if k==4:continue
            z=c if k%2 else d
            a,b=(l+1.936,z),(r-1.936,z)
            self.stair(k,a if k%2 else b,b if k%2 else a,2.477)
            self.path(k,[(l,z),a] if k%2 else [(r,z),b])
            self.path(k+1,[(r,z),b] if k%2 else [(l,z),a])

    def hall(self,k,key,wing,kind,x,z,a,w,d,entry=0):
        # Work on the local grid with positive v towards the far wall.
        f=Portal(x,z,a)
        p=lambda u,v:f.at(u,-v)
        t=-d*.5
        self.fill(k,f.space(-w*.5,t,w*.5,-t))
        self.rooms.append(dict(k=k,name=key,group=wing,kind=kind,x=x,z=z,a=a,w=w,d=d,entry=entry))
        self.path(k,[p(entry,t),p(entry,t+1.812),p(0,t+1.812),p(0,.22),p(0,-t-1.732)] if entry else
                  [p(0,t),p(0,t+1.812),p(0,.22),p(0,-t-1.732)])
        # Every bench row has a walkable cross-aisle. Keep its exact centre
        # on the longitudinal route so path finding can turn into the row.
        edge=w/2-1.021
        end=d/2-1.732
        aisles=[-end,0,end] if d<12 else [-end,-1.641,1.641,end]
        for h in aisles:
            self.path(k,[p(-edge,h),p(0,h),p(edge,h)])
        for s in [-1,1]:
            self.path(k,[p(s*edge,h) for h in aisles])
        self.say(k,key,wing,p(0,t+1.812),pi+a,'教学示意 '+('电子与信息工程 电子电路基础' if kind in ('pc','bench') else ''))
        return p(entry,t)

    def site(self,k,key,wing,point,angle,kind,w=4.671):
        self.say(k,key,wing,point,angle)
        self.exhibits.append(dict(k=k,name=key,x=point[0],z=point[1],a=angle,kind=kind,w=w))
    def sign(self,k,key,wing,x,z,a,point):
        self.doors.append(dict(k=k,name=key,x=x,z=z,a=a))
        self.say(k,key+'门前',wing,point,a)

    def a_side(self):
        a=self.source.a
        turn=a(27.242,7.371)
        corner=a(27.242,26.835)
        bend=(49.835,-37.393)
        self.double(18.377,33.798,-41.449,-44.877,-37.393,'A')
        for k in range(5):
            tail=[turn,corner,bend,(33.798,-37.393),(31.118,-37.393),
                  (18.377,-37.393),(5.919,-37.393),(-2.232,-37.393)]
            if k!=1:
                self.walk(k,tail,3.086)
                self.fill(k,rect(-4.031,-38.909,-.771,-35.604))
            if k==1:self.fill(k,Portal(47.14,6.01,self.source.theta).space(-2.412,5.633,1.719,9.202))
            elif k>=2:self.fill(k,Portal(47.14,6.01,self.source.theta).space(25.61,5.574,28.736,9.287))
            if not k:
                self.walk(k,[a(0,7.371),a(0,3.328),a(12.444,3.328),a(27.242,3.328),turn],3.683)
            elif k==1:
                self.walk(k,[a(0,7.371),a(0,3.328),a(12.444,3.328),a(18.41,3.328),a(18.41,7.371)],3.107)
            else:
                self.walk(k,[a(0,7.371),a(12.444,7.371),turn],3.47)
            self.walk(k,[a(0,7.371),a(-7.638,7.371),a(-18.717,7.371)],3.711)
            self.fill(k,Portal(47.14,6.01,self.source.theta).space(-21.374,1.899,-9.964,12.795))
            self.site(k,'北楼 A 座'+str(k+1)+'楼转角展厅','A',a(-18.717,7.371),self.source.theta-pi/2,'waves')
            # Teaching gallery behind the west entrance to the environment bridge.
            self.fill(k,rect(1.325,-44.096,14.221,-35.844))
            self.path(k,[(5.919,-37.393),(5.919,-41.854)])
            self.site(k,['基础科学展廊','声学展台','光学展台','力学展台','计算展台'][k],
                      'A',(5.919,-41.854),pi/2,'prism')
            if not k:
                self.walk(k,[(-2.232,-37.393),(-2.232,-44.419),(-8.794,-44.419)],3.261)
                self.fill(k,rect(-10.642,-46.032,-7.441,-42.861))
                self.sign(k,'A111','A',-10.642,-44.419,-pi/2,(-8.794,-44.419))

    def b_side(self):
        # The long arm turns southeast, then southwest towards C.
        p=Portal(-1.23,35.01,-.665)
        self.double(-21.056,-6.432,1.353,5.179,-3.738,'B')
        for k in range(5):
            cross=[(-2.232,-3.738),(-6.432,-3.738),(-21.056,-3.738),
                   (-26.7,-3.738),(-44.451,-3.738),(-52.211,-3.738)]
            if k!=1:self.walk(k,cross,3.557)
            if k>1:
                self.walk(k,[(-2.232,-37.393),(-2.232,-23.628),(-2.232,-16.073),
                             (-2.232,-8.632),(-2.232,-3.738)],2.77)
                self.say(k,'北楼 AB 连廊'+str(k+1)+'层','A',(-2.232,-16.073),0)
            bridge=[(-52.211,-3.738),(-52.211,8.303),(-52.211,16.018),
                    (-52.156,23.213),(-52.11,30.771),(-52.11,40.774)]
            if k>1:
                self.walk(k,bridge,2.762)
                self.say(k,'北楼 BC 连廊'+str(k+1)+'层','B',(-52.156,23.213),pi)
            self.walk(k,[(-52.211,-3.738),(-65.45,-3.738),(-74.341,-3.738)],3.171)
            self.fill(k,rect(-78.134,-9.112,-57.995,-1.134))
            self.path(k,[(-65.45,-3.738),(-65.45,-6.213)])
            self.site(k,'北楼 B 座'+str(k+1)+'楼西廊','B',(-65.45,-6.213),-pi/2,'spectrum')
            if k==3:self.sign(k,'B404','B',-78.134,-3.738,-pi/2,(-74.341,-3.738))
            self.walk(k,[(-2.232,-3.738),(2.706,-3.738),(17.726,15.023),p.at(23.931,0),p.at(8.731,0),p.at(-2.396,0),p.at(-24.782,0)],3.684)
            end=p.at(-24.782,0)
            self.fill(k,p.space(-29.672,-5.611,-16.367,5.877))
            self.site(k,'北楼 B 座'+str(k+1)+'楼东展厅','B',end,p.a-pi/2,'magnet')
            if not k or k in (2,3):
                for u,name in [(8.731,'B101' if not k else 'B301' if k==2 else 'B401'),
                               (-2.396,'B105 磁共振成像室' if not k else 'B302' if k==2 else '')]:
                    if name:self.sign(k,name,'B',*p.at(u,-1.842),p.a+pi,p.at(u,0))
                if k==2:self.sign(k,'B303','B',*p.at(1.428,-1.842),p.a+pi,p.at(1.428,0))

    def c_side(self):
        self.double(-90.133,-74.914,38.018,34.099,43.964,'C')
        a=Portal(-79.289,79.274,-.652)
        for k in range(5):
            if not k:
                first=self.hall(k,'C101 电子电路基础教室','C','pc',-92.214,40.774,pi/2,14.76,15.634)
                self.walk(k,[(-77.635,40.774),first],2.55)
                second=self.hall(k,'C102 电子电路基础教室','C','bench',-52.791,41.904,0,14.668,11.621)
                self.walk(k,[(-77.635,40.774),(-77.635,34.415),(-52.791,34.415),second],2.753)
            elif k==1:
                self.walk(k,[(-58.43,40.774),(-58.43,44.897),(-74.914,44.897),
                             (-74.914,43.964),(-90.133,43.964),(-96.721,43.964)],2.939)
                self.walk(k,[(-52.11,40.774),(-46.165,40.774),(-46.165,34.839)],3.101)
                self.sign(k,'C203','C',-46.165,33.567,0,(-46.165,34.839))
                self.fill(k,rect(-47.811,33.572,-44.517,39.817))
            else:
                self.walk(k,[(-52.11,40.774),(-52.11,43.964),(-74.914,43.964),
                             (-90.133,43.964),(-96.721,43.964)],3.269)
            if k:
                self.fill(k,rect(-100.159,33.178,-92.349,47.508))
                self.window(k,Portal(-100.159,36.038,pi/2),4.112,'west')
                self.path(k,[(-96.721,43.964),(-96.721,36.038)])
                self.site(k,'北楼 C 座'+str(k+1)+'楼西窗','C',(-96.721,36.038),-pi/2,'waveform')
            title=['C104 电子电路基础教室','电路示范教室','电子信息研讨厅','信号分析研习室','科学阅览室'][k]
            kind=['pc','bench','discussion','signal','study'][k]
            back=self.hall(k,title,'C',kind,a.x,a.z,a.a,25.202,15.774)
            node=(-78.064,45.813 if not k else 44.897 if k==1 else 43.964)
            origin=(-77.635,45.813) if not k else (-74.914,node[1])
            # Keep the small gatehouse neck at full width; approach the
            # centre door across the north porch of the rotated classroom.
            self.walk(k,[origin,node,(-78.064,54.564),(-78.064,61.117),
                         a.at(7.441,10.093),a.at(0,10.093),back],2.127)
            self.fill(k,a.space(-1.267,7.769,8.614,10.732))
            if k:self.say(k,'北楼 C 座'+str(k+1)+'楼南廊','C',(-78.064,54.564),pi)

    def export(self):
        self.a_side()
        self.b_side()
        self.c_side()
        # The source also carries exterior gate and garden routes. They are
        # not required to be contained by a floor slab.
        value=self.compile(rooms=self.rooms,displays=self.exhibits,doors=self.doors)
        value['paths']=[p for p in self.source.paths if p[0][2]==p[-1][2]]+value['paths']
        def split(p):
            if p[0][2]!=p[-1][2]:return p
            nodes=[]
            for start,end in zip(p,p[1:]):
                nodes.append(start)
                line=LineString([start[:2],end[:2]])
                joints=[]
                for q in by_level[start[2]]:
                    if not .104<line.project(q)<line.length-.104:continue
                    if line.distance(q)<.002:joints.append(q)
                for q in sorted(joints,key=line.project):
                    if dist(nodes[-1][:2],q.coords[0])>.075:nodes.append([*q.coords[0],start[2]])
            return nodes+[p[-1]]
        by_level={}
        for p in value['paths']:
            for x,z,h in p:by_level.setdefault(h,set()).add(Point(round(x,4),round(z,4)))
        for q in self.places:by_level[q['alt']].add(Point(round(q['x']-self.x,4),round(q['z']-self.z,4)))
        value['paths']=[split(p) for p in value['paths']]
        return value
