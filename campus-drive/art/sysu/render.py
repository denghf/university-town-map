"""Inspect and render the assembled file in a new background process."""
import bpy, json, sys, os, collections, re
from pathlib import Path
from mathutils import Vector
import numpy as np
root=Path(__file__).resolve().parents[2]
dest=root/'.cache'/'review'
dest.mkdir(exist_ok=True)
scene=bpy.context.scene
cams={int(re.match(r'^\d+',o.name).group()):o for o in scene.objects if o.type=='CAMERA'}
check=json.loads((root/'.cache/blend/check.json').read_text())
assert len(cams)==check['cameras']>=41 and len(scene.objects)==check['objects']
assert len(scene.objects['SM_0321_草地'].data.vertices)>100
# Vertical sight lines at both ramp mouths catch a common export mistake:
# the imported terrain plane can otherwise conceal a perfectly valid road.
cut=json.loads((root/'data/sysu.json').read_text())['crossing']
graph=bpy.context.evaluated_depsgraph_get()
for b in [-48,-41,-33,-25,49,57,68,79,87,95]:
    a,w,y=cut['rows'][b-cut['lo']]
    for side in [-2.1,2.1]:
        x=cut['x']+cut['dx']*(a+side)-cut['dz']*b
        z=cut['z']+cut['dz']*(a+side)+cut['dx']*b
        hit,p,_,_,obj,_=scene.ray_cast(graph,Vector((x,-z,1.16)),Vector((0,0,-1)),distance=10.)
        assert hit and abs(p.z-y-.071)<.06,(b,side,y,p,obj)
print('Verified both ramp mouths at 20 positions',flush=True)
assert not bpy.data.libraries
missing=[im.name for im in bpy.data.images if im.source=='FILE' and not im.packed_file and im.users]
assert not missing,missing
assert len(bpy.data.collections['21  中山大学 · 广州校区东校园'].all_objects)>1100
assert len(scene.objects['中大 · 校园越野车'].children)==5
counts=collections.Counter()
for o in scene.objects:
    if o.type!='MESH' or not o.name.startswith('UT_'):continue
    me=o.data
    assert o.active_material and len(me.polygons) and len(me.vertices) and 'Tint' in me.color_attributes,o.name
    assert max(abs(v-1.) for v in o.scale)<.00001
    v=np.empty(len(me.vertices)*3,np.float32)
    me.vertices.foreach_get('co',v)
    assert np.isfinite(v).all()
    counts['objects']+=1
    counts['triangles']+=len(me.polygons)
    if me.validate(verbose=False):raise ValueError('Mesh validation '+o.name)
assert counts['triangles']==check['triangles'],counts
for o in scene.objects:
    if o.get('来源组')=='中大绿化':
        assert o.modifiers and o.modifiers[0].node_group
        assert len(o.data.vertices)==o['实例数量']
        counts['plants']+=len(o.data.vertices) if ('棕榈' in o.name or '叶丛' in o.name) else 0
assert counts['plants']==check['trees']
print('Verified packed project',counts,scene.camera.name,flush=True)
scene.render.engine='CYCLES'
scene.cycles.samples=int(os.getenv('SAMPLES','5'))
scene.cycles.max_bounces=int(os.getenv('BOUNCES','4'));scene.cycles.transparent_max_bounces=12
scene.cycles.use_denoising=True;scene.cycles.use_adaptive_sampling=True;scene.cycles.adaptive_threshold=.06
scene.render.resolution_percentage=100
scene.render.resolution_x=int(os.getenv('WIDTH','1056'))
scene.render.resolution_y=round(scene.render.resolution_x*.5625)
scene.render.use_persistent_data=True
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
if os.getenv('METAL','0')=='1':
    prefs=bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type='METAL';prefs.refresh_devices()
    for d in prefs.devices:
        d.use=d.type=='METAL'
        print('Device',d.type,d.name,d.use)
    if any(d.use for d in prefs.devices):scene.cycles.device='GPU'
else:scene.cycles.device='CPU'
shots=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
for index in shots:
    i,sep,override=index.partition('@')
    scene.camera=cams[int(i)]
    frame=int(override if sep else scene.camera.get('建议帧',1))
    scene.frame_set(frame)
    print('Time',frame,flush=True)
    scene.render.filepath=str(dest/('cam-'+index+'.png'))
    print('Rendering',index,flush=True)
    bpy.ops.render.render(write_still=True)
    print('Written',scene.render.filepath,flush=True)
