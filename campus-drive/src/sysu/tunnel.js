// The two ramp mouths really cut through all ground meshes. The upper roads
// remain level and the lower corridor follows both bends of the service lanes.
import { across, cross, trench } from './geo.js'
import { Stone } from './kit.js'
import * as T from 'three'

const chalk = 0xe5dfc2,
  teal = 0x326763,
  amber = 0xf1af36,
  rail = 0x838e8b
export function tunnel(kit) {
  const road = new Stone(),
    w = new Stone(),
    line = new Stone(),
    edge = new Stone()
  const fixtures = new Stone(),
    led = new Stone()
  const { lo, hi, north, south } = cross
  function q(b, u, h) {
    const t = trench(b),
      [x, z] = across(t.mid + u, b)
    return [x, h, z]
  }
  const slab = -0.552
  const theta = Math.atan2(-cross.dz, cross.dx)
  for (let b = lo; b < hi; b++) {
    const A = trench(b),
      B = trench(b + 1),
      roof = b >= north && b < south
    const f = (x, y) => q(b, x, A.y + y)
    const g = (x, y) => q(b + 1, x, B.y + y)
    const c = roof ? 0.468 : 0.72
    road.quad(
      f(-A.half - 0.14, 0.071),
      g(-B.half - 0.14, 0.071),
      g(B.half + 0.14, 0.071),
      f(A.half + 0.14, 0.071),
      new T.Color(c, 0.996 * c, c * 1.04),
      2.4,
      0.19,
      0,
      b * 0.19
    )
    for (const s of [-1, 1]) {
      const a = A.half * s,
        d = B.half * s
      const mark = (u, v, r, col, h = 0.093) =>
        line.quad(f(u - r, h), g(v - r, h), g(v + r, h), f(u + r, h), col)
      mark(s * 0.114, s * 0.114, 0.058, amber)
      mark(a - s * 1.01, d - s * 1.01, 0.068, chalk)
      mark(a - 0.73 * s, d - 0.73 * s, 0.033, 0x716d5e)
      const top = roof ? slab + 0.055 : 0.339
      // The inner face and the coping use opposite handedness on the two
      // ramps. The back of the wall faces the surrounding ground.
      function inner(p, q, r, t, ...style) {
        if (s > 0) w.quad(p, q, r, t, ...style)
        else w.quad(p, t, r, q, ...style)
      }
      inner(f(a, 0.006), g(d, 0.006), q(b + 1, d, top), q(b, a, top), b % 2 ? 0xb7b8ae : 0xbdbfb3, 1, 2.6)
      inner(
        f(a - 0.444 * s, 0.055),
        g(d - 0.444 * s, 0.055),
        g(d - 0.444 * s, 0.304),
        f(a - 0.444 * s, 0.304),
        b % 5 === 1 ? 0xe6b33b : 0x66685f
      )
      inner(f(a - 0.444 * s, 0.304), g(d - 0.444 * s, 0.304), g(d, 0.304), f(a, 0.304), 0xb6aca0)
      const stripe = (y0, y1, tone) => {
        const h0 = Math.min(top, A.y + y0),
          h1 = Math.min(top, A.y + y1)
        const hh0 = Math.min(top, B.y + y0),
          hh1 = Math.min(top, B.y + y1)
        if (Math.min(h1 - h0, hh1 - hh0) < 0.006) return
        const m = a - 0.024 * s,
          n = d - 0.024 * s
        inner(q(b, m, h0), q(b + 1, n, hh0), q(b + 1, n, hh1), q(b, m, h1), tone)
      }
      stripe(0.752, 1.117, teal)
      stripe(1.163, 1.217, 0xd6a43f)
      stripe(3.417, 3.572, teal)
      if (roof) {
        if (b % 5 === 0) {
          fixtures.box(...q(b, s * 4.49, slab - 0.074), 0.483, 0.181, 2.041, 0x536964, theta)
          led.box(...q(b, s * 4.49, slab - 0.179), 0.411, 0.067, 1.966, 0xfff6db, theta)
        }
        if (b % 6 === 0) {
          fixtures.box(...f(a - 0.048 * s, 1.508), 0.111, 0.338, 0.186, 0x413e38, theta)
          led.box(...f(a - 0.102 * s, 1.508), 0.049, 0.197, 0.164, 0xffab45, theta)
        }
        fixtures.beam(q(b, s * 5.63, -0.842), q(b + 1, s * 5.63, -0.842), 0.063, 0xa35a44, 6)
      } else {
        const side = a + s * 0.15,
          next = d + s * 0.15
        inner(
          q(b, a, 0.339),
          q(b + 1, d, 0.339),
          q(b + 1, d + 0.329 * s, 0.339),
          q(b, a + 0.329 * s, 0.339),
          0xc1b695
        )
        inner(
          q(b, a + 0.329 * s, -0.084),
          q(b, a + 0.329 * s, 0.339),
          q(b + 1, d + 0.329 * s, 0.339),
          q(b + 1, d + 0.329 * s, -0.084),
          0xb4a381
        )
        if (b % 2 === 0) edge.cyl(...q(b, side, 0.316), 0.042, 0.065, 0.899, rail, 7)
        for (const y of [0.681, 1.171]) edge.beam(q(b, side, y), q(b + 1, next, y), 0.046, rail, 6)
      }
    }
    if (roof) {
      w.quad(
        q(b, -A.half, slab),
        q(b, A.half, slab),
        q(b + 1, B.half, slab),
        q(b + 1, -B.half, slab),
        0xa7aaa0
      )
      if (b % 6 === 1) fixtures.box(...q(b, 0, slab - 0.038), 11.71, 0.101, 0.125, 0x77796d, theta)
    }
  }
  for (const [b, k] of [
    [north, -1],
    [south, 1],
  ]) {
    const t = trench(b)
    w.box(...q(b, 0, -0.109), 2 * t.half + 0.666, 0.935, 0.389, 0xaaa995, theta)
    for (let i = -6; i <= 6; i += 2) edge.cyl(...q(b, i, 0.316), 0.048, 0.061, 0.888, rail, 7)
    for (const y of [0.684, 1.166]) edge.beam(q(b, -t.half - 0.19, y), q(b, t.half + 0.19, y), 0.052, rail, 7)
    for (let j = -11; j <= 11; j++) {
      const offset = j * 0.495
      const a = q(b + 0.211 * k, offset - 0.285, 0.078),
        d = q(b + 0.211 * k, offset + 0.285, -0.426)
      const u = -k * 0.126 * cross.dx,
        v = -k * 0.126 * cross.dz
      w.quad(
        [a[0] - u, a[1], a[2] - v],
        [a[0] + u, a[1], a[2] + v],
        [d[0] + u, d[1], d[2] + v],
        [d[0] - u, d[1], d[2] - v],
        j % 2 ? 0x3b3f3b : amber
      )
    }
    const signAngle = theta + (k < 0 ? Math.PI : 0)
    fixtures.box(...q(b + k * 0.256, 0, -0.114), 5.12, 0.729, 0.15, teal, theta)
    kit.text('中山大学　·　下穿通道', ...q(b + k * 0.347, 0, -0.102), 4.93, 0.646, signAngle, {
      sub: k < 0 ? 'RESIDENCES' : 'ACADEMIC CAMPUS',
    })
  }
  kit.finish(road, '中环路下穿 · 车道', 'road', 970, false)
  kit.finish(w, '中环路下穿 · 挡墙', 'paint', 872)
  kit.finish(edge, '中环路下穿 · 护栏', 'metal', 286)
  kit.finish(line, '中环路下穿 · 地面标线', 'paint', 260, false)
  kit.finish(fixtures, '中环路下穿 · 管线', 'metal', 185)
  kit.finish(led, '中环路下穿 · 引导灯', 'lamp', 211, false)
}
