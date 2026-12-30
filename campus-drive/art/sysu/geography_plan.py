"""樱园四号. The fan-shaped front rests 5.04 m above the perimeter drives.
Connect it to the upper gallery and a stair box in each of the three wings.
The studio layout is an interpretation of public photographs, not a survey.
"""
from circulation import Floors,Portal,rect,strip,root,LineString
from math import sin,cos,radians,pi
import json
X,Z=-1057.08,-3399.13
elev=[0,5.04,9.645,14.25,18.855,23.171]
A,B,C=('樱园4号'+n+'座' for n in 'ABC')
def fan(r,t):
    return (-r*cos(radians(t)),r*sin(radians(t)))

def line(f,k,values,z):
    f.path(k,[(x,z) for x in sorted(set(values))])

def stairs(f,left,right,low,high,hall):
    a,b=left+2.038,right-2.038
    for k in range(4):
        x,y,z=(a,b,low) if k%2==0 else (b,a,high)
        f.stair(k,(x,z),(y,z),1.932,30 if not k else 27)
        f.path(k,[(left if k%2==0 else right,z),(x,z)])
        f.path(k+1,[(y,z),(right if k%2==0 else left,z)])
    for k in range(5):
        for x in [left,right]:
            f.path(k,[(x,z) for z in sorted([low,high,hall]+([0.] if hall>0>high and x==right and k==1 else []))])

def room(f,k,block,name,box,hall,kind,labels,seats=0,door=None):
    l,t,r,b=box
    x=door if door is not None else (r+l)/2
    z=(t+b)/2
    s=1 if hall<z else -1
    front=t if s>0 else b
    f.fill(k,rect(l,t,r,b),rect(x-1.509,hall,x+1.509,front+s*.616))
    inside=front+s*2.063
    end=(b if s==1 else t)-s*1.819
    if kind=='meeting':
        # One continuous table with paths passing the two long sides.
        # Keep the perpendicular cross-aisles beyond the heads of the table.
        left,right=x-8.924,x+8.924
        f.path(k,[(x,hall),(x,front),(x,z+3.427)])
        f.path(k,[(x,z+3.427),(left,z+3.427),(left,z),(left,z-3.427),
                  (right,z-3.427),(right,z),(right,z+3.427),(x,z+3.427)])
        f.place(k,name,block,(left,z),pi/2,labels+' 地理学院 地理科学与规划学院')
    else:
        f.path(k,[(x,hall),(x,front),(x,inside),(x,z),(x,end)])
        f.place(k,name,block,(x,inside),pi if s==1 else 0,labels+' 地理学院 地理科学与规划学院')
    f.studios.append(dict(k=k,group=block,name=name,x=x,z=z,w=r-l,d=b-t,s=s,front=front,
                           bounds=box,kind=kind,seats=seats))
    return x

def doorway(f,block,anchor,name,end,angle,alias):
    # The survey gives each service entrance in the same world grid.
    b=next(q for q in f.survey if q['name']==block)
    q=b['entry']
    x,z=q['center']
    w=Portal(x-X,z-Z,q['foot'][2])
    a,b,_=q['foot']
    f.gate(0,w,name,4.679,(a-X,b-Z))
    f.fill(0,w.space(-4.378,0,4.378,6.433),strip([w.at(0,4.228),anchor,end],6.8))
    f.path(0,[w.at(0,0),w.at(0,4.228),anchor,end])
    f.place(0,name,block,anchor,angle,alias+' 门厅 地理学院')


def wing_c(f):
    hall=51.248
    stairs(f,-95.701,-78.756,44.83,47.303,hall)
    doorway(f,C,(-104.18,59.544),'樱园4号C座门厅',(-104.18,hall),.058,'樱园 C座 工学院')
    # C202 and C401–C404 were photographed as study spaces with more
    # than 180 places. Individual counts are for this reconstruction only.
    for k in range(5):
        f.fill(k,rect(-119.791,49.497,-54.773,53.153),
               rect(-97.234,43.387,-77.154,51.247),
               rect(-57.932,43.372,-46.582,51.473))
        stops=[-118.142,-104.18,-95.701,-78.756,-68.418,-56.668]
        if k==1:
            stops.append(room(f,k,C,'C202 研究生工作室',(-78.208,36.43,-58.628,48.862),hall,'studio','C座 卡位',40))
        if k==3:
            for n,w in enumerate([(-113.888,36.43,-97.809,48.862),(-77.751,36.43,-58.628,48.862),
                                 (-113.888,53.689,-94.619,66.139),(-78.434,53.689,-56.912,66.101)]):
                stops.append(room(f,k,C,'C40'+str(n+1)+' 研究生工作室',w,hall,'studio','C座 工作卡位 研究室',36))
            # Two smaller studios complete the fourth floor. Their use
            # and the public display areas are not meant as a directory.
            f.fill(k,rect(-120.581,42.176,-114.908,61.149))
            f.path(k,[(-118.142,44.438),(-118.142,hall),(-118.142,58.718)])
            for b,z in [(5,44.438),(6,58.718)]:
                f.place(k,'C40'+str(b)+' 室',C,(-118.142,z),pi/2,'地理学院 C座')
            f.window(k,Portal(-120.581,51.215,pi/2),16.703,'bay')
        if k in (1,3):
            f.window(k,Portal(-68.34,36.43,pi),16.202,'court')
        if k==3:
            f.window(k,Portal(-105.85,36.43,pi),14.351,'court')
            for x in [-104.186,-67.224]:
                f.window(k,Portal(x,66.139 if x< -90 else 66.101,0),16.492,'south')
        if k==2:
            stops.append(room(f,k,C,'地貌陈列室',(-77.751,36.43,-58.628,48.862),hall,'terrain','地形 模型 地貌'))
            f.window(k,Portal(-68.34,36.43,pi),16.202,'court')
        if k in (0,4):
            stops.append(room(f,k,C,'C座图文展厅' if k==0 else '地图资料室',
                       (-78.434,53.689,-56.912,66.101),hall,'atlas' if k==0 else 'books','图文 标本 地图'))
            f.window(k,Portal(-67.224,66.101,0),16.492,'south')
        line(f,k,stops,hall)
        f.path(k,[(-56.668,hall),(-56.668,47.245),(-49.177,47.245)])
        f.place(k,'地理学院C座'+str(k+1)+'楼东厅',C,(-49.177,47.245),-pi/2,'地理 C座 弧廊')
        f.place(k,'地理学院C座'+str(k+1)+'楼中厅',C,(-95.701,hall),pi/2-.345,'地理 C座 楼梯')
    attach(f,48.3,[(-42.167,46.586),(-46.702,47.245),(-49.177,47.245)],C)
def attach(f,deg,tail,block):
    # Do not cut across the curved gallery. Attach only at one of its
    # existing approach vertices and keep the first landing completely open.
    q=fan(56.694,deg)
    f.fill(1,strip([q]+tail,3.282))
    f.path(1,[q]+tail)
    f.spurs.append([fan(54.62,deg),q])
    f.cuts[1].append(Portal(*q,-radians(deg)-pi/2).space(-2.134,-.373,2.134,.393))
    f.place(1,'地理学院'+block[-2:]+'弧廊口',block,tail[0],pi/2-radians(deg),'地理学院 二楼 钟楼 弧形展廊')


def wing_a(f):
    hall=-46.724
    stairs(f,-65.728,-51.693,-58.736,-56.263,hall)
    # The ground-level door joins the double-height existing scale model
    # gallery through its central exhibition bay.
    f.fill(0,rect(-67.937,-58.098,-65.201,-54.202))
    f.joints.append([(-69.6422,-56.2201),(-67.4762,-56.223),(-65.728,-56.263)])
    f.cuts[0].append(rect(-68.217,-57.837,-67.19,-54.598))
    for k in range(5):
        f.fill(k,rect(-66.949,-60.226,-50.014,-44.159),rect(-65.872,-63.741,-51.546,-59.597))
        stops=[-65.728,-60.278,-51.693]+([-55.846] if k==1 else [])
        if k>=2:
            f.fill(k,rect(-116.759,-49.094,-60.445,-45.998))
            stops.extend([-113.838,-81.772,-75.405])
        if k==1:
            f.fill(k,rect(-70.412,-48.358,-65.973,-44.435))
            stops.append(room(f,k,A,'A208 专业绘图室',(-77.566,-43.917,-57.389,-34.738),hall,'drawing','绘图 桌 地理学院 专业教室'))
            f.window(k,Portal(-67.622,-34.738,0),16.598,'inner')
        if k==3:
            stops.append(room(f,k,A,'A404 研究生工作室',(-112.697,-63.807,-89.348,-49.802),hall,'studio','地理学院 A座 研究生卡座',40))
            f.window(k,Portal(-100.859,-63.807,pi),20.673,'north')
        if k==2 or k==4:
            stops.append(room(f,k,A,'A座制图教室' if k==2 else 'A座阅览室',(-112.697,-63.807,-89.348,-49.802),
                              hall,'drawing' if k==2 else 'books','地理学院 课堂 阅读 空间'))
            f.window(k,Portal(-100.859,-63.807,pi),20.673,'north')
        line(f,k,stops,hall)
        f.place(k,'地理学院A座'+str(k+1)+'楼东厅',A,(-60.278,hall),.239,'楼梯 钟楼 沙盘 电梯')
        if k>=2:
            f.place(k,'地理学院A座'+str(k+1)+'楼西廊',A,(-113.838,hall),pi/2,'地理 西翼 钟楼')
    attach(f,-34.5,[fan(64.3,-34.5),(-55.846,-42.114),(-55.846,hall)],A)


def wing_b(f):
    hall=7.22
    stairs(f,-103.869,-89.592,-4.518,-2.113,hall)
    doorway(f,B,(-135.741,-2.365),'樱园4号B座西厅',(-135.741,hall),pi-.578,'B座 西门 工学院')
    for k in range(5):
        f.fill(k,rect(-138.388,5.864,-88.055,8.682),
               rect(-105.309,-6.504,-87.398,7.283),rect(-93.452,-1.661,-86.082,4.152))
        stops=[-135.741,-119.035,-103.869,-89.592]
        if k==1:
            f.fill(k,rect(-88.313,-1.628,-85.021,1.659))
            f.cuts[1].append(rect(-85.538,-2.311,-84.582,2.519))
            f.spurs.append([(-82.93,0),(-85.037,0)])
            f.path(1,[(-89.592,0),(-85.037,0)])
        else:
            f.fill(k,rect(-88.139,-3.793,-65.429,8.371))
            f.path(k,[(-89.592,7.22),(-83.57,7.22),(-76.53,7.22),(-67.134,7.22),(-67.134,1.886),(-83.57,1.886),(-83.57,7.22)])
            f.place(k,'地理学院B座'+str(k+1)+'楼东廊',B,(-67.134,1.886),-1.443,'地理学院 东翼 钟楼')
            f.window(k,Portal(-75.946,8.371,0),17.604,'inner')
        if k in (1,2,4):
            name,kind={1:('B204 会议室','meeting'),2:('B302 研究生工作室','studio'),4:('B座城市模型室','terrain')}[k]
            stops.append(room(f,k,B,name,(-130.306,-6.113,-107.38,5.328),hall,kind,'樱园四号 地理学院 '+name,40 if k==2 else 0))
            f.window(k,Portal(-118.843,-6.113,pi),20.163,'court')
        if k!=0:
            f.fill(k,rect(-138.572,-7.642,-132.861,6.172))
            f.path(k,[(-135.741,hall),(-135.741,1.386),(-135.741,-5.633)])
        line(f,k,stops,hall)
        f.place(k,'地理学院B座'+str(k+1)+'楼中厅',B,(-89.592,hall),-1.028,'楼梯 弧形展廊')
        f.place(k,'地理学院B座'+str(k+1)+'楼西廊',B,(-135.741,hall),1.534,'地理 西翼 钟楼')
def generate():
    f=Floors(X,Z,4.605,27,1.932,5,elev)
    f.studios=[];f.spurs=[];f.joints=[]
    f.survey=json.load(open(root/'data/sysu.json'))['buildings']
    wing_a(f)
    wing_b(f)
    wing_c(f)
    q=f.compile(studios=f.studios)
    for paths,h in [(f.spurs,5.04),(f.joints,0.)]:
        for path in paths:q['paths'].append([[round(x,4),round(z,4),h] for x,z in path])
    (root/'data/geography.json').write_text(json.dumps(q,ensure_ascii=False,separators=(',',':'))+'\n')
    return q

if __name__=='__main__':
    q=generate()
    print(len(q['paths']),len(q['places']),len(q['studios']),len(q['stairs']))
