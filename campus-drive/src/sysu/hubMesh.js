import { interiorFloor } from './materials.js'
import { hallFront as front, hallBack as back } from './hubPlan.js'
import { commonsFurniture } from './hubFurniture.js'
import { hubObjects, treatment } from './hubObjects.js'

const { PI, ceil, min, max } = Math
const cream = 0xf0e9d7,
  green = 0x294f47,
  brass = 0xc29c5e,
  silver = 0x777c76,
  wood = 0xa36332,
  grey = 0x4d5c59
const coal = 0x333638
function lift(m, g, k) {
  const { h, run, entry: e, n } = m
  const s = k === 1 ? -1 : 1,
    u = k === 1 ? m.hub.x1 : m.x0
  const y = k * h,
    v = s > 0 ? e : e + run
  const { inner, iron, trim, glow, tag } = g
  const dh = h / n,
    dd = run / n
  const centre = (t) => -(v + s * t)
  const start = centre(0),
    end = centre(run)
  // Solid stringers run under the individual anti-slip tread caps.
  for (let i = 0; i < n; i++) {
    const z = centre(dd * (i + 0.5)),
      a = y + (i + 1) * dh
    inner.box(u, a - 0.074, z, 2.344 + (i % 2) * 0.021, 0.254, dd + 0.017, i % 2 ? 0xd7d3c7 : 0xe1dbce)
    trim.box(u, a + 0.049, z + s * (dd * 0.5 - 0.033), 2.199, 0.018, 0.026, 0x736453)
    if (i % 4 === 1)
      for (const side of [-1, 1])
        glow.box(u + side * 0.952, a - 0.038, z + s * (dd * 0.5 + 0.011), 0.212, 0.057, 0.017, 0xffdf98)
  }
  for (const side of [-1, 1]) {
    const x = u + side * 1.186
    const profile = [
      [start, y - 0.044],
      [start, y + 0.204],
      [end, y + h + 0.193],
      [end, y + h - 0.212],
    ]
    inner.extrusion(x - 0.055, x + 0.055, profile, 0xe9e0ce)
    for (const [height, r] of [
      [0.587, 0.022],
      [1.116, 0.055],
    ]) {
      trim.beam([x, y + height, start], [x, y + h + height, end], r, height > 1 ? wood : silver, 8)
    }
    for (let j = 0; j < 13; j++) {
      const t = dd * (j * 2 + 0.454),
        z = centre(t),
        a = y + (t * h) / run
      iron.box(x, a + 0.601, z, 0.049, 1.042, 0.062, silver)
    }
    // Keep the upper balustrade on the outside edge of the slab cut.
    inner.box(x, y + h + 0.207, (end + start) * 0.5, 0.138, 0.476, run - 0.03, cream)
    trim.box(x, y + h + 1.081, (end + start) * 0.5, 0.108, 0.093, run + 0.006, wood)
    for (let j = 0; j < 18; j++)
      iron.box(x, y + h + 0.723, centre(0.133 + ((run - 0.266) * j) / 17), 0.041, 0.693, 0.044, silver)
    inner.tri([x, y + 0.025, start], [x, y + 0.025, end], [x, y + h - 0.046, end], 0xd4c7af)
  }
  inner.box(u, y + h * 0.5, end - s * 0.038, 2.361, h - 0.06, 0.163, cream)
  inner.box(u, y + h + 0.596, start, 2.415, 1.112, 0.131, 0xd3be9e)
  trim.box(u, y + h + 1.163, start, 2.428, 0.074, 0.153, wood)
  inner.box(u, y + h - 0.579, start + 0.096 * s, 2.41, 0.55, 0.104, green)
  tag(
    '上 ' + (k + 2) + ' 楼   ↑',
    u,
    y + h - 0.591,
    -start - 0.151 * s,
    2.16,
    0.402,
    { color: '#ffefbd' },
    s === 1 ? 0 : PI
  )
  inner.box(u, y + h + 0.724, start - 0.036 * s, 1.502, 0.488, 0.112, green)
  tag(
    '↓   ' + (k + 1) + ' 楼',
    u,
    y + h + 0.704,
    -start + 0.095 * s,
    1.41,
    0.341,
    { color: '#fff0ce' },
    s === 1 ? PI : 0
  )
}
function floors(m, g, q) {
  const { l, r, k, base: y, fixtures, partitions } = q
  const e = m.entry,
    h = m.h
  const hole = (x) => [
    [x - 1.239, -e],
    [x + 1.239, -e],
    [x + 1.239, -e - m.run - 0.041],
    [x - 1.239, -e - m.run - 0.041],
  ]
  const corners = (d = 0) => [
    [l + d, -front - d],
    [r - d, -front - d],
    [r - d, -back + d],
    [l + d, -back + d],
  ]
  const hall = { p: corners(), holes: [hole(k === 2 ? m.hub.x1 : m.x0)] }
  const { inner, add } = g
  inner.prism(hall, y - 0.16, y + 0.045, cream)
  const ceiling = { p: corners(0.03), holes: k === 2 ? [hole(m.x0)] : [] }
  inner.prism(ceiling, y + h - 0.313, y + h - 0.17, 0xf3eee2)
  const material = interiorFloor(
    g.kit,
    'club_' + m.id + '_' + k,
    k === 2 && !m.north ? 'parquet' : 'porcelain',
    r - l,
    back - front,
    ({ occlusion, rim, g: c }) => {
      for (const [x, z, w, d] of partitions) occlusion(x - l, z - front, w, d, 0.352, 0.426)
      for (const p of fixtures) {
        occlusion(p.x - l, p.z - front, p.a * 0.92, p.b * 0.84, 0.181, 0.472)
        occlusion(p.x - l, p.z - front, p.a * 0.812, p.b * 0.721, 0.339, 0.149)
      }
      for (const v of [12.147, 16.242]) {
        c.fillStyle = m.north ? '#995633' : '#27635a'
        c.fillRect(0, v - front, r - l, 0.063)
        c.fillRect(0, v + 0.101 - front, r - l, 0.026)
      }
      rim(0, 0, r - l, 5.821, 'z', 'rgba(255,236,183,.36)')
    },
    1464
  )
  const tile = add(k + 1 + 'F · 木石拼地', material, 307, false),
    offset = tile.uv.length
  tile.poly(hall, y + 0.057, 0xffffff, 1)
  for (let j = offset; j < tile.uv.length; j += 2) {
    tile.uv[j] = (tile.uv[j] - l) / (r - l)
    tile.uv[j + 1] = 1 + (tile.uv[j + 1] + front) / (back - front)
  }
  for (const x of [l, r]) {
    inner.box(x, y + h * 0.462, -(front + back) * 0.5, 0.202, h - 0.243, back - front, 0xe5dcc4)
  }
  inner.box((l + r) / 2, y + h * 0.464, -back, r - l - 0.081, h - 0.224, 0.2, cream)
}
function frontage(m, g, q) {
  const { l, r, base: y } = q
  const { clear, shell, inner, trim, light } = g
  const a = m.north ? -26.814 : l
  const n = ceil((r - a) / 2.49),
    cell = (r - a) / n,
    x = (a + r) / 2
  if (a > l + 0.01) {
    inner.box((l + a) / 2, y + 2.08, -front, a - l + 0.12, 4.181, 0.173, cream)
    for (let u = l + 0.127; u < a; u += 0.331)
      trim.box(u, y + 2.461, -front - 0.127, 0.126, 2.813, 0.089, 0xb88855)
  }
  shell.box(x, y + 0.414, -front, r - a + 0.137, 0.883, 0.487, 0xb86743)
  shell.box(x, y + 0.921, -front + 0.045, r - a + 0.194, 0.128, 0.69, 0xddd6c5)
  shell.box(x, y + 3.991, -front, r - a + 0.257, 0.769, 0.44, 0xd4c6b2)
  shell.box(x, y + 3.743, 0.275, r - a + 0.287, 0.157, 1.467, 0xb46a49)
  for (let j = 0; j <= n; j++) {
    const u = a + cell * j
    if (j % 3 === 0 || j === n) {
      shell.box(u, y + 2.145, -front + 0.08, 0.226, 4.119, 0.564, cream)
      trim.box(u, y + 2.22, 0.328, 0.102, 3.468, 0.181, brass)
    } else light.box(u, y + 2.28, -front, 0.079, 2.837, 0.163, green)
    if (j === n) continue
    clear.box(u + cell / 2, y + 2.256, -front, cell - 0.064, 2.716, 0.047, 0x87a6a3)
    light.box(u + cell / 2, y + 2.93, -front + 0.009, cell - 0.032, 0.068, 0.113, green)
    light.box(u + cell / 2, y + 2.013, -front, 0.041, 2.079, 0.128, green)
    trim.box(u + cell / 2, y + 3.372, 0.369, cell + 0.043, 0.048, 0.39, grey)
  }
}
function partitions(m, g, q) {
  const { partitions: walls, k, l, r, base: y } = q
  const { inner, trim, tag, light, glow } = g
  const accent = m.north ? 0x804132 : k === 2 ? 0x24594e : 0x314d6b
  for (const [x, v, w, d] of walls) {
    inner.box(x, y + 2.025, -v, w, 4.014, d, cream)
    trim.box(x, y + 0.177, -v, w + 0.024, 0.303, d + 0.025, 0x82654e)
    trim.box(x, y + 1.009, -v, w + 0.027, 0.138, d + 0.026, 0xd4b382)
  }
  for (const room of q.rooms) {
    const { x, gate: v, s, door: w } = room
    const dir = s > 0 ? PI : 0
    inner.box(x, y + 3.24, -v, w + 0.044, 1.598, 0.177, cream)
    for (const a of [-1, 1]) {
      trim.box(x + w * 0.5 * a, y + 1.268, -v, 0.119, 2.466, 0.25, 0x774a30)
      light.box(x + (w * 0.5 + 0.047) * a, y + 1.186, -v - 0.107 * s, 0.083, 2.29, 0.089, 0x967853)
    }
    trim.box(x, y + 2.496, -v, w + 0.229, 0.127, 0.282, 0xa87a4a)
    const width = min(room.w - 0.293, max(w + 0.095, room.name.length * 0.349 + 0.38))
    inner.box(x, y + 2.981, -v - 0.123 * s, width, 0.644, 0.109, accent)
    tag(room.name, x, y + 2.991, v + 0.18 * s, width - 0.154, 0.488, { color: '#fff7d7' }, dir)
    glow.box(x, y + 3.303, -v - 0.174 * s, width - 0.032, 0.036, 0.114, 0xffe6a4)
    for (const side of [-1, 1]) {
      const dw = (room.w - w) * 0.5
      if (dw < 2.73) continue
      const ax = x + side * (w * 0.5 + dw * 0.5)
      inner.box(ax, y + 1.641, -v - 0.113 * s, min(1.674, dw - 0.297), 1.966, 0.069, 0xe0d3b9)
      trim.box(ax, y + 1.593, -v - 0.156 * s, min(1.534, dw - 0.488), 1.654, 0.044, accent)
      light.box(ax, y + 1.118, -v - 0.2 * s, 1.187, 0.044, 0.062, brass)
      tag(
        '0' + (1 + q.rooms.indexOf(room)),
        ax,
        y + 1.827,
        v + 0.1806 * s,
        1.06,
        0.858,
        { color: '#efdab7' },
        dir
      )
    }
    const count = max(1, Math.round(room.w / 3.675))
    for (let j = 0; j < count; j++)
      for (const t of [0.264, 0.756]) {
        const u = x + room.w * ((j + 0.5) / count - 0.5)
        const z = -v + s * room.d * t
        light.box(u, y + 3.891, z, 0.681, 0.299, 1.72, 0xbcc1bb)
        glow.box(u, y + 3.738, z, 0.612, 0.056, 1.598, 0xfff6dd)
      }
  }
  const N = ceil((r - l) / 3.117)
  for (let j = 0; j < N; j++) {
    const u = l + ((j + 0.5) * (r - l)) / N
    trim.box(u, y + 3.927, -14.211, 0.284, 0.24, 4.991, 0xd2b893)
    for (const v of [12.845, 15.713]) {
      glow.cyl(u, y + 3.78, -v, 0.148, 0.152, 0.041, 0xffe4ad, 10)
    }
  }
  for (const [u, v] of [
    [sideX(m), 3.551],
    [-12.245, 6.137],
    [-12.245, 9.839],
  ]) {
    light.box(u, y + 3.927, -v, 0.554, 0.235, 1.777, green)
    glow.box(u, y + 3.813, -v, 0.442, 0.066, 1.696, 0xfff6da)
  }
}
function sideX(m) {
  return m.x0 + 1.343
}

export function commons(kit, m, b) {
  const g = {
    ...b,
    trim: b.add('木线与包边', 'hall', 175),
    joinery: b.add('社团与书房家具', 'hall', 178),
    fittings: b.add('器材与陈设', 'litStone', 132),
    instruments: b.add('乐器', 'masonry', 117),
    glass: b.add('镜墙与切面', 'glass', 229),
    metal: b.add('设备面板', 'metal', 136),
  }
  lift(m, g, 1)
  lift(m, g, 2)
  for (const q of m.hub.levels) {
    floors(m, g, q)
    frontage(m, g, q)
    partitions(m, g, q)
    for (const r of q.rooms) {
      commonsFurniture(g, r, q.base + 0.058)
      treatment(g, r, q.base + 0.058)
      hubObjects(g, r, q.base + 0.058)
    }
    const X = sideX(m)
    g.inner.box(X, q.base + 1.882, -0.359, 5.59, 1.244, 0.229, coal)
    for (const u of [-1.817, 1.817]) g.metal.box(X + u, q.base + 1.056, -0.355, 0.126, 1.817, 0.137, green)
    g.tag(
      q.label,
      X,
      q.base + 1.885,
      0.476,
      5.341,
      1.125,
      { color: '#f9dfaa', sub: q.k + 1 + 'F   ·   ' + (m.north ? 'MINGDE' : 'ZHISHAN') + '   11' },
      PI
    )
  }
}
