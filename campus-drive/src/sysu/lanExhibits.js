// Physical scale models for Lan Garden 5. Each gallery has a specific
// collection, material palette and engraved backdrop. Displays are static.
import { face } from './pavilion.js'
import { panels, indexOf } from './galleryPlates.js'
import { science, computingVenue as venue } from './computingPlan.js'
import { board } from './collegeShell.js'
const { PI, sin, cos, min, round, ceil } = Math
const tau = PI * 2,
  onyx = 0x262f37,
  oak = 0xb17a42,
  ivory = 0xf7efda,
  copper = 0xb57b49,
  bronze = 0xbf9253,
  paper = 0xf6e4bc,
  steel = 0x93a3ad
const navy = 0x1e384e,
  red = 0xb34435,
  amber = 0xe6ba67,
  teal = 0x32867a,
  blue = 0x316c95,
  linen = 0xe9dbc4
const colors = [0x206b67, navy, 0x37395e, 0x573c5e, 0x16515a]
const rainbow = [0xbb3229, 0xd46f2d, 0xeec144, 0x8aab54, 0x328a99, 0x4064a2, 0x87558b]
function relief(g, f, y, p, kind) {
  const { w, d, detail: i } = p,
    b = g.model
  const x = w * 0.403,
    z = d * 0.372,
    n = 23,
    m = 13
  const H = (u, v) =>
    kind === 'wave'
      ? 0.411 +
        sin(6.98 * u + v * 2 + i) * 0.159 +
        cos(8 * v + 2.86 * u) * 0.144 +
        0.066 * sin(17 * u + i * 1.53)
      : 0.132 +
        0.69 * Math.exp(-((u - 0.253) ** 2 * 6 + (v - 0.3) ** 2 * 5)) +
        0.879 * Math.exp(-((u + 0.289) ** 2 * 12 + (v + 0.233) ** 2 * 4)) +
        0.093 * cos((u - v) * 6 + i) +
        0.047 * cos(u * 13 + v * 7)
  const pt = (a, b) => {
    const u = (2 * a) / n - 1,
      v = (2 * b) / m - 1
    const h = H(u, v)
    return { h, p: f.pos(x * u, y + h, z * v), base: f.pos(x * u, y - 0.012, z * v) }
  }
  const water = [0x244760, 0x31678a, 0x388caa, 0x69b3b6, 0xb5e3d8]
  const land = [0x2d7e98, 0x76a59b, 0xd2b880, 0x648963, 0x466e57, 0x8a745b, 0xad9171, 0xc7b69f, 0xf9e9cc]
  const scheme = kind === 'wave' ? water : land
  const edge = (a, c) => b.quad(a.p, c.p, c.base, a.base, kind === 'wave' ? 0x246884 : 0x9e7b51)
  for (let a = 0; a < n; a++)
    for (let j = 0; j < m; j++) {
      const A = pt(a, j),
        B = pt(a, j + 1),
        C = pt(a + 1, j + 1),
        D = pt(a + 1, j)
      const index = Math.max(
        0,
        min(scheme.length - 1, Math.floor((A.h + B.h + C.h + D.h) * (kind === 'wave' ? 1.56 : 1.929)))
      )
      b.quad(A.p, B.p, C.p, D.p, scheme[index])
      if (!a) edge(B, A)
      if (j === 0) edge(A, D)
      if (j === m - 1) edge(C, B)
      if (a === n - 1) edge(D, C)
    }
}
function wind(g, f, y, i) {
  const { pos } = f,
    b = g.model
  for (let j = -2; j <= 2; j++) {
    const v = j * 0.276
    const height = (t) => y + 0.714 + 0.169 * cos(t * 3.77 + 4 * v + i) + 0.278 * t
    for (let n = 0; n < 13; n++) {
      const t = (n - 6.5) / 5,
        a = t + 0.2
      b.beam(pos(t, height(t), v), pos(a, height(a), v), 0.037, rainbow[j + 2], 7)
    }
    b.cyl(...pos(-1.3, y - 0.015, v), 0.039, 0.047, height(-1.3) - y + 0.031, steel, 6)
    b.beam(pos(1.266, height(1.3), v), pos(1.522, height(1.5), v), 0.103, rainbow[j + 2], 8, 0.016)
  }
}
function satellite(g, f, y, i) {
  const { pos, box } = f,
    b = g.model
  b.cyl(...pos(0, y, 0), 0.092, 0.314, 0.631, steel, 8)
  box(b, 0, y + 0.861, 0, 0.647, 0.538, 0.649, amber)
  b.cyl(...pos(0, y + 1.121, 0), 0.347, 0.177, 0.171, linen, 12)
  for (const s of [-1, 1]) {
    b.beam(pos(0, y + 0.86, 0), pos(1.482 * s, y + 0.86, 0), 0.061, copper, 6)
    box(b, s * 0.994, y + 0.939, 0, 1.085, 0.131, 0.823, navy)
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 3; k++)
        box(
          b,
          s * (0.607 + j * 0.247),
          y + 1.011,
          k * 0.254 - 0.249,
          0.222,
          0.029,
          0.221,
          (j + k + i) % 3 ? blue : 0x41658e
        )
  }
}
function city(g, { box }, y, i, roads) {
  const b = g.model
  box(b, 0, y + 0.034, 0, 3.233, 0.079, 1.983, 0x74936b)
  box(b, 0, y + 0.079, 0, 3.182, 0.029, 0.229, 0x2d7c94)
  for (let j = 0; j < 7; j++) {
    const x = (j - 3) * 0.441
    box(b, x, y + 0.093, 0, 0.082, 0.027, 1.861, linen)
    if (roads && j % 2 === 0) box(g.trim, x, y + 0.136, sin(8 * j + i) * 0.691, 0.145, 0.099, 0.278, red)
    if (j === 6) break
    for (const s of [-1, 1]) {
      const h = (roads ? 0.417 : 1) * (0.293 + (0.813 * ((j * 5 + i + 3 * s + 3) % 7)) / 6)
      box(b, x + 0.221, y + 0.061 + 0.5 * h, s * 0.553, 0.301, h, 0.504, (j + i) % 2 ? ivory : 0xba6a46)
      box(g.trim, x + 0.221, y + 0.064 + h, s * 0.553, 0.321, 0.044, 0.535, 0x6d5445)
      if (!roads)
        for (let k = 0; k < 3; k++)
          box(b, x + 0.223, y + 0.109 + (h * (k + 0.5)) / 4, s * 0.553, 0.308, 0.039, 0.512, navy)
    }
  }
}
function truss(g, { pos, box }, y, i) {
  const b = g.model,
    c = rainbow[i % 7]
  for (const s of [-1, 1]) {
    const pt = (x, h) => pos(x, y + h, s * 0.371)
    for (const j of [-1, 1]) b.cyl(...pt(j * 1.334, 0), 0.135, 0.167, 0.373, steel, 7)
    for (let j = 0; j < 10; j++) {
      const x = -1.334 + j * 0.2668
      const H = (u) => 0.443 + (i % 2 ? 0.581 : 0.831 * (1 - u * u * 0.461))
      b.beam(pt(x, H(x)), pt(x + 0.2668, H(x + 0.2668)), 0.046, c, 7)
      b.beam(pt(x, 0.311), pt(x + 0.128, H(x + 0.128)), 0.027, bronze, 6)
      b.beam(pt(x + 0.128, H(x + 0.128)), pt(x + 0.2668, 0.311), 0.032, red, 6)
    }
  }
  box(b, 0, y + 0.327, 0, 3.184, 0.118, 0.862, onyx)
  box(b, 0, y + 0.39, 0, 3.162, 0.022, 0.091, amber)
}
function celestial(g, { pos }, y, i, kind) {
  const b = g.model
  b.cyl(...pos(0, y, 0), 0.158, 0.319, 0.546, steel, 12)
  const ring = (rx, rz, Y, a, c) => {
    const pt = (t) => pos(rx * cos(t), Y + sin(a) * rz * sin(t), cos(a) * rz * sin(t))
    for (let j = 0; j < 30; j++) b.beam(pt((j * tau) / 30), pt(((j + 1) * tau) / 30), 0.024, c, 6)
    return pt
  }
  if (kind === 'stars') {
    for (let j = 0; j < 4; j++) ring(0.669, 0.662, y + 0.754, j * 0.417, amber)
    b.sphere(...pos(0, y + 0.74, 0), 1.189, 1.171, 1.189, navy, 20, 11)
    for (let j = 0; j < 28; j++) {
      const a = j * 2.39,
        h = (j - 13) * 0.041,
        r = Math.sqrt(0.351 - h * h)
      b.sphere(...pos(r * cos(a), y + 0.74 + h, r * sin(a)), 0.107, 0.103, 0.109, ivory, 5, 3)
    }
    return
  }
  b.sphere(...pos(0, y + 0.674, 0), 0.741, 0.747, 0.742, kind === 'space' ? blue : amber, 18, 9)
  for (const n of [0, 1, 2]) {
    const pt = ring(0.754 + 0.304 * n, 0.426 + 0.19 * n, y + 0.671, (n % 2 ? 1 : -1) * 0.395, copper)
    b.sphere(...pt(i * 0.655 + 2.547 * n), 0.212, 0.205, 0.206, rainbow[(i + n) % 7], 9, 5)
    b.beam(pos(0, y + 0.61, 0), pt(n * 2.593), 0.013, steel, 6)
  }
}
function optical(g, f, y, i, kind) {
  const b = g.model,
    { box, pos } = f
  if (kind === 'spectrum') {
    const solid = face(...[f.x, f.z, f.dir, 1.41])
    const tri = []
    for (let m = 0; m < 3; m++) tri.push([0.49 * cos((m * tau) / 3), 0.49 * sin((m * tau) / 3)])
    const xyz = (j, k) => solid.pos(tri[j][0], y + k, tri[j][1])
    for (let n = 0; n < 3; n++)
      b.quad(xyz(n, 0), xyz(n, 0.913), xyz((n + 1) % 3, 0.913), xyz((n + 1) % 3, 0), n === 1 ? blue : teal)
    b.tri(xyz(0, 0.913), xyz(2, 0.913), xyz(1, 0.913), 0x77c4d3)
    b.beam(pos(-1.24, y + 0.47, -0.352), pos(-0.116, y + 0.461, 0), 0.067, ivory, 7)
    for (let j = 0; j < 7; j++)
      b.beam(
        pos(0.013, y + 0.472, -0.113 + j * 0.039),
        pos(1.407, y + 0.497, (j - 3) * 0.17),
        0.037,
        rainbow[j],
        6
      )
  } else if (kind === 'lens') {
    for (let j = 0; j < 3; j++) {
      const u = (j - 1) * 1.053
      b.cyl(...pos(u, y - 0.013, 0), 0.032, 0.109, 0.68, steel, 6)
      b.sphere(...pos(u, y + 0.769, 0), 0.176 + j * 0.07, 0.742, 0.743, j % 2 ? teal : blue, 14, 8)
      for (let s of [-1, 1]) {
        const a = i % 2 ? 0.194 : 0.257
        if (j < 2)
          b.beam(
            pos(u, y + 0.76 + a * s * (1 - j), 0.017),
            pos(u + 1.07, y + 0.76 - a * s * j, 0.021),
            0.018,
            amber,
            7
          )
      }
    }
  } else if (kind === 'pixel') {
    for (let j = 0; j < 11; j++)
      for (let k = 0; k < 5; k++) {
        const h = 0.217 + 0.743 * Math.abs(cos(i + j * 0.375 + k * 0.41))
        box(
          b,
          (j - 5) * 0.279,
          y + h * 0.5,
          (k - 2) * 0.336,
          0.239,
          h + 0.008,
          0.28,
          rainbow[(j + 2 * k + i) % 7]
        )
      }
  } else {
    for (let j = 0; j < 24; j++) {
      const h = 0.159 + 0.611 * (0.64 + 0.61 * cos(j * 0.272 + i)) + 0.134 * sin(2.42 * j)
      box(b, (j - 11.5) * 0.121, y + h / 2, 0, 0.086, h + 0.007, 0.361, rainbow[(i + Math.floor(j / 4)) % 7])
    }
  }
}
function stand(g, f, y, p, q) {
  const { box } = f,
    b = g.joinery
  const { w, d, detail: i } = p,
    k = q.kind,
    v = indexOf(q)
  box(b, 0, y + 0.134, 0, w - 0.334, 0.268, d - 0.321, onyx)
  box(b, 0, y + 0.533, 0, w - 0.191, 0.593, d - 0.164, colors[v])
  box(g.lamps, 0, y + 0.797, 0, w - 0.139, 0.063, d - 0.123, ivory)
  box(b, 0, y + 0.851, 0, w, 0.097, d, linen)
  box(g.trim, 0, y + 0.901, 0, w - 0.146, 0.047, d - 0.116, v === 2 ? navy : stoneTone)
  const side = i % 2 ? 1 : -1
  const panel = face(...[f.x, f.z, f.dir - (side * PI) / 2])
  panel.box(b, 0, y + 0.556, w * 0.5 - 0.082, 1.828, 0.393, 0.081, paper)
  g.tag(
    '0' + (i + 1) + '    /    ' + q.title,
    ...panel.pos(0, y + 0.554, w * 0.5 - 0.039),
    1.755,
    0.311,
    panel.dir,
    { color: '#244451' }
  )
  const Y = y + 0.917
  if (k === 'land' || k === 'wave') relief(g, f, Y, p, k)
  else if (k === 'satellite') satellite(g, f, Y, i)
  else if (k === 'wind') wind(g, f, Y, i)
  else if (k === 'city' || k === 'route') city(g, f, Y, i, k === 'route')
  else if (k === 'truss') truss(g, f, Y, i)
  else if (['orbits', 'stars', 'space'].includes(k)) celestial(g, f, Y, i, k)
  else optical(g, f, Y, i, k)
}
const stoneTone = 0xced4c2
function classroom(g, f, y, p, tint) {
  const { w, type, detail } = p,
    { box, pos } = f,
    b = g.joinery
  if (type === 'speaker') {
    box(b, 0, y + 0.094, 0, 0.908, 0.182, 0.732, onyx)
    box(b, 0, y + 0.599, 0, 0.749, 0.861, 0.361, tint)
    box(b, 0, y + 1.045, 0, 1.227, 0.114, 0.62, oak)
    box(g.fittings, 0.182, y + 1.128, 0.01, 0.317, 0.077, 0.212, onyx)
    g.fittings.beam(pos(0.213, y + 1.162, 0.067), pos(0.23, y + 1.31, -0.226), 0.022, onyx, 7)
    return
  }
  if (type === 'settee') {
    const h = face(f.x, f.z, f.dir - (detail * PI) / 2)
    h.box(b, 0, y + 0.26, 0, p.d, 0.471, 1.06, tint)
    h.box(b, 0, y + 0.624, -0.436, p.d - 0.024, 0.864, 0.223, onyx)
    for (let j = -1; j <= 1; j++)
      h.box(b, j * 1.591, y + 0.514, 0.046, 1.552, 0.177, 0.823, j === 0 ? linen : oak)
    return
  }
  const meeting = type === 'table',
    read = type === 'desk',
    D = meeting ? 2.082 : read ? 0.846 : 0.424
  const shift = type === 'bench' ? 0.332 : 0
  box(b, 0, y + 0.739, shift, w, 0.09, D, meeting ? 0x794630 : 0xd0ab74)
  for (const j of [-1, 1]) box(b, j * (w / 2 - 0.321), y + 0.353, shift, 0.147, 0.724, D - 0.139, onyx)
  if (read) box(b, 0, y + 0.861, 0, w - 0.106, 0.244, 0.083, teal)
  if (meeting) box(b, 0, y + 0.794, 0, w - 0.492, 0.051, 0.309, navy)
  const n = round((w - 0.412) / (meeting ? 1.145 : read ? 1.27 : 0.765))
  for (const s of meeting || read ? [-1, 1] : [-1])
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5 - n / 2) * (w - 0.208)) / n
      const v = shift + s * (D * 0.5 + 0.197)
      box(b, x, y + 0.421, v, 0.535, 0.144, 0.487, tint)
      box(b, x, y + 0.745, v + s * 0.224, 0.542, 0.617, 0.1, tint)
      box(b, x, y + 0.205, v, 0.148, 0.413, 0.139, onyx)
      box(b, x, y + 0.039, v, 0.44, 0.069, 0.362, onyx)
      if (read || meeting)
        box(g.fittings, x, y + 0.792, s * (D / 2 - 0.216), 0.409, 0.041, 0.244, (j + s) % 2 ? ivory : navy)
    }
}
function entrance(g, q, y, cap) {
  const { x, sg, width: w } = q,
    b = g.lobby
  const edge = x > 0 ? (sg < 0 ? -13.483 : -7.721) : sg < 0 ? -21.734 : -15.972
  const F = face(x, edge, sg < 0 ? 0 : PI)
  const ht = min(cap - 0.587, 2.771)
  F.box(b, 0, y + cap * 0.5 + ht * 0.5, 0, 2.794, cap - ht, 0.209, white)
  for (const j of [-1, 1]) {
    F.box(g.trim, 1.363 * j, y + ht * 0.5, 0.018, 0.121, ht, 0.243, wood)
    F.box(g.trim, 1.423 * j, y + 0.803, 0.098, 0.131, 1.463, 0.163, bronze)
  }
  F.box(g.trim, 0, y + ht, 0.041, 2.916, 0.123, 0.28, wood)
  const i = indexOf(q)
  board(
    g,
    F,
    q.title,
    y + ht + min(0.423, (cap - ht) * 0.5),
    0.128,
    3.761,
    min(0.675, cap - ht - 0.044),
    null,
    colors[i]
  )
  for (const j of [-1, 1]) {
    const u = j * w * 0.262
    const length = w * 0.5 - 1.871
    F.box(g.trim, j * (1.59 + length * 0.5), y + 0.479, 0.091, length, 0.68, 0.116, colors[i])
    F.box(g.trim, j * (1.59 + length * 0.5), y + 0.844, 0.114, length - 0.063, 0.056, 0.111, bronze)
    const mount = F.pos(j * 2.526, 0, 0.351)
    const flag = face(mount[0], mount[2], F.dir - (j * PI) / 2)
    flag.box(g.trim, 0, y + 2.122, 0, 0.646, 0.671, 0.087, colors[i])
    flag.box(g.lamps, 0, y + 1.804, 0.001, 0.541, 0.057, 0.113, paper)
    for (const a of [-1, 1])
      g.tag(
        String(q.k + 1) + 'F',
        ...flag.pos(0, y + 2.131, a * 0.045),
        0.527,
        0.407,
        a > 0 ? flag.dir : flag.dir + PI,
        { color: '#fff1c6' }
      )
    F.box(g.trim, u, y + 1.67, 0.098, 2.892, 1.633, 0.088, colors[i])
    F.box(g.lamps, u, y + 1.474, 0.151, 2.573, 0.032, 0.039, 0xffc969)
    g.tag('0' + (i + 1) + '   /   ' + (q.k + 1) + 'F', ...F.pos(u, y + 1.904, 0.145), 2.281, 0.417, F.dir, {
      color: '#ece7c7',
    })
  }
}
const white = 0xe7eadf,
  wood = 0x805535
export function exhibitLighting(k, put) {
  if (k < 2) return
  const room = (x, z, strong = true) => put(x, z, strong)
  for (const q of science.rooms) {
    if (q.k !== k) continue
    const n = ceil(q.depth / 6.181)
    for (let i = 0; i < n; i++)
      for (let s of [-1, 1]) room(q.x + s * q.width * 0.225, q.v + (q.sg * q.depth * (i + 0.5)) / n)
  }
  for (let i = 0; i < 13; i++) room(18.313 + i * 5.294, -10.612, false)
  for (const z of [-5.341, 0.433, 6.048, 12.144, 17.841]) room(32.494, z, false)
  if (k !== 4) {
    for (let i = 0; i < 13; i++) room(-88.664 + 5.465 * i, -18.868, false)
    for (let x of [-47.931, -30.937]) for (let z of [-33.817, -25.106]) room(x, z, false)
  }
}
export function upperScience(kit, g) {
  g.kit = kit
  g.model = g.layer('城市、工程与科学模型', 'masonry', 132, false)
  const display = panels(g)
  for (let k = 2; k < 5; k++) {
    const base = venue.ground(k),
      pitch = venue.pitch(k),
      cap = pitch - 0.468
    const y = base + 0.051
    for (const q of science.rooms) {
      if (q.k !== k) continue
      const dir = q.sg > 0 ? 0 : PI
      entrance(g, q, base, cap)
      for (const p of q.pieces) {
        const f = face(p.x, p.z, dir)
        if (p.type === 'wall') display(f, y, q)
        else if (p.type === 'stand') stand(g, f, y, p, q)
        else classroom(g, f, y, p, colors[indexOf(q)])
      }
      const room = face(q.x, q.v, dir)
      for (let j = 0; j < 2; j++) {
        const x = (j - 0.5) * (q.width - 0.325),
          v = q.depth / 2
        room.box(g.trim, x, y + 0.442, v, 0.171, 0.728, q.depth - 0.32, colors[indexOf(q)])
        room.box(g.trim, x, y + 0.886, v, 0.209, 0.119, q.depth - 0.225, bronze)
        const n = round(q.depth / 2.041)
        for (let i = 0; i < n; i++) {
          const z = ((i + 0.5) * q.depth) / n
          room.box(g.trim, x, y + 1.942, z, 0.118, 1.14, 1.797, i % 2 ? white : 0xdfd3bf)
          room.box(
            g.trim,
            x + (j ? -0.05 : 0.05),
            y + 1.949,
            z,
            0.161,
            0.887,
            1.547,
            i % 2 ? 0xac9674 : colors[indexOf(q)]
          )
        }
      }
    }
    exhibitLighting(k, (x, z, strong) => {
      const w = strong ? 2.963 : 2.141
      g.trim.box(x, base + cap - 0.077, z, w, 0.181, 0.685, onyx)
      g.lamps.box(x, base + cap - 0.15, z, w - 0.099, 0.075, 0.565, ivory)
    })
  }
}
