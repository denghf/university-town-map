"""QA drawing from the runtime database, not an in-game texture."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
root=Path(__file__).resolve().parents[2]
d=json.loads((root/'data/sysu.json').read_text())
i=Image.new('RGB',(1420,1740),'#f3efe3')
g=ImageDraw.Draw(i)
def p(x):return tuple(round(a+b) for a,b in zip(x,(1350,4320)))
def area(r,c,h='#d0e3bd'):
    g.polygon([p(q) for q in r['p']],c)
    for hole in r.get('holes',[]):g.polygon([p(q) for q in hole],h)
for r in d['outline']:area(r,'#d0e3bd')
for r in d['water']:area(r,'#74b9d6')
for r in d['tracks']:area(r,'#bf664d')
for r in d['courts']:area(r,'#77b192')
for r in d['pavement']:area(r,'#e6dcc7')
for r in d['bridges']:area(r,'#e8d0a3')
for r in d['asphalt']:area(r,'#808d89','#b7d698')
for r in d['buildings']:area(r,'#814c3d' if r['kind']!='link' else '#b68060')
for x,z,t,h,s in d['trees']:
    u,v=p((x,z));g.ellipse((u-2,v-2,u+2,v+2),fill='#457c47' if s else '#659c57')
for a in d['pads']:
    u,v=p((a['x'],a['z']));g.ellipse((u-6,v-6,u+6,v+6),fill='#faba39')
g.line([p(q) for q in d['skywalk']],fill='#9a7345',width=5)
for j in range(-4300,-2600,100):
    g.text((4,j+4320),str(j),fill='#242729')
    for x in range(-1300,100,100):
        if j==-4300:g.text((x+1350,3),str(x),fill='#242729')
        g.line([(x+1347,j+4320),(x+1353,j+4320)],fill='#708883')
        g.line([(x+1350,j+4317),(x+1350,j+4323)],fill='#708883')
i.save(root/'.cache'/'survey.png')
