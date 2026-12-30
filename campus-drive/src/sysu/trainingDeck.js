import { aquatic } from './trainingPlan.js'
const { PI } = Math
const { slabs, high: h } = aquatic
const sides = [-1, 1]
const steel = 0xa1afad,
  china = 0xf3f3de,
  green = 0x205955
function platform(g, p) {
  const { water, deck, handles: m, floats: b, tag } = g
  const { u: x, v: z, a, b: end, count } = p
  const width = (end - a) / count,
    top = h - 0.105
  water.quad([a, top, z + 25], [end, top, z + 25], [end, top, z - 25], [a, top, z - 25], 0xffffff, 4.25, 8.5)
  for (const s of sides) {
    const y = x + 12.536 * s
    deck.box(y, h - 0.034, z, 0.278, 0.243, 50.046, china)
    deck.box(x, h - 0.028, z + 25.048 * s, 24.918, 0.224, 0.341, china)
    // Flush grated overflow channels and a dashed blue edge.
    deck.box(y + 0.244 * s, h + 0.029, z, 0.262, 0.026, 50.165, 0x697e7e)
    deck.box(x, h + 0.031, z + 25.332 * s, 25.891, 0.034, 0.217, 0x839198)
    for (let j = 0; j < 200; j++) {
      const v = z - 24.875 + 0.25 * j
      m.box(y + 0.247 * s, h + 0.047, v, 0.232, 0.021, 0.105, 0xccdcda)
      if (j % 2 === 0) b.box(y, h + 0.088, v, 0.157, 0.014, 0.223, 0x207e9f)
    }
    for (let j = 0; j < 4; j++) {
      const v = z - 22.319 + 14.718 * j
      for (const k of sides)
        m.tube(
          [
            [y + 0.278 * s, h + 0.027, v + 0.267 * k],
            [y + 0.251 * s, h + 0.747, v + 0.267 * k],
            [y + 0.148 * s, h + 0.904, v + 0.267 * k],
            [y - 0.055 * s, h + 0.951, v + 0.267 * k],
            [y - 0.221 * s, h + 0.886, v + 0.267 * k],
            [y - 0.335 * s, h + 0.689, v + 0.267 * k],
            [y - 0.335 * s, h - 0.126, v + 0.267 * k],
          ],
          0.032,
          steel,
          8
        )
      m.box(y - 0.335 * s, h + 0.085, v, 0.104, 0.031, 0.586, steel)
    }
  }
  // Keep one physical set of floats for each divider. The surface normal
  // and caustics scroll independently of these markers.
  for (let i = 1; i < count; i++) {
    const u = a + i * width
    for (let j = 0; j < 100; j++) {
      const col =
        j < 10 || j >= 90
          ? 0xcd3f31
          : j === 49 || j === 50
            ? 0x1a4e79
            : i >= 4 && i <= 6
              ? 0xf5c43d
              : i === 1 || i === 9
                ? 0x14745e
                : j % 2
                  ? 0x267fb6
                  : china
      b.beam([u, top + 0.049, z - 25 + j * 0.5], [u, top + 0.049, z - 24.527 + j * 0.5], 0.067, col, 6)
    }
  }
  for (let i = 0; i < count; i++) {
    const u = a + (i + 0.5) * width
    b.strip([u, z - 23.06], [u, z + 23.06], 0.218, top + 0.0019, 0x195981)
    for (const s of sides) {
      b.strip([u - 0.632, z + s * 23.06], [u + 0.632, z + s * 23.06], 0.181, top + 0.0036, 0x195981)
      const v = z + s * 25.662
      deck.box(u, h + 0.221, v, 0.515, 0.417, 0.424, 0xe9ebe0)
      deck.box(u, h + 0.486, v - s * 0.096, 0.661, 0.218, 0.731, china)
      deck.box(u, h + 0.616, v - s * 0.096, 0.631, 0.053, 0.708, 0x266592)
      deck.box(u, h + 0.698, v + s * 0.117, 0.572, 0.131, 0.12, 0x87a1a5)
      for (const k of sides) m.box(u + k * 0.237, h + 0.331, v - s * 0.429, 0.044, 0.237, 0.051, steel)
      m.box(u, h + 0.245, v - s * 0.426, 0.528, 0.044, 0.05, steel)
      tag(String(i + 1), u, h + 0.259, v + s * 0.214, 0.339, 0.226, s === 1 ? 0 : PI, { color: '#21465b' })
    }
  }
  for (const t of sides) {
    const v = z + 20 * t
    for (const s of sides) m.cyl(x + 12.921 * s, h - 0.02, v, 0.033, 0.059, 2.483, steel, 8)
    m.beam([x - 12.923, h + 2.445, v], [x + 12.923, h + 2.445, v], 0.02, green, 5)
    for (let j = -22; j <= 22; j++) {
      const u = x + 0.56 * j
      b.tri(
        [u - 0.205, h + 2.45, v],
        [u + 0.205, h + 2.45, v],
        [u, h + 2.111, v + 0.021],
        j % 2 ? 0xfff2d2 : 0x1d785f
      )
    }
  }
}
function edge(g, x, z, dir, len) {
  const { roof: b, ribs: m, lamps } = g
  const c = Math.cos(dir),
    s = Math.sin(dir)
  const rail = (a, u, y, v, w, height, d, t) =>
    a.box(x + c * u + s * v, y, z - s * u + c * v, w, height, d, t, dir)
  rail(b, 0, h + 0.277, 0, len, 0.624, 0.38, 0xd3d5c5)
  rail(b, 0.012, h + 0.617, 0.011, len + 0.039, 0.102, 0.452, china)
  rail(m, 0, h + 1.543, 0.027, len + 0.074, 0.082, 0.127, steel)
  rail(m, 0, h + 0.774, 0.028, len + 0.043, 0.047, 0.096, steel)
  const n = Math.ceil(len / 2.286),
    w = len / n
  for (let j = 0; j < n; j++) {
    const u = -len * 0.5 + w * j
    rail(m, u + 0.031, h + 1.106, 0, 0.113, 1.066, 0.142, 0x68807e)
    for (let k = 1; k <= 8; k++) rail(m, u + (k * w) / 9, h + 1.145, 0.025, 0.029, 0.783, 0.043, steel)
    if (j % 4 === 1) rail(lamps, u + 0.468, h + 0.463, -0.19, 0.617, 0.149, 0.052, 0xffeece)
  }
}
function rest(g) {
  const { handles: m, roof, tag, deck } = g
  for (const t of sides) {
    for (const s of sides)
      for (let j = 0; j < 4; j++) {
        const x = s * (6.771 + j * 6.122),
          v = 29.494 * t
        for (let i = 0; i < 4; i++)
          deck.box(x, h + 0.489, v + t * 0.147 * (i - 1.5), 4.169, 0.074, 0.133, 0xc68c57)
        for (const i of sides) m.box(x + i * 1.723, h + 0.249, v, 0.117, 0.496, 0.591, 0x657373)
      }
    for (const sign of sides) {
      const x = sign * 28.89,
        z = 29.966 * t
      m.cyl(x, h - 0.013, z, 0.064, 0.069, 3.761, 0x49616a, 10)
      m.box(x, h + 3.494, z - 0.063 * t, 0.792, 0.446, 0.218, 0x2e474f)
      g.lamps.box(x, h + 3.482, z - 0.189 * t, 0.708, 0.337, 0.08, 0xfff5e6)
      for (const k of sides) m.box(x + k * 0.299, h + 3.538, z - 0.239 * t, 0.049, 0.474, 0.079, steel)
    }
    for (const q of slabs) {
      const x = q.u
      roof.box(x, h + 1.03, 29.883 * t, 5.44, 1.382, 0.247, green)
      tag(q.u > 0 ? '东 池' : '西 池', x, h + 1.045, 29.757 * t, 4.213, 0.866, t > 0 ? PI : 0, {
        color: '#fff4ce',
        sub: '50 M    /    10 LANES',
      })
    }
  }
  for (let j = -3; j <= 3; j++) {
    for (let i = 0; i < 3; i++)
      deck.box(-42.936 + i * 0.183, h + 0.49, j * 4.768, 0.166, 0.081, 3.93, 0xb26d48)
    for (const t of sides) m.box(-42.751, h + 0.237, j * 4.768 + t * 1.569, 0.576, 0.527, 0.119, steel)
  }
}
export function swimDeck(g) {
  const { deck, tile } = g
  const [e, w] = slabs
  // Stopped at each coping, the tiled floor never covers the water.
  function land(a, b, c, d) {
    const u = (a + c) * 0.5,
      v = (b + d) * 0.5
    deck.box(u, h - 0.103, v, c - a - 0.003, 0.218, d - b - 0.003, 0xafc8c6)
    tile.quad(
      [a, h + 0.024, d],
      [c, h + 0.024, d],
      [c, h + 0.024, b],
      [a, h + 0.024, b],
      0xffffff,
      (c - a) / 5.92,
      (d - b) / 5.92
    )
  }
  land(-35.743, -30.101, w.a, 30.18)
  land(w.b, -30.104, e.a, 30.179)
  land(e.b, -30.113, 30.787, 30.152)
  for (const q of slabs) {
    land(q.a, -30.143, q.b, q.near)
    land(q.a, q.far, q.b, 30.168)
    platform(g, q)
  }
  for (const t of sides) {
    edge(g, 0, t * 30.229, t > 0 ? 0 : PI, 71.399)
    edge(g, -39.656, t * 21.101, t > 0 ? 0 : PI, 8.023)
    edge(g, -35.76, t * 25.704, -PI / 2, 9.026)
  }
  edge(g, -43.511, 0.031, -PI / 2, 42.21)
  edge(g, 35.638, 0.019, PI / 2, 60.358)
  rest(g)
}
