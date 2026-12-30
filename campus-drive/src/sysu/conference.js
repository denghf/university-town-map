// Shared furniture for open academic meeting rooms.
import { face } from './pavilion.js'
export function chair(g, x, y, z, r, tone) {
  const { box } = face(x, z, r, 0.561)
  box(g.joinery, 0, y + 0.506, 0, 0.572, 0.112, 0.547, tone)
  box(g.joinery, 0, y + 0.806, -0.232, 0.558, 0.668, 0.126, tone)
  box(g.trim, 0, y + 0.288, 0, 0.12, 0.434, 0.132, 0x35393c)
  box(g.trim, 0, y + 0.083, 0, 0.491, 0.072, 0.475, 0x484448)
  box(g.fittings, 0, y + 0.961, -0.293, 0.361, 0.174, 0.052, 0xdbc8a4)
}
export function deskKit(g, f, side, x, y, z, k) {
  f.box(g.fittings, x, y + 0.014, z, 0.358, 0.03, 0.229, 0xf6eddb)
  f.box(g.fittings, x, y + 0.032, z + 0.072 * side, 0.291, 0.018, 0.017, 0x8f6153)
  for (const j of [-1, 0, 1])
    f.box(g.fittings, x, y + 0.03, z + side * (0.041 * j - 0.011), 0.226, 0.009, 0.008, 0x665a46)
  if (k % 3 === 0) {
    const p = f.pos(x - 0.291, y, z - 0.16 * side)
    g.fittings.cyl(...p, 0.057, 0.059, 0.171, 0xddd8cd, 8)
    g.trim.cyl(...f.pos(x - 0.291, y + 0.167, z - 0.16 * side), 0.049, 0.06, 0.023, 0xe7e5d8, 8)
  }
  const a = x + 0.188
  f.box(g.trim, a, y + 0.021, z - 0.24 * side, 0.157, 0.057, 0.127, 0x353d44)
  g.trim.beam(f.pos(a, y + 0.031, z - 0.23 * side), f.pos(a, y + 0.224, z - 0.171 * side), 0.013, 0x242c31, 5)
  g.trim.beam(f.pos(a, y + 0.213, z - 0.17 * side), f.pos(a, y + 0.26, z + 0.059 * side), 0.014, 0x24262b, 5)
  g.fittings.beam(
    f.pos(a, y + 0.253, z + 0.042 * side),
    f.pos(a, y + 0.277, z + 0.137 * side),
    0.03,
    0x181b21,
    6
  )
}
