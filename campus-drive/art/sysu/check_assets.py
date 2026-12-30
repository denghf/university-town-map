"""Optional review with the local blender-asset-qa toolkit."""
import bpy,sys,json,os
from pathlib import Path
from collections import Counter
src=Path(os.environ.get('BLENDER_ASSET_QA',Path.home()/'.codex/skills/blender-asset-qa/scripts'))
sys.path.insert(0,str(src))
import qa_check, review_shots
dst=Path(__file__).resolve().parents[2]/'.cache/review'
dst.mkdir(exist_ok=True,parents=True)
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['arch','library']
for id in args:
    subject={'gz1':'格致园1号楼 · 1387922836','gz2':'格致园2号楼 · 1387922835','gz3':'格致园3号楼 · 1387922834','mingde':'明德园10号楼 · 19147380','md1':'明德园1号楼 · 19147384','zhishan':'至善园4号楼 · 19147134','shensi':'慎思园5号楼 · 19147125','nscc':'国家超级计算广州中心 · 1388144104','annex':'兰园5号B座 · 1388144102','link5':'兰园5号连廊 · 1388144103','crane':'研究生公寓工地 · 塔吊 1','fence':'研究生公寓工地 · 围挡与周转场','works':'在建公寓 2 号楼 · 1387922832','dining':'北餐厅楼 · 1387823528','diningS':'南餐厅楼 · 1387819180','arch':'北门 · 国立中山大学牌坊','library':'东校园图书馆','gym':'体育馆','stand':'东田径场看台 · 1387983600','pool':'综合训练馆 · 1387973422','school':'公共教学楼A座 · 1388055742','schoolB':'公共教学楼B座 · 1388055743','schoolC':'公共教学楼C座 · 1388055744','schoolD':'公共教学楼D座 · 1388055724','schoolE':'公共教学楼E座 · 1388055745','studyLink':'教学楼连廊 38 · 1388055738','door':'行政会议中心A座 · 7790088','lake':'行政会议中心B座 · 1388410636','link':'行政连廊 · 1388410635','statue':'逸仙大道 · 纪念像'}[id]
    members=[o.name for o in bpy.context.scene.objects if o.get('来源组')==subject]
    print(id,'members',len(members),flush=True)
    if not members:raise RuntimeError(subject)
    if not os.getenv('SKIP_CHECK'):
        report=qa_check.run(objects=members,profile='render',eps=.0007,tol=.004,max_tris=875000)
        (dst/(id+'-qa.json')).write_text(json.dumps(report,ensure_ascii=False,indent=2))
        print('result',len(report['errors']),len(report['warnings']),Counter(r['object'] for r in report['floating']),report['zfighting'][:3],flush=True)
    if not os.getenv('SKIP_SHOTS'):
        for mode in ['random','wire']:
            review_shots.run(objects=members,out=str(dst/(id+'-'+mode+'.png')),views=['back','right','top','three_quarter'],mode=mode,res=384)
