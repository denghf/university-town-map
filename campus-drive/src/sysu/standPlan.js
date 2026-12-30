// X increases east. Here u increases towards the west of the oval, v south.
// Two stacked pedestrian spaces share the same plan and never exchange height
// except via the seven flights on the east face.
const { abs, ceil, round, PI } = Math
export const stand = {
  x: -355.29,
  z: -3540.72,
  d: 13.68,
  n: 36,
  h: 7.02,
  aisles: [-42, -28, -14, 0, 14, 28, 42],
}
const { x: X, z: Z, d, n, h, aisles } = stand
export const laneMid = 15.4
export const trackShops = [
  [-55, -41.54, '田径场体测区', 'FITNESS TEST', 'test', '体测 仪器 身高 立定跳远'],
  [-41.54, -27.76, '102 教材中心', 'TEXTBOOKS', 'book', '教材中心 购书 书店 教材供应'],
  [-27.76, -14.31, '田径场 101 服务窗', 'SPORTS OFFICE', 'office', '体育部 办公室 咨询处'],
  [14.31, 27.86, '田径场器材借还处', 'EQUIPMENT', 'kit', '球架 体育用品'],
  [27.86, 43.17, '跆拳道室', 'TAEKWONDO', 'dojo', '道馆 脚靶 训练垫'],
  [43.17, 55, '田径场休息室', 'REST AREA', 'rest', '饮水 休息 跑友'],
].map(([a, b, name, subtitle, kind, alias]) => ({
  a,
  b,
  v: (a + b) / 2,
  name,
  subtitle,
  kind,
  alias,
  gate: kind === 'dojo' ? 21.903 : 22.885,
}))
const end = 57.213,
  outer = 26.838,
  face = 22.949,
  run = 9.182
const title = '东田径场看台'
const way = (u, v, y = 0) => [X - u, Z + v, y]
export const standPaths = [],
  standRooms = [],
  trackFittings = []
const path = (...p) => standPaths.push(p.map((q) => way(...q)))
const add = (name, u, v, angle, floor, alias, outdoor = false) => {
  standRooms.push({
    name,
    building: '东田径场',
    x: X - u,
    z: Z + v,
    angle,
    alt: floor === 2 ? h : 0,
    floor,
    alias: '东田径场看台 ' + alias,
    simulated: true,
    outdoor,
    stand: true,
  })
}
const terrace = (v) => (!v ? '东田径场观景台' : '东场' + (v < 0 ? '北' : '南') + abs(v / 14) + '区看台')
const bottom = (v) => (!v ? '东田径场中央阶前' : '东场' + (v < 0 ? '北' : '南') + abs(v / 14) + '区阶前')
const near = (u, v) => u >= -3.31 && u <= 28.35 && abs(v) < 58.21
export const standStack = {
  title,
  num: 2,
  h,
  match: (p) => p.stand,
  inside: (x, z) => near(X - x, z - Z),
  landing: (p, k) => {
    const a = 14 * Math.max(-3, Math.min(3, round((p.z - Z) / 14)))
    if (k === 2) return terrace(a)
    return bottom(a)
  },
}
// All three outside approaches join the existing athletics roads.
const u = laneMid,
  r = 20.526
standPaths.push(
  [[-392.71, -3612.77, 0], [-381.43, -3606.13, 0], way(u, -65.42), [-353.06, -3606.14, 0], way(-2.9, -42)],
  [[-388.8, -3469.71, 0], [-376.45, -3473.28, 0], way(u, 67.44), [-352.39, -3473.28, 0], way(-2.9, 42)],
  [[-387.69, -3540.72, 0], way(25.654, 0), way(r, 0), way(u, 0)]
)
path(...aisles.map((v) => [-2.9, v]))
path(...aisles.map((v) => [15.18, v, h]))
for (const v of aisles) {
  path([-2.9, v], [0, v], [d, v, h], [15.18, v, h])
  add(terrace(v), 15.18, v, PI / 2, 2, '观众席 运动场 看台 观景台', true)
  add(bottom(v), -2.9, v, -PI / 2, 1, '阶梯 跑道边 看台 楼梯', true)
}
path([-2.9, 0], [-14.2, 0], [-54.29, 0], [-105.29, 0])
const turns = trackShops.map((q) => q.v)
turns.splice(3, 0, 0)
path(...[-65.42, -54.156, -50, ...turns, 50, 54.156, 67.44].map((v) => [u, v]))
path(...turns.map((v) => [r, v]))
add('东田径场风雨跑道', u, 0, 0, 1, '室内 跑道 雨棚')
add('风雨跑道西门', r, 0, PI / 2, 1, '风雨跑道 大堂')
for (const side of [-1, 1]) {
  add('风雨跑道' + (side < 0 ? '北' : '南') + '门', u, side * 54.156, side < 0 ? PI : 0, 1, '田径场入口')
  add(
    '室内百米' + (side < 0 ? '起点' : '终点'),
    u,
    side * 50,
    side < 0 ? PI : 0,
    1,
    '风雨跑道 起跑线 终点线 冲刺'
  )
}
for (const q of trackShops) {
  path([u, q.v], [r, q.v], [24.582, q.v])
  add(q.name, 24.582, q.v, q.v < 0 ? 0.146 : PI - 0.146, 1, q.alias + ' 风雨跑道西侧')
}
// Ground casework and the camera use the same clearance envelopes. Wall
// boundaries extend slightly beyond OSM to keep the end doorways walkable.
function fixture(kind, u, v, w, l, H, index = 0) {
  trackFittings.push({ kind, u, v, w, l, H, index })
}
for (let i = -7; i <= 7; i++) {
  fixture('column', 9.687, 7 * i, 0.643, 0.56, 4.49, i)
  if (!(i % 2)) fixture('bench', 9.986, 7 * i + 3.512, 0.78, 3.886, 1.02, i)
}
for (const sign of [-1, 1]) {
  fixture('pier', 22.629, sign * 2.377, 0.671, 0.601, 4.43)
  fixture('trophy', 22.53, sign * 7.598, 0.714, 6.207, 2.903, sign)
}
for (const q of trackShops) {
  const { v, kind } = q,
    at = (...p) => fixture(kind + '-' + p[0], p[1], v + p[2], ...p.slice(3))
  if (kind === 'dojo') {
    for (const t of [-1, 1]) at('pad', 26.159, t * 4.82, 0.841, 0.841, 1.984, t)
    at('shelf', 24.497, 7.019, 3.162, 0.701, 2.193)
  } else if (kind === 'book') {
    for (const t of [-1, 1]) {
      at('shelf', 23.352, t * 4.137, 0.596, 3.531, 2.306, t)
      at('desk', 24.85, t * 5.738, 2.88, 0.955, 1.255, t)
    }
    at('rack', 26.371, 0.022, 0.611, 8.271, 1.187)
  } else if (kind === 'office') {
    at('counter', 24.891, -2.435, 3.825, 1.189, 1.512)
    at('screen', 24.878, -4.716, 3.959, 3.459, 4.373)
    at('seats', 24.91, 5.779, 2.915, 0.81, 1.22)
  } else if (kind === 'test') {
    at('gauge', 25.763, 4.353, 1.278, 0.947, 2.523)
    at('table', 23.778, 4.657, 1.272, 0.784, 1.407)
    at('bar', 24.831, -5.871, 3.151, 0.836, 2.661)
  } else if (kind === 'kit') {
    for (const s of [-1, 1]) at('basket', 23.661, s * 3.923, 0.924, 3.179, 1.66, s)
    at('shelf', 24.756, 5.913, 3.317, 0.852, 2.423)
    at('hurdles', 25.656, -5.167, 1.492, 1.728, 1.241)
  } else {
    for (const s of [-1, 1]) at('bench', 23.482, s * 3.619, 0.731, 3.494, 1.219, s)
    at('cooler', 25.693, 5.332, 1.029, 0.754, 1.954)
    at('table', 26.225, -0.328, 0.724, 8.636, 1.997)
    for (const i of [-3.175, -1.577, 1.526, 3.151]) at('stool', 25.391, i, 0.473, 0.473, 0.811)
  }
}
function solid(u, v, y, pad) {
  const w = abs(v)
  if (u >= run - 0.255 && u < 9.501 + pad && w < end + pad) return true
  if (u <= run && w < 56.093 + pad) return true
  if (
    w < end + pad + 0.19 &&
    w > end - pad - 0.19 &&
    u > run - pad &&
    u < face + pad + 0.22 &&
    abs(u - laneMid) > 4.21 - pad
  )
    return true
  if (
    w < end + 0.12 &&
    u > face - 0.125 - pad &&
    u < face + 0.21 + pad &&
    w > 2.332 - pad &&
    (w < 14.32 || w > 55)
  )
    return true
  if (w >= 14.046 - pad && w <= 55.151 + pad && u > 21.702 - pad) {
    if (abs(u - outer) < 0.239 + pad) return true
    for (const q of trackShops) {
      if (v < q.a - 0.182 - pad || v > q.b + 0.182 + pad) continue
      if (
        u > q.gate - 0.14 - pad &&
        u < outer + 0.17 + pad &&
        (v < q.a + 0.119 + pad || v > q.b - 0.119 - pad)
      )
        return true
      // Sliding door leaves, projecting handles and jambs on the hall side.
      if (u > q.gate - 0.424 - pad && u < q.gate + 0.193 + pad && abs(v - q.v) > 1.236 - pad) return true
    }
  }
  for (const f of trackFittings)
    if (y <= f.H + 0.055 && abs(f.u - u) < f.w / 2 + pad && abs(f.v - v) < f.l / 2 + pad) return true
  return false
}
export function standFloor(x, z, prev) {
  const u = X - x,
    v = z - Z,
    w = abs(v)
  if (u < -0.425 || u > 28.43 || w > 63.154) return
  if (prev < 0.459 && (u >= run || w > 55.196)) {
    if (w < 56.297 && u < run) return null
    return solid(u, v, 0.155, 0.244) ? null : 0
  }
  if (w > 56.32 || u < 0) return
  if (u >= d) return u < 16.603 && w < 54.91 && abs(prev - h) < 0.48 ? h : null
  if (w > 42.83 || abs(v - 14 * round(v / 14)) > 0.85) return null
  const y = (h * ceil((u * n) / d)) / n
  return abs(y - prev) < 0.43 ? y : null
}
export function standWall(x, z, y) {
  const u = X - x,
    v = z - Z,
    w = abs(v)
  if (!near(u, v) || u < -0.03 || y > 14.82) return false
  if (y < 4.452 && u > run - 0.373) return solid(u, v, y, 0.108) || (y > 4.163 && w <= end && u < face)
  if (u > 16.83) return y < (u > 23.32 ? 6.82 : 8.52)
  if (w > 56.35) return false
  if (u > d) return y < h + 0.135
  return y < (h * u) / d + (w > 42.9 || abs(v - 14 * round(v / 14)) > 0.94 ? 0.91 : 0.04)
}
export function standName(x, z, y) {
  const u = X - x,
    v = z - Z
  if (!near(u, v)) return
  if (y < 0.49 && u > run + 0.192 && abs(v) < end && u < outer) {
    const q = trackShops.find((q) => u >= q.gate && v > q.a && v < q.b)
    if (q) return '东田径场 · ' + q.name.replace('田径场', '').trim()
    if (u <= face) return '东田径场 · 风雨跑道'
  }
  if (u > 0 && u < 16.72 && abs(v) < 56 && y < 8) return '东田径场 · 看台'
}
export function standMap(c, area, upper) {
  if (!upper) {
    area(X - face, Z - end, face - run, 2 * end, '#fff9e9')
    area(X - laneMid - 3.68, Z - end, 7.36, 2 * end, '#b66752')
    for (let j = -3; j <= 3; j++) area(X - laneMid + j * 1.22 - 0.044, Z - end, 0.087, 2 * end, '#ffe8cc')
    for (const q of trackShops) {
      area(
        X - outer,
        Z + q.a + 0.139,
        outer - q.gate - 0.116,
        q.b - q.a - 0.278,
        q.kind === 'dojo' ? '#9dbeba' : '#f8e2bd'
      )
      area(X - q.gate - 0.591, Z + q.v - 1.254, 1.106, 2.508)
    }
    for (const q of trackFittings) area(X - q.u - q.w * 0.5, Z + q.v - q.l * 0.5, q.w, q.l, '#b6a17f')
    area(X - face - 0.879, Z - 2.209, 2.563, 4.418)
  } else {
    area(X - 16.56, Z - 55, 16.51, 110, '#f3deb2')
    for (const i of [-1, 1])
      for (let j = 0; j < 4; j++)
        area(
          X - 13.7,
          Z + i * (j * 14 + 7) - 5.65,
          13.7,
          11.3,
          ['#bd5e4b', '#e8b656', '#6080a1', '#c05545'][j]
        )
  }
  for (const v of aisles) {
    if (!upper) area(X - 9.182, Z + v - 1.16, 9.18, 2.32, '#ffedd1')
    for (let j = 0; j < (upper ? 18 : 12); j++) area(X - (j + 1) * 0.76, Z + v - 1.16, 0.31, 2.32, '#a28464')
  }
}
