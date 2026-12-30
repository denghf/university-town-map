// A and C follow the paired courts of 筱园 1. The shared public lobby,
// flower beds, visitors' gallery and stairs are an interpretive layout.
// u is east along the local short axis. v is south. Radians use the game frame.
import { makeTowers } from './towerPlan.js'
import { chemPlan } from './chemPlan.js'
const { cos, sin, abs, hypot, ceil, PI } = Math
const X = -251.72,
  Z = -3798.66,
  angle = 0.305411,
  c = cos(angle),
  s = sin(angle)
const at = (u, v) => [X + c * u - s * v, Z + s * u + c * v]
const left = -28.805,
  right = 33.877,
  depth = 16.51
const start = 7.413,
  h = 4.48,
  n = 28,
  run = 11.62,
  w = 15.4,
  end = start - run
const p = at(start, 0)
const stair = {
  x: p[0],
  z: p[1],
  sn: c,
  cs: s,
  d: run,
  w,
  h,
  n,
  dd: run / n,
  rails: [-7.55, 7.55],
  base: 0,
  straight: true,
}
const upperRun = 12.48,
  upperCount = 28,
  turn = upperRun * 0.5
const upper = [-1, 1].map((sign, j) => {
  const a = j === 0 ? -11.76 : -8.357
  const [x, z] = at(a, -sign * turn)
  return {
    a,
    sign,
    x,
    z,
    sn: s * sign,
    cs: -c * sign,
    d: upperRun,
    w: 2.701,
    h,
    n: upperCount,
    dd: upperRun / upperCount,
    rails: [-1.276, 1.276],
    base: (j + 1) * h,
    straight: true,
  }
})
const cols = []
for (const u of [-21.285, -12.704, 14.027, 23.753]) for (const side of [-1, 1]) cols.push([u, side * 9.73])
const gardens = []
for (const sign of [-1, 1])
  for (const v of [39.8, 55.52, 71.24, 86.96]) {
    for (const side of [-1, 1]) gardens.push([side * 7.08, sign * v])
  }
export const courtyardTrees = gardens.flatMap(([x, z], i) =>
  [-1, 1].map((t) => {
    const point = at(x, z + t * 2.603).map((a) => Math.round(a * 100) / 100)
    const height = 6.87 + ((i * 37 + t * 17 + 105) % 117) / 79
    return [...point, [0, 1, 4, 2, 0, 5][(i + t + 7) % 6], Math.round(height * 100) / 100, 0]
  })
)
export const xiaoPosts = [],
  xiaoRoofs = []
for (const side of [-1, 1]) {
  const edge = side < 0 ? left : right,
    span = side < 0 ? 5.79 : 2.834
  const x = edge + side * (span - 0.72)
  for (const v of [-11.14, -5.83, 5.83, 11.14]) {
    xiaoPosts.push({
      p: Array.from({ length: 12 }, (_, i) =>
        at(x + 0.579 * cos((i * PI) / 6), v + 0.579 * sin((i * PI) / 6))
      ),
      holes: [],
    })
  }
  const a = edge + side * (span + 0.46)
  xiaoRoofs.push([at(edge, -13.41), at(edge, 13.41), at(a, 13.41), at(a, -13.41)])
}
export const xiao = {
  X,
  Z,
  angle,
  c,
  s,
  at,
  left,
  right,
  depth,
  start,
  end,
  h,
  n,
  run,
  w,
  stair,
  upper,
  turn,
  cols,
  gardens,
}
export const wings = chemPlan(xiao)
export const towers = makeTowers(xiao, wings.gates)
const approach = (u, v, y = 0) => [...at(u, v), y]
const pts = (...rows) => rows.map(([u, v, y]) => approach(u, v, y))
export const xiaoRoutes = [
  ...wings.paths,
  ...towers.paths,
  pts(
    [40.68, -0.43],
    [33.877, -0.43],
    [29, 0],
    [20.7, 0],
    [13.04, 0],
    [10.2, 0],
    [start, 0],
    [end, 0, h],
    [-9.27, 0, h]
  ),
  pts(
    [-9.27, 0, h],
    [-9.27, 7.62, h],
    [upper[0].a, 7.62, h],
    [upper[0].a, turn, h],
    [upper[0].a, -turn, 2 * h],
    [upper[0].a, -7.59, 2 * h],
    [-16.41, -7.59, 2 * h],
    [-16.41, 0, 2 * h]
  ),
  pts(
    [upper[0].a, -7.59, 2 * h],
    [upper[1].a, -7.59, 2 * h],
    [upper[1].a, -turn, 2 * h],
    [upper[1].a, turn, 3 * h],
    [upper[1].a, 7.59, 3 * h],
    [-16.41, 7.59, 3 * h],
    [-16.41, 0, 3 * h]
  ),
  pts([-9.27, 7.62, h], [-16.41, 7.62, h], [-16.41, 0, h]),
  pts([-9.27, 0, h], [-9.27, -7.59, h], [-16.41, -7.59, h], [-16.41, 0, h]),
  pts([-47.52, 2.14], [-39.17, -0.52], [-32, 0], [left, 0], [-23.22, 0], [-16.41, 0], [-9.27, 0]),
]
for (const d of [-1, 1]) {
  xiaoRoutes.push(pts([10.2, 0], [10.2, d * 12.212], [0, d * 12.212], [-16.41, d * 12.212], [-16.41, 0]))
  xiaoRoutes.push(
    pts([-16.41, 0, h], [-16.41, d * 12.212, h], [0, d * 12.212, h], [20.7, d * 12.212, h], [20.7, 0, h])
  )
  xiaoRoutes.push(
    pts(
      [0, d * 12.212],
      [0, d * 16.51],
      [0, d * 24.8],
      [0, d * 29.27],
      [0, d * 33.26],
      [0, d * 47.66],
      [0, d * 63.38],
      [0, d * 79.1],
      [0, d * 93.49]
    )
  )
  for (const x of [-11.81, 11.81]) {
    xiaoRoutes.push(
      pts(
        [0, d * 33.26],
        [x, d * 33.26],
        [x, d * 47.66],
        [x, d * 63.38],
        [x, d * 79.1],
        [x, d * 93.49],
        [0, d * 93.49]
      )
    )
    for (const v of [47.66, 63.38, 79.1]) xiaoRoutes.push(pts([x, v * d], [0, v * d]))
  }
}
for (const level of [2, 3]) {
  const y = h * level
  for (const d of [-1, 1]) {
    xiaoRoutes.push(
      pts(
        [-16.41, 0, y],
        [-16.41, 7.59 * d, y],
        [-16.41, 12.212 * d, y],
        [0, 12.212 * d, y],
        [20.7, 12.212 * d, y],
        [20.7, 0, y]
      )
    )
  }
}
export const xiaoRooms = [
  ['化材楼中庭', 13.04, 0, 0, -PI / 2, '筱园1号B座 一楼 大阶梯'],
  ['化材楼二层回廊', -9.27, 0, h, PI / 2, '筱园1号B座 中庭 二楼'],
  ['化材楼三层回廊', 0, -12.212, h * 2, PI, '筱园1号B座 三楼'],
  ['化材楼四层回廊', 20.7, 0, h * 3, -PI / 2, '筱园1号B座 四楼'],
  ['化学学院内院', 0, -47.66, 0, 0, '筱园1号A座 化材楼 北院'],
  ['材料学院内院', 0, 47.66, 0, PI, '筱园1号C座 化材楼 南院'],
].map(([name, u, v, alt, dir, alias]) => {
  const [x, z] = at(u, v)
  return {
    x,
    z,
    angle: dir + angle,
    name,
    building: '化学材料综合楼',
    alias,
    alt,
    floor: 1 + Math.round(alt / h),
    court: abs(v) > 29,
    outdoor: abs(v) > 29,
  }
})
xiaoRooms.push(...wings.rooms, ...towers.rooms)
function local(x, z) {
  const dx = x - X,
    dz = z - Z
  if (abs(dx) > 66 || abs(dz) > 106) return null
  const u = dx * c + dz * s,
    v = dz * c - dx * s
  if (u < left - 0.89 || u > right + 0.87 || abs(v) > 97.43) return null
  if (abs(v) > depth + 0.43 && abs(u) > 16.2) return null
  return [u, abs(v), v]
}
function courtyard(u, v, r) {
  if (v < 29.34 + r) {
    if (abs(u) > 5.54 - r) return true
    if ((v < depth + 0.164 + r || v > 29 - 0.07 - r) && abs(u) > 2.53 - r) return true
    return false
  }
  if (abs(u) > 14.02 - r || v > 96.11 - r) return true
  if (abs(abs(u) - 7.08) <= 3.34 + r && abs(v - 39.8 - 15.72 * Math.round((v - 39.8) / 15.72)) <= 5.48 + r)
    return true
  return false
}
function lobby(u, v, y, r) {
  if (u <= left + 0.15 + r || u >= right - 0.15 - r) return v > 3.08 - r || y > 3.38 - r
  if (v > depth - 0.16 - r && (abs(u) > 2.52 - r || y > 3.34 - r)) return true
  for (const [i, k] of cols) if (k > 0 && hypot(u - i, v - k) < 0.445 + r) return true
  return false
}
export function xiaoFloor(x, z, prev) {
  const tower = towers.walkable(x, z, prev, false)
  if (tower !== undefined) return tower
  const t0 = wings.floor(x, z, prev)
  if (t0 !== undefined) return t0
  const xy = local(x, z)
  if (!xy) return undefined
  const [u, v, t] = xy
  if (v > depth) {
    if (abs(u) > 15.49 && v > depth + 0.49) return undefined
    return prev > 0.31 || courtyard(u, v, 0.32) ? null : 0
  }
  if (u < left - 0.31 || u > right + 0.31) return prev > 0.34 ? null : undefined
  if (lobby(u, v, prev, 0.315)) return null
  if (v < w / 2 + 0.36 && u <= start && u >= end) {
    if (v > w / 2 - 0.47) return null
    const y = (h * ceil(((start - u - 0.00001) * n) / run)) / n
    return abs(prev - y) < 0.38 ? y : null
  }
  if (prev < 0.31) {
    if (v < w / 2 + 0.32 && u <= end && u > end - 0.46) return null
    return 0
  }
  for (const f of upper) {
    if (prev < f.base - 0.315 || prev > f.base + h + 0.315 || v > turn + 0.041 || abs(u - f.a) > 1.622)
      continue
    if (abs(u - f.a) > 0.979) return null
    const y = f.base + (h * ceil(Math.max(0, Math.min(f.n, (turn + t * f.sign - 0.00001) / f.dd)))) / f.n
    if (abs(y - prev) < 0.393) return y
    if (f.base === h && abs(prev - h) < 0.281 && t < -0.68) return h
    return null
  }
  const level = Math.round(prev / h)
  if (level < 1 || level > 3 || abs(prev - level * h) > 0.323) return null
  if (level === 1 && u > end && u < 17.18 && v < 9.37) return null
  const onLanding = u <= -6.901 && t * (level === 2 ? -1 : 1) >= turn - 0.012
  if (level > 1 && u > -14.24 && u < 17.18 && v < 9.37 && !onLanding) return null
  if (level === 3 && t >= turn && t < turn + 0.374 && u > -14.31 && u < -9.667) return null
  return level * h
}
export function xiaoName(x, z, y) {
  const tower = towers.name(x, z, y)
  if (tower) return tower
  const section = wings.name(x, z, y)
  if (section) return section
  const xy = local(x, z)
  if (!xy || y > 17.65) return null
  const [u, v] = xy
  if (u < left || u > right) return null
  if (v > depth) {
    if ((v < 29 && abs(u) > 5.55) || v > 96.55 || y > 4.31) return null
    return z < Z ? (v > 29 ? '化学学院内院' : '化学学院 · 北廊') : v > 29 ? '材料学院内院' : '材料学院 · 南廊'
  }
  if (y > h + 0.4 && abs(y - Math.round(y / h) * h) > 0.42) return '化材楼 · 中庭楼梯'
  return y > h - 0.4 ? '化材楼' + '一二三四'[Math.min(3, Math.round(y / h))] + '层回廊' : '化材楼中庭'
}
export function xiaoObstruction(x, z, y) {
  const tower = towers.walkable(x, z, y, true)
  if (tower !== undefined) return tower
  if (y > 17.72) return false
  const wing = wings.eye(x, z, y)
  if (wing !== undefined) return wing
  const xy = local(x, z)
  if (!xy) return false
  const [u, v] = xy
  if (v > depth)
    return (
      (v < 29 && y > 4.11) || (courtyard(u, v, 0.121) && (y < 1.13 || v < 29 || v > 95.98 || abs(u) > 13.83))
    )
  if (lobby(u, v, y, 0.18)) return true
  if (u >= end - 0.19 && u <= start + 0.1 && v < w / 2 + 0.04) {
    const ht = ((start - u) * h) / run
    return y < ht + 0.25 || (v > w / 2 - 0.33 && y < ht + 1.19)
  }
  const t = xy[2]
  for (const f of upper) {
    if (v > turn + 0.11 || abs(u - f.a) > 1.47) continue
    const dy = y - f.base - (h * (turn + t * f.sign)) / f.d
    if ((dy > -0.395 && dy < 0.28) || (dy > -0.218 && dy < 1.289 && abs(u - f.a) > 1.059)) return true
  }
  for (let k = 1; k <= 4; k++) {
    const back = k === 1 ? end : -13.93,
      dy = y - k * h
    if (dy < -0.49 || dy > 1.343) continue
    const landing =
      ((k === 2 && t < -turn + 0.13) || (k === 3 && t > turn - 0.13)) && u >= -14.1 && u < -6.401
    if (dy < 0.17 && (landing || u < back + 0.156 || u > 16.58 || v > 8.769)) return true
    if ((abs(u - 16.78) < 0.18 && v < 9) || (abs(v - 8.93) < 0.24 && u >= back && u < 17 && !landing))
      return true
    if (abs(u - back) < 0.18 && v < 9 && !landing && (k > 1 || v > 7.433)) return true
    if (landing && abs(u + 6.662) < 0.21) return true
  }
  return false
}
