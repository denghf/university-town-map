// Neighbourhood service buildings. Shopping and health facilities are
// scenery for walking and orientation. No transactions or consultations.
import { architect, board } from './collegeShell.js'
import { face } from './pavilion.js'
import { indoorMesh } from './indoorMesh.js'
import { random } from '../geometry.js'
import { shopEquipment } from './shopEquipment.js'
import { serviceVenues } from './servicePlan.js'
import { serviceFacade } from './serviceFacade.js'
import { printmaker } from './exhibition.js'
import { chair } from './conference.js'
import { shrub, grasses } from './greenery.js'
const { PI, ceil, round } = Math
const dark = 0x263740,
  green = 0x245a50,
  beige = 0xe6dac2,
  honey = 0xb7874f
const antique = 0x765242,
  steel = 0x555650,
  blue = 0x578196
function plant(g, x, y, z, rng) {
  g.lobby.cyl(x, y + 0.02, z, 0.606, 0.458, 0.617, 0x997451, 12)
  g.trim.cyl(x, y + 0.531, z, 0.61, 0.594, 0.129, 0x74492e, 12)
  g.trim.cyl(x, y + 0.646, z, 0.559, 0.52, 0.045, 0x563b2b, 12)
  shrub(g.green, rng, x, y + 0.599, z, 1.087, 0.117)
  grasses(g.green, rng, x, y + 0.598, z, 1.221)
}
function seating(g, y, q, market) {
  const { x, z, w, rot } = q
  const f = face(x, z, rot, w)
  const { box } = f
  if (market && q.k === 2) {
    const n = round(w / 1.747)
    for (let j = 0; j < n; j++) {
      const t = ((j + 0.5) * w) / n - w / 2
      for (const s of [-1, 1]) {
        box(g.wood, t, y + 0.304, 0.626 * s, 1.469, 0.546, 1.157, 0x986344)
        box(g.joinery, t, y + 0.611, 0.788 * s, 1.369, 0.237, 0.937, 0xbd9c6f)
        box(g.joinery, t, y + 0.926, 0.268 * s, 1.45, 0.814, 0.291, j % 2 ? green : blue)
      }
    }
    return
  }
  const n = ceil(w / 2.443)
  for (let j = 0; j < n; j++) {
    const t = ((j + 0.5) * w) / n - w / 2
    for (const s of [-1, 1]) {
      box(g.trim, t + s * 0.755, y + 0.249, 0.143, 0.123, 0.445, 0.442, steel)
      box(g.trim, t + s * 0.755, y + 0.092, 0.082, 0.164, 0.069, 0.836, dark)
    }
    box(g.trim, t, y + 0.436, 0.073, 2.062, 0.123, 0.177, dark)
    for (const s of [-1, 0, 1]) {
      const u = t + s * 0.656
      box(g.joinery, u, y + 0.528, 0.113, 0.602, 0.109, 0.617, blue)
      box(g.joinery, u, y + 0.783, -0.162, 0.606, 0.646, 0.096, blue)
      box(g.trim, u, y + 0.462, 0.019, 0.183, 0.088, 0.544, steel)
    }
    for (const x of [-0.99, -0.332, 0.332, 0.99]) {
      box(g.trim, t + x, y + 0.624, -0.012, 0.056, 0.434, 0.067, steel)
      box(g.trim, t + x, y + 0.819, 0.123, 0.087, 0.064, 0.462, steel)
    }
  }
}
function cafeTable(g, x, y, z, rnd) {
  const color = rnd() > 0.54 ? green : 0xce8441
  g.wood.cyl(x, y + 0.837, z, 0.534, 0.528, 0.095, 0xe0ae77, 14)
  g.trim.cyl(x, y + 0.05, z, 0.303, 0.336, 0.101, steel, 12)
  g.trim.cyl(x, y + 0.126, z, 0.076, 0.076, 0.702, steel, 9)
  for (const t of [-1, 1]) chair(g, x + 0.764 * t, y, z, -PI * 0.5 * t, color)
  g.joinery.cyl(x + 0.119, y + 0.882, z - 0.169, 0.082, 0.063, 0.174, beige, 10)
  g.trim.cyl(x + 0.119, y + 1.048, z - 0.169, 0.086, 0.092, 0.041, 0x67412f, 10)
  g.fittings.box(x - 0.074, y + 0.911, z + 0.164, 0.432, 0.062, 0.287, dark, 0.073)
  g.fittings.box(x - 0.077, y + 0.935, z + 0.157, 0.424, 0.046, 0.265, beige, 0.073)
}
function study(g, x, y, z, w, rng) {
  const n = round((w - 0.3) / 1.129)
  for (const s of [-1, 1]) {
    g.trim.box(x + s * (w * 0.5 - 0.361), y + 0.488, z, 0.183, 0.871, 1.017, steel)
    g.trim.box(x + s * (w * 0.5 - 0.361), y + 0.117, z, 0.348, 0.095, 1.346, dark)
    for (let j = 0; j < n; j++) {
      const u = x + ((j - (n - 1) / 2) * (w - 0.228)) / n
      chair(g, u, y, z + s * 0.929, s === 1 ? PI : 0, rng() > 0.36 ? honey : green)
      if (rng() < 0.34)
        g.fittings.box(u, y + 0.963, z + s * 0.427, 0.434, 0.061, 0.289, 0xffe9b9, rng() * 0.512)
    }
  }
  g.wood.box(x, y + 0.877, z, w - 0.073, 0.134, 1.282, 0xd7aa7a)
  g.joinery.box(x, y + 1.072, z, w - 0.128, 0.31, 0.115, 0x426854)
  for (let j = 0; j < n; j += 2) {
    const u = x + ((j - (n - 1) / 2) * (w - 0.427)) / n
    g.trim.cyl(u, y + 1.171, z, 0.038, 0.045, 0.526, 0x524633, 7)
    g.lamps.box(u, y + 1.712, z, 0.884, 0.137, 0.229, 0xffeab9)
  }
}
function office(g, x, y, z, w, d, r) {
  const { lobby, wood, trim, tag } = g
  lobby.box(x, y + 2.321, z, w, 4.621, d, 0xe3d7c3)
  for (const s of [-1, 1]) {
    const f = face(x, z + d * 0.5 * s, s === 1 ? 0 : PI)
    const { box } = f
    box(wood, 0, y + 1.416, 0.061, 1.613, 2.784, 0.16, antique)
    box(trim, 0, y + 1.44, 0.154, 1.415, 2.612, 0.057, 0x8c6345)
    box(trim, 0.571, y + 1.149, 0.207, 0.161, 0.069, 0.086, 0xc69862)
    box(trim, 0, y + 1.877, 0.191, 0.447, 0.535, 0.043, 0x454638)
    box(lobby, 0, y + 1.876, 0.216, 0.344, 0.429, 0.038, 0x607579)
    const name = r === 0 ? '301' : '32' + r
    box(lobby, 0, y + 3.062, 0.076, 1.271, 0.388, 0.162, green)
    tag(name, ...f.pos(0, y + 3.067, 0.159), 1.01, 0.371, f.dir, { color: '#f7edcc' })
    if (r === 0 && s < 0) {
      box(lobby, 2.019, y + 1.898, 0.032, 1.869, 1.044, 0.113, 0x295b58)
      tag('心理健康教育', ...f.pos(2.018, y + 2.116, 0.09), 1.721, 0.463, f.dir, { color: '#f8edd8' })
      tag('咨询中心', ...f.pos(2.018, y + 1.681, 0.09), 1.221, 0.364, f.dir, { color: '#fff8eb' })
    }
  }
}
function fitOut(g, v) {
  const display = printmaker(g),
    rng = random(715437)
  const { market, layout } = v
  let j = 0,
    r = 0
  for (const items of v.furniture)
    for (const q of items) {
      if (shopEquipment(g, q, rng)) continue
      const { x, z, rot, k, kind, w, d } = q
      const y = k * layout.h
      if (kind === 'wait') seating(g, y, q, market)
      if (kind === 'garden') plant(g, x, y, z, rng)
      if (kind === 'cafeTable') cafeTable(g, x, y, z, rng)
      if (kind === 'table') study(g, x, y, z, w, rng)
      if (kind === 'office') office(g, x, y, z, w, d, r++)
      if (kind === 'sign' || kind === 'exhibit') {
        const f = face(x, z, rot)
        for (const s of [-1, 1]) f.box(g.trim, s * (w / 2 - 0.183), y + 1.328, 0, 0.106, 2.636, 0.247, steel)
        f.box(g.lobby, 0, y + 1.589, 0, w - 0.057, 2.117, 0.216, market ? 0x89634b : green)
        for (const s of [-1, 1]) {
          const [a, b, c] = f.pos(0, y + 1.627, 0.147 * s)
          if (!market) {
            board(
              g,
              face(a, c, rot + (s === 1 ? 0 : PI)),
              '明德园 4 号    /   ' + (k + 1) + 'F',
              b,
              0,
              w - 0.341,
              0.881,
              '门 诊 部',
              green
            )
          } else {
            const cols = ceil(w / 3.74)
            for (let i = 0; i < cols; i++) {
              const [a, b, c] = f.pos(w * ((i + 0.5) / cols - 0.5), y + 1.577, 0.155 * s)
              display(j++ % 8, a, b, c, Math.min(w / cols - 0.647, 2.413), rot + (s === 1 ? 0 : PI), false)
            }
          }
        }
      }
    }
  for (const s of v.flights) {
    const y = layout.h * s.level
    const k = s.level + 1
    const f = face(s.x, s.z, Math.atan2(s.sn, s.cs))
    f.box(g.trim, 0, y + layout.h - 0.995, 0.183, 2.581, 0.631, 0.148, 0x945f41)
    board(g, f, k + 'F   ↑   ' + (k + 1) + 'F', y + layout.h - 1.005, 0.282, 2.51, 0.583, null, green)
    for (const a of [-1, 1]) f.box(g.trim, a * 0.83, y + layout.h - 0.704, 0.173, 0.064, 0.464, 0.063, steel)
  }
}
// Identify the exits from the galleries as well as the entries from outdoors.
function serviceSigns(g, v) {
  const display = printmaker(g),
    { h } = v.layout
  function guide(x, y, z, dir, label, sub, color, w) {
    const f = face(x, z, dir, w)
    f.box(g.wood, 0, y, 0.074, w + 0.357, 1.431, 0.118, 0x946443)
    board(g, f, label, y, 0.17, w, 1.202, sub, color)
    f.box(g.lamps, 0, y + 0.649, 0.145, w - 0.054, 0.034, 0.069, 0xffefbf)
  }
  if (v.market) {
    for (const [i, q] of v.layout.shops.entries()) {
      if (i === 1 || i === 3) continue
      const left = i === 0
      const x = q.x
      const plane = i === 2 ? -16.976 : -16.956
      const c = [green, 0, 0x324a6d, 0, antique, 0x32616a, antique][i]
      guide(x, 2.177, plane, 0, left ? '楼梯  →' : '←  楼梯', q.label, c, 4.579)
      for (const t of [-1, 1]) {
        if (i === 5 || (i === 2 && t === 1)) continue
        display((i * 2 + t + 1) % 8, x + 4.221 * t, 2.216, plane + 0.077, 2.687, 0, false)
      }
    }
    for (const k of [1, 2]) {
      guide(
        -31.173,
        h * k + 2.293,
        -16.956,
        0,
        '楼梯  →',
        k === 1 ? '二层  /  阅读区' : '三层  /  301',
        green,
        5.928
      )
      guide(
        12.686,
        h * k + 2.293,
        -16.956,
        0,
        '←  楼梯',
        k === 1 ? '二层  /  展廊' : '三层  /  等候区',
        green,
        5.886
      )
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++)
          display(
            (i + 4 * k + (s > 0 ? 2 : 0)) % 8,
            s > 0 ? 42.836 : -42.881,
            h * k + 2.136,
            -4.193 - i * 4.777,
            3.06,
            -s * PI * 0.5,
            true
          )
    }
  } else {
    for (let k = 0; k < 3; k++) {
      const y = k * h
      guide(0, y + 1.989, -34.024, 0, '等候区', '明德园 4 号  /  ' + (k + 1) + 'F', green, 4.666)
      for (const s of [-1, 1]) {
        for (let i = 0; i < 2; i++)
          display(
            (k + i * 3 + (s === 1 ? 6 : 2)) % 8,
            s * (6.302 + i * 5.11),
            y + 2.092,
            -33.946,
            2.485,
            0,
            false
          )
      }
      guide(
        15.566,
        y + 2.011,
        -5.16,
        -PI * 0.5,
        '楼梯  →',
        k === 0 ? '一层  /  大厅' : k === 1 ? '二层  /  大厅' : '三层  /  大厅',
        green,
        3.885
      )
    }
  }
}
export function publicService(kit, b) {
  const v = serviceVenues.find((x) => x.layout.id === b.id)
  if (!v) return false
  const g = architect(kit, b, v.frame)
  serviceFacade(g, v)
  indoorMesh(g, v, {
    tone: v.market ? 0xead5b5 : 0xe1dfd2,
    wall: v.market ? 0xf1e2cb : 0xefeedd,
    base: 0x786354,
    rail: v.market ? honey : green,
  })
  fitOut(g, v)
  serviceSigns(g, v)
  g.commit()
  return true
}
