// D114. Gently curved banks, white double arc lights and three screens
// follow the public photos. Keep a wide, continuous central aisle.
import { face } from './pavilion.js'
import { board } from './collegeShell.js'
import { chair } from './conference.js'
import { amphitheatre } from './northWingPlan.js'
const { x: X, z: Z, rows } = amphitheatre
const { sin, cos, PI, ceil } = Math
const sides = [-1, 1]
const satin = 0xe1c293,
  wood = 0xa38050,
  wall = 0xf7f5e9,
  black = 0x233139
function point(r, a, y) {
  return [X + cos(a) * r, y, Z + sin(a) * r]
}
function arc(m, r, start, end, d, lo, hi, c, n) {
  const path = []
  for (let i = 0; i <= n; i++) {
    const a = start + ((end - start) * i) / n
    const [x, , z] = point(r - d * 0.5, a, 0)
    path.push([x, z])
  }
  for (let i = n; i >= 0; i--) {
    const a = start + ((end - start) * i) / n
    const [x, , z] = point(r + d * 0.5, a, 0)
    path.push([x, z])
  }
  m.prism({ p: path }, lo, hi, c)
}
export function publicPolicy(g) {
  const { joinery, trim, lamps, fittings, lobby } = g
  for (const [i, { r, start, end, count }] of rows.entries()) {
    for (const d of sides) {
      const lo = start * d,
        hi = end * d
      const n = ceil(((end - start) * r) / 0.452)
      arc(joinery, r, lo, hi, 0.752, 0.778, 0.864, satin, n)
      arc(joinery, r - 0.284, lo + 0.0031 * d, hi - 0.0031 * d, 0.115, 0.302, 0.81, wood, n)
      arc(trim, r + 0.296, lo, hi, 0.012, 0.863, 0.88, 0xa68865, n)
      for (let j = 0; j < count; j++) {
        const a = lo + ((hi - lo) * (j + 0.5)) / count
        const [x, , z] = point(r + 0.674, a, 0)
        chair(g, x, 0, z, -PI * 0.5 - a, i % 2 ? 0xb9b844 : 0xa2a657)
        const t = point(r + 0.067, a, 0)
        const desk = face(t[0], t[2], PI * 0.5 - a)
        if ((i + j) % 3 === 1) {
          desk.box(fittings, 0, 0.883, 0.124, 0.312, 0.031, 0.237, 0xf7f5eb)
          desk.box(fittings, 0, 0.901, 0.086, 0.201, 0.013, 0.027, 0x7b7e78)
          desk.box(fittings, 0, 0.901, 0.117, 0.223, 0.014, 0.014, 0x7e867e)
        }
        if (j % 3 === 1) {
          fittings.cyl(...desk.pos(0.262, 0.868, -0.059), 0.058, 0.062, 0.217, wall, 8)
          trim.cyl(...desk.pos(0.262, 1.079, -0.059), 0.053, 0.058, 0.032, 0x8b3e3d, 8)
        }
      }
      for (let j = 0; j <= count; j += 2) {
        const a = lo + ((hi - lo) * (j + 0.186)) / (count + 0.379)
        joinery.box(...point(r, a, 0.426), 0.662, 0.776, 0.101, satin, -a)
      }
    }
  }
  for (const [r, a] of [
    [4.246, 1.234],
    [8.618, 0.744],
    [13.075, 0.475],
  ]) {
    arc(trim, r, -a, a, 0.256, 3.529, 3.794, 0x816d53, 42)
    arc(lamps, r, -a - 0.001, a + 0.001, 0.211, 3.476, 3.554, 0xfff4e7, 42)
  }
  const main = face(X + 0.384, Z, PI * 0.5)
  main.box(lobby, 0, 1.74, 0, 6.324, 3.596, 0.847, 0xe0cdac)
  main.box(trim, 0, 1.983, 0.438, 5.167, 2.482, 0.145, black)
  g.project(main, 3, 1.984, 0.513, 4.954, 2.311)
  for (const s of sides) {
    const f = face(X + 1.48, Z + 4.55 * s, PI * 0.5 + s * 0.457)
    f.box(lobby, 0, 1.883, 0, 3.11, 3.787, 0.284, wood)
    for (let i = -8; i <= 8; i++) f.box(trim, 0.18 * i, 1.728, 0.113, 0.074, 3.151, 0.086, satin)
    f.box(trim, 0, 2.239, 0.212, 2.351, 1.544, 0.181, black)
    g.project(f, s < 0 ? 4 : 5, 2.253, 0.305, 2.197, 1.294)
    f.box(joinery, 0, 0.466, 0.237, 3.223, 0.911, 0.72, satin)
  }
  const lect = face(X + 2.561, Z - 2.557, PI * 0.5)
  lect.box(joinery, 0, 0.671, 0, 1.456, 1.284, 0.723, 0xf1d6a4)
  lect.box(trim, 0, 0.126, 0.033, 1.574, 0.148, 0.824, wood)
  lect.box(trim, 0, 1.296, 0, 1.55, 0.095, 0.788, wood)
  board(g, lect, '中山大学', 0.777, 0.357, 1.273, 0.484, 'SUN YAT-SEN UNIVERSITY', green)
  for (const side of sides) {
    trim.beam(lect.pos(0.452 * side, 1.308, 0.211), lect.pos(0.452 * side, 1.564, 0.137), 0.019, black, 6)
    trim.beam(lect.pos(0.452 * side, 1.553, 0.138), lect.pos(0.324 * side, 1.65, -0.122), 0.021, black, 6)
  }
}
const green = 0x26564c
