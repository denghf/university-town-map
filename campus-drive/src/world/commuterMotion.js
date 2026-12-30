import { specs } from '../shared/vehicleSpecs.js'
import { clamp, wrap } from '../shared/math.js'
import { defs, corridor } from './commuterRoutes.js'
const { abs, sin, cos, sqrt, hypot, min, max } = Math
const paint = [0xbfcbd1, 0x456575, 0x939894, 0xc7c3b9, 0x334352, 0x8f3b36, 0xe1e1dc]
function overlaps(c, x, z, r) {
  const u = x - c.x,
    v = z - c.z
  if (abs(u) > 2.68 + r || abs(v) > 2.68 + r) return false
  const a = max(0, abs(c.sn * u - c.cs * v) - c.halfLength + 0.2)
  const b = max(0, abs(c.cs * u + c.sn * v) - c.halfWidth + 0.2)
  return a * a + b * b < (r + 0.2) ** 2
}
// Short, infrequent path probes handle parked cars moved by the player.
// A bus on a crossing route gets its right of way before reaching the mouth.
function probe(c, solid, buses) {
  const p = c.probe,
    q = c.other
  let gap = Infinity
  for (let d = 1.9; d < 18; d += 1.25) {
    c.line.sample(c.s + d, p)
    if (solid.parked?.(p.x, p.z, 1.05, 0)) {
      gap = d - 3.8
      break
    }
  }
  for (const b of buses) {
    if (abs(b.x - c.x) > 46 || abs(b.z - c.z) > 46) continue
    const sweep = clamp(b.v * 3.45 + 5, 5, 26)
    for (let u = 0; u < sweep; u += 1.4) {
      b.line.sample(b.s + u, b.side, q)
      for (let d = 2; d < min(22, gap + 5.1); d += 1.36) {
        c.line.sample(c.s + d, p)
        if (abs(p.x - q.x) > 3.5 || abs(p.z - q.z) > 3.5) continue
        const crossing = abs(p.cs * q.sn - p.sn * q.cs)
        if ((p.x - q.x) ** 2 + (p.z - q.z) ** 2 < (2.26 + 0.87 * crossing) ** 2) {
          // If already past the conflict point, keep clearing the junction.
          if (d <= 3.36 && u > 6) continue
          gap = min(gap, d - 4.62)
          break
        }
      }
    }
  }
  return gap
}
function drive(c, st, dt, solid, others, active, participants) {
  const h = c.sn,
    b = c.cs,
    s = c.s,
    road = c.line
  const X = st.x - c.x,
    Z = st.z - c.z,
    d2 = X * X + Z * Z
  const near = active && d2 < 47 * 47 && !st.flight && abs(st.alt || 0) < 1.9
  let speed = c.limit * (st.weather === 2 ? 0.75 : st.weather === 1 ? 0.87 : 1),
    gap = Infinity
  // Keep the map exits out of sight when a player visits the outer ring.
  // Queue before the boundary if either end is visible or the next lane
  // has no safe entry gap. There is no jump through the median.
  if (!road.loop && road.L - s < 34) {
    road.sample(0, c.probe)
    // Reserve the same horizon for every camera, including the aerial view.
    const range = 370
    if (
      d2 < range ** 2 ||
      (c.probe.x - st.x) ** 2 + (c.probe.z - st.z) ** 2 < range ** 2 ||
      others.some((o) => o.line === road && o !== c && o.s < 39)
    )
      gap = min(gap, road.L - s - 3.8)
  }
  const front = h * X - b * Z,
    side = b * X + h * Z,
    walk = st.walking
  const heading = st.angle || 0,
    ux = sin(heading),
    uz = cos(heading)
  const same = h * ux + b * uz,
    across = ux * b - uz * h
  const v = st.speed || 0
  if (near) {
    const margin = walk ? 1.51 : 2.18 + 1.09 * abs(across)
    if (front > -0.2 && abs(side) < margin) {
      gap = min(gap, front - (walk ? 3.91 : 6.32))
      if (!walk && same > 0.78) gap += max(0, v) ** 2 / 6.8
    }
    // Yield along the next few metres of a moving car’s indicated turn, not just the current tangent.
    if (!walk && !c.priority && v > 1 && st.guidePath?.length && d2 < 37 ** 2) {
      // Before a left turn the tangent still points down the opposite
      // lane. Keep the nose clear until the turning driver passes.
      if (c.intent < 0 && same < -0.6 && front > 0) {
        const width = c.halfWidth + (st.vehicle?.halfWidth || 0.95) + 0.45
        for (let d = c.halfLength; d < 12; d += 1) {
          const q = road.sample(s + d, c.probe)
          const dx = q.x - st.x,
            dz = q.z - st.z
          if (dx * ux - dz * uz < -(st.vehicle?.halfLength || 2.05)) break
          if (abs(dx * uz + dz * ux) < width) {
            gap = min(gap, d - c.halfLength - 1)
            break
          }
        }
      }
      let x = X,
        z = Z,
        remain = 32
      for (let i = 1; i < st.guidePath.length && remain > 0; i++) {
        const U = st.guidePath[i][0] - c.x,
          V = st.guidePath[i][1] - c.z
        const u = U - x,
          w = V - z,
          l = hypot(u, w)
        if (l < 0.01) continue
        const a = u * h - w * b,
          t = u * b + w * h
        if (abs(t) > 0.27 * l) {
          const f = clamp(-(x * b + z * h) / t, 0, min(1, remain / l))
          const forward = h * x - b * z + f * a
          if (forward > 0 && forward < 25 && abs(x * b + z * h + f * t) < 2.61) gap = min(gap, forward - 6.75)
        }
        x = U
        z = V
        remain -= l
      }
    }
    if (!c.priority && abs(v * across) > 0.39) {
      const arrival = -side / (v * across),
        meet = front + arrival * v * same
      if (arrival > 0 && arrival < 3.12 && meet > 0 && meet < c.v * arrival + 6.2) gap = min(gap, meet - 6.56)
    }
    if (!walk && front < 0 && front > -17 && same > 0.75 && abs(side) < 2.17)
      speed = max(speed, min(c.limit * 1.26, v + 0.81))
  }
  if (d2 < 165 ** 2)
    for (const a of participants) {
      const x = a.px - c.x,
        z = a.pz - c.z
      if (abs(x) > 18 || abs(z) > 18) continue
      const forward = x * h - z * b
      if (forward < -0.12 || forward > 17) continue
      const t = clamp((forward - 2.8) / max(c.v, 1), 0, 1.52)
      const r = x * b + z * h,
        dr = (a.t < 1 ? 1 : -1) * (a.speed || 0) * ((a.sn || 0) * b + (a.cs || 0) * h)
      const margin = a.riding ? 1.82 : 1.43
      if (abs(r) < margin || abs(r + t * dr) < margin) gap = min(gap, forward - (a.riding ? 4.7 : 3.81))
    }
  // Same-route traffic uses arclength separation even around blind bends.
  for (const other of others) {
    if (c === other || other.hidden) continue
    if (c.line === other.line) {
      const dist = road.loop ? wrap(other.s - s, road.L) : other.s - s
      if (dist > 0 && dist < 26) gap = min(gap, dist - 6.52 + (other.v * other.v) / 6.8)
    } else if (abs(c.x - other.x) < 17 && abs(c.z - other.z) < 17) {
      const u = other.x - c.x,
        w = other.z - c.z,
        f = u * h - w * b,
        r = u * b + w * h
      if (f > 0.01 && abs(r) < 2.25) gap = min(gap, f - 6)
    }
  }
  c.timer -= dt
  if (c.timer <= 0) {
    c.timer = d2 < 65 ** 2 ? 0.113 : 0.217
    c.reserved = probe(c, solid, st.shuttles || [])
  }
  gap = min(gap, c.reserved)
  const wish = min(speed, sqrt(max(0, 4.78 * gap)))
  const was = c.v
  c.v += clamp(wish - c.v, -dt * (gap < 3 ? 5.81 : 3.35), dt * 1.62)
  c.braking = c.v < was - 0.12 * dt || wish < 0.07
  const distance = min((c.v + was) * dt * 0.5, max(0, gap))
  if (distance <= 0) return
  c.s = wrap(s + distance, road.L)
  c.reserved -= distance
  c.spin -= distance / c.spec.r
  road.sample(c.s, c)
}
export function createCommuterMotion(d, solid, fleet) {
  const cars = [],
    lines = defs.map((r) => corridor(d, r))
  const pool = fleet?.cars || []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i],
      def = defs[i]
    for (let j = 0; j < def.count; j++) {
      const id = cars.length,
        type = [4, 0, 1, 4, 2][id % 5],
        spec = specs[type]
      const s = wrap((def.start + j / def.count) * line.L, line.L)
      const src = pool.filter((o) => o.type === type)
      cars.push(
        line.sample(s, {
          id,
          s,
          line,
          type,
          spec,
          paint: paint[id % paint.length],
          serial: src[(id * 7 + 4) % src.length]?.serial || 0,
          alt: 0,
          halfLength: spec.l / 2,
          halfWidth: spec.w / 2,
          phase: 0,
          signal: 0,
          flash: 0,
          timer: 0,
          probe: {},
          other: {},
          v: 4,
          spin: 0,
          reserved: Infinity,
          priority: false,
          braking: false,
        })
      )
    }
  }

  let active = true,
    age = 0,
    remaining = Infinity,
    last = null
  function hit(x, z, r = 0.29, alt = 0) {
    if (!active || abs(alt) > 2.09) return false
    for (const c of cars) if (!c.hidden && overlaps(c, x, z, r)) return true
    return false
  }
  function pace(st, rt, p, dt) {
    age += dt
    if (!active || age > 0.32 || abs(st.alt || 0) > 2) return Infinity
    if (last !== rt) {
      last = rt
      remaining = Infinity
      for (const c of cars) {
        c.priority = false
        if (c.hidden || (c.x - st.x) ** 2 + (c.z - st.z) ** 2 > 23 ** 2) continue
        const radius = (st.vehicle?.halfWidth || 0.95) + 0.23
        for (let d = 0.34; d < 18 && p + d < rt.length; d += 0.57) {
          const [x, z] = rt.at(p + d)
          if (overlaps(c, x, z, radius)) {
            c.priority = true
            const cross = abs(c.sn * cos(st.angle) - c.cs * sin(st.angle))
            remaining = min(remaining, p + d - 3.45 - cross * 1.75)
            break
          }
        }
      }
    }
    return sqrt(max(0, 5.2 * (remaining - p)))
  }
  function advance(st, dt, participants = st.pedestrians || []) {
    age = 0
    last = null
    st.commuters = cars
    active = !st.room
    if (!active) return
    dt = clamp(dt, 0, 0.12)
    for (const c of cars) {
      c.priority = false
      drive(c, st, dt, solid, cars, active && !c.hidden, participants)
      if (c.intent !== c.signal) {
        c.signal = c.intent
        c.phase = 0
      } else if (c.signal) c.phase = (c.phase + dt) % 0.714
      c.flash = c.phase < 0.373 ? c.signal : 0
    }
  }
  return { cars, lines, advance, hit, pace }
}
