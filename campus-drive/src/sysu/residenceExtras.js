import { contains } from './indoorPlan.js'
// Use leftover bays for the reception desk and ordinary bicycles. Check
// the whole footprint against walking routes, posts and public rooms.
const { min, max, abs, PI } = Math
function hits([x, z], [u, v], l, t, r, b) {
  let lo = 0,
    hi = 1
  for (const [a, d, s, e] of [
    [x, u - x, l, r],
    [z, v - z, t, b],
  ]) {
    if (abs(d) < 0.0001) {
      if (a < s || a > e) return false
      continue
    }
    const j = (s - a) / d,
      k = (e - a) / d
    lo = max(lo, min(j, k))
    hi = min(hi, max(j, k))
  }
  return hi >= lo
}
function crosses(p, l, t, r, b, closed = false) {
  for (let i = closed ? 0 : 1; i < p.length; i++)
    if (hits(p[(i - 1 + p.length) % p.length], p[i], l, t, r, b)) return true
  return false
}
export function services(g) {
  const {
    data,
    p,
    courts,
    entry: [ex, ez],
    objects,
  } = g
  const paths = data.paths.filter((p) => p[0][2] === 0)
  const walls = g.levels[0].walls
  function free(x, z, w, d) {
    const l = x - w / 2,
      t = z - d / 2,
      r = x + w / 2,
      b = z + d / 2
    if (
      objects.some(
        (o) => !o.level && abs(x - o.x) < (o.w + w) / 2 + 0.46 && abs(z - o.z) < (o.d + d) / 2 + 0.46
      )
    )
      return false
    if (!contains(p, x, z) || crosses(p, l - 0.393, t - 0.393, r + 0.393, b + 0.393, true)) return false
    if (courts.some((c) => x > c.l - w * 0.5 && x < c.r + w * 0.5 && z > c.t - d * 0.5 && z < c.b + d * 0.5))
      return false
    if (walls.some((a) => crosses(a, l - 0.434, t - 0.434, r + 0.434, b + 0.434))) return false
    return !paths.some((a) => crosses(a, l - 1.066, t - 1.066, r + 1.066, b + 1.066))
  }
  function put(o) {
    if (!free(o.x, o.z, o.w, o.d)) return false
    objects.push(o)
    return true
  }
  for (const [n, c] of courts.entries()) {
    const { t, b, l, r, cx, cz } = c
    const dx = ex - cx,
      dz = ez - cz
    const end = ex < l || ex > r,
      hs = dz > 0 ? 1 : -1,
      vs = dx > 0 ? 1 : -1
    const counter = hs < 0 ? PI : 0
    const room = { key: 'office', w: 3.734, d: 1.453, h: 2.52, angle: counter, color: 0x698177 }
    if (n === 0) {
      choose: for (const a of [3.667, 4.517, 5.281, 6.632])
        for (const s of [1, -1])
          for (const d of [2.949, 2.592, 3.924, 4.844, 5.994]) {
            if (
              put({
                ...room,
                x: end ? ex - vs * (d + 1.165) : ex + s * a,
                z: end ? ez + s * (a - 1.566) : ez - hs * d,
                angle: end ? (s > 0 ? PI : 0) : counter,
              })
            )
              break choose
          }
    }
    // A single bay alongside the deep exterior edge. Face its aisle
    // towards the courtyard. Avoid the central landing and lift core.
    search: for (const u of [hs, -hs])
      for (const j of [vs, -vs]) {
        const a = j < 0 ? l : r
        for (const v of [4.059, 0.187, -3.774, -6.12, -8.816])
          for (const d of [4.139, 5.887]) {
            if (
              put({
                key: 'cycles',
                x: a + j * v,
                z: (u < 0 ? t : b) + u * d,
                w: 3.316,
                d: 2.137,
                h: 1.468,
                angle: u < 0 ? 0 : PI,
                color: 0x6c857d,
              })
            )
              break search
          }
      }
  }
}
