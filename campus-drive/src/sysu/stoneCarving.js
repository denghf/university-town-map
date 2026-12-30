// Carved limestone details. All dimensions in metres. The silhouette follows
// the East Campus gate, smaller reliefs are interpreted from the prototypes.
import { Stone, tau } from './kit.js'
import { canvasTex, mat, random } from '../geometry.js'
import * as T from 'three'
const { sin, cos, PI } = Math
export const cream = 0xe5d8be,
  light = 0xf8eed6,
  trim = 0xb9a586
const sides = [-1, 1]
export function limestone() {
  const rng = random(24861)
  const texture = canvasTex(512, 512, (g, w, h) => {
    // Tileable low-frequency mineral clouds and a second fine sandy grain.
    const grid = [4, 9, 21, 56].map((n) => ({ n, a: Array.from({ length: n * n }, () => rng() - 0.5) }))
    const img = g.createImageData(w, h)
    const fade = (x) => x * x * (3 - 2 * x)
    function value({ n, a }, x, y) {
      const u = (x * n) / w,
        v = (y * n) / h,
        i = u | 0,
        j = v | 0,
        s = fade(u - i),
        t = fade(v - j)
      const r = (k) => (1 - s) * a[(k % n) * n + i] + s * a[(k % n) * n + ((i + 1) % n)]
      return (1 - t) * r(j) + t * r(j + 1)
    }
    for (let i = 0; i < w * h; i++) {
      const x = i % w,
        y = (i / w) | 0
      const a =
        245 +
        (rng() - 0.5) * 11 +
        value(grid[0], x, y) * 8 +
        value(grid[1], x, y) * 13 +
        value(grid[2], x, y) * 9 +
        value(grid[3], x, y) * 13
      const v = rng() < 0.009 ? a * 0.752 : a
      img.data.set([v, v - 0.8, v - 2, 255], 4 * i)
    }
    g.putImageData(img, 0, 0)
  })
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  const surface = mat({ map: texture, roughness: 0.836 })
  surface.name = 'SYSU_浅色石材与砂眼'
  return surface
}
// Modulated lathe. One outline is shared by all adjoining rings, including
// the scalloped transition from a neck into the twelve lobes of the finial.
function turned(m, x, y, z, profile, ribs, segments) {
  let last
  for (const [h, r, depth, colour] of profile) {
    const ring = Array.from({ length: segments }, (_, i) => {
      const a = (tau * i) / segments,
        radius = r + depth * cos(a * ribs)
      return [x + sin(a) * radius, y + h, z + cos(a) * radius]
    })
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments
      if (last) m.quad(last[i], last[j], ring[j], ring[i], colour, 1 / segments, 0.102)
      else m.tri(ring[j], ring[i], [x, y + h, z], colour)
    }
    last = ring
  }
  const top = [x, last[0][1], z]
  for (let i = 0; i < segments; i++) m.tri(last[i], last[(i + 1) % segments], top, cream)
}
function faceProfile(m, x, y, z, w, p, c) {
  const local = new Stone()
  local.extrusion(
    -w * 0.5,
    w * 0.5,
    p.map(([u, v]) => [-u, v]),
    c
  )
  const base = m.p.length / 3
  for (let i = 0; i < local.p.length; i += 3) m.p.push(x - local.p[i + 2], y + local.p[i + 1], z + local.p[i])
  for (const i of local.ii) m.ii.push(base + i)
  m.c.push(...local.c)
  m.uv.push(...local.uv)
}
function scroll(m, x, y, z, s, a, r, d, count = 20) {
  const ring = []
  for (let i = 0; i <= count; i++) {
    const b = a + (i * PI * 1.695) / count,
      R = r * (1 - (i * 0.821) / count)
    ring.push([x + s * cos(b) * R, y + sin(b) * R, z])
  }
  m.tube(ring, d, light, 6)
}
export function crown(m, x, y, z) {
  turned(
    m,
    x,
    y,
    z,
    [
      [0.006, 0.405, 0, trim],
      [0.094, 0.441, 0, cream],
      [0.155, 0.315, 0, light],
      [0.198, 0.303, 0.011, trim],
      [0.249, 0.329, 0.028, cream],
      [0.353, 0.419, 0.046, cream],
      [0.452, 0.455, 0.049, light],
      [0.517, 0.449, 0.042, cream],
      [0.592, 0.407, 0.037, cream],
      [0.712, 0.304, 0.024, light],
      [0.838, 0.251, 0.013, cream],
      [0.902, 0.23, 0.009, light],
      [0.959, 0.189, 0.004, cream],
      [0.995, 0.109, 0, light],
    ],
    12,
    48
  )
  for (let side = 0; side < 4; side++) {
    const a = side * PI * 0.5,
      c = cos(a),
      s = sin(a)
    const sideFace = (u, d, v) => [x + c * u + s * d, y + v, z + c * d - s * u]
    m.box(...sideFace(0, 0.601, -0.446), 1.082, 0.414, 0.181, trim, a)
    for (let i = -3; i <= 3; i++) {
      const t = i * 0.144
      const start = sideFace(t, 0.681, -0.637),
        end = sideFace(t, 0.689, -0.254)
      m.beam(start, end, 0.066, cream, 6, 0.055)
    }
  }
}
export function horns(m, X, h, z, row, central) {
  for (const d of sides) {
    const middle = central && Math.sign(gateCenter - X) === d
    // Outward upswept snout and an inward-facing, rolled cloud beside each
    // end of the central tablet. Both have a narrow carved edge on each face.
    const outline = middle
      ? [
          [0.472, 0.002],
          [0.504, 0.66],
          [0.626, 0.625],
          [0.773, 0.531],
          [0.842, 0.628],
          [0.947, 0.687],
          [1.052, 0.692],
          [1.168, 0.634],
          [1.248, 0.521],
          [1.268, 0.392],
          [1.224, 0.271],
          [1.143, 0.153],
          [1.042, 0.064],
          [0.903, 0.003],
        ]
      : [
          [0.476, -0.221],
          [0.457, 0.395],
          [0.614, 0.517],
          [0.798, 0.575],
          [1.112, 0.668],
          [1.221, 0.743],
          [1.148, 0.832],
          [1.174, 0.901],
          [1.264, 0.949],
          [1.355, 0.926],
          [1.416, 0.831],
          [1.434, 0.699],
          [1.382, 0.536],
          [1.302, 0.387],
          [1.138, 0.215],
          [0.886, 0.028],
        ]
    const base = h - (middle ? 1.566 : 1.578)
    faceProfile(
      m,
      X,
      base,
      z,
      0.424,
      outline.map(([x, y]) => [x * d, y]),
      cream
    )
    for (const v of sides) {
      const f = z + v * 0.228
      if (middle) scroll(m, X + d * 1.014, base + 0.431, f, d, -PI * 0.89, 0.264, 0.036)
      else {
        m.tube(
          [
            [0.49, 0.103],
            [0.68, 0.221],
            [0.884, 0.3],
            [1.06, 0.41],
            [1.184, 0.544],
            [1.31, 0.774],
          ].map(([x, y]) => [X + d * x, base + y, f]),
          0.042,
          light,
          6
        )
        m.sphere(X + d * 1.275, base + 0.821, f, 0.143, 0.145, 0.091, light, 7, 4)
      }
    }
    const start = X + d * 0.79
    m.sphere(start, base + 0.331, z + row * 0.201, 0.379, 0.363, 0.281, cream, 8, 5)
    scroll(m, start, base + 0.32, z + row * 0.332, d, -0.282, 0.146, 0.029, 15)
  }
}
import { gateX as gateCenter } from './geo.js'

// An integral rolled door pillow retains flat sides for its rosette. Sweep
// the silhouette first so the top reads as a continuous curve at eye level.
export function pillow(m, X, Z, d) {
  const z = (u) => Z + d * u
  const pattern = [
    [0.498, 0.55],
    [0.492, 2.682],
    [0.612, 2.803],
    [0.747, 2.82],
    [0.885, 2.75],
    [0.959, 2.649],
    [0.993, 2.55],
    [0.974, 2.43],
    [0.893, 2.317],
    [0.888, 2.211],
    [0.916, 2.133],
    [1.022, 2.042],
    [1.157, 1.984],
    [1.353, 1.936],
    [1.561, 1.863],
    [1.713, 1.761],
    [1.825, 1.632],
    [1.879, 1.461],
    [1.861, 1.303],
    [1.799, 1.185],
    [1.655, 1.027],
    [1.584, 0.932],
    [1.594, 0.839],
    [1.781, 0.761],
    [1.793, 0.548],
  ]
  m.extrusion(
    X - 0.376,
    X + 0.376,
    pattern.map(([u, h]) => [z(u), h]),
    cream
  )
  m.box(X, 0.292, z(1.238), 0.881, 0.498, 1.385, trim)
  m.box(X, 0.573, z(1.221), 0.908, 0.093, 1.353, light)
  m.box(X, 0.674, z(1.2), 0.811, 0.141, 1.263, cream)
  for (const s of sides) {
    const x = (u) => X + s * u
    const at = (u, h, r) => [x(r), h, z(u)]
    const disc = (h, u, r, depth, c) =>
      m.beam(at(u, h, 0.366 - depth * 0.151), at(u, h, 0.365 + depth), r, c, 20)
    disc(1.456, 1.327, 0.424, 0.043, trim)
    disc(1.456, 1.327, 0.388, 0.053, light)
    disc(1.456, 1.327, 0.341, 0.069, cream)
    disc(1.456, 1.327, 0.114, 0.114, light)
    for (let j = 0; j < 8; j++) {
      const a = (tau * j) / 8,
        b = a + 0.181
      m.beam(
        at(1.327 + cos(a) * 0.129, 1.456 + sin(a) * 0.129, 0.427),
        at(1.327 + cos(b) * 0.281, 1.456 + sin(b) * 0.281, 0.448),
        0.066,
        light,
        7,
        0.031
      )
    }
    const stem = []
    for (let i = 0; i <= 25; i++) {
      const a = i * 0.237 - 1.56,
        t = 0.21 - i * 0.0068
      stem.push(at(0.738 + cos(a) * t, 2.563 + sin(a) * t, 0.383))
    }
    stem.unshift(
      at(1.258, 1.908, 0.383),
      at(0.997, 1.983, 0.383),
      at(0.814, 2.083, 0.383),
      at(0.738, 2.217, 0.383)
    )
    m.tube(stem, 0.037, light, 6)
    m.tube(
      [
        [0.741, 1.554],
        [0.815, 1.263],
        [1.082, 1.024],
        [1.489, 0.913],
        [1.637, 0.845],
      ].map(([u, h]) => at(u, h, 0.378)),
      0.036,
      light,
      6
    )
    m.tube(
      pattern.slice(3, 21).map(([u, h]) => [x(0.3), h, z(u)]),
      0.035,
      light,
      6
    )
  }
  // Small centred foliated ridge.
  for (const s of sides) {
    const ridge = [
      [s * 0.146, 2.316, 0.918],
      [s * 0.158, 2.16, 0.923],
      [s * 0.083, 2.094, 1.036],
      [s * 0.057, 1.982, 1.273],
      [s * 0.107, 1.878, 1.566],
      [s * 0.194, 1.789, 1.711],
      [s * 0.212, 1.681, 1.809],
      [s * 0.166, 1.612, 1.861],
      [s * 0.098, 1.605, 1.865],
    ]
    m.tube(
      ridge.map(([u, h, v]) => [X + u, h, z(v)]),
      0.05,
      light,
      6
    )
  }
  m.sphere(X, 1.43, z(1.85), 0.221, 0.27, 0.107, light, 9, 5)
  m.sphere(X, 2.549, z(0.976), 0.354, 0.212, 0.132, light, 10, 5)
  m.box(X, 0.837, z(1.706), 0.371, 0.274, 0.201, cream)
}
// Shallow stone animal masks hold dark metal rings at the central opening.
export function guardian(m, bronze, X, y, z, d) {
  const ball = (u, h, v, w, t, b, c) => m.sphere(X + u, y + h, z + d * v, w, t, b, c, 10, 6)
  ball(0, 0, 0.632, 0.431, 0.456, 0.221, trim)
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.542
    ball(sin(a) * 0.174, cos(a) * 0.178, 0.697, 0.126, 0.143, 0.118, cream)
  }
  ball(0, 0.004, 0.721, 0.351, 0.347, 0.187, light)
  for (const s of sides) {
    ball(s * 0.081, 0.023, 0.797, 0.117, 0.069, 0.061, trim)
    ball(s * 0.076, -0.067, 0.791, 0.143, 0.126, 0.107, cream)
    m.beam(
      [X + s * 0.024, y + 0.044, z + d * 0.795],
      [X + s * 0.157, y + 0.106, z + d * 0.768],
      0.039,
      cream,
      7,
      0.021
    )
  }
  ball(0, -0.018, 0.852, 0.094, 0.083, 0.079, cream)
  const ring = []
  for (let i = 0; i <= 31; i++) {
    const a = (tau * i) / 32
    ring.push([X + sin(a) * 0.115, y + cos(a) * 0.113 - 0.179, z + d * (0.806 + 0.021 * cos(a))])
  }
  bronze.tube(ring, 0.021, 0x726246, 8)
}
