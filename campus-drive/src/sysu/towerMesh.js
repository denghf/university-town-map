import { pavilion, face } from './pavilion.js'
import { towers, xiao } from './xiaoPlan.js'
import { towerBounds, centres, rise } from './towerPlan.js'
import { finishFloor } from './materials.js'
import { towerContents } from './towerContents.js'

const { PI } = Math
const { l, r, west, east, near, front, gap, rear, back, far } = towerBounds
const { h } = xiao
const cream = 0xe6dfcc,
  oak = 0xb17949,
  brass = 0xbd9147,
  walnut = 0x764930,
  white = 0xf3ede1,
  milk = 0xfff1cf,
  dark = 0x424a48
const wingName = (s) => (s < 0 ? '北院' : '南院')
function buildKit(kit, q, s) {
  const p = pavilion(kit, { ...q, name: q.name + ' · ' + wingName(s) + '高区' }, xiao)
  const add = (name, key, r) => p.layer(wingName(s) + ' · ' + name, key, r, false)
  return {
    ...p,
    kit,
    s,
    walls: add('楼板与隔墙', 'hall', 344),
    floor: add('走廊与桥面', finishFloor(kit, 'porcelain'), 346),
    planks: add('共享空间地板', finishFloor(kit, 'parquet'), 278),
    trim: add('门窗与地脚', 'hall', 188),
    metal: add('展架与栏杆', 'metal', 167),
    items: add('桌椅和书架', 'hall', 141),
    fine: add('细部', 'litStone', 96),
    objects: add('展品', 'masonry', 148),
    light: add('灯盘', 'lamp', 163),
    deep: s < 0 ? 0x204f51 : 0x344869,
    leaf: s < 0 ? 0x4e7f6c : 0x53768c,
  }
}
const rect = (g, x, z, X, Z) => [
  [x, g.s * z],
  [X, g.s * z],
  [X, g.s * Z],
  [x, g.s * Z],
]
function slab(g, k) {
  const s = g.s,
    y = h * k,
    { walls: b, floor: f, trim: t } = g
  const ledge = k === 3
  const outline = ledge
    ? rect(g, -14.58, 16.387, 14.58, 28.39)
    : [
        [l, s * near],
        [r, s * near],
        [r, s * gap],
        [east, s * gap],
        [east, s * front],
        [west, s * front],
        [west, s * gap],
        [l, s * gap],
      ]
  const hole = (v) => rect(g, rise.left - 0.013, v - 1.334, rise.right + 0.013, v + 1.334)
  const surface = { p: outline, holes: ledge ? [] : [hole(k % 2 === 0 ? rise.even : rise.odd)] }
  b.prism(surface, y - 0.221, y + 0.032, cream)
  f.poly(surface, y + 0.054, 0xf1e6cd, 5.769)
  const ceiling = { p: outline, holes: k === 9 ? [] : [hole(k % 2 === 0 ? rise.odd : rise.even)] }
  b.prism(ceiling, y + h - 0.348, y + h - 0.243, white)
  if (ledge) {
    for (const side of [-1, 1]) b.box(side * 14.562, y + 2.101, s * 22.497, 0.194, 4.267, 12.085, cream)
    b.box(0, y + 2.081, s * 28.343, 29.186, 4.293, 0.213, cream)
    return
  }
  const lower = {
    p: [
      [l, rear * s],
      [west, rear * s],
      [west, back * s],
      [east, back * s],
      [east, rear * s],
      [r, rear * s],
      [r, far * s],
      [l, far * s],
    ],
  }
  b.prism(lower, y - 0.223, y + 0.037, cream)
  f.poly(lower, y + 0.055, 0xf1e6cd, 5.769)
  b.prism(lower, y + h - 0.347, y + h - 0.241, white)
  for (const a of centres) {
    f.poly({ p: rect(g, a - 3.55, gap, a + 3.55, rear) }, y + 0.052, 0xdbc4a4, 5.147)
    b.box(a, y + h - 0.283, (s * (rear + gap)) / 2, 6.968, 0.219, rear - gap - 0.013, cream)
    for (const u of [-1.471, 1.471]) {
      t.box(a + u, y + 0.055, (s * (gap + rear)) / 2, 0.073, 0.015, rear - gap + 0.176, g.deep)
    }
  }
}

// Clockwise and anticlockwise runs share the same tread polygon, and
// the location of the stair opening comes directly from the walking plan.
function flight(g, q) {
  const { base: y, z: v, sign: t, n, d, dd, w } = q
  const s = g.s,
    z = s * v,
    b = g.walls,
    m = g.metal
  const run = (i) => t * (i * dd - d / 2)
  const tread = (i, a, h) => [run(i), y + h, z + a]
  const dh = h / n
  for (let i = 0; i < n; i++) {
    const x = run(i + 0.5),
      height = y + (i + 1) * dh
    b.box(x, height - 0.044, z, dd + 0.026, 0.193, w - 0.285 + (i % 2) * 0.018, i % 2 ? 0xd7c9b6 : 0xc8bdac)
    m.box(x - t * (dd * 0.5 - 0.042), height + 0.049, z, 0.057, 0.019, w - 0.433, brass)
    if (i % 4 === 1)
      for (const u of [-1, 1])
        g.light.box(x - t * (dd * 0.5 + 0.012), height - 0.042, z + u * 0.911, 0.027, 0.037, 0.214, 0xffe8b4)
  }
  // A thin concrete waist ties the risers to the landings, with
  // an underside following the incline and closed stringers.
  const a = tread(0, -1.183, -0.142),
    B = tread(n, -1.183, h - 0.142),
    c = tread(n, 1.183, h - 0.142),
    D = tread(0, 1.183, -0.142)
  b.quad(...(t > 0 ? [a, B, c, D] : [a, D, c, B]), cream)
  for (const side of [-1, 1]) {
    const u = side * 1.194
    for (let j = 0; j < 12; j++) {
      const i = 0.28 + j * 2.478
      m.box(run(i), y + i * dh + 0.538, z + u, 0.067, 1.215, 0.092, dark)
    }
    for (const [ht, r] of [
      [0.126, 0.106],
      [0.624, 0.026],
      [1.116, 0.057],
    ]) {
      m.beam(tread(0, u, ht), tread(n, u, ht), r, ht < 0.918 ? dark : oak, 8)
    }
    b.box(0, y + h + 0.198, z + side * 1.355, d + 0.143, 0.526, 0.144, cream)
    m.box(0, y + h + 1.127, z + side * 1.355, d + 0.235, 0.107, 0.151, oak)
    for (let j = 0; j < 15; j++)
      m.box(run(0.223 + j * 1.952), y + h + 0.714, z + side * 1.355, 0.054, 0.795, 0.048, 0x696e6d)
  }
  b.box(run(0), y + h + 0.568, z, 0.138, 1.116, 2.703, g.deep)
  m.box(run(0), y + h + 1.129, z, 0.194, 0.096, 2.717, oak)
  b.box(run(n) + t * 0.047, y + h * 0.501, z, 0.112, h - 0.048, 2.655, cream)
  const f = face(run(0), z, -t * PI * 0.5)
  f.box(b, 0, y + h - 0.736, 0.024, 2.62, 0.876, 0.133, g.deep)
  g.tag(q.k + 2 + 'F   ↑', ...f.pos(0, y + h - 0.732, 0.093), 2.39, 0.602, f.dir, { color: '#ffe8b6' })
  g.tag('↓  ' + (q.k + 1) + 'F', ...f.pos(0, y + h + 0.602, -0.071), 2.34, 0.592, f.dir + PI, {
    color: '#f1d493',
  })
}
function mark(g, f, label, y, w, sub, tone = g.deep) {
  f.box(g.trim, 0, y, 0.115, w, 0.858, 0.18, tone)
  f.box(g.light, 0, y + 0.417, 0.222, w - 0.157, 0.049, 0.118, 0xffe3a6)
  g.tag(label, ...f.pos(0, y, 0.207), w - 0.121, 0.782, f.dir, { color: '#fff5e1', sub })
}
function stairsHall(g, k) {
  const s = g.s,
    y = k * h
  const wall = face(0, s * (k === 3 ? 28.24 : 28.526), s < 0 ? 0 : PI, 8.56)
  const lib = k === 3 ? '上层公共展廊' : (s < 0 ? towers.indices[0] : towers.indices[1]).storeys[k - 4].title
  wall.box(g.walls, 0, y + 2.099, -0.014, 8.799, 4.149, 0.136, 0xdecaac)
  for (let i = -13; i <= 13; i++)
    wall.box(g.trim, i * 0.317, y + 2.187, 0.073, 0.157, 3.569, 0.082, i % 2 ? oak : walnut)
  mark(
    g,
    wall,
    k + 1 + 'F   ' + wingName(s) + '  ·  ' + lib,
    y + 2.251,
    6.473,
    'EAST CAMPUS   /   ' + (s < 0 ? 'NORTH' : 'SOUTH')
  )
  for (const x of [-10.372, 10.37]) for (const v of [20.087, 25.324]) illuminate(g, x, v, y)
  if (k > 3)
    for (const j of [-1, 1]) {
      const f = face(j * rise.turn, near * s, s < 0 ? PI : 0)
      const label =
        (j === -1) === (k % 2 === 0) ? '下楼至 ' + k + ' F' : k < 9 ? '上楼至 ' + (k + 2) + ' F' : '十层展廊'
      mark(g, f, label, y + 2.124, 3.495, k === 4 ? 'ATRIUM  ·  4F' : wingName(s) + '楼梯')
    }
}
function illuminate(g, x, v, y) {
  g.trim.box(x, y + 4.113, v * g.s, 1.849, 0.216, 0.596, dark)
  g.light.box(x, y + 4.009, v * g.s, 1.742, 0.069, 0.525, milk)
}

function exterior(g, y) {
  const { walls: b, metal: m, trim: t, s } = g
  const length = r - l
  for (const d of [near, far]) {
    b.box((l + r) / 2, y + 2.116, d * s, length + 0.123, 4.314, 0.231, cream)
    t.box((l + r) / 2, y + 0.176, d * s, length + 0.177, 0.317, 0.259, g.leaf)
  }
  for (const u of [l, r])
    for (const [a, c] of [
      [near, gap],
      [rear, far],
    ]) {
      b.box(u, y + 2.129, (s * (a + c)) / 2, 0.223, 4.271, c - a + 0.136, cream)
      t.box(u, y + 0.166, (s * (a + c)) / 2, 0.248, 0.337, c - a - 0.003, walnut)
    }
  // Broad reveals connect the indoor wall line with the original courtyard glass.
  const window = (f, span) => {
    f.box(b, 0, y + 0.413, -0.343, span + 0.11, 0.875, 1.014, cream)
    f.box(t, 0, y + 0.889, -0.332, span + 0.09, 0.131, 1.059, oak)
    f.box(b, 0, y + 3.897, -0.311, span + 0.18, 0.721, 1.041, white)
    const n = Math.ceil(span / 3.07)
    for (let i = 0; i <= n; i++) f.box(m, span * (i / n - 0.5), y + 2.155, -0.633, 0.103, 2.829, 0.257, dark)
    f.box(m, 0, y + 2.892, -0.61, span - 0.01, 0.082, 0.323, dark)
  }
  window(face((west + east) / 2, s * front, s < 0 ? 0 : PI), east - west)
  window(face((west + east) / 2, s * back, s < 0 ? PI : 0), east - west)
  for (const [i, u] of [west, east].entries())
    for (const [a, c] of [
      [front, gap],
      [rear, back],
    ]) {
      window(face(u, (s * (a + c)) / 2, ((i === 0 ? -1 : 1) * PI) / 2), c - a)
    }
  for (const [i, x] of centres.entries())
    for (const d of [gap, rear]) {
      const sign = d === gap ? -s : s
      const low = i === 0 ? l : east,
        high = i === 0 ? west : r
      for (const [u, v] of [
        [low, x - 1.918],
        [x + 1.918, high],
      ]) {
        b.box((u + v) / 2, y + 2.127, s * d + 0.099 * sign, v - u, 4.301, 0.225, cream)
        t.box((u + v) / 2, y + 0.31, s * d + 0.113 * sign, v - u + 0.017, 0.592, 0.297, g.deep)
      }
      mark(
        g,
        face(x, s * d + 0.15 * sign, sign === 1 ? 0 : PI),
        (i ? '东' : '西') + '连廊',
        y + 3.681,
        3.718,
        'SKY BRIDGE'
      )
    }
}

function partitions(g, f, y) {
  const { s, walls: b, trim: t } = g
  for (const [x, d, w, z] of f.partitions) {
    const extra = w > z ? 0.023 : 0
    b.box(x, y + 2.066, d * s, w, 4.155 + extra, z, white)
    t.box(x, y + 0.153, d * s, w + 0.041, 0.295 + extra, z + 0.038, g.deep)
    t.box(x, y + 1.008, d * s, w + 0.037, 0.093 + extra, z + 0.041, oak)
  }
  for (const q of f.rooms) {
    const { x, z, a, span, depth, door } = q
    const w = a ? depth : span,
      d = a ? span : depth
    g.planks.poly(
      { p: rect(g, x - w / 2 + 0.091, z - d / 2 + 0.094, x + w / 2 - 0.091, z + d / 2 - 0.094) },
      y + 0.066,
      0xecd5b1,
      5.471
    )
    const u = door[0],
      v = door[1] * s
    // The doors face the circulation ring; the furniture frame faces in.
    const dir = a ? (-a * PI) / 2 : s < 0 ? 0 : PI
    const F = face(u, v, dir)
    const half = a ? 1.262 : 1.198
    F.box(b, 0, y + 3.543, 0, 2 * half + 0.051, 1.319, 0.191, white)
    F.box(t, 0, y + 2.919, 0, 2 * half + 0.197, 0.103, 0.326, walnut)
    for (const j of [-1, 1]) {
      F.box(t, j * half, y + 1.499, 0.014, 0.118, 2.981, 0.28, walnut)
      F.box(g.metal, j * (half + 0.041), y + 1.905, 0.136, 0.059, 2.087, 0.095, brass)
      F.box(t, j * 4.756, y + 1.961, 0.096, 4.417, 1.521, 0.063, 0xe1cba5)
      F.box(t, j * 4.756, y + 1.978, 0.133, 4.175, 1.338, 0.047, g.leaf)
      F.box(g.metal, j * 4.759, y + 1.719, 0.147, 3.878, 0.027, 0.058, brass)
      g.tag(
        f.k + 1 + 'F    /    ' + (j < 0 ? wingName(s) : f.title),
        ...F.pos(j * 4.756, y + 2.039, 0.159),
        3.486,
        0.491,
        dir,
        { color: '#f4edd8' }
      )
    }
    mark(g, F, q.name, y + 3.498, 4.618, '0' + (q.ix + 1) + '    /    ' + (f.k + 1) + 'F')
    for (const j of [-1, 0, 1])
      for (const m of [-1, 1]) {
        const a = q.a ? m * 0.248 : j * 0.319,
          d = q.a ? j * 0.297 : m * 0.242
        illuminate(g, x + w * a, z + depth * d, y)
      }
  }
  for (let x of [-19.418, 18.951]) {
    for (let d of [25.747, 31.127, 36.665, 42.081, 47.175, 72.713, 78.395, 83.847, 89.081, 94.261])
      illuminate(g, x, d, y)
  }
  for (let x of centres) {
    for (let v of [49.113, 54.938, 60.477, 65.959, 71.221]) illuminate(g, x, v, y)
  }
  for (let i = 0; i < 10; i++) illuminate(g, -27.019 + i * 5.812, 101.174, y)
}

export function towerLevels(kit, q) {
  for (const tower of towers.indices) {
    const g = buildKit(kit, q, tower.s)
    slab(g, 3)
    stairsHall(g, 3)
    for (const p of tower.flights) flight(g, p)
    for (const f of tower.storeys) {
      const y = h * f.k
      slab(g, f.k)
      stairsHall(g, f.k)
      exterior(g, y)
      partitions(g, f, y)
      towerContents(g, f, y + 0.068)
    }
    g.commit()
  }
}
