import site from '../../data/conference.json' with { type: 'json' }
import { contains, indoorPlan } from './indoorPlan.js'
import { multiHall as hall } from './civicBowl.js'

const {
  h,
  court: { p: court },
  cafe,
  x: X,
  z: Z,
} = site
const { PI, cos, sin, abs, round, hypot } = Math
const A = '行政会议中心A座',
  B = '行政会议中心B座'
const near = (x, z) => x > X - 53.9 && x < X + 14.07 && z > Z - 93 && z < Z + 40.2
const inside = (x, z) => x > -53.1 && x < 13.22 && z > -91.7 && z < 39.5
export const civicBeds = [
  [-19.318, -71.788, 9.32, 6.928],
  [-3.332, -72.51, 8.924, 9.027],
  [-19.667, -58.637, 9.63, 6.737],
]
export const boardRooms = [
  {
    i: 2,
    x: -19.744,
    z: -46.333,
    width: 10.348,
    depth: 2.313,
    side: 17,
    ends: 3,
    a: 0,
    id: 'A301',
    color: 0x4e5d47,
  },
  {
    i: 1,
    x: 6.856,
    z: 30.33,
    width: 10.813,
    depth: 2.872,
    side: 16,
    ends: 4,
    a: PI * 0.5,
    id: 'B201',
    color: 0x764831,
  },
  {
    i: 1,
    x: -45.237,
    z: -5.646,
    width: 3.869,
    depth: 1.658,
    side: 4,
    ends: 1,
    a: 0,
    id: 'B202',
    color: 0x564039,
  },
]
export const cafeTables = [],
  cafeCounters = []
const angle = (i) => i * cafe.step
for (const n of [
  12.343, 14.31, 16.277, 21.78, 23.705, 25.63, 27.555, 29.48, 31.405, 33.33, 35.255, 37.18, 39.105,
]) {
  const a = angle(n)
  cafeTables.push([-37.576 * cos(a), 37.576 * sin(a), a - PI / 2])
}
for (const n of [13, 16, 19, 22, 25, 28, 31, 34, 37]) {
  const a = angle(n)
  cafeCounters.push([-32.44 * cos(a), 32.44 * sin(a), a - PI / 2])
}
export const b101 = { x: 6.865, first: 23.736, spacing: 0.591, gap: 0.941, n: 10, run: 0.966 }
const decorations = []
for (const d of boardRooms)
  decorations.push([d.i, d.x, d.z, d.width + 1.64, d.depth + 1.62, 1.241, d.a, '#856949'])
for (const i of [0, 1]) {
  for (const [x, z, a] of cafeTables) decorations.push([i, x, z, 1.421, 2.186, 1.131, a, '#af844c'])
  for (const [x, z, a] of cafeCounters) decorations.push([i, x, z, 3.677, 1.525, 1.698, a, '#79948a'])
}
for (const s of [-1, 1])
  decorations.push([
    0,
    b101.x + (b101.gap + b101.spacing * 2.5) * s,
    b101.first + b101.run * 4.5,
    5 * b101.spacing,
    9.361,
    1.276,
    0,
    '#8f7462',
  ])
decorations.push([0, b101.x, 35.568, 2.147, 0.927, 1.557, 0, '#7d4334'])
// Benches outside the lecture halls, and in the glazed gallery.
for (let i = 0; i < 5; i++) {
  for (const x of [-36.623, -41.249, -45.875])
    decorations.push([i, x, -54.276, 2.742, 0.777, 1.091, 0, '#509289', 'bench'])
  for (const x of [-22.91, -16.899, -10.888, -4.877])
    decorations.push([i, x, -88.025, 3.312, 0.779, 1.092, 0, '#509289', 'bench'])
  if (i > 0)
    for (const z of [-39.09, -29.243, -20.474, -11.692])
      decorations.push([i, 7.018, z, 2.854, 0.686, 1.014, PI * 0.5, '#5b9079', 'bench'])
}
export const civicFurniture = decorations.map(([i, x, z, w, d, h, a, tint, type]) => ({
  i,
  x,
  z,
  w,
  d,
  h,
  a,
  c: cos(a),
  s: sin(a),
  tint,
  type,
}))
const catalog = site.levels.map((_, i) => civicFurniture.filter((p) => p.i === i))
function obstacle(i, x, z, pad, y) {
  return catalog[i].some(
    (q) =>
      y < q.h + pad &&
      abs((x - q.x) * q.c - (z - q.z) * q.s) < q.w * 0.5 + pad &&
      abs((x - q.x) * q.s + (z - q.z) * q.c) < q.d * 0.5 + pad
  )
}
const cafeZone = (x, z) => x < 0.661 && z > -0.248 && hypot(x, z) > 31.165 && hypot(x, z) < 39.88
function room(i, x, z) {
  if (z < -42.15) {
    if (!i && x > 3.278 && z > -68.817) return '行政 A 座大堂'
    if (i === 2 && x > -27.226 && x < -11.135 && z > -49.425) return 'A301 会议室'
    return '行政 A 座 · ' + (i + 1) + ' 楼' + (x < -35 ? '西窗' : '回廊')
  }
  if (z < -13.393 && i) return '行政中心 · ' + (i + 1) + ' 楼' + (x < 0 ? '西' : '东') + '连廊'
  if (cafeZone(x, z)) return '行政楼餐厅' + (i ? '二楼' : '一楼')
  if (x > 0 && z > 20.348) return i ? 'B201 会议室' : 'B101 讲学厅'
  if (i === 1 && x < -39.072) return 'B202 会议室'
  return '行政 B 座 · ' + (i + 1) + ' 楼' + (x > 0 ? '东厅' : '西厅')
}
function drawFurniture(i, c, area) {
  if (i === 0) {
    c.fillStyle = '#c1d4a1'
    c.beginPath()
    for (const p of court) c.lineTo(...p)
    c.closePath()
    c.fill()
    area(-26.72, -66.896, 30.327, 2.842, '#efdeba')
    for (const [x, z, w, d] of civicBeds) area(x - w * 0.5, z - d * 0.5, w, d, '#69a779')
    hall.draw(c, area)
  }
  for (const q of catalog[i]) {
    c.save()
    c.translate(q.x, q.z)
    c.rotate(-q.a)
    area(-q.w * 0.5, -q.d * 0.5, q.w, q.d, q.tint)
    c.restore()
  }
}
const base = indoorPlan(site, {
  title: '行政中心',
  room,
  match: (p) => p.floor && (p.building === A || p.building === B),
  near,
  inside,
  blocked: obstacle,
  drawFurniture,
})
base.stack.level = (y, s) => (s && hall.sample(s.x - X, s.z - Z, y, 0) !== undefined ? 1 : 1 + round(y / h))
const paths = [...base.paths, ...hall.paths]
const rooms = [...base.rooms, ...hall.rooms]
const stairs = [...base.stairs, ...hall.steps]
const isBed = (a, b, pad) =>
  civicBeds.some(([x, z, w, d]) => abs(a - x) < w * 0.5 + pad && abs(b - z) < d * 0.5 + pad)
function floor(x, z, alt = 0) {
  if (!near(x, z)) return
  const a = x - X,
    b = z - Z
  if (alt < 3.347) {
    const m = hall.sample(a, b, alt, 0.278)
    if (m !== undefined) return m
    if (b < -52 && contains(court, a, b)) return alt > 0.461 || isBed(a, b, 0.278) ? null : 0
  }
  return base.floor(x, z, alt)
}
function eye(x, z, y) {
  if (!near(x, z)) return false
  const u = x - X,
    v = z - Z
  const m = hall.sample(u, v, 0, 0.125, y)
  if (m !== undefined) return m === null || m === true
  if (v < -52 && contains(court, u, v) && y < 2.596 && isBed(u, v, 0.124)) return true
  return base.eye(x, z, y)
}
function name(x, z, y) {
  if (!near(x, z)) return
  const u = x - X,
    v = z - Z
  if (y < 3.41 && hall.sample(u, v, y, 0.015) !== undefined) return '行政 B 座 · B102 多功能厅'
  if (contains(court, u, v)) return
  return base.name(x, z, y)
}
const cafeStack = {
  title: '行政楼餐厅',
  num: 2,
  h,
  match: (p) => p.dining && p.building === B,
  inside: (x, z) => near(x, z) && cafeZone(x - X, z - Z),
}
export function civicStack(x, z) {
  if (!near(x, z)) return
  if (cafeStack.inside(x, z)) return cafeStack
  return base.stack.inside(x, z) &&
    site.levels.some(
      (q, i) =>
        q.slabs.some((t) => contains(t.p, x - X, z - Z)) ||
        (!i && hall.sample(x - X, z - Z, 0, 0) !== undefined)
    )
    ? base.stack
    : null
}
export const civicVenue = { ...base, secondStack: cafeStack, paths, rooms, floor, eye, name, stairs }
