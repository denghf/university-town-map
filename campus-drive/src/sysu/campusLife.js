// Shared by both quality levels. The guide path is in arc-length space,
// so an edit to waypoint density cannot change cadence or wheel speed.
import { survey } from './geo.js'
const { abs, min, max, hypot, atan2, PI } = Math
function vector(plan, d) {
  const { edges, total, loop } = plan
  const t = loop ? (d + total) % total : max(0, min(d, total))
  let lo = 0,
    hi = edges.length - 1
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (edges[mid].end < t) lo = mid + 1
    else hi = mid
  }
  const e = edges[lo]
  return [e.x + e.s * (t - e.start), e.z + e.c * (t - e.start)]
}
export function eastPathPosition(plan, d, side = 0) {
  const p = vector(plan, d),
    u = vector(plan, d - 0.756),
    v = vector(plan, d + 0.756)
  const dx = v[0] - u[0],
    dz = v[1] - u[1],
    len = hypot(dx, dz) || 1
  const sn = dx / len,
    cs = dz / len
  return [p[0] + cs * side, p[1] - sn * side, sn, cs]
}
function itinerary(points, loop, id) {
  let total = 0
  const edges = []
  const xs = points.map((p) => p[0]),
    zs = points.map((p) => p[1])
  const l = min(...xs),
    r = max(...xs),
    t = min(...zs),
    b = max(...zs)
  for (let j = 1; j < points.length; j++) {
    const [x, z] = points[j - 1],
      [X, Z] = points[j],
      d = hypot(X - x, Z - z)
    if (d < 0.007) continue
    edges.push({ x, z, start: total, end: total + d, s: (X - x) / d, c: (Z - z) / d })
    total += d
  }
  return { edges, total, loop, id, x: (l + r) * 0.5, z: (t + b) * 0.5, reach: max(b - t, r - l) * 0.5 + 145 }
}
export function guidePerson(a) {
  const plan = a.guide,
    d = plan.loop ? a.route % a.len : a.len - abs(a.route - a.len)
  const [x, z, sn, cs] = eastPathPosition(plan, d, a.bias * 0.516)
  a.trackX = x
  a.trackZ = z
  a.sn = sn
  a.cs = cs
  a.theta = atan2(sn, cs)
  if (plan.loop) {
    // Look into the bend before turning. Keep the original wheel/crank
    // integration so the rider can coast or brake on the small-radius arcs.
    const [, , s, c] = eastPathPosition(plan, d + 2.69)
    const bend = abs(atan2(sn * c - cs * s, sn * s + cs * c))
    a.bendLimit = max(1.97, a.cruise - 2.97 * bend)
  }
}
export function eastActors(actors, solid, rand, uniform) {
  const result = { walks: 0, pairs: 0, cycles: 0, runners: 0 }
  const blocked = (guide, sides) => {
    if (!solid?.at) return false
    for (const side of sides)
      for (let k = 0; k < guide.total + 0.22; k += 0.289) {
        const [x, z] = eastPathPosition(guide, k, side * 0.516)
        if (solid.at(x, z, guide.loop ? 0.418 : 0.364)) return true
      }
    return false
  }
  for (const [i, [mode, points]] of survey.trails.entries()) {
    const riding = mode === 1,
      guide = itinerary(points, riding, i)
    const sides = mode === 2 ? [-1, 1] : [0]
    if (blocked(guide, sides)) continue
    const district = guide.z > -3301 ? 'residence' : guide.z > -3601 ? 'sports' : 'teaching'
    const count = guide.total > (riding ? 1190 : 595) ? 3 : guide.total > (riding ? 729 : 360) ? 2 : 1
    const start = i === 0 ? 0.672 : i === 1 ? 0.094 : rand() * 2,
      speed = riding ? 3.56 + rand() * 0.92 : 1.087 + rand() * 0.483
    for (let k = 0; k < count; k++) {
      for (const bias of sides) {
        actors.push({
          x: guide.x,
          z: guide.z,
          len: guide.total,
          guide,
          bias,
          district,
          riding,
          east: true,
          y: riding ? 0.077 : 0.046,
          cruise: speed,
          speed,
          cohort: start * 0.5,
          start: (start + k / count) % 2,
          ...uniform(),
        })
      }
      if (mode === 1) result.cycles++
      else if (mode === 2) result.pairs++
      else result.walks++
    }
  }
  for (const track of survey.tracks) {
    const [l, t, r, b] = track.bounds
    const x = (l + r) * 0.5,
      z = (t + b) * 0.5,
      outer = (r - l) * 0.5,
      straight = (b - t) * 0.5 - outer
    for (let i = 0; i < 6; i++) {
      const radius = outer - 1.22 * (i + 1.5),
        speed = 2.89 + 0.693 * rand()
      const props = uniform()
      actors.push({
        x,
        z,
        radius,
        runner: true,
        east: true,
        len: 4 * straight + 2 * PI * radius,
        straight,
        y: 0.081,
        riding: false,
        start: rand(),
        cohort: i,
        speed,
        cruise: speed,
        bias: 0,
        ...props,
        bag: 0,
        pants: i % 2 ? 0x273644 : 0x343434,
        shoes: 0xf5f6e9,
      })
      result.runners++
    }
  }
  return result
}
