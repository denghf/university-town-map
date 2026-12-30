// T-2. The municipal drawing labels the two-storey block 8.8 m tall
// and depicts two 50x25 m pools. Public sources identify the sports on
// site. The room arrangement, stairs and open deck level are inferred.
import survey from '../../data/sysu.json' with { type: 'json' }
const { PI, abs, ceil } = Math
const sides = [-1, 1]
const X = -667.4,
  Z = -3517.6,
  high = 7.02
const stairsX = [-39.793, 32.714]
const n = 20,
  depth = 6.24,
  gap = 1.718,
  half = 1.841,
  centre = 2.24
const start = centre + 2 * depth + gap
const slabs = survey.pools.map((q) => {
  const [x, z] = q.c
  const [x0, z0, x1, z1] = q.bounds
  return { u: x - X, v: z - Z, a: x0 - X, b: x1 - X, near: z0 - Z, far: z1 - Z, count: q.lanes }
})
const frame = { X, Z, c: 1, s: 0, angle: 0, at: (x, z) => [X + x, Z + z] }
const inside = (x, z) =>
  abs(z - Z) < 30.693 && x - X < 36.15 && x - X > (abs(z - Z) < 21.312 ? -43.808 : -36.101)
const near = (x, z) => x > X - 44.196 && x < X + 36.319 && z > Z - 30.933 && z < Z + 30.932
const cx = 15.263,
  cz = 13.594
const areas = [
  {
    i: 0,
    s: -1,
    t: -1,
    x: -cx,
    z: -cz,
    name: '力量训练区',
    sign: '健身房',
    english: 'STRENGTH',
    alias: '卧推 哑铃 深蹲',
  },
  {
    i: 1,
    s: 1,
    t: -1,
    x: cx,
    z: -cz,
    name: '乒乓球室',
    sign: '乒乓球室',
    english: 'TABLE TENNIS',
    alias: '乒乓球 台球网',
  },
  {
    i: 2,
    s: -1,
    t: 1,
    x: -cx,
    z: cz,
    name: '健美操室',
    sign: '健美操室',
    english: 'AEROBICS',
    alias: '瑜伽 舞蹈 操房',
  },
  {
    i: 3,
    s: 1,
    t: 1,
    x: cx,
    z: cz,
    name: '有氧训练区',
    sign: '健身房',
    english: 'CARDIO',
    alias: '健身车 单车 跑步机 划船机',
  },
]
const blocks = []
for (const q of areas) {
  for (const s of sides)
    for (const t of sides) {
      blocks.push({ q, s, t, x: q.x + 5.847 * s, z: q.z + 5.934 * t, w: 8.596, d: 8.471 })
    }
}
export const aquatic = {
  x: X,
  z: Z,
  high,
  frame,
  areas,
  blocks,
  stairsX,
  n,
  depth,
  gap,
  half,
  centre,
  start,
  slabs,
}
function stair(v) {
  if (v < centre) return high
  if (v > start) return 0
  const f = (start - v) / depth
  if (f < 1) return (ceil(n * f) * high) / (2 * n)
  if (v > centre + depth) return high * 0.5
  return high * 0.5 + (ceil(((centre + depth - v) / depth) * n) * high) / (2 * n)
}
function side(u, b, r) {
  const west = b < 21.186 ? -43.65 : -35.81
  if (u < west - r || u > 35.81 + r) return
  if (u < west + 0.377 + r || u > 35.265 - r) return true
  if (u < -35.293 + r && b > 20.748 - r) return true
  return false
}
function ramp(u, v, r) {
  const b = abs(v)
  if (b > start + r + 0.097) return
  for (const x of stairsX) {
    const a = abs(u - x)
    if (a > half + r + 0.118) continue
    if (a >= half - r - 0.137 && b > centre - r - 0.128) return null
    return stair(b)
  }
}
function training(u, v, r) {
  const a = abs(u),
    b = abs(v)
  if (b > 29.899 - r) return a < 2.536 - r ? 0 : null
  if (
    abs(b - cz) + r >= 1.551 &&
    (abs(a - 3.16) < 0.133 + r || abs(a - 27.361) < 0.142 + r) &&
    b > 1.731 - r &&
    b < 25.453 + r
  )
    return null
  if (
    abs(a - cx) + r >= 1.625 &&
    (abs(b - 1.827) < 0.146 + r || abs(b - 25.321) < 0.139 + r) &&
    a > 3.035 - r &&
    a < 27.479 + r
  )
    return null
  for (const p of blocks) if (abs(u - p.x) < p.w * 0.5 + r && abs(v - p.z) < p.d * 0.5 + r) return null
  return 0
}
function deck(u, v, r) {
  if (abs(v) > 29.936 - r) return null
  for (const q of slabs) {
    if (u > q.a - 0.561 - r && u < q.b + 0.561 + r && v > q.near - 1.064 - r && v < q.far + 1.064 + r)
      return null
  }
  if (u < -42.174 + r && abs(v) < 17.866 + r) return null
  if (u < -34.392 + r && abs(v) > 19.646 - r) return null
  if (abs(v) > 28.776 - r && abs(u) > 4.662 - r && abs(u) < 27.908 + r) return null
  return high
}
export function poolFloor(x, z, prev = 0) {
  if (!near(x, z)) return
  const u = x - X,
    v = z - Z,
    b = abs(v)
  const edge = side(u, b, 0.309)
  if (edge === undefined) return prev > 0.44 ? null : undefined
  if (edge) return null
  const y = ramp(u, v, 0.299)
  if (y !== undefined) return y !== null && abs(y - prev) < 0.44 ? y : null
  if (prev > high - 0.316) return deck(u, v, 0.304)
  if (prev < 0.438) return training(u, v, 0.311)
  return null
}
function eye(x, z, y) {
  if (!near(x, z) || y > 9.76 || y < 0.05) return false
  const u = x - X,
    v = z - Z
  const edge = side(u, abs(v), 0.145)
  if (edge) return y < 8.665
  if (edge === undefined) return false
  const rise = ramp(u, v, 0.102)
  if (rise !== undefined) return rise === null ? y < stair(abs(v)) + 1.097 : y < rise + 0.135
  if (y > high - 0.21) {
    if (y < high + 0.113) return true
    if (u < -42 && abs(v) < 18.31) return y < high + 1.014
    return abs(v) > 29.66 && y < high + 1.464
  }
  if (y > 4.282) return true
  if (y > 2.393 && abs(v) < 29.168 && abs(u) > 4.01 && abs(u) < 26.68 && abs(v) > 2.719 && abs(v) < 24.412)
    return false
  return training(u, v, 0.132) === null
}
function name(x, z, y) {
  if (!inside(x, z) || y > high + 0.592 || y < -0.09) return
  const u = x - X,
    v = z - Z
  if (y >= high - 0.091)
    return (
      '综合训练馆 · ' +
      (u < -35.21 ? '西观景台' : abs(u) < 2.161 ? '双池中央步道' : u < 0 ? '西池池畔' : '东池池畔')
    )
  if (y > 0.1) return '综合训练馆 · ' + (u < 0 ? '西' : '东') + '侧楼梯'
  const q = areas.find((q) => abs(u - q.x) < 12.1 && abs(v - q.z) < 11.745)
  return '综合训练馆 · ' + (q?.name || (v < -25 ? '北门厅' : v > 25 ? '南门厅' : '一层走廊'))
}
const rooms = [],
  paths = [],
  stairs = []
function place(label, u, v, angle, floor = 1, alias = '') {
  rooms.push({
    name: label,
    building: '综合训练馆',
    alias: '训练馆 T-2 ' + (floor === 2 ? '游泳馆 游泳池 露天 泳道 ' : '健身房 ') + alias,
    x: X + u,
    z: Z + v,
    alt: floor === 2 ? high : 0,
    angle,
    floor,
    training: true,
    outdoor: floor === 2,
  })
}
const line = (...ps) => paths.push(ps.map(([u, v, h = 0]) => [X + u, Z + v, h]))
const upper = (...ps) => line(...ps.map((p) => [...p, high]))
const north = -27.689,
  south = 27.048,
  walk = 0.403,
  west = -30.081,
  east = 29.467
place('训练馆北门厅', 0, north, PI)
place('训练馆南门厅', 0, south, 0)
place('训练馆中央廊', 0, 0, PI * 0.537)
line(
  [0, -45.4],
  [0, -40.4],
  [0, -31.6],
  [0, north],
  [0, -cz],
  [0, 0],
  [0, cz],
  [0, south],
  [0, 31.5],
  [0, 35.89]
)
for (const q of areas) {
  const { x, z, s, i, name, alias } = q
  place(name, x, z, [0.811, 2.344, -0.861, -2.426][i], 1, alias)
  const side = s < 0 ? -29.103 : 28.919
  line([0, z], [x, z], [side, z])
  line([x, z < 0 ? north : 0], [x, z], [x, z > 0 ? south : 0])
}
for (const v of [north, 0, south]) line(...[-29.103, -cx, 0, cx, 28.919].map((x) => [x, v]))
for (const x of [-29.103, 28.919]) line(...[north, -18.619, -cz, 0, cz, 18.619, south].map((v) => [x, v]))
for (const x of stairsX) {
  for (const s of sides) {
    const st = s * start,
      md = s * (start - depth),
      up = s * (centre + depth)
    line(
      [x < 0 ? -29.103 : 28.919, s * 18.619],
      [x, s * 18.619],
      [x, st],
      [x, md, high * 0.5],
      [x, up, high * 0.5],
      [x, centre * s, high],
      [x, 0, high]
    )
    for (let i = 0; i < 2; i++)
      stairs.push({
        x: X + x,
        z: Z + (i ? up : st),
        base: i * high * 0.5,
        sn: 0,
        cs: s,
        n,
        d: depth,
        h: high * 0.5,
        dd: depth / n,
        w: half * 2,
        straight: true,
      })
  }
  upper([x, 0], [x < 0 ? west : east, 0])
}
for (const u of [west, walk, east]) upper(...[north, -19.0, 0, 18.8, south].map((v) => [u, v]))
for (const v of [north, south]) upper(...[west, slabs[1].u, walk, slabs[0].u, east].map((u) => [u, v]))
place('游泳馆池畔', walk, -19, 2.23, 2, '泳道 出发台')
place('双池中央步道', walk, 0, -1.26, 2)
place('双池南端', walk, south, -0.35, 2)
place('西池观景台', stairsX[0], 0, PI * 0.438, 2, '泳池 露台')
place('西池池畔', west, 0, PI * 0.319, 2)
place('东池池畔', east, 0, -PI * 0.719, 2)
for (const q of slabs)
  for (const v of [north, south]) {
    place(
      (q.u < 0 ? '西池' : '东池') + (v < 0 ? '北' : '南') + '出发台',
      q.u,
      v,
      v < 0 ? PI + 0.149 : 0.165,
      2,
      '跳台 泳道'
    )
  }
export const poolStack = {
  title: '综合训练馆',
  num: 2,
  h: high,
  inside,
  match: (p) => p.building === '综合训练馆',
}
function map(c, area, level) {
  c.save()
  c.translate(X, Z)
  area(-35.65, -30.36, 71.3, 60.72, '#f2e6cd')
  area(-43.62, -21.075, 8.168, 42.15, '#ebdec4')
  if (level === 2) {
    for (const q of slabs) {
      area(q.a, q.near, 25, 50, '#63b5c0')
      for (let i = 1; i < q.count; i++) area(q.a + i * 2.5 - 0.085, q.near, 0.17, 50, '#c4e8ea')
      for (let i = 0; i < q.count; i++)
        for (const t of [q.near - 0.859, q.far + 0.297])
          area(q.a + i * 2.5 + 0.843, t, 0.761, 0.659, '#325978')
    }
  } else {
    for (const q of areas) {
      area(q.x - 12.087, q.z - 11.753, 24.174, 23.506, '#987755')
      area(q.x - 11.841, q.z - 11.51, 23.682, 23.02, q.i === 1 ? '#db896f' : '#f5d7a6')
      area(q.x - 1.51, q.z - 11.876, 3.02, 23.752)
      area(q.x - 12.22, q.z - 1.433, 24.44, 2.866)
    }
    for (const p of blocks)
      area(p.x - p.w * 0.5, p.z - p.d * 0.5, p.w, p.d, ['#7c8c8f', '#417598', '#e4b880', '#81b3a4'][p.q.i])
  }
  for (const x of stairsX)
    for (const s of sides)
      for (const k of [0, 1]) {
        const start = s * (centre + k * (depth + gap))
        area(x - half, start, 2 * half, s * depth, '#f6f4df')
        for (let i = 0; i < n; i += 2)
          area(x - half, start + (s * depth * i) / n, 2 * half, s * 0.146, '#af8c64')
      }
  c.restore()
}
export const poolVenue = { name, floor: poolFloor, stairs, stack: poolStack, map, eye, paths, rooms }
