import { clamp, lerp, wrap } from '../shared/math.js'
import { shuttleTyreRadius as tyre } from '../shared/vehicleSpecs.js'
import { routes, circuit } from './shuttleRoutes.js'
const { abs, sin, cos, sqrt, hypot, min, max } = Math
const width = 0.756,
  half = 2.08
function move(bus, st, dt, solid, buses, participants) {
  const { x, z, sn: h, cs: b, line } = bus
  const station = line.stops[bus.next],
    distance = wrap(station.s - bus.s, line.L)
  const dx = st.x - x,
    dz = st.z - z,
    front = h * dx - b * dz,
    across = b * dx + h * dz
  const d2 = dx * dx + dz * dz,
    player = !st.flight && !st.room && abs(st.alt || 0) < 2 && d2 < 48 ** 2
  const walking = st.walking,
    playerSpeed = st.speed || 0
  const heading = cos((st.angle || 0) - bus.angle),
    incoming = player && front < 1.5 && !walking && heading > 0.67
  const shoulder = distance < 17 || bus.hold > 0 || (player && !walking && abs(across) < 8)
  const goal = +shoulder
  const slide = clamp(goal - bus.side, -dt * 0.52, dt * 0.76)
  let v = bus.limit,
    limit = Infinity,
    hard = false
  // Maintain a clear lane alongside a following driver, particularly the
  // assisted tour, which runs at up to 25 km/h with predetermined turns.
  if (
    incoming &&
    abs(across) < 2.13 &&
    front < -0.2 &&
    front > -26 &&
    playerSpeed > bus.v - 0.3 &&
    distance > 19
  )
    v = max(v, min(7.36, playerSpeed + 0.59))
  // A routed manual driver can cross a tight bus bend while its current
  // tangent still points away from the junction. Reserve the crossing
  // early, but give up the reservation if that driver stops or backs away.
  // If the bus has already entered the driver's lane with ample time to
  // leave it, finish crossing instead of braking in the middle. Only skip
  // predictive holds, never physical proximity or pedestrian checks.
  const committed =
    player &&
    !walking &&
    playerSpeed > 1.1 &&
    abs(dx * cos(st.angle) + dz * sin(st.angle)) < 4.26 &&
    dz * cos(st.angle) - dx * sin(st.angle) > playerSpeed * 1.32 + 2
  const routed = !walking && playerSpeed > 1.1 && !committed
  if (player && routed && st.guidePath?.length && d2 < 38 ** 2) {
    let X = dx,
      Z = dz,
      remaining = clamp(playerSpeed * 5.1, 15, 36)
    for (let i = 1; i < st.guidePath.length && remaining > 0; i++) {
      const u = st.guidePath[i][0] - x,
        v = st.guidePath[i][1] - z
      const L = hypot(u - X, v - Z)
      if (L < 0.01) continue
      const a = (u - X) * h - (v - Z) * b,
        r = (u - X) * b + (v - Z) * h
      if (abs(r) > 0.31 * L) {
        const f = clamp(-(X * b + Z * h) / r, 0, min(1, remaining / L))
        const forward = X * h - Z * b + f * a
        if (forward > 0 && forward < 24 && abs(X * b + Z * h + f * r) < 2.31)
          limit = min(limit, forward - 5.43)
      }
      remaining -= L
      X = u
      Z = v
    }
  }
  if (player) {
    const margin = walking ? 1.25 : 1.98 + 0.91 * abs(sin((st.angle || 0) - bus.angle))
    const along = playerSpeed * heading,
      lat = playerSpeed * sin((st.angle || 0) - bus.angle)
    if (front >= -0.1 && abs(across) < margin) {
      limit = min(limit, front - (walking ? 2.86 : 4.92))
    } else if (!walking && !committed && abs(lat) > 0.48) {
      const cross = -across / lat
      const danger = front + along * cross
      const horizon = clamp(35 / abs(lat), 3.03, 6.15)
      if (cross >= 0 && cross < horizon && danger > 0 && danger < bus.v * cross + 5.25)
        limit = min(limit, danger - 5.43)
    }
  }
  if (player || d2 < 170 ** 2)
    for (const p of participants) {
      const X = p.px - x,
        Z = p.pz - z
      if (abs(X) > 14 || abs(Z) > 14) continue
      const a = X * h - Z * b,
        r = X * b + Z * h
      const radius = p.riding ? 1.57 : 1.19
      if (a < -0.27 || a > 13) continue
      const rate = (p.t < 1 ? 1 : -1) * (p.speed || 0)
      const lx = (p.sn || 0) * rate,
        lz = (p.cs || 0) * rate
      const t = clamp((a - 2.4) / max(bus.v, 1.24), 0, 1.28)
      if (abs(r) < radius || abs(r + t * (lx * b + lz * h)) < radius)
        limit = min(limit, a - (p.riding ? 3.84 : 3.01))
    }
  for (const other of buses) {
    if (other === bus) continue
    const X = other.x - x,
      Z = other.z - z
    if (abs(X) > 17 || abs(Z) > 17) continue
    const a = X * h - Z * b,
      r = X * b + Z * h
    if (a > 0 && abs(r) < 1.72) limit = min(limit, a - 5.1)
  }
  // Parked cars can move between visits. Sample the actual nose path, not
  // a straight ray tangent to a curve. Far-away buses check less often.
  bus.scan -= dt
  if (bus.scan <= 0) {
    bus.scan = d2 < 64 ** 2 ? 0.093 : 0.21
    bus.parked = Infinity
    if (solid.parked)
      for (let f = 1.63; f < 11.2; f += 1.35) {
        const p = line.sample(bus.s + f, bus.side, bus.ahead)
        if (solid.parked(p.x, p.z, 0.87, 0)) {
          bus.parked = f - 3.27
          break
        }
      }
  }
  limit = min(limit, bus.parked)
  if (bus.hold > 0) {
    bus.hold = max(0, bus.hold - dt)
    if (!bus.hold) bus.next = (bus.next + 1) % line.stops.length
    v = 0
  } else v = min(v, sqrt(3.62 * distance))
  if (limit < Infinity) {
    v = min(v, sqrt(max(0, 5.72 * limit)))
    if (limit <= 0.09) hard = true
  }
  bus.v = hard ? 0 : bus.v + clamp(v - bus.v, -dt * 3.72, dt * 1.44)
  const ds = min(bus.v * dt, distance)
  bus.braking = bus.v > v + 0.35 || v === 0
  if (ds > 0) {
    bus.s = wrap(bus.s + ds, line.L)
    bus.parked -= ds
    bus.side = clamp(bus.side + slide * min(1, bus.v * 0.56), 0, 1)
    if (ds >= distance - 0.001) {
      bus.s = station.s
      bus.v = 0
      bus.hold = 3.55
      bus.stops++
    }
    const prev = bus.angle
    line.sample(bus.s, bus.side, bus)
    bus.spin -= hypot(bus.x - x, bus.z - z) / tyre
    const turn = Math.atan2(sin(bus.angle - prev), cos(bus.angle - prev))
    bus.steer = lerp(bus.steer, clamp((turn * 2.72) / ds, -0.55, 0.55), 0.25)
  }
}
function touching(bus, x, z, r) {
  const dx = x - bus.x,
    dz = z - bus.z
  if (abs(dx) > 2.38 + r || abs(dz) > 2.38 + r) return false
  const a = max(0, abs(dx * bus.sn - dz * bus.cs) - half + 0.18)
  const b = max(0, abs(dx * bus.cs + dz * bus.sn) - width + 0.18)
  return a * a + b * b < (r + 0.18) ** 2
}
export function createShuttleMotion(data, solid, { crossingGap = 1.6 } = {}) {
  const buses = []
  for (const def of routes) {
    const line = circuit(data, def)
    for (const [x, z] of def.start) {
      const s = line.nearest(x, z),
        next = max(
          0,
          line.stops.findIndex((v) => v.s > s + 1)
        )
      const bus = {
        line,
        west: def === routes[1],
        s,
        next,
        ahead: {},
        v: 3.46,
        spin: 0,
        side: 0,
        scan: 0,
        parked: Infinity,
        steer: 0,
        hold: 0,
        stops: 0,
      }
      buses.push(line.sample(s, 0, bus))
    }
  }

  function hit(x, z, r = 0.26, alt = 0) {
    if (abs(alt) > 1.96) return false
    for (const bus of buses) if (touching(bus, x, z, r)) return true
    return false
  }
  // For a scripted tour, grant priority to a bus that is *already* on
  // the upcoming swept path. Otherwise it waits behind the junction. The
  // tour follows a slowing lead vehicle and queues during station dwell.
  // Cache repeated route queries until the next shuttle step.
  let cached = null,
    until = Infinity,
    age = 0
  hit.pace = (st, route, at, dt) => {
    // World and physics may run on different clocks. Don't steer using an
    // obsolete vehicle pose if only the physics clock is advancing.
    age += dt
    if (age > 0.32) return Infinity
    if (cached !== route) {
      cached = route
      until = Infinity
      let nearby = false
      for (const b of buses) {
        b.check = (b.x - st.x) ** 2 + (b.z - st.z) ** 2 < 21 ** 2
        // Keep the next half-length clear while a crossing shuttle turns
        // towards the shoulder. Its current footprint alone can drop out
        // of the sampled route briefly, releasing the driver too early.
        b.committed = b.check && b.priority && abs(sin(st.angle - b.angle)) > 0.4
        if (b.committed) b.line.sample(b.s + half, 1, b.ahead)
        b.priority = false
        nearby ||= b.check
      }
      if (nearby && abs(st.alt || 0) < 2) {
        const radius = (st.vehicle?.halfWidth || 0.95) + 0.31
        const nose = (st.vehicle?.halfLength || 2.05) - radius + 0.44
        // At a turning apex a lead shuttle can move in from the shoulder
        // between two sampled path points. Retain a physical headway along
        // the player's current heading as well as the predicted swept path.
        const sn = sin(st.angle),
          cs = cos(st.angle)
        for (const b of buses)
          if (b.check && sn * b.sn + cs * b.cs > 0.67) {
            const x = b.x - st.x,
              z = b.z - st.z,
              front = x * sn - z * cs
            if (front > 0 && abs(x * cs + z * sn) < radius + width + 0.34) {
              b.priority = true
              until = min(until, at + front - half - (st.vehicle?.halfLength || 2.05) - 1.49)
            }
          }
        for (let d = 0.35; d < 16; d += 0.63) {
          const [x, z] = route.at(at + d)
          for (const b of buses)
            if (b.check && (touching(b, x, z, radius) || (b.committed && touching(b.ahead, x, z, radius)))) {
              // Leave the crossing clear for the rear half of a turning shuttle.
              // Parallel queues keep their original following gap.
              const crossing = abs(sn * b.cs - cs * b.sn)
              b.priority = true
              until = min(until, at + d - nose - 1.73 - crossingGap * crossing)
            }
          if (at + d >= route.length) break
        }
      }
    }
    return sqrt(max(0, 5.42 * (until - at)))
  }
  function advance(st, dt, participants = st.pedestrians || []) {
    cached = null
    age = 0
    if (st.room) return
    const d = min(0.12, max(0, dt))
    if (d > 0) for (const bus of buses) move(bus, st, d, solid, buses, participants)
  }
  return { advance, hit, buses }
}
