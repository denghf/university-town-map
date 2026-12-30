import data from '../../data/riverside.json' with { type: 'json' }
import { frame } from './hallPlan.js'
import { contains, indoorPlan } from './indoorPlan.js'
import { lawName, moot } from './lawPlan.js'

const { abs, sin, cos } = Math
const { x: X, z: Z, river } = data
const edge = frame(river.x, river.z, river.a)
const near = (x, z) => x > X - 79 && x < X + 74 && z > Z - 54 && z < Z + 55
const inside = (x, z) => x < 73.6 && x > -77.3 && z > -49.8 && z < 54.9
const stacks = ['筱园2号A座', '筱园2号B座', '筱园2号C座']
export const riverHall = [
  {
    i: 2,
    x: -45.193,
    z: 35.016,
    rows: 12,
    each: 4,
    spacing: 0.645,
    first: 48.013,
    run: 1.213,
    name: 'C305 报告厅',
    faculty: '心理学系',
  },
  {
    i: 4,
    x: 0,
    z: 0,
    rows: 8,
    each: 3,
    spacing: 0.856,
    first: 49.528,
    run: 1.667,
    name: 'D509 室',
    faculty: '计算机学院',
  },
]
const objects = []
function add(i, x, z, w, d, h, name, a = 0, tone = 0x8d6a45) {
  objects.push({ i, x, z, w, d, h, name, a, c: cos(a), s: sin(a), tone })
}
for (const t of riverHall) {
  const size = t.each * t.spacing
  for (const k of [-1, 1]) {
    const x = t.x + t.first + (t.rows - 1) * t.run * 0.5
    add(
      t.i,
      x,
      t.z + 12.18 + k * (1.09 + size * 0.5),
      (t.rows - 1) * t.run + 1.015,
      size + 0.113,
      1.262,
      'audience',
      0,
      0x547a91
    )
  }
  for (const k of [-1, 1]) add(t.i, t.x + 42.257, t.z + 12.181 + k * 2.842, 0.391, 2.712, 2.397, 'jamb')
  add(t.i, t.x + 67.346, t.z + 10.516, 1.086, 1.304, 1.308, 'lectern')
  add(t.i, t.x + 71.054, t.z + 12.18, 2.643, 8.51, 2.888, 'screen')
}
for (let i = 0; i < 5; i++) {
  for (const [index, [x, z]] of [
    [0, [0, 0]],
    [1, [-45.193, 35.016]],
  ]) {
    if (!riverHall.some((t) => t.i === i && t.x === x)) {
      for (const a of [45.74, 54.171, 62.602]) {
        add(i, x + a, z + 12.409, 5.627, 2.51, 1.641, 'study', 0, index ? 0x9e7753 : 0x337274)
      }
    }
    for (const a of [18.592, 24.388, 30.184]) {
      add(i, x + a, z + 12.986, 3.606, 0.713, 0.948, 'seat', 0, 0xad6f4f)
    }
    const offset = index ? 113.972 : 56.77
    for (const side of [-1, 1]) {
      const [a, b] = edge.at(offset + side * 4.863, index ? -3.167 : -3.659)
      add(i, a, b, 1.182, 1.206, 2.031, 'leaf', -river.a, 0x4d7c48)
    }
    for (const [k, v] of [
      [36.105, 12.237],
      [26.529, 12.237],
      [17.743, 12.237],
    ]) {
      if (!index) continue
      const [a, b] = edge.at(k + 57.301, -v)
      add(i, a, b, 6.321, 1.046, 2.146, 'psych', -river.a, 0x708b60)
    }
  }
}
export const riverObjects = objects
export const riverFrame = edge
const items = data.levels.map((q, i) => objects.filter((t) => t.i === i))
function blocked(i, x, z, pad, y) {
  return items[i].some((t) => {
    if (y >= t.h + pad) return false
    const u = abs((x - t.x) * t.c - (z - t.z) * t.s),
      v = abs((x - t.x) * t.s + (z - t.z) * t.c)
    if (u >= t.w * 0.5 + pad || v >= t.d * 0.5 + pad) return false
    if (t.name !== 'study') return true
    // Tall posts run only along the central partition. The backs of the
    // chairs and the desk edge need independent clearance on either side.
    if (y < 0.848 + pad && v < 0.719 + pad) return true
    if (y < 0.932 + pad && abs(v - 1.009) < 0.258 + pad) return true
    if (v < 0.045 + pad && y < 1.237 + pad) return true
    const along = abs(u - 1.076 * Math.min(2, Math.round(u / 1.076)))
    return y > 1.137 - pad && along < 0.369 + pad && v < 0.164 + pad
  })
}
function room(i, x, z) {
  const [u, d] = edge.local(x, z)
  if (i && abs(x - 37.063) < 1.937 && z < 7.56 && z > -24.1) return '南学院楼 · 东连廊'
  if (i && abs(x + 8.092) < 1.621 && z < 42.68 && z > 14.53) return '南学院楼 · 西连廊'
  if (d < 16.511 && u > 6 && u < 50) return '南学院楼 · 河景北廊'
  if (d < 16.716 && u > 63.326 && u < 108) return '南学院楼 · 河景南廊'
  if (d < 16 && u > 48 && u < 65) return '计算机学院南楼 · ' + (i + 1) + 'F 门厅'
  if (d < 16 && u > 106) return '心理学系 · ' + (i + 1) + 'F 门厅'
  if (z < -23.86) return '法学院 · ' + (i + 1) + 'F'
  if (z > 29.694) return i === 2 && x > -6.118 ? '心理学系 · C305 报告厅' : '心理学系 · ' + (i + 1) + 'F 回廊'
  return i === 4 && x > 39.025 ? '计算机学院 · D509 室' : '计算机南楼 · ' + (i + 1) + 'F 回廊'
}
function drawFurniture(i, c, area) {
  for (const q of items[i]) {
    c.save()
    c.translate(q.x, q.z)
    c.rotate(-q.a)
    const tint = '#' + q.tone.toString(16).padStart(6, '0')
    if (q.name === 'audience') {
      const rows = riverHall.find((t) => t.i === i).rows
      for (let j = 0; j < rows; j++) area(q.w * (j / rows - 0.5), -q.d * 0.5, (q.w * 0.633) / rows, q.d, tint)
    } else area(-q.w * 0.5, -q.d * 0.5, q.w, q.d, tint)
    c.restore()
  }
}
export const riverVenue = indoorPlan(data, {
  title: '筱园2号',
  room,
  match: (p) => p.floor && stacks.includes(p.building),
  near,
  inside,
  blocked,
  drawFurniture,
})
const { stack } = riverVenue
stack.inside = (x, z) =>
  (near(x, z) && data.levels.some((l) => l.slabs.some((t) => contains(t.p, x - X, z - Z)))) ||
  !!lawName(x, z, 0)
// The raised seating remains in the ground-floor court. Do not assign a
// route to the next atrium level just because it reaches the upper rows.
stack.routeLevel = (x, z, y) => (y <= moot.top + 0.1 && lawName(x, z, y) ? 1 : undefined)
stack.level = (y, s) => (s && stack.routeLevel(s.x, s.z, y)) ?? 1 + Math.round(y / data.h)
