import survey from '../../data/sysu.json' with { type: 'json' }
import { random } from '../geometry.js'
import { grasses, shrub } from './greenery.js'

const { min, max, hypot, cos, sin, PI } = Math
// A negative result is outside. The edge distance keeps the taller
// azalea sprays away from the narrow walking circuit in the last court.
function inner(p, x, z) {
  let nearest = Infinity,
    inside = false
  for (let j = 0, i = p.length - 1; j < p.length; i = j++) {
    const [a, b] = p[i],
      [u, v] = p[j]
    if (b > z !== v > z && x < ((u - a) * (z - b)) / (v - b) + a) inside = !inside
    const dx = u - a,
      dz = v - b
    const t = min(1, max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
    nearest = min(nearest, hypot(x - a - t * dx, z - b - t * dz))
  }
  return inside ? nearest : -nearest
}
function planting(g, p, rnd, accent, narrow) {
  const xx = p.map((v) => v[0]),
    zz = p.map((v) => v[1])
  const l = min(...xx),
    r = max(...xx),
    t = min(...zz),
    b = max(...zz)
  const step = accent ? 0.653 : 1.118
  for (let a = l + 0.33; a < r; a += step)
    for (let v = t + 0.31; v < b; v += step) {
      const x = a + (rnd() - 0.5) * 0.548,
        z = v + (rnd() - 0.5) * 0.553
      const d = inner(p, x, z)
      if (d < 0.322) continue
      if ((accent && rnd() < 0.74) || (!accent && rnd() < 0.64)) {
        const size = min(
          narrow ? 0.147 + 0.584 * d : 0.274 + 1.153 * d,
          accent ? 0.376 + rnd() * 0.721 : 0.619 + rnd() * 0.61
        )
        shrub(g.green, rnd, x, 0.191, z, size, accent ? 0.438 : rnd() < 0.34 ? 0.371 : 0.082)
      } else grasses(g.green, rnd, x, 0.196, z, 0.294 + rnd() * 0.349)
    }
}
function seats(g, x, z, from, to) {
  // Strips of varnished wood supported on stone laid along the inside
  // of the curved flowerbed walls; no overhang into the path.
  for (let j = 0; j < 7; j++) {
    const a = ((from + ((to - from) * (j + 0.5)) / 7) * PI) / 180
    const nx = cos(a),
      nz = sin(a)
    const yaw = -a + PI / 2
    for (const m of [-1, 0, 1]) {
      const r = 2.845 + m * 0.174
      g.joinery.box(
        x + nx * r,
        0.492,
        z + nz * r,
        (r * (to - from) * PI) / 1260 - 0.028,
        0.106,
        0.157,
        0x865138,
        yaw
      )
    }
    g.plaster.box(x + nx * 2.84, 0.31, z + nz * 2.84, 0.204, 0.28, 0.473, 0xbdad91, yaw)
  }
}
export function scienceCourts(g, wing) {
  const { frame, plaster } = g
  let index = 0
  for (const [j, plot] of survey.plots.entries()) {
    if (plot.wing !== wing) continue
    const p = plot.p.map(([x, z]) => [x - frame.X, z - frame.Z])
    const centre = index === 3
    const stone = centre ? 0xd8c599 : 0xc4b394
    const rim = { p }
    plaster.prism(rim, 0.016, 0.213, 0x8f8068, centre ? 0x528238 : 0x698c47)
    plaster.border(rim, 0.227, 0.213, 0.179, stone)
    planting(g, p, random(j * 571 + 879), centre, wing === 'C')
    index++
  }
  if (wing === 'A') seats(g, 26.64, -26.52, 19, 161)
  if (wing === 'B') seats(g, -17.56, 29.61, 164, 300)
}
