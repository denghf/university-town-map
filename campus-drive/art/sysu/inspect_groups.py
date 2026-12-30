"""Inspect every exported East Campus building in a reopened copy.
Optional QA tool. No data-block is changed or written to the blend file.
"""
import bpy, sys, os, json, time
from pathlib import Path
from collections import defaultdict
sys.path.insert(0,str(os.environ.get('BLENDER_ASSET_QA', Path.home()/'.codex/skills/blender-asset-qa/scripts')))
import qa_check
dst=Path(__file__).resolve().parents[2]/'.cache/review'
dst.mkdir(exist_ok=True,parents=True)
filters=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
groups=defaultdict(list)
for item in bpy.context.scene.objects:
    group=item.get('来源组','')
    if not group or item.type!='MESH' or not item.parent: continue
    if filters and not any(s in group for s in filters):continue
    groups[group].append(item.name)
assert groups,'No exported assets in this view layer'
results={}
for i,(name,objects) in enumerate(sorted(groups.items())):
    stamp=time.monotonic()
    report=qa_check.run(objects=objects,profile='render',eps=.0007,tol=.004,max_tris=875000)
    row={k:v for k,v in report.items() if k not in ('objects','back_to_back','enclosed')}
    row.update(members=len(objects),triangles=sum(len(bpy.data.objects[s].data.polygons) for s in objects))
    results[name]=row
    print('%d/%d'%(i+1,len(groups)),name,'errors',len(row['errors']),'tri',row['triangles'],'time %.2f'%(time.monotonic()-stamp),flush=True)
file='review-selected.json' if filters else 'review-all.json'
(dst/file).write_text(json.dumps(results,ensure_ascii=False,indent=2))
print('Reviewed',len(results),'groups;',sum(not v['errors'] for v in results.values()),'passing',flush=True)
