// Exercise the production third-person walking camera. A car collider at
// ground level must not crush the camera in an otherwise clear lecture hall.
import { browse, dir } from './browser.mjs'
import { cameraInsideWall } from '../src/sysu/geo.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
await browse({ width: 1080, height: 659, mode: 'walk', quality: 'high' }, async ({ page }) => {
  const rows = await page.evaluate(() => {
    const { ui, runtime, s, world } = qa
    runtime.stop()
    const data = []
    for (const { x, z, angle, alt, name } of ui.map.places.filter((p) => p.inner)) {
      for (let i = 0; i < 16; i++) {
        const a = angle + (Math.PI * i) / 8
        Object.assign(s, { x, z, angle: a, body: a, alt, cam: 0, yaw: 0, pitch: 0 })
        world.inspect.foot(s, 0.016, true, world.inspect.data.flights)
        const c = world.camera.position
        const r = Math.hypot(c.x - x, c.z - z)
        data.push({ name, i, x, z, eye: alt + 1.685, shown: world.hero.root.visible, d: r, cam: c.toArray() })
      }
    }
    return data
  })
  const blocked = [],
    hits = []
  for (const {
    name,
    i,
    x,
    z,
    eye,
    shown,
    d,
    cam: [X, Y, Z],
  } of rows) {
    if (!i && (!shown || d < 1.23)) blocked.push(name)
    const n = Math.max(1, Math.ceil(d / 0.061))
    for (let j = 1; j <= n; j++) {
      const p = j / n
      const q = [x + (X - x) * p, z + (Z - z) * p, eye + (Y - eye) * p]
      if (cameraInsideWall(...q)) {
        hits.push([name, i, ...q.map((v) => +v.toFixed(3))])
        break
      }
    }
  }
  console.log(
    rows.length,
    'directions at',
    rows.length / 16,
    'points;',
    blocked.length,
    'obscured arrivals;',
    hits.length,
    'intersections'
  )
  fs.writeFileSync('.cache/shoulder.json', JSON.stringify({ rows, hits, blocked }))
  if (blocked.length || hits.length) console.log('samples', blocked.slice(0, 7), hits.slice(0, 6))
  for (const [name, shot] of [
    ['演播厅主播席', 'tvDesk'],
    ['导播台', 'liveVideo'],
    ['第三食堂', 'living3'],
    ['至善园学生活动中心', 'living4'],
    ['钢琴练习室 5', 'piano'],
    ['B625 会议室', 'chem625'],
    ['北院十楼展廊', 'chem10'],
    ['南院五楼展廊', 'chem5'],
    ['超算五层天文展廊', 'astro'],
    ['电子信息四楼展示廊', 'electro'],
    ['科研广场日晷', 'sun'],
    ['东田径场风雨跑道', 'track'],
    ['102 教材中心', 'textbooks'],
    ['田径场 101 服务窗', 'sportoffice'],
    ['室内百米起点', 'start100'],
    ['跆拳道室', 'dojo'],
    ['东田径场观景台', 'trackView'],
    ['樱园4号C座门厅', 'geoLobbyC'],
    ['樱园4号B座西厅', 'geoLobbyB'],
    ['C401 研究生工作室', 'geoC401'],
    ['C406 室', 'geoC406'],
    ['B204 会议室', 'geoB204'],
    ['B210 会议室', 'geoB210'],
    ['东校园沙盘', 'geoModel'],
    ['A208 专业绘图室', 'geoDraw'],
    ['地貌陈列室', 'geoExhibit'],
    ['B座城市模型室', 'geoLandscape'],
    ['地图资料室', 'geoBooks'],
    ['地理学院C座弧廊口', 'geoArchC'],
    ['地理学院A座弧廊口', 'geoArchA'],
    ['计算机学院南楼门厅', 'riverB'],
    ['法学院门厅', 'riverA'],
    ['心理学系门厅', 'riverC'],
    ['C305 报告厅', 'riverTalk'],
    ['C305 讲台', 'riverStage'],
    ['D509 室', 'riverD'],
    ['D509 讲台', 'riverLectern'],
    ['南学院楼3楼东连廊', 'riverEast'],
    ['南学院楼4楼西连廊', 'riverWest'],
    ['南学院楼北廊', 'riverNorth'],
    ['南学院楼南廊', 'riverSouth'],
    ['法学院4楼西廊', 'riverLaw'],
    ['超算中心大堂', 'lan5hall'],
    ['天河二号观景窗', 'lan5tianhe'],
    ['天河星逸观景窗', 'lan5xingyi'],
    ['超算模型展台', 'lan5model'],
    ['超算中心一楼会议室', 'lan5meet'],
    ['兰园5号连廊', 'lan5link'],
    ['兰园5号B座门厅', 'lan5b'],
    ['光电展示厅', 'lan5physics'],
    ['行政 A 座大堂', 'admin'],
    ['行政中心内庭', 'admin-garden'],
    ['A301 会议室', 'admin-301'],
    ['B102 多功能厅', 'admin-102'],
    ['B102 舞台', 'admin-speak'],
    ['B102 观众席', 'admin-watch'],
    ['B101 讲学厅', 'admin-talk'],
    ['B201 会议室', 'admin-201'],
    ['B202 会议室', 'admin-202'],
    ['行政楼餐厅一楼', 'admin-meal'],
    ['行政楼餐厅二楼', 'admin-glass'],
    ['行政中心3楼西连廊', 'admin-bridge'],
    ['A101 教室', 'class'],
    ['化材楼中庭', 'xiao'],
    ['第一食堂', 'meal'],
    ['游泳馆池畔', 'pool'],
    ['北楼 C 座内庭', 'northgarden'],
    ['南楼 BC 观景廊', 'southview'],
    ['B404 会议室', 'southconference'],
    ['校园快递服务中心', 'mail'],
    ['校园书店', 'books'],
    ['校园咖啡', 'cafe'],
    ['临窗长桌', 'table'],
    ['社团展示廊', 'exhibit'],
    ['301 室门外', 'counsel'],
    ['门诊部大厅', 'clinic'],
    ['门诊楼二层', 'clinic2'],
    ['B101 报告厅', 'chem-stage'],
    ['B101 观众席', 'chem-row'],
    ['B303 观众席', 'chem-rear'],
    ['A202 会议室', 'chem-a'],
    ['B407-409 讲学厅', 'chem-b'],
    ['B413 会议室', 'chem-c'],
    ['106 讲学厅', 'stage'],
    ['106 厅舞台', 'speaker'],
    ['兰园6号六楼眺台', 'tower'],
    ['229 报告厅', 'tier'],
    ['358C 讨论室', 'discuss'],
    ['兰园1号三层连廊', 'lanlink'],
    ['兰园1号B座内院', 'lancourt'],
    ['双阶花园', 'lansquare'],
    ['兰园3号广场门厅', 'lanscience'],
  ]) {
    const jpg = await page.evaluate((name) => {
      const { world, s, ui } = qa
      const { x, z, angle, alt } = ui.map.places.find((p) => p.name === name)
      Object.assign(s, { x, z, angle, body: angle, alt, cam: 0, yaw: 0, pitch: 0 })
      for (let i = 0; i < 3; i++) world.paint(s, 0.016, i === 0)
      return world.renderer.domElement.toDataURL('image/jpeg', 0.953).split(',')[1]
    }, name)
    fs.writeFileSync(dir + '/shoulder-' + shot + '.jpg', Buffer.from(jpg, 'base64'))
  }
  assert.ok(!blocked.length && !hits.length)
})
