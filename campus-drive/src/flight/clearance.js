import { eastClearance } from '../sysu/geo.js'
import { districtClearance } from '../world/districtClearance.js'
import { hillClearance } from '../world/eastHill.js'
import { cityClearance } from '../cityWalls.js'
import grid from '../../data/obstacles.json'
const { max, min, abs, cos, sin } = Math
let ground
export function clearance(x, z, r = 6) {
  if (!ground) {
    const packed = atob(grid.rle)
    ground = new Uint8Array(grid.w * grid.h)
    let p = 0
    for (let i = 0; i < packed.length; i += 2) {
      const n = packed.charCodeAt(i)
      ground.fill(packed.charCodeAt(i + 1), p, p + n)
      p += n
    }
  }
  let y = max(hillClearance(x, z, r), districtClearance(x, z, r))
  const X = ((x + grid.u) / 2) | 0,
    Z = ((z + grid.v) / 2) | 0,
    R = Math.ceil(r * 0.5)
  const l = max(0, X - R),
    right = min(grid.w - 1, X + R),
    end = min(grid.h - 1, Z + R)
  for (let k = max(0, Z - R); k <= end; k++) {
    const i = k * grid.w
    for (let j = i + l; j <= i + right; j++) if (ground[j] > y) y = ground[j]
  }
  return max(y, cityClearance(x, z, r), eastClearance(x, z, r))
}
// Parked fuselage, landing skids and tail boom. The main rotor clears a
// standing player, so it has no solid disc at ground level.
export function helicopterHit(q, x, z, r, alt = 0) {
  if (!q || alt > 2.75 || abs(x - q.x) > 6.1 + r || abs(z - q.z) > 6.1 + r) return false
  const dx = x - q.x,
    dz = z - q.z,
    c = cos(q.angle),
    s = sin(q.angle)
  const u = abs(dx * c + dz * s),
    v = dz * c - dx * s
  if (v < -2.23 - r || v > 5.78 + r) return false
  const gap = max(0, u - 0.69),
    end = max(0, v - 1.02, -v - 1.58)
  if (gap * gap + end * end < (r + 0.34) ** 2) return true
  return v > 1 - 0.001 - r && u < (v < 4.24 ? 0.24 : 0.54) + r
}
