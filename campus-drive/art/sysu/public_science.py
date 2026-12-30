"""Imagined galleries on the upper floors of the two science buildings.
No staff locations, active equipment or operational layouts are represented.
"""
from math import pi
from circulation import rect

# Split rooms and gallery openings before generating the wall polygons.
# Local coordinates are relative to (-300, -4100) in the same plan as 1/2F.
def upper(f,A,B):
    booths=[]
    def row(k,building,limits,v,back,aisle,program):
        assert len(limits)==len(program)+1
        sg=1 if back>v else -1
        for i,(title,kind) in enumerate(program):
            a=limits[i]+.218
            b=limits[i+1]-.218
            x=(a+b)*.5
            z=v+sg*2.424
            f.fill(k,rect(a,v,b,back),rect(x-1.371,v-sg*1.817,x+1.371,v+sg*.781))
            f.path(k,[(x,aisle),(x,v),(x,z)])
            f.place(k,title,building,(x,z),pi if sg>0 else 0,'兰园5号 科普展厅 '+str(k+1)+'楼',simulated=True)
            booths.append(dict(k=k,x=round(x,4),v=v,back=back,width=round(b-a,4),sg=sg,title=title,kind=kind))
        return [(a+b)*.5 for a,b in zip(limits,limits[1:])]
    f.stair(1,(24.761,5.099),(24.761,17.639),2.584,27)
    f.path(1,[(27.11,1.022),(24.761,1.022),(24.761,5.099)])
    f.stair(2,(28.17,17.639),(28.17,5.099),2.942,20)
    f.stair(3,(24.761,5.099),(24.761,17.639),2.584,20)
    for k,(north,south) in enumerate([
       ([('地形与海岸展室','land'),('海洋可视化厅','wave'),('风场与云图展室','wind'),('气候科普讲堂','lecture')],
        [('气候读图室','maps'),('科普研讨室','round'),('观测模型展廊','satellite')]),
       ([('城市模型展厅','city'),('桥梁与结构展室','truss'),('交通可视化厅','route'),('工程交流厅','round')],
        [('结构设计工坊','maps'),('建筑模型展','city'),('工程科普讲堂','lecture')]),
       ([('天文影像廊','space'),('星体模型室','orbits'),('数字天象厅','stars'),('星空讲堂','lecture')],
        [('天文阅览室','maps'),('行星展廊','orbits'),('科普沙龙','round')])
       ],2):
        z=-10.61
        f.fill(k,rect(15.244,-13.483,85.39,-7.721),rect(21.352,-9.811,34.741,22.83))
        n=row(k,A,[15.372,32.8,50.5,67.8,85.28],-14.365,-36.641,z,north)
        s=row(k,A,[36,52.2,68.6,85.18],-6.761,17.635,z,south)
        f.path(k,[(u,z) for u in sorted(n+s+[32.221,51.512])])
        f.path(k,[(32.221,z),(32.221,1.022),(32.221,20.217)])
        if k!=3:f.path(k,[(32.221,20.217),(28.17,20.217),(24.761,20.217),(24.761,17.639)])
        if k==2:f.path(k,[(28.17,20.217),(28.17,17.639)])
        elif k==3:f.path(k,[(28.17,5.099),(28.17,1.022),(24.761,1.022),(24.761,5.099)])
        if k==3:f.path(k,[(28.17,1.022),(32.221,1.022)])
        f.place(k,['超算三层自然展廊','超算四层工程展廊','超算五层天文展廊'][k-2],A,(51.512,z),pi/2,'兰园5号 超算中心 公共展廊',simulated=True)
    # An independent public electronics route joins the original visitor
    # bridge on level two. There is no crossing over the road on 3/4F.
    f.fill(1,rect(-48.61,-33.586,-27.119,-28.116),rect(-31.116,-32.31,-25.737,-24.343))
    f.path(1,[(-30.816,-26.874),(-30.816,-30.693),(-32.363,-30.693)])
    f.stair(1,(-32.363,-30.693),(-44.913,-30.693),2.681,27)
    f.stair(2,(-44.913,-26.874),(-32.363,-26.874),2.942,20)
    for k,(north,south) in enumerate([
       ([('光的颜色展厅','spectrum'),('成像与镜头工坊','lens'),('光电科普讲堂','lecture')],
        [('光电交流室','round'),('色彩观察室','spectrum'),('光电阅览室','maps'),('信号演示厅','pulse')]),
       ([('电子艺术展廊','pulse'),('像素与显示展厅','pixel'),('电子信息教室','lecture')],
        [('创客展示区','truss'),('影像资料室','maps'),('数字城市展台','city'),('电子设计沙龙','round')])
       ],2):
        z=-18.825
        f.fill(k,rect(-92.43,-21.734,-19.795,-15.972),rect(-50.63,-37.18,-28.51,-20.661))
        n=row(k,B,[-92.166,-78.43,-64.526,-50.893],-22.671,-39.574,z,north)
        s=row(k,B,[-92.116,-73.45,-55.166,-37.323,-19.925],-14.972,-3.268,z,south)
        f.path(k,[(u,z) for u in sorted(n+s+[-47.683,-30.816,-55.749])])
        if k==2:f.path(2,[(-44.913,-30.693),(-47.683,-30.693),(-47.683,-26.874),(-44.913,-26.874)])
        f.path(k,[(-47.683,-26.874),(-47.683,z)])
        f.path(k,[(-30.816,-26.874),(-30.816,z)])
        if k==3:f.path(k,[(-32.363,-26.874),(-30.816,-26.874)])
        f.place(k,'电子信息三楼光学廊' if k==2 else '电子信息四楼展示廊',B,(-55.749,z),-pi/2,'兰园5号B座 电子与信息工程学院',simulated=True)
    return booths
