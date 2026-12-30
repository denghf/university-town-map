// Haixingang bridge. World X east / Z south. s increases south from the
// shipping channel, lateral offset u increases east. No Three/WebGL imports:
// the flight bake and the drawn deck share exactly the same profile.
const { abs, hypot, cos, PI, min, max } = Math
const norm = hypot(1, 0.1018),
  north = -698,
  south = 920
export const entry = (north - 113) * norm,
  exit = (south - 113) * norm
export const lights = Array.from({ length: 37 }, (_, i) => (i - 18) * 42)
export const bridgeSight = [-1775.9, 113]
const clamp = (x, a, b) => min(b, max(a, x))
const smooth = (t) => t * t * (3 - 2 * t)
const end = (s) => (s < 0 ? entry : exit)
function axis(s) {
  const straight = -1775.9 - (0.1018 * s) / norm
  // Interpolate to each end of the existing OSM viaduct, following the
  // original approach tangent. The centre span remains exactly 250 m.
  if (s >= -488 && s <= 655) return straight
  const origin = s < 0 ? -488 : 655,
    span = end(s) - origin
  const t = (s - origin) / span
  const dx = (s < 0 ? 0.24745 : -0.01802) + 0.1018
  return (
    straight +
    smooth(t) * ((s < 0 ? -1737.9133 : -1855.0045) + 1775.9 + (0.1018 * end(s)) / norm) +
    ((t - 1) * t * t * dx * span) / norm
  )
}
export function bridgeLevel(s) {
  // Modelled vertical curve. Public navigational clearance is not a road
  // elevation. Existing deck height at both ends is 23.04 world metres.
  return 23.058 + 12.415 * (1 + cos((PI * s) / end(s)))
}
export function bridgeDepth(s) {
  const d = abs(s)
  if (d > 263) return 2.14 + 1.02 * smooth(clamp((abs(end(s)) - d) / 122, 0, 1))
  return 4.3 + 8.1 * clamp(1 - abs(d - 125) / 125, 0, 1) ** 2.5
}
export function bridgeFrame(s) {
  const tail = smooth(clamp((abs(s) - abs(end(s)) + 125) / 125, 0, 1))
  const slope = (axis(s + 0.05) - axis(s - 0.05)) * 10 * norm
  const f = 1 / hypot(1, slope)
  // Narrow only where the two simplified OSM lines join. Straighten the
  // terminal cut to overlap the crossfall of the original viaduct.
  const half = 17.9 + ((s < 0 ? 13.25 : 17.55) - 17.9) * tail
  const x = axis(s),
    z = 113 + s / norm,
    y = bridgeLevel(s)
  const ux = f + (1 - f) * tail,
    uz = -slope * f * (1 - tail)
  const point = (u, h = 0) => [x + u * ux, y + h, z + u * uz]
  return { s, x, z, y, point, half, angle: Math.atan(slope) }
}
// Clip only the elevated expressway at the two merge lines. Keep the old
// roads outside them, including all unrelated ramps and ground streets.
export function bridgeApproach(a, b, width, height) {
  if (width !== 15 || height !== 23 || min(a[0], b[0]) < -1920 || max(a[0], b[0]) > -1650) return [a, b]
  const lo = min(a[1], b[1]),
    hi = max(a[1], b[1])
  if (hi <= north || lo >= south) return [a, b]
  if (lo >= north && hi <= south) return null
  const edge = lo < north ? north + 2.03 : south - 0.52
  const p = [a[0] + ((b[0] - a[0]) * (edge - a[1])) / (b[1] - a[1]), edge]
  return a[1] < north || a[1] > south ? [a, p] : [p, b]
}
// Conservative envelopes for islandHeight.line(x,z,x2,z2,r,top).
// Keep the central lighting higher than the travelled surface, rather than
// raising the entire navigation channel to the lamp height.
export function riverBridgeHeights(line) {
  const n = Math.ceil((exit - entry) / 9)
  let a = bridgeFrame(entry)
  for (let i = 1; i <= n; i++) {
    const b = bridgeFrame(entry + ((exit - entry) * i) / n)
    line(a.x, a.z, b.x, b.z, max(a.half, b.half) + 0.8, max(a.y, b.y) + 4.08)
    a = b
  }
  for (const s of lights) {
    const { x, z, y } = bridgeFrame(s)
    line(x, z, x, z, 4.6, y + 9.36)
  }
}
