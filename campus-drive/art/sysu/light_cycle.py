"""Native timeline lighting for the editable University Town scene.
Slots are art-directed views, not exact astronomical observations.
The normal game has its own real-time sun and roadway lighting.
Nothing needs to run when a user opens the .blend.
"""
import bpy
from mathutils import Vector
from math import radians, cos, sin

TIMES=(1,91,181)
def keys(obj,prop,values):
    for frame,value in zip(TIMES,values,strict=True):
        setattr(obj,prop,value)
        obj.keyframe_insert(data_path=prop,frame=frame,group='东校园 · 时段')

def transitions(socket,day,dusk,night):
    keys(socket,'default_value',[day,dusk,night])

def daylight(scene):
    # Preserve GDUT's original procedural morning sky, cloud field and
    # camera transform for frame one. Blend towards a low physical sun.
    world=scene.world
    nt=world.node_tree
    bg=nt.nodes['Background']
    color=bg.inputs['Color']
    original=color.links[0].from_socket
    def node(kind,name,x,y):
        n=nt.nodes.new('ShaderNode'+kind)
        n.label=n.name=name;n.location=(x,y)
        return n
    def bind(value,input_socket):
        if isinstance(value,bpy.types.NodeSocket):nt.links.new(value,input_socket)
        else:input_socket.default_value=value
    def mix(name,f,a,b,x,y):
        m=node('MixRGB',name,x,y)
        bind(f,m.inputs[0]);bind(a,m.inputs[1]);bind(b,m.inputs[2])
        return m
    def mul(name,op,a,b,x,y):
        m=node('Math',name,x,y);m.operation=op
        bind(a,m.inputs[0]);bind(b,m.inputs[1])
        return m.outputs[0]
    sky=node('TexSky','斜阳天空',195,-391)
    sky.sky_type='MULTIPLE_SCATTERING'
    sky.sun_disc=False
    sky.sun_elevation=radians(6)
    sky.sun_rotation=radians(244)
    # At six degrees the sky and solar irradiance have a large relative
    # colour shift. Separate the low-angle key from the cool bounce.
    evening=mix('日落过渡',0,original,sky.outputs['Color'],509,195)
    transitions(evening.inputs[0],0.,1.,1.)
    tc=node('TexCoord','夜色方向',-924,-742)
    xyz=node('SeparateXYZ','仰角',-703,-731)
    bind(tc.outputs['Generated'],xyz.inputs[0])
    horizon=node('ValToRGB','珠江沿岸天光',-465,-687)
    ramp=horizon.color_ramp
    ramp.interpolation='EASE'
    ramp.elements[0].color=(.194,.125,.114,1)
    ramp.elements[1].color=(.005,.009,.036,1)
    for p,tone in ((.069,(.063,.069,.13)),(.247,(.015,.035,.094)),(.621,(.008,.016,.054))):
        ramp.elements.new(p).color=(*tone,1)
    bind(xyz.outputs['Z'],horizon.inputs[0])
    # Rare stellar highlights are visible only to direct camera rays.
    points=node('TexVoronoi','稀疏星点',-681,-921)
    points.inputs['Scale'].default_value=216
    bind(tc.outputs['Generated'],points.inputs['Vector'])
    star=mul('星点半径','LESS_THAN',points.outputs['Distance'],.051,-458,-949)
    sparse=mul('稀疏分布','GREATER_THAN',points.outputs['Color'],.741,-461,-1127)
    up=mul('地平线上方','GREATER_THAN',xyz.outputs['Z'],.121,-201,-980)
    lp=node('LightPath','相机可见',-179,-1221)
    bright=mul('过滤星空','MULTIPLY',star,sparse,-194,-809)
    ray=mul('夜幕可见域','MULTIPLY',up,lp.outputs['Is Camera Ray'],47,-967)
    field=mul('夜幕星点','MULTIPLY',ray,bright,256,-942)
    night=mix('城市夜空',field,horizon.outputs[0],(2.75,3.48,4.37,1),502,-569)
    late=mix('入夜过渡',0,evening.outputs[0],night.outputs[0],798,171)
    transitions(late.inputs[0],0.,0.,1.)
    bind(late.outputs[0],color)
    bg.location=(1057,150)
    nt.nodes['World Output'].location=(1291,153)
    power=bg.inputs['Strength']
    transitions(power,power.default_value,.082,.843)
    world.name='小谷围岛 · 早晨、斜阳、夜色'
    sun=next(ob for ob in scene.objects if ob.type=='LIGHT' and ob.data.type=='SUN')
    sun.name='大学城 · 主光'
    lamp=sun.data
    keys(sun,'rotation_euler',[tuple(sun.rotation_euler),(radians(84),0,radians(-64)),(radians(55),0,radians(37))])
    keys(lamp,'energy',[lamp.energy,4.14,.533])
    keys(lamp,'angle',[lamp.angle,radians(.545),radians(.52)])
    keys(lamp,'color',[tuple(lamp.color),(1,.554,.158),(.72,.82,1)])
    scene['时段切换']='1 日景   /   91 黄昏   /   181 夜景'
    for i,k in enumerate(['日景 · 晴空','黄昏 · 西南斜阳','夜景 · 中轴灯火']):
        scene.timeline_markers.new(k,frame=TIMES[i])
    scene.frame_start,scene.frame_end=TIMES[0],TIMES[-1]
    scene.render.fps=30
    scene.cycles.use_light_tree=True
    scene.cycles.sample_clamp_indirect=8
    scene.cycles.denoising_input_passes='RGB_ALBEDO_NORMAL'


def emission():
    # Local lighting follows the actual owner of a material. Avoid setting
    # every window to a solid white rectangle at night.
    for mat in bpy.data.materials:
        if not mat.name.startswith('中大 · ') or not mat.node_tree:
            continue
        k=mat.name[5:]
        principled=mat.node_tree.nodes.get('Principled BSDF')
        if not principled:continue
        s=principled.inputs['Emission Strength']
        night={'lamp':3.35,'hall':.323,'ice':.272,'litGlass':1.533,
               'glow':4.879,'litStone':.072,'ripples':.102,'reading':.318,
               'residenceWindows':1.043,'recessedCasements':1.073,
               'curtain_admin':.613,'curtain_library':.745,
               'bays_dining':.665,'bays_class':.692,'bays_hall':.671,
               'exhibit':.345,'educational_panels':.345,'cognition':.44}.get(k)
        if k.startswith(('signs','vertical_')):night=.692
        if night is None:continue
        day=s.default_value
        transitions(s,day,.711*day+.289*night,night)

def accents(col,survey):
    templates={}
    def group(label):
        child=bpy.data.collections.new(label)
        col.children.link(child)
        return child
    def light(parent,title,loc,at,energy,size,temp,dusk=.23,shape='AREA',spread=134):
        if title not in templates:
            l=bpy.data.lights.new(title,shape)
            l.color=(1.,1.,1.)
            l.use_temperature=True
            l.temperature=temp
            if shape=='AREA':
                l.shape='DISK';l.size=size
                l.spread=radians(spread)
            if shape=='POINT':l.shadow_soft_size=size
            keys(l,'energy',[0.,energy*dusk,energy])
            templates[title]=l
        o=bpy.data.objects.new(title,templates[title])
        parent.objects.link(o)
        o.location=loc
        if at:o.rotation_euler=(Vector(at)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
        return o
    walks=group('21.15.1  校园道路')
    for x,z,a in survey['lamps']:
        u=x+1.79*sin(a);v=-z+1.79*cos(a)
        light(walks,'路灯 · 暖白',(u,v,5.712),(x+3.416*sin(a),-z+3.416*cos(a),.041),157,.573,3270)
    paths=group('21.15.2  林下步道')
    for q in survey['woods']:
        for k,x,z,h,*etc in q['fittings']:
            if k=='lamp':
                light(paths,'林下 · 草坪灯',(x,-z,h+.776),None,8.83,.173,2850,shape='POINT')
    axis=group('21.15.3  中轴与入口')
    for s in [-1,1]:
        for p in [-11.91,-8.05,-3.08,3.08,8.05,11.91]:
            x=-490.69+p
            light(axis,'北门 · 石柱洗墙',(x,4147.63+4.929*s,1.198),(x,4147.63+s*1.941,6.73),317,.657,3170,spread=63)
        light(axis,'北门 · 题字',(-490.69,4147.63+7.632*s,1.441),(-490.69,4147.63+s*2.174,7.87),224,1.541,3190,spread=67)
        light(axis,'铜像 · 基座',(-489.67+s*3.486,3936.87,.413),(-489.67,3933.6,3.58),214,.671,3270,spread=74)
        for key,x,z,w in [('图书馆',-489.72,3720.44,43.815),('体育馆',-489.88,3543.3,31.478)]:
            for i in range(5):
                u=x+s*(3.47+(w-3.47)*i/5)
                light(axis,key+' · 门楼泛光',(u,z+9.61,5.754),(u,z-2.106,13.163),396,2.211,3560,spread=92)
        for side in [-1,1]:
            light(axis,'钟楼 · 立面',(-1095.49+s*7.352,3434.617+side*8.362,10.678),(-1095.49,3434.617,30),916,1.81,3090,spread=62)
    for q in survey['portals']:
        if q['booth']:continue
        x,z,a=q['x'],q['z'],q['a']
        for i,w in enumerate(q['widths']):
            u=(2*i-1)*w
            light(axis,'侧门 · 柱头灯',(x+cos(a)*u,-z+sin(a)*u,3.58),None,64,.561,2760,shape='POINT')
    sport=group('21.15.4  运动场')
    for q in survey['tracks']:
        a,b,r,t=q['bounds']
        x,z=(a+r)*.5,-(b+t)*.5
        for s in [-1,1]:
            for k in [-1,1]:
                cx=x+s*((r-a)*.5+1.65)
                light(sport,'球场 · 泛光灯组',(cx-s*.91,z+k*60.81,18.22),(x+s*8.384,z+k*31.514,.436),10145,3.313,4940,.12,spread=89)
    for s in [-1,1]:
        for t in [-1,1]:
            light(sport,'游泳馆 · 池畔',(-667.4+28.89*s,3517.6+29.62*t,10.47),(-667.4+13.36*s,3517.6+8.56*t,7.02),811,1.08,4450,spread=81)

def light_cycle(scene,east,survey,cams):
    daylight(scene)
    emission()
    lamps=bpy.data.collections.new('21.15  夜景灯光')
    east.children.link(lamps)
    accents(lamps,survey)
    for cam in cams:
        cam['建议帧']=181 if any(c in cam.name for c in ('夜','体育馆场灯')) else 91 if any(c in cam.name for c in ('傍晚','夕照','金色时刻','暮色','落日')) else 1
    scene.frame_set(1)
    bpy.context.view_layer.update()
