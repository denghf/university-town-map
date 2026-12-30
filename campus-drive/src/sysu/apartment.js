import { face } from './pavilion.js'
const { PI, abs, ceil, min, max } = Math
const cream = 0xebe0c8,
  blush = 0xd3ab95,
  iron = 0x50554f,
  oak = 0x71432f,
  gold = 0xcdab6a
const sides = [-1, 1]
function steps(g, t, a) {
  const { trim, tile, walls, lamps, h, n } = g
  const { A, B, D, F, G } = a
  const { cx, s } = t
  const z0 = (A + B) * s * 0.5
  for (const [j, off] of [-3.685, -1.754, 0.178].entries()) {
    walls.box(cx + off, n * h * 0.5, z0, 0.166 + j * 0.011, n * h + 0.003, B - A + 0.067, cream)
  }
  const dd = (B - A) / 18,
    dy = h / 18
  for (let k = 0; k < n; k++) {
    const y = k * h,
      near = k % 2 ? B : A,
      far = k % 2 ? A : B
    const dir = k % 2 ? -s : s
    const x = cx + (k % 2 ? G : F)
    const u = cx - 1.754
    walls.box(u, y + h * 0.5 - 0.051, far * s, 4.01, h - 0.051, 0.172, 0xf6ecdf)
    if (!k || k === n - 1) {
      walls.box(cx + (k ? F : G), y + h * 0.5 - 0.033, A * s, 1.901, h - 0.011, 0.157, cream)
    }
    for (const d of [2.797, 11.516]) {
      trim.box(u, y + h - 0.276, s * d, 1.648, 0.138, 0.374, iron)
      lamps.box(u, y + h - 0.359, s * d, 1.525, 0.063, 0.322, 0xffe1af)
    }
    if (k === n - 1) continue
    for (let j = 0; j < 18; j++) {
      const z = near * s + dir * (j + 0.5) * dd
      tile.box(x, y + dy * (j + 1) - 0.114, z, D + 0.103 + 0.009 * (j % 2), 0.304, dd + 0.019, 0xd9cdb8)
      trim.box(x, y + dy * (j + 1) + 0.047, z - dir * 0.112, D - 0.137, 0.024, 0.05, 0x8e755c)
    }
    for (const sign of sides) {
      const u = x + sign * (D * 0.5 - 0.077)
      trim.beam([u, y + 0.984, near * s], [u, y + h + 0.984, far * s], 0.039, oak, 5)
      for (let j = 1; j < 18; j += 3) {
        trim.box(u, y + dy * (j + 1) + 0.432, near * s + dir * (j + 0.68) * dd, 0.052, 0.94, 0.052, 0xb6977b)
      }
    }
  }
}
function lift(g, t, a) {
  const { trim, h, n, walls, glass, lamps } = g
  const { cx, s, i } = t
  const f = face(cx + a.rb, s * 7.01, -PI * 0.5)
  f.box(walls, 0, n * h * 0.5, -0.621, 6.14, n * h - 0.011, 1.239, blush)
  for (let k = 0; k < n; k++) {
    const y = k * h
    if (k) {
      for (const [d, v] of [
        [2.607, 2.81],
        [11.924, 3.896],
      ]) {
        f.box(walls, s * (d - 7.01), y + h * 0.5 - 0.046, 0.011, v, h - 0.04, 0.155, cream)
      }
      const p = face(cx + a.lb, 0, PI * 0.5)
      p.box(walls, -s * 7.492, y + h * 0.5 - 0.03, 0, 12.769, h - 0.01, 0.145, cream)
      p.box(trim, -s * 7.55, y + 0.167, 0.065, 12.535, 0.168, 0.07, 0x967663)
      const rear = face(cx - 0.596, a.back * s, s === 1 ? PI : 0)
      rear.box(walls, 0, y + h * 0.5 - 0.036, 0, 6.503, h - 0.037, 0.169, cream)
      rear.box(trim, 0, y + 1.505, 0.076, 4.083, 1.762, 0.124, bronze)
      rear.box(glass, 0, y + 1.532, 0.153, 3.871, 1.562, 0.074, 0x6d8e82)
      rear.box(trim, 0, y + 1.501, 0.204, 0.071, 1.609, 0.04, cream)
      rear.box(trim, 0, y + 0.739, 0.206, 3.995, 0.099, 0.344, gold)
    }
    f.box(trim, 0, y + 1.207, 0.051, 2.312, 2.447, 0.101, iron)
    for (const side of sides) {
      f.box(trim, side * 0.462, y + 1.144, 0.103, 0.898, 2.225, 0.046, 0xa4a394)
      f.box(trim, side * 1.068, y + 1.217, 0.133, 0.158, 2.431, 0.086, 0xc7beac)
      f.box(trim, side * 0.721, y + 1.131, 0.131, 0.036, 2.073, 0.018, 0xe1dbcb)
    }
    f.box(trim, 0, y + 2.286, 0.145, 0.791, 0.212, 0.032, 0x263942)
    f.box(lamps, 0, y + 2.29, 0.171, 0.357, 0.089, 0.039, 0xffac54)
    f.box(trim, 1.45, y + 1.332, 0.064, 0.212, 0.442, 0.097, iron)
    for (const b of [-0.084, 0.084])
      f.box(lamps, 1.446, y + 1.314 + b, 0.125, 0.081, 0.081, 0.044, b > 0 ? 0xffcf78 : 0xb2d2aa)
    f.box(trim, -2.058, y + 1.659, 0.057, 1.246, 0.674, 0.143, 0x72543e)
    g.tag(i + 1 + '梯　' + (k + 1) + 'F', ...f.pos(-2.058, y + 1.659, 0.131), 1.22, 0.534, f.dir)
    for (const v of [2.789, 6.925, 11.69]) {
      const x = cx + a.along
      trim.box(x, y + h - 0.277, v * s, 0.559, 0.152, 1.209, iron)
      lamps.box(x, y + h - 0.369, v * s, 0.476, 0.078, 1.1, 0xffdfb1)
    }
  }
}
const bronze = 0x8d6845
function frontage(g, k, s, start, end, u) {
  const { trim, walls, h } = g
  const y = k * h,
    d = end - start,
    mid = (start + end) / 2
  if (d < 0.14) return
  const f = face(mid, s * u, s === 1 ? PI : 0)
  f.box(walls, 0, y + h * 0.5 - 0.046, 0, d + 0.041, h - 0.013, 0.15, cream)
  f.box(trim, 0, y + 0.178, 0.096, d - 0.061, 0.184, 0.096, bronze)
  if (d < 1.67) return
  const doors = d > 7 ? 2 : 1
  for (let i = 0; i < doors; i++) {
    const a = (d * (i + 0.5)) / doors - d * 0.5
    f.box(trim, a, y + 1.172, 0.117, 1.36, 2.306, 0.176, oak)
    f.box(trim, a, y + 1.122, 0.216, 1.187, 2.139, 0.064, 0x95593d)
    f.box(trim, a, y + 1.569, 0.263, 0.995, 0.957, 0.057, 0xa77251)
    f.box(trim, a, y + 0.591, 0.264, 0.934, 0.619, 0.058, 0x84503b)
    f.box(trim, a + 0.436, y + 1.082, 0.294, 0.178, 0.067, 0.143, gold)
    f.box(trim, a, y + 1.886, 0.308, 0.461, 0.163, 0.054, gold)
  }
}
function links(g, a) {
  const { n, h, trim, walls, lamps } = g
  const { outside, fronts, sw } = a
  for (let k = 1; k < n; k++) {
    const y = h * k
    for (const side of sides)
      walls.box(side === 1 ? a.right : a.left, y + h * 0.5 - 0.041, 0, 0.159, h - 0.027, sw * 2 + 0.12, cream)
    for (const { s, start, end } of fronts) {
      let x = start
      const windows = outside.filter((t) => t.s === s && t.b > start && t.a < end).sort((a, b) => a.a - b.a)
      for (const t of windows) {
        const l = max(x, t.a + 0.16),
          r = min(end, t.b - 0.16)
        frontage(g, k, s, x, l, sw)
        const w = r - l,
          mid = (l + r) * 0.5
        const f = face(mid, s * sw, s === 1 ? PI : 0)
        const d = abs(t.mid) - sw
        f.box(walls, 0, y + 0.391, -d * 0.5, w + 0.029, 0.818, d + 0.099, blush)
        f.box(trim, 0, y + 0.796, -d * 0.5, w + 0.068, 0.104, d + 0.165, cream)
        f.box(trim, 0, y + 1.093, 0, w + 0.079, 0.064, 0.083, 0x73686a)
        f.box(walls, 0, y + h - 0.211, -d * 0.5, w + 0.116, 0.512, d + 0.211, cream)
        const count = ceil(w / 1.918)
        for (let i = 0; i <= count; i++) {
          f.box(trim, w * (i / count - 0.5), y + h * 0.5, -0.029, 0.091, h - 0.057, 0.163, iron)
        }
        x = r
      }
      frontage(g, k, s, x, end, sw)
    }
    for (const j of [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]) {
      trim.box(5.271 * j, y + h - 0.276, 0.081, 1.611, 0.131, 0.385, iron)
      lamps.box(5.271 * j, y + h - 0.365, 0.081, 1.574, 0.068, 0.267, 0xffdb9e)
    }
  }
}
export function apartmentInterior(g, a) {
  const { n, h, plates, floor } = g
  for (let k = 2; k < n; k++)
    floor.plate(plates, { p: a.extent, holes: a.holes }, k * h - 0.189, k * h + 0.047, cream, 0xe0d4ba, true)
  for (const t of a.towers) {
    steps(g, t, a)
    lift(g, t, a)
  }
  links(g, a)
}
