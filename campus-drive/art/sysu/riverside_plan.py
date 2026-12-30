"""Riverside humanities campus. Connect the three rotated entrance halls
using one coordinate frame along the river and one along the lower bars.
The internal circulation is a walkable interpretation of public outlines.
"""
import json
from math import pi
from circulation import Floors,Portal,rect,strip,root,pair

X,Z,H=-700,-3650,3.389
A,B,C=('筱园2号'+n+'座' for n in 'ABC')
R=Portal(17.88,-46.42,2.472780495653655)
at=R.at
along=R.a+pi/2
def slopes(f):
    # The two narrow strips of rooms along the canal share a walk
    # overlooking the water. They connect the lobbies on all five floors.
    for k in range(5):
        f.fill(k,R.space(7.736 if k in (1,2) else 5.263,6.938,54.247,9.245),
                R.space(11.894,8.537,44.389,14.459),
                R.space(59.47,6.793,111.97,9.054),R.space(69.193,8.671,101.457,13.638))
        f.path(k,[at(u,7.971) for u in [9.629,17.88,28.139,39.003,47.494,56.77]])
        f.path(k,[at(u,7.971) for u in [56.77,66.827,74.216,85.394,96.849,104.261,113.972]])
        f.window(k,Portal(*at(28.489,6.938),R.a),30.342,'river')
        f.window(k,Portal(*at(85.11,6.793),R.a),30.491,'river')
        if not k:
            f.cuts[0].append(R.space(5.071,6.815,5.792,9.601))
            f.path(k,[at(5.263,7.982),at(9.629,7.971)])
            f.place(k,'南学院楼北廊',A,at(28.139,7.971),along-.168,'沿河 法学院 计算机学院 谷河')
            f.place(k,'南学院楼南廊',C,at(85.394,7.971),along-.084,'沿河 心理学系 计算机学院 谷河')
        else:
            f.place(k,'南学院楼'+str(k+1)+'楼河景北廊',A,at(28.139,7.971),along-.248,'法学院 河岸 窗廊')
            f.place(k,'南学院楼'+str(k+1)+'楼河景南廊',C,at(85.394,7.971),along-.302,'心理学系 河岸 窗廊')
        for u in [17.88,39.003]:
            f.path(k,[at(u,7.971),at(u,10.81),at(u,13.257)])
        for v in [10.81,13.257]:
            f.path(k,[at(u,v) for u in [17.88,39.003]])
def entries(f):
    for x,z,u,d,building,name,alias in [
        (-26.555,-11.09,56.77,.196,B,'计算机学院南楼门厅','B座 南学院楼 南楼 信息 计算机学院'),
        (-71.805,23.93,113.972,-.402,C,'心理学系门厅','C座 南学院楼 心理学系 入口')]:
        gate=Portal(x,z,2.4683271806016895)
        f.gate(0,gate,name,4.613,gate.at(0,-6.8))
        f.path(0,[gate.at(0,0),at(u,d+2.644)])
        for k in range(5):
            f.fill(k,gate.space(-5.761,0 if not k else .729,5.761,9.283),
                R.space(u-2.775,7.473,u+5.132,26.139),
                R.space(u-2.801,8.382,u+3.918,19.719))
            # Central hall and wide landing; keep the entire middle free.
            f.path(k,[at(u,d+2.644),at(u,d+4.817),at(u,7.971),at(u,14.687),at(u,21.031),at(u,24.301)])
            if not k:f.place(k,name,building,at(u,d+4.817),R.a,alias)
            else:f.place(k,('计算机南楼' if building==B else '心理学系')+str(k+1)+'楼西厅',
                           building,at(u,d+4.817),R.a,alias)
def lower_bars(f):
    # The eastern ends accommodate a lecture hall and a seminar room.
    for index,(building,x,z,u) in enumerate(((B,0,0,56.77),(C,-45.193,35.016,113.972))):
        for k in range(5):
            def pad(l,t,r,b):f.fill(k,rect(l+x,t+z,r+x,b+z))
            def path(*pts):f.path(k,[(x+a,z+b) for a,b in pts])
            pad(-12.387,6.513,1.954,12.986)
            pad(-8.579,4.951,34.161,13.889)
            pad(31.332,8.802,44.731,13.771)
            pad(35.994,8.025,72.576,16.604)
            f.fill(k,strip([at(u,24.301),(x-7.856,z+8.719)],4.15))
            f.path(k,[at(u,24.301),(x-7.856,z+8.719),(x-3.528,z+8.719)])
            path((-3.528,8.719),(-3.528,6.528),(5.484,6.528),(15.889,6.528),(25.931,6.528),
                 (31.89,6.528),(31.89,10.601),(37.065,10.601),(39.957,10.601))
            path((-3.528,8.719),(-3.528,11.591),(5.484,11.591))
            for a in (5.484,15.889):
                path((a,6.528),(a,9.24),(a,11.591))
            if k<4:
                b=11.591 if k%2 else 9.24
                lo,hi=(13.97,7.401) if k%2 else (7.401,13.97)
                f.stair(k,(x+lo,z+b),(x+hi,z+b),1.94)
                path((15.889 if k%2 else 5.484,b),(lo,b))
                f.path(k+1,[(x+hi,z+b),(x+(5.484 if k%2 else 15.889),z+b)])
            label='心理学系' if index else '计算机南楼'
            f.place(k,label+str(k+1)+'楼中厅',building,(x+25.931,z+6.528),1.316,'南学院楼 楼梯')
            if building==C and k==2 or building==B and k==4:
                path((39.957,10.601),(39.957,12.18),(44.621,12.18),(63.809,12.18),(65.972,12.18))
                if index:
                    f.place(k,'C305 报告厅',C,(x+44.621,z+12.18),pi/2,'心理学系 305 教室 讲坛 C座 南学院楼')
                    f.place(k,'C305 讲台',C,(x+65.972,z+12.18),-pi/2,'心理学系 报告厅 讲台')
                else:
                    f.place(k,'D509 室',B,(x+44.621,z+12.18),pi/2,'计算机学院南楼 人工智能 暑期学校 筱园2号B座')
                    f.place(k,'D509 讲台',B,(x+65.972,z+12.18),-pi/2,'计算机学院南楼 讲台')
                f.window(k,Portal(x+55.096,z+8.025,pi),21.248,'study')
                f.window(k,Portal(x+55.712,z+16.604,0),22.361,'study')
            else:
                path((39.957,10.601),(51.856,10.601),(66.663,10.601),(66.663,14.249),
                     (51.856,14.249),(39.957,14.249),(39.957,10.601))
                f.place(k,label+str(k+1)+'楼东廊',building,(x+51.856,z+10.601),1.69,'南学院楼 回廊 东翼')
                f.window(k,Portal(x+57.902,z+8.025,pi),21.748,'study')
            f.window(k,Portal(x+23.112,z+4.951,pi),11.565,'low')

def skywalks(f):
    for k in range(1,5):
        f.fill(k,rect(-9.31,10.361,-6.979,47.318),rect(35.914,-23.058,38.192,12.19))
        f.path(k,[(-3.528,11.591),(-8.128,11.591),(-8.128,18.148),(-8.128,28.445),
             (-8.128,38.491),(-8.128,45.617)])
        f.path(k,[(37.065,10.601),(37.065,2.17),(37.065,-8.102),(37.065,-21.207)])
        for x,d,z,t in [(-8.147,1.167,28.782,24.69),(37.053,1.139,-8.023,27.557)]:
            for s in (-1,1):f.window(k,Portal(x+s*d,z,-s*pi/2),t,'bridge')
        f.place(k,'南学院楼'+str(k+1)+'楼西连廊',C,(-8.128,28.445),pi-.074,'筱园2号 B座 C座 心理学系')
        f.place(k,'南学院楼'+str(k+1)+'楼东连廊',B,(37.065,-8.102),.061,'筱园2号 A座 B座 法学院')
        if k>=2:
            f.fill(k,rect(35.914,-28.957,38.192,-21.483),rect(31.633,-30.003,68.563,-25.138))
            f.path(k,[(37.065,-21.207),(37.065,-27.473),(45.625,-27.473),(65.516,-27.473)])
            f.place(k,'法学院'+str(k+1)+'楼东廊',A,(45.625,-27.473),1.637,'筱园2号 A座 图书馆')
        if k>=3:
            f.fill(k,R.space(-1.939,3.785,6.798,9.232),R.space(-2.526,5.067,2.367,25.434),
              strip([at(0,23.847),(37.065,-27.473)],3.461))
            f.path(k,[at(9.629,7.971),at(0,7.971),at(0,17.001),at(0,23.847),(37.065,-27.473)])
            f.place(k,'法学院'+str(k+1)+'楼西廊',A,at(0,17.001),R.a,'法学院 观景廊')
def generate():
    f=Floors(X,Z,H,21,1.94,5)
    slopes(f)
    entries(f)
    lower_bars(f)
    skywalks(f)
    q=f.compile(river=R.info())
    q['paths'].append([[*pair(at(u,d)),0] for u,d in [(0,7.582),(5.263,7.982)]])
    (root/'data/riverside.json').write_text(json.dumps(q,ensure_ascii=False,separators=(',',':'))+'\n')
    return q

if __name__=='__main__':
    q=generate()
    print(len(q['paths']),len(q['places']))
