import { random } from '../geometry.js'
import { face } from './pavilion.js'
import { tau } from './kit.js'
import { court, sides, library } from './libraryLayout.js'
import { shrub } from './greenery.js'
const { PI, sin, cos, atan2, hypot } = Math
const y = library.top
const oak = 0x984e2a,
  copper = 0xb17844,
  dark = 0x422e1f,
  milk = 0xf1e8d5,
  cream = 0xdbc9ad,
  green = 0x3f8179,
  ink = 0x2f433e
function counter(g) {
  const { desk, stone, light } = g
  const round = (r, b, h, tone, t = r) => desk.cyl(0, y + b, 25, t, r, h, tone, 64)
  round(3.786, 0.019, 0.235, 0x45392d)
  round(3.831, 0.249, 0.073, 0xb69761)
  round(3.804, 0.313, 0.593, oak)
  round(3.869, 0.901, 0.089, 0xf4e6c1)
  round(3.719, 0.982, 0.377, green)
  round(3.752, 1.351, 0.042, 0x7e9a8f)
  round(3.62, 1.385, 0.031, 0x4f695c)
  const arc = (a, r) => face(sin(a) * r, 25 + cos(a) * r, a)
  for (let j = 0; j < 40; j++) {
    const a = (tau * j) / 40
    if (j % 2 === 1) arc(a, 3.706).box(stone, 0, y + 1.183, 0, 0.042, 0.392, 0.074, 0x899681)
    arc(a, 3.796).box(stone, 0, y + 0.622, 0, 0.026, 0.551, 0.047, 0x83401f)
    if (j % 5 !== 0) continue
    const f = arc(a + 0.063, 3.151)
    f.box(desk, 0, y + 1.528, 0, 0.096, 0.291, 0.072, dark)
    f.box(desk, 0, y + 1.699, 0, 0.712, 0.376, 0.091, ink)
    f.box(light, 0, y + 1.727, -0.051, 0.642, 0.307, 0.018, 0x66928b)
    const [x, , z] = arc(a + 0.434, 3.16).pos(0, 0, 0)
    stone.cyl(x, y + 1.392, z, 0.126, 0.138, 0.046, copper, 10)
    stone.cyl(x, y + 1.421, z, 0.022, 0.027, 0.432, dark, 8)
    light.cyl(x, y + 1.818, z, 0.08, 0.247, 0.152, 0xffcf7a, 16)
  }
  desk.box(0, y + 0.653, 21.239, 3.041, 0.559, 0.259, 0x80391e)
  g.tag('总服务台', 0, y + 0.651, 21.107, 2.888, 0.496, PI, { sub: 'INFORMATION' })
}
function atrium(g) {
  const { frame, stone, glass, light, outer } = g
  // Three solid stone faces carry timber fins and recessed upper windows.
  for (const [x, z, angle, w] of [
    [-10.758, 19.017, PI / 2, 20.623],
    [10.758, 19.017, -PI / 2, 20.623],
    [0, 29.193, PI, 21.553],
  ]) {
    const f = face(x, z, angle)
    const add = (...a) => f.box(frame, ...a)
    const cap = (...a) => f.box(stone, ...a)
    add(0, 19.87, -0.078, w + 0.147, 22.95, 0.239, milk)
    add(0.014, 9.28, 0.018, w + 0.111, 1.974, 0.32, cream)
    add(0.038, 28.628, 0.049, w + 0.183, 4.917, 0.343, cream)
    for (const b of [9.376, 10.116, 26.62, 28.384, 30.577]) {
      cap(0, b, 0.169, w + 0.057, 0.024, 0.134, 0xc6aa88)
    }
    for (let j = -4; j <= 4; j++) {
      const a = (j * w) / 9
      cap(a, 9.093, 0.197, 0.66, 0.235, 0.034, 0xb8a58b)
      for (let k = -2; k <= 2; k++) cap(a + 0.12 * k, 9.092, 0.221, 0.018, 0.182, 0.026, 0x6a6553)
      for (const Y of [10.84, 12.83, 15.151, 17.0, 19.471, 21.316, 23.879, 25.431, 28.448]) {
        const h = Y > 28 ? 0.991 : 0.948
        cap(a, Y, 0.094, 1.739, h + 0.159, 0.203, 0x967757)
        f.box(outer, a, Y, 0.209, 1.624, h, 0.089, Y > 28 ? 0x7bb8b5 : 0x427578)
        cap(a, Y, 0.262, 0.041, h + 0.061, 0.023, 0xb09d78)
      }
      for (const e of [-0.155, 0, 0.155]) {
        const u = a + (0.432 * w) / 9 + e
        cap(u, 18.229, 0.245, 0.121, 16.046, 0.283, e ? oak : 0x803b22)
      }
      if (j % 2) f.box(light, a, 8.486, 0.184, 0.412, 0.059, 0.056, 0xffeac0)
    }
    // A second set of frames can be seen from the reading galleries.
    for (let i = 0; i < 5; i++) {
      const H = 9.02 + i * 4.34
      add(0.048, H + 2.138, -0.213, w - 0.319, 2.967, 0.138, 0xc5b394)
      for (let j = -4; j <= 4; j++) {
        f.box(outer, (j * w) / 9, H + 2.16, -0.295, 1.817, 2.15, 0.109, 0x668d8b)
        cap((j * w) / 9, H + 0.985, -0.31, 1.956, 0.221, 0.293, 0x765334)
      }
    }
  }
  for (const s of sides) {
    frame.cyl(s * 6.44, y + 0.029, 16.4, 0.33, 0.374, 26.684, milk, 18)
    stone.cyl(s * 6.44, y + 0.037, 16.4, 0.429, 0.437, 0.296, 0x786147, 20)
    frame.cyl(s * 6.44, 30.802, 16.4, 0.93, 0.345, 0.638, cream, 20)
    frame.box(s * 10.795, 6.746, 12.16, 0.433, 4.263, 6.43, 0xe1c49c)
    for (let j = -4; j <= 4; j++)
      stone.box(s * 10.546, 6.598, 12.07 + 0.632 * j, 0.095, 3.713, 0.047, 0xab8452)
    frame.cyl(s * 10.091, 4.718, 30.176, 0.454, 0.509, 3.813, milk, 18)
  }
  // The central lantern and the canopy use real roof holes. The inner
  // cylinder is made from individual panels, including the top glass.
  const pos = (a, r, h) => [sin(a) * r, h, 21.91 + cos(a) * r]
  for (const [x, z, r] of [
    [0, 21.91, 6.361],
    [0, 4.418, 3.139],
  ]) {
    const edge = (a, R, H) => [x + sin(a) * R, H, z + cos(a) * R]
    frame.ring(x, z, r + 0.396, 0.776, 31.209, 0xd9c4a4, 48)
    frame.ring(x, z, r + 0.437, 0.913, 31.203, cream, 48)
    for (let j = 0; j < 48; j++) {
      const a = (j * tau) / 48,
        b = ((j + 1) * tau) / 48
      glass.tri(edge(a, r + 0.057, 32.278), edge(b, r + 0.057, 32.278), [x, 33.311, z], 0x739ba5)
      stone.quad(
        edge(a, r - 0.431, 31.199),
        edge(a, r - 0.431, 32.307),
        edge(b, r - 0.431, 32.307),
        edge(b, r - 0.431, 31.199),
        cream
      )
      if (j % 4 === 0) stone.beam(edge(a, r + 0.184, 32.247), [x, 33.294, z], 0.082, 0x839899, 8)
    }
    frame.cyl(x, 32.93, z, 0.626, 0.79, 0.489, milk, 16)
  }
  for (let j = 0; j < 16; j++) {
    const a = (j * tau) / 16
    const h = 14.225 + 0.742 * (j % 3),
      r = j % 2 ? 5.92 : 6.848
    const [x, , z] = pos(a, r, h)
    stone.beam(pos(a, 7.903, 31.323), pos(a, 5.926, 31.224), 0.096, cream, 6)
    stone.cyl(x, h + 0.63, z, 0.022, 0.021, 30.695 - h, 0x84694a, 6)
    light.cyl(x, h - 0.711, z, 0.291, 0.287, 1.42, 0x73c6be, 14)
    for (let k = -3; k <= 3; k++) stone.cyl(x, h + 0.213 * k, z, 0.318, 0.327, 0.061, green, 14)
  }
}
function innerGarden(g) {
  const { leaf, frame, stone, clear, glass, light, desk, water } = g
  const rnd = random(561)
  const ring = { p: court }
  for (let j = 0; j < court.length; j++) {
    const [x, z] = court[j],
      [u, v] = court[(j + 1) % court.length]
    const w = hypot(u - x, v - z)
    const f = face((u + x) * 0.5, (v + z) * 0.5, -atan2(v - z, u - x), w)
    const n = Math.ceil(w / 2.134)
    for (let t = 2; t <= 6; t++) {
      const h = y + (t - 1) * 4.34
      const len = w / n
      f.pane(clear, -w * 0.5, w * 0.5, h + 0.081, h + 1.106, 0.015, 0x64b9b1)
      for (let k = 0; k < n; k++) {
        const a = -w * 0.5 + (k + 0.5) * len
        f.box(stone, a, h + 0.592, 0.087, 0.061, 1.117, 0.103, 0x705337)
      }
    }
    for (let k = 0; k <= n; k++) {
      if (j % 2 && k === n) continue
      const a = -w * 0.5 + (k * w) / n
      stone.beam(f.pos(a, 32.203, 0.156), f.pos(a, 32.277, -0.236), 0.129, 0x828373)
    }
    for (const t of [0, 1]) {
      f.box(frame, 0, 31.489 + 0.577 * t, 0.001, w + 0.076, 0.079, 0.637, cream)
    }
  }
  // Low stringers and an inset ribbon of light follow the octagonal well.
  for (let i = 1; i <= 5; i++) {
    const h = y + i * 4.34
    stone.border(ring, h + 0.104, 0.224, 0.222, 0x7b6b5b)
    stone.border(ring, h + 1.12, 0.154, 0.103, 0x774731)
    frame.border(ring, h - 0.212, 0.213, 0.332, cream)
    light.border(ring, h - 0.339, 0.246, 0.039, 0xffe2bc)
  }
  glass.poly(ring, 32.283, 0x88b1b1)
  for (let j = -5; j <= 5; j++) stone.box(0, 32.321, 49.026 + j * 2.331, 19.244, 0.148, 0.111, 0x98998c)
  for (let j = -3; j <= 3; j++) stone.box(j * 2.195, 32.302, 49.03, 0.122, 0.173, 28.291, 0x9a9187)
  for (const s of sides) {
    const x = s * 4.923
    for (const z of [41.778, 55.919]) {
      frame.box(x, y + 0.194, z, 6.089, 0.356, 6.562, 0xb2a486)
      desk.box(x, y + 0.373, z, 5.733, 0.082, 6.261, 0x655330)
      for (const k of sides) {
        stone.box(x + k * 2.954, y + 0.373, z, 0.177, 0.196, 5.977, s > 0 ? cream : 0xa08667)
      }
      for (let n = 0; n < 32; n++) {
        const X = x + rnd() * 4.969,
          Z = z + rnd() * 5.206 + (n === 1 ? 0.374 : 0)
        shrub(leaf, rnd, X - 2.486, y + 0.308 + (0.034 * (n % 6)) / 6, Z - 2.613, 0.52 + 0.626 * rnd(), 0.086)
      }
      for (const k of sides) {
        const a = x + 0.916 * k,
          b = z - 0.687 * k
        const h = 3.849 + rnd() * 3.356
        desk.beam([a, y + 0.255, b], [a + 0.043, y + h * 0.77, b + 0.091], 0.119, 0x765535, 9, 0.07)
        for (let j = 0; j < 14; j++) {
          const d = j * 2.4,
            w = 0.42 + 0.832 * rnd()
          const pos = [a + sin(d) * w, y + h * 0.428 + (h * 0.294 * j) / 14, b + cos(d) * w]
          desk.beam(
            [a + 0.021, y + h * (0.286 + (0.396 * j) / 14), b + 0.023],
            pos,
            0.051,
            0x675134,
            7,
            0.023
          )
          shrub(leaf, rnd, pos[0], pos[1] - 0.112, pos[2], 1.192, 0)
        }
      }
      for (const a of [-1, 1]) {
        const X = x + a * 2.701
        for (let j = -1; j <= 1; j++) desk.box(X + 0.163 * j, y + 0.492, z, 0.152, 0.077, 5.856, 0xa27343)
        for (const b of [-2, 0, 2]) stone.box(X, y + 0.393, z + b, 0.498, 0.131, 0.138, 0x797462)
      }
    }
    for (const [z, d] of [
      [46.289, 1.458],
      [51.196, 2.313],
    ]) {
      water.box(x, y + 0.194, z, 5.934, 0.254, d - 0.115, 0x60a096)
      for (const k of sides) frame.box(x + 2.978 * k, y + 0.204, z, 0.179, 0.323, d + 0.061, 0xc8b28e)
    }
  }
}
export function libraryCourt(g) {
  counter(g)
  atrium(g)
  innerGarden(g)
}
