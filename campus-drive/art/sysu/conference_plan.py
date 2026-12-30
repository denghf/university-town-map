"""Reconstruction of the public spaces under the two glazed bridges.
The two footprints and central court are retained. Interior doors and stairs
are a walkable interpretation of the published facilities and photographs.
"""
import json
from math import pi,cos,sin,sqrt
from shapely.geometry import Polygon
from circulation import Floors,root,rect,strip,Portal,polygon

X,Z,H=-566.41,-3862.4,4.27
A,B='行政会议中心A座','行政会议中心B座'
def diag(u,r):return ((u-r)/sqrt(2),(u+r)/sqrt(2))
def sea(a,r):return -r*cos(a),r*sin(a)

def north(p):
    p.gate(0,Portal(11.817,-61.741,-pi/2),'行政会议中心 A',4.408,(20.02,-61.74))
    for x,a in [(3.561,pi/2),(-26.711,-pi/2)]:
        p.gate(0,Portal(x,-65.456,a),'内庭',3.517)
        p.gates[-1]['garden']=True
    for k in range(5):
        p.fill(k,rect(3.561,-87.336,11.817,-46.31),rect(-31.87,-88.976,8.77,-82.663),
             rect(-33.741,-84.362,-27.06,-48.317),rect(-28.38,-51.897,8.64,-49.21),
             rect(-52.512,-55.294,-28.411,-47.123),rect(-33.148,-53.456,-26.711,-46.425),
             rect(-33.573,-73.24,-26.711,-56.785),rect(-5.189,-59.244,9.767,-45.483),
             rect(-14.56,-51.49,-10.73,-44.32))
        # Through corridors just inside the courtyard line.
        p.path(k,[(4.639,-69.783),(4.639,-81.296),(4.639,-85.193),(-29.519,-85.193),
                  (-29.519,-65.456),(-29.519,-50.506),(-12.76,-50.506),(1.661,-50.506),(8.303,-50.506)])
        p.path(k,[(4.639,-69.783),(4.639,-65.456),(8.303,-65.456),(8.303,-61.741),(8.303,-50.506)])
        p.path(k,[(-29.519,-50.506),(-36.556,-50.506),(-44.749,-50.506)])
        p.path(k,[(-12.76,-50.506),(-12.76,-46.268)])
        p.window(k,Portal(-52.512,-51.251,-pi/2),6.134)
        p.window(k,Portal(-8.98,-82.663,0),16.37)
        for x in [-25.69,-19.557]:p.window(k,Portal(x,-51.897,pi),4.93)
        for z in [-70.596,-59.187]:p.window(k,Portal(-26.711,z,-pi/2),3.847)
        for z in [-73.612,-61.629]:p.window(k,Portal(3.561,z,pi/2),3.337)
        for v in [-69.783,-81.296]:p.path(k,[(4.639,v),(6.978,v),(9.627,v)])
        if k<4:
            x=9.627 if k%2 else 6.978
            a,b=(-79.762,-71.542) if k%2 else (-71.542,-79.762)
            p.stair(k,(x,a),(x,b))
            p.path(k,[(x,-81.296 if k%2 else -69.783),(x,a)])
            p.path(k+1,[(x,b),(x,-69.783 if k%2 else -81.296)])
        if not k:
            p.path(k,[(3.561,-65.456),(4.639,-65.456)])
            p.path(k,[(-26.711,-65.456),(-29.519,-65.456)])
            p.path(k,[(11.817,-61.741),(8.303,-61.741)])
        if k==2:
            p.fill(k,rect(-26.871,-48.877,-11.146,-43.526),rect(-14.58,-49.614,-11.421,-46.217))
            p.window(k,Portal(-20.11,-43.526,0),11.591)
            p.place(k,'A301 会议室',A,(-12.76,-46.268),-pi/2,'40座 行政楼 三楼')
        elif k:
            p.place(k,'行政 A 座'+str(k+1)+'楼西廊',A,(-44.749,-50.506),-1.915,'行政楼 湖景')
        if k:
            p.place(k,'行政 A 座'+str(k+1)+'楼回廊',A,(-9.61,-85.193),1.777,'行政楼 北庭')
            p.path(k,[(-9.61,-85.193),(-29.519,-85.193)])
    p.place(0,'行政 A 座大堂',A,(8.303,-61.741),-.797,'中轴草坪 行政楼入口')
    p.place(0,'行政中心内庭',A,(-11.68,-65.456),-2.744,'庭院 内院',court=True)
    p.place(0,'行政 A 座西窗',A,(-44.749,-50.506),-1.736,'湖景')

def bridges(p):
    for k in range(1,5):
        # Two links, with a broad landing above the central drive.
        p.fill(k,rect(-15.078,-46.586,-10.73,-7.358),
          rect(6.218,-48.626,10.642,14.812),rect(-13.138,-37.184,8.921,-33.293))
        p.path(k,[(-12.76,-46.268),(-12.76,-35.239),(-12.76,-25.417),(-12.76,-8.874)])
        p.path(k,[(8.303,-50.506),(8.303,-35.239),(8.303,-25.417),(8.303,13.99)])
        p.path(k,[(-12.76,-35.239),(8.303,-35.239)])
        for v in [-15.078,10.642]:
            p.window(k,Portal(v,-27.941,pi/2 if v<0 else -pi/2),25.214,'balcony')
        for v in [-10.73,6.218]:
            p.window(k,Portal(v,-24.12,pi/2 if v>0 else -pi/2),16.43,'balcony')
        for v in [-37.184,-33.293]:p.window(k,Portal(-2.104,v,0 if v>-36 else pi),15.628,'balcony')
        p.place(k,'行政中心'+str(k+1)+'楼东连廊',A,(8.303,-25.417),2.948,'行政楼 B座 中轴 连桥')
        p.place(k,'行政中心'+str(k+1)+'楼西连廊',B,(-12.76,-25.417),-.367,'行政楼 A座 临湖 观景')

def south(p):
    # The diagonal doors of B102 open into the west and east foyers.
    u=12.53
    d=10.452
    w,e=diag(-u,d),diag(u,d)
    p.gate(0,Portal(-17.613,-13.362,pi),'行政会议中心 B',3.819,(-17.613,-18.35))
    p.gate(0,Portal(12.973,15.931,-pi/2),'B 座东厅',3.57,(22.611,15.931))
    for k in range(5):
        p.fill(k,rect(-52.609,-8.915,-31.881,-2.526),
             rect(-33.913,-12.776,-17.619,-.577),
             rect(-20.528,-12.751,-14.832,-4.923),
             rect(-16.724,-12.43,-9.898,-6.759),
             rect(5.349,12.868,12.444,20.939))
        p.path(k,[(-17.613,-8.874),(-19.841,-8.874)])
        p.path(k,[(-19.841,-10.153),(-19.841,-8.874),(-19.841,-6.283),(-19.841,-3.596)])
        p.path(k,[(-31.652,-10.153),(-31.652,-6.283),(-31.652,-3.596),(-33.384,-3.596),
                  (-33.384,-5.691),(-40.614,-5.691)])
        p.path(k,[(-31.652,-10.153),(-19.841,-10.153)])
        if k<4:
            z=-3.596 if k%2 else -6.283
            a,b=(-29.814,-21.599) if k%2 else (-21.599,-29.814)
            p.stair(k,(a,z),(b,z))
            p.path(k,[(-31.652 if k%2 else -19.841,z),(a,z)])
            p.path(k+1,[(b,z),(-19.841 if k%2 else -31.652,z)])
        if not k:
            p.fill(k,rect(-21.221,-13.362,-12.923,-7.632),
                 strip([(-17.613,-8.874),(-17.613,-3.019),w],3.077),
                 strip([e,(4.495,18.027),(8.303,18.027)],3.061),
                 rect(4.852,13.396,12.973,18.524))
            p.path(k,[(-17.613,-13.362),(-17.613,-8.874),(-17.613,-3.019),w])
            p.path(k,[e,(4.495,18.027),(8.303,18.027),(8.303,15.931),(12.973,15.931)])
            p.obstacles[k].append(Polygon([diag(x,y) for x,y in [(-u,4.612),(-u,28.334),(u,28.334),(u,4.612)]]))
            for a in [1,-1]:
                pt=diag(u*a,d)
                p.cuts[k].append(strip([diag(a*u,d-1.535),diag(a*u,d+1.535)],.541))
                p.cuts[k].append(strip([diag(a*u,d),diag(a*(u+1.39),d)],2.75))
            p.fill(k,rect(-35.433,-5.693,-31.627,1.492))
            p.path(k,[(-33.384,-3.596),(-33.384,1.331)])
            p.place(k,'行政 B 座大厅',B,(-17.613,-8.874),2.917,'行政楼 西门 多功能厅')
            p.place(k,'行政 B 座东厅',B,(8.303,15.931),-1.766,'讲学厅')
        else:
            p.path(k,[(-17.613,-8.874),(-12.76,-8.874)])
            p.path(k,[(8.303,13.99),(8.303,18.027)])
            p.place(k,'行政 B 座'+str(k+1)+'楼西厅',B,(-17.613,-8.874),-2.986,'行政楼')
            p.place(k,'行政 B 座'+str(k+1)+'楼东厅',B,(8.303,18.027),-.274,'行政楼')
        if k in [0,1]:
            p.fill(k,rect(1.304,20.447,12.461,38.027))
            p.path(k,[(8.303,18.027),(8.303,21.878),(6.865,21.878)])
            if not k:
                p.path(k,[(6.865,21.878),(6.865,33.642)])
                p.place(k,'B101 讲学厅',B,(6.865,21.878),pi,'行政会议中心 100座 讲台')
                p.place(k,'B101 讲台',B,(6.865,33.642),-.157,'行政会议中心 讲学厅')
            else:
                p.place(k,'B201 会议室',B,(6.865,21.878),pi,'行政会议中心 40座')
                p.place(k,'B202 会议室',B,(-40.614,-5.691),-pi/2,'行政会议中心 10座')
        p.window(k,Portal(-52.609,-5.706,-pi/2),4.278)
        if k in (0,1):
            p.window(k,Portal(1.304,29.419,-pi/2),12.09)
            p.window(k,Portal(12.461,29.419,pi/2),12.09)
    return dict(door=d,half=u,front=4.612,back=28.334)


def catering(p):
    step=pi/80;door=19*step
    shape=Polygon([sea(t*step,38.947) for t in range(41)]+[sea(t*step,31.459) for t in reversed(range(41))])
    for k in (0,1):
        p.fill(k,shape)
        p.cuts[k].append(strip([sea(t*step,38.947) for t in range(41)],.584))
        p.path(k,[sea(i*step,35.133) for i in range(11,40)])
        p.place(k,'行政楼餐厅'+('一楼' if not k else '二楼'),B,sea(19*step,35.133),2.146,
           '行政楼 B 座 临湖餐厅 教工餐厅',dining=True)
        p.path(k,[sea(38*step,35.133),(-1.71,35.069),(-.627,35.069)])
        if k:
            p.window(k,Portal(-.016,35.067,pi/2),5.214)
            p.place(k,'行政餐厅临湖窗廊',B,sea(33*step,35.133),-2.107,
                '行政楼餐厅二楼 观景',dining=True)
    s=Portal(*sea(door,38.947),pi/2-door)
    p.gate(0,s,'行政楼餐厅',4.385,(-33.57,31.12))
    p.gates[-1]['cafe']=True
    p.path(0,[s.at(0,0),sea(door,35.133)])
    x=-35.173
    p.stair(0,(x,3.341),(x,11.581),2.512)
    p.path(0,[(-33.384,1.331),(x,1.331),(x,3.341)])
    p.path(1,[(x,11.581),(x,13.079),sea(11*step,35.133)])
    p.path(0,[(-33.384,1.331),(-32.698,1.331),(-32.698,9.161),sea(11*step,35.133)])
    return dict(step=step,door=door,outer=38.947,inner=31.459)

def generate():
    data=json.loads((root/'data/sysu.json').read_text())
    a=next(q for q in data['buildings'] if q['id']=='7790088')
    f=Floors(X,Z,H,26,2.185,5)
    north(f)
    bridges(f)
    hall=south(f)
    cafe=catering(f)
    doc=f.compile(hall=hall,cafe=cafe)
    hole=Polygon([(x-X,z-Z) for x,z in a['holes'][0]])
    doc['court']=polygon(hole)
    doc['paths'].append([[-17.613,-18.35,0],[-17.613,-27.992,0],[22.961,-27.992,0]])
    doc['paths'].append([[x,-65.456,0] for x in [-26.711,-11.68,3.561]])
    (root/'data/conference.json').write_text(json.dumps(doc,ensure_ascii=False,separators=(',',':'))+'\n')
    return doc

if __name__=='__main__':
    data=generate()
    print(len(data['places']),len(data['paths']),len(data['stairs']))
