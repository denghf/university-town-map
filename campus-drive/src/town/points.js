import {
  survey,
  channel,
  eastRoom,
  onLine,
  north,
  belongs,
  inside,
  roadY,
  gateX,
  gateZ,
  statue,
} from '../sysu/geo.js'
import { dockSpot, dockTitle, parking } from '../sysu/landingPlan.js'
import { rooms } from '../sysu/rooms.js'
import { cityPlaces } from '../cityPlaces.js'
import region from '../regionData.js'
import { stops, delta } from '../navigation.js'
import { pads } from '../flight/routes.js'

const { PI, atan2, sin, cos, hypot, abs } = Math
// Cars stop at a real path entrance. Guidance continues to the
// summit after the driver gets out, including the local ascent.
const approaches = [
  [-1053.04, -3385.67, 1.416],
  [-874.41, -3657.81, -0.664],
  [-762.15, -3052.225, -0.746],
  [-692.48, -3953.64, -1.964],
]
const banks = [
  ['谷河水杉径', [-739.047, -3730.795, 1.082], [-770.68, -3761.04, 0.907], '谷河北岸 秋色 水杉林 跨河步道'],
  ['北学院楼石板路', [-717.457, -3896.458, -1.129], [-791.31, -3930.11, -1.848], '樱园1号 北面 湖岸 水杉林'],
  ['谷河观景弯', [-665.543, -3787.474, 0.319], [-692.713, -3822.065, 0.905], '湖 水杉 河湾 拍照'],
  ['谷河北岸桥头', [-827.157, -3671.133, 1.183], [-866.59, -3647.84, 2.479], '码头对岸 桥头 水杉 石板路'],
]
const main = [
  [
    '北门牌坊',
    gateX,
    gateZ,
    [-514.89, -4177.2, PI],
    [gateX, -4184, PI],
    '中山大学 中大 东校园 正门 北校门 逸仙大道',
  ],
  ...survey.portals.map((p) => {
    const a = p.booth ? 0 : p.a
    const pose = (dist) => [p.x - dist * sin(a), p.z - dist * cos(a), atan2(sin(a), -cos(a))]
    return [p.name, p.x, p.z, p.booth ? null : pose(8.2), pose(7.7), p.alias]
  }),
  ['东校园图书馆', -489.72, -3698, [-489, -3754, PI], [-498, -3745, PI], '图书馆大堂 楼梯'],
  ['孙中山铜像', ...statue, null, [-489.67, -3949, PI], '中轴草坪'],
  ...'ABCDE'.split('').map((c) => ['公共教学楼' + c + '座', -410, -3900]),
  ['行政会议中心A座', -546, -3886],
  ['行政会议中心B座', -596, -3836],
  ['国家超级计算广州中心', -258, -4041],
  ['化学材料综合楼', -252, -3799],
  ...survey.woods.map(({ name, x, z, look }, i) => [
    name,
    x,
    z,
    approaches[i],
    [x, z, look + [0.274, -0.322, 0.291, 0.31][i]],
    ['回望林 月影坡环径 山顶', '落雁台南径 山顶', '明德园 冕山中径 山顶', '北望山东径 北望山南径 山顶'][i],
  ]),
  ['校训石', -917.313, -3647.281, approaches[1], [-914.469, -3644.188, -1.087], '落雁台南侧 校训'],
  [dockTitle, dockSpot[0], dockSpot[1], parking, dockSpot, '传设学院 龙舟 码头 石板路'],
  ['西侧水岸', -723.48, -3797.9, null, [-723.48, -3797.9, 0.97], '湖 桥'],
  ...banks.map(([name, spot, car, alias]) => [name, spot[0], spot[1], car, spot, alias]),
  ['体育馆', -490, -3504, null, [-489.88, -3566, PI], '主场 篮球馆'],
  ['综合训练馆', -667, -3518, null, [-667.4, -3558, PI], '游泳馆 泳池 泳道 游泳场'],
  ['东田径场', -301, -3540, null, [-341, -3541, 1.57], '天然草坪足球场 田径场'],
  ['东田径场看台', -369.67, -3540.72, null, [-375.816, -3540.72, 1.57], '体育场看台 风雨跑道'],
  ['西田径场', -798, -3361, null, [-770, -3361, -1.57]],
  ...'ABCD'.split('').map((c) => ['樱园1号' + c + '座', -755, -3864]),
  ['筱园2号A座', -644, -3680],
  ['筱园2号B座', -681, -3642],
  ['筱园2号C座', -726, -3607],
  ['筱园3号', -798, -3562],
  ...'ABC'.split('').map((c) => ['筱园4号' + c + '座', -900, -3500]),
  ['兰园1号A座', -363, -4197],
  ['兰园1号B座', -254, -4232],
  ['兰园2号', -133, -4204],
  ['兰园3号', -80, -4117],
  ['兰园3号附楼', -126.83, -4148.61, null, null, '微纳楼 生命楼 科研广场 大台阶'],
  ['兰园4号', -146.48, -4028.55],
  ['兰园5号B座', -373.01, -4143.89],
  ['兰园6号', -622.2, -4071.06],
  ['樱园2号', -1006, -3682],
  ...'ABC'.split('').map((c) => ['樱园3号' + c + '座', -1000, -3600]),
  ['樱园4号A座', -1086, -3386],
  ['樱园4号B座', -1147, -3399, [-1071.02, -3398.192, 0.074], null, '地理学院 工学院 钟楼'],
  ['樱园4号C座', -1146, -3346],
  [
    '研究生公寓（在建）',
    -628.31,
    -2905.23,
    null,
    [-628.31, -2905.23, -1.12],
    '项目工地 慎思园 研究生公寓 新宿舍',
  ],
  ['人行天桥', -593, -3350, null, [-575.9, -3399.24, -1.973], '中环 跨街'],
  [
    '中环路下穿通道',
    -844.1,
    -3161.55,
    [...channel(-2.71, -15).slice(0, 2), 2.378],
    [...channel(-4.86, -15).slice(0, 2), 2.378],
    '隧道',
  ],
  ['学生活动中心', -758, -3162],
  ['校医院门诊部', -688, -3200],
  ['北餐厅楼', -605, -3039],
  ['南餐厅楼', -578, -2901],
  ...survey.buildings
    .filter((q) => q.kind === 'dorm')
    .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN', { numeric: true }))
    .map((q) => [
      q.name,
      ...q.c,
      null,
      null,
      q.name.replace('号楼', '栋') +
        ' 宿舍 ' +
        (q.floors === 11 ? '教师公寓' : q.name[0] === '格' ? '研究生宿舍' : '学生公寓'),
    ]),
]
const places = [],
  keys = new Set()
function add(p) {
  p.key = places.length
  places.push(p)
}
for (const [name, X, Z, car, foot, alias] of main) {
  const b = survey.buildings.find((q) => q.name === name),
    [x, z] = b && b.kind !== 'library' ? b.c : [X, Z]
  add({
    name,
    x,
    z,
    car,
    foot: foot || b?.entry?.foot,
    alias: [alias, b?.alias].filter(Boolean).join(' '),
    b,
    area: 'sysu',
    major: b?.kind !== 'dorm',
  })
  const place = places.at(-1)
  const grove = survey.woods.find((q) => q.name === name)
  if (grove) {
    place.alt = grove.h
    place.hill = true
  }
  if (name === '校训石' || name === dockTitle || banks.some((q) => q[0] === name)) place.outdoor = true
  if (name === '中环路下穿通道') place.alt = -survey.crossing.depth
  for (const room of rooms)
    if (room.building === name) {
      const { x, z, angle } = room
      add({
        ...room,
        area: 'sysu',
        inner: true,
        foot: [x, z, angle],
        car: room.car || place.car,
        alias: (room.outdoor ? '' : '室内 ') + room.alias,
      })
    }
  keys.add(name)
}
for (const p of pads.slice(0, 3))
  add({ ...p, name: p.name + '停机坪', alias: '直升机', area: 'sysu', pad: true })
for (const b of survey.buildings
  .filter((b) => b.name && b.kind !== 'link' && !keys.has(b.name))
  .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN', { numeric: true }))) {
  add({
    area: 'sysu',
    name: b.name,
    x: b.c[0],
    z: b.c[1],
    foot: b.entry?.foot,
    alias: (b.alias || '') + (b.kind === 'dorm' ? ' 宿舍' : ''),
    b,
  })
}
for (const [name, x, z, note, angle] of stops)
  add({
    area: 'gdut',
    name,
    alias: '广工 广东工业大学 ' + note,
    x,
    z,
    car: [x, z, angle],
    foot: [x, z, angle],
    major: true,
  })
for (const q of cityPlaces)
  add({
    ...q,
    alias: q.short + ' ' + q.note,
    area: 'town',
    major: true,
    car: [q.x, q.z, q.angle],
    foot: [q.x, q.z, q.angle],
  })
export { places }
export const northEntrance = places.find((p) => p.name === '北门牌坊' && p.area === 'sysu')
export const meters = (d) => (d >= 1000 ? (d / 1000).toFixed(2) + ' 公里' : Math.round(d) + ' 米')
export const distance = (p, s) => hypot(p.x - s.x, p.z - s.z)
export function district(data, x, z) {
  if (
    belongs(x, z) ||
    (north(x, z) &&
      ((abs(x + 490) < 55 && z < -4120 && z > -4210) ||
        survey.portals.some((p) => hypot(p.x - x, p.z - z) < 11)))
  )
    return 'sysu'
  if (z > -1450 && data.outline.some((q) => inside(q.p, x, z))) return 'gdut'
  return 'town'
}
export const labels = { sysu: '中山大学 · 东校园', gdut: '广东工业大学', town: '广州大学城' }
export function here(data, s) {
  const area = district(data, s.x, s.z)
  if (s.alt < -0.72 && s.z < -3000 && s.z > -3267 && s.x < -745) return ['sysu', '中环路下穿通道']
  let best = Infinity,
    name = ''
  for (const p of places) {
    if (p.area !== area || p.pad || p.code || p.inner) continue
    const d = distance(p, s)
    if (d < best) {
      best = d
      name = p.name
    }
  }
  if (area === 'sysu') {
    const room = !s.flight && eastRoom(s.x, s.z, s.alt)
    if (room) return [area, room]
    if (best < 32) return [area, name]
    for (const q of survey.streets)
      if (q.name && onLine(s.x, s.z, q.p).d < q.w * 0.5 + 2) return [area, q.name]
    if (abs(s.x + 490) < 38 && s.z < -3730 && s.z > -4155) return [area, '中轴草坪']
    return [area, best < 95 ? name + '附近' : s.z < -3220 ? '教学科研区' : '生活区']
  }
  if (area === 'town') return [area, best < 130 ? name + '附近' : s.flight ? '小谷围岛上空' : '小谷围岛']
  return [area, best < 32 ? name : s.flight ? '大学城校区' : s.street]
}
export function destinations({ game, walk, data, air }) {
  const { s, solid } = game
  const roads = [
    ...data.roads,
    ...survey.streets,
    ...region.roads
      .filter(([w, h]) => w >= 4 && !h)
      .map(([w, _, p]) => ({
        w,
        p: Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i], p[2 * i + 1]]),
      })),
  ]
  function valid(x, z, angle, foot, level) {
    const alt = level ?? roadY(x, z, 0)
    const r = foot ? 0.32 : 1.5
    if (
      solid.transit?.(x, z, r, alt) ||
      solid.traffic?.(x, z, r, alt) ||
      solid.parked?.(x, z, r, alt, s.vehicle) ||
      solid.aircraft?.(x, z, r, alt)
    )
      return null
    if (foot) {
      const y = walk.ground(x, z, alt)
      if (y === null) return null
      return { x, z, angle, alt: y }
    }
    if (game.footprint(x, z, angle, alt, s.vehicle, true)) return null
    if (game.footprint(x + sin(angle) * 2.4, z - cos(angle) * 2.4, angle, alt, s.vehicle, true)) return null
    return { x, z, angle, alt }
  }
  function resolve(p, foot = s.walking, heading) {
    const fixed = foot ? p.foot : p.car
    if (fixed) {
      const q = valid(...fixed, foot, foot || (p.alt < 0 && !p.dock) ? p.alt : undefined)
      if (q) return q
    }
    const { x, z } = p
    if (foot && p.b) {
      const a = p.b.p,
        candidates = []
      for (let i = 0; i < a.length; i++) {
        const [X, Z] = a[i],
          [u, v] = a[(i + 1) % a.length],
          d = hypot(u - X, v - Z)
        if (d < 1) continue
        for (const k of [-1, 1]) {
          const angle = atan2(k * (Z - v), k * (X - u))
          candidates.push({ x: (X + u) / 2 - 7 * sin(angle), z: (Z + v) / 2 + 7 * cos(angle), angle, d })
        }
      }
      for (const candidate of candidates.sort((a, b) => b.d - a.d)) {
        const { x, z, angle } = candidate
        if (inside(p.b.p, x, z)) continue
        const q = valid(x, z, angle, true)
        if (q && valid(x - 2 * sin(angle), z + 2 * cos(angle), angle, true)) return q
      }
    }
    if (foot)
      for (let r = 0; r < 40; r += 2)
        for (let i = 0; i < 12; i++) {
          const a = (i * PI) / 6,
            q = valid(x - r * sin(a), z + r * cos(a), a, true)
          if (q) return q
        }
    const line = []
    for (const road of roads) {
      if (road.w < 3.4) continue
      const q = onLine(x, z, road.p)
      if (!q || q.d > 450) continue
      if (heading != null && abs(delta(q.angle, heading)) > PI / 2) q.angle += PI
      line.push(q)
    }
    line.sort((a, b) => a.d - b.d)
    for (const t of line) {
      for (const l of [0, 4, -4, 8, -8, 12, -12]) {
        const X = t.x + sin(t.angle) * l,
          Z = t.z - cos(t.angle) * l
        if (game.free.surface(X, Z) !== 0) continue
        const q = valid(X, Z, foot ? atan2(x - X, Z - z) : t.angle, foot)
        if (q) return q
      }
    }
    return null
  }
  function move(p, reset = false) {
    if (s.flight) {
      air.place([p.x, p.z - 45, 85, p.name, PI])
      return true
    }
    const q = resolve(p, s.walking, reset ? s.angle : null)
    if (!q) return false
    walk.idle()
    Object.assign(s, q, { body: q.angle, cam: 0 })
    game.free.drop = 0
    game.refresh()
    game.tip(reset ? '已回到道路' : p.name + '附近', 1600)
    return true
  }
  return { valid, resolve, move }
}
