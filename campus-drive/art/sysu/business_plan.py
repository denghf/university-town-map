"""Shared public floor plan for Lan Garden 6.
Exterior proportions follow the OSM shell. Public room names/capacities use
the university's 2026 list. Room arrangement and stair locations are estimated.
Local x follows the long courtyard edge. z is negative towards the rear.
"""
from circulation import Floors,Portal,strip,rect,pair
from business_site import X,Z,yaw
from math import cos,sin,pi
from shapely.geometry import Point

H=4.05
DEPTH=8.64
WIDTH=2.478
PHI=.936
R=40.94
CX,CZ=58.63,-41.99
LENGTH=PHI*R
NAME='兰园6号'
def curve(t,out=0):
    a=max(0,min(PHI,t/R))
    r=R+out
    step=t-a*R
    return (CX+r*sin(a)+step*cos(a),CZ+r*cos(a)-step*sin(a))

def pivot(t=R*.472):
    return Portal(*curve(t),-.472)

def spot(p,k,name,pos,angle,alias='',**kw):
    p.place(k,name,NAME,pos,angle,'兰园6号 管理学院 人文社科楼 '+alias,**kw)

def flight(p,x,d,west):
    # Five successive storeys use two parallel runs. Ascending walkers
    # turn on the level landings, with no teleport between floors.
    t,u=x+DEPTH,x-2.736
    v=t+2.736
    for i in range(5):
        a,b=(x,t) if i%2==0 else (t,x)
        y=-(d+3.208*(i%2))
        p.stair(i,(a,y),(b,y))
        p.steps[-1].update(west=west)
    for i in range(6):
        if west:
            p.fill(i,rect(u-1.991,-10.287,x,-2.865) if i%2==0 else rect(t,-10.291,v+2.281,-2.864))
            for j,r in enumerate((u,v)):
                # The lower landing, the stairs and the corridor share a
                # node at each direction change. Only one landing is active.
                if j!=i%2:continue
                p.walk(i,[(r,-9.332),(r,-13.317)],3.672)
                q=x if j==0 else t
                p.path(i,[(q,-d),(r,-d),(r,-d-1.67),(r,-d-3.208),(r,-9.332)])
                if 0<i<5:p.path(i,[(q,-d-3.208),(r,-d-3.208)])
                if i in (2,3,4,5):
                    spot(p,i,'兰园6号'+['一','二','三','四','五','六'][i]+'楼西厅',(r,-d-1.67),0,'西楼梯')
        else:
            for j,r in enumerate((u,v)):
                if i%2!=j:continue
                q=x if j==0 else t
                p.fill(i,rect(min(q,r)-1.097,-51.019,max(q,r)+1.091,-44.31))
                p.walk(i,[(r,-45.21),(r,-43.21)],2.991)
                p.path(i,[(q,-d),(r,-d),(r,-d-3.208),(q,-d-3.208)])
                p.path(i,[(r,-d),(r,-45.21)])

def lobbies(p):
    front=Portal(0,0,0)
    p.gate(0,front,'管理学院',4.758,(0,6.8))
    p.walk(0,[(0,0),(0,-6.931),(0,-13.317),(0,-17.664)],6.132)
    p.fill(0,rect(-6.719,-16.071,6.421,-.006))
    p.gate(0,Portal(0,-17.664,pi),'西院',3.303,(0,-20.21))
    p.gate(0,Portal(0,-40.726,0),'北廊',3.268,(0,-38.121))
    p.walk(0,[(0,-40.726),(0,-43.21)],4.241)
    p.gate(0,Portal(64.93,-40.751,0),'东院',3.337,(64.93,-37.185))
    p.walk(0,[(64.93,-40.751),(64.93,-43.21)],4.126)
    spot(p,0,'管理学院大堂',(0,-6.931),1.279,'入口 院楼')
    for k in range(6):
        if k:
            p.fill(k,rect(-6.733,-16.677,6.281,-.456))
            p.path(k,[(0,-1.791),(0,-6.931),(0,-13.317)])
        p.walk(k,[(0,-13.317),(4.664,-13.317),(18.776,-13.317),
                   (24.416,-13.317),(30.73,-21.782),(35.217,-27.688),(42.226,-36.978),(46.978,-43.21)],4.301)
        p.walk(k,[(-4.517,-43.21),(0,-43.21),(10.3,-43.21),(21.764,-43.21),(35.876,-43.21),
                  (46.978,-43.21),(52.166,-43.21),(64.93,-43.21),(81.526,-43.21),
                  (86.12,-43.21),(93.337,-43.21),(106.482,-43.21),(110.941,-47.827)],3.439)
        p.fill(k,rect(-6.346,-54.866,3.702,-41.286),
                rect(17.616,-45.561,23.062,-41.451),rect(44.45,-45.467,51.14,-40.976))
        if k in (0,1,2,5):
            center=Point(113.603,-48.885)
            p.fill(k,center.buffer(7.916,quad_segs=16))
            p.cuts[k].append(rect(113.603,-57.189,122.242,-40.763))
            for j in range(32):
                a=(j+.5)*pi/32
                f=Portal(113.603+7.916*sin(a),-48.885+7.916*cos(a),-a)
                p.glass.append(dict(**f.info(),width=.782,level=k,key='round'))
            p.path(k,[(110.941,-47.827),(114.162,-48.657),(117.78,-48.657)])
        else:p.fill(k,rect(108.035,-50.586,113.132,-45.026))
    # The north-east cylinder can be reached from either corridor.
    spot(p,0,'兰园6号圆厅',(114.162,-48.657),1.762,'圆形 窗厅')
    spot(p,5,'兰园6号六楼眺台',(117.78,-48.657),1.431,'圆形 窗厅')
    flight(p,7.4,4.814,True)
    flight(p,24.5,46.258,False)


# The front glazing is a circular arc with two short straight tangents.
# The second-floor forecourt is reached from outside by twin stair flights.
def balcony(p):
    outer=[-19.871,-14.652,-8.17,0,*[LENGTH*j/24 for j in range(1,25)],LENGTH+4.895]
    track=[-16.166,-9.361,0,*[LENGTH*j/16 for j in range(1,17)],LENGTH+4.895,LENGTH+11.4,LENGTH+19.17]
    t=.472*R
    track[track.index(LENGTH*8/16)]=t
    outer[outer.index(LENGTH*12/24)]=t
    middle=3.619
    for k in (0,1,2,3):
        line=[curve(a,-middle) for a in track]
        p.walk(k,[(24.416,-13.317),(35.797,-13.317),(38.729,-9.026)]+line+[(93.337,-43.21)],5.994)
        p.cuts[k].append(strip([curve(t,-.61) for t in track],1.286))
        for a,b in zip(track,track[1:]):
            c=.5*(a+b)
            if k<2 and abs(c-t)<1.593:continue
            f=Portal(*curve(c,-.578),-max(0,min(PHI,c/R)))
            p.glass.append(dict(**f.info(),width=b-a+.061,level=k,key='arc'))
        if k<2:
            p.gate(k,pivot(),'管理学院 · ' + ('河畔入口' if k==0 else '观景平台'),4.242)
            p.walk(k,[curve(t),curve(t,-middle)],4.154)
        if k in (0,2):
            # Short branch into the smaller of the two planted courts.
            p.walk(k,[curve(-9.361,-middle),(49.269,-12.262),(55.642,-15.838),(55.691,-20.592)],3.684)
            if k:p.fill(k,rect(53.861,-21.953,57.478,-17.916))
            if not k:
                p.gate(0,Portal(55.691,-22.219,pi),'东院中庭',2.714,(55.691,-24.934))
                p.walk(0,[(55.691,-20.592),(55.691,-22.219)],3.721)
    # Routes include short approach paths at the same exact heights as the
    # adjacent room. The soffit is drawn with the balcony rather than a roof.
    p.path(0,[curve(t),curve(t,4.612),(77.813,3.439)])
    stairs=[((30.119,2.31),(38.759,2.31)),
            (curve(LENGTH+4.895+DEPTH,3.36),curve(LENGTH+4.895,3.36))]
    for a,b in stairs:
        p.stair(0,a,b,3.014)
        p.steps[-1].update(exposed=True)
    p.path(0,[stairs[1][0],(103.424,-26.013)])
    p.path(0,[stairs[0][0],(28.282,2.31),(29.11,7.52)])
    line=[stairs[0][1]]+[curve(v,3.36) for v in outer[1:-1]]+[stairs[1][1]]
    deck=[*map(lambda a:curve(a,-.043),outer),*map(lambda a:curve(a,5.641),reversed(outer))]
    # The internal operation checks only the enclosed levels. Balcony
    # circulation is appended after that check and uses its own parapet.
    extra=[[curve(t),curve(t,3.36)],line]
    spot(p,0,'管理学院河畔入口',curve(t,-middle),-.472,'玻璃幕墙')
    spot(p,1,'兰园6号二楼露台',curve(t,3.36),pi-.472,'观景平台 外楼梯',outdoor=True)
    spot(p,3,'兰园6号弧形窗廊',curve(t,-middle),pi-.65,'四层 观景廊')
    return dict(edge=list(map(pair,deck)),line=outer,paths=[[[*pair(q),H]for q in v] for v in extra])


# The large auditorium occupies a two-storey volume. Its stepped floor and
# cross-aisles are joined on both levels by the lecture-room module.
def west_hall(p):
    p.walk(0,[(0,-6.931),(-6.281,-6.931),(-10.312,-6.931)],3.012)
    p.fill(0,rect(-27.641,-16.649,-7.743,-1.177))
    p.path(0,[(-10.312,-6.931),(-10.312,-9.197),(-17.021,-9.197),(-24.806,-9.197)])
    p.path(0,[(-10.312,-9.197),(-10.312,-3.436),(-24.806,-3.436),(-24.806,-9.197),(-24.806,-14.812),(-10.312,-14.812),(-10.312,-9.197)])
    spot(p,0,'119 学生活动室',(-10.312,-9.197),-pi/2,'活动室 85人')
    p.gate(0,Portal(-8.645,-48.571,pi/2),'106 讲学厅',2.886)
    p.walk(0,[(0,-43.21),(-4.517,-43.21),(-4.517,-48.571),(-8.645,-48.571)],3.546)
    p.walk(1,[(0,-6.931),(-4.207,-6.931),(-10.924,-6.931),(-18.677,-6.931),(-18.677,-16.414)],5.03)
    p.fill(1,rect(-27.882,-20.121,-8.953,-12.712))
    for x in [-23.157,-13.927]:
        p.path(1,[(-18.677,-16.414),(x,-16.414),(x,-20.121)])
        p.gate(1,Portal(x,-20.121,pi),'106 二楼后厅',2.922)
    spot(p,1,'106 厅二楼入口',(-18.677,-16.414),-.052,'讲学厅 楼座')


def annex(p):
    # Two shorter and one larger stepped teaching room face the north arcade.
    theatres=[]
    for code,left,right,rows,across in [
        (230,-6.317,17.515,18,9),(229,51.093,81.586,16,15),(228,83.092,106.151,18,9)]:
        door=round(left+3.216,3)
        mid=-50.908
        p.fill(1,rect(left,-56.08,right,-45.267))
        p.walk(1,[(door,-43.21),(door,-45.267),(door,mid)],2.747)
        theatres.append(dict(code=str(code),left=left,right=right,rows=rows,across=across,door=door,z=mid))
        spot(p,1,str(code)+(' 报告厅' if code==229 else ' 阶梯课室'),(door,mid),pi/2,'阶梯教室 讲学厅 小报告厅')
    return theatres

def meeting_rooms(p):
    rooms=[]
    index=[
       (2,'302',50.663,76.318,40),
       (2,'363',77.117,88.862,12),(2,'365',89.874,104.476,16),
       (4,'525',52.014,62.879,10),(4,'527',63.646,74.511,10),
       (5,'602',50.867,77.921,34),(5,'621',78.869,90.424,10),(5,'623',91.164,102.719,10)]
    for j,letter in enumerate('ABCD'):
        left=-6.738+j*6.778
        index.append((2,'358'+letter,left,left+6.241,8))
    for k,code,l,r,n in index:
        x=round((l+r)/2,4)
        small=n<=8
        z=-50.961
        door=x if small else round(r-1.938,4)
        front=-47.271
        p.fill(k,rect(l,-56.064,r,-45.441))
        p.walk(k,[(door,-43.21),(door,-45.441),(door,front)],2.332)
        # Stop the aisle in front of the first chair. The meeting tables
        # aren't shortcuts, even when two rows are close together.
        if small:
            p.path(k,[(door,front),(x+2.013,front),(x+2.013,z),(x+2.013,-54.831),
                (x-2.013,-54.831),(x-2.013,z),(x-2.013,front),(door,front)])
            dest=(x+2.013,z)
        else:
            p.path(k,[(door,front),(door,z),(door,-54.627),(l+1.843,-54.627),
                      (l+1.843,z),(l+1.843,front),(door,front)])
            dest=(door,z)
        rooms.append(dict(code=code,level=k,x=x,z=z,left=l,right=r,n=n,door=door))
        spot(p,k,code+(' 会议室' if n>10 else ' 讨论室'),dest,-.403 if small else -pi/2,'会议室 讨论室')
    return rooms
def connect(p,annex,rooms):
    # Split the continuous corridor at every branch before merging it
    # with the outdoor graph. Crossings on other storeys stay independent.
    junctions=[(1,q['door']) for q in annex]+[(m['level'],m['door']) for m in rooms]
    for level,door in junctions:
        for row in p.paths:
            if abs(row[0][2]-level*H)>.01:continue
            for i,((x,z,y),(u,v,b)) in enumerate(zip(row,row[1:])):
                if abs(z+43.21)<.014 and abs(v+43.21)<.014 and min(x,u)<door<max(x,u):
                    row.insert(i+1,[door,-43.21,y])
                    break
            else:continue
            break
        else:
            # The westernmost 358 room begins just beyond the first node.
            assert door< -4.517 and level==2
            p.walk(level,[(door,-43.21),(-4.517,-43.21)],2.362)
def generate():
    p=Floors(X,Z,H,24,WIDTH,6)
    lobbies(p)
    deck=balcony(p)
    deck['paths'].extend([
        [[0,-20.21,0],[0,-29.41,0],[0,-38.121,0]],
        [[55.691,-24.934,0],[60.841,-30.22,0],[64.93,-34.73,0],[64.93,-37.185,0]]
    ])
    spot(p,0,'兰园6号西院',(0,-29.41),1.334,'天井 回廊',outdoor=True)
    spot(p,0,'兰园6号东院',(60.841,-30.22),1.163,'天井 回廊',outdoor=True)
    west_hall(p)
    halls=annex(p)
    rooms=meeting_rooms(p)
    connect(p,halls,rooms)
    return p.write('business.json',angle=yaw,deck=deck,annex=halls,meetings=rooms)
if __name__=='__main__':
    q=generate()
    print('Business school',len(q['places']),'destinations')
