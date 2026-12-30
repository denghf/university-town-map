// The room outlines, curved writing benches, clear walking aisles and chart
// use the same measurements. The original entrance lobbies occupy two levels.
import data from '../../data/north.json' with { type: 'json' }
import survey from '../../data/sysu.json' with { type: 'json' }
import { indoorPlan, contains } from './indoorPlan.js'
import { faculties } from './northPlan.js'
const { x: X, z: Z } = data
const { abs, min, sin, cos, asin, ceil, atan2, hypot } = Math
const footprints = survey.buildings.filter((q) => q.kind === 'north' || q.id === '1388507285')
const blocks = [[], [], [], []]
const screen = -101.84,
  centre = 95.211
export const amphitheatre = { x: screen, z: centre, rows: [] }
for (const r of [5.526, 7.312, 9.098, 10.884, 12.67, 14.456]) {
  const start = asin(1.126 / r),
    end = min(1.071, asin(min(1, 5.966 / (r + 0.397))))
  const count = Math.floor(((end - start) * (r + 0.49)) / 0.864)
  amphitheatre.rows.push({ r, start, end, count })
}
export const seminarLayouts = data.rooms
export const northFixtures = blocks
for (const q of seminarLayouts) {
  const { k, l, r, t, b, x, z, kind, seats, door } = q
  const band = (x, z, w, d, key, color, extra = {}) => {
    const f = { x, z, w, d, key, color, q, ...extra }
    blocks[k].push(f)
    return f
  }
  for (const [a, c] of [
    [l, door - 1.053],
    [door + 1.053, r],
  ])
    band((a + c) * 0.5, b, c - a, 0.204, 'divide', '#a38c69')
  const w = r - l,
    d = b - t
  if (kind === 'table') {
    band(x - 0.438, z, w - 3.927, 2.949, kind, '#9b6241')
  } else if (kind === 'lecture') {
    const rows = ceil(seats / 8)
    const leaves = rows * 8 - seats
    for (let i = 0; i < rows; i++) {
      const u = r - 2.893 - (rows - 1 - i) * min(1.105, (w - 5.965) / (rows - 1))
      for (const side of [-1, 1]) {
        const n = i === 0 ? 4 - (side < 0 ? ceil(leaves / 2) : Math.floor(leaves / 2)) : 4
        if (!n) continue
        const width = (d * 0.5 - 0.836) * 0.25
        const c = z + side * (0.636 + width * n * 0.5)
        band(u, c, 0.911, n * width, kind, '#a45f34', { n, side, pitch: width, i })
      }
    }
    band(l + 1.469, z - 1.258, 0.767, 1.101, 'podium', '#9f825f')
  } else {
    const h = (w - 3.648) * 0.25
    for (const side of [-1, 1])
      for (const j of [0, 1]) {
        band(x + side * (1.28 + (j + 0.5) * h), z, 0.784, d - 1.68, 'shelves', '#987553')
      }
  }
}
const near = (x, z) => x >= X - 107 && x < X + 101 && z >= Z - 13 && z <= Z + 129
const stackMatch = (p) => p.northCollege || p.building?.startsWith('樱园1号')
function inside(x, z) {
  return (
    footprints.some((q) => contains(q.p, x + X, z + Z)) ||
    faculties.some((q) => {
      const [u, d] = q.local(x + X, z + Z)
      return (
        (u > 0 && u < 43.886 && d > 17.696 && d < 31.418) || (u > 2.3 && u < 36.792 && d > 30 && d < 46.322)
      )
    })
  )
}
function meeting(k, x, z) {
  return seminarLayouts.find((q) => k === q.k && x > q.l && x < q.r && z > q.t && z < q.b)
}
function blocked(k, x, z, pad, y) {
  if (!k && x < -77.8 && z > 86.7) {
    if (x < screen + pad + 0.864) return true
    const r = hypot(x - screen, z - centre),
      a = abs(atan2(z - centre, x - screen))
    return amphitheatre.rows.some(
      (q) => r > q.r - 0.514 - pad && r < q.r + 0.948 + pad && a >= q.start - pad / r && a < q.end + pad / r
    )
  }
  if (
    blocks[k].some(
      (b) =>
        abs(b.x - x) < b.w * 0.5 + pad &&
        abs(b.z - z) < b.d * 0.5 + pad &&
        (b.key === 'divide' || y < (b.key === 'shelves' ? 2.123 : 1.331))
    )
  )
    return true
  if (k >= 2)
    for (const { x: X, z: Z, a, k: i } of data.signs) {
      if (i !== k) continue
      const u = (x - X) * cos(a) + (z - Z) * sin(a),
        d = (x - X) * sin(a) - (z - Z) * cos(a)
      if (k === 2 && abs(u) < 5.275 + pad && abs(d - 14.91) < 0.583 + pad) return true
      if (k === 3 && abs(u) < 5.303 + pad && abs(d - 12.679) < 1.297 + pad) return true
    }
  return false
}
function room(k, x, z) {
  if (!k && x < -79.41 && z > 87) return 'D114 讲学厅'
  const m = meeting(k, x, z)
  if (m) return m.name
  if (k > 0 && x > 10 && x < 44 && z > 43 && z < 74) return '北学院楼' + (k + 1) + '楼空中连廊'
  if (k > 1) for (const q of data.signs) if (q.k === k && hypot(x - q.x, z - q.z) < 15) return q.name
  const label = footprints.find((b) => contains(b.p, x + X, z + Z))?.name
  return (label || '樱园1号') + ' · ' + (k + 1) + '楼'
}
function drawFurniture(k, c, area) {
  for (const q of blocks[k]) area(q.x - q.w * 0.5, q.z - q.d * 0.5, q.w, q.d, q.color)
  if (k) return
  for (const { start, end, r } of amphitheatre.rows)
    for (const d of [-1, 1]) {
      c.strokeStyle = '#989947'
      c.beginPath()
      c.arc(screen, centre, r + 0.173, d * start, d * end, d < 0)
      c.lineWidth = 1.311
      c.stroke()
    }
}
const venue = indoorPlan(data, {
  title: '樱园1号',
  match: stackMatch,
  near,
  inside,
  room,
  blocked,
  drawFurniture,
})
export const northWing = venue
