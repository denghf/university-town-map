import layout from '../../data/south-science.json' with { type: 'json' }
import campus from '../../data/sysu.json' with { type: 'json' }
import { indoorPlan, contains } from './indoorPlan.js'
const { abs } = Math
const envelopes = campus.buildings.filter((q) => +q.id >= 1388478304 && +q.id <= 1388478308)
export const southFixtures = layout.levels.map(() => [])
for (const q of layout.rooms) {
  const { x, z, w, d, k, kind } = q
  const item = (type, u, v, a, b, h) => southFixtures[k].push({ q, type, x: x + u, z: z + v, w: a, d: b, h })
  const t = -d / 2,
    b = d / 2
  const gap = -6.762
  for (const [l, r] of [
    [t, gap - 1.061],
    [gap + 1.061, b],
  ])
    item('partition', 0, (l + r) / 2, 0.255, r - l, 4.22)
  if (kind === 'meeting') item('desk', w / 2, 0, 3.777, 10.11, 1.461)
  else if (kind === 'tables') {
    for (let j = -1; j <= 1; j++) item('desk', w / 2, j * 3.727, 4.343, 2.869, 1.464)
  } else if (kind === 'books') {
    for (const a of [-1, 1]) item('shelves', w / 2 + a * 1.789, 0, 0.846, 10.579, 2.234)
  } else {
    for (let j = -1; j <= 1; j++) item(kind, w / 2, j * 3.78, 4.353, 2.189, 2.616)
  }
}
export const southVenue = indoorPlan(layout, {
  title: '南实验楼',
  match: (p) => p.floor && p.building?.startsWith('筱园4号'),
  near: (x, z) => x > -1016 && x < -826 && z > -3534 && z < -3405,
  inside: (x, z) => envelopes.some((q) => contains(q.p, x + layout.x, z + layout.z)),
  room: (i, x, z) => {
    const special = layout.rooms.find(
      (q) => q.k === i && x > q.x && x < q.x + q.w && abs(z - q.z) < q.d * 0.5
    )
    if (special) return special.name
    if (i === 3 && x < 9.84 && x > -9.84 && z > 21.811 && z < 35.622) return '筱园4号 · B404 会议室'
    if (x > 26 && z > 0.116 && z < 21.827) return '南实验楼 · AB 走廊'
    if (x < -7.8 && z > 41.741 && z < 63.317) return '南实验楼 · BC 走廊'
    return '南实验楼 ' + (z > 52 ? 'C' : z > 10 ? 'B' : 'A') + ' 座 · ' + (i + 1) + 'F'
  },
  blocked: (i, x, z, pad, y) => {
    if (
      southFixtures[i].some(
        (q) => q.h > y && abs(q.x - x) < q.w * 0.5 + pad && abs(q.z - z) < q.d * 0.5 + pad
      )
    )
      return true
    if (i !== 3 || x < -10.103 || x > 10.615 || z < 21.832 || z > 35.829) return false
    if (abs(x - 9.81) < 0.25 + pad && abs(z - 32.119) > 1.37 - pad) return true
    if (y < 2.039 && abs(x + 0.562) < 5.218 + pad && abs(z - 28.751) < 2.126 + pad) return true
    return x < -8.725 + pad
  },
  drawFurniture: (i, c, area) => {
    for (const q of southFixtures[i])
      area(q.x - q.w * 0.5, q.z - q.d * 0.5, q.w, q.d, q.type === 'partition' ? '#a78467' : '#688d7f')
    if (i !== 3) return
    area(-5.776, 26.607, 10.438, 4.252, '#af855d')
    area(-9.71, 24.03, 0.6, 8.981, '#568d92')
  },
})
// Preserve the direct lifts of the floor map at the two existing
// entrances even though nearby annexes now also have indoor points.
southVenue.stack.landing = (point, k) => {
  if (k === 4 && point.name === '南楼 B 座东厅') return 'B404 会议室'
  if (k === 1 && point.name === '南楼 BC 观景廊') return '南楼 B 座门厅'
}
