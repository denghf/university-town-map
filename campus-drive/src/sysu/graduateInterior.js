import { face } from './pavilion.js'
import { spines } from './books.js'
const { PI } = Math
const cream = 0xf4ecde,
  bronze = 0xa97951,
  iron = 0x475852,
  green = 0x225b4c,
  oak = 0x895333
const sides = [-1, 1]

export function passageEnd(g, c, k, x) {
  const {
    link: { z, dir, half },
  } = c
  const { trim, walls, lamps, h } = g,
    y = k * h
  for (const [a, b] of [
    [c.t - 2.119, z - half],
    [z + half, c.b + 2.119],
  ]) {
    walls.box(x, y + h * 0.5 - 0.025, (a + b) * 0.5, 0.172, h + 0.022, b - a + 0.046, cream)
    trim.box(x, y + 0.137, (a + b) * 0.5, 0.217, 0.238, b - a - 0.039, bronze)
  }
  walls.box(x, y + h - 0.443, z, 0.203, 0.627, half * 2 + 0.154, cream)
  const f = face(x, z, dir * PI * 0.5)
  for (const side of sides) f.box(trim, side * 1.469, y + 1.349, 0, 0.123, 2.687, 0.262, iron)
  f.box(trim, 0, y + h - 0.56, 0.113, 2.171, 0.452, 0.145, green)
  const [u, v, w] = f.pos(0, y + h - 0.56, 0.1875)
  g.tag(c.title, u, v, w, 1.991, 0.432, f.dir)
  f.box(lamps, 0, y + h - 0.69, -0.156, 1.252, 0.104, 0.146, 0xffddb2)
}
function bookshelf(g, y, z) {
  const { shelf, trim } = g
  const f = face(1.548, z, PI * 0.5)
  const book = z < 0 ? 0.013 : 0.203
  f.box(trim, 0, y + 1.212, 0, 4.153, 2.382, 0.481, oak)
  f.pane(
    shelf,
    -1.978,
    1.978,
    y + 0.163,
    y + 2.196,
    0.254,
    0xfff5ed,
    0.732,
    0.875,
    book,
    book > 0.1 ? 0.125 : 0
  )
  for (const j of [-2, -1, 0, 1, 2]) f.box(trim, j * 1.013, y + 1.226, 0.205, 0.053, 2.323, 0.24, 0xb08259)
  for (let j = 0; j < 8; j++) f.box(trim, 0, y + 0.163 + 0.29 * j, 0.249, 4.082, 0.033, 0.177, 0xba9367)
}
function linkWalls(g, d, k) {
  const { walls, lamps, trim, h } = g,
    y = k * h
  const { links, x, width, half } = d
  for (const [{ a, b, z }, s] of [
    [links[0], 1],
    [links[1], -1],
  ]) {
    const l = z - s * half,
      r = z + s * half
    if (k)
      for (const [u, v, t] of [
        [a, b, l],
        [a, x - width, r],
        [x + width, b, r],
      ]) {
        const w = v - u
        const f = face((u + v) * 0.5, t, t === r ? (s === 1 ? PI : 0) : s === 1 ? 0 : PI)
        f.box(walls, 0, y + h * 0.5 - 0.043, 0, w + 0.12, h - 0.038, 0.17, cream)
        f.box(trim, 0, y + 0.153, 0.112, w - 0.061, 0.256, 0.11, bronze)
        f.box(trim, 0, y + 1.032, 0.134, w - 0.019, 0.084, 0.108, oak)
        const n = w > 21 ? 6 : 2
        for (let i = 0; i < n; i++) {
          const at = ((i - (n - 1) * 0.5) * w) / n
          f.box(trim, at, y + 1.843, 0.106, 2.469, 1.106, 0.088, green)
          f.box(trim, at, y + 1.849, 0.148, 2.318, 1.053, 0.042, (i + k) % 3 ? 0xd4ba88 : 0x829676)
          for (let j = 0; j < 3; j++)
            f.box(
              trim,
              at + (j - 1) * 0.676,
              y + 1.842,
              0.175,
              0.484,
              0.779,
              0.026,
              [0xad714e, cream, 0x456677][(i + j + k) % 3]
            )
        }
      }
    for (let j = 0; j < 7; j++) {
      const at = a + ((b - a) * (j + 0.5)) / 7
      trim.box(at, y + h - 0.293, z, 1.273, 0.154, 0.442, iron)
      lamps.box(at, y + h - 0.383, z, 1.158, 0.074, 0.288, 0xffe8c3)
    }
  }
}

function reading(g, d, k) {
  const { walls, trim, h, lamps } = g
  const { x, width, T, B, half } = d,
    y = k * h
  if (k) {
    for (const s of sides) {
      const u = x + s * width
      const spans =
        s > 0
          ? [
              [T + half, -9.3],
              [9.481, B - half],
            ]
          : [[T + half, B - half]]
      for (const [a, b] of spans) {
        walls.box(u, y + h * 0.5 - 0.034, (a + b) * 0.5, 0.173, h + 0.033, b - a + 0.039, cream)
        trim.box(u, y + 0.188, (a + b) * 0.5, 0.204, 0.286, b - a - 0.025, oak)
      }
    }
    for (const z of [-18.541, -11.124, -3.858, 3.026, 10.517, 17.504]) bookshelf(g, y, z)
    for (const s of sides) {
      const u = x + width,
        z = s < 0 ? -9.289 : 9.462
      walls.box(u + 1.261, y + h * 0.5, z, 2.616, h + 0.018, 0.194, cream)
      const f = face(u, s < 0 ? -15.27 : 14.933, -PI * 0.5)
      f.box(trim, 0, y + 1.745, 0.093, 4.266, 1.188, 0.148, green)
      g.tag('共 享 阅 览 廊', ...f.pos(0, y + 1.745, 0.1695), 4.036, 1.023, f.dir, { sub: 'READING GALLERY' })
    }
    // A deep screened window faces the entrance garden. The outer
    // grille follows the actual skewed edge between the two wings.
    const length = 18.523,
      at = 11.795,
      a = 0.0152
    const outer = face(at, 0.112, PI * 0.5 + a)
    const middle = face(x + width, 0.087, PI * 0.5)
    outer.box(walls, 0, y + 0.338, 0, length + 0.379, 0.734, 0.207, cream)
    outer.box(trim, 0, y + 0.686, 0.047, length + 0.345, 0.169, 0.33, bronze)
    outer.box(walls, 0, y + h - 0.238, 0, length + 0.494, 0.562, 0.531, cream)
    middle.box(walls, 0, y + 0.374, 0, length, 0.789, 0.187, 0xdeb797)
    middle.box(trim, 0, y + 0.794, 0, length + 0.022, 0.121, 0.338, oak)
    middle.box(trim, 0, y + 1.098, 0, length, 0.078, 0.089, iron)
    for (let j = 0; j <= 10; j++) {
      const t = ((j - 5) * length) / 10
      outer.box(trim, t, y + h * 0.5, 0.022, 0.164, h - 0.064, 0.285, cream)
      middle.box(trim, t, y + 0.914, 0.019, 0.058, 0.408, 0.079, iron)
    }
    for (let j = 0; j < 10; j++) {
      const t = ((j - 4.5) * length) / 10
      outer.box(trim, t, y + 1.031, 0, 1.788, 0.072, 0.161, iron)
      for (const s of sides) outer.box(trim, t + 0.478 * s, y + 1.317, 0.087, 0.052, 1.406, 0.067, iron)
    }
  }
  for (const z of [-19.411, -14.188, -8.645, -2.913, 2.913, 8.645, 14.188, 19.411]) {
    trim.box(x, y + h - 0.308, z, 4.182, 0.127, 0.388, 0x786b5c)
    lamps.box(x, y + h - 0.391, z, 4.08, 0.078, 0.281, 0xffe59c)
  }
}
export function graduateInterior(g, home) {
  const d = home.grad
  const {
    links: [n, s],
    x,
    width,
    T,
    B,
    half,
  } = d
  const l = x - width,
    r = x + width
  const p = [
    [n.a - 0.032, T - half],
    [n.a - 0.032, T + half],
    [l, T + half],
    [l, B - half],
    [s.a - 0.039, B - half],
    [s.a - 0.039, B + half],
    [s.b + 0.027, B + half],
    [s.b + 0.027, B - half],
    [r, B - half],
    [r, 9.436],
    [11.956, 9.436],
    [11.657, -9.291],
    [r, -9.291],
    [r, T + half],
    [n.b + 0.041, T + half],
    [n.b + 0.041, T - half],
  ]
  g.shelf = g.layer('格致园 · 共享藏书', spines(g.kit), 111, false)
  for (let k = 0; k < g.n; k++) {
    const y = k * g.h
    if (k >= 2) g.floor.plate(g.plates, { p, holes: [] }, y - 0.193, y + 0.058, cream, 0xd2c7ae, true)
    linkWalls(g, d, k)
    reading(g, d, k)
  }
}
