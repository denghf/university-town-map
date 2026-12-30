// Scenic traffic, positive station southbound. Read the rendered asphalt
// triangles rather than using a smooth height curve between their vertices.
// +X=East, +Z=South, each model looks down local -Z.
import * as T from 'three'
import { entry, exit, bridgeSight } from './riverBridgeProfile.js'
import { random, clamp } from './shared/math.js'
import { bridgeVehicles, sizes } from './bridgeCars.js'

const { sin, abs, hypot, max, min, PI } = Math,
  span = exit - entry
const ease = (t) => t * t * (3 - 2 * t)
const soft = (t) => ease(clamp(t, 0, 1))
const colors = [
  0xe6e5dc, 0xa0afb4, 0x353f4e, 0xf3f5f3, 0x9d4040, 0x77858e, 0xecece7, 0x3e677a, 0x333a3f, 0xc9d4da,
  0xb1aaa1, 0x547477,
]
const vans = [0x3676b9, 0xb55c3e, 0x397c81, 0xd3d5cf, 0x929798]
const coaches = [0x1f8e92, 0x395885, 0xb77042]
const xyz = (p, i) => new T.Vector3(p.getX(i), p.getY(i), p.getZ(i))

// Asphalt quads are split at inner north -> outer south. The two triangles
// differ on approach tapers and curves. UV interpolation reproduces the
// actual painted lane centres, including the shift at the median split.
export function deckPaths(body) {
  const { position: p, uv } = body.geometry.attributes,
    rows = [[], []]
  for (let i = 0; i < p.count; i += 4) {
    if (abs(uv.getX(i) - 80.14) > 0.001 || abs(uv.getX(i + 2) - 97.9) > 0.001) continue
    const n = xyz(p, i),
      s = xyz(p, i + 1),
      a = xyz(p, i + 3),
      b = xyz(p, i + 2)
    const start = uv.getY(i),
      end = uv.getY(i + 1)
    const row = rows[a.x > n.x ? 1 : 0]
    row.push({ start, end, n, along: s.clone().sub(n), north: a.sub(n), south: b.sub(s) })
  }
  if (rows.some((r) => r.length < 1 || abs(r[0].start - entry) > 0.1 || abs(r.at(-1).end - exit) > 0.1)) {
    throw Error('Bridge deck lacks the station and lane coordinates required by traffic')
  }
  // Each slice retains the local slope and the two diagonal derivatives.
  function sample(side, s, u, out) {
    const row = rows[side > 0 ? 1 : 0]
    let lo = 0,
      hi = row.length
    while (hi - lo > 1) {
      const k = (lo + hi) >> 1
      if (s < row[k].start) hi = k
      else lo = k
    }
    const f = row[lo],
      t = clamp((s - f.start) / (f.end - f.start), 0, 1),
      w = (u - 0.14) / 17.76
    return out
      .copy(f.n)
      .addScaledVector(f.along, t)
      .addScaledVector(f.south, min(t, w))
      .addScaledVector(f.north, max(0, w - t))
  }
  const high = new T.Vector3(),
    low = new T.Vector3(),
    point = new T.Vector3()
  function pose(side, s, u, axle, out) {
    const h = axle * 0.5
    sample(side, s + h, u, high)
    sample(side, s - h, u, low)
    sample(side, s, u, point)
    point.y = (high.y + low.y) * 0.5
    const dy = high.y - low.y
    const pitch = dy / hypot(high.x - low.x, high.z - low.z)
    // Smooth heading across chord boundaries without smoothing away road
    // height. A longer baseline keeps coaches from snapping at an approach.
    sample(side, s + 9, u, high)
    sample(side, s - 9, u, low)
    const dx = high.x - low.x,
      dz = high.z - low.z,
      horizontal = 1 / hypot(dx, dz)
    const x = dx * horizontal * side,
      z = dz * horizontal * side,
      v = 1 / Math.sqrt(1 + pitch * pitch)
    const grade = pitch * side * v
    out.set(z, -x * grade, x * v, point.x, 0, v, grade, point.y, -x, -z * grade, z * v, point.z, 0, 0, 0, 1)
    return out
  }
  // A headlight pool extends beyond the wheelbase. Reproject its far
  // edge onto the next deck triangle so it does not clip at a grade break.
  function projection(c, dz) {
    const e = c.pose.elements
    sample(c.side, c.s + dz * c.side, c.u, point)
    return (point.y - e[13] - e[9] * dz) / e[5]
  }
  return { sample, pose, projection, rows }
}

export function bridgeFleet() {
  const vehicles = [],
    rand = random(15608)
  for (let side of [-1, 1])
    for (let lane = 0; lane < 4; lane++) {
      const count = (side > 0 ? [5, 7, 6, 6] : [5, 6, 7, 5])[lane]
      const speed = [23.85, 21.96, 20.15, 17.96][lane] + rand() * 0.74
      const interval = span / count,
        first = rand() * interval
      for (let k = 0; k < count; k++) {
        const type =
          lane < 2 ? 0 : (k + lane) % 4 === 0 ? 2 : (lane === 3 && k % 2) || (lane === 2 && k === 1) ? 1 : 0
        const palette = type === 0 ? colors : type === 1 ? vans : coaches
        const index = Math.floor(rand() * palette.length) + (type === 2 && lane === 3 ? 1 : 0)
        const paint = new T.Color(palette[index % palette.length])
        const offset = first + (k + 0.63 * (rand() - 0.5)) * interval
        vehicles.push({
          side,
          lane,
          type,
          paint,
          offset,
          speed,
          phase: rand() * PI * 2,
          dim: sizes[type],
          pose: new T.Matrix4(),
          s: 0,
          u: 0,
          alpha: 0,
        })
      }
    }
  return vehicles
}
// The narrow northern tie-in has three old lane markings. Release the
// long vehicles before the taper; retain the shorter cars to the end.
export const travelBounds = [
  [entry + 14, exit - 14],
  [-742, exit - 22],
  [-721, 739],
]
export const wander = (s) => 0.094 * soft((752 - abs(s)) / 100)
export function journey(c, time) {
  const t = c.phase + time * 0.0565
  const station = c.offset + time * c.speed + sin(t) * 16
  const progress = station - span * Math.floor(station / span)
  c.s = c.side > 0 ? exit - progress : entry + progress
  c.u = 2.78 + 3.68 * c.lane + wander(c.s) * sin(2.87 * t)
  // Alpha fade starts before the four painted lanes taper into three.
  const limits = travelBounds[c.type]
  c.alpha = soft(min(c.s - limits[0], limits[1] - c.s) / 86)
}

export function bridgeTraffic(root, crossing, fx) {
  const deck = deckPaths(crossing.body),
    fleet = bridgeFleet()
  const group = new T.Group()
  group.name = '南沙港快速 · 双向车流'
  root.add(group)
  const batches = bridgeVehicles(group, fleet, fx, deck)
  let last = -1,
    time = 0
  group.updateMatrixWorld(true)
  function update(x, z, low = false) {
    const now = fx.clock.value
    if (last < 0 || now < last) time = now
    else time += (now - last) * (1 - 0.09 * fx.cloudy.value)
    last = now
    const far = low ? 790 : 1190
    const dx = max(0, abs(x - bridgeSight[0]) - 102),
      dz = max(0, abs(z - bridgeSight[1]) - 834)
    group.visible = crossing.body.visible && dx * dx + dz * dz < far * far
    if (!group.visible) return
    batches.clear()
    for (let c of fleet) {
      journey(c, time)
      if (c.alpha < 0.007) continue
      deck.pose(c.side, c.s, c.u, c.dim.axle, c.pose)
      const e = c.pose.elements,
        d2 = (x - e[12]) ** 2 + (z - e[14]) ** 2
      if (d2 >= far * far) continue
      const d = Math.sqrt(d2)
      c.alpha *= soft((far - d) / 178)
      if (c.alpha < 0.007) continue
      const near = (c.type === 0 ? 206 : 284) * (low ? 0.65 : 1)
      batches.add(c, d < near)
    }
    batches.upload()
  }
  return { group, update, fleet, deck }
}
