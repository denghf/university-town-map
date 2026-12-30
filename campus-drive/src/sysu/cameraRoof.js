// Undersides, not roof heights. Keep the chase camera on the same level
// as the car when it passes under an elevated road, arcade or footbridge.
import { survey, inside, segment, crossing, cross, gateX, gateZ, onLine, bridgeY } from './geo.js'
import { xiaoRoofs } from './xiaoPlan.js'
import { smooth } from '../shared/math.js'
const { abs, hypot, min, max } = Math
const canopies = survey.buildings
  .filter((b) => b.kind === 'link')
  .map((q) => {
    let bottom = q.height / q.floors + 0.086
    if (q.id === '1388507285') bottom = 3.838
    if (q.id === '1388507279') bottom = 4.303
    if (q.id === '1388507277' || q.id === '1388507274') bottom = 4.223
    if (q.id === 'lan-1-link') bottom = 3.731
    if (q.id === '1388144103') bottom = 5.236
    if (q.id === '1388478314' || q.id === '1388478315') bottom = 3.13
    if (q.id === '1388410635') bottom = 3.72
    if (/^13880557(?:32|33|36|37|38|39|40|41)$/.test(q.id)) bottom = min(bottom, 3.62)
    return { ...q, bottom }
  })
const rect = (x, z, w, d) => hypot(max(0, abs(x) - w), max(0, abs(z) - d))
function edgeGap(p, x, z) {
  if (inside(p, x, z)) return 0
  let d = Infinity
  for (let i = 0; i < p.length; i++) d = min(d, segment(x, z, p[i], p[(i + 1) % p.length]).d)
  return d
}
function constraint(x, z, base, out) {
  const soffit = (d, y) => {
    if (d > 14 || y < base + 0.64) return
    const blend = smooth(1.1, 14, d)
    // Lower the lens before entry, leaving room for the top of the near
    // plane as well as a small margin for camera orbit or a bump.
    out.sky = min(out.sky, blend)
    out.height = min(out.height, max(1.24, y - base - 0.513) + blend * 8.8)
  }
  if (base < 1.4) {
    const [a, b] = crossing(x, z)
    if (base < -0.92)
      soffit(
        rect(a, b - (cross.north + cross.south) * 0.5, 7.19, (cross.south - cross.north) * 0.5 + 0.27),
        -0.844
      )
    if (x > -320 && x < -178 && z > -3840 && z < -3750)
      for (const p of xiaoRoofs) soffit(edgeGap(p, x, z), 5.26)
    soffit(rect(x + 541.595, z + 3407.045, 6.27, 3.45), 3.18)
    soffit(rect(x - gateX, z - gateZ, 12.53, 2.536), 4.52)
    if (x > -648 && x < -535 && z > -3435 && z < -3275) {
      const q = onLine(x, z, survey.skywalk)
      const y = bridgeY(q.i, q.t)
      if (y > 1.93) soffit(max(0, q.d - 3.06), y - 0.491)
    }
  }
  for (const q of canopies) {
    const [l, t, r, b] = q.bounds
    if (x < l - 14 || x > r + 14 || z < t - 14 || z > b + 14) continue
    soffit(edgeGap(q.p, x, z), q.bottom)
  }
}
// Sample the entire boom so a narrow arch between the car and the lens
// cannot hide the player even when both its endpoints are in open air.
export function eastBoom(x, z, cx, cz, alt = 0) {
  const out = { sky: 1, height: 12 }
  const n = 6
  for (let i = 0; i <= n; i++) constraint(x + ((cx - x) * i) / n, z + ((cz - z) * i) / n, alt, out)
  return out
}
