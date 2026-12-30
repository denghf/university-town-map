"""Lan 4. U-shaped academic building with an open-ended garden.
The measured recesses of the facades are retained; the circulation is a
playable interpretation, with no invented lab names or room numbers.
"""
from circulation import Portal,rect,pair,strip
from math import pi
import math

def generate(unit):
    from lan_plan import staircase,face
    p=unit.f
    unit.entry()
    # Longest axis of each leg. A pair of opposite doors admits the
    # courtyard shortcut without imposing an extra step to get back in.
    x=unit.ext.x
    l,r=-15.776,20.293
    z=9.467
    mid=-14.684
    for k in range(3):
        p.fill(k,rect(-25.479,6.538,22.721,12.343),
               rect(-18.253,-20.57,-13.31,10.528),
               rect(17.91,-21.421,22.641,10.511))
        p.fill(k,rect(-5.542,10.731,6.643,22.464))
    p.walk(0,[(x,unit.ext.z),(x,18.788),(x,z),(x,6.538)],5.073)
    p.fill(0,rect(-6.397,11.361,7.294,24.479))
    unit.place(0,'门厅',(x,18.788),0)
    # The stair is parallel to the west side of the main hall; both
    # upper landings open back onto the arcaded side of the building.
    end=[]
    def land(k,u,a):
        p.walk(k,[(u,a),(u,z)],3.406)
        end.append(u)
    staircase(unit,-21.362,16.12,1,land,10.386)
    for k in range(3):
        for a in (l,r):
            p.path(k,[(a,-18.072),(a,mid),(a,-6.33),(a,1.451),(a,z)])
        p.path(k,sorted([(u,z)for u in [l,end[k],x,r]]))
        if k:
            p.path(k,[(x,z),(x,15.116),(x,18.788)])
            unit.place(k,'二楼回廊' if k==1 else '三楼回廊',(x,z),0)
        if k==2:
            unit.place(k,'西翼窗廊',(l,-18.072),pi+.288)
            unit.place(k,'东翼窗廊',(r,-18.072),pi-.343)
    # Glazed ribbon on the courtyard sides of the three wings.
    lines=[((-13.31,6.538),(-13.31,-20.569),(-13.31,mid)),
           ((17.91,-21.42),(17.91,6.538),(17.91,mid)),
           ((17.91,6.538),(-13.31,6.538),(x,6.538))]
    for i,(a,b,m) in enumerate(lines):
        portal=face(a,b,m)
        p.gate(0,portal,'庭院',3.131)
        p.gates[-1].update(kind='atrium',edge=[26,17,21][i])
        if i<2:p.path(0,[m,((l,r)[i],mid)])
        d=math.dist(a,b)
        mark=math.dist(a,m)
        for k in range(3):
            p.cuts[k].append(strip([a,b],.742).buffer(.127))
            for u,v in ([(.024,mark-1.58),(mark+1.58,d-.026)] if not k else [(.024,d-.026)]):
                f=Portal(*portal.at((u+v)*.5-mark,0),portal.a)
                p.glass.append(dict(**f.info(),width=v-u,level=k,key='court',edge=i))
    unit.courts.extend([
      [[*pair(q),0] for q in row] for row in [
          [(x,6.538),(x,1.737),(x,-6.195),(x,mid)],
          [(-13.31,mid),(x,mid),(7.94,mid),(17.91,mid)]]])
    unit.place(0,'中庭',(x,-6.195),1.533,outdoor=True)
    # Beds define the open space. Keep the forecourt clear of the two
    # rows of street trees beyond the far end of the wings.
    unit.beds=[[-7.235,-4.781,2.604,5.728],[4.15,-4.795,2.49,5.737],[11.471,-4.816,2.671,5.761]]
    data=unit.compile()
    data['court']=[[-13.305,-20.526],[-13.305,6.531],[17.906,6.531],[17.906,-20.534]]
    return data
