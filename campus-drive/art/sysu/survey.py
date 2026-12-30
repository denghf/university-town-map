from pathlib import Path
import xml.etree.ElementTree as ET, collections, math,sys
from shapely.geometry import Polygon,LineString,Point
def project(x,z):return (round((float(x)-113.3911895)*102510,2),round((23.0360795-float(z))*110745,2))
nodes={};ways={};rels={};pois={}
def tags(x):return {a.get('k'):a.get('v') for a in x.findall('tag')}
def parse(file):
 root=ET.parse(file)
 for n in root.findall('node'):
  k=n.get('id');nodes[k]=project(n.get('lon'),n.get('lat'))
  if tags(n):pois[k]=(tags(n),nodes[k])
 for w in root.findall('way'):
  ways[w.get('id')]=(tags(w),[nodes[d.get('ref')] for d in w.findall('nd')])
 for r in root.findall('relation'):
  rels[r.get('id')]=(tags(r),[(m.get('ref'),m.get('role')) for m in r.findall('member') if m.get('type')=='way'])
parse(Path(__file__).resolve().parents[3]/'参考与建模'/'中大'/'sysu-public.osm')
