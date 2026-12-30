// The tall limestone frame sits on the southern elevation of Lan Garden 5.
// The exterior is referenced from SYSU's public architectural photographs.
// Upper plant and the secondary faces are visual approximations.
import * as T from 'three'
import { tau } from './kit.js'
import { computingHall } from './computingHall.js'
import { shopGlass } from './materials.js'
import { superCourt } from './researchPlan.js'

const { sin, cos, atan2, hypot, ceil, round, abs } = Math
const ivory = 0xece6d7,
  cap = 0xd1c6b2,
  brick = new T.Color(1.23, 1.38, 1.3),
  red = 0x854a39
const frame = 0x384843,
  aluminium = 0xa8adaa,
  windowBlue = 0x324958,
  sapphire = 0x233e55
function volumes(kit, q) {
  const name = (q.name || '兰园5号连廊') + ' · ' + q.id
  const layers = []
  kit.owner(name)
  function make(label, key, limit, cast = true) {
    const b = kit.batch(key)
    layers.push([b, label, key, limit, cast])
    return b
  }
  const solid = make('赤陶砖墙与女儿墙', 'brick', 1890),
    stone = make('米白色挑檐和柱廊', 'masonry', 1880)
  const glass = make('带形深色玻璃', 'glass', 1525),
    lit = make('通亮窗格', 'reading', 1013)
  const steel = make('中庭与铝窗', 'metal', 654),
    rim = make('金属窗框及瓷砖缝', 'metal', 215, false)
  const panes = make('入口及连桥透明幕墙', shopGlass(kit), 1223, false)
  const lamp = make('廊下照明', 'lamp', 412, false)
  const roof = make('天台与屋面设备', 'masonry', 922)
  function commit() {
    for (const [b, tag, key, r, c] of layers) kit.finish(b, name, key, r, c, tag)
  }
  return { q, kit, solid, stone, glass, lit, steel, rim, lamp, roof, panes, commit }
}
function segment(a, b, i) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    w = hypot(dx, dz)
  const dir = -atan2(dz, dx)
  const c = cos(dir),
    s = sin(dir)
  // Local u from the middle of each wall, v along its outward normal.
  const point = (u, y, v = 0) => [(a[0] + b[0]) / 2 + u * c + v * s, y, (a[1] + b[1]) / 2 - u * s + v * c]
  const box = (b, u, y, v, W, H, D, t) => b.box(...point(u, y, v), W, H, D, t, dir)
  return { point, box, w, dir, i, c, s }
}
function walls(q) {
  return [q.p, ...q.holes].flatMap((p) => p.map((a, i) => segment(a, p[(i + 1) % p.length], i)))
}
function parapet(b, m, ceiling) {
  const { solid, stone } = b,
    { w, point, box } = m
  const n = round(w / 2.891)
  // Open rectangular slots allow a true silhouette against the sky.
  if (n < 2) {
    solid.quad(
      point(-w / 2, ceiling + 0.099),
      point(w / 2, ceiling + 0.099),
      point(w / 2, ceiling + 1.978),
      point(-w / 2, ceiling + 1.978),
      brick,
      w / 5,
      0.39
    )
    return
  }
  for (let j = 0; j < n; j++) {
    const u = w * ((j + 0.5) / n - 0.5)
    box(solid, u, ceiling + 0.94, -0.008, w / n - 1.162, 1.934, 0.37, brick)
    if (j === 0 || j === n - 1) {
      const s = j ? -1 : 1
      box(stone, (-w / 2 + 0.367) * s, ceiling + 0.947, -0.035, 0.313, 1.92, 0.333, red)
    }
  }
  box(solid, 0, ceiling + 0.241, -0.018, w - 0.128, 0.503, 0.417, brick)
}
function ribbon(b, m, u, y, width, h, n, floor, off = 0.049) {
  const { glass, lit, steel, rim } = b,
    { box } = m
  const step = width / n
  box(steel, u, y, off, width + 0.108, h + 0.124, 0.116, frame)
  for (let j = 0; j < n; j++) {
    const center = u - width * 0.5 + (j + 0.5) * step
    const tone = (m.i * 13 + floor * 7 + j * j * 3 + j * 13) % 23
    const color = tone < 11 ? windowBlue : tone < 16 ? 0x435a64 : tone < 21 ? 0x344556 : 0x52616b
    box(tone < 7 ? lit : glass, center, y, off + 0.078, step - 0.06, h, 0.071, color)
    box(rim, center + step * 0.5 - 0.022, y, off + 0.111, 0.043, h + 0.021, 0.054, 0x788582)
    if ((tone === 12 || tone === 18) && h > 1.7) {
      box(glass, center, y + 0.245 * h, off + 0.172, step - 0.116, h * 0.254, 0.134, 0x5b798a)
      box(rim, center, y + 0.118 * h, off + 0.213, step - 0.083, 0.038, 0.101, aluminium)
    }
  }
  for (const r of [-0.173, 0.328]) box(rim, u, y + h * r, off + 0.151, width + 0.056, 0.046, 0.05, frame)
  box(steel, u, y - h * 0.5 - 0.057, off + 0.119, width + 0.191, 0.069, 0.235, 0x8d9086)
}
function plates(b, height) {
  const { q, solid, stone, roof } = b
  const ceiling = height - 2.06
  const main = q.id === '1388144104'
  for (const { i, w, point, box } of walls(q)) {
    const band = (l, r, base = 0.047, top = ceiling - 0.088) => {
      if (r <= l + 0.012) return
      solid.quad(
        point(l, base),
        point(r, base),
        point(r, top),
        point(l, top),
        brick,
        (r - l) / 6,
        (top - base) / 6
      )
      if (base < 0.1)
        box(stone, (l + r) * 0.5, 0.208, 0, r - l + 0.037, 0.374 - 0.003 * (i % 3), 0.366, 0x746657)
    }
    if (i === q.entry.edge) {
      const gap = main ? 13.77 : 2.531
      band(-w * 0.5, -gap)
      band(gap, w * 0.5)
      band(-gap, gap, main ? 8.729 : 3.377)
    } else if (i === (main ? 1 : 4)) {
      const u = main ? 0 : -2.108
      band(-w * 0.5, w * 0.5, 0.047, 5.427)
      band(-w * 0.5, u - 3.933, 5.426)
      band(u + 3.933, w * 0.5, 5.426)
      band(u - 3.933, u + 3.933, 10.768)
    } else band(-w * 0.5, w * 0.5)
  }
  stone.border(q, ceiling - 0.098, 0.31, 0.271, 0x79483c)
  roof.prism(q, ceiling - 0.086, ceiling + 0.098, cap, 0xa19e8f)
  stone.border(q, height - 0.116, 0.552, 0.287, ivory)
  for (const m of walls(q)) parapet(b, m, ceiling)
}
function mainFront(b, m) {
  const { box, point, dir } = m
  const { kit, stone, steel, rim, panes, lamp } = b
  const { h, span, porch } = superCourt
  box(stone, 0, 15.154, 0.423, span, 12.594, 0.891, 0xd7cebb)
  for (const s of [-1, 1]) box(stone, s * 15.381, 4.514, 0.479, 3.557, 8.973, 1.158, 0xd7cebb)
  for (let i = -6; i <= 6; i++) {
    const x = 2.102 * i
    const low = abs(i) < 2 ? 3.338 : 0.128
    panes.quad(
      point(x - 1.051, low, 1.108),
      point(x + 1.051, low, 1.108),
      point(x + 1.051, 8.812, 1.108),
      point(x - 1.051, 8.812, 1.108),
      0x376073
    )
    for (const y of [3.361, 5.395, 7.273]) box(rim, x, y, 1.159, 2.093, 0.074, 0.107, aluminium)
    const base = i === -1 || i === 0 ? 3.292 : 0.071
    box(steel, x + 1.051, (8.823 + base) * 0.5, 1.143, 0.084, 8.823 - base, 0.128, 0x455963)
    if (abs(i) >= 2) box(steel, x, 0.127, 1.127, 2.098, 0.173, 0.192, frame)
  }
  for (const s of [-1, 1]) {
    box(stone, s * 15.677, 12.398, 1.24, 2.941, 23.63, 2.551, ivory)
    box(stone, s * 15.69, 0.459, 1.38, 3.068, 0.852, 2.739, 0x796b5b)
    for (let j = 1; j <= 22; j++)
      box(rim, s * 15.675, 0.834 + j * 0.911, 2.532, 2.929, 0.021, 0.027, 0xb3ada0)
    box(stone, s * 10.479, 15.518, 1.351, 1.566, 12.685, 1.173, ivory)
    for (let j = 0; j < 3; j++) ribbon(b, m, s * 12.786, 11.391 + 3.632 * j, 2.755, 2.784, 2, j, 1.093)
  }
  // Atrium fins stand well clear of the glazing. Each has its own return.
  box(stone, 0, 15.573, 1.166, 18.945, 11.971, 0.913, ivory)
  ribbon(b, m, 0, 15.311, 15.734, 7.823, 10, 9, 1.624)
  for (let j = -5; j <= 5; j++) box(stone, j * 1.578, 15.312, 1.919, 0.157, 7.892, 0.517, ivory)
  for (const v of [11.399, 19.206]) box(stone, 0, v, 1.78, 16.041, 0.152, 0.472, ivory)
  for (const s of [-1, 1]) ribbon(b, m, 8.613 * s, 15.312, 1.128, 8.135, 1, 8, 1.711)
  box(stone, 0, h - 1.773, 2.304, span + 1.24, 2.98, 1.667, ivory)
  box(steel, 0, h - 0.18, 2.278, span + 1.823, 0.245, 2.124, aluminium)
  box(stone, 0, h - 3.291, 2.447, span + 0.971, 0.16, 1.593, cap)
  kit.text('国 家 超 级 计 算 广 州 中 心', ...point(0, h - 1.711, 3.139), 31.682, 2.773, dir, {
    color: '#203346',
    font: '800 93px "Songti SC",serif',
  })
  for (let j = -8; j <= 8; j++) box(rim, j * 2.116, h - 1.741, 3.137, 0.018, 2.902, 0.012, 0xc9bca4)
  box(stone, 0, 9.136, porch / 2 + 0.223, 33.452, 0.694, porch + 1.332, ivory)
  box(stone, 0, 9.543, porch / 2 + 0.271, 33.924, 0.176, porch + 1.661, cap)
  box(steel, 0, 8.709, porch + 0.721, 32.076, 0.131, 0.311, 0x777a6f)
  for (const u of superCourt.columns) {
    box(stone, u, 4.545, porch, 1.128, 9.034, 1.198, ivory)
    box(stone, u, 0.349, porch, 1.297, 0.646, 1.392, 0x655f55)
    box(stone, u, 8.573, porch, 1.48, 0.53, 1.536, cap)
    steel.beam(point(u, 9.636, porch + 0.447), point(0.885 * u, 14.111, 2.018), 0.044, 0x8b908b, 6)
    for (let j = 0; j < 9; j++) box(rim, u, 0.724 + j * 0.922, porch + 0.604, 1.108, 0.018, 0.022, 0xada99c)
    const [x, , z] = point(u, 0.1, porch + 0.778)
    kit.wash(x, z, 7.8, 7.4, 0.85, 2)
  }
  for (let i = -4; i <= 4; i++) {
    const [x, , z] = point(i * 3.116, 0, porch - 1.58)
    lamp.cyl(x, 8.726, z, 0.168, 0.168, 0.091, 0xffe8bd, 10)
    kit.wash(x, z, 5.22, 6.831, 0.574)
  }
}

function flank(b, m) {
  const { stone, solid, glass, steel, rim } = b
  const { i, w, box } = m
  if (w < 4.1) return
  const corners = [7, 13, 21, 27].includes(i),
    side = [0, 6, 18, 20].includes(i)
  if (w >= 6) {
    const n = Math.max(1, round(w / 4.148)),
      stride = w / n
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) * stride - w / 2
      for (let k = 0; k < (i === 1 ? 1 : 2); k++)
        ribbon(b, m, u, 2.465 + 4.128 * k, stride * 0.444, 2.819, 2, k)
      if (corners || i === 8 || i === 12) box(stone, u, 4.399, 0.498, 0.806, 8.672, 1.036, ivory)
    }
  }
  if (corners) {
    box(stone, 0, 8.73, 0.438, w - 0.154, 0.369, 1.339, cap)
    box(stone, 0, 9.238, 0.391, w - 0.272, 0.764, 1.116, ivory)
  } else {
    box(solid, 0, 8.915, 0.15, w - 0.296, 0.771, 0.337, brick)
  }
  for (let j = 0; j < 3; j++) {
    if (i === 1 && j === 0) continue
    const y = 11.381 + 3.633 * j
    if (i === 18) {
      for (const s of [-1, 1]) ribbon(b, m, s * w * 0.25, y, w * 0.5 - 2.688, 2.687, 10, j)
    } else if (i === 1 || i === 20) {
      ribbon(b, m, 0, y, w - 4.817, 2.714, Math.max(3, round(w / 1.816)), j)
    } else ribbon(b, m, 0, y, w - (corners ? 0.611 : 1.782), 2.788, Math.max(2, ceil(w / 1.711)), j)
    box(solid, 0, y - 1.719, 0.164, w - 0.337, 0.549, 0.386, brick)
    box(steel, 0, y - 1.421, 0.328, w - 0.507, 0.07, 0.157, 0x673d32)
  }
  if (side && w >= 18) {
    box(stone, 0, 15.364, 0.74, w * 0.688, 12.607, 0.744, 0xdcd5c2)
    box(glass, 0, 15.592, 1.087, w * 0.62, 10.607, 0.382, sapphire)
    const n = round((w * 0.62) / 1.497)
    for (let k = 0; k <= n; k++)
      box(rim, w * 0.62 * (k / n - 0.5), 15.643, 1.315, 0.052, 10.749, 0.079, aluminium)
    for (let k = -4; k <= 4; k++) box(steel, 0, 15.574 + 1.18 * k, 1.324, w * 0.621, 0.075, 0.058, 0x637672)
    for (const s of [-1, 1]) box(stone, w * 0.34 * s, 15.498, 0.816, 0.832, 13.82, 1.699, ivory)
  }
}
function rooftop(b, x, z, wide) {
  const { q, roof, steel, rim } = b,
    h = q.height - 1.97
  const a = wide ? 13.524 : 9.3
  roof.box(x, h + 1.397, z, a, 2.853, 8.772, 0xc4b6a0)
  roof.box(x, h + 2.893, z, a + 0.342, 0.193, 9.129, ivory)
  for (const s of [-1, 1]) {
    steel.box(x, h + 1.366, z + s * 4.428, a - 1.344, 1.651, 0.181, 0x505653)
    for (let k = -4; k <= 4; k++)
      rim.box(x, h + 1.389 + k * 0.176, z + 4.536 * s, a - 1.573, 0.059, 0.082, aluminium)
  }
  for (let j = 0; j < (wide ? 6 : 3); j++) {
    const v = z + 10.196 + j * 3.414
    roof.box(x, h + 0.652, v, 6.215, 1.368, 3.064, 0x9f9e92)
    steel.box(x, h + 1.312, v, 5.891, 0.161, 2.928, 0x5d625f)
    for (const s of [-1, 1]) {
      const u = x + 1.505 * s
      roof.cyl(u, h + 1.38, v, 1.255, 1.257, 0.114, 0xa9a89e, 16)
      roof.cyl(u, h + 1.489, v, 1.12, 1.127, 0.063, 0x41494a, 16)
      roof.cyl(u, h + 1.531, v, 0.183, 0.164, 0.124, 0xb1ae9c, 8)
      for (let r = 0; r < 7; r++) {
        const a = (tau * r) / 7
        rim.box(u + 0.616 * cos(a), h + 1.563, v + 0.616 * sin(a), 0.742, 0.036, 0.16, 0x818485, -a - 0.27)
      }
    }
  }
}
function mainBlock(b) {
  plates(b, b.q.height)
  for (const m of walls(b.q)) {
    if (m.i === b.q.entry.edge) mainFront(b, m)
    else flank(b, m)
  }
  for (const x of [-275.4, -221.581]) rooftop(b, x, -4138.6, true)
  b.roof.box(-249, 22.456, -4109.121, 30.521, 0.514, 37.283, 0xb2ad9d)
  for (let i = 0; i < 13; i++) {
    const x = -263.334 + i * 2.352
    b.steel.box(x, 22.699, -4109.27, 0.139, 0.151, 37.026, 0x8f8c84)
  }
  for (const s of [-1, 1]) {
    const x = -249 + 12.768 * s
    b.roof.box(x, 22.663, -4076.35, 7.33, 0.941, 11.029, 0xd1c5a8)
    b.steel.box(x, 23.135, -4076.359, 6.743, 0.221, 10.503, 0x615e54)
    for (let j = -7; j <= 7; j++) b.rim.box(x, 23.251, -4076.349 + j * 0.637, 6.887, 0.087, 0.172, 0x999c93)
  }
}
function annex(b) {
  const { q, kit, stone, steel, solid } = b
  plates(b, q.height)
  for (const m of walls(q)) {
    if (m.w < 4.5) continue
    const n = Math.max(1, round(m.w / 3.822)),
      step = m.w / n
    for (let j = 0; j < n; j++) {
      const u = (j - (n - 1) * 0.5) * step
      for (let k = 0; k < 4; k++) {
        const y = 2.246 + 3.902 * k
        if ((k < 2 && q.entry.edge === m.i && abs(u) < 5.386) || (m.i === 4 && (k === 1 || k === 2))) continue
        ribbon(b, m, u, y, step * 0.56, k ? 2.471 : 3.031, 2, k)
      }
    }
    for (const y of [4.155, 7.864, 11.876]) {
      if (m.i === 4 && y === 7.864) continue
      m.box(solid, 0, y, 0.127, m.w - 0.315, 0.267, 0.367, brick)
      m.box(stone, 0, y + 0.168, 0.259, m.w - 0.431, 0.129, 0.213, cap)
    }
    if (m.i === q.entry.edge) {
      m.box(stone, 0, 5.413, 0.417, 10.141, 4.124, 0.991, ivory)
      ribbon(b, m, 0, 5.443, 9.241, 3.316, 6, 1, 0.989)
      for (const s of [-1, 1]) {
        m.box(stone, s * 3.752, 1.755, 0.528, 2.684, 3.478, 1.198, ivory)
        ribbon(b, m, s * 3.744, 1.727, 2.134, 3.072, 2, 1, 1.097)
      }
      m.box(stone, 0, 4.331, 1.322, 11.737, 0.341, 3.456, cap)
      m.box(steel, 0, 4.975, 2.991, 7.321, 0.988, 0.238, 0x28483f)
      kit.text('兰园5号 B 座', ...m.point(0, 4.972, 3.112), 7.023, 0.945, m.dir)
      kit.wash(...q.entry.foot.slice(0, 2), 9, 10, 0.682)
    }
  }
  rooftop(b, -377.58, -4133.236, false)
  rooftop(b, -337.97, -4133.219, false)
}
function link(b) {
  const { q, stone, roof, panes, steel, rim, lamp, kit } = b
  stone.prism(q, 5.236, 5.58, ivory, 0xae9f88)
  roof.prism(q, 10.838, 12.618, 0xdbd7ca, 0xb2a796)
  stone.border(q, 5.571, 0.212, 0.177, 0xd8d3c6)
  stone.border(q, 12.712, 0.265, 0.315, 0xede7da)
  for (const m of walls(q)) {
    const crossing = m.i === 0 || m.i === 6
    if (crossing) continue
    const h = m.w * 0.5
    const p = (u, y) => m.point(u, y, 0.006)
    panes.quad(p(-h, 5.57), p(h, 5.57), p(h, 10.843), p(-h, 10.843), 0x2d6a8e)
    m.box(steel, 0, 8.287, 0.021, m.w - 0.009, 0.188, 0.221, 0x5f676b)
    m.box(steel, 0, 9.984, 0.029, m.w - 0.005, 0.083, 0.196, 0x5a6868)
    const n = ceil(m.w / 1.267)
    for (let j = 0; j < n; j++) {
      const u = m.w * ((j + 0.5) / n - 0.5)
      m.box(rim, u, 8.167, 0.062, 0.053, 5.306, 0.148, aluminium)
      if (j % 3 === 1) m.box(steel, u, 11.724, 0.031, 0.029, 1.783, 0.095, 0x948879)
    }
  }
  for (const s of [-1, 1])
    for (const j of [-1, 1]) {
      const x = -302.663 + s * 4.347,
        z = -4118.655 + j * 10.332
      stone.box(x, 2.671, z, 0.833, 5.291, 0.854, ivory)
      stone.box(x, 0.447, z, 1.068, 0.817, 1.133, 0xa3a093)
      steel.box(x, 5.107, z, 1.371, 0.322, 1.417, 0xbab9af)
      lamp.box(x + s * 5.573, 5.19, z - 4.12 * j, 0.272, 0.103, 3.443, 0xffe8bf)
      kit.wash(x + s * 5.573, z, 8.62, 8.862, 0.891)
    }
}
export function computing(kit, q) {
  if (!['1388144102', '1388144103', '1388144104'].includes(q.id)) return false
  const b = volumes(kit, q)
  if (q.id === '1388144104') mainBlock(b)
  if (q.id === '1388144102') annex(b)
  if (q.id === '1388144103') link(b)
  b.commit()
  if (q.id === '1388144103') computingHall(kit)
  return true
}
