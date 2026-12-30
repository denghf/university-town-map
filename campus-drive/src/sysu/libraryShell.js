import { library, pages, sides, court, alcove, flights, labels, stairHi, stairLo } from './libraryLayout.js'
import { face } from './pavilion.js'
const { x: X, z: Z } = library
const { PI } = Math
const paper = 0xf5ecda,
  tile = 0xe9e3d4,
  sand = 0xd4bca2,
  ink = 0x34433f,
  steel = 0x787977,
  oak = 0x854126
function northWall(g, q) {
  const { outer, frame, light, stone } = g
  const { i, y, h } = q
  if (!i) {
    frame.box(0, 2.24, 11.54, 89.89, 4.523, 0.28, sand)
    return
  }
  const tone = i % 2 ? tile : paper
  for (const s of sides) {
    // A jog in the end wall follows the recessed red shoulder at each end.
    frame.box(s * 27.735, y + h * 0.5, 3.964, 34.174, h + 0.034, 0.27, tone)
    frame.box(s * 45.043, y + h * 0.5, 7.621, 0.413, h + 0.186, 7.742, tone)
    if (i > 1) {
      for (let j = 0; j < 18; j++) {
        const x = (12.454 + j * 1.632) * s
        frame.box(x, y + 2.133, 4.129, 1.224, 2.306, 0.116, sand)
        outer.box(x, y + 2.081, 4.195, 1.054, 2.089, 0.07, 0x669591)
        stone.box(x, y + 2.19, 4.257, 1.122, 0.072, 0.108, steel)
        stone.box(x, y + 1.03, 4.214, 1.304, 0.098, 0.197, paper)
      }
    } else
      for (let j = 0; j < 10; j++) {
        const x = (13.41 + j * 2.873) * s
        stone.box(x, y + 2.101, 4.224, 2.55, 2.91, 0.327, 0x8c7654)
        outer.box(x, y + 2.076, 4.414, 2.348, 2.741, 0.066, 0x6fada7)
        light.box(x, y + 3.331, 4.465, 2.007, 0.046, 0.058, 0xffedc7)
      }
  }
}
function panorama(g, q) {
  const { i, y, h } = q
  const { frame, glass, stone, light, brick, outer } = g
  const sill = i ? 0.831 : 1.156
  const top = h - (i ? 0.602 : 0.824),
    height = top - sill
  const rear = face(0, 84.241, 0)
  for (const s of sides) {
    const axis = face(s * 45.061, 47.81, s * PI * 0.5)
    const fb = (b, u, v, w, h, d, c, o = 0) => axis.box(b, u, v, o, w, h, d, c)
    const tone = 0xac5d45
    const len = 73.11
    fb(brick, 0.001, y + sill * 0.5, len, sill + 0.061, 0.533, tone)
    fb(brick, -0.008, y + (top + h) * 0.5, len + 0.02, h - top + 0.142, 0.496, tone)
    fb(stone, 0.014, y + sill + 0.048, len + 0.066, 0.115, 0.729, sand, 0.097)
    fb(frame, 0.019, y + top - 0.021, len + 0.041, 0.132, 0.692, paper, 0.08)
    for (let j = 0; j < 21; j++) {
      const width = len / 21
      const u = (j - 10) * width
      const m = y + (top + sill) * 0.5
      const tint = (i * 7 + j * 4) % 9 < 4 ? 0x3c7379 : 0x254e59
      if (!i) {
        fb(outer, u, m, width - 0.17, height + 0.097, 0.144, tint)
      } else
        axis.pane(glass, u - width * 0.5 + 0.091, u + width * 0.5 - 0.091, y + sill, y + top, 0.037, tint)
      if (j === 0) fb(frame, u - width * 0.5 + 0.023, m, 0.376, height + 0.22, 0.651, paper, -0.015)
      fb(frame, u + width * 0.5 - 0.028, m, 0.359, height + 0.207, 0.634, paper)
      fb(stone, u + 0.001, m, 0.079, height + 0.137, 0.28, ink, 0.036)
      fb(stone, u - 0.013, m + 0.588, width - 0.165, 0.086, 0.303, steel, 0.029)
      if (i > 0 && (j + i) % 4 === 0)
        fb(light, u + 0.002, y + top - 0.093, width - 0.451, 0.056, 0.077, 0xffe3b6, -0.272)
    }
    for (const a of [-35.038, -25.981, -15.589, -5.184, 5.213, 15.671, 26.154, 36.351]) {
      fb(brick, a, y + h * 0.5, 0.625, h + 0.027, 0.594, 0x954627, 0.318)
    }
    const band = (b, m, w, H, d, c, v = 0) => rear.box(b, s * 28.637, m, v, w, H, d, c)
    band(brick, y + sill * 0.5, 33.182, sill + 0.045, 0.428, tone)
    band(brick, y + (top + h) * 0.5, 33.328, h - top + 0.119, 0.468, tone)
    band(frame, y + sill + 0.034, 33.565, 0.153, 0.68, sand, 0.064)
    band(frame, y + top - 0.022, 33.687, 0.178, 0.638, paper, 0.031)
    const dx = 2.753
    for (let j = 0; j < 12; j++) {
      const x = s * (13.513 + j * dx)
      rear.pane(glass, x - 1.31, x + 1.31, y + sill, y + top, 0.064, 0x35636a)
      rear.box(frame, x + s * dx * 0.5, y + (top + sill) * 0.5, 0.067, 0.192, height + 0.154, 0.594, paper)
      rear.box(stone, x, y + top - 0.673, 0.094, dx - 0.111, 0.074, 0.254, steel)
    }
    rear.box(brick, s * 11.821, y + h * 0.5, 0.052, 1.795, h + 0.032, 0.871, 0xab553b)
    rear.box(stone, s * 10.67, y + h * 0.5, 0.115, 0.164, h + 0.144, 0.739, 0xb4977e)
  }
  if (!i) {
    for (const s of sides) {
      rear.box(frame, s * 6.601, y + 2.164, 0, 9.062, 4.39, 0.517, tile)
      rear.box(stone, s * 2.046, 1.588, 0, 0.233, 3.219, 0.693, ink)
      rear.box(outer, s * 5.788, 1.802, 0.261, 6.827, 2.511, 0.104, 0x224f59)
      for (let j = 0; j < 4; j++)
        rear.box(stone, s * (2.371 + j * 2.276), 1.817, 0.334, 0.11, 2.59, 0.12, 0x717177)
    }
    rear.box(frame, 0, 3.786, -0.036, 5.418, 1.317, 0.559, sand)
    rear.box(stone, 0, 3.701, 0.261, 5.949, 0.866, 0.18, 0x2b4c41)
    g.tag('图书馆  ·  南门', 0, 3.701, 84.594, 5.583, 0.719)
    rear.box(frame, 0, 4.39, 1.618, 14.242, 0.264, 3.74, 0xb27c5c)
    for (let j = -2; j <= 2; j++) rear.box(light, j * 2.661, 4.229, 2.355, 1.908, 0.061, 0.234, 0xffe8c8)
  } else {
    rear.box(frame, 0, y + 0.461, 0.018, 22.076, 1.018, 0.493, sand)
    rear.box(frame, 0, y + h - 0.39, -0.031, 22.212, 0.797, 0.457, tile)
    rear.pane(glass, -10.962, 10.962, y + 0.943, y + h - 0.746, 0.006, 0x275c63)
    for (let j = -5; j <= 5; j++) rear.box(stone, j * 2.125, y + h * 0.5, 0.03, 0.143, h - 0.986, 0.43, steel)
    rear.box(stone, 0, y + h - 1.513, 0.043, 21.936, 0.134, 0.368, ink)
    rear.box(frame, 0, y + 0.952, 0.272, 21.637, 0.137, 1.13, tile)
  }
}
function slab(g, q) {
  const { i, y, h } = q
  const { stone, frame, light, floors } = g
  const points = [
    [-45.231, 3.974],
    [-10.69, 3.974],
  ]
  if (i === 1) points.push([-10.69, 9.364], [10.69, 9.364])
  if (i >= 2) points.push(alcove[3], alcove[2])
  points.push([10.69, 3.974], [45.231, 3.974], [45.231, 84.453], [-45.231, 84.453])
  const holes = []
  if (i >= 2) holes.push(court)
  if (i)
    for (const s of sides)
      holes.push([
        [13.28 * s, stairLo],
        [19.175 * s, stairLo],
        [19.175 * s, stairHi],
        [13.28 * s, stairHi],
      ])
  const floor = { p: points, holes }
  const start = floors.p.length
  floors.prism(floor, y - 0.259, y + 0.049, 0xd5c5af, i === 3 || i === 4 ? 0xe4dacc : i ? 0xe6decd : 0xc9c0b1)
  g.flooring.stamp(floors, i, start, floor)
  if (i) frame.prism(floor, y - 0.391, y - 0.24, 0xf5f3eb)
  if (i === 6) frame.prism(floor, y + h - 0.415, y + h - 0.262, paper)
  if (!i) frame.box(0, 4.373, 19.151, 21.739, 0.237, 20.561, paper)
  // Beams span real columns but stay clear of the light wells.
  for (const s of sides) {
    for (const z of [18.22, 30.27, 46.216, 63.28, 81.54]) {
      frame.box(s * 28.142, y + h - 0.5, z, 33.49, 0.274, 0.481, 0xebe3d7)
      light.box(s * 28.142, y + h - 0.652, z, 32.675, 0.041, 0.105, 0xffeac3)
    }
    for (const x of [12.163, 25.034, 33.342, 39.237])
      for (const z of [
        6.83, 11.566, 15.75, 19.898, 25.188, 31.83, 35.71, 39.874, 44.158, 48.318, 52.393, 56.549, 60.882,
        65.131, 68.498, 72.875, 77.191, 79.965,
      ]) {
        stone.box(x * s, y + h - 0.429, z, 2.279, 0.12, 0.543, 0x6c726d)
        light.box(x * s, y + h - 0.501, z, 2.171, 0.052, 0.456, 0xfff6de)
      }
  }
  for (const [x, z] of q.columns) {
    frame.box(x, y + h * 0.5, z, 0.594, h + 0.102, 0.578, 0xeae5d3)
    stone.box(x, y + 0.194, z, 0.637, 0.327, 0.621, 0x796953)
    stone.box(x, y + 1.383, z, 0.618, 0.068, 0.612, 0xaf8b58)
  }
  for (const { title, x, a, z } of q.labels) {
    const f = face(x, z, a),
      cap = y + h - 0.406
    for (const e of sides) f.box(stone, e * 1.376, cap - 0.408, 0, 0.027, 0.855, 0.041, ink)
    f.box(stone, 0, cap - 0.916, 0, 3.765, 0.624, 0.165, 0x1f4940)
    f.box(light, 0, cap - 1.216, 0.084, 3.729, 0.018, 0.027, 0xffd27b)
    for (const d of sides) {
      const [x, b, z] = f.pos(0, cap - 0.915, d * 0.084)
      g.tag(title, x, b, z, 3.569, 0.537, a + (d < 0 ? PI : 0))
    }
  }
}
function cores(g) {
  const { frame, stone, light } = g
  for (const s of sides) {
    for (const [r, w] of [
      [13.281, 0.351],
      [16.231, 0.432],
      [19.187, 0.357],
    ]) {
      frame.box(s * r, 15.656, 25.847, w, 31.236, 8.371, paper)
      stone.box(s * r, 15.659, 21.649, w + 0.09, 31.211, 0.213, 0xa57856)
      stone.box(s * r, 15.689, 30.065, w + 0.114, 31.226, 0.116, 0x925438)
    }
    frame.box(s * 17.77, 2.309, 25.829, 2.894, 4.746, 8.382, 0xddd7c4)
    frame.box(s * 14.75, 28.805, 25.811, 2.943, 4.915, 8.374, 0xddd7c4)
    for (const { i, y, h } of pages) {
      const a = i % 2 === 1 ? 0 : PI
      const f = face(s * 16.236, i % 2 === 1 ? stairHi : stairLo, a)
      f.box(frame, 0, y + h * 0.5, 0.015, 6.147, h + 0.113, 0.155, sand)
      f.box(stone, 0, y + 1.971, 0.105, 5.189, 1.563, 0.113, 0x275849)
      f.box(light, 0, y + 1.221, 0.164, 5.118, 0.045, 0.026, 0xfad598)
      const [x, b, z] = f.pos(0, y + 1.955, 0.163)
      g.tag(labels[i] + '  ' + (s === 1 ? '东' : '西') + '区', x, b, z, 4.719, 1.075, a)
      const d = face(s * 16.21, i % 2 === 1 ? stairLo : stairHi, a + PI)
      d.box(stone, 0, y + h - 0.768, 0.009, 6.036, 0.834, 0.257, ink)
      const [U, V, W] = d.pos(0, y + h - 0.755, 0.139)
      const ascent = i < 6 ? '↑ ' + labels[i + 1] : '顶层',
        descent = i > 0 ? '↓ ' + labels[i - 1] : '书库'
      g.tag(s > 0 ? ascent + '　　' + descent : descent + '　　' + ascent, U, V, W, 5.872, 0.689, a + PI)
    }
  }
  for (const f of flights) {
    const { x, z, w, n, d, dd, cs, h, base: y } = f
    const t = face(x - X, z - Z - cs * d * 0.5, cs * PI * 0.5)
    const dh = h / n
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) * dd - d * 0.5,
        b = y + (j + 1) * dh
      t.box(frame, u, b - 0.096, 0, dd + 0.006, 0.284, w + 0.19 + (j % 2) * 0.008, 0xe0d8c2)
      t.box(stone, u - dd * 0.5 + 0.037, b + 0.058, 0, 0.046, 0.025, w - 0.074, 0xab7f59)
      if (j % 4 === 2)
        for (const s of sides)
          t.box(light, u - dd * 0.5 - 0.007, b - 0.043, s * 1.069, 0.015, 0.048, 0.227, 0xffdf9b)
    }
    for (const s of sides) {
      const p = s * 1.158
      stone.beam(t.pos(-d * 0.5, y + 1.068, p), t.pos(d * 0.5, y + h + 1.068, p), 0.052, oak, 9)
      for (let j = 1; j < n; j += 3)
        t.box(stone, (j + 0.5) * dd - d * 0.5, y + dh * (1 + j) + 0.489, p, 0.043, 1.047, 0.044, steel)
    }
  }
}
export function libraryShell(g) {
  for (const q of pages) {
    slab(g, q)
    northWall(g, q)
    panorama(g, q)
  }
  cores(g)
}
