// A campus circuit, paired dormitory lanes and the two carriageways at the south
// edge. Road coordinates come from data/map.json. -Z is forward.
import { clamp, lerp, wrap } from '../shared/math.js'
const { abs, sin, cos, atan2, sqrt, hypot, min, max, ceil } = Math
const delta = (a, b) => atan2(sin(a - b), cos(a - b))
export const defs = [
  {
    name: '创新大道',
    segments: [11, 61, 60, 50, [49, 0, 3], -91, [9, 31, 21], -51, -207, [7, 22, 12]],
    count: 7,
    start: 0.319,
    speed: 6.17,
  },
  {
    name: '东苑外圈',
    segments: [237, [20, 5, 15], [79, 7, 2], [18, 14, 5]],
    radius: 17,
    count: 2,
    start: 0.16,
    speed: 4.66,
  },
  {
    name: '东苑内圈',
    segments: [-237, [18, 5, 14], [79, 2, 7], [20, 15, 5]],
    radius: 14,
    count: 2,
    start: 0.37,
    speed: 4.87,
  },
  { name: '大学城外环西路 · 西行', segments: [248], open: true, count: 5, start: 0.49, speed: 8.96 },
  { name: '大学城外环西路 · 东行', segments: [253], open: true, count: 5, start: 0.41, speed: 9.21 },
]
export function corridor(data, def) {
  const raw = [],
    loop = !def.open
  let length = 0
  for (const item of def.segments) {
    const [index, i, j] = Array.isArray(item) ? item : [abs(item), item > 0 ? 0 : -1, item > 0 ? -1 : 0]
    const { p, w } = data.roads[index],
      a = i < 0 ? p.length + i : i,
      b = j < 0 ? p.length + j : j
    for (let k = a; ; k += a < b ? 1 : -1) {
      const [x, z] = p[k],
        prev = raw.at(-1)
      const d = prev ? hypot(x - prev.x, z - prev.z) : 0
      if (!prev || d > 0.01) {
        length += d
        raw.push({ x, z, w, s: length })
      }
      if (k === b) break
    }
  }
  if (loop) {
    const p = raw[0],
      q = raw.at(-1),
      gap = hypot(p.x - q.x, p.z - q.z)
    if (gap > 0.01) {
      length += gap
      raw.push({ ...p, s: length })
    }
  }
  const n = ceil(length / 0.87),
    ds = length / n,
    uniform = [],
    points = []
  const index = (i) => (loop ? (i + n) % n : clamp(i, 0, n))
  let j = 1
  for (let i = 0; i <= n; i++) {
    const s = i * ds
    while (j < raw.length - 1 && raw[j].s < s) j++
    const a = raw[j - 1],
      b = raw[j],
      t = (s - a.s) / (b.s - a.s)
    uniform.push({ x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t), w: b.w })
  }
  const smooth = [],
    radius = def.radius || 10,
    factor = 1 / (radius + 1) ** 2
  for (let i = 0; i <= n; i++) {
    let x = 0,
      z = 0,
      w = 0
    for (let k = -radius; k <= radius; k++) {
      const p = uniform[index(i + k)],
        m = radius + 1 - abs(k)
      x += p.x * m
      z += p.z * m
      w += p.w * m
    }
    smooth.push({ x: x * factor, z: z * factor, w: w * factor })
  }
  let L = 0
  for (let i = 0; i <= n; i++) {
    const a = smooth[index(i - 2)],
      p = smooth[i],
      b = smooth[index(i + 2)]
    const h = atan2(b.x - a.x, a.z - b.z)
    const offset = loop ? p.w * 0.291 : 0
    const x = p.x + offset * cos(h),
      z = p.z + offset * sin(h),
      prev = points.at(-1)
    if (prev) L += hypot(x - prev.x, z - prev.z)
    points.push({ x, z, s: L })
  }
  for (let i = 0; i <= n; i++) {
    const a = points[index(i - 1)],
      b = points[index(i + 1)]
    points[i].angle = atan2(b.x - a.x, a.z - b.z)
  }
  for (let i = 0; i <= n; i++) {
    const a = points[index(i - 2)],
      p = points[i],
      b = points[index(i + 2)]
    p.k = delta(b.angle, a.angle) / max(0.1, hypot(b.x - a.x, b.z - a.z))
    p.v = min(def.speed, sqrt(2.03 / max(0.001, abs(p.k))))
    if (loop)
      for (const [x, z] of data.cross) {
        if (abs(p.x - x) > 14 || abs(p.z - z) > 14) continue
        const d = hypot(p.x - x, p.z - z)
        p.v = min(p.v, 3.65 + max(0, d - 3) * 0.26)
      }
  }
  for (let i = n * 2 - 1; i >= 0; i--) {
    const a = points[i % n],
      b = points[(i % n) + 1]
    a.v = min(a.v, sqrt(b.v * b.v + 3.87 * (b.s - a.s)))
    if (loop && !(i % n)) points[n].v = a.v
  }
  // At 20–22 km/h a 15 m preview gives a little over two seconds of
  // warning. Sample ahead and just behind the axle to hold through an apex.
  if (loop)
    for (let i = 0; i <= n; i++) {
      const turn = delta(points[index(i + 17)].angle, points[index(i - 4)].angle)
      points[i].intent = abs(turn) > 0.54 ? Math.sign(turn) : 0
    }
  function sample(s, out) {
    s = loop ? wrap(s, L) : clamp(s, 0, L)
    let lo = 0,
      hi = n
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1
      if (points[m].s < s) lo = m
      else hi = m
    }
    const a = points[lo],
      b = points[hi],
      f = (s - a.s) / (b.s - a.s || 1)
    out.x = lerp(a.x, b.x, f)
    out.z = lerp(a.z, b.z, f)
    out.angle = a.angle + delta(b.angle, a.angle) * f
    out.sn = sin(out.angle)
    out.cs = cos(out.angle)
    out.intent = a.intent || 0
    out.limit = lerp(a.v, b.v, f)
    out.k = lerp(a.k, b.k, f)
    return out
  }
  return { L, sample, loop, name: def.name }
}
