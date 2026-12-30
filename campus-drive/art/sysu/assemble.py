"""Assemble the island and East Campus in a copy of the GDUT scene.
Blender 5.2 --background --factory-startup --disable-autoexec --python-exit-code 1
  --python art/sysu/assemble.py [-- --out ../交付/大学城地图.blend]
Coordinates in metres. All image files are packed. No code runs on open.
"""
from pathlib import Path
from mathutils import Vector
import bpy, math, numpy as np
import sys, json, argparse, re, collections

root=Path(__file__).resolve().parents[2]
outdir=root.parent/'交付'
outdir.mkdir(exist_ok=True)
source=root.parent/'参考与建模'/'广工原始工程'/'广工全校-V5.1.blend'
args=argparse.ArgumentParser()
args.add_argument('--out',type=Path,default=outdir/'大学城地图.blend')
dest=args.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []).out.resolve()
assert dest!=source.resolve() and dest.is_relative_to(root.parent)
if not source.is_file():
    raise FileNotFoundError("请先将 university-town-map-blender-inputs.zip 解压到仓库根目录。"
                            " https://github.com/denghf/university-town-map/releases/tag/v1.0.0")
stage=root/'.cache'/'blend'
data=json.loads((stage/'scene.json').read_text())
survey=json.loads((root/'data/sysu.json').read_text())
geom=np.memmap(stage/'meshes.bin',mode='r')
assert geom.nbytes==data['start']
bpy.ops.wm.open_mainfile(filepath=str(source),load_ui=True,use_scripts=False)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.name='大学城地图 · 中山大学与广东工业大学'
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=None
def col(name,parent=None):
    c=bpy.data.collections.new(name)
    (parent or scene.collection).children.link(c)
    return c
island=bpy.data.collections['18  小谷围岛 · 珠江']
east=col('21  中山大学 · 广州校区东校园')
groups={k:col(name,east) for k,name in [
 ('axis','21.01  北门与中轴'),('library','21.02  东校园图书馆'),
 ('class','21.03  公共教学与行政'),('lab','21.04  学院与实验组团'),
 ('research','21.05  超算中心、兰园与化材楼'),('living','21.06  生活区与餐厅'),
 ('arena','21.07  场馆与运动场'),('crossing','21.08  桥梁、河岸与通道'),
 ('ground','21.09  道路、草坪与地形'),('street','21.10  路灯、座椅与标识'),
 ('trees','21.11  树木与绿篱'),('vehicles','21.12  车与直升机'),('camera','21.13  场景机位'),('gates','21.14  校界与侧门')]}
for i,c in enumerate(groups.values()):c.color_tag='COLOR_%02d'%(1+i%8)
east.color_tag='COLOR_04'
# Only replace the old coarse atlas, outlying roads, river and massing that
# the in-game GIS update regenerated. Retain the original bridge and ships.
replace={'小谷围岛 · 城市肌理','珠江 · 沥滘水道','校外 · 建筑立面','校外 · 屋顶','校外道路','南岸 · 设施'}
remove=[o for o in island.objects if o.name.split('_',2)[-1] in replace]
assert len(remove)==66,len(remove)
for o in remove:bpy.data.objects.remove(o,do_unlink=True)
samples={str(b['id']):b for b in survey['buildings']}
cache={}
parents={}
def choose(d):
    name=d['group']
    if d['tag']=='land':return None,None
    if d['tag']=='island':return island,None
    if d['tag']=='grove':return groups['trees'],None
    if name in cache:return cache[name]
    q=samples.get(name.split(' · ')[-1])
    if q:
        kind=q['kind']
        key='lab'
        if kind in ('class','admin','booth') or q['id']=='1388410635':key='class'
        elif kind=='research' or q['id'] in ('lan-1-link','1388144103'):key='research'
        elif kind in ('gym','pool','stand'):key='arena'
        elif kind in ('dorm','dining') or q['c'][1]>-3275:key='living'
        label=(q['name'] or ('在建公寓 '+str(q['phase'])+' 号楼' if kind=='works' else '架空连廊' if kind=='link' else '建筑附楼'))+' · '+str(q['id'])
        if not q['name'] and name.startswith(('兰园5号连廊 · ','行政连廊 · ','兰园1号 · ','法学院 · ','南学院楼 · ','樱园4号 · ','樱园3号 · ','筱园4号 · ')):label=name
        if name.startswith(('公共教学楼','教学楼东廊','教学楼连廊')):label=name;key='class'
        if name.startswith('化学材料综合楼 · ') and '高区' in name:label=name
        center=(q['c'][0],-q['c'][1],0.)
    elif name.startswith('北门') or name.startswith('逸仙大道 · '):
        key='axis'
        center=(-490.69,4147.63,0) if name.startswith('北门') else (-489.67,3933.6,0)
        label=name
    elif name.startswith('绿化 · '):
        key='trees';label=name;center=(-767.63,3731.28,0) if name.endswith('水杉径') else (-725,3899,0)
    elif name.startswith('谷河 · 龙舟码头'):
        key='crossing';label=name;center=(-829.25,3600.04,0.)
    elif name.startswith('林丘 · '):
        grove=next(p for p in survey['woods'] if name.endswith(p['name']))
        key='ground';label=name;center=(grove['x'],-grove['z'],0.)
    elif name=='东校园图书馆':
        key='library';label=name;center=(-489.72,3678.86,0)
        q=next(b for b in samples.values() if b['kind']=='library')
    elif name.startswith('校门 · '):
        portal=next(b for b in survey['portals'] if b['name']==name.split(' · ')[-1])
        key='gates';label=name;center=(portal['x'],-portal['z'],0)
    elif name=='体育馆':
        key='arena';label=name;center=(-490,3504.5,0)
        q=next(b for b in samples.values() if b['kind']=='gym')
    else:
        if name.startswith('校界'):key='gates'
        elif '公寓工地' in name:key='living'
        elif any(k in name for k in ['中环','下穿','通道','桥','水','护岸','谷河']):key='crossing'
        elif any(k in name for k in ['场','田径','球','观众席']):key='arena'
        elif name=='地表与路网' or name.startswith('林丘'):key='ground'
        else:key='street'
        cache[name]=groups[key],None
        return cache[name]
    container=groups[key]
    obj=bpy.data.objects.new('组 · '+label,None)
    container.objects.link(obj)
    obj.location=center
    obj.empty_display_type='PLAIN_AXES';obj.empty_display_size=1.55
    if q:
        obj['地图编号']=str(q['id']);obj['用途']=q['kind'];obj['层数（游戏估计）']=int(q['floors'])
        obj['模型包络高度（米）']=float(q['height'])
        if 'plan' in q: obj['规划标号']=q['plan']
        if 'planHeight' in q:obj['公示图楼组标高（米）']=float(q['planHeight'])
        if q.get('alias'):obj['检索别名']=q['alias']
        if q.get('proposed'):obj['状态']='在建示意，层数为规划值'
    if name.startswith('林丘 · '):
        obj['山顶高度（游戏相对值）']=grove['h']
        obj['高程说明']='根据道路及建筑退距推演，非实测高程'
    parents[name]=obj
    cache[name]=container,obj
    return cache[name]

def original(prefix):
    return next(m for m in bpy.data.materials if m.name.startswith('M_'+str(prefix)+'_'))
images={}
heights={}
lookup={'@grass':'grass_ground.jpg','@asphalt':'asphalt_02.jpg','@paving':'concrete_pavement_02.jpg','@bark':'bark_brown_02.jpg','@concrete':'concrete_wall_004.jpg'}
def texture(path):
    if path in lookup:return bpy.data.images[lookup[path]]
    if path not in images:
        im=bpy.data.images.load(str(stage/path),check_existing=False)
        im.name='中大 · '+path
        im.pack()
        im.filepath='//贴图/'+path
        images[path]=im
    return images[path]

def shader(d):
    key=d['name']
    if key=='草地':return bpy.data.objects['SM_0321_草地'].active_material
    if key=='小谷围岛 · 城市肌理':old=original(382)
    elif key=='珠江 · 沥滘水道':return original(383)
    elif key=='小谷围 · 外墙与窗洞':old=original(384)
    elif key=='小谷围 · 屋面与门前铺地':old=original(385)
    elif key in ('树皮','树干','树池'):return original(150+('树皮','树干','树池').index(key))
    else:old=None
    if old:
        for n in old.node_tree.nodes:
            if n.type=='TEX_IMAGE':n.image=texture(d['map'])
        return old
    m=bpy.data.materials.new('中大 · '+key.replace('SYSU_',''))
    m.use_nodes=True
    tree=m.node_tree
    bs=tree.nodes.get('Principled BSDF');bs.location=(240,160)
    bs.inputs['Roughness'].default_value=d['rough']
    bs.inputs['Metallic'].default_value=d['metal']
    tree.nodes.get('Material Output').location=(570,160)
    link=tree.links.new
    def node(typ,x,y):
        n=tree.nodes.new('ShaderNode'+typ);n.location=(x,y);return n
    tint=node('VertexColor',-600,300);tint.layer_name='Tint'
    color=tint.outputs['Color']
    if d['map']:
        tex=node('TexImage',-650,80);tex.image=texture(d['map'])
        tex.extension='REPEAT';tree.nodes.active=tex
        mix=node('MixRGB',-210,260);mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
        link(color,mix.inputs[1]);link(tex.outputs['Color'],mix.inputs[2])
        color=mix.outputs[0]
        if d['alpha']:
            link(tex.outputs['Alpha'],bs.inputs['Alpha'])
            m.surface_render_method='DITHERED'
            m.use_backface_culling=key not in ('SYSU_shrub','SYSU_redwood')
            geom_node=node('NewGeometry',-680,-290)
            mask=node('Math',-280,-190);mask.operation='SUBTRACT'
            link(tex.outputs['Alpha'],mask.inputs[0]);link(geom_node.outputs['Backfacing'],mask.inputs[1])
            if m.use_backface_culling:link(mask.outputs[0],bs.inputs['Alpha'])
        if d['emissive']:
            if d['emissive']==d['map']:emit=tex
            else:
                emit=node('TexImage',-595,-425);emit.image=texture(d['emissive']);tree.nodes.active=tex
            link(emit.outputs['Color'],bs.inputs['Emission Color'])
            bs.inputs['Emission Strength'].default_value=.06 if d['alpha'] else .022
        if key.startswith('SYSU_floor_') or key in ('SYSU_road','SYSU_brick','SYSU_tiles','SYSU_stone','SYSU_parquet','SYSU_porcelain','SYSU_ripples'):
            # Raw relief measurements require a separate non-color data block.
            if d['map'] not in heights:
                hi=tex.image.copy()
                hi.name='高度 · '+key[5:]
                hi.colorspace_settings.name='Non-Color'
                if not hi.packed_file:hi.pack()
                heights[d['map']]=hi
            rel=node('TexImage',-643,-305)
            rel.image=heights[d['map']]
            tree.nodes.active=tex
            bump=node('Bump',-110,-115)
            bump.inputs['Strength'].default_value=.18
            bump.inputs['Distance'].default_value=.019
            link(rel.outputs['Color'],bump.inputs['Height']);link(bump.outputs['Normal'],bs.inputs['Normal'])
    link(color,bs.inputs['Base Color'])
    if key=='SYSU_shopGlass':
        # The canteen storefronts use actual open doors and transparent
        # side lights. Alpha keeps the view of the interior in Eevee.
        bs.inputs['Alpha'].default_value=d.get('opacity',.22)
        m.surface_render_method='DITHERED'
        m.use_backface_culling=True
    if key=='SYSU_blueGlass':
        geom_node=node('NewGeometry',-680,-290)
        mask=node('Math',-273,-155);mask.operation='MULTIPLY_ADD'
        link(geom_node.outputs['Backfacing'],mask.inputs[0])
        mask.inputs[1].default_value=-.72;mask.inputs[2].default_value=d['opacity']
        link(mask.outputs[0],bs.inputs['Alpha'])
        m.surface_render_method='DITHERED'
    if key in ('SYSU_blueGlass','SYSU_glass','SYSU_curtain_library','SYSU_curtain_admin','SYSU_ripples'):
        bs.inputs['Coat Weight'].default_value=.44
        bs.inputs['Coat Roughness'].default_value=.135
    if key in ('SYSU_litGlass','SYSU_litStone','SYSU_hall','SYSU_lamp','SYSU_ice'):
        link(color,bs.inputs['Emission Color'])
        bs.inputs['Emission Strength'].default_value={'SYSU_lamp':1.35,'SYSU_hall':.225,'SYSU_ice':.14}.get(key,.02)
    if key=='SYSU_glow':
        bs.inputs['Emission Color'].default_value=(1,.767,.47,1)
        bs.inputs['Emission Strength'].default_value=.84
    return m
materials=[shader(d) for d in data['materials']]
print('Materials',len(materials),'packed images',len(images),flush=True)
def array(header,dtype='<f4'):
    start,count=header
    return np.frombuffer(geom,offset=start,count=count,dtype=dtype)


rows=[]
def mesh(i,q,lagoon=False):
    p=array(q['p']).reshape(-1,3)
    colors=array(q['c']).reshape(-1,3)
    f=array(q['faces'],'<i4').reshape(-1,3)
    if q['name']=='珠江 · 沥滘水道':
        # Blender Z is height. Separate the excavated water mesh from
        # the original Pearl River while preserving the atlas and UVs.
        low=p[f[:,0],2]<-1.
        assert low.any() and not low.all()
        assert np.all((p[f,2]<-1.)==low[:,None])
        if not lagoon:mesh(len(data['meshes']),q,True)
        f=f[low==lagoon]
        if lagoon:q=dict(q,tag='east',name='谷河与活水来湖',group='谷河水面')
        colors=colors*np.array([.064,.145,.101] if lagoon else [.063,.175,.196],dtype=np.float32)
    assert np.isfinite(p).all() and np.isfinite(colors).all()
    assert 0<=f.min()<=f.max()<len(p)
    a,b,c=p[f[:,0]],p[f[:,1]],p[f[:,2]]
    keep=(np.cross(b-a,c-a)**2).sum(axis=1)>1e-15
    removed=int(len(f)-keep.sum())
    f=f[keep]
    if not len(f):return
    # Weld shared coordinates once, while preserving UV islands, flat shading
    # and every material tint on face corners. Remove internal double caps.
    ref=p.view(np.dtype('V12')).reshape(-1)
    _,idx,remap=np.unique(ref,return_index=True,return_inverse=True)
    faces=remap.reshape(-1)[f].astype(np.int32)
    sort=np.sort(faces,axis=1).view('V12').ravel()
    _,ids,counts=np.unique(sort,return_index=True,return_counts=True)
    if len(ids)!=len(f):
        ids=np.sort(ids)
        removed+=len(f)-len(ids)
        f=f[ids];faces=faces[ids]
    used,mapping=np.unique(faces.ravel(),return_inverse=True)
    coords=p[idx[used]]
    faces=mapping.astype(np.int32).reshape(-1,3)
    origin=(coords.max(axis=0)+coords.min(axis=0))*.5
    origin[2]=coords[:,2].min()
    dst,parent=choose(q)
    key=q['group'].split(' · ')[0] if q['tag']!='island' else '岛'
    part=q['name']
    if '_' in part:part=part.split('_')[0]
    label=('UT_%04d_'%i)+((key+' · ') if part!=key else '')+part
    # Blender object labels have a byte limit. IDs precede the descriptive name.
    label=label.encode()[:62].decode('utf-8','ignore')
    me=bpy.data.meshes.new(label)
    me.vertices.add(len(coords));me.vertices.foreach_set('co',(coords-origin).ravel())
    me.loops.add(faces.size);me.loops.foreach_set('vertex_index',faces.ravel())
    me.polygons.add(len(faces));me.polygons.foreach_set('loop_start',np.arange(0,faces.size,3,dtype='i4'))
    me.update(calc_edges=True)
    if q['uv']:
        uv=array(q['uv']).reshape(-1,2)[f.ravel()]
        assert np.isfinite(uv).all()
        layer=me.uv_layers.new(name='UVMap',do_init=False)
        layer.uv.foreach_set('vector',uv.ravel())
    tint=np.ones((f.size,4),dtype=np.float32)
    tint[:,:3]=colors[f.ravel()]
    channel=me.color_attributes.new(name='Tint',domain='CORNER',type='FLOAT_COLOR')
    channel.data.foreach_set('color',tint.ravel());me.color_attributes.active_color=channel
    mat=materials[q['mat']]
    if lagoon:
        mat=mat.copy()
        mat.name='中大 · 谷河涟漪'
        for n in mat.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED':
                n.inputs['IOR'].default_value=1.333
                n.inputs['Roughness'].default_value=.119
                n.inputs['Metallic'].default_value=.174
            if n.type=='BUMP':
                n.inputs['Strength'].default_value=.245
                n.inputs['Distance'].default_value=.046
    me.materials.append(mat)
    if q['tag']=='land':
        ground=bpy.data.objects['SM_0321_草地']
        assert len(me.vertices)>100 and len(ground.data.vertices)==4
        ground.data=me;ground.location=Vector(origin);ground['工程']='中环路下穿坡道和谷河水系开孔'
        return
    colr=tuple(float(v) for v in colors.mean(axis=0).clip(.005,1))
    if not mat.name.startswith('M_'):mat.diffuse_color=(*colr,1.)
    ob=bpy.data.objects.new(label,me)
    ob.color=(*colr,1.)
    dst.objects.link(ob)
    if parent:ob.parent=parent
    ob.location=Vector(origin)-(parent.location if parent else Vector((0,0,0)))
    ob['来源组']=q['group'];ob['构件']=q['name']
    rows.append([ob.name,len(coords),len(faces),removed])
for i,q in enumerate(data['meshes']):mesh(i,q)
print('Geometry',len(rows),np.sum([r[1:] for r in rows],axis=0),'components',len(parents),flush=True)
# Linked tree samples inherit the exact same GN modifier as the source scene.
# Do not expand thousands of instances into independent tree meshes.
def plant(name,index,records):
    base=next(o for o in bpy.data.objects if o.name.startswith('阵列_SM_%04d_'%index))
    ob=base.copy()
    ob.name=name
    me=bpy.data.meshes.new(name)
    v=np.asarray(records,np.float32)
    assert np.isfinite(v).all() and (v[:,4:]>0).all()
    me.vertices.add(len(v))
    me.vertices.foreach_set('co',v[:,:3].copy().ravel())
    for key,values in [('Direction',np.column_stack((np.zeros((len(v),2),np.float32),v[:,3]))),('Size',v[:,4:])]:
        attr=me.attributes.new(name=key,type='FLOAT_VECTOR',domain='POINT')
        attr.data.foreach_set('vector',values.copy().ravel())
    me.update()
    ob.data=me
    ob['实例数量']=len(v)
    ob['来源组']='中大绿化'
    groups['trees'].objects.link(ob)
batches=collections.defaultdict(list)
for x,z,id,h,w,yaw,width,offset in data['trees']:
    rec=[x,-z,offset,yaw*2,w,w,h]
    if id!=3:batches[1602].append(rec)
    batches[{0:1606,1:1603,2:1604,3:1608,4:1607,5:1605}[id]].append(rec)
    if width:batches[1609].append([x,-z,offset,0,width,width,1])
for index,points in sorted(batches.items()):
    name='树枝' if index==1602 else '绿篱' if index==1609 else '棕榈' if index==1608 else '叶丛'
    plant('中大 · '+name+' '+str(index-1601)+' · '+str(len(points))+' 处',index,points)

# Duplicate controls and original meshes into this scene while preserving the
# source vehicles and their cameras at GDUT. Rigs rotate about a local pivot.
def copy_rig(src,name,pos,heading):
    old=bpy.data.objects[src]
    rig=old.copy();rig.name=name;rig.location=pos;rig.rotation_euler.z=heading
    groups['vehicles'].objects.link(rig)
    def clone(o,parent):
        c=o.copy();c.name='中大 · '+o.name;c.parent=parent
        if o.type=='MESH':c.data=o.data.copy()
        groups['vehicles'].objects.link(c)
        for child in o.children:clone(child,c)
    for o in old.children:clone(o,rig)
copy_rig('RIG_越野车_整体移动','中大 · 校园越野车',(-514.91,4177.2,.078),-math.pi)
copy_rig('RIG_岭航07_整体移动','中大 · 航拍直升机',(-489.7,3996,.084),-math.pi-.27)
for i,q in enumerate(survey['pads']):
    src=bpy.data.objects['SM_1713_停机坪 · 南门广场']
    o=src.copy();o.name='游戏停机坪 · '+q['name'];o.data=src.data.copy()
    o.location=(q['x'],-q['z'],.118 if i else .084);o.rotation_euler.z=-q['angle']-.27
    groups['vehicles'].objects.link(o)


def camera(name,eye,target,lens):
    cam=bpy.data.cameras.new(name)
    cam.clip_start=.13 if eye[2]<95 else 1.5
    cam.clip_end=12500;cam.lens=lens;cam.sensor_width=36
    o=bpy.data.objects.new(name,cam)
    o.location=eye
    o.rotation_euler=(Vector(target)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    groups['camera'].objects.link(o)
    return o
shots=[
 ('15 · 中大北门',(-493,4181,2.07),(-490.72,4147.6,5.6),40),
 ('16 · 北门至图书馆',(-460,4286,63),(-490,3970,0),34.5),
 ('17 · 逸仙大道桥',(-540,4107,8),(-495,4076,2),38),
 ('18 · 中轴铜像',(-497.9,3946,2.26),(-489.6,3934,2.91),40),
 ('19 · 东校园图书馆',(-493.3,3807,7.5),(-490,3717,15),29),
 ('20 · 图书馆中庭',(-489.72,3710.5,6.33),(-489.72,3696,10.3),18),
 ('21 · 教学与运动区',(-735,3825,181),(-496,3533,7),31),
 ('22 · 学院楼与水岸',(-716,3718,26),(-624,3906,4),37),
 ('23 · 明德园与至善园',(-792,3321,128),(-533,2983,4),30),
 ('24 · 中环路下穿北坡',(-870.39,3192.92,-1.47),(-838,3150.29,-3.46),23),
 ('25 · 东校园全景',(-647,3456,1940),(-647,3456.2,0),22),
 ('26 · 大学城与两校',(-650,1850,6170),(-650,1850.3,0),22),
 ('27 · 国家超级计算广州中心',(-248,3996.133,6.47),(-249,4063,12.479),29),
 ('28 · 行政会议中心',(-496,4058,49),(-583,3897,8),28),
 ('29 · 公共教学楼',(-432,3977,10),(-402,3941,9),23),
 ('30 · 教室',(-385.39,3957,1.78),(-396,3957.01,1.542),20),
 ('31 · 明德园',(-623,3086,18.31),(-635,3118,11.37),16.27),
 ('32 · 第一食堂',(-572.106,3007.948,1.72),(-577.257,3021.952,1.49),18),
 ('33 · 体育馆',(-497,3591.28,7),(-490,3505,9.4),20.6),
 ('34 · 体育馆主场',(-482,3534,7),(-490,3496,10),19),
 ('35 · 综合训练馆露天双池',(-667.4,3545,9.22),(-671,3508,7.57),17),
 ('36 · 中环路下穿内景',(-846.17,3167.096,-3.43),(-814.55,3126.94,-3.21),19),
 ('37 · 体育馆门',(-542.864,3396.89,1.74),(-541.6,3407.045,2.25),21.5),
 ('38 · 东田径场',(-404,3640,40),(-310,3528,4),22)]
def xiao(u,h,v):
    c=math.cos(.305411);s=math.sin(.305411)
    return (-251.72+u*c-v*s,3798.66-u*s-v*c,h)
shots.extend([
   ('39 · 筱园一号',xiao(162,101,-187),xiao(0,16,-9),32),
   ('40 · 化材楼中庭',xiao(16.2,2.1,-1.89),xiao(-5.1,6.1,1.426),19.2),
   ('41 · 化学学院内院',xiao(.412,1.815,-50.01),xiao(0,5.637,-29.3),21.22)
])
def ying(u,h,v,j=0):
    x,z=[(-734.05,3825.35),(-819.15,3758.74)][j]
    c=math.cos(-.6714);s=math.sin(-.6714)
    return (x+u*c-v*s,z-u*s-v*c,h)
shots.extend([
   ('42 · 信息管理学院',ying(0,1.792,23.756),ying(0,8.257,0),22.25),
   ('43 · 信管大堂',ying(0,1.756,-4.175),ying(0,3.409,-13.143),17.11),
   ('44 · 信管文库',ying(28.932,1.741,-22.21),ying(14.442,1.696,-22.302),18.671),
   ('45 · 樱园庭院',ying(8.015,1.796,-31.868),ying(23.828,4.518,-37.665),18.43),
   ('46 · 政务学院讲学厅',ying(28.615,1.78,-22.324,1),ying(14.772,1.944,-22.489,1),18.87)
])
def court(u,h,v):
    c=math.cos(3.13625807761749);s=math.sin(3.13625807761749)
    return (-600.05+u*c-v*s,3701.55-u*s-v*c,h)
shots.extend([
 ('47 · 南学院楼',court(108.445,78.17,52.476),court(93.188,5.884,-44.931),21.02),
 ('48 · 法学院展廊',court(36.371,1.735,-23.631),court(2.216,1.773,-23.631),18.6),
 ('49 · 模拟法庭',court(10.984,4.049,-10.052),court(-17.664,3.38,-10.16),23.4),
 ('50 · 法学院阶梯教室',court(-12.121,1.866,-10.145),court(8.71,2.411,-10.146),19.28)
])
def press(u,h,v):
    c=math.cos(-2.2436556427751975);s=math.sin(-2.2436556427751975)
    return (-770.14+u*c-v*s,3568.48-u*s-v*c,h)
shots.extend([
 ('51 · 新闻传播学院',press(.19,1.862,23.19),press(0,8.29,0),21.427),
 ('52 · 新闻摄影展廊',press(.217,1.76,-20.427),press(-1.6,2.081,-34.071),16.47),
 ('53 · 小剧院',press(33.618,3.937,-26.661),press(10.316,3.337,-26.646),23.327),
 ('54 · 小剧院舞台视角',press(15.283,2.236,-26.581),press(36.041,3.142,-26.714),19.16),
 ('55 · 圆桌会议室',press(5.716,6.383,-28.372),press(-8.003,6.198,-31.453),18.8),
 ('56 · 会议室',press(35.647,10.858,-26.617),press(9.282,11.338,-26.611),21.56)
])
def west_geo(x,y,z):
    return (-1057.08+x,3399.13-z,y)
def geo_a(x,y,z):
    a=3.140230050345289
    return (-1139.255+x*math.cos(a)-z*math.sin(a),3464.005-x*math.sin(a)-z*math.cos(a),y)
shots.extend([
 ('57 · 钟楼和弧形广场',west_geo(61,30,-29),west_geo(-47,18,8),23.76),
 ('58 · 望向扇形台阶',west_geo(13.11,2.1,9.39),west_geo(-46.11,13.2,-4.11),19.142),
 ('59 · 地理学院钟塔',west_geo(-20.31,33,-65),west_geo(-39.13,33.84,-39.114),24.477),
 ('60 · 地理学院连廊',west_geo(-53.631,6.796,10.232),west_geo(-53.838,6.784,-7.884),16.37),
 ('61 · B210 会议室',west_geo(-83.74,6.83,.062),west_geo(-67.27,6.62,.19),22.624),
 ('62 · A104 讲学厅',geo_a(24.71,3.459,-5.173),geo_a(7.01,2.61,-9.948),20.113),
 ('63 · 校园沙盘',geo_a(-7.834,3.067,-4.713),geo_a(-7.259,1.94,-9.542),17.02)
])
def env(x,y,z):
    a=-.001186239064018305
    return (-1029.155+x*math.cos(a)-z*math.sin(a),3682.375-x*math.sin(a)-z*math.cos(a),y)
shots.extend([
 ('64 · 环境大楼',env(-36.617,2.674,23.384),env(-6,14.087,-4),16.912),
 ('65 · 环境学院门厅',env(.928,1.737,-1.424),env(1.106,2.029,-11.53),15.42),
 ('66 · B103 讲学厅',env(22.048,1.842,-5.118),env(5.215,1.962,-4.74),22.768)
])
def science(x,y,z):return (x-1000,3600-z,y)
shots.extend([
 ('67 · 北实验楼与谷河',science(126.38,5.6,19.93),science(48,11,-12),24.473),
 ('68 · 环境学院连廊',science(-13.355,1.741,-68.634),science(-1.98,4.945,-68.652),16.801),
 ('69 · 北实验楼 A 座',science(45.276,1.74,4.382),science(38.543,2.132,-1.073),16.547),
 ('70 · 楼间步廊',science(-2.236,6.359,-9.728),science(-2.069,6.412,-21.996),16.31),
 ('71 · 北实验楼 B 座',science(-28.311,1.731,-4.654),science(-25.831,1.952,3.163),17.557),
 ('72 · 北实验楼 C 座',science(-79.641,1.667,37.361),science(-72.31,2.972,41.284),16.324)
])
def south(x,y,z):return (x-900,3500-z,y)
shots.extend([
 ('73 · 北实验楼 A 座花园',science(34.638,1.61,-13.249),science(26.862,2.457,-23.718),20.1),
 ('74 · 北实验楼 C 座小院',science(-68.342,1.71,52.917),science(-63.245,2.718,61.213),19.4),
 ('75 · 南实验楼河岸',south(-25.07,10.69,-47.162),south(4.677,14.761,-24.673),20.678),
 ('76 · 南实验楼门厅',south(-49.143,1.745,17.623),south(-40.217,2.139,24.047),16.794),
 ('77 · 南实验楼观景廊',south(30.341,6.355,14.657),south(26.722,6.716,3.415),17.263),
 ('78 · B404 会议室',south(6.311,15.621,29.199),south(-6.771,15.458,28.716),20.12),
 ('79 · 南楼水岸门',south(-72.474,1.795,86.021),south(-61.484,2.862,84.653),19.043),
 ('80 · 谷河南北岸',south(-148.762,135.461,-51.653),south(-40,5.01,-20.716),19.018)
])
def lan6(x,y,z):
    a=-.5966469579069885
    return (-636.22+x*math.cos(a)-z*math.sin(a),4024.715-x*math.sin(a)-z*math.cos(a),y)
shots.extend([
 ('81 · 临河弧窗',lan6(82.551,4.43,28),lan6(72.799,10.777,-7.618),23.189),
 ('82 · 管理学院',lan6(-17.354,2.447,23.7),lan6(0.1,8.619,-0.098),20.830),
 ('83 · 二楼露台',lan6(58.604,5.851,2.516),lan6(73.221,5.709,-1.623),17.416),
 ('84 · 兰园西院',lan6(0,1.66,-31.153),lan6(16.629,4.19,-29.436),16.152),
 ('85 · 兰园东院',lan6(59.689,1.743,-29.532),lan6(71.818,4.768,-35.562),15.009),
 ('86 · 管理学院圆楼',lan6(150,43,-94),lan6(75,9,-33),23.189),
 ('87 · 六楼圆厅',lan6(111.311,21.978,-49.267),lan6(120.921,21.946,-48.283),16.768),
 ('88 · 讲学厅舞台',lan6(-18.322,2.576,-54.314),lan6(-18.592,3.869,-22.192),21.726),
 ('89 · 讲学厅过道',lan6(-23.159,3.897,-35.175),lan6(-18.886,2.914,-52.201),18.823),
 ('90 · 学生活动室',lan6(-10.241,1.71,-7.437),lan6(-19.782,1.629,-9.611),17.753),
 ('91 · 报告厅 229',lan6(54.249,5.796,-51.368),lan6(75.461,6.492,-50.427),17.088),
 ('92 · 管理学院会议室',lan6(74.428,9.753,-49.21),lan6(62.379,9.616,-51.682),17.753),
 ('93 · 第三层讨论室',lan6(-1.436,9.814,-47.671),lan6(-4.034,9.647,-51.973),18.100),
])
lan_frames=[[-310.1332,-4213.204,0],[-362.05,-4199.42,-0.0039],[-251.854,-4234.565,-0.0039],[-130.1875,-4205.09,0.00125],[-77.48,-4116.82,-1.0675],[-154.835,-4133.79,1.0529856625593692],[-146.48,-4028.55,2.0978082854589353]]
def lan(i,x,y,z):
    X,Z,a=lan_frames[i]
    return (X+x*math.cos(a)-z*math.sin(a),-Z-x*math.sin(a)-z*math.cos(a),y)
shots.extend([
 ('94 · 兰园1号楼门',lan(1,-65,2.18,22),lan(1,-30.07,8,17.09),22.177),
 ('95 · 兰园1号双楼',lan(0,0,21,-58),lan(0,1,10,-6),20.386),
 ('96 · 兰园1号架空层',lan(0,-3.56,1.684,10.81),lan(0,-4.47,2.417,-6),18.084),
 ('97 · 三楼连廊',lan(0,9,10.999,1.17),lan(0,-11.41,11.163,-0.641),16.753),
 ('98 · 兰园1号内院',lan(1,-7.297,1.757,-0.41),lan(1,6.427,4.928,4.749),15.842),
 ('99 · 六楼内庭',lan(1,-5.733,25.007,-12.853),lan(1,11.21,20.731,3.391),17.400),
 ('100 · 科学广场大台阶',lan(5,-1.841,2.193,31.432),lan(5,0.053,11.046,-30),18.084),
 ('101 · 微纳楼',lan(5,8.827,6.613,-17.169),lan(5,-24.786,11.176,-37.474),18.440),
 ('102 · 生命楼',lan(5,-8.891,6.613,-17.143),lan(5,25.758,12.522,-36.931),18.440),
 ('103 · 兰园双阶',lan(5,9.007,1.697,6.028),lan(5,9.542,7.461,-17.313),17.737),
 ('104 · 科学广场俯瞰',lan(5,5.387,91.423,47.162),lan(5,3.064,6.558,-38.744),24.233),
 ('105 · 生命楼转角窗',lan(5,7.384,6.641,-53.724),lan(5,22.284,10.761,-51.052),17.072),
 ('106 · 兰园2号庭院',lan(3,7.743,1.734,-0.284),lan(3,-9.289,4.74,-6.421),18.440),
 ('107 · 生命楼外廊',lan(4,-72,3.722,-1),lan(4,-31.427,13.418,-2.148),20.812),
 ('108 · 兰园4号入口',lan(6,-7.132,2.553,38.559),lan(6,-1.437,5.691,22.042),19.973),
 ('109 · 兰园4号俯瞰',lan(6,-7.714,39.628,-62.178),lan(6,2.437,5.156,-3.667),23.691),
 ('110 · 三面庭院',lan(6,2.775,1.633,-16.581),lan(6,-3.286,6.126,5.344),18.084),
 ('111 · 三楼回廊',lan(6,14.382,11.535,10.549),lan(6,-2.663,11.64,6.104),17.737),
 ('112 · 内院林荫',lan(6,-9.651,1.637,-14.335),lan(6,4.445,3.976,-7.244),16.442),
 ('113 · B101 报告厅',xiao(28.108,5.68,-46.51),xiao(24.575,3.739,-18.604),22.177),
 ('114 · B101 过道',xiao(28.117,4.213,-37.92),xiao(23.42,3.846,-22.157),18.806),
 ('115 · B101 看台',xiao(27.695,2.41,-19.08),xiao(22.457,3.87,-35.76),15.842),
 ('116 · 报告厅入口',xiao(28.168,1.754,-10.298),xiao(31.392,2.16,-16.689),17.400),
 ('117 · B301 报告厅',xiao(28.425,11.901,32.892),xiao(23.639,10.879,17.849),21.707),
 ('118 · B303 报告厅',xiao(-24.879,12.01,35.65),xiao(-24.957,10.96,16.51),23.691),
 ('119 · B303 讲台',xiao(-25.48,11.012,18.831),xiao(-23.767,10.924,32.492),16.442),
 ('120 · A102 会议室',xiao(-21.461,1.663,-18.686),xiao(-28.652,1.045,-24.89),17.737),
 ('121 · A201 讲学厅',xiao(-21.493,6.155,-23.954),xiao(-31.35,6.137,-24.336),16.442),
 ('122 · A202 会议室',xiao(-21.403,6.148,-33.798),xiao(-27.508,5.609,-39.838),15.842),
 ('123 · A302 会议室',xiao(-32.161,10.53,-33.762),xiao(-24.112,10.061,-40.281),16.753),
 ('124 · B405 贵宾室',xiao(21.237,15.132,-20.337),xiao(30.101,14.716,-19.724),14.996),
 ('125 · 新芙兰讲学厅',xiao(21.164,15.135,-28.862),xiao(31.698,14.888,-29.468),17.400),
 ('126 · B411 讲学厅',xiao(21.071,15.124,-37.661),xiao(29.181,14.9,-40.116),18.440),
 ('127 · B413 会议室',xiao(21.133,15.115,-45.295),xiao(27.563,14.853,-48.652),17.072),
 ('128 · 学术中心走廊',xiao(16.929,15.067,-22.53),xiao(18.657,15.381,-40.39),15.842),
])
srv_frames=[[-749.895,-3153.61,-0.7667232284095175],[-689.28,-3217.995,3.0537316621365234]]
def srv(i,x,y,z):
    X,Z,a=srv_frames[i]
    return (X+x*math.cos(a)-z*math.sin(a),-Z-x*math.sin(a)-z*math.cos(a),y)
shots.extend([
 ('129 · 明德园商廊',srv(0,41.807,2.156,12.476),srv(0,1.551,4,1.784),18.806),
 ('130 · 快递货架',srv(0,-33.647,1.702,1.466),srv(0,-34.789,1.517,-8.34),16.442),
 ('131 · 自助取件区',srv(0,-37.965,1.66,-1.57),srv(0,-41.936,1.548,-6.351),17.400),
 ('132 · 学生活动中心',srv(0,-16.9,2.277,9.371),srv(0,-19.74,5.391,1.748),17.072),
 ('133 · 校园卡服务',srv(0,-2.034,1.627,-2.537),srv(0,0.899,1.417,-6.662),16.442),
 ('134 · 文印室',srv(0,-11.62,1.638,-1.054),srv(0,-8.146,1.295,-6.091),17.737),
 ('135 · 校园书店',srv(0,11.119,1.743,-1.063),srv(0,8.649,1.118,-6.951),15.842),
 ('136 · 眼镜店',srv(0,20.87,1.585,-9.631),srv(0,24.74,1.303,-5.769),18.084),
 ('137 · 咖啡吧台',srv(0,33.726,1.633,-3.029),srv(0,39.843,1.41,-6.242),17.072),
 ('138 · 街角咖啡',srv(0,34.53,1.646,-9.617),srv(0,30.179,1.391,-4.996),17.072),
 ('139 · 明德园梯间',srv(0,-20.377,1.725,-18.464),srv(0,-10.764,5.946,-18.253),17.072),
 ('140 · 共享自习厅',srv(0,-31.829,6.828,-9.146),srv(0,-26.229,6.408,-5.196),15.553),
 ('141 · 校园影展',srv(0,11.669,6.865,-14.796),srv(0,22.613,6.386,-11.778),16.753),
 ('142 · 临窗阅览',srv(0,24.208,6.853,-8.949),srv(0,28.361,6.04,-4.529),17.737),
 ('143 · 咨询中心门外',srv(0,-30.145,11.877,-11.281),srv(0,-36.718,12.234,-6.998),18.806),
 ('144 · 明德园4号',srv(1,9.603,2.599,25.511),srv(1,-0.027,4.91,0.599),18.440),
 ('145 · 门诊部鸟瞰',srv(1,-44.56,37.83,23.525),srv(1,-0.073,3.31,-11.095),22.177),
 ('146 · 服务台',srv(1,-2.037,1.672,-2.15),srv(1,-9.023,1.238,-6.338),19.184),
 ('147 · 门诊大厅',srv(1,-11.533,1.792,-3.062),srv(1,0.532,1.635,-4.732),15.842),
 ('148 · 等候座椅',srv(1,-2.214,1.675,-29.139),srv(1,-10.176,1.32,-31.14),18.806),
 ('149 · 门诊部采光廊',srv(1,2.882,5.498,-9.517),srv(1,-0.378,5.426,-17.13),18.084),
])
shots.extend([
 ('150 · 从水面看月影坡',(-937.73,3197.64,128.41),(-1027.3,3290.527,6.72),19.973),
 ('151 · 月影坡人行桥',(-916.8,3200.012,2.86),(-954.372,3232.819,3.864),18.084),
 ('152 · 临水山道',(-984.6,3264.348,11.48),(-1001.92,3290.17,16.713),16.753),
 ('153 · 工学院校友回望林',(-1024.15,3288.56,18.175),(-1024.34,3282.38,17.648),19.572),
 ('154 · 落雁台林径',(-865.3,3643.88,91.8),(-920.2,3711.443,5.12),18.806),
 ('155 · 落雁台',(-920.315,3713.6,13.203),(-915.604,3714.945,12.367),20.386),
 ('156 · 校训石',(-912.59,3642.17,1.681),(-917.29,3647.278,1.948),23.168),
 ('157 · 生活区和冕山',(-802,3072.15,112.1),(-711.648,3104.12,4.629),20.386),
 ('158 · 冕山山径',(-708.61,3102.95,10.78),(-704.673,3102.389,10.054),20.386),
 ('159 · 北望山与湖岸',(-741.3,3924.318,85.109),(-713.194,4004.748,8.035),20.386),
 ('160 · 北望山',(-710.64,4010.114,9.46),(-705.147,4004.997,8.58),20.386),
])
shots.extend([
 ('161 · 法学馆',(-514.72,3688.83,6.342),(-512.724,3681.728,6.143),18.084),
 ('162 · 法学馆阅览桌',(-511.454,3706.091,6.324),(-502.183,3713.268,5.715),20.812),
 ('163 · 楼层指引',(-477.64,3704.62,6.378),(-472.28,3698.19,7.193),19.973),
 ('164 · 大厅藻井',(-493.83,3703.77,6.452),(-487.804,3698.058,20.917),15.842),
 ('165 · 东校园图书馆总服务台',(-484.06,3701.568,6.31),(-489.72,3696.397,7.562),18.440),
 ('166 · 内庭绿植',(-489.288,3683.876,6.36),(-491.407,3669.518,7.343),18.440),
 ('167 · 环廊与内庭',(-496.776,3685.408,19.54),(-485.044,3669.947,8.48),19.184),
 ('168 · 112 室超大本书',(-468.924,3707.356,6.288),(-464.447,3712.348,5.611),19.973),
 ('169 · 二层圆台和自助复印机',(-495.21,3653.897,10.664),(-493.461,3647.8,10.466),17.072),
 ('170 · 检索终端',(-472.474,3702.772,10.695),(-469.213,3705.13,10.115),23.691),
 ('171 · 三层东区研讨室',(-456.44,3711.417,15.02),(-453.578,3702.754,14.958),19.572),
 ('172 · 小研讨室',(-453.364,3713.67,15.027),(-448.2,3713.306,14.66),19.572),
 ('173 · 会议室',(-452.924,3657.014,15.004),(-448.026,3657.231,14.318),18.084),
 ('174 · 四楼外文图书',(-514.812,3674.16,19.295),(-515.159,3686.6,19.05),19.973),
 ('175 · 喜乐斯专藏',(-464.68,3688.834,23.635),(-463.534,3682.073,23.584),19.184),
 ('176 · 六楼东窗',(-450.702,3675.083,28.021),(-444.898,3679.165,27.581),19.184),
 ('177 · 负一层密集书架',(-489.46,3641.968,1.654),(-494.501,3657.114,1.637),20.812),
 ('178 · 图书馆南门',(-477.906,3625.339,1.779),(-489.72,3636.106,3.276),17.737),
])
shots.extend([
 ('179 · 行政 A 座 · 入口',(-532.581,3916.548,2.345),(-556.874,3924.573,5.117),20.386),
 ('180 · 行政 A 座 · 大堂',(-556.306,3921.92,1.695),(-561.285,3928.115,1.699),15.842),
 ('181 · 行政 A 座 · 内庭',(-564.488,3927.416,1.747),(-583.24,3929.83,3.46),16.442),
 ('182 · 行政 A 座 · 北廊',(-565.894,3948.684,5.962),(-581.999,3946.319,5.945),17.737),
 ('183 · 行政 A 座 · A301',(-578.348,3909.144,10.242),(-587.57,3908.449,9.739),16.442),
 ('184 · 行政 · 东连廊',(-558.245,3905.378,10.202),(-557.266,3894.234,10.177),14.463),
 ('185 · 行政 · 西连廊',(-579.428,3886.343,14.535),(-580.383,3897.237,14.261),15.553),
 ('186 · 行政 · 架空层',(-532.992,3886.613,2.118),(-585.361,3892.132,5.946),23.691),
 ('187 · 行政 B 座 · 西大厅',(-583.949,3873.468,1.786),(-583.728,3863.687,1.827),18.806),
 ('188 · 行政 B 座 · B102 全厅',(-585.93,3842.795,5.145),(-570.408,3858.402,3.393),16.138),
 ('189 · 行政 B 座 · 弧形观众席',(-574.554,3860.965,2.351),(-579.718,3847.054,2.345),14.996),
 ('190 · 行政 B 座 · B102 讲台',(-582.806,3862.225,1.82),(-574.238,3862.123,2.021),19.572),
 ('191 · 行政 B 座 · B101',(-559.609,3841.166,1.769),(-559.697,3830.007,1.328),15.842),
 ('192 · 行政 B 座 · B201',(-557.379,3840.253,6.232),(-560.341,3832.388,5.195),16.442),
 ('193 · 行政 B 座 · B202',(-606.523,3867.407,5.992),(-611.88,3867.96,5.723),17.400),
 ('194 · 行政 · 临湖餐厅入口',(-602.006,3827.715,1.927),(-595.008,3835.964,2.891),17.737),
 ('195 · 行政 · 一楼餐厅',(-591.351,3836.81,1.846),(-583.94,3832.229,1.416),15.271),
 ('196 · 行政 · 二楼餐厅',(-569.538,3826.963,5.936),(-578.192,3828.36,5.781),16.442),
 ('197 · 行政 · 餐厅楼梯',(-601.564,3861.034,1.788),(-602.145,3852.763,4.697),17.737),
])
shots.extend([
 ('198 · 超算 · 南门',(-248.38,4032.755,2.687),(-249.004,4062.764,5.53),22.177),
 ('199 · 超算 · 接待厅',(-254.808,4063.09,1.817),(-247.362,4074.269,1.884),17.737),
 ('200 · 超算 · 一楼会议室',(-225.933,4078.337,1.928),(-221.865,4090.273,1.665),17.737),
 ('201 · 超算 · 长桌与投影',(-218.03,4094.179,1.848),(-222.068,4087.189,1.34),16.753),
 ('202 · 超算 · 科普展厅',(-249.076,4078.533,2.209),(-249.19,4091.4,1.421),16.138),
 ('203 · 超算 · 微缩模型',(-253.83,4084.037,1.994),(-256.627,4087.846,1.336),22.664),
 ('204 · 超算 · 天河二号观景窗',(-259.827,4100.912,1.657),(-265.252,4107.258,1.73),16.442),
 ('205 · 超算 · 星逸观景窗',(-236.787,4103.249,1.692),(-234.221,4109.224,1.373),19.184),
 ('206 · 超算 · 双面展板',(-260.852,4102.201,1.76),(-258.642,4097.333,1.785),24.796),
 ('207 · 超算 · 南向应用展廊',(-238.239,4086.466,7.379),(-246.733,4093.293,7.413),18.440),
 ('208 · 兰园 · 五号楼连廊',(-302.392,4108.664,7.224),(-303.918,4128.372,7.371),17.737),
 ('209 · 兰园 · 五号楼南眺台',(-302.041,4101.956,7.309),(-299.123,4091.36,7.083),15.553),
 ('210 · 兰园 · 五号楼穿行',(-293.683,4072.691,2.2),(-303.769,4116.319,5.564),26.621),
 ('211 · 兰园五号 B · 学院门厅',(-380.964,4140.83,1.729),(-371.175,4131.951,1.872),18.084),
 ('212 · 兰园五号 B · 光电展厅',(-332.951,4109.373,1.991),(-335.743,4097.228,1.633),18.440),
 ('213 · 兰园五号 B · 光的色散',(-332.172,4095.235,2.165),(-328.246,4098.479,1.327),19.572),
 ('214 · 兰园五号 B · 二楼回廊',(-371.571,4122.019,7.276),(-351.45,4120.023,7.311),18.806),
])
shots.extend([
 ('215 · 谷河与筱园二号',(-803.663,3716.35,57),(-706.796,3643.779,5),24.796),
 ('216 · 法学院河岸雨棚',(-720.361,3673.845,2.661),(-700.367,3674.351,4.731),18.440),
 ('217 · 心理学系校门',(-773.673,3638.085,1.817),(-771.29,3625.438,4.018),20.812),
 ('218 · 计算机学院南楼门厅',(-725.735,3660.051,1.733),(-717.919,3649.009,1.466),16.442),
 ('219 · 谷河北廊 · 水岸',(-687.09,3681.743,1.683),(-701.39,3673.258,1.711),16.753),
 ('220 · 谷河阅览室',(-732.426,3647.102,8.365),(-741.231,3634.502,8.283),18.440),
 ('221 · 谷河畔 · 五楼',(-740.216,3638.963,15.236),(-767.587,3643.803,10.111),21.707),
 ('222 · 河畔转角',(-684.389,3684.458,1.631),(-678.959,3689.378,1.698),17.737),
 ('223 · 上行楼梯',(-696.118,3640.792,1.58),(-687.788,3640.694,3.726),17.737),
 ('224 · 西连廊 · C座',(-708.006,3630.852,11.92),(-708.237,3612.093,11.714),18.806),
 ('225 · 东连廊 · A座',(-662.881,3647.656,8.479),(-663.082,3667.496,8.313),18.806),
 ('226 · B座窗廊',(-659.504,3639.862,4.97),(-642.877,3637.092,4.664),19.973),
 ('227 · 心理学系 · C305',(-701.112,3602.818,8.504),(-679.366,3602.814,8.113),20.812),
 ('228 · 心理学系讲台',(-676.845,3600.619,8.551),(-692.319,3603.483,7.95),18.440),
 ('229 · 计算机学院 · D509',(-655.635,3637.764,15.335),(-631.354,3637.811,14.936),22.177),
 ('230 · 计算机学院讲座',(-631.047,3634.886,15.296),(-648.887,3638.103,14.828),19.973),
 ('231 · 南学院楼夜廊',(-747.226,3699.773,8.5),(-728.358,3642.033,6.2),22.664),
])
shots.extend([
 ('232 · 樱园四号 · 山脚',(-1189.08,3275.13,89),(-1143.08,3368.13,7),22.177),
 ('233 · 樱园四号 · C座南门',(-1158.891,3321.133,3.822),(-1162.552,3331.94,3.865),18.440),
 ('234 · 地理图文展',(-1124.731,3344.407,1.798),(-1127.109,3336.813,1.154),17.400),
 ('235 · 月影坡图幅',(-1122.363,3340.111,4.106),(-1120.121,3341.984,1.031),19.572),
 ('236 · C座图书资料',(-1124.707,3344.356,20.493),(-1126.199,3335.479,20.034),17.400),
 ('237 · 地貌陈列室',(-1125.21,3350.97,11.497),(-1125.554,3360.618,10.788),17.737),
 ('238 · 地貌陈列 · 月影坡',(-1127.36,3357.034,12.667),(-1129.698,3359.221,10.964),19.184),
 ('239 · C座工作室',(-1162.933,3351.128,15.956),(-1163.532,3361.951,15.434),18.084),
 ('240 · 研究生桌面',(-1159.168,3356.69,15.99),(-1157.057,3359.06,15.176),19.184),
 ('241 · 上楼',(-1152.7,3354.282,1.729),(-1141.08,3354.262,5.218),20.386),
 ('242 · C座连廊',(-1099.573,3352.21,6.712),(-1089.32,3361.552,6.76),19.973),
 ('243 · B座西门',(-1186.92,3419.577,1.627),(-1192.92,3407.945,3.241),18.084),
 ('244 · 地理学院B204会议室',(-1185.793,3399.523,6.978),(-1164.663,3399.523,6.818),20.386),
 ('245 · B座城市模型室',(-1175.92,3394.719,20.73),(-1176.617,3402.265,20.106),17.072),
 ('246 · 地理学院 · A208绘图',(-1124.597,3442.115,6.894),(-1122.302,3434.594,6.117),16.442),
 ('247 · 绘图桌',(-1123.891,3436.85,7.647),(-1121.101,3437.002,5.841),18.440),
 ('248 · 地理学院 · A座钟楼旁',(-1107.021,3433.553,6.683),(-1096.592,3425.786,6.425),18.440),
 ('249 · 地理学院门前暮色',(-1071.692,3397.33,2.633),(-1110.961,3406.81,16.24),16.753),
])
shots.extend([
 ('250 · 明德园8号楼 · 北门',(-646.0938,3198.1826,2.516),(-638.803,3184.9207,5.212),17.400),
 ('251 · 明德园8号楼 · 架空层',(-638.0999,3185.7838,1.65),(-629.7814,3179.5267,1.489),16.753),
 ('252 · 明德园8号楼 · 活动室',(-627.2154,3180.0074,1.684),(-627.6185,3184.8446,1.288),14.206),
 ('253 · 明德园8号楼 · 顶层回廊',(-628.4646,3179.4744,22.612),(-640.5743,3177.8321,22.31),16.138),
 ('254 · 明德园1号楼 · 内庭',(-601.4436,3283.3522,1.697),(-588.1319,3288.3422,3.761),15.842),
 ('255 · 明德园1号楼 · 回廊栏杆',(-602.9512,3280.7217,12.118),(-588.6607,3282.3853,11.789),15.553),
 ('256 · 明德园1号楼 · 加建电梯',(-592.36,3291.0964,8.822),(-602.5059,3285.4894,10.143),17.072),
 ('257 · 至善园4号楼 · 水站',(-495.091,2894.946,1.658),(-495.0939,2890.4547,1.265),16.442),
 ('258 · 至善园4号楼 · 一楼庭院',(-489.4251,2904.0125,1.739),(-501.6097,2897.3181,3.473),16.753),
 ('259 · 至善园1号楼 · 夜间长廊',(-440.2733,2967.8051,8.503),(-419.1953,2968.9419,8.486),17.400),
 ('260 · 慎思园5号楼 · 楼梯口',(-616.36,2801.9923,1.626),(-613.9474,2806.2401,1.591),14.996),
 ('261 · 慎思园5号楼 · 梯间',(-614.3613,2806.2339,1.661),(-609.3819,2809.8333,3.986),16.138),
 ('262 · 慎思园5号楼 · 活动室',(-598.4865,2800.0184,1.65),(-591.0794,2801.6111,1.368),14.463),
 ('263 · 慎思园7号楼 · 侧门',(-557.9457,2785.5552,2.424),(-563.6793,2773.7946,4.713),18.440),
 ('264 · 慎思园7号楼 · 架空休息区',(-565.1387,2774.9688,1.665),(-579.7681,2760.4279,1.81),16.138),
])
shots.extend([
 ('265 · 格致园3号楼 · 俯视四庭',(-722.8278,2969.8048,96.295),(-836.962,2969.2653,8.45),20.812),
 ('266 · 格致园3号楼 · 楼前开口',(-803.7276,2982.9902,3.522),(-809.8477,3004.04,5.946),18.084),
 ('267 · 格致园3号楼 · 一单元',(-811.0134,3003.5832,1.692),(-809.6492,3013.7469,1.535),16.442),
 ('268 · 格致园3号楼 · 庭院树影',(-809.9749,2989.1377,4.407),(-823.0583,2974.8901,9.703),16.753),
 ('269 · 格致园3号楼 · 一单元天井',(-810.3571,3024.8315,1.869),(-819.3362,3010.9237,3.211),16.138),
 ('270 · 格致园3号楼 · 四庭连廊',(-836.9315,2981.7329,1.638),(-825.4727,2970.0614,1.42),16.138),
 ('271 · 格致园3号楼 · 共享书架',(-827.6991,2972.1554,5.206),(-832.1195,2972.5597,4.68),15.553),
 ('272 · 格致园3号楼 · 二层阅览区',(-823.8715,2967.1427,5.137),(-817.7217,2967.5122,4.842),15.553),
 ('273 · 格致园3号楼 · 三单元活动室',(-781.5608,2987.1998,1.714),(-784.6619,2990.7051,1.235),14.996),
 ('274 · 格致园3号楼 · 四单元天井',(-829.9328,2938.8043,2.182),(-840.4996,2923.1314,4.883),17.072),
 ('275 · 格致园3号楼 · 单元门',(-853.0192,2981.1358,12.175),(-857.0781,2976.726,12.212),17.072),
 ('276 · 格致园3号楼 · 二单元回廊',(-857.2841,2969.9201,8.673),(-870.9767,2959.0222,8.323),17.072),
 ('277 · 格致园3号楼 · 七层窗廊',(-832.8279,2978.5309,22.696),(-823.2137,2972.815,22.531),18.440),
 ('278 · 格致园3号楼 · 单车架',(-802.1167,3019.9237,1.458),(-798.2446,3020.5881,0.914),19.184),
])
shots.extend([
 ('279 · 格致园1号楼 · 教师公寓',(-896.3419,2927.7559,77.236),(-898.7242,3025.4014,12.386),21.252),
 ('280 · 格致园1号楼 · 南门',(-910.5973,2992.2283,2.591),(-903.6674,3002.0015,4.031),18.084),
 ('281 · 格致园1号楼 · 三梯门厅',(-898.4035,3007.5003,1.621),(-902.1163,3012.5893,1.338),18.084),
 ('282 · 格致园1号楼 · 首层楼梯',(-908.5059,3012.0389,1.607),(-904.5144,3007.8902,3.815),15.842),
 ('283 · 格致园1号楼 · 三梯窗廊',(-911.412,3012.8969,7.888),(-916.7518,3006.3393,7.547),17.072),
 ('284 · 格致园1号楼 · 十楼梯厅',(-905.5556,3013.9807,29.641),(-901.9045,3012.9474,29.32),15.271),
 ('285 · 格致园1号楼 · 十一楼连廊',(-921.4587,3002.9693,32.774),(-905.9297,3017.5231,32.531),18.084),
 ('286 · 格致园1号楼 · 窗外',(-913.5096,3009.1745,26.68),(-911.8407,3000.8466,24.116),19.184),
 ('287 · 格致园2号楼 · 东门',(-818.9112,3084.8864,3.319),(-828.3585,3072.1373,4.387),16.753),
 ('288 · 格致园2号楼 · 信箱',(-863.9276,3057.2966,1.661),(-868.2939,3058.1091,1.339),15.842),
 ('289 · 格致园2号楼 · 外廊',(-856.3577,3063.4802,1.606),(-840.0801,3078.5598,1.722),16.442),
 ('290 · 格致园2号楼 · 门厅对望',(-863.3218,3057.4983,10.91),(-852.5961,3067.6395,10.769),16.442),
 ('291 · 格致园2号楼 · 消防梯',(-832.053,3069.9611,4.746),(-836.3325,3074.4633,6.848),17.400),
 ('292 · 格致园2号楼 · 夜间回廊',(-872.767,3048.5322,17.277),(-867.8341,3054.5834,17.041),16.138),
])
shots.extend([
 ('293 · 体育馆南阶梯',(-503.38,3436.69,3.12),(-490.88,3467.58,8.01),21.252),
 ('294 · 体育馆南平台',(-485.99,3463.61,6.684),(-481.276,3469.603,7.05),18.440),
 ('295 · 主场南门向北',(-481.64,3472.732,6.704),(-493.88,3508.151,8.94),18.084),
 ('296 · 主场校训墙',(-501.583,3497.52,6.729),(-489.45,3473.881,11.088),23.168),
 ('297 · 主场北侧灯架',(-482.898,3511.215,7.258),(-489.663,3518.987,9.619),21.707),
 ('298 · 体育馆西看台',(-499.997,3496.644,6.816),(-511.24,3507.541,9.976),18.084),
 ('299 · 东看台下层',(-476.404,3501.164,6.774),(-468.6,3501.166,10.104),17.400),
 ('300 · 西看台中廊',(-511.327,3484.439,9.614),(-509.878,3527.17,9.117),18.440),
 ('301 · 西看台上层',(-523.457,3482.233,15.319),(-488.416,3510.216,6.963),19.572),
 ('302 · 固定观众席',(-465.141,3523.593,10.904),(-464.797,3517.993,10.588),22.664),
 ('303 · 东看台远眺',(-459.138,3531.131,14.229),(-504.893,3493.72,7.845),19.184),
 ('304 · 顶棚桁架',(-490.948,3498.833,7.221),(-495.407,3486.09,19.816),14.726),
 ('305 · 体育馆南门夜景',(-480.364,3444.734,5.486),(-487.567,3467.73,7.683),18.806),
 ('306 · 体育馆场灯',(-511.267,3517.56,9.587),(-489.261,3498.063,8.175),19.184),
])
shots.extend([
 ('307 · 训练馆全景',(-713.4,3579.6,48),(-659.4,3516.6,3),21.252),
 ('308 · 训练馆北入口',(-656.267,3563.269,3.495),(-670.57,3547.87,3.677),19.184),
 ('309 · 器械训练区',(-682.601,3531.156,1.755),(-676.276,3538.323,1.002),20.386),
 ('310 · 哑铃架',(-676.753,3542.26,1.48),(-678.136,3541.451,0.83),18.084),
 ('311 · 乒乓球室',(-651.738,3531.125,1.709),(-646.679,3538.236,0.995),18.084),
 ('312 · 球台与隔网',(-655.728,3529.37,1.284),(-655.13,3525.275,0.864),22.177),
 ('313 · 有氧训练区',(-652.207,3504.177,1.69),(-646.774,3497.806,1.067),19.572),
 ('314 · 室内单车',(-663.383,3504.451,1.562),(-659.919,3508.317,1.145),18.084),
 ('315 · 健美操室',(-682.788,3504.663,1.765),(-687.439,3497.881,0.94),18.084),
 ('316 · 训练馆楼梯',(-707.139,3536.541,1.67),(-707.171,3524.991,5.947),18.806),
 ('317 · 双池全景',(-668.49,3477.633,18.55),(-667.588,3513.444,6.021),21.707),
 ('318 · 东池出发台',(-662.127,3545.251,8.618),(-655.619,3539.959,7.726),21.252),
 ('319 · 两池之间',(-666.626,3527.821,8.643),(-666.917,3513.594,7.697),15.842),
 ('320 · 西池观景台',(-707.028,3517.664,8.674),(-682.936,3524.847,7.517),20.386),
 ('321 · 游泳池傍晚',(-638.128,3504.865,8.657),(-668.739,3524.17,7.937),18.440),
 ('322 · 游泳场夜灯',(-697.36,3544.088,8.613),(-671.17,3509.34,7.297),18.806),
])
shots.extend([
 ('323 · 体育馆门挑檐',(-538.541,3394.632,1.681),(-541.766,3407.002,2.481),25.380),
 ('324 · 教学区南侧门',(-539.359,3416.316,1.686),(-544.364,3406.34,2.117),18.084),
 ('325 · 体育馆门夜行',(-541.467,3397.117,1.693),(-541.904,3406.966,2.184),19.973),
])
shots.extend([
 ('326 · 牌坊北面额题',(-490.72,4156.124,7.651),(-490.69,4149.358,7.692),40.746),
 ('327 · 牌坊内侧八字',(-490.73,4139.234,7.321),(-490.69,4145.902,7.69),39.408),
 ('328 · 校内回望北门',(-485.831,4126.161,1.824),(-490.69,4147.63,5.323),28.687),
 ('329 · 门枕石',(-495.81,4153.03,1.72),(-493.71,4150.73,1.4),20.812),
 ('330 · 莲瓣与云头',(-497.11,4153.37,11.44),(-493.641,4149.358,10.375),30.223),
 ('331 · 北门灯影',(-497.809,4164.79,2.125),(-490.812,4147.631,5.792),24.796),
])
shots.extend([
 ('332 · 北学院楼两院',(-732.88,3717.69,119),(-807.01,3828.78,0),19.184),
 ('333 · 樱园1号内庭入口',(-725.265,3869.516,1.646),(-715.9,3874.88,3.114),19.184),
 ('334 · 庭院楼梯口',(-709.683,3869.643,1.763),(-717.105,3866.138,4.359),17.400),
 ('335 · 信息管理学院 B202',(-788.339,3858.294,5.817),(-799.832,3857.31,5.561),20.812),
 ('336 · 信息管理学院 B204',(-804.079,3856.807,5.939),(-817.035,3857.219,5.597),24.796),
 ('337 · 信管 A103 研讨室',(-743.897,3881.354,1.769),(-750.077,3883.168,1.301),18.084),
 ('338 · 信管 A104 讲学厅',(-731.256,3883.292,1.646),(-742.37,3883.495,1.403),19.973),
 ('339 · 信管 A105 教室',(-729.438,3884.18,1.667),(-719.052,3883.213,1.013),18.806),
 ('340 · 专业书库',(-794.959,3855.087,1.74),(-795,3858.579,1.414),16.753),
 ('341 · 北学院楼二层连廊',(-786.981,3810.679,5.95),(-760.673,3831.382,5.821),19.572),
 ('342 · 连廊窗边',(-774.386,3822.269,10.164),(-765.89,3808.657,6.48),17.072),
 ('343 · 连廊外景',(-745.49,3797.41,10.64),(-773.61,3821.25,8.93),22.664),
 ('344 · 政务学院 D114',(-882.316,3784.845,1.821),(-900.038,3784.78,1.715),18.440),
 ('345 · D114 弧形席位',(-899.71,3785.367,1.638),(-889.104,3784.656,1.238),15.271),
 ('346 · D114 讲台',(-896.691,3781.333,1.535),(-901.016,3786.07,1.697),16.753),
 ('347 · 政务学院西廊',(-848.269,3787.563,5.927),(-885.58,3787.54,5.882),19.184),
 ('348 · 信管四层阅览厅',(-735.783,3832.66,14.367),(-747.034,3833.073,13.998),17.400),
 ('349 · 公共管理展廊',(-823.628,3764.997,10.029),(-828.446,3770.943,9.84),18.084),
])
shots.extend([
 ('350 · 北学院楼临水外墙',(-757.885,3920.088,5.193),(-744.894,3886.23,6.926),22.177),
 ('351 · 北学院楼沿河鸟瞰',(-850.13,3942.396,78.615),(-796.83,3838.863,4.235),21.707),
 ('352 · 樱园1号西端弧窗',(-928.073,3792.136,12.358),(-891.016,3783.989,6.834),22.664),
 ('353 · 信管 A104 窗边',(-738.408,3884.646,1.756),(-736.139,3893.773,2.158),18.806),
 ('354 · 二层连廊下',(-784.67,3835.586,1.66),(-772.229,3820.868,5.862),18.084),
 ('355 · 政务 D114 夜间',(-883.844,3782.497,1.832),(-899.146,3785.258,1.578),22.664),
])
shots.extend([
 ('356 · D座四楼弧窗',(-899.245,3785.655,14.392),(-905.57,3784.087,14.344),17.737),
 ('357 · 临水楼翼入夜',(-915,3818.642,9.986),(-885.981,3784.821,8.164),21.707),
])
shots.extend([
 ('358 · 环境学院北侧',(-1020.985,3744.575,17.2),(-1004.872,3705.435,12.13),16.753),
 ('359 · 樱园二号俯瞰',(-932.535,3743.575,73.2),(-1002.545,3707.591,7.224),19.572),
 ('360 · 环境学院 A104',(-994.336,3714.266,1.771),(-994.461,3724.725,1.348),16.138),
 ('361 · 环境学院 A104 帘幕',(-994.004,3724.951,1.579),(-994.165,3713.955,1.174),17.400),
 ('362 · 环境学院 A206',(-985.565,3714.198,6.451),(-992.985,3721.552,6.134),14.463),
 ('363 · 环境学院 A206 中间席',(-991.479,3714.422,6.561),(-991.559,3723.662,6.273),15.271),
 ('364 · 环境学院 B104',(-978.224,3681.508,1.654),(-969.294,3677.494,1.562),16.753),
 ('365 · 珠江展廊',(-1007.503,3687.151,6.429),(-1023.545,3689.276,6.248),17.400),
 ('366 · 珠江模型',(-1022.62,3687.813,6.519),(-1024.536,3690.214,5.706),18.806),
 ('367 · 湿地展台',(-1011.697,3687.565,15.949),(-1014.355,3689.908,14.962),18.440),
 ('368 · 六层滨水展廊',(-1010.035,3692.567,24.924),(-1029.555,3693.236,24.714),16.753),
 ('369 · 环境学院东窗',(-981.936,3717.056,11.053),(-977.848,3719.483,10.624),15.553),
 ('370 · 环境主题图板',(-1030.346,3688.77,11.025),(-1026.789,3683.097,11.48),18.806),
 ('371 · 环境院资料室',(-978.559,3681.356,6.508),(-970.764,3678.185,6.04),17.400),
 ('372 · 环境楼楼梯',(-1001.614,3728.389,1.673),(-985.175,3728.653,4.252),20.386),
 ('373 · 环境学院通往北楼',(-1002.774,3680.117,6.374),(-1002.774,3670.462,6.397),17.400),
 ('374 · 会议室门前',(-995.086,3710.016,6.364),(-996.81,3714.199,6.79),16.442),
 ('375 · 环境学院窗外暮色',(-1025.275,3693.224,24.906),(-1036.244,3710.538,22.755),16.753),
])
shots.extend([
 ('376 · 北实验楼三座与长桥',(-1141,3587,89.273),(-1017.019,3598.679,7.792),17.072),
 ('377 · 电子电路 C101',(-1086.245,3559.255,1.659),(-1097.54,3559.432,1.279),15.271),
 ('378 · 电脑与显示器',(-1090.603,3559.912,1.492),(-1092.213,3562.24,1.137),19.184),
 ('379 · 电子电路 C102',(-1046.817,3562.083,1.842),(-1054.017,3556.313,1.119),15.271),
 ('380 · 绿台与支架',(-1052.28,3558.178,1.604),(-1049.289,3556.058,1.13),18.084),
 ('381 · 电子电路 C104',(-1091.447,3518.66,1.944),(-1077.986,3520.027,1.264),16.753),
 ('382 · 示范教室观众席',(-1074.085,3516.779,6.381),(-1083.907,3523.682,5.937),16.753),
 ('383 · 四层信号图',(-1083.015,3525.398,15.696),(-1076.116,3520.195,15.124),16.753),
 ('384 · 科学阅览室',(-1068.885,3520.926,20.734),(-1084.034,3519.421,19.843),15.553),
 ('385 · AB 五层空廊',(-1002.26,3623.92,20.312),(-1002.231,3610.778,20.264),17.072),
 ('386 · BC 三层空廊',(-1052.242,3572.843,10.934),(-1052.116,3583.127,10.561),18.084),
 ('387 · B 座二层梯厅',(-1020.973,3598.683,6.246),(-1010.889,3598.608,9.061),18.084),
 ('388 · A 座基础科学',(-994.54,3640.328,1.861),(-989.652,3642.02,1.585),17.400),
 ('389 · A 座波浪展台',(-968.409,3588.953,1.606),(-973.059,3587.722,1.602),16.138),
 ('390 · B 座光谱展台',(-1063.667,3606.508,1.627),(-1072.618,3606.071,1.512),18.440),
 ('391 · B 座磁学展台',(-1018.283,3551.375,1.833),(-1024.154,3546.603,1.327),17.737),
 ('392 · B 座门廊',(-997.055,3569.721,1.759),(-993.453,3569.058,2.104),16.138),
 ('393 · C 座西窗',(-1093.357,3560.562,15.629),(-1098.48,3564.183,15.447),16.753),
 ('394 · AB 连接桥北侧',(-981.224,3621.922,11.639),(-1009.328,3616.211,10),20.386),
 ('395 · BC 连接桥暮色',(-1078.013,3577.654,8.094),(-1050.617,3576.908,12.73),18.084),
 ('396 · 樱园三号夜色',(-963.363,3524.37,45.678),(-1009.991,3602.371,13.504),16.753),
])
shots.extend([
 ('397 · 南楼材料展厅',(-865.806,3496.707,1.697),(-861.255,3489.278,1.278),17.072),
 ('398 · 晶体标本',(-861.39,3495.724,1.696),(-862.849,3492.739,1.491),20.812),
 ('399 · 材料分析室门前',(-851.366,3509.374,1.712),(-847.794,3506.281,1.985),16.138),
 ('400 · E101 会议室',(-918.779,3455.026,1.679),(-914.69,3446.007,1.416),17.737),
 ('401 · E101 高背椅',(-911.213,3444.589,1.598),(-915.891,3449.614,1.024),16.442),
 ('402 · 矿物标本室',(-858.189,3496.259,6.303),(-861.987,3488.482,5.868),17.072),
 ('403 · 校园植物展厅',(-911.303,3454.939,6.321),(-915.071,3446.083,6.013),17.072),
 ('404 · 植物展柜',(-916.134,3449.317,6.45),(-914.283,3447.479,6.021),17.400),
 ('405 · 筱园四号水岸廊',(-951.984,3421.169,10.866),(-941.55,3417.392,10.852),15.553),
 ('406 · 南楼资料架',(-861.779,3496.867,10.818),(-861.583,3486.087,10.544),17.737),
 ('407 · 植物阅读室',(-918.627,3439.721,10.875),(-914.623,3447.63,10.511),16.753),
 ('408 · 南楼三层空廊',(-869.626,3482.459,10.898),(-870.849,3494.469,10.743),16.138),
 ('409 · 南楼西厅',(-879.362,3507.06,15.462),(-885.886,3508.28,15.684),18.806),
 ('410 · 科学研习室',(-857.741,3496.783,15.531),(-861.658,3488.215,14.998),17.072),
 ('411 · 滨水研讨室',(-919.285,3440.194,15.552),(-914.821,3446.507,15.089),15.553),
 ('412 · 南楼四楼回廊',(-894.643,3462.55,15.434),(-909.781,3462.533,15.338),17.400),
 ('413 · 药学院门廊',(-906.971,3465.574,20.037),(-902.447,3468.611,20.397),14.996),
 ('414 · 南实验楼东窗',(-841.322,3513.892,20.082),(-832.909,3510.499,19.976),16.753),
 ('415 · 南楼五层暮色',(-922.632,3454.979,20.13),(-928.965,3442.876,19.713),16.442),
 ('416 · 南楼植物夜读',(-911.016,3455.205,20.093),(-915.233,3446.882,20.013),16.442),
])
shots.extend([
 ('417 · 谷河西向钟楼',(-843,3616,2.163),(-1057.08,3441,4.09),22.664),
 ('418 · 谷河向东',(-843,3619,2.113),(-702.84,3721,4.55),24.233),
 ('419 · 谷河阶岸',(-842.63,3668.57,18.82),(-799,3627.48,2.7),22.177),
 ('420 · 活水来湖北望',(-645.311,3872.74,2.117),(-641.47,3955,6.247),19.973),
 ('421 · 行政楼水岸',(-653.115,3876.543,2.826),(-591.418,3891.52,7.764),20.386),
 ('422 · 谷河仲冬',(-718.319,3719.77,2.213),(-786.132,3671.249,4.263),20.386),
 ('423 · 谷河体育岸',(-944.006,3527.46,2.691),(-881.574,3580.33,3.042),22.664),
 ('424 · 北学院楼水岸',(-802.79,3950.26,2.214),(-742.05,3908,4.193),18.806),
 ('425 · 活水来湖暮色',(-642.079,3866.17,2.231),(-714.16,3914.99,6.634),20.386),
 ('426 · 谷河夜景',(-843,3616,2.163),(-1057.08,3441,4.09),25.380),
 ('427 · 活水来湖夜色',(-654.96,3877.114,2.465),(-592.3,3906.269,5.23),19.973),
])
shots.extend([
 ('428 · 谷河 · 码头总览',(-840.579,3628.571,12.524),(-810.107,3622.943,1.4),25.988),
 ('429 · 谷河 · 南岸石板路',(-809.365,3609.026,1.69),(-816.301,3615.557,-0.122),19.184),
 ('430 · 谷河 · 俯视台阶',(-792.314,3628.427,1.686),(-796.814,3634.294,-1.228),17.737),
 ('431 · 谷河 · 走向钟楼',(-808.805,3626.191,0.509),(-835.92,3612.059,0.779),25.380),
 ('432 · 谷河 · 夜间岸灯',(-824.499,3613.687,0.474),(-813.645,3621.314,-0.373),23.691),
 ('433 · 谷河 · 绿舟',(-827.121,3619.477,0.317),(-821.255,3618.653,-0.876),28.687),
 ('434 · 谷河 · 鼓声',(-824.513,3614.041,-0.159),(-823.446,3616.944,-0.945),27.968),
 ('435 · 谷河 · 橙舟',(-804.775,3629.082,0.433),(-799.777,3635.624,-1.086),23.691),
 ('436 · 谷河 · 夕照停泊',(-794.904,3634.405,0.478),(-814.53,3626.977,-0.15),22.177),
])
shots.extend([
 ('437 · 水杉径 · 早秋',(-827.157,3671.133,1.673),(-816,3674.46,2.23),19.973),
 ('438 · 水杉径 · 河畔',(-739.047,3730.795,1.67),(-728,3737.264,3.13),16.753),
 ('439 · 谷河观景弯',(-665.543,3787.474,1.792),(-651.19,3775.721,3.008),19.184),
 ('440 · 北学院楼 · 石板路',(-717.457,3896.458,1.694),(-731.849,3900.53,3.04),20.812),
 ('441 · 北学院楼 · 夕照',(-776.085,3906.734,1.68),(-753.029,3896.824,3.84),20.386),
 ('442 · 谷河水杉 · 湖畔',(-643.328,3906.278,3.912),(-688.03,3862.19,6.92),27.968),
 ('443 · 杉林与谷河',(-684.83,3590.137,78.16),(-743.43,3754.257,0.82),26.621),
 ('444 · 北岸 · 水杉倒影',(-702.246,3719.004,0.539),(-715.974,3742.521,5.271),17.737),
 ('445 · 北岸 · 俯看林冠',(-674.349,3823.75,16.57),(-717.24,3902.76,5.86),23.691),
])
shots.extend([
 ('446 · 至善园 · 琴房',(-568.1256,2858.6389,10.423),(-570.6071,2859.5354,9.498),23.168),
 ('447 · 至善园 · 录音棚',(-567.9807,2885.6738,10.431),(-572.0681,2888.2422,9.654),19.973),
 ('448 · 至善园 · 军鼓与吊镲',(-558.2555,2901.6464,10.593),(-555.2256,2904.0139,9.48),20.386),
 ('449 · 至善园 · 舞蹈室',(-550.5397,2874.6044,10.326),(-554.9196,2866.2884,10.063),17.737),
 ('450 · 至善园 · 乐团排练',(-561.3546,2885.8131,10.641),(-555.4956,2893.1907,9.71),18.806),
 ('451 · 至善园 · 画室',(-566.0478,2931.8136,10.69),(-558.5888,2933.6414,9.879),18.084),
 ('452 · 至善园 · 学生活动中心',(-561.1893,2858.8118,10.339),(-565.4672,2866.9472,10.562),19.184),
 ('453 · 至善园 · 社团模型',(-560.8018,2890.9403,15.123),(-558.2537,2888.1298,14.038),21.707),
 ('454 · 至善园 · 第三段楼梯',(-552.3212,2881.1678,10.49),(-558.6591,2877.5452,12.015),18.440),
 ('455 · 至善园 · 小剧场',(-558.9658,2859.8046,15.103),(-554.2389,2867.8412,14.18),19.973),
])
shots.extend([
 ('456 · 明德园 · 蒸点',(-578.8804,3012.3829,10.365),(-581.3193,3010.7638,9.837),24.796),
 ('457 · 明德园 · 工坊',(-566.3228,3014.6733,10.436),(-568.1672,3010.1181,9.69),18.806),
 ('458 · 明德园 · 档口与座椅',(-615.1438,3010.7295,10.669),(-604.6054,3003.478,9.675),22.664),
 ('459 · 明德园 · 阅览室',(-578.641,3013.2427,14.735),(-581.3612,3008.3608,14.082),20.812),
 ('460 · 明德园 · 期刊',(-569.7573,3026.4835,14.69),(-564.62,3024.2331,14.494),18.806),
 ('461 · 明德园 · 上层窗廊',(-537.8128,2975.2126,13.4),(-575.4138,3004.1426,9.93),24.796),
])
shots.extend([
 ('462 · 筱园 3 · 四楼旋返梯',(-768.6265,3564.6826,10.91),(-773.5294,3557.5492,12.491),18.440),
 ('463 · 筱园 3 · 校园媒体实践廊',(-783.9933,3554.0003,15.49),(-791.3388,3565.4768,15.364),20.812),
 ('464 · 筱园 3 · 谷河编辑室',(-781.6107,3563.7362,15.518),(-778.2891,3569.6159,15.16),18.806),
 ('465 · 筱园 3 · 播客间',(-791.7875,3571.1649,15.531),(-787.8817,3570.4517,15.057),22.177),
 ('466 · 筱园 3 · 影像工坊',(-796.4163,3574.5295,15.612),(-792.477,3579.886,15.057),17.737),
 ('467 · 筱园 3 · 双机位演播厅',(-795.1754,3563.2198,15.671),(-808.5363,3563.9336,15.474),20.386),
 ('468 · 筱园 3 · 机位特写',(-801.4422,3560.6284,15.767),(-800.993,3564.0424,15.366),22.177),
 ('469 · 筱园 3 · 主播席',(-803.2203,3562.4312,15.451),(-809.8077,3561.0522,15.324),23.691),
 ('470 · 筱园 3 · 监看与导播',(-811.8194,3571.41,15.871),(-817.4008,3572.4464,15.059),20.812),
 ('471 · 筱园 3 · 剪辑',(-800.7373,3580.4972,15.486),(-799.6909,3586.1544,15.062),20.386),
])
shots.extend([
 ('472 · 化材楼 · 北梯入口',(-236.8329,3805.2622,15.337),(-238.9172,3811.8078,15.32),21.707),
 ('473 · 化材楼 · 北梯上行',(-234.2484,3816.1269,15.615),(-245.2518,3817.7893,16.703),22.664),
 ('474 · 化材楼 · 九层梯厅',(-257.4726,3819.7906,37.678),(-248.2693,3823.7128,37.772),18.806),
 ('475 · 化材楼 · 北院东廊',(-225.0747,3820.8469,24.331),(-222.2908,3836.1888,23.822),19.572),
 ('476 · 化材楼 · 晶体展厅',(-218.1223,3824.188,19.861),(-212.5302,3829.0747,19.272),19.973),
 ('477 · 化材楼 · B625',(-203.2406,3872.2316,24.145),(-196.5397,3878.5302,23.91),19.184),
 ('478 · 化材楼 · 北院十楼西连廊',(-261.1796,3858.4272,42.107),(-254.4823,3866.8261,41.346),19.184),
 ('479 · 化材楼 · 窗下庭院',(-255.6783,3842.4496,29.12),(-232.2885,3851.3673,23.68),19.184),
 ('480 · 化材楼 · 玻璃与陶瓷',(-240.3504,3756.7174,19.533),(-237.4277,3751.3911,19.134),24.796),
 ('481 · 化材楼 · 材料资料室',(-300.729,3704.006,28.573),(-296.8594,3694.6925,28.116),18.806),
 ('482 · 化材楼 · 南翼编织与纤维',(-239.1636,3757.7346,28.478),(-235.8142,3762.0659,28.123),23.691),
 ('483 · 化材楼 · 十层讨论室',(-271.6355,3694.0294,42.08),(-262.9091,3685.3079,41.132),21.707),
 ('484 · 化材楼 · 桁架作品',(-280.6965,3695.221,42.108),(-278.2946,3693.6637,41.601),21.707),
 ('485 · 化材楼 · 天桥外侧',(-259.6385,3757.301,27.959),(-248.9236,3734.3103,21.883),20.812),
 ('486 · 化材楼 · 夜间长廊',(-263.3953,3703.8931,42.177),(-256.4757,3715.4514,41.71),19.572),
 ('487 · 化材楼 · 南北天井',(-355.1967,3762.7449,148.773),(-251.72,3798.66,11.322),22.177),
])
shots.extend([
 ('488 · 化材楼 · B625 蓝色座席',(-200.0452,3861.4614,24.375),(-200.4618,3873.1569,23.413),20.812),
 ('489 · 化材楼 · B625 屏幕与讲台',(-194.631,3874.1014,24.096),(-198.3456,3879.6731,24.141),21.707),
])
shots.extend([
 ('490 · 兰园 5 · 二层换向',(-274.326,4101.629,7.423),(-274.287,4089.368,9.72),22.177),
 ('491 · 兰园 5 · 自然展廊',(-265.833,4108.682,11.43),(-258.017,4113.286,11.591),19.973),
 ('492 · 兰园 5 · 地形',(-276.512,4122.816,11.948),(-280.107,4125.739,11.205),22.664),
 ('493 · 兰园 5 · 海洋可视化',(-257.76,4123.318,11.725),(-262.948,4126.796,11.158),22.664),
 ('494 · 兰园 5 · 风场',(-239.21,4120.929,11.478),(-244.813,4125.41,11.096),22.177),
 ('495 · 兰园 5 · 观测卫星',(-220.787,4089.698,11.887),(-218.97,4087.41,11.53),23.691),
 ('496 · 兰园 5 · 城市',(-276.655,4122.306,15.383),(-280.539,4125.296,14.263),24.796),
 ('497 · 兰园 5 · 工程与桁架',(-258.283,4126.933,14.8),(-262.22,4132.384,14.23),21.707),
 ('498 · 兰园 5 · 天文影像',(-277.229,4121.213,18.137),(-272.018,4125.738,18.071),22.177),
 ('499 · 兰园 5 · 天体模型',(-240.792,4117.08,18.122),(-241.713,4131.075,17.852),19.572),
 ('500 · 兰园 5 · 星空讲堂',(-223.634,4116.73,18.022),(-223.852,4129.754,17.685),19.572),
 ('501 · 电子信息 · 分光',(-386.164,4128.495,11.759),(-381.982,4130.772,11.052),25.380),
 ('502 · 电子信息 · 透镜',(-370.438,4128.587,11.523),(-374.711,4130.878,11.241),25.380),
 ('503 · 电子信息 · 像素阵列',(-371.128,4127.443,15.139),(-374.547,4130.738,14.429),26.621),
 ('504 · 电子信息 · 氛围与墙面图解',(-384.984,4131.244,14.978),(-385.347,4139.751,14.322),23.168),
 ('505 · 电子信息 · 沙龙',(-322.462,4113.65,14.879),(-331.423,4107.559,14.325),19.973),
])
shots.extend([
 ('506 · 科研广场 · 导向牌',(-159.3822,4129.1718,1.831),(-153.7914,4134.3845,1.373),19.973),
 ('507 · 科研广场 · 花池坐凳',(-122.9454,4153.6272,6.353),(-129.4917,4155.191,5.911),24.233),
 ('508 · 科研广场 · 日晷',(-132.5778,4142.2441,7.02),(-132.7593,4138.2393,5.947),25.988),
 ('509 · 科研广场 · 台阶灯',(-166.281,4145.3753,1.789),(-153.499,4147.8414,4.939),18.440),
 ('510 · 科研广场 · 双园',(-178.6315,4127.541,16.081),(-127.0146,4146.4042,8.212),24.796),
])
shots.extend([
 ('511 · 东田径场 · 西门',(-390.169,3543.988,2.226),(-377.18,3540.506,3.021),20.812),
 ('512 · 东田径场 · 南门',(-372.332,3472.699,2.318),(-369.719,3485.62,2.431),19.572),
 ('513 · 东田径场 · 风雨跑道',(-368.453,3595.374,1.712),(-372.02,3583.897,1.204),18.440),
 ('514 · 东田径场 · 起跑线',(-372.474,3595.79,2.945),(-370.1,3589.33,0.495),20.386),
 ('515 · 东田径场 · 西廊',(-373.878,3583.7,1.72),(-378.244,3575.428,2.154),19.184),
 ('516 · 东田径场 · 体育部',(-380.874,3558.88,1.743),(-379.682,3564.912,1.389),19.184),
 ('517 · 东田径场 · 教材中心',(-380.627,3572.649,1.664),(-379.116,3580.257,1.227),19.184),
 ('518 · 东田径场 · 体测',(-381.011,3585.086,1.841),(-379.728,3593.819,1.366),20.812),
 ('519 · 东田径场 · 奖杯',(-375.074,3545.674,1.518),(-377.919,3549.043,1.576),22.177),
 ('520 · 东田径场 · 跆拳道',(-378.902,3510.973,1.705),(-380.05,3501.598,1.198),19.572),
 ('521 · 东田径场 · 器材',(-380.639,3521.051,1.771),(-378.976,3515.289,1.127),21.252),
 ('522 · 东田径场 · 休息间',(-380.64,3495.129,1.612),(-379.661,3489.037,1.307),20.386),
 ('523 · 东田径场 · 夜跑',(-367.753,3506.402,1.512),(-371.409,3519.059,2.02),20.386),
 ('524 · 东田径场 · 看台',(-336.227,3507.04,4.812),(-365.628,3527.76,5.247),23.168),
 ('525 · 东田径场 · 看台挑篷',(-370.91,3560.988,8.736),(-345.801,3529.707,5.352),16.442),
])
shots.extend([
 ('526 · 公共教学楼 · 四门',(-456.93,3971.91,18.67),(-404.31,3898.79,7.387),23.168),
 ('527 · 公共教学楼 · AB 入口',(-433.162,3933.911,2.163),(-420.009,3932.41,3.672),20.386),
 ('528 · 公共教学楼 · 西门廊',(-419.376,3931.182,1.68),(-411.807,3933.91,1.633),19.184),
 ('529 · 公共教学楼 · A206 门前',(-404.041,3935.749,5.93),(-407.51,3932.72,6.291),18.084),
 ('530 · 公共教学楼 · A206',(-408.177,3933.79,5.982),(-418.834,3932.013,5.387),17.737),
 ('531 · 公共教学楼 · 西回廊',(-405.953,3898.846,14.007),(-405.049,3886.189,13.609),20.386),
 ('532 · 公共教学楼 · 东连廊',(-325.388,3946.831,5.992),(-324.859,3929.682,5.736),19.572),
 ('533 · 公共教学楼 · B101',(-320.44,3921.516,2.552),(-303.937,3921.441,1.482),20.812),
 ('534 · 公共教学楼 · C201',(-300.669,3881.234,5.994),(-319.627,3877.089,5.949),21.252),
 ('535 · 公共教学楼 · 东廊转角',(-325.261,3874.86,9.976),(-331.237,3871.175,9.578),16.753),
 ('536 · 公共教学楼 · 主楼中梯',(-367.616,3911.644,1.681),(-366.42,3916.679,2.141),20.386),
 ('537 · 公共教学楼 · 折返平台',(-365.181,3919.534,7.885),(-365.656,3914.333,9.236),17.072),
 ('538 · 公共教学楼 · A101',(-335.301,3957.458,1.696),(-345.128,3956.389,1.486),21.252),
 ('539 · 公共教学楼 · E505',(-388.171,3784.191,17.928),(-395.972,3785.27,17.85),22.177),
 ('540 · 公共教学楼 · B204 合班课',(-371.753,3916.311,5.771),(-393.688,3917.328,5.488),21.707),
 ('541 · 公共教学楼 · 东楼梯',(-332.806,3951.79,10.211),(-331.688,3957.649,10.647),18.806),
 ('542 · 公共教学楼 · 东翼',(-269.987,3943.136,28.112),(-339.835,3870.199,9.162),23.691),
 ('543 · 公共教学楼 · 南端弧墙',(-310.07,3792.36,4.49),(-331.19,3790.73,5.135),22.177),
 ('544 · 公共教学楼 · 晚课',(-357.489,3831.323,9.86),(-367.871,3831.061,9.691),19.973),
 ('545 · 公共教学楼 · 东廊夜景',(-325.852,3941.633,9.743),(-325.06,3925.237,9.94),20.386),
])
cams=[camera(*s) for s in shots]
# Large area sources model daylight from the two roof lanterns and glazed entrance.
for label,loc,energy,size in [('天窗',(-489.72,3696.55,21),4450,8.65),('入口',(-489.72,3707.5,12.1),1670,6.4)]:
    ld=bpy.data.lights.new('图书馆 · '+label,'AREA')
    ld.energy=energy;ld.shape='DISK';ld.size=size;ld.color=(1,.879,.73)
    ob=bpy.data.objects.new(ld.name,ld);groups['library'].objects.link(ob);ob.location=loc
# Area lighting is attached to the building groups, so moving a block
# also moves its fill lights. No custom runtime is needed in Blender.
def area_light(group,name,xyh,watts,size,match='',color=(1,.92,.81)):
    ld=bpy.data.lights.new(name,'AREA')
    ld.energy=watts;ld.shape='DISK';ld.size=size;ld.color=color
    obj=bpy.data.objects.new(ld.name,ld);groups[group].objects.link(obj)
    if match:
        par=next((v for k,v in parents.items() if k.startswith(match)),None)
        if par:obj.parent=par
    obj.location=Vector(xyh)-(obj.parent.location if obj.parent else Vector((0,0,0)))
for desc in data['roomLights']:area_light(*desc)
section=survey['crossing']
for t in range(-19,46,8):
    x=section['x']-section['dz']*t;z=section['z']+section['dx']*t
    area_light('crossing','中环路 · 隧道灯',(x,-z,-.946),362,4.56,color=(.84,.938,1))
for x,z in [(-573.18,3012.03),(-576,3021.82),(-580.5,3021.82)]:
    area_light('living','第一食堂 · 顶灯',(x,z,3.511),156,4.1,'北餐厅楼')
for y in (3496,3519):
    area_light('arena','体育馆 · 场灯',(-489.9,y,16.83),4355,12,'体育馆')
for y in (3504.02,3531.15):
    for x in (-683,-667.4,-652):
        area_light('arena','训练室 · 条灯',(x,y,4.062),365,7,'综合训练馆',(.9,.96,1))
area_light('research','化材楼 · 天窗',xiao(1.602,16.983,0),4200,12,'化学材料综合楼')
area_light('research','化材楼 · 东门',xiao(25.211,3.7,0),391,5,'化学材料综合楼')
for sign in (-1,1):
    area_light('research','化材楼 · 内院天光',xiao(-1,24,sign*46),4260,18.9,'化学材料综合楼',(.86,.94,1.))
for k,suffix in enumerate(('B','D')):
    first='樱园1号'+suffix+'座'
    second='樱园1号'+('C' if k else 'A')+'座'
    area_light('lab',first+' · 门厅',ying(0,7.86,-8.174,k),1451,6.58,first)
    area_light('lab',first+' · 前廊',ying(.5,3.583,-1.504,k),219,4.23,first)
    area_light('lab',first+' · 内廊',ying(6.38,3.416,-19.743,k),259,3.28,first)
    for u in (17.373,22.871,27.94):
        area_light('lab',second+' · 天花',ying(u,3.522,-22.314,k),255 if not k else 178,3.9,second)
for u in (-13.91,-6.311,1.831,9.017):
    for v in (-5.83,-14.026):
        area_light('lab','模拟法庭 · 天花',court(u,7.705,v),663,6.02,'法学院 · 模拟法庭',(.948,.972,1.))
for i in range(8):
    area_light('lab','法学院 · 走廊灯',court(5.286+i*8.574,3.16,-23.63),247,4.277,'筱园2号A座')
area_light('lab','法学院 · 门厅',court(78.746,6.627,-9.014),653,5.067,'筱园2号A座')
for x,y,z,w,size in [(0,7.439,-7.414,1309,7.618),(0,8.246,-18.848,934,5.837),
                     (0,3.851,-23.565,431,6.189),(0,3.851,-31.779,591,6.83),
                     (-10.781,8.453,-31.061,749,6.724),(.192,8.42,-31.361,721,6.527)]:
    area_light('lab','新闻传播学院 · 展廊',press(x,y,z),w,size,'筱园3号')
for u in (12.589,19.426,28.833,36.517,43.177):
    for z in (-21.514,-31.678):
        area_light('lab','小剧院 · 灯槽',press(u,7.59,z),1048 if u<14 else 505,6.413,'筱园3号',(1,.827,.699))
        if u<38:
            area_light('lab','301 · 灯盘',press(u,12.721,z),498,6.746,'筱园3号')
for a in range(-34,51,10):
    area_light('lab','弧形展廊',west_geo(-54.55*math.cos(math.radians(a)),8.895,54.55*math.sin(math.radians(a))),276,3.119,'樱园4号 · 钟楼广场')
for x in (-61.158,-69.925,-75.694,-81.102):
    area_light('lab','B210 · 灯盘',west_geo(x,8.866,0),627,5.118,'樱园4号 · 钟楼广场')
for u,y in ((-9.45,7.837),(-1,7.674),(7.726,6.041),(14.047,6.273),(20.974,6.754),(26.074,6.919)):
    for z in (-5.427,-12.549):
        area_light('lab','地理学院 A 座',geo_a(u,y,z),424 if u<1 else 578,5.039,'樱园4号A座')
for u in (0,8.015,14.496,20.761):
    for v in (-1.131,-8.631):
        area_light('lab','樱园二号灯盘',env(u,3.847,v),367,4.169,'樱园2号')
for x,z in [(43.043,.247),(39.971,-2.411),(-28.709,-.711),(-26.763,4.312),(-77.638,38.693),(-77.664,44.381),(-2.621,-93.492)]:
    area_light('lab','楼间门廊',science(x,3.762,z),291,3.874,'樱园3号 · 环科连廊')
for x,z in [(-.781,-58.29),(-.797,-65.228),(-2.75,-74.819),(-2.221,-12.833),(-2.22,-19.819),(-52.121,20.731),(-52.119,26.85)]:
    area_light('lab','楼间空廊',science(x,8.292,z),114,2.701,'樱园3号 · 环科连廊')
for x,z in [(7.543,-20.169),(13.63,-15.636),(-44.413,23.237),(-40.651,26.115),(-97.317,63.466),(-90.612,68.213),(-62.41,75.349),(40.311,30.319)]:
    area_light('lab','南楼门厅',south(x,3.731,z),414,4.812,'筱园4号 · AB')
for x,z in [(30.413,6.536),(30.318,14.572),(-22.647,46.56),(-22.599,55.006)]:
    area_light('lab','南楼观景廊',south(x,8.252,z),287,4.183,'筱园4号 · AB')
for x in (-6.221,-.419,5.221):
    for z in (26.079,31.784):
        area_light('lab','南楼 B404',south(x,17.526,z),391,4.011,'筱园4号 · AB')
scene.camera=cams[1]
scene.frame_set(1)
scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
scene.render.engine='CYCLES'
for x,z,y,w,s in [
    (0,-6.8,3.376,532,4.819),(0,-12.501,3.348,388,4.519),
    (-18.642,-51.106,6.659,1124,5.18),(-17.428,-7.028,3.322,454,5.734),
    (-17.426,-12.002,3.312,418,5.893),(113.703,-48.736,23.528,389,4.823),
    (-3.174,-51.591,11.414,332,3.316)]:
    area_light('research','兰园六号',lan6(x,y,z),w,s,'兰园6号')
for x,z,size in [(11,-29,19),(63.7,-31.672,13)]:
    area_light('research','兰园内院漫射光',lan6(x,15.63,z),5537,size,'兰园6号',(.867,.926,1))
for x in (-23.393,-13.459):
    for z in (-28.67,-35.726,-42.049,-48.207):
        area_light('research','讲学厅筒灯',lan6(x,6.978,z),754,5.746,'兰园6号')
for x in (54.431,61.352,68.128,74.491):
    for y in (7.413,11.237):
        area_light('research','会议厅',lan6(x,y,-50.627),422,4.428,'兰园6号')
for i,name in enumerate(['','兰园1号A座','兰园1号B座','兰园2号','兰园3号']):
    if not i:continue
    for x in (-8.3,8.3):
        area_light('research',name+'内庭',lan(i,x,14.517,0),3968,12.636,name,(.865,.932,1))
    for x in (-12.427,0,12.427):
        area_light('research',name+'回廊',lan(i,x,3.716,-13.122),276,3.973,name)
for x in (-8,1,10):
    area_light('research','连廊架空层',lan(0,x,3.616,0),716,7.118,'兰园1号 · AB')
for i in range(1,4):
    for x in (-10.643,-4.331,4.343,10.342):
        area_light('research','兰园1号连廊',lan(0,x,4.66*i+3.664,0),188,4.374,'兰园1号 · AB')
for k in range(3):
    for x in (-15.778,.832,20.154):
        area_light('research','兰园4号回廊',lan(6,x,3.88+k*4.942,9.228),409,4.271,'兰园4号')
area_light('research','兰园4号中庭',lan(6,3.717,14.212,-3.115),5489,14.828,'兰园4号',(.887,.961,1))
area_light('research','兰园4号雨棚',lan(6,-2.269,3.442,26.67),385,4.717,'兰园4号')
# Lighting at stage level and along the centre of the seating banks.
for x,sign,k,label in [(24.398,-1,0,'B101'),(24.462,1,2,'B301'),(-24.717,1,2,'B303')]:
    large=k==0
    for j,t in enumerate([3.3,9.8,16.234,23.924,30.422] if large else [3.2,9.646,16.236]):
        y=(8.09 if large else 12.351)
        area_light('research',label+' · 筒灯',xiao(x,y,sign*(16.51+t)),(1859 if large else 666)*(.711 if j>2 else 1),6.35,'化学材料综合楼')
for k in range(3):
    for z in ([-24.33] if not k else [-24.25,-39.844]):
        for x in (-23.397,-30.224):
            area_light('research','A座会议室',xiao(x,k*4.48+3.731,z),639,5.111,'化学材料综合楼')
        area_light('research','A座走廊',xiao(-17.66,k*4.48+3.74,z),423,3.605,'化学材料综合楼')
for z in (-20.019,-29.131,-39.388,-47.594):
    for x in (17.75,23.566,29.931):
        area_light('research','新芙兰学术中心',xiao(x,17.098,z),359 if x<19 else 549,3.422 if x<19 else 4.983,'化学材料综合楼')
for k in range(3):
    for x in [-40.312,-33.42,-26.1,-19.116,-10.213,-.119,7.448,14.647,22.191,30.516,38.667]:
        for z in [-4.611,-10.179,-17.042]:
            area_light('living','活动中心 · 灯带',srv(0,x,k*5.107+4.35,z),492 if z>-12 else 354,4.633,'学生活动中心')
    for z in [-4.564,-29.827,-18.687,-11.738,-24.19]:
        for x in ([-10.407,-3.412,3.425,10.312] if z>-8 or z<-26 else [1.264,8.535]):
            area_light('living','门诊部 · 吊灯',srv(1,x,k*3.807+3.183,z),336,4.71,'校医院门诊部')
for k,h in enumerate([0,4.68,9.02,13.36,17.70,22.04,26.38]):
    for x in (-25.21,25.21):
        for z in (13.71,31.039,47.824,65.619,75.823):
            area_light('library','书库面光',(-489.72+x,3720.55-z,h+3.588),982,8.767,'东校园图书馆')
    if k in (3,4):
        for z in (7.13,15.799,28.333,51.881,63.527):
            area_light('library','研讨灯',(-449.311,3720.55-z,h+3.495),286,3.965,'东校园图书馆')
    elif k:
        for z in (12.488,39.156,52.603):
            area_light('library','阅览照明',(-450.212,3720.55-z,h+3.321),623,5.126,'东校园图书馆')
    if k<3:
        area_light('library','圆台',(-492.154,3648.624,h+3.256),586,5.967,'东校园图书馆')
area_light('library','庭院天光',(-489.72,3671.55,23.75),9612,15.126,'东校园图书馆',(.88,.947,1))

def civic(x,h,z):return (-566.41+x,3862.4-z,h)
for u in (-7,0,7):
    for r in (7.88,15.9,23.112):
        area_light('class','B102 多功能厅',civic((u-r)*.7071,10.181,(u+r)*.7071),713,6.919,'行政会议中心B座')
for k in range(5):
    for x,z in [(7.234,-62.311),(-4.028,-85.749),(-17.059,-85.724),(-17.472,-8.143),(8.176,16.143)]+([(-12.563,-28.554),(8.718,-32.737)] if k else []):
        area_light('class','行政门厅与连廊',civic(x,k*4.27+3.614,z),445,4.918,'行政连廊')
    if k<2:
        for i in range(10,40,5):
            a=i*math.pi/80
            area_light('class','临湖餐厅',civic(-35.14*math.cos(a),k*4.27+3.402,35.14*math.sin(a)),361,5.86,'行政连廊')
        for z in [24.11,30.782,35.748]:
            area_light('class','B 座会场',civic(6.783,k*4.27+3.588,z),427,5.809,'行政连廊')
for x,h,z in [(-45.193,7.946,-5.746),(-23.118,12.1,-46.413),(-15.916,12.1,-46.312)]:
    area_light('class','行政会议室',civic(x,h,z),632,5.341,'行政连廊')

for k,points in enumerate((
    [(51.08,33.1),(38.5,28),(62,27),(44,12),(58,12),(78,6.655),(78,15.792),(36.31,-1.237),(52.1,-1.237),(68,-1.234),
     (-73,-38),(-89,-22),(-61,-22),(-35,-20.22),(-34.11,-6.21),(-34.11,5.35)],
    [(26,-13),(54,8),(-2.61,-18.23),(-2.575,-35),(-2.594,-4),(-24,-18),(-46,-22),(-70,-21)])):
    for x,z in points:
        area_light('research','兰园五号 · 展厅灯盘',(-300+x,4100-z,k*5.606+(3.297 if k else 4.668)),966 if z>2 and x<71 else 643,6.866,'兰园5号连廊',(.913,.971,1))
for x in (29.446,41.389,58.199,68.721,78.827):
    area_light('research','科普模型展',(-300+x,4109.407,4.277),576,6.335,'兰园5号连廊',(.769,.886,1))

for k in range(5):
    for x,z in [(-8.128,28.445),(37.065,-8.102),(25,7.804),(11.582,8.177),(-34,42),(-19,43),
                (-22.121,-6.49),(-69.426,28.08),(-6.296,-17.358),(-47.853,16.682)]:
        if k or z not in (28.445,-8.102):
            area_light('lab','河景廊 · 吸顶灯',(-700+x,3650-z,k*3.389+2.557),316,4.131,'南学院楼 · 南廊')
    for e in range(2):
        for x in [47.242,54.47,61.828,67.653]:
            area_light('lab','筱园二号 · 灯箱',(-700+x-45.193*e,3637.82-35.016*e,k*3.389+2.47),468,5.02,'南学院楼 · 南廊')

for n in range(5):
    y=[5.04,9.645,14.25,18.855,23.171][n]-.948
    for a,place,mid in [('A',-46.711,-60.43),('C',51.248,-95.167),('B',7.225,-111.465)]:
        for i in range(4):
            x=mid+(i-1.5)*(4.77 if a=='A' else 11.889)
            area_light('lab','地理学院 · 走道',west_geo(x,y,place),323,4.24,'樱园4号'+a+'座')
    for a,x,z in [('C',-96,45.5),('A',-54,-57),('B',-90,-3.3)]:
        area_light('lab','地理学院 · 楼梯',west_geo(x,y,z),321,3.817,'樱园4号'+a+'座')
for studio in json.loads((root/'data/geography.json').read_text())['studios']:
    y=[5.04,9.645,14.25,18.855,23.171][studio['k']]-.981
    for dx in (-.32,0,.32):
        for dz in (-.243,.243):
            area_light('lab','地理学院 · '+studio['name'],west_geo(studio['x']+studio['w']*dx,y,studio['z']+studio['d']*dz),212,5.656,studio['group'],(.899,.952,1))
for key,room,x,z,y,energy,size in data.get('residenceLights',[]):
    area_light('living',key+' · '+room,(x,z,y),energy,size,key,(.932,.966,1))
area_light('gates','教学区南门 · 门廊照明',(-541.594,3407.041,4.388),241,2.18,'校门 · 体育馆门')
sys.path.insert(0,str(Path(__file__).parent))
from light_cycle import light_cycle
light_cycle(scene,east,survey,cams)
northRoom=json.loads((root/'data/north.json').read_text())
def northlamp(x,z,k,w=141,size=2.951):
    area_light('lab','樱园1号 · 北学院楼室内',(-800+x,3880-z,k*4.219+3.364),w,size,'樱园1号 · 北学院楼公共空间',(1,.944,.891))
for row in northRoom['rooms']:
    for j in (-1,1):
        northlamp(row['x']+j*(row['r']-row['l'])*.243,row['z'],row['k'],148,3.177)
for i in (-98.424,-93.028,-87.649,-82.039):
    for j in (90.914,95.11,99.483):northlamp(i,j,0,144,3.579)
for i in (2,3):
    for x,z in ((57.2,46.6),(62.839,42.945),(-28.2,113.146),(-22.831,110.301)):
        northlamp(x,z,i,202,4.037)
for k in range(4):
    for x,z in [(90.64,9.11),(86.466,11.05),(53.72,37.7),(4.721,74.673),(-32.049,104.69),
                (-50.8,92.356),(-61.4,92.356),(-71.87,92.356),(-81.27,92.356)]:
        northlamp(x,z,k,104)
    if not k:continue
    for i in range(5):northlamp(12.72+6.884*i,69.592-5.387*i,k,137,3.08)
ecoRoom=json.loads((root/'data/environment.json').read_text())
def ecolamp(x,z,k,w=186,span=3.538):
    area_light('lab','樱园2号 · 环境学院室内',(-1029.155+x,3682.375-z,k*4.644+3.779),w,span,'樱园2号 · 环境学院公区',(.995,.96,.91))
for item in ecoRoom['rooms']:
    for xi in (.263,.747):
        for zi in (.271,.742):ecolamp(item['l']+xi*(item['r']-item['l']),item['t']+zi*(item['b']-item['t']),item['k'],149)
for k in range(6):
    for x,z in ((28,-46),(46,-46),(32,-28.6),(41,-28.6),(47.5,-36.2),(25.4,-16.56),(30,-6),(39,-2.5),(56,-2.5)):ecolamp(x,z,k,134,2.667)
    if k:
        for x in (1.59,8.26,16.149,21.756):ecolamp(x,-5.976,k,223,4.833)
labPlan=json.loads((root/'data/west-gallery.json').read_text())
def science_lamp(x,z,k,watts=132,width=3.26):
    area_light('lab','樱园3号 · 走道和教学室',(-1000+x,3600-z,k*4.644+3.492),watts,width,'樱园3号 · 环科连廊',(.958,.991,1))
for q in labPlan['rooms']:
    a=q['a']
    for i in (-1,0,1):
        for j in (-1,0,1):
            dx=q['w']*.3*i;dz=q['d']*.328*j
            science_lamp(q['x']+dx*math.cos(a)-dz*math.sin(a),q['z']+dx*math.sin(a)+dz*math.cos(a),q['k'],124+q['w']*2.8,3.623)
for k in range(5):
    for x,z in [(18.377,-37.393),(33.798,-37.393),(-6.432,-3.738),(-21.056,-3.738),(16.691,16.019),(-78.06,54.719)]:science_lamp(x,z,k)
    if k:
        for x,z in [(-90.133,43.964),(-74.914,43.964),(-52.109,23.449),(-2.223,-16.035)]:science_lamp(x,z,k,111,2.44)
for d in labPlan['displays']:science_lamp(d['x'],d['z'],d['k'],239,3.916)

for k in range(5):
    y=k*4.59+3.574
    for x,z in [(38.213,10.981),(-14.786,52.516)]:
        for j in [-1,0,1]:
            area_light('lab','筱园四号展室',south(x,y,z+j*5.086),282,4.008,'筱园4号 · AB',(.998,.927,.831))
    for x,z in [(61.912,-11.915),(41.773,-8.158),(51.552,-8.071)]+([(-43.921,79.672),(-32.833,80.051)] if k else []):
        area_light('lab','筱园四号外廊',south(x,y,z),224,3.446,'筱园4号 · AB')
    if k!=1:
        for x,z in [(30.317,5.921),(30.317,15.737),(-22.611,47.138),(-22.611,56.795)]:
            area_light('lab','南楼观景廊',south(x,y,z),197,3.441,'筱园4号 · AB')
    if k>=2:
        for x,z in [(17.139,-8.112),(-34.859,33.795),(-87.225,75.213),(-69.774,74.747),(-55.526,74.784),(22.772,32.221),(-9.941,37.412 if k==3 else 33.298),(2.141,37.412 if k==3 else 33.298)]:
            area_light('lab','筱园四号回廊',south(x,y,z),171,3.424,'筱园4号 · AB')
area_light('crossing','谷河 · 码头灯',(-823,3610.668,-0.476),19,.293,'谷河 · 龙舟码头',(1,.737,.446))
area_light('crossing','谷河 · 码头灯',(-812.237,3619.091,-0.476),19,.293,'谷河 · 龙舟码头',(1,.737,.446))
area_light('crossing','谷河 · 码头灯',(-804.65,3625.027,-0.476),19,.293,'谷河 · 龙舟码头',(1,.737,.446))
area_light('crossing','谷河 · 码头灯',(-798.06,3630.184,-0.476),19,.293,'谷河 · 龙舟码头',(1,.737,.446))
area_light('crossing','谷河 · 码头灯',(-788.154,3637.936,-0.476),19,.293,'谷河 · 龙舟码头',(1,.737,.446))
area_light('crossing','谷河 · 码头灯',(-825.373,3613.745,-0.476),19,.293,'谷河 · 龙舟码头',(1,.737,.446))
area_light('crossing','谷河 · 码头灯',(-790.56,3640.988,-0.476),19,.293,'谷河 · 龙舟码头',(1,.737,.446))
scene.cycles.samples=24;scene.cycles.preview_samples=12
scene.cycles.use_denoising=True;scene.cycles.max_bounces=4
scene.cycles.transparent_max_bounces=15
scene.render.resolution_x=1920;scene.render.resolution_y=1080;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.filepath='//渲染/大学城地图-'
scene['项目']='大学城地图 · 中山大学广州校区东校园'
scene['建模基准']='米。X 正东，Y 正北，Z 向上。与广工采用同一原点。'
scene['数据许可']='© OpenStreetMap contributors · Open Database License 1.0'
scene['中大建筑与连廊']=len(survey['buildings'])
scene['中大水杉']=len(survey['cypress']['trees'])
scene['中大树木']=len(data['trees'])+scene['中大水杉']
scene['细节说明']='非官方游戏场景。立面、高度、通行方式与室内为艺术化复原。'
note=bpy.data.texts.new('00 大学城地图 · 读我.txt')
note.write(f"""大学城地图   /   广州 · 小谷围岛

打开场景后按小键盘 0 切换相机，F12 渲染。默认机位从北门看向中轴。
在大纲视图中打开第 21 组，按校区、功能和楼名查找中大模型。
楼名对应的“组”空物体可连同主楼、窗框、设备及楼牌一起移动。
中大绿化使用原工程的几何节点样件。阵列点 Size 和 Direction 保存了树高与朝向。
第 01–20 组保留了广工场景与共享样件。第 18 组按本项目的全岛地图更新。
原机位 01–14 仍在，新机位 15–{len(bpy.data.cameras)} 可查看中大各区、建筑内部、下穿通道和全岛。
在时间轴输帧号即可换光照。第 1 帧为日景，第 91 帧为黄昏，第 181 帧为夜景。按 F12 查看灯光。
新机位在对象自定义属性里有“建议帧”。如需移动整栋楼，请同时检查第 21.15 组的室外灯。
模型、日光、相机和贴图已保存在本文件中。游戏入口是单独的《大学城地图.html》。

地图数据 © OpenStreetMap 贡献者，采用 ODbL 1.0 授权。
https://www.openstreetmap.org/copyright
非官方游戏场景。楼层、绿化、局部步道、桥高、停机坪及室内为场景设计，不能作为实际通行指南。""")
if '请先阅读.txt' in bpy.data.texts:bpy.data.texts['请先阅读.txt'].name='广工原工程 · 建模说明.txt'
bpy.context.view_layer.update()
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        sp=area.spaces.active
        sp.clip_end=14000;sp.clip_start=.25
        sp.camera=scene.camera
        sp.overlay.show_overlays=False
        sp.shading.type='SOLID'
        sp.shading.light='STUDIO'
        sp.shading.color_type='TEXTURE'
        sp.shading.show_cavity=True
        sp.region_3d.view_location=(-496,3910,9)
        sp.region_3d.view_distance=304
        sp.region_3d.view_rotation=scene.camera.matrix_world.to_quaternion()
        sp.region_3d.view_perspective='CAMERA'
        sp.region_3d.view_camera_zoom=8
    if area.type=='TEXT_EDITOR':area.spaces.active.text=note
# Drop only datablocks made obsolete by the island substitution in memory.
for m in list(bpy.data.meshes):
    if not m.users:bpy.data.meshes.remove(m)
for im in list(bpy.data.images):
    if not im.users and im.source=='FILE':bpy.data.images.remove(im)
bpy.ops.file.pack_all()
missing=[im.name for im in bpy.data.images if im.source=='FILE' and not im.packed_file and im.users]
assert not missing,missing
assert len(bpy.data.cameras)>=38 and len(parents)>=113
report={'objects':len(scene.objects),'cameras':len(bpy.data.cameras),'images':sum(bool(im.packed_file) for im in bpy.data.images),'groups':len(parents),'trees':len(data['trees']),'vertices':sum(r[1] for r in rows),'triangles':sum(r[2] for r in rows),'removed':sum(r[3] for r in rows),'parts':rows}
(stage/'check.json').write_text(json.dumps(report,ensure_ascii=False,indent=1))
print('Export summary',{k:v for k,v in report.items() if k!='parts'},flush=True)
result=bpy.ops.wm.save_as_mainfile(filepath=str(dest),compress=True,relative_remap=False)
assert 'FINISHED' in result
print('Saved',dest,dest.stat().st_size,flush=True)
