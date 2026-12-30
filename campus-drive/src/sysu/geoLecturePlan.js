import { wallFrame } from './hallPlan.js'
import { lectureBowl } from './lectureBowl.js'
const { PI, abs, max, min, ceil } = Math
export const geoA = wallFrame(1388478303)
const { point, angle } = geoA
const mid = 9.39
export const A104 = lectureBowl(geoA, {
  start: 12.158,
  mid,
  run: 1.162,
  rise: 0.126,
  n: 11,
  space: 0.654,
  aisle: 1.789,
  side: 3,
  centre: 10,
  finish: 27.386,
})
export const geoStage = { back: 4.497, edge: 8.749, half: 5.222, n: 3, dd: 0.38, h: 0.456, stair: 4.136 }
export const modelTable = { x: -7.456, d: 9.947, w: 5.147, b: 6.576 }
const t = geoStage
const depth = t.n * t.dd,
  first = t.edge + depth
const [near, far] = A104.offsets
export const geoASteps = [
  ...A104.flights,
  ...[-1, 1].map((s) => {
    const [x, z] = point(first, mid + t.stair * s)
    return {
      x,
      z,
      dd: t.dd,
      n: t.n,
      base: 0,
      sn: geoA.c,
      cs: geoA.s,
      d: depth,
      w: 1.721,
      h: t.h,
      straight: true,
    }
  }),
]
const cross = 10.916,
  loft = 26.127,
  side = 2.743
export const geoAPaths = [
  [
    [...geoA.building.entry.foot.slice(0, 2), 0],
    point(0, -1.103),
    point(0, side),
    point(0, mid),
    point(0, 15.629),
    point(-12.521, 15.629),
    point(-12.521, 8.672),
    point(-12.521, side),
    point(-7.456, side),
    point(0, side),
  ],
  [point(0, side), point(cross, side), point(cross, near), point(cross, mid), point(cross, far)],
  [point(-7.456, side), point(-7.456, 5.553)],
  [point(loft, near, A104.top), point(loft, mid, A104.top), point(loft, far, A104.top)],
]
for (const d of A104.offsets) {
  geoAPaths.push([
    point(cross, d),
    point(A104.start, d),
    point(A104.end, d, A104.top),
    point(loft, d, A104.top),
  ])
  const pos = mid + (d < mid ? -1 : 1) * t.stair
  geoAPaths.push([
    point(cross, d),
    point(first, pos),
    point(t.edge, pos, t.h),
    point(8.075, pos, t.h),
    point(8.075, mid, t.h),
  ])
}
function add(name, x, d, a, alt = 0, extra = '') {
  return {
    name,
    building: geoA.building.name,
    x: point(x, d)[0],
    z: point(x, d)[1],
    angle: angle + a,
    alt,
    floor: 1,
    alias: '地理科学与规划学院 讲学厅 报告厅 ' + extra,
  }
}
export const geoARooms = [
  add('东校园沙盘', -7.456, 5.553, 0, 0, '模型 樱园4号 A座'),
  add('A104 讲学厅', cross, far, -PI / 2 - 0.478, 0, 'A104报告厅'),
  add('A104 后排', loft, mid, -PI / 2, A104.top, '观众席'),
  add('A104 讲台', 8.075, mid, PI / 2, t.h, '舞台'),
]
function room(x, z) {
  if (abs(x - geoA.X) > 31 || z < geoA.Z - 1.852 || z > geoA.Z + 18.521) return
  const [u, d] = geoA.local(x, z)
  if (u > -15.581 && u < 29.281 && d > -1.717 && d < 18.396) return [u, d]
}
function sample(u, d, pad, eye) {
  if (d < -0.39) return abs(u) <= 2.801 ? 0 : undefined
  if (d < 0.367 && (abs(u) > 2.181 - pad || eye > 3.38)) return null
  if (u < -13.961 && abs(d - 8.672) < 1.494 - pad && (!eye || eye < 3.287)) return 0
  if (u < -14.826 + pad || u > 28.421 - pad || d > 17.895 - pad) return null
  if (u < 4.1) {
    if (
      abs(u - modelTable.x) < modelTable.w * 0.5 + pad + 0.1 &&
      abs(d - modelTable.d) < modelTable.b * 0.5 + pad + 0.1 &&
      (!eye || eye < 1.561)
    )
      return null
    if (d > 17.427 - pad || u < -14.349 + pad) return null
    return 0
  }
  if (d < 1.05 + pad) return null
  if (abs(u - 4.459) < 0.232 + pad && (abs(d - side) > 1.28 - pad || eye > 3.31)) return null
  if (u < first + pad && abs(d - mid) < t.half + pad) {
    if (eye > 1.98) return 0
    const offset = abs(d - mid)
    if (offset > t.half - pad) return null
    if (u > t.edge - pad) {
      if (abs(offset - t.stair) > 0.834 - pad) return null
      return (max(0, min(t.n, ceil((first - u) / t.dd))) * t.h) / t.n
    }
    if (u < 5.416 + pad || (abs(u - 6.649) < 0.586 + pad && abs(d - mid + 2.37) < 0.719 + pad)) return null
    return t.h
  }
  return A104.sample(u, d, pad, eye)
}
export function lectureFloor(x, z, prev) {
  const p = room(x, z)
  if (!p) return
  const h = sample(...p, 0.264)
  return h != null && abs(prev - h) > 0.385 ? null : h
}
export function lectureEye(x, z, eye) {
  const p = room(x, z)
  if (!p || eye > 9.54) return false
  if (eye > 8.241 && p[1] > 0.184) return true
  const h = sample(...p, 0.105, eye)
  return h === null || (h != null && eye < h + 0.147)
}
export function lectureName(x, z, h) {
  const p = room(x, z)
  if (!p || p[1] < 0.241 || h > 8.3) return
  return p[0] > 4.449 ? '地理学院 · A104 讲学厅' : '地理学院 · 沙盘展厅'
}
export function lectureMap(c, area) {
  c.save()
  c.translate(geoA.X, geoA.Z)
  c.rotate(angle)
  c.scale(1, -1)
  area(-14.792, 0.27, 19.19, 17.512)
  area(-2.12, -0.344, 4.24, 1.035)
  area(4.138, 1.42, 24.29, 16.495)
  area(
    modelTable.x - modelTable.w * 0.5,
    modelTable.d - modelTable.b * 0.5,
    modelTable.w,
    modelTable.b,
    '#779868'
  )
  area(t.back, mid - t.half, t.edge - t.back, t.half * 2, '#b08048')
  for (const d of A104.offsets) area(t.edge, d - 0.948, depth, 1.896, '#d3b98c')
  A104.plan(c, area)
  c.restore()
}
