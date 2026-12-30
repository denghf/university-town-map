"""Gu River south-side passages, local geography, and an indicative B404.
Names A/B/C follow the 2024 visitor map. No entry into laboratories.
The public notice confirms a fourth-floor meeting room in B, not its layout.
https://zwc.sysu.edu.cn/article/726
https://zwc.sysu.edu.cn/article/766
"""
from circulation import Floors,Portal,rect,root
import json
import math

def generate():
    s=json.loads((root/'data/sysu.json').read_text())
    X,Z=-900,-3500
    plan=Floors(X,Z,4.59,27,2.448,5)
    wings=[]
    def wall(k,i):
        q=next(b for b in s['buildings'] if b['id']==str(1388478300+k))
        (x,z),(u,v)=q['p'][i:i+2]
        return Portal((u+x)*.5-X,(v+z)*.5-Z,math.atan2(v-z,u-x))
    def spot(k,name,letter,q,a=0,alias=''):
        plan.place(k,name,'筱园4号'+letter+'座',q,math.radians(a),'南实验楼 筱园4号 南楼 '+alias)
    rear=wall(7,2)
    plan.gate(0,rear,'南实验楼 B 座',3.083,(41.85,44.03))
    plan.walk(0,[rear.at(0,0),rear.at(0,3.471),(41.83,30.462),(30.37,30.462)],5.062)
    plan.fill(0,rect(36.173,26.031,47.082,35.173))
    spot(0,'南楼 B 座东厅','B',(41.83,30.462),-86,'运动场入口')
    # The three river lobbies have the same bearing to within 0.1 degrees.
    front=[]
    for j,(i,outer) in enumerate([(5,(.35,-29.79)),(11,(-52.579,11.756)),(9,(-105.65,53.39))]):
        letter='ABC'[j]
        f=wall(6+j,i)
        wings.append(f.info())
        at=f.at
        plan.gate(0,f,'南实验楼 '+letter+' 座',3.328,outer)
        plan.walk(0,[at(0,0),at(0,4.719),at(0,7.923)],6.674)
        plan.fill(0,f.space(-6.596,4.031,6.66,10.176),f.space(-4.827,1.194,4.827,6.319))
        plan.walk(0,[at(0,7.923),at(-1.872,7.923),at(-1.872,17.331),at(-1.872,22.02)],4.819)
        s0=at(3.324,10.176)
        s1=at(3.324,19.572)
        plan.path(0,[at(0,7.923),at(3.324,7.923),s0])
        plan.stair(0,s0,s1)
        plan.fill(1,f.space(-4.822,19.572,5.667,24.381))
        plan.path(1,[s1,at(3.324,22.02),at(-1.872,22.02)])
        plan.fill(0,f.space(-4.269,18.733,.521,24.177))
        front.append(at(-1.872,22.02))
        spot(0,'南楼 '+letter+' 座门厅',letter,at(0,7.923),math.degrees(f.a)+180,'谷河南路 大堂')
        spot(1,'南楼 '+letter+' 座二楼',letter,at(-1.872,22.02),88,'楼梯口')
    for k in (0,1):
        # Ground and first gallery run through both connecting wings.
        plan.walk(k,[front[0],(30.37,-8.081),(30.37,2.746),(30.37,10.981),(30.37,19.73),(30.37,30.462)],5.013)
        plan.walk(k,[front[1],(-22.649,33.697),(-6.129,33.334),(12.752,33.187),(27.446,33.187),(30.37,30.462)],4.182)
        plan.walk(k,[(-22.649,33.697),(-22.649,44.18),(-22.649,52.516),(-22.649,60.712),(-22.649,74.779)],5.013)
        plan.walk(k,[front[2],(-62.554,74.779),(-36.187,74.779),(-22.649,74.779)],4.518)
        plan.fill(k,rect(27.866,27.418,33.498,34.917),rect(-25.156,72.412,-20.142,77.032))
        for a,b,c,d in [(27.872,10.981,'AB',.003706),(-25.184,52.516,'BC',.003251)]:
            f=Portal(a,b,math.pi/2-d)
            if k==0:
                plan.gate(0,f,c+' 庭院',2.527,f.at(0,-3.076))
                plan.path(0,[f.at(0,0),(30.37,10.981) if a>0 else (-22.649,52.516)])
            else:
                plan.window(1,f,21.565)
                p=(30.37,10.981) if a>0 else (-22.649,52.516)
                spot(1,'南楼 '+c+' 观景廊',c[0],p,-85,'中庭 窗廊')
    # A rear door at the creek bend. Map the opening onto the surveyed
    # line so the cut stone and the gate use a single bearing.
    c=wall(8,14)
    f=Portal(*c.at((-62.554-c.x)/c.c,0),c.a)
    plan.gate(0,f,'南楼 · 水岸门',2.727,f.at(0,-2.353))
    plan.walk(0,[(-62.554,74.779),(-62.554,78.722),f.at(0,0)],4.672)
    plan.fill(0,rect(-69.916,71.172,-55.028,81.852))
    spot(0,'南楼 C 座临水厅','C',(-62.554,78.722),176,'河畔')
    # A return flight takes the public route to the upper meeting room.
    plan.walk(1,[(27.446,33.187),(27.919,28.073),(27.919,25.073),(24.772,25.073)],3.196)
    plan.fill(1,rect(24.772,23.177,30.41,31.617))
    plan.stair(1,(24.772,25.073),(15.376,25.073))
    plan.fill(2,rect(9.006,22.632,15.376,30.932))
    plan.path(2,[(15.376,25.073),(12.307,25.073),(12.307,26.762),(12.307,28.401),(15.376,28.401)])
    spot(2,'南楼 B 座三楼','B',(12.307,26.762),91,'梯厅')
    plan.stair(2,(15.376,28.401),(24.772,28.401))
    plan.fill(3,rect(24.772,25.141,29.831,36.899))
    plan.path(3,[(24.772,28.401),(27.194,28.401),(27.194,32.119)])
    plan.walk(3,[(27.194,32.119),(16.137,32.119),(9.81,32.119),(6.194,32.119)],3.846)
    plan.fill(3,rect(-9.833,21.866,9.81,35.619))
    plan.window(3,Portal(-.011,21.842,math.pi-.003509),19.643,'meeting')
    plan.path(3,[(6.194,32.119),(6.194,28.751)])
    plan.path(3,[(6.194,28.751),(6.194,24.329),(-6.931,24.329),(-6.931,28.751),(-6.931,32.119),(6.194,32.119)])
    spot(3,'B404 会议室','B',(6.194,28.751),-90,'药学院 筱园4号B座404办公室会议室 南楼404')
    from south_upper import extend
    rooms=extend(plan,spot,front)
    return plan.write('south-science.json',wings=wings,rooms=rooms)

if __name__=='__main__':
    p=generate()
    print('South wings',len(p['paths']),len(p['places']))
