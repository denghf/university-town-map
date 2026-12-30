"""Crosswalk of the 2024 university map and the published July 2026 plan.
IDs reference the bundled OSM extract. The heights on the planning drawing
describe whole groups, not exact surveyed parapets. Roof obstacles for the
game and approved building heights must not be confused.
https://www.sysu.edu.cn/images/map-east-2024.jpg
https://ghzyj.gz.gov.cn/ywpd/cxgh/ghxkgsgb/phgbnew/gbt/2025/content/post_10917536.html
https://zwc.sysu.edu.cn/article/943
"""
from re import search

# nominal levels, height, label identifiers in the plan
registry = {
 '19151464': (6,29.1,'A-1'), '19151465': (6,29.1,'A-1'),
 '1388144104':(5,24.25,'A-2'), '1388144102':(4,18.1,'A-2B'),
 '11576416':(6,30.1,'A-3-1282'), '11576417':(7,36.1,'A-3-1312'),
 '1388137570':(3,16.,'A-4'), '19151653':(6,25.45,'A-15'),
 '19150549':(10,46.45,'A-16'), '19150548':(6,28.4,'A-7'),
 '1388478313':(4,19.55,'A-10'), '1388507280':(6,29.05,'A-11-1'),
 '1387973422':(2,8.8,'T-2'), '1387973436':(3,25.1,'T-1'),
 '1387983600':(2,14.046,'T-3'), '1387922851':(3,16.45,'G-1'),
 '1387922852':(3,12.55,'G-2'), '1387823528':(4,19.5,'H-2'),
 '1387819180':(4,19.5,'H-3'),
 '1387922836':(11,34.7,'B-1'), '1387922835':(11,34.7,'B-2'),
 '1387922834':(7,25,'C-26')
}
for group,record in [
 ((1388055742,1388055743,1388055744,1388055724,1388055745,1388055738,1388055739,1388055740,1388055741),(5,23.5,'A-5')),
 ((7790088,1388410635,1388410636),(5,24.25,'D-2')),
 (range(1388507281,1388507286),(4,18.15,'A-8')),
 ((1388478342,1388478341),(5,21.65,'A-9-1730')),
 ((1388478337,1388478338,1388478339,1388478340,1388478314,1388478315),(5,17.75,'A-9-1289')),
 ((1388507274,1388507275,1388507276,1388507277,1388507278),(5,24.15,'A-11')),
 (range(1388478304,1388478309),(5,24.15,'A-12')),
 (range(1388478300,1388478304),(5,24.3,'A-13'))
]:
 for i in group: registry[str(i)]=record

# Heights in the permit do not include every hand-modelled canopy or
# clerestory. These exceptions keep the departure/roof check conservative.
envelopes={'19150548':32.84,'1387983600':14.75}
# Old generic labels and short forms remain searchable. On the map, the
# garden numbers follow the university signs. Department names are aliases,
# since these assignments can change.
titles={
 '1387973422':('综合训练馆','游泳馆 游泳池 健身室 健身房 乒乓球室 健美操室 T-2'),
 '19151464':('兰园1号A座','计算机学院 电子与信息工程学院 药学院工程学院实验楼'),
 '19151465':('兰园1号B座','药学院 药学院工程学院实验楼'),
 '11576416':('兰园2号','微纳楼 纳米尺度材料国家实验室 光电材料与技术国家重点实验室'),
 '11576417':('兰园3号','生命楼 生命科学国家实验室'),
 '1388137571':('兰园3号附楼',''),
 '1388137570':('兰园4号',''),
 '1388144102':('兰园5号B座','电子与信息工程学院'),
 '1388144104':('国家超级计算广州中心','兰园5号A座 超算中心 中大超算中心'),
 '19151653':('兰园6号','人文社科楼 管理学院'),
 '19150549':('化学材料综合楼','筱园1号 筱园1号A座 筱园1号B座 筱园1号C座 化学与材料楼 化学学院 材料科学与工程学院'),
 '1388507280':('樱园2号','环科大楼 环境科学与工程学院'),
 '1388478313':('筱园3号','传播与设计学院 新闻传播学院 传播设计学院'),
 '1387922851':('学生活动中心','明德园6号 活动服务中心 学生事务'),
 '1387922852':('校医院门诊部','明德园4号 医疗保健中心 校医院'),
 '1387823528':('北餐厅楼','明德园11号楼 第一食堂 第二食堂 学一 学二'),
 '1387819180':('南餐厅楼','至善园11号楼 第三食堂 第四食堂 学三 学四'),
 '1388410636':('行政会议中心B座','行政楼餐厅'),
}
# Frame positions identify four sites, not their former temporary buildings.
# The four major masses remain scaffolded. No completed residence UI or
# interior is offered for these planned buildings.
build_sites = {
 '1387922833': (1,6,24.), '1387922832': (2,8,31.2),
 '1387922831': (3,12,41.95), '1387922830': (4,12,41.95)
}
for keys,garden,extra in [
 ((1388507281,1388507282,1388507283,1388507284),'樱园1号',['信息管理学院','','政治与公共事务管理学院','']),
 ((1388507278,1388507275,1388507276),'樱园3号',['基础实验大楼']*3),
 ((1388478303,1388478302,1388478301),'樱园4号',['地理科学与规划学院']*3),
 ((1388478342,1388478340,1388478339),'筱园2号',['法学院','计算机学院南楼 数据科学与计算机学院','心理学系']),
 ((1388478306,1388478307,1388478308),'筱园4号',['南实验楼']*3),
]:
 for letter,i,alias in zip('ABCD',keys,extra):
    titles[str(i)]=(garden+letter+'座',alias)

def apply_record(o):
    k=o['id']; name=o['name']; record=registry.get(k)
    if name.startswith('明德园'): record=(7,24.95,'C-1..9')
    if name.startswith('至善园'):
        record=(7,24.63,'C-10..19')
        if not name.endswith('楼'):o['name']+='楼'
    if name.startswith('慎思园') and k not in build_sites:
        i=int(search(r'\d+',name).group())
        record=(7,23.75 if i<=6 else 23.9,'C-20..25')
    if k in titles:
        new,alias=titles[k]
        old=o.pop('alias','')
        if k in ('1388144102','1388137571','1388478306','1388478307','1388478308'):old=''
        aliases=[a for a in (name,old,*alias.split()) if a and a!=new]
        o['name']=new
        if aliases:o['alias']=' '.join(dict.fromkeys(aliases))
    if record:
        floors,h,id=record
        o.update(floors=floors,height=envelopes.get(k,h),plan=id,planHeight=h)
    # The five examination diagrams depict a continuous east passage.
    # Retain the survey's lower height in the provenance fields. Roof,
    # helicopter envelope and rain cover follow the playable gallery.
    if k in ('1388055732','1388055733','1388055736','1388055737'):
        o.update(surveyFloors=o['floors'],surveyHeight=o['height'],floors=5,height=20.58)
    if k=='1388507279':
        # One low enclosed crossing in the public picture of the west end.
        o.update(floors=2,height=9.47)
    if k in build_sites:
        n,f,h=build_sites[k]
        o.update(name='',kind='works',floors=f,height=3.28+1.76*(n%3),proposed=True,planHeight=h,phase=n)
        o.pop('alias',None)
    return o
