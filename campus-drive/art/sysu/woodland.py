"""Ground and footpaths in the four groves.

Peak names/positions use OSM nodes 12852772374, 12852772373, 8595463362,
8595463364. Widths, summit clearings and height ABOVE THE GAME ROAD are
artistic. The single 'ele' above sea level is not ground-relative height.
The eight traces follow the 2026 public plan, then join surveyed paths.
The smaller spurs to the viewpoints are interpretive. All metres X east,
Z south. No external map tiles, online geography service or real-time GPS.
"""
from math import floor,ceil,sin,cos,hypot,pi,atan2
import random
import numpy as np
from scipy.ndimage import distance_transform_edt,gaussian_filter
from shapely import contains_xy,prepare
from shapely.geometry import Point as P,LineString as L,Polygon,box
from shapely.ops import unary_union

peaks=[
    (-1024.34,-3287.23,105,95,16.74,'月影坡'),
    (-919.31,-3713.83,69,71,11.71,'落雁台'),
    (-708.16,-3102.14,59,67,9.36,'冕山'),
    (-707.32,-4008.08,67,54,9.71,'北望山')
]
# Roundabout and stone stairs by the western labs, the waterside hillside
# and the two linked loops through the Mingde wood. Coordinates in metres.
traces=[
    [(-1145.78,-3323.66), (-1136.72,-3325.69), (-1128.66,-3328.22), (-1120.1,-3329.23), (-1114.06,-3328.74), (-1110.03,-3330.76), (-1105,-3335.3), (-1097.94,-3342.36), (-1092.41,-3343.87), (-1086.37,-3343.38), (-1080.83,-3340.36), (-1077.31,-3335.83), (-1075.8,-3330.29), (-1075.8,-3324.24)],
    [(-1028.47,-3338.91), (-1034.01,-3335.88), (-1040.55,-3331.34), (-1049.11,-3322.26), (-1052.64,-3320.24), (-1059.69,-3320.23), (-1069.76,-3322.74), (-1075.8,-3324.24), (-1085.36,-3324.74), (-1089.39,-3324.23), (-1093.42,-3322.21), (-1098.96,-3316.66), (-1103.49,-3310.11), (-1107.02,-3302.04), (-1108.53,-3296), (-1109.04,-3288.94), (-1108.03,-3282.4), (-1105.01,-3276.86), (-1099.98,-3271.83), (-1093.94,-3267.8), (-1087.39,-3265.29), (-1084.37,-3260.76), (-1082.36,-3249.68), (-1078.34,-3235.07), (-1073.31,-3223.49), (-1069.28,-3216.95), (-1064.75,-3211.41), (-1058.71,-3207.39), (-1049.15,-3204.38)],
    [(-1093.94,-3267.8), (-1096.96,-3265.78), (-1105.52,-3264.77), (-1113.58,-3261.74)],
    [(-1028.47,-3338.91), (-1008.84,-3308.2), (-994.75,-3283.03), (-984.18,-3263.89), (-973.11,-3247.79), (-960.02,-3235.21), (-947.94,-3226.66)],
    [(-1145.78,-3323.66), (-1145.28,-3297.97), (-1136.22,-3290.93), (-1131.69,-3279.85), (-1120.62,-3270.29), (-1113.58,-3261.74), (-1095.96,-3233.04), (-1080.86,-3212.91), (-1068.28,-3203.85), (-1049.15,-3204.38), (-1031.53,-3197.34), (-1020.45,-3197.86), (-1005.35,-3202.41), (-992.76,-3209.98), (-979.66,-3219.57), (-961.54,-3223.62), (-947.94,-3226.66)],
    [(-984.55,-3739.28), (-971.96,-3749.79), (-965.67,-3755.68), (-954.34,-3762.83), (-940.07,-3770.82), (-927.48,-3773.35), (-917.83,-3773.78), (-909.86,-3774.21), (-902.73,-3770.44), (-894.34,-3770.03), (-882.59,-3767.95), (-875.04,-3765.44), (-864.97,-3758.73), (-857.84,-3749.92), (-851.97,-3739.85), (-847.36,-3729.78), (-846.94,-3718.03), (-848.62,-3709.21), (-849.04,-3705.01)],
    [(-658.72,-3137.23), (-664.6,-3143.52), (-669.63,-3150.23), (-674.24,-3154), (-675.92,-3151.48), (-678.44,-3144.76), (-681.8,-3140.56), (-688.09,-3135.93), (-694.39,-3133.41), (-700.68,-3134.24), (-705.72,-3135.07), (-708.23,-3134.65), (-709.49,-3130.45), (-709.08,-3120.8), (-705.72,-3102.33), (-703.21,-3089.74), (-700.7,-3081.34), (-701.12,-3066.65), (-701.96,-3056.99), (-700.7,-3053.22), (-695.67,-3051.54), (-687.7,-3052.39), (-679.3,-3055.34), (-672.59,-3059.97), (-665.04,-3062.07), (-654.13,-3071.32)],
    [(-659.14,-3137.64), (-661.24,-3151.92), (-663.33,-3157.79), (-667.95,-3163.66), (-674.66,-3168.27), (-681.79,-3169.53), (-693.96,-3169.51), (-706.97,-3166.14), (-713.26,-3164.45), (-743.05,-3137.97), (-763.2,-3118.64), (-770.76,-3101), (-768.66,-3090.92), (-753.56,-3069.53), (-737.21,-3053.18), (-724.62,-3037.24), (-714.13,-3031.79), (-702.81,-3027.19), (-690.22,-3028.88), (-675.53,-3033.09), (-666.72,-3039.82), (-660.01,-3052), (-654.13,-3071.32)],
]
def walks():
    out=[]
    def span(i,name,w,p,spur=False):
        a=dict(hill=i,p=[list(q)for q in p],w=w,name=name)
        if spur:a['inferred']=1
        out.append(a)
    a,b,c,d,e,f,g,h=traces
    span(0,'樱园林径',1.96,[(-1161.15,-3325.09),*a])
    span(0,'月影坡西径',1.93,b)
    span(0,'月影坡西径',1.69,c)
    span(0,'月影坡环径',2.31,e)
    span(0,'临水山道',4.225,d)
    span(0,'回望林小径',2.38,[b[19],(-1079.12,-3277.628),(-1071.148,-3280.4),(-1055.217,-3279.575),
          (-1044.227,-3281.7),(-1036.712,-3284.631),peaks[0][:2],(-1014.625,-3287.819),(-1007.684,-3287.44),d[2]],True)
    span(0,'回望林小径',2.2,[d[0],(-1030.11,-3325.51),(-1028,-3317.442),(-1022.326,-3307.517),
          (-1021.12,-3299.85),peaks[0][:2]],True)
    span(0,'月影坡人行桥',4.103,[d[-1],(-922.02,-3204.5)])
    span(1,'落雁台北径',1.817,[*f,(-846.08,-3701.32)])
    span(1,'落雁台南径',2.3,[(-922.24,-3639.23),(-914.469,-3644.188),(-904.461,-3651.77),
          (-897.013,-3662.557),(-893.778,-3670.226),(-892.04,-3679.648),(-894.278,-3685.447),
          (-900.862,-3691.61),(-913.234,-3697.852),(-917.397,-3703.315),peaks[1][:2],
          (-923.112,-3721.289),(-932.436,-3732.417),(-934.692,-3740.744),(-927.376,-3756.253),f[6]],True)
    span(1,'落雁台西径',1.914,[f[0],(-968.357,-3740.802),(-958.688,-3738.037),
          (-951.257,-3733.076),(-942.442,-3724.293),(-935.348,-3719.316),peaks[1][:2]],True)
    # The narrow measured loop meets a path slightly west of the dorm facades.
    high=(g[0][0],g[0][1])
    span(2,'冕山中径',2.241,[high,*g[1:14],peaks[2][:2],*g[15:]])
    span(2,'冕山环径',1.876,[high,*h[1:9],(-742.145,-3138.598),(-757.38,-3132.99),*h[10:]])
    span(2,'明德园林荫道',2.032,[(-667.52,-3147.61),high,(-663.582,-3131.738),(-665.061,-3110.531),(-661.44,-3095.04),g[-1],(-662.42,-3063.44)])
    span(3,'北望山南径',2.106,[(-692.48,-3953.64),(-701.376,-3964.138),(-714.334,-3970.385),
          (-727.394,-3973.183),(-733.18,-3978.423),(-734.918,-3985.612),(-731.561,-3993.177),
          (-724.938,-3998.738),(-717.72,-4001.941),peaks[3][:2]],True)
    span(3,'北望山东径',1.926,[peaks[3][:2],(-700.823,-4016.323),(-696.522,-4019.189),(-691.628,-4019.918),
          (-683.69,-4018.306),(-679.571,-4016.293),(-673.37,-4010.257),(-665.85,-4006.55)],True)
    span(0,'月影坡北入口',2.266,[(-1053.04,-3385.67),(-1055.8,-3373.1),(-1055.228,-3357.518),
        (-1052.285,-3348.551),(-1041.564,-3343.336),d[0]],True)
    span(1,'落雁台东入口',2.192,[(-874.41,-3657.81),(-884.271,-3662.206),(-897.013,-3662.557)],True)
    span(2,'冕山西入口',2.12,[(-762.15,-3052.225),(-755.76,-3058.56),h[13]],True)
    return out

def grid(i,site,avoid):
    x,z,w,d,top,name=peaks[i]
    # 1.60 m vertices. Derive colliders by barycentrically interpolating
    # these very same two triangles per cell (not a second analytic curve).
    pitch=1.6
    u,v=ceil(w/pitch)+3,ceil(d/pitch)+3
    ax,az=round(x-u*pitch,2),round(z-v*pitch,2)
    xx,zz=np.meshgrid(np.arange(-u,u+1)*pitch,np.arange(-v,v+1)*pitch)
    X,Z=xx+x,zz+z
    radial=np.hypot(xx/w,zz/d)
    phi=np.arctan2(zz/d,xx/w)
    rr=radial*(1+.053*np.sin(phi*3+.79*i)*radial+.031*np.sin(phi*5-1.7)*radial)
    crest=4.681 if i==0 else 3.84
    t=np.clip((rr-crest/min(w,d))/(.975-crest/min(w,d)),0,1)
    raw=top*(1-t*t*(3-2*t))
    raw+=np.minimum(t,1-t)**2*(2*np.sin(.13*xx+.07*zz)+1.9*np.sin(.18*zz+.1*xx))
    inside=contains_xy(site,X,Z)&~contains_xy(avoid,X,Z)
    clearance=distance_transform_edt(inside)*pitch
    # Keep both a level verge and usable, gently varying gradients. Filtering
    # after clipping avoids an angular break where terrain meets a road.
    edge=np.maximum(0,clearance-3.23)
    ridge=np.minimum(raw,np.maximum(0,edge*.389-1.429))
    field=gaussian_filter(ridge,1.68,truncate=3.16)
    field[edge<=.01]=0
    field[radial>1.038]=0
    flat=np.hypot(xx,zz)
    # Leave turning space on the crest while respecting the steepest
    # approach. Beiwang is particularly close to the lakeside road.
    target=round(float(min(field[v,u],np.min(field+np.maximum(flat-crest,0)*.361)-.272)),2)
    field=np.minimum(field,target)
    m=np.clip((flat-crest)*.293,0,1)
    field=target+(field-target)*m*m*(3-2*m)
    heights=np.rint(field*1000).astype(np.int32)
    heights[heights<5]=0
    assert not np.any(heights[[0,-1]]) and not np.any(heights[:,[0,-1]])
    rows=[]
    for row in heights:
        nz=np.nonzero(row)[0]
        rows.append([int(nz[0]),*row[nz[0]:nz[-1]+1].tolist()] if len(nz)else [])
    diff=heights.astype(np.float64)/1000
    dx,dz=np.diff(diff,axis=1)/pitch,np.diff(diff,axis=0)/pitch
    grade=max(np.hypot(dx[:-1],dz[:,:-1]).max(),np.hypot(dx[1:],dz[:,1:]).max())
    print(name,'summit',target,'maximum slope',round(float(grade),3),'samples',np.count_nonzero(heights))
    assert grade < .48 and target>6
    return dict(name=name,x=x,z=z,x0=ax,z0=az,nx=u*2+1,nz=v*2+1,pitch=pitch,h=target,rows=rows)

def altitude(row,x,z):
    a,b=(x-row['x0'])/row['pitch'],(z-row['z0'])/row['pitch']
    i,j=floor(a),floor(b)
    if i<0 or j<0 or i+1>=row['nx']or j+1>=row['nz']:return 0.
    def h(i,j):
        p=row['rows'][j]
        return p[1+i-p[0]]*.001 if p and 0<=i-p[0]<len(p)-1 else 0.
    u,v=a-i,b-j
    if u+v<=1:return (1-u-v)*h(i,j)+u*h(i+1,j)+v*h(i,j+1)
    return (u+v-1)*h(i+1,j+1)+(1-u)*h(i,j+1)+(1-v)*h(i+1,j)

def height_at(woods,x,z):
    for row in woods:
        if abs(x-row['x'])>125 or abs(z-row['z'])>115:continue
        y=altitude(row,x,z)
        if y>0:return y
    return 0.

def model(site,street,wet,solids,guard,court,pads,flat,shape_fn,walks):
    avoid=unary_union([street.buffer(.563),wet.buffer(.447),solids.buffer(1.336),guard,court,flat.buffer(.029),
                       *[P(p['x'],p['z']).buffer(10.4)for p in pads]])
    prepare(avoid);prepare(site)
    woods=[]
    for i,(x,z,w,d,h,name) in enumerate(peaks):
        land=grid(i,site,avoid)
        paths=[q for q in walks if q['hill']==i]
        deck=P(x,z).buffer([4.687,3.483,3.111,3.319][i],quad_segs=9)
        border=unary_union([deck,*[L(q['p']).buffer(q['w']*.5,quad_segs=4)for q in paths]])
        bed=border.difference(street.buffer(.175)).simplify(.068)
        inner=bed.buffer(-.134,quad_segs=2).simplify(.036)
        land.update(outer=shape_fn(bed,.039),surface=shape_fn(inner,.033))
        woods.append(land)
    return woods

# Scenic furniture is shared by the display, camera and walking collision tests.
# yaw uses Three's Y rotation: the sign face points along (sin yaw,cos yaw).
def scenes(woods,paths,trees,wells,gear,land,water,solids,guard,asphalt):
    rng=random.Random(13970366)
    clear=unary_union([L(p['p']).buffer(p['w']*.5+.472,quad_segs=3) for p in paths]+
                      [P(x,z).buffer(6.57) for x,z,*_ in peaks])
    def near(x,z):
        return any(abs(x-a)<w+22 and abs(z-b)<d+23 for a,b,w,d,*_ in peaks)
    # Avoid trunks in new paths, wells in the hillside, and legacy flat
    # street furniture where the path deck has replaced an open area.
    prepare(clear)
    retained=[(q,0 if height_at(woods,*q[:2])>.001 else well) for q,well in zip(trees,wells)
        if not clear.contains(P(*q[:2]))]
    trees[:],wells[:]=zip(*retained)
    for k,r in [('lamps',.32),('benches',1.038),('signs',.291),('boards',1.837),('racks',3.13),('bins',.985)]:
        avoid=clear.buffer(r*.81,quad_segs=2);prepare(avoid)
        gear[k]=[q for q in gear[k] if not avoid.contains(P(*q[:2])) and height_at(woods,*q[:2])<.003]
    # Only fill the bare holes in each wood. Keep open views along the
    # paths, with a few red flowering trees around the southern clearing.
    green=land.difference(clear.buffer(.934,quad_segs=2)).difference(unary_union(
        [water.buffer(2.72),solids.buffer(5.661),guard.buffer(1),asphalt.buffer(4.793)]))
    prepare(green)
    existing=[q for q in trees if near(*q[:2])]
    for i,row in enumerate(woods):
        x,z,w,d,*_=peaks[i]
        for _ in range(round(w*d/9)):
            u,v=round(x+rng.uniform(-w,w),2),round(z+rng.uniform(-d,d),2)
            if altitude(row,u,v)<.443 or not green.contains(P(u,v)):continue
            if any((u-a)**2+(v-b)**2<5.746**2 for a,b,*_ in existing):continue
            tree=[u,v,rng.choice([0,1,1,2,4,5]),round(rng.uniform(6.3,13.7),2),0]
            existing.append(tree);trees.append(tree);wells.append(0)

def footprint(woods,paths):
    patches=[]
    for row in woods:
        pitch=row['pitch']
        for j,v in enumerate(row['rows']):
            if not v:continue
            left=row['x0']+v[0]*pitch
            z=row['z0']+j*pitch
            patches.append(box(left-pitch,z-pitch,left+pitch*(len(v)-1),z+pitch))
    for p in paths:patches.append(L(p['p']).buffer(.5*p['w']+.623,quad_segs=3))
    return unary_union(patches).simplify(.164)

def contours(row,shape_fn):
    # Four generalized height bands for both zoom levels. Not survey contours.
    out=[]
    for frac in [.08,.333,.61,.835]:
        h=row['h']*1000*frac
        runs=[]
        for j,v in enumerate(row['rows']):
            if not v:continue
            x,z=row['x0']+v[0]*row['pitch'],row['z0']+j*row['pitch']
            start=None
            for i,y in enumerate([*v[1:],0]):
                if y>=h and start is None:start=i
                if y<h and start is not None:
                    p=row['pitch']
                    runs.append(box(x+(start-.5)*p,z-.51*p,x+(i-.5)*p,z+.51*p))
                    start=None
        area=unary_union(runs).buffer(2.6,quad_segs=4).buffer(-5.2,quad_segs=4).buffer(2.6,quad_segs=4)
        out.append(shape_fn(area,.749))
    return out

def furniture(woods,paths,trees,gear,avoid,shape_fn):
    rng=random.Random(327936)
    trail=unary_union([L(q['p']).buffer(q['w']*.5,quad_segs=3) for q in paths])
    restricted=unary_union([avoid,*[P(x,z).buffer(.47,quad_segs=3) for x,z,*_ in trees],
        *[P(x,z).buffer(r,quad_segs=3)for name,r in [('lamps',.28),('benches',1.2),('signs',.37),
          ('boards',1.98),('racks',3.6),('bins',.85)]for x,z,*_ in gear[name]]])
    prepare(restricted);prepare(trail)
    placed=[]
    def add(i,k,x,z,a,w,d,pad=.435):
        x=round(x,3);z=round(z,3);yaw=round(a,5)
        if k in ('lamp','post') and hypot(x-woods[i]['x'],z-woods[i]['z']) < [5.443,4.426,4.225,4.361][i]:return False
        c,s=cos(yaw),sin(yaw)
        rim=[(x+u*c+v*s,z-u*s+v*c) for u,v in
             [(-w*.5,-d*.5),(w*.5,-d*.5),(w*.5,d*.5),(-w*.5,d*.5)]]
        band=Polygon(rim).buffer(pad,quad_segs=2)
        if restricted.intersects(band) or trail.intersects(band):return False
        if any((x-u)**2+(z-v)**2<r*r and bound.intersects(band) for u,v,r,bound in placed):return False
        y=round(height_at(woods,x,z),3)
        ys=[height_at(woods,u,v)for u,v in rim]
        if k=='seat' and max(ys)-min(ys)>.315:return False
        placed.append((x,z,9,band))
        woods[i]['fittings'].append([k,x,z,y,yaw,w,d])
        return True
    for i,wood in enumerate(woods):
        wood['contours']=contours(wood,shape_fn)
        wood['fittings']=[]
        x,z=wood['x'],wood['z']
        direction=[0,1.863,1.642,.614][i]
        r=[4.85,3.87,3.496,3.772][i]
        w=[3.341,2.455,1.739,1.836][i]
        assert add(i,'summit',x+r*sin(direction),z+r*cos(direction),pi+direction,w,1.103),wood['name']
        wood['look']=round(pi-direction,4)
        for angle in [direction+pi,direction-1.719,direction+1.65,3.77,5.59,.056,2.207,4.539]:
            if sum(1 for q in wood['fittings'] if q[0]=='seat')>=2:break
            add(i,'seat',x+(r+.053)*sin(angle),z+(r+.053)*cos(angle),angle+pi,2.091,.673,.514)
    assert add(1,'motto',-917.313,-3647.281,.748,5.595,1.967)
    for q in paths:
        i=q['hill'];w=q['w']*.5
        line=L(q['p'])
        if q.get('bridge'):continue
        def pos(t,side,dist):
            x,z=line.interpolate(t).coords[0]
            l=line.interpolate(max(t-1,0));r=line.interpolate(min(line.length,t+1))
            a=atan2(r.y-l.y,r.x-l.x)
            return x-dist*side*sin(a),z+dist*side*cos(a),-a+(pi if side>0 else 0)
        for t in np.arange(13.266,line.length-4,45.63):
            for s in (1,-1):
                if add(i,'seat',*pos(t,s,w+.982),2.01,.686):break
        for t in np.arange(5.18,line.length-1,16.934):
            for s in (1,-1):
                if add(i,'lamp',*pos(t,s,w+.748),.266,.266,.281):break
        for t in [5.9,line.length-5.9]:
            if line.length<32:continue
            a=pos(t,1,w+.855)
            if any(hypot(a[0]-x,a[1]-z)<24 for k,x,z,*_ in woods[i]['fittings']if k=='post'):continue
            for s in [-1,1]:
                if add(i,'post',*pos(t,s,w+.937),1.817,.284,.294):break
