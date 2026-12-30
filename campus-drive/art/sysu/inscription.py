"""One-time optional relief master. Run on macOS with Kaiti TC installed."""
from pathlib import Path
import json,subprocess
from shapely import make_valid, set_precision
from shapely.geometry import Polygon
from shapely.geometry.polygon import orient

here=Path(__file__).resolve()
source=json.loads(subprocess.check_output(['/usr/bin/swift',str(here.with_suffix('.swift'))]))
def contours(g):
    if g.is_empty:return
    if isinstance(g,Polygon):yield g
    elif hasattr(g,'geoms'):
        for q in g.geoms:yield from contours(q)

def pts(r):
    return [[int(round(a*2000)),int(round(b*2000))] for a,b in list(r.coords)[:-1]]
out=[]
for i,face in enumerate(source):
    result=[]
    for j,loops in enumerate(face):
        filled=Polygon()
        small=j>=(8 if i else 6)
        for ring in loops:
            for g in contours(make_valid(Polygon(ring))):
                filled=filled.symmetric_difference(g)
        r=.00059 if small else .00267
        # Cull submillimetre loops before mesh expansion. Relief paths
        # retain the counters inside each character as actual holes.
        filled=set_precision(filled.simplify(r),.0005)
        for poly in contours(filled):
            if poly.area<.000003:continue
            poly=orient(poly,1)
            result.append([pts(poly.exterior),*[pts(q) for q in poly.interiors if Polygon(q).area>.000002]])
    print('Panel',i,'paths',len(result),sum(len(l) for g in result for l in g),'outline vertices')
    out.append(result)
(here.parents[2]/'data/inscription.json').write_text(json.dumps(out,separators=(',',':')))
