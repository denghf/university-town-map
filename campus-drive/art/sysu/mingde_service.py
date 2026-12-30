"""Mingde 6 and 4. Shop mix and public lobbies are an interpretation of
the published services. No apartment or private consulting rooms.
"""
from math import atan2,cos,sin,pi
import json
from circulation import root,Portal,Floors,rect,pair
from shapely.geometry import Polygon,LineString

functions=[
    ('post','校园快递服务中心','103 邮政 驿站 自提柜 寄件',-43.31,-23.739),
    ('lobby','学生活动中心','门厅',-23.739,-14.421),
    ('copy','图文快印','打印店 复印 文印',-14.421,-6.011),
    ('card','校园卡服务','一卡通 服务台',-6.011,4.119),
    ('books','校园书店','文具 阅读',4.119,17.927),
    ('optical','眼镜店','明德园 配镜',17.927,26.346),
    ('coffee','校园咖啡','咖啡店 休息',26.346,43.32)]
class Site:
    def __init__(self,b):
        self.b=b
        self.edge=i=b['entry']['edge']
        (x,z),(u,v)=b['p'][i:i+2]
        self.x=(x+u)/2;self.z=(z+v)/2
        self.a=atan2(v-z,u-x)
        self.c=cos(self.a);self.s=sin(self.a)
        self.gate=self.local(b['entry']['center'])[0]
        self.foot=self.local(b['entry']['foot'])
        self.profile=Polygon([self.local(q)for q in b['p']])
    def at(self,u,v):
        return [round(self.x+u*self.c-v*self.s,4),round(self.z+u*self.s+v*self.c,4)]
    def local(self,p):
        u,v=p[0]-self.x,p[1]-self.z
        return [u*self.c+v*self.s,v*self.c-u*self.s]
    def floors(self,n):
        h=round((self.b['height']-1.129)/self.b['floors'],4)
        return Floors(self.x,self.z,h,n,2.599,3)
    def finish(self,p,**kw):
        q=p.compile(name=self.b['name'],id=self.b['id'],edge=self.edge,angle=self.a,**kw)
        for k,level in enumerate(q['levels']):
            for s in level['slabs']:
                slab=Polygon(s['p'],s['holes'])
                assert self.profile.buffer(.094).covers(slab),(k,slab.difference(self.profile).bounds)
        return q

def forecourt(buildings):
    site=Site(next(b for b in buildings if b['id']=='1387922851'))
    def shape(a,b,c,d):
        return Polygon([site.at(x,z)for x,z in [(a,b),(a,d),(c,d),(c,b)]])
    pavement=shape(-43.57,.003,43.58,7.794)
    walkway=LineString([site.at(x,5.912)for x in (-42.35,42.36)])
    return pavement,walkway.buffer(1.944)

def centre(site):
    p=site.floors(31)
    b=site.b
    door=round(site.gate,4)
    sections=[]
    row=-14.347
    for k in range(3):
        p.fill(k,rect(-42.962,-16.956,42.921,-.085))
        p.cuts[k].append(rect(-43.49,-.667,43.49,.47))
    def place(k,name,pt,q=0,hint=''):
        p.place(k,name,b['name'],pt,q,'明德园6号 活动服务中心 '+hint)
    for i,(key,label,hint,left,right) in enumerate(functions):
        x=door if key=='lobby' else round((left+right)/2,4)
        w=3.926 if key=='lobby' else 3.168 if key in ('post','coffee') else 2.673
        sections.append(dict(key=key,label=label,left=left,right=right,x=x,w=w))
        p.gate(0,Portal(x,0,0),label,w)
        p.gates[-1]['kind']=key
        for l,r in [(left,x-w*.5-.02),(x+w*.5+.02,right)]:
            p.window(0,Portal((l+r)*.5,-.087,0),r-l-.04,'shop')
        if i:p.window(0,Portal(left,-6.159,pi/2),12.204,'divide')
        p.path(0,[(x,0),(x,-3.757),(x,-7.483),(x,-11.045),(x,row)])
        name='学生活动中心门厅' if key=='lobby' else label
        a=[-2.789,3.111,-2.625,1.771,2.716,1.744,1.945][i]
        place(0,name,(x,-7.483),a,hint)
    p.path(0,[(e['x'],row)for e in sections])
    # An exterior sheltered walk joins all the shops at ground level.
    outside=[[[e['x'],5.912,0],[e['x'],0,0]]for e in sections]
    outside.append([[e['x'],5.912,0]for e in sections])
    outside.append([[*pair(site.foot),0],[door,5.912,0]])
    # Both flights open onto the same main hall without a hidden transfer.
    a1,a2=-16.737,-4.604
    z1,z2=-18.293,-21.934
    right=-2.192
    p.stair(0,(a1,z1),(a2,z1))
    p.stair(1,(a2,z2),(a1,z2))
    for k in range(3):
        p.fill(k,rect(door-1.966,-23.853,a1,-15.96),rect(a2,-23.795,right+2.047,-15.841))
        p.path(k,[(door,row),(door,z1),(door,z2)])
        p.path(k,[(right,row),(right,z1),(right,z2)])
        if not k:
            p.path(k,[(a1,z1),(door,z1)])
            p.path(k,[(right,row),(sections[3]['x'],row)])
        if k==1:
            p.path(k,[(a2,z1),(right,z1)])
            p.path(k,[(a2,z2),(right,z2)])
        if k==2:p.path(k,[(a1,z2),(door,z2)])
        if not k:continue
        for x in (-32.117,door,right,9.032,21.419,36.338):
            p.path(k,[(x,row),(x,-9.531),(x,-5.668),(x,-2.352)])
        for z in (row,-9.531,-2.352):
            p.path(k,[(x,z) for x in (-32.117,door,right,9.032,21.419,36.338)])
        p.window(k,Portal(-.016,-.112,0),85.858,'front')
    place(1,'活动中心二楼',(right,-9.531),pi/2,'活动服务中心 二层')
    place(1,'明德园阅读区',(-32.117,-9.531),2.22,'读书角 休息')
    place(1,'社团展示廊',(21.419,row),pi*.752,'活动服务中心 展览')
    place(1,'临窗长桌',(36.338,-5.668),-pi*.432,'活动服务中心 休息')
    place(2,'活动中心三楼',(door,row),pi*.515,'学生社团 321')
    place(2,'301 室门外',(-32.117,-9.531),-pi*.588,'心理健康教育咨询中心 公共区域')
    place(2,'三楼等候区',(9.032,-9.531),-.47,'活动服务中心 公共区域')
    place(2,'三楼景观窗',(36.338,-2.352),pi*.905,'活动服务中心')
    return site.finish(p,shops=sections,outside=outside)


def clinic(site):
    p=site.floors(23)
    name=site.b['name']
    def place(k,label,x,z,a):
        p.place(k,label,name,(x,z),a,'明德园4号 校医院 医疗保健中心 公共区域')
    p.gate(0,Portal(0,0,0),'门诊部',4.144,site.foot)
    x=1.726
    w1,w2=8.231,11.484
    z1,z2=-11.327,-21.539
    t,b=-9.638,-23.574
    p.stair(0,(w1,z1),(w1,z2))
    p.stair(1,(w2,z2),(w2,z1))
    for k in range(3):
        p.fill(k,rect(-15.637,-8.503,15.566,-.09),rect(-15.763,-34.024,15.489,-25.647),
               rect(-2.111,-26.882,5.476,-6.462),
               rect(4.782,z1,13.283,-7.716),rect(4.716,-26.461,13.383,z2))
        # Lobby, glazed side gallery and waiting benches facing the lawn.
        p.cuts[k].append(rect(-16.98,-.737,16.87,.254))
        p.cuts[k].append(rect(-3.009,-25.378,-1.339,-8.766))
        if k:
            p.window(k,Portal(0,-.114,0),31.303,'front')
        else:
            for s in [-1,1]:p.window(k,Portal(s*9.028,-.113,0),13.788,'front')
        p.window(k,Portal(-2.117,-17.069,pi/2),16.781,'court')
        p.path(k,[(-13.456,-4.482),(-7.541,-4.482),(0,-4.482),(x,-4.482),(8.162,-4.482),(13.238,-4.482)])
        p.path(k,[(x,-4.482),(x,t),(x,-17.067),(x,b),(x,-29.791)])
        p.path(k,[(x,t),(w1,t),(w2,t)])
        p.path(k,[(x,b),(w1,b),(w2,b)])
        p.path(k,[(-13.226,-29.791),(-7.433,-29.791),(x,-29.791),(7.429,-29.791),(12.334,-29.791)])
        if not k:p.path(k,[(w1,t),(w1,z1)])
        if k==1:
            p.path(k,[(w1,b),(w1,z2)])
            p.path(k,[(w2,b),(w2,z2)])
        if k==2:p.path(k,[(w2,t),(w2,z1)])
    p.path(0,[(0,0),(0,-4.482)])
    place(0,'门诊部大厅',0,-4.482,-1.002)
    place(0,'门诊等候区',-7.433,-29.791,-1.374)
    place(1,'门诊楼二层',x,-17.067,-pi*.163)
    place(2,'门诊楼三层',x,-4.482,pi*.57)
    return site.finish(p,outside=[])

def generate():
    survey=json.loads((root/'data/sysu.json').read_text())
    make=lambda key:Site(next(q for q in survey['buildings'] if q['id']==key))
    sites=[centre(make('1387922851')),clinic(make('1387922852'))]
    (root/'data'/'service.json').write_text(json.dumps(sites,ensure_ascii=False,separators=(',',':'))+'\n')
    return sites
if __name__=='__main__':
    for q in generate():
        print(q['name'],len(q['places']),len(q['paths']))
