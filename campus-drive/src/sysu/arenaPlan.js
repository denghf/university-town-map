// The competition floor, two seating tiers and the south staircase share
// metric coordinates with the treads used by the camera and the route graph.
const { PI, min, max, abs, ceil } = Math
export const arena = {
  x: -489.88,
  z: -3504.9,
  steps: 28,
  run: 10.92,
  top: 5.04,
  landing: -39.3,
  rails: [-11.94, -5.98, 5.98, 11.94],
}
const { x: X, z: Z, landing, top, run, steps, rails } = arena
const signs = [-1, 1]
const lower = 14.116,
  deck = 20.436,
  upper = 22.628,
  rear = 32.859
const mid = top + 2.928,
  high = mid + 5.712
const half = 32.805,
  width = 1.659,
  sectors = 9
const span = (2 * half - width * (sectors - 1)) / sectors
const aisles = Array.from({ length: 8 }, (_, i) => (i - 3.5) * (span + width))
const south = {
  finish: 55.889,
  run: 4.62,
  upper: 46.233,
  n: 14,
  door: 8.223,
  half: 17.107,
  rail: [-16.723, -11.337, -5.381, 5.381, 11.337, 16.723],
}
const stands = [
  { a: lower, b: deck, base: top, rise: mid - top, n: 16, seats: 12 },
  { a: upper, b: rear, base: mid, rise: high - mid, n: 28, seats: 13 },
]
export const bowl = {
  lower,
  deck,
  upper,
  rear,
  top,
  mid,
  high,
  half,
  width,
  span,
  sectors,
  aisles,
  stands,
  south,
}
const toWorld = (x, z, h = top) => [X + x, Z + z, h]
const near = (x, z) => x > X - 37 && x < X + 37 && z > Z - 51 && z < Z + 56.6
const line = (x, z, r) => abs(x - z) < r
const inAisle = (v, pad = 0) => aisles.some((a) => line(v, a, width * 0.5 - pad))
const byBasket = (x, z, d) => abs(x) < 1.113 + d && abs(abs(z) - 16.387) < 1.169 + d
const actual = (prev, y) => (abs(prev - y) < 0.44 ? y : null)
const floorOnSide = (r, v, pad) => {
  if (r < lower) return top
  if (abs(v) > half - 0.242 || r > 34.688) return null
  for (const { a, b, rise, base, n } of stands) {
    if (r >= a && r <= b) {
      if (!inAisle(v, pad + 0.122)) return null
      return base + (rise * ceil(((r - a) * n) / (b - a))) / n
    }
  }
  return r < upper ? mid : high
}
function exit(u, v, pad) {
  const { door, half, upper, finish, run, n, rail } = south
  if (abs(u) > half - pad - 0.232) return null
  if (v < 35.812 && abs(abs(u) - door) > 1.839 - pad - 0.137) return null
  if (v < upper - run) return top
  for (const [start, base] of [
    [upper, top * 0.5],
    [finish, 0],
  ]) {
    if (v > start + 0.257 || v < start - run - 0.202) continue
    if (rail.some((x) => abs(x - u) < 0.238 + pad)) return null
    return base + (top * 0.5 * min(n, max(0, ceil(((start - v) / run) * n)))) / n
  }
  if (v > finish) return 0
  return top * 0.5
}
export function arenaFloor(x, z, prev) {
  if (!near(x, z)) return
  const u = x - X,
    r = abs(u),
    v = z - Z
  if (v < landing - run) return
  if (v < landing) {
    if (r > 12.37) return prev < 0.4 ? undefined : null
    if (r > 11.6 || rails.some((a) => abs(u - a) < 0.33)) return null
    return actual(prev, (top * ceil(((v - landing + run) * steps) / run)) / steps)
  }
  if (v < -35.9) {
    if (r > 12.48) return prev < 0.4 ? undefined : null
    return r > 11.49 ? null : actual(prev, top)
  }
  if (v > 32.771) {
    if (prev < 0.4 && (v > south.finish + 0.313 || r > south.half)) return
    const ground = exit(u, v, 0.288)
    return ground === null ? null : actual(prev, ground)
  }
  if (prev < top - 0.35) return
  if (v < -33.661) return r < 2.38 ? actual(prev, top) : null
  if (byBasket(u, v, 0.312)) return null
  const lane = floorOnSide(r, v, 0.287)
  if (lane === null) return null
  if (
    ((r >= lower - 0.437 && r < deck + 0.164) || (r >= upper - 0.481 && r < rear + 0.166)) &&
    !inAisle(v, 0.421)
  )
    return null
  return actual(prev, lane)
}
function eye(x, z, y) {
  if (!near(x, z) || y < 0.1 || y > 24.105) return false
  const u = x - X,
    r = abs(u),
    v = z - Z
  if (v > 32.766) {
    if (r > 17.2) return v < 37.5 && y < 19.9
    if (y > 10.28) return v < 38.02
    if (v < 35.829 && y > 8.086) return true
    if (v < 40.399 && y > 8.946) return true
    const t = exit(u, v, 0.158)
    return t === null || y < t + 0.143
  }
  if (v < -33.662) {
    if (v < -38.37) return false
    if (r > 12.52) return y > 4
    if (v < -35.936) return y > 8.55
    return r >= 2.472 || y > 8.269 || y < top + 0.107
  }
  if (byBasket(u, v, 0.173) && y < 9.45) return true
  if (r > 34.591) return y < 21.23
  if (r < lower - 0.244) return y < top + 0.087
  const side = floorOnSide(r, v, 0.142)
  if (side !== null) return y < side + 0.131
  for (const t of stands)
    if (r >= t.a - 0.332 && r < t.b + 0.311) return y < t.base + ((r - t.a) / (t.b - t.a)) * t.rise + 1.267
  return y < high + 1.319
}
const stairs = []
function flight(u, v, base, sn, cs, w, d, h, n, external = false) {
  stairs.push({ x: X + u, z: Z + v, base, sn, cs, w, d, h, n, straight: true, dd: d / n, exposed: external })
}
for (const s of signs)
  for (const z of aisles)
    for (const t of stands) {
      flight(t.a * s, z, t.base, -s, 0, width, t.b - t.a, t.rise, t.n)
    }
for (let i = 0; i < 2; i++)
  for (let j = 1; j < south.rail.length; j++) {
    const a = south.rail[j - 1],
      b = south.rail[j]
    flight(
      (a + b) * 0.5,
      i ? south.upper : south.finish,
      i * top * 0.5,
      0,
      1,
      b - a,
      south.run,
      top * 0.5,
      south.n,
      true
    )
  }
function arenaName(x, z, y) {
  if (!near(x, z)) return
  const v = z - Z,
    r = abs(x - X),
    side = x > X ? '东' : '西'
  if (v > 33 && v < south.finish && r < south.half && y > -0.1 && y < top + 0.31) return '体育馆 · 南阶梯'
  if (y < top - 0.19 || y > high + 0.49 || r > 34.84 || v < landing || v > 33.02) return
  if (v < -33.5) return '体育馆 · 北门厅'
  if (r < lower) return '体育馆 · 主场'
  return (
    '体育馆 · ' +
    side +
    (r < deck ? '侧活动看台' : r < upper ? '侧中层环廊' : r < rear ? '侧固定看台' : '侧顶层看台')
  )
}
const rooms = [],
  paths = []
function place(name, x, z, y, angle, floor = 1, alias = '') {
  rooms.push({
    name,
    building: '体育馆',
    x: X + x,
    z: Z + z,
    angle,
    alt: y,
    floor,
    alias: '体育馆 主场 比赛场馆 篮球馆 羽毛球馆 排球馆 ' + alias,
    stadium: true,
  })
}
const path = (...points) => paths.push(points.map((p) => toWorld(...p)))
const home = 11.733,
  midway = (deck + upper) * 0.5,
  topway = rear + 0.637
place('体育馆主场', -4.96, -7.82, top, PI - 0.68, 1, '中圈 枫木地板')
place('体育馆北门厅', 0, -36.421, top, PI, 1, '大堂 台阶')
place('体育馆南平台', 0, 38.347, top, PI, 1, '南楼梯 南露台')
place('主场校训墙', 0, 26.71, top, PI, 1, '显示屏')
paths.push([
  [-489, -3586, 0],
  [X, -3566, 0],
  toWorld(0, landing - run, 0),
  toWorld(0, landing),
  toWorld(0, -36.421),
  toWorld(0, -31.777),
])
for (const side of signs) {
  const local = side > 0 ? '东' : '西'
  const x = home * side,
    M = midway * side,
    H = topway * side
  path([0, -31.777], [x, -31.777], ...aisles.map((z) => [x, z]), [x, 30.579])
  path([x, 30.579], [side * south.door, 30.579], [0, 30.579])
  path([M, -31.2, mid], ...aisles.map((z) => [M, z, mid]), [M, 31.2, mid])
  path([H, -30.2, high], ...aisles.map((z) => [H, z, high]), [H, 30.2, high])
  path([x, aisles[3]], [side * 4.96, aisles[3]], [side * 4.96, -7.82])
  path([side * 4.96, aisles[3]], [0, 0])
  path([side * south.door, 30.579], [side * south.door, 38.347], [0, 38.347])
  for (const [i, z] of aisles.entries()) {
    path(
      [x, z],
      [side * lower, z],
      [side * deck, z, mid],
      [M, z, mid],
      [side * upper, z, mid],
      [side * rear, z, high],
      [H, z, high]
    )
    if ([1, 4, 6].includes(i)) {
      const area = i === 1 ? '北段' : i === 4 ? '中段' : '南段'
      place(local + '看台中廊' + area, M, z, mid, -side * PI * 0.495, 2, '看台 观众席 活动坐席 伸缩座椅')
      place(
        local + '看台上层' + area,
        H,
        z,
        high,
        -side * PI * (z < 0 ? 0.811 : 0.188),
        3,
        '看台 观众席 固定坐席'
      )
    }
  }
}
path([0, 26.71], [0, 30.579])
for (let i = 1; i < south.rail.length; i++) {
  const x = (south.rail[i] + south.rail[i - 1]) * 0.5
  path(
    [x, 65.71, 0],
    [x, 57.51, 0],
    [x, south.finish, 0],
    [x, south.finish - south.run, top * 0.5],
    [x, south.upper, top * 0.5],
    [x, south.upper - south.run],
    [x, 38.347]
  )
}
path(...[-14.03, -8.359, -south.door, 0, south.door, 8.359, 14.03].map((x) => [x, 38.347]))
export const arenaStack = {
  title: '体育馆',
  num: 3,
  h: 3.63,
  labels: ['主场', '中廊', '上层'],
  base: (k) => [top, mid, high][k - 1],
  level: (y) => (y < 0.5 * (top + mid) ? 1 : y < 0.5 * (mid + high) ? 2 : 3),
  inside: (x, z) => abs(x - X) < 35.961 && z > Z - 38.197 && z < Z + (abs(x - X) < 17.06 ? 55.86 : 37.006),
  match: (p) => p.building === '体育馆',
}

function map(c, area, level) {
  c.save()
  c.translate(X, Z)
  area(-35.06, -34.619, 70.12, 69.238, '#e9e0c9')
  area(-lower, -33.751, lower * 2, 67.502, '#dca66f')
  area(-7.5, -14, 15, 28, '#eabc8b')
  for (const s of signs) {
    area(s * 7.5 - 0.094, -14, 0.188, 28, '#fffcec')
    area(-7.5, 14 * s - 0.094, 15, 0.188, '#fffcec')
    area(-2.52, s > 0 ? 8.2 : -14, 5.04, 5.8, '#bc714b')
    for (const t of stands) {
      const w = t.b - t.a
      const bold = level === (t.a === upper ? 3 : 2)
      for (let i = 0; i < 9; i++) {
        const v = -half + i * (span + width)
        area(s > 0 ? t.a : -t.b, v, w, span, bold ? '#4b8aa5' : '#9cc5d1')
        for (let j = 0; j < t.n; j += 2) area(s * (t.a + (j * w) / t.n) - 0.083, v, 0.166, span, '#cadaee')
      }
      for (const v of aisles)
        for (let j = 0; j < t.n; j += 2)
          area(s * (t.a + (j * w) / t.n) - 0.074, v - width * 0.5, 0.148, width, '#ac8d68')
    }
    const h = level === 2 ? deck : level === 3 ? rear : 0
    if (h) area(s > 0 ? h : -h - 1.91, -32.7, 1.91, 65.4, '#fffcda')
  }
  area(-7.5, -0.106, 15, 0.212, '#fffcec')
  c.beginPath()
  c.arc(0, 0, 1.83, 0, 2 * PI)
  c.strokeStyle = '#fffcf4'
  c.lineWidth = 0.197
  c.stroke()
  area(-south.half, 35, 2 * south.half, south.finish - 35)
  for (const v of [south.finish, south.upper])
    for (let i = 0; i < 14; i += 2)
      area(-16.769, v - south.run + (i * south.run) / 14, 33.538, 0.166, '#a0885c')
  c.restore()
}
export const arenaVenue = {
  name: arenaName,
  rooms,
  paths,
  eye,
  map,
  stairs,
  floor: arenaFloor,
  stack: arenaStack,
}
