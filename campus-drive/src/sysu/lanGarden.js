import { shrub, grasses } from './greenery.js'
import { random } from '../geometry.js'
const { PI, sin, cos, round } = Math
const tau = PI * 2
const concrete = 0xafa99d,
  light = 0xe9dcc0,
  glaze = 0xa2977f,
  soil = 0x566040
function ellipse(x, z, w, d, n = 36) {
  return { p: Array.from({ length: n }, (_, j) => [x + sin((j * tau) / n) * w, z + cos((j * tau) / n) * d]) }
}
function trunk(g, x, z, y, H, rng) {
  const stem = [x + 0.071, y + H * 0.66, z - 0.081]
  const root = [x, y - 0.04, z]
  g.joinery.beam(root, stem, 0.184, 0x6e5845, 8, 0.113)
  for (let j = 0; j < 5; j++) {
    const a = 2.4 * j
    const u = x + 1.231 * sin(a),
      v = z + 1.294 * cos(a)
    const end = [u, y + H * (0.894 - 0.06 * j), v]
    g.joinery.beam([x + 0.037, y + H * (0.504 - 0.014 * j), z - 0.047], end, 0.112, 0x64513e, 7, 0.04)
    shrub(g.green, rng, u, end[1] - 0.441, v, 1.617 + 0.777 * rng(), 0.025)
  }
  shrub(g.green, rng, x, stem[1] - 0.391, z, 2.236, 0.035)
}
function bed(g, [x, z, w, d], y, rng, terrace, k) {
  const ring = ellipse(x, z, w, d)
  const { plaster, steel } = g
  plaster.prism(ring, y + 0.018, y + 0.383, terrace ? glaze : concrete)
  plaster.border(ring, y + 0.407, 0.143, 0.142, light)
  plaster.poly(ellipse(x, z, w - 0.078, d - 0.082), y + 0.394, soil, 4.341)
  const n = round((d + w) * 2.98)
  for (let j = 0; j < n; j++) {
    const a = (j * tau) / n
    const u = x + sin(a) * (w - 0.373),
      v = z + cos(a) * (d - 0.366)
    const b = 0.489 + 0.491 * rng()
    if (j % 3 === 0) grasses(g.green, rng, u, y + 0.379, v, b)
    else shrub(g.green, rng, u, y + 0.381, v, b, k % 2 === 1 ? 0.2 : 0.496)
  }
  if (terrace) {
    for (const u of [-0.856, 0.921]) shrub(g.green, rng, x + u, y + 0.356, z, 1.367 + rng() * 0.638, 0.037)
    const x0 = x + (x > 0 ? -1 : 1) * (w - 0.237)
    steel.cyl(x0, y + 0.378, z, 0.058, 0.086, 0.771, 0x3a4349, 9)
    g.lamps.cyl(x0, y + 1.032, z, 0.176, 0.164, 0.26, 0xffd48e, 10)
    steel.cyl(x0, y + 1.282, z, 0.099, 0.217, 0.106, 0x333732, 10)
  } else {
    for (const a of [-0.637, 0, 0.657]) {
      const u = x + w * a
      if (!a) trunk(g, u, z, y + 0.359, 5.173 + 2.69 * rng(), rng)
      else shrub(g.green, rng, u, y + 0.377, z, 1.662 + 0.325 * rng(), 0.168)
    }
  }
}
export function garden(g, venue, podium = false) {
  const { court, beds, h } = venue.layout
  const rng = random(36167)
  if (!podium) {
    const w = { p: court.map(([x, z]) => [x * 1.0017, z * 1.0017]) }
    g.tile.prism(w, -0.037, 0.079, 0xb6ac95, 0xe2d5bf)
  }
  for (const [k, p] of beds.entries()) bed(g, p, podium ? h : 0, rng, podium, k)
}
