"""Yingyuan 2 public interiors. Room uses are drawn from SESE notices and
photographs when available. Exact placement, connectors and public displays
are a reconstruction. Preserve the two endpoints of the former E stairs.
"""
from math import pi
from circulation import Floors,Portal,rect

X,Z=-1029.155,-3682.375
H=4.644
def generate():
    f=Floors(X,Z,H,27,2.606,6)
    rooms=[]
    galleries=[]
    def spot(k,name,pos,a,words=''):
        f.place(k,name,'樱园2号',pos,a,'环境科学与工程学院 环科 环境大楼 '+words)
    def stairwell(k,l,r,near,far,street):
        # Even and odd runs stand side by side, sharing two landings.
        for x in [l,r]:
            f.fill(k,rect(x-1.97,far-1.337,x+1.97,street+1.162))
            if x>46 and street< -20:f.path(k,[(x,near),(x,far)])
            else:f.path(k,[(x,street),(x,near),(x,far)])
        if k==5:return
        t=near if not k%2 else far
        a,b=(l+1.97,t),(r-1.97,t)
        f.path(k,[(l,t),a] if not k%2 else [(r,t),b])
        f.path(k+1,[(r,t),b] if not k%2 else [(l,t),a])
        f.stair(k,a if not k%2 else b,b if not k%2 else a)

    # Rear lectern aisle -> covered footbridge. The approach in the
    # original hall is rotated by a fraction of a degree.
    first=26.381
    gate=Portal(23.247,-11.055,pi/2)
    hub=(first,-11.055)
    f.gate(0,gate,'B103',2.327,(22.034,-11.054))
    f.fill(0,rect(23.247,-12.62,31.863,-8.742))
    f.path(0,[gate.at(0,0),(25.466,-11.055),hub])
    f.path(0,[hub,(first,-8.742)])
    f.stair(0,(first,-8.742),(first,1.842),2.646)
    f.fill(1,rect(24.914,1.842,28.226,3.964))
    exit=Portal(first,3.964,0)
    f.gate(1,exit,'北实验楼',2.54)
    f.path(1,[(first,1.842),(first,2.943),(first,3.964)])
    f.walk(1,[(first,2.943),(30.38,2.943),(30.38,-2.397)],2.037)
    f.fill(1,rect(24.978,1.885,29.24,3.963))

    a_names=['A104 会议室','A206 会议室','水文研讨室','环境规划室','环境监测研习室','环境学术沙龙']
    b_names=[['B102 室','B104 会议室'],['环境遥感研习室','环境资料室'],['气象研习室','自然教育室'],['河流生态研讨室','生态图册室'],['环境读书室','地球系统研讨室'],['环境科学阅读室','环境工程研讨室']]
    for k in range(6):
        # A block. Retain the narrow 3.5 m neck in the site plan.
        entry=(25.466,-11.055)
        street=-28.956
        f.walk(k,[entry,(25.466,-17.624),(25.466,-23.336),(25.466,street)],2.26)
        f.fill(k,rect(24.349,-30.822,49.725,-26.798))
        stairwell(k,28.014,47.623,-46.232,-50.178,street)
        f.fill(k,rect(25.026,-52.174,49.731,-43.794))
        f.fill(k,rect(25.029,-43.966,30.077,street))
        f.fill(k,rect(45.593,-43.964,49.71,street))
        l=30.351
        r=39.125 if k==0 else 45.304
        gate_x=l+1.851
        f.fill(k,rect(l,-43.523,r,-30.731))
        f.path(k,[(25.466,street),(28.014,street),(gate_x,street),(38.04,street),(47.623,street)])
        f.path(k,[(gate_x,street),(gate_x,-30.822),(gate_x,-32.242),(gate_x,-37.076),(gate_x,-41.637)])
        name=a_names[k]
        kind=['long','forum','map','map','study','forum'][k]
        rooms.append(dict(name=name,k=k,l=l,r=r,t=-43.523,b=-30.822,door=gate_x,kind=kind,s=1))
        spot(k,name,(gate_x,-32.242),.54,'A座 '+('会议 座谈会' if k<2 else '研讨'))
        spot(k,'环境学院A座'+str(k+1)+'楼梯厅',(28.014,street),pi/2)
        f.window(k,Portal(49.71,-36.995,-pi/2),9.469,'garden')
        f.path(k,[(47.623,street),(47.623,-36.995),(47.623,-46.232)])
        spot(k,'环境楼东窗'+str(k+1)+'楼',(47.623,-36.995),pi/2,'景观窗')

        # B block. Preserve the opening through the middle of the long
        # facade beside the gallery taking people south to Yingyuan 3.
        bend=(29.987,-11.055)
        f.fill(k,rect(28.915,-12.532,30.914,-3.46))
        if k:
            f.walk(k,[entry,hub,bend,(30.38,-2.397)],2.882)
        else:
            f.walk(k,[hub,bend,(30.38,-2.397)],2.892)
        street=-2.397
        f.fill(k,rect(29.275,-4.227,65.219,-.834))
        stairwell(k,41.628,56.152,-5.965,-8.991,street)
        f.fill(k,rect(39.642,-10.217,58.185,-4.119))
        line=[(30.38,street),(41.628,street),(56.152,street),(63.407,street)]
        for j,(l,r) in enumerate([(33.974,48.875),(49.259,64.888)]):
            t,b=-.834,7.471
            door=l+1.574
            f.fill(k,rect(l,t-.184,r,b))
            line.append((door,street))
            f.path(k,[(door,street),(door,t),(door,t+1.754),(door,3.268),(door,5.823)])
            name=b_names[k][j]
            kind='books' if any(key in name for key in ('资料','读书','阅读','图册','教育')) else 'table'
            if not k:kind='table' if j else 'reception'
            rooms.append(dict(k=k,l=l,r=r,t=t,b=b,name=name,door=door,kind=kind,s=-1))
            spot(k,name,(door,3.268),pi/2,'B座 '+('会议' if kind=='table' else ''))
        f.path(k,sorted(line))
        spot(k,'环境学院B座'+str(k+1)+'楼梯厅',(41.628,street),pi/2)
        if k:
            # A window gallery opens to the river above the existing hall.
            f.fill(k,rect(-3.95,-12.619,25.642,-8.218))
            f.fill(k,rect(-3.8,-8.317,23.496,-.776))
            f.window(k,Portal(8.898,-12.619,pi),23.448,'water')
            f.path(k,[entry,(21.187,-11.055),(9.242,-11.055),(-1.781,-11.055),
                      (-1.781,-4.918),(9.242,-4.918),(21.187,-4.918),(21.187,-11.055)])
            name=['','珠江展廊','大气环境展廊','湿地生态展廊','海岸带展廊','环境楼观景廊'][k]
            galleries.append(dict(k=k,name=name))
            spot(k,name,(21.187,-4.918),-pi/2,'环境主题 展览')
            spot(k,'环境楼'+str(k+1)+'楼河景窗',(9.242,-11.055),0,'河岸 观景廊')
    return f.write('environment.json',rooms=rooms,galleries=galleries)
if __name__=='__main__':generate()
