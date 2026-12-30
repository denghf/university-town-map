"""Pedestrian and planting measurements for the East Campus.
The map and approved drawing don't describe every walkway or closure.
Short missing connections are generated for the simulated public realm.
"""
import math, json
from pathlib import Path
from shapely import make_valid
from shapely.geometry import Polygon, Point as P, LineString as L, box
from shapely.ops import unary_union

# Two separate circular courts, one at the student residences and a smaller
# one at the west lab buildings. Keep the planted centres unpaved.
def beds():
    data=json.loads(Path(__file__).with_name('gardens.json').read_text())
    outlines=unary_union([make_valid(Polygon(v)) for v in data['gardens']])
    return outlines.union(P(-534.56,-2807.51).buffer(24.06,quad_segs=28))

def residence_walks(path):
    # From the footbridge down the west side of Mingde Garden Road.
    path([(-626.79,-3298.7),(-621.59,-3234),(-616.42,-3170.35),(-612.15,-3111.3),(-606.01,-3047.83)],2.38)
    path([(-676.37,-3229.68),(-671.79,-3169),(-667.27,-3118),(-662.42,-3063.44),(-658.74,-3054.14),(-645,-3039.05)],2.73)
    path([(-618.7,-3266.91),(-592.7,-3269.21),(-564.22,-3271.9)],2.46)
    # The two grove loops are generated from the planning sheet in woodland.py.
    for points in [
        [(-667.52,-3147.61),(-641.46,-3149.19),(-606.38,-3152.78)],
        [(-661.44,-3095.04),(-641.77,-3098.69),(-605.46,-3102.1)],
        [(-683.41,-3227.14),(-698.91,-3208.96),(-710.63,-3198.73),(-767.44,-3144.29),(-791.67,-3118.4)],
        [(-836.8,-3113.5),(-803.78,-3077.61),(-783.48,-3054.17)],
        [(-822.42,-3074.26),(-841.77,-3054.48),(-887.97,-3010.3),(-927.34,-2972.82)],
    ]:path(points,2.59)
    # Zhishan rows. Their long axes follow the garden road, not grid north.
    for x,z,u,v in [(-546,-2919,-376,-2935),(-542,-2864.6,-374.94,-2880.27),(-512.44,-2740.78,-369,-2753.8)]:
        path([(x,z),(u,v)],2.46)
    path([(-453.9,-2976.95),(-449.76,-2928.4),(-445.04,-2874),(-441.26,-2821.06),(-435,-2762.29),(-430.08,-2702.2)],2.46)
    path([(-543.68,-2974.66),(-537.67,-2900.1),(-531.95,-2844.01)],2.18)
    path([(-521.27,-2773.23),(-511.94,-2739.88),(-503.86,-2689.37)],2.64)
    # Pedestrian ring beyond the carriageway. Separate paths leave the
    # roundabout at the actual approach angles of the two outer gardens.
    path([(-534.56+37.12*math.sin(i*math.pi/36),-2807.51+37.12*math.cos(i*math.pi/36)) for i in range(73)],2.79)
    path([(-489.64,-2809.12),(-455,-2812.3),(-413.21,-2815.95),(-373.74,-2819.28)],3.06)
    path([(-631.54,-2766.76),(-603.36,-2787.55),(-562.14,-2817.7)],3.09)
    path([(-656,-2805.84),(-629.2,-2768.36),(-598.1,-2724.21),(-562.59,-2671.31)],2.42)
    path([(-716.21,-2760.7),(-658.9,-2803.23),(-593.26,-2851.48)],2.81)

def accessible_paths(lines,solids,lots,courts,wet,spans):
    """Cut underground shortcuts before entrances, rendering or graph bake.
    Physical collision is still checked separately on every travelled edge.
    """
    from shapely import get_parts
    mask=unary_union([solids.buffer(.23,quad_segs=2),lots.buffer(.76,quad_segs=2),
        courts.buffer(.22,quad_segs=2),P(-534.56,-2807.51).buffer(25.43),
        wet.difference(spans.buffer(.06))])
    result=[]
    for b in lines:
        if b.get('bridge'):
            result.append(b)
            continue
        original=L(b['p'])
        for p in get_parts(original.difference(mask)):
            if p.geom_type!='LineString' or p.length<.51: continue
            result.append(dict(b,p=[[round(x,2),round(z,2)] for x,z in p.coords]))
    return result

def paving(territory,plazas,gardens,street,sidewalk,solids,pedwall,wet,bridges,courts):
    # Measure open ground inside both sections of the campus. A seam round
    # each wall and the actual OSM road surface take priority over measured
    # garden edges. There is no pavement through pitch centres or lakes.
    protected=unary_union([pedwall,courts.buffer(-.16),wet.difference(bridges),street.buffer(.047)])
    foundation=solids.buffer(1.38,quad_segs=2)
    yards=territory.buffer(-.95,quad_segs=2).difference(gardens)
    open_floor=unary_union([yards,plazas,sidewalk,foundation,street.buffer(1.57,quad_segs=2)])
    # Keep planting in the middle of the vehicle loops.
    open_floor=open_floor.difference(P(-534.56,-2807.51).buffer(24.26,quad_segs=30))
    return open_floor.difference(protected).buffer(-.105,quad_segs=2).buffer(.105,quad_segs=2).simplify(.115)
