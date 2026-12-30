// Two fictional campus circulators. The corridors and junctions use the
// surveyed polylines in data/map.json; stops and operating intervals are
// gameplay choices. Local forward is -Z, yaw clockwise, dimensions in metres.
import { lerp, smooth, wrap } from '../shared/math.js'
const { abs, sin, cos, atan2, sqrt, hypot, min, floor } = Math
export const routes = [
  {
    name: '教学东环',
    roads: [[49, 3, 0], -50, -60, -61, -11, [7, 12, 22], 15, [9, 27, 31], 91, 92],
    stations: [
      ['行政楼', 0, -82],
      ['团结湖', 1, -292],
      ['勤奋广场', 2, -448],
      ['教学一号楼', 166, -534],
      ['研学二路', 230, -378],
      ['工学馆', 121, -43],
    ],
    start: [
      [80, -43],
      [1, -319],
      [230, -446],
    ],
  },
  {
    name: '教学西环',
    roads: [[7, 12, 0], -208, 239, 152, 154, 153, -13],
    stations: [
      ['图书馆', -143, -534],
      ['文化活动中心', -368, -523],
      ['板球场', -856, -616],
      ['体育馆', -738, -809],
      ['教学六号楼', -201, -754],
      ['创新科技楼', 3, -700],
    ],
    start: [
      [-111, -534],
      [-824, -513],
      [-444, -784],
    ],
  },
]
export function circuit(data, def) {
  const knots = []
  let length = 0
  for (const key of def.roads) {
    const [index, start, finish] = Array.isArray(key) ? key : [abs(key), key < 0 ? -1 : 0, key < 0 ? 0 : -1]
    const { p, w } = data.roads[index],
      a = start < 0 ? p.length + start : start,
      b = finish < 0 ? p.length + finish : finish
    for (let i = a; ; i += b > a ? 1 : -1) {
      const [x, z] = p[i],
        last = knots.at(-1),
        d = last ? hypot(x - last.x, z - last.z) : 0
      if (!last || d > 0.002) {
        length += d
        knots.push({ x, z, w, s: length })
      } else last.w = w
      if (i === b) break
    }
  }
  const L = length,
    N = Math.ceil(L / 0.74),
    step = L / N
  const table = [],
    lane = []
  // Sample once at startup. Rounded turns and the wider passing alignment
  // share a common arc parameter, so agents never jump between lanes.
  let j = 1
  for (let i = 0; i < N; i++) {
    const s = i * step
    while (knots[j].s < s) j++
    const a = knots[j - 1],
      b = knots[j],
      f = (s - a.s) / (b.s - a.s)
    table.push({ x: lerp(a.x, b.x, f), z: lerp(a.z, b.z, f), w: a.w })
  }
  const at = (i) => table[(i + N) % N]
  function mean(i) {
    let x = 0,
      z = 0
    for (let k = -8; k <= 8; k++) {
      const p = at(i + k)
      x += p.x
      z += p.z
    }
    return [x / 17, z / 17]
  }
  const isect = []
  for (const r of data.roads) if (r.main) for (const p of [r.p[0], r.p.at(-1)]) isect.push(p)
  for (let i = 0; i < N; i++) {
    const [x, z] = mean(i),
      [X, Z] = mean(i + 2),
      [u, v] = mean(i - 2)
    const a = atan2(X - u, v - Z),
      h = sin(a),
      b = cos(a)
    const p = at(i - 10),
      q = at(i),
      r = at(i + 10)
    const bend = smooth(0.049, 0.71, 1 - cos(atan2(r.x - q.x, q.z - r.z) - atan2(q.x - p.x, p.z - q.z)))
    const radius = (p.w + q.w + r.w) / 6
    const off = lerp(radius * 0.565, 1.43, bend)
    // Leave extra room for a tree at the eastern junction.
    const inset = q.x > 218 ? 0.54 * (1 - smooth(1, 9, abs(q.z + 527))) : 0
    const edge = lerp(radius - 0.89, 1.61, bend) - inset
    let speed = lerp(5.65, 2.13, bend)
    for (const [U, V] of isect) {
      if (abs(U - x) > 13 || abs(V - z) > 13) continue
      const d = hypot(U - x, V - z)
      if (d < 12) speed = min(speed, 3.55 + 2.1 * smooth(3, 12, d))
    }
    lane.push({ x: x + b * off, z: z + h * off, dx: b * (edge - off), dz: h * (edge - off), speed })
  }
  // Ease changes of width across junction boundaries. Treat both edges
  // alike so that intermediate trajectories remain inside the same corridor.
  for (let pass = 0; pass < 2; pass++) {
    const prev = lane.slice()
    for (let i = 0; i < N; i++) {
      const p = prev[i],
        a = prev[(i + N - 2) % N],
        b = prev[(i + 2) % N]
      lane[i] = {
        x: 0.5 * p.x + 0.25 * (a.x + b.x),
        z: 0.5 * p.z + 0.25 * (a.z + b.z),
        dx: 0.5 * p.dx + 0.25 * (a.dx + b.dx),
        dz: 0.5 * p.dz + 0.25 * (a.dz + b.dz),
        speed: p.speed,
      }
    }
  }
  // The approach to corners is constrained by a 1.8 m/s² braking envelope.
  for (let k = N * 2 - 1; k >= 0; k--) {
    const p = lane[k % N],
      v = lane[(k + 1) % N].speed
    p.speed = min(p.speed, sqrt(v * v + 3.6 * step))
  }
  function nearest(x, z) {
    let at = 0,
      best = Infinity
    for (let i = 0; i < N; i++) {
      const p = lane[i],
        d = (p.x - x) ** 2 + (p.z - z) ** 2
      if (d < best) {
        best = d
        at = i
      }
    }
    return at * step
  }
  function sample(s, side, out) {
    const u = wrap(s, L) / step,
      i = floor(u),
      f = u - i
    const p = lane[i % N],
      q = lane[(i + 1) % N],
      a = lane[(i + N - 2) % N],
      b = lane[(i + 2) % N]
    out.x = lerp(p.x + side * p.dx, q.x + side * q.dx, f)
    out.z = lerp(p.z + side * p.dz, q.z + side * q.dz, f)
    const A = lane[(i + N - 1) % N],
      B = lane[(i + 3) % N]
    const X = lerp(b.x - a.x, B.x - A.x, f) + side * lerp(b.dx - a.dx, B.dx - A.dx, f)
    const Z = lerp(a.z - b.z, A.z - B.z, f) + side * lerp(a.dz - b.dz, A.dz - B.dz, f)
    out.angle = atan2(X, Z)
    out.sn = sin(out.angle)
    out.cs = cos(out.angle)
    out.limit = lerp(p.speed, q.speed, f)
    return out
  }
  const stops = def.stations.map(([name, x, z]) => ({ name, s: nearest(x, z) })).sort((a, b) => a.s - b.s)
  return { name: def.name, L, stops, sample, nearest }
}
