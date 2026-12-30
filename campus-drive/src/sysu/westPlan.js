// The two painted lanes and the science links occupy the same x/z. A
// dedicated height for each public floor keeps bridge and vehicle apart.
import layout from '../../data/west-gallery.json' with { type: 'json' }
import data from '../../data/sysu.json' with { type: 'json' }
import { indoorPlan, contains } from './indoorPlan.js'
const { x: X, z: Z } = layout
const { abs, sin, cos, floor } = Math
const buildings = data.buildings.filter((q) => +q.id >= 1388507274 && +q.id <= 1388507279)
const near = (x, z) => x > X - 109 && x < X + 81 && z > Z - 80 && z < Z + 99
const inside = (u, v) => buildings.some((q) => contains(q.p, u + X, v + Z))
const fittings = layout.levels.map(() => [])
for (const q of layout.rooms) {
  const { k, x, z, a, w, d, kind, entry } = q
  const c = cos(a),
    s = sin(a)
  const item = (key, u, v, b, t, h = 1.537, n = 0) => {
    fittings[k].push({ q, x: x + c * u - s * v, z: z + s * u + c * v, u, v, w: b, d: t, h, c, s, key, n })
  }
  for (const [l, r] of [
    [-w / 2, entry - 1.071],
    [entry + 1.071, w / 2],
  ]) {
    item('frame', (l + r) * 0.5, -d / 2, r - l, 0.208, 4.238)
  }
  const len = w * 0.5 - 3.051
  const num = d < 12 ? 2 : 3
  for (const a of [-1, 1]) {
    const n = floor(len / (kind === 'pc' ? 1.436 : 1.286))
    for (let i = 0; i < num; i++) {
      const v = (i - (num - 1) * 0.5) * (num === 2 ? 3.463 : 3.282)
      item(kind, a * (len * 0.5 + 1.327), v, len, 2.034, 1.753, n)
    }
  }
}
export const northBenches = fittings
export const casework = layout.displays
  .filter((d) => d.kind !== 'waveform')
  .map((d) => {
    const { k, kind, a } = d
    const reach = kind === 'waves' ? 1.792 : kind === 'prism' ? 3.953 : kind === 'spectrum' ? 4.827 : 3.148
    const w = kind === 'waves' ? 3.931 : kind === 'spectrum' ? 3.339 : 4.128
    const c = cos(a),
      s = sin(a)
    const item = {
      k,
      x: d.x + s * reach,
      z: d.z - c * reach,
      c,
      s,
      a,
      w,
      d: 1.163,
      h: 2.259,
      key: kind,
      exhibit: true,
    }
    fittings[k].push(item)
    return item
  })
export const westSeating = []
for (const b of casework)
  if (b.key === 'waves' || b.key === 'magnet') {
    for (const j of [-1, 1]) {
      const u = j * (b.key === 'waves' ? 3.713 : 4.322)
      const dx = b.x + b.c * u - b.s * 2.373,
        dz = b.z + b.s * u + b.c * 2.373
      westSeating.push({ k: b.k, x: dx, z: dz, a: b.a + j * Math.PI * 0.5 })
    }
  }
for (let k = 1; k < 5; k++) westSeating.push({ k, x: -96.37, z: 34.02, a: 0 })
for (const t of westSeating)
  fittings[t.k].push({ ...t, c: cos(t.a), s: sin(t.a), exhibit: true, d: 1.018, w: 5.94, h: 1.348 })
function blocked(k, x, z, r, y) {
  return fittings[k].some((q) => {
    if (y > q.h || abs(q.x - x) > 14 || abs(q.z - z) > 14) return false
    const u = x - q.x,
      v = z - q.z
    return abs(q.c * u + q.s * v) < q.w * 0.5 + r && abs(q.c * v - q.s * u) < q.d * 0.5 + r
  })
}
function room(k, x, z) {
  const q = layout.rooms.find(
    (t) =>
      t.k === k &&
      abs((x - t.x) * cos(t.a) + (z - t.z) * sin(t.a)) < t.w * 0.5 &&
      abs((z - t.z) * cos(t.a) - (x - t.x) * sin(t.a)) < t.d * 0.5
  )
  if (q) return q.name
  const p = buildings.find((b) => contains(b.p, x + X, z + Z))
  if (p?.kind === 'link') {
    if (z < -54.218) return '环境学院 · 连廊'
    return '北实验楼 · ' + (z < 0 ? 'AB' : 'BC') + ' 连廊'
  }
  if (!k) return '北实验楼 ' + (p?.name?.slice(-2, -1) || '') + ' 座门廊'
  return (p?.name || '北实验楼') + ' · ' + (k + 1) + '楼'
}
function drawFurniture(k, c, area) {
  for (const t of fittings[k]) {
    c.save()
    c.translate(t.x, t.z)
    c.rotate(t.exhibit ? t.a : t.q.a)
    area(
      -t.w * 0.5,
      -t.d * 0.5,
      t.w,
      t.d,
      t.key === 'frame' ? '#a38669' : t.key === 'pc' ? '#8c998e' : '#578880'
    )
    c.restore()
  }
}
const venue = indoorPlan(layout, {
  near,
  inside,
  blocked,
  room,
  drawFurniture,
  title: '北实验楼',
  match: (p) => p.floor && (p.building === '樱园2号' || p.building?.startsWith('樱园3号')),
})
export const schoolBridge = venue.stack
const landings = {
  环科连廊: { 1: 'B103 讲学厅' },
  '北楼 A 座空廊': { 1: '北楼 A 座门廊' },
  '北楼 C 座门廊': { 2: '北楼 C 座楼梯口' },
}
schoolBridge.landing = (p, level) => landings[p.name]?.[level]
export const westVenue = venue
export const westPaths = venue.paths
export { layout }
