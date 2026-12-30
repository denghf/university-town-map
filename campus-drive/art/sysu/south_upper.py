"""Additional public circulation in Xiaoyuan 4, on the east bank.
The B404 classroom is left intact, with a narrow bypass on the creek side.
The public display rooms along the links are an interpretation for the game.
"""
from math import pi
from circulation import Portal,rect

def extend(f,spot,front):
    rooms=[]
    def core(l,r,z1,z2,street,letter):
        for k in range(1,5):
            for x in [l,r]:
                f.fill(k,rect(x-1.922,min(z1,z2)-1.633,x+1.922,street+1.397))
                f.path(k,[(x,street),(x,z1),(x,z2)])
            spot(k,'南楼 '+letter+' 座'+str(k+1)+'楼梯厅',letter,(l,street),94,'梯厅')
            if k==4:continue
            z=z1 if k%2 else z2
            a,b=(l+1.922,z),(r-1.922,z)
            f.stair(k,a if k%2 else b,b if k%2 else a)
            f.path(k,[(l,z),a] if k%2 else [(r,z),b])
            f.path(k+1,[(r,z),b] if k%2 else [(l,z),a])

    # The east and west groups each get a pair of alternating flights.
    core(38.672,52.447,-12.443,-16.858,-8.081,'A')
    core(-59.521,-45.859,69.936,66.529,74.779,'C')
    for k in range(2,5):
        for i,p in enumerate(front):
            x,z=p
            f.fill(k,rect(x-5.379,z-3.132,x+1.982,z+3.224))
            spot(k,'南楼 '+'ABC'[i]+' 座'+str(k+1)+'楼西厅','ABC'[i],p,91)
        f.walk(k,[front[0],(30.37,-8.081),(30.37,2.746),(30.37,10.981),
                  (30.37,19.73),(30.37,30.462)],5.013)
        f.walk(k,[front[1],(-22.649,33.697)],4.181)
        f.walk(k,[(-22.649,33.697),(-22.649,44.18),(-22.649,52.516),(-22.649,60.712),
                  (-22.649,74.779)],5.013)
        f.walk(k,[front[2],(-62.554,74.779),(-59.521,74.779),(-45.859,74.779),
                  (-36.187,74.779),(-22.649,74.779)],4.518)
        f.fill(k,rect(27.866,27.418,33.498,34.917),rect(-25.156,72.412,-20.142,77.032))
        for x,z,key,d in [(27.872,10.981,'AB',.003706),(-25.184,52.516,'BC',.003251)]:
            f.window(k,Portal(x,z,pi/2-d),21.565)
            pos=(30.37,10.981) if x>0 else (-22.649,52.516)
            spot(k,'南楼 '+key+' '+str(k+1)+'楼观景廊',key[0],pos,-85,'中庭 窗廊')
    # The same rising pair in B continues to the fifth storey.
    f.fill(3,rect(24.772,23.211,29.812,29.686))
    f.path(3,[(27.194,28.401),(27.194,25.073),(24.772,25.073)])
    f.stair(3,(24.772,25.073),(15.376,25.073))
    f.fill(4,rect(9.006,22.632,15.376,30.932))
    f.path(4,[(15.376,25.073),(12.307,25.073),(12.307,28.401)])
    spot(4,'南楼 B 座五楼','B',(12.307,25.073),-90,'药学院')
    for k in [2,4]:
        f.walk(k,[(-22.649,33.697),(-11.792,33.187),(-3.529,33.187),(3.034,33.187),
                (12.307,33.187),(27.446,33.187),(30.37,30.462)],3.962)
        f.walk(k,[(12.307,28.401),(12.307,33.187)],3.947)
        spot(k,'B501 门前' if k==4 else '南实验楼三楼中厅','B',(-3.529,33.187),0,'药学院')
        if k==4:spot(k,'B502 门前','B',(3.034,33.187),0,'药学院')
    f.walk(3,[(-22.649,33.697),(-13.591,33.697),(-13.591,37.454),
              (1.627,37.454),(16.137,37.454),(16.137,32.119)],2.862)
    f.walk(3,[(27.194,32.119),(30.37,30.462)],3.717)
    spot(3,'B404 室外回廊','B',(1.627,37.454),90,'药学院')

    # Return the original A and C galleries to their window bays.
    for k in range(5):
        f.walk(k,[(30.37,-8.081),(38.672,-8.081),(52.447,-8.081),(61.717,-8.081),
                  (64.628,-10.442)],3.75)
        f.fill(k,rect(56.121,-16.983,67.943,-5.341))
        f.window(k,Portal(67.943,-11.147,-pi/2),9.664,'east')
        spot(k,'南楼 A 座'+str(k+1)+'楼东窗','A',(64.628,-10.442),85,'东窗')
        if not k:
            spot(k,'D102 门前','A',(52.447,-8.081),180,'南实验楼 D102B 材料分析')
        if k:
            f.walk(k,[(-36.187,74.779),(-36.187,80.399),(-45.21,80.399)],4.567)
            f.fill(k,rect(-55.032,76.049,-26.711,82.887))
            f.window(k,Portal(-40.864,82.887,0),26.728,'bank')
            spot(k,'南楼 C 座'+str(k+1)+'楼水岸窗','C',(-45.21,80.399),180,'谷河')
            if k==1:
                # Split the old path on the exact new stair approaches.
                for line in f.paths:
                    if line[0][2]==line[-1][2]==f.h:
                        for n,(u,z,_) in enumerate(line):
                            if u==-62.554 and z==74.779 and n+1<len(line) and line[n+1][0]==-36.187:
                                line[n+1:n+1]=[[-59.521,z,f.h],[-45.859,z,f.h]]
                                break

        # Two 17 m deep blocks connect A-B and B-C. Provide a display
        # gallery beside each circulation strip, separated by a glazed wall.
        for j,(u,z) in enumerate([(30.37,10.981),(-22.649,52.516)]):
            left=u+2.5065
            right=left+10.713
            north,south=z-8.993,z+8.993
            title=[['南楼材料展厅','矿物标本室','测绘图册室','科学研习室','材料讨论室'],
                   ['E101 会议室','校园植物展厅','植物阅读室','滨水研讨室','植物图册室']][j][k]
            kind=[['crystal','rock','books','tables','tables'],
                  ['meeting','plant','books','tables','books']][j][k]
            rooms.append(dict(k=k,x=left,z=z,w=right-left,d=south-north,name=title,kind=kind,group='BC'[j]))
            f.fill(k,rect(left-.054,north,right,south))
            door=z-6.762
            f.path(k,[(u,z),(u,door),(left,door),(left+1.447,door),(left+1.447,z),(left+1.447,z+6.8)])
            f.path(k,[(left+1.447,door),(right-1.552,door),(right-1.552,z),(right-1.552,z+6.8),(left+1.447,z+6.8)])
            spot(k,title,'BC'[j],(left+1.447,door),148,'活动公区 '+('E101 教学中心' if title.startswith('E101') else '展廊'))
    # Turn onto the exact classroom threshold from either direction.
    for p in f.paths:
        for j in range(len(p)-1,0,-1):
            a,b=p[j-1],p[j]
            if a[2]!=b[2] or a[0]!=b[0]:continue
            for r in rooms:
                door=round(r['z']-6.762,4)
                if (abs(a[2]-r['k']*f.h)<.01 and abs(a[0]+2.5065-r['x'])<.006 and
                    min(a[1],b[1])<door<max(a[1],b[1])):
                    p.insert(j,[a[0],door,a[2]])
    return rooms
