"""Independent, optional calibration step. The normal build uses gardens.json.
Run with the original planning PDF and pypdf + shapely 2. Printed land-use
limits are approximate. Neither a survey nor a current pedestrian map.
"""
import argparse, hashlib, json, re
from pathlib import Path
from shapely import set_precision
from shapely.geometry import Polygon
from shapely.affinity import affine_transform
from shapely.ops import unary_union

source = 'https://ghzyj.gz.gov.cn/attachment/8/8053/8053786/10917536.pdf'
digest = 'f9b55538a1845320d785dec4de3adcd320d11d0c8e2ea416c10145157c385904'
# Fitted to the two ground plots in the OSM snapshot, top-left PDF origin.
frame = [2.517361, -.0007065, -.0028166, 2.5188458, -3181.89126, -4869.46708]

def document(pdf):
    from pypdf import PdfReader
    if hashlib.sha256(pdf.read_bytes()).hexdigest() != digest:
        raise ValueError('Unexpected edition. Recalibrate for a different plan.')
    page=PdfReader(pdf).pages[0]
    label=page['/Resources']['/Properties']['/oc13'].get_object()['/Name']
    assert label.endswith('绿地')
    return page.get_contents().get_data()

def area(data):
    # Distances come from the filled areas only. No lettering, plot art,
    # layout or paper textures are imported into the model or shipped.
    measurements=[]
    for layer in re.findall(rb'/OC /oc13 BDC(.*?)EMC',data,re.S):
        for face in re.findall(rb'((?:\d+ \d+ m\n)(?:\d+ \d+ l\n){2})h',layer):
            p=Polygon([(int(x)*.12,1191-int(y)*.12) for x,y in re.findall(rb'(\d+) (\d+)',face)])
            if p.area>0: measurements.append(p)
    assert len(measurements)==16222
    limits=unary_union(measurements).buffer(.05).buffer(-.05).simplify(.055)
    return affine_transform(limits,frame)

def contours(mask):
    # The metre-scale errors of fit exceed individual plotting artifacts.
    # Keep large planting islands, simplify the return curves and work to
    # a quarter-metre grid for joining paths to existing mapped features.
    limits=set_precision(mask.buffer(.34,quad_segs=3).buffer(-.34,quad_segs=3).simplify(.34),.25)
    return [list(p.exterior.coords)[:-1] for p in sorted(limits.geoms,key=lambda p:-p.area)
            if p.area>8 and p.minimum_rotated_rectangle.area<14*p.area]

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('file',type=Path)
    ap.add_argument('--verified-stream',action='store_true',help='Use the already verified pypdf page stream.')
    args=ap.parse_args()
    data=args.file.read_bytes() if args.verified_stream else document(args.file)
    gardens=contours(area(data))
    output=dict(origin=source,reference='2026-07',units='m',gardens=gardens)
    Path(__file__).with_name('gardens.json').write_text(json.dumps(output,separators=(',',':'))+'\n')
    print(len(gardens),'garden plots',sum(len(r) for r in gardens),'control points')
