import { eastStairs, eastRoom, raisedWalk, cameraInsideWall, cutWall } from './sysu/geo.js'
import { hill, terrainProfile, woodlandGrade } from './sysu/relief.js'
import { hillY } from './world/eastHill.js'
import { clamp, smooth, lerp, deckY } from './shared/math.js'
const { sin, cos, abs, atan2, min, max, round, ceil, hypot, exp } = Math

function clearRiser(tread, side, v, b) {
  if (abs(b) > 0.93) {
    // If only the clearance margin projects across the next riser,
    // place the shoe just back from the edge before solving knee bend.
    const edge = v + (b > 0 ? 0.202 : -0.106)
    const step = 0.05 / b
    if (tread(side, edge) > tread(side, edge - step)) v -= step
  }
  return v
}

// The walk solver uses a quantized height. Keep the view on the continuous
// slope while the feet use the noses and treads of the rendered geometry.
function stairProfile(room, x, z, alt, body) {
  const stairs = room?.stairs
  if (!stairs || room.levels < 2) return null
  const { upX, downX, startZ, landingZ } = stairs
  const width = downX - upX,
    center = (downX + upX) / 2,
    H = room.stepHeight
  const top = landingZ + 1.2,
    end = landingZ - 1.2
  if (abs(x - center) > width || z > startZ + 0.68 || z < end) return null
  const lower = x < center
  const t = clamp((startZ - z) / (startZ - top), 0, 1)
  const h = lower ? t / 2 : 1 - t / 2
  const level = round(alt / H - h)
  if (level < 0 || level >= room.levels - 1) return null
  const n = ceil(H / 0.346),
    rise = H / (2 * n),
    run = (startZ - top) / n
  const surface = (level + h) * H
  if (abs(surface - alt) > 0.24) return null
  const grade = smooth(top - 0.25, top + 0.11, z) * smooth(startZ + 0.395, startZ - 0.04, z)
  const y = surface + rise * 0.48 * grade
  const a = sin(body),
    b = cos(body)
  function tread(side, v) {
    // Include the tread nose beyond the sampled edge of the curved sole.
    // A lateral shuffle exposes the outside of the shoe to the next riser.
    const edge = (lower ? 1 : -1) * (0.013 + abs(a) * 0.034)
    const q = (startZ - z + a * side + b * v + edge) / run
    if (q <= 0) return (lower ? level : level + 1) * H - y
    if (q >= n) return (level + 0.5) * H - y
    return (lower ? level * H + ceil(q) * rise : (level + 1) * H - Math.floor(q) * rise) - y
  }
  // Place the middle of the outsole near the centre of a tread.
  // Keep lateral walking independent of the flight's longitudinal axis.
  function place(side, v) {
    if (abs(b) < 0.67) return 0
    const q = (startZ - z + a * side + b * (v + (lower === b > 0 ? 0.096 : 0.018))) / run
    if (q < 0 || q > n) return 0
    return clamp(((Math.floor(q) + 0.5 - q) * run) / b, -0.14, 0.14) * grade
  }
  const forward = lower ? b : -b
  function limit(side, v) {
    if (abs(a) > 0.3) return clamp(v, -0.203 / abs(a), 0.203 / abs(a))
    return clearRiser(tread, side, v, forward)
  }
  return { y, tread, place, grade, limit, down: smooth(0.3, -0.3, forward) }
}
// Rotate the foot and camera probes into each flight's local axes. The
// stepped garden and library share the same five-tread landing geometry.
import { fanTread } from './sysu/gpPlan.js'
import { X as fanX, Z as fanZ } from './sysu/gpSite.js'
function depth(f, x, z) {
  if (f.radial) return Math.hypot(x - fanX, z - fanZ) - f.inner
  return -(x - f.x) * f.sn - (z - f.z) * f.cs
}
function outdoorFlight(flights, x, z, margin = 0, altitude = 0) {
  if (z < -2470) {
    const tread = fanTread(x, z, margin)
    if (tread) return tread
    for (const f of eastStairs) {
      const along = depth(f, x, z)
      // Two opposing flights meet at the high end of each lecture hall.
      // Use the side beneath the player, not the first flight's trailing margin.
      if (f.crest && along > f.d) continue
      if (Math.abs(f.base + clamp(along / f.d, 0, 1) * f.h - altitude) > 1.39) continue
      if (
        Math.abs((x - f.x) * f.cs - (z - f.z) * f.sn) <= f.w * 0.5 &&
        along >= -max(margin, f.dd) &&
        along <= f.d + max(margin, f.dd)
      )
        return f
    }
    return null
  }
  if (!flights) return null
  const plaza = z <= -1 && z >= -27 && x >= 7 && x <= 146
  if (!plaza && (abs(x + 147) > 57 || abs(z + 451) > 57)) return null
  for (const f of flights) {
    if (f.base !== 0 || abs((x - f.x) * f.cs - (z - f.z) * f.sn) > f.w / 2) continue
    const along = depth(f, x, z)
    if (along >= -max(margin, f.dd) && along <= f.d + max(f.dd, margin)) return f
  }
  return null
}
function treadHeight(f, q) {
  const mid = Math.floor(f.n / 2)
  const i = f.straight ? q : q <= mid ? q : q <= mid + 5 ? mid + 1 : q - 4
  return (clamp(ceil(i), 0, f.n) * f.h) / f.n
}
function outdoorProfile(f, x, z, alt, body) {
  if (!f) return null
  const q = depth(f, x, z) / f.dd,
    mid = Math.floor(f.n / 2) + 1
  const y = f.straight
    ? f.base + (clamp(q + 0.48, 0, f.n) * f.h) / f.n
    : ((clamp(q + 0.5, 0, mid) + clamp(q - mid - 3.5, 0, f.n - mid)) * f.h) / f.n
  if (abs(alt - y) > 0.27) return null
  const a = sin(body) * f.cs + cos(body) * f.sn,
    b = cos(body) * f.cs - sin(body) * f.sn
  const grade = f.straight
    ? smooth(-0.5, 0.5, q) * smooth(f.n, f.n - 1, q)
    : smooth(-0.5, 0.5, q) *
      smooth(f.n + 4, f.n + 3, q) *
      (1 - smooth(mid - 1, mid, q) * smooth(mid + 4, mid + 3, q))
  function tread(side, v) {
    return f.base + treadHeight(f, q + (a * side + b * v + 0.017) / f.dd) - y
  }
  function place(side, v) {
    if (abs(b) < 0.67) return 0
    // On broad descents, center the ankle. Centering the forefoot
    // instead leaves the heel probe on the higher step after the shoe
    // has crossed its edge. Keep the toe clearance on short treads.
    const toe = 0.06 * (1 - smooth(0.34, 0.4, f.dd) * smooth(-0.86, -0.97, b))
    const t = q + (a * side + b * (v + toe)) / f.dd
    if (t < 0 || t > f.n + (f.straight ? 0 : 4) || (!f.straight && t > mid - 1 && t < mid + 4)) return 0
    return clamp(((Math.floor(t) + 0.5 - t) * f.dd) / b, -0.14, 0.14)
  }
  // Transform the ankle and toe into the flight's transverse axis.
  // A narrow straight line alongside the handrail stays walkable.
  const u = (x - f.x) * f.cs - (z - f.z) * f.sn
  function limit(side, v) {
    v = clearRiser(tread, side, v, b)
    if (abs(a) < 0.14 || !f.rails) return v
    const start = u - b * side
    for (const axis of f.rails) {
      const sign = Math.sign(axis - u)
      const along = sign * a
      const gap = (axis - start) * sign
      const reach = (along > 0 ? 0.212 : 0.115) * abs(a) + 0.071 * abs(b) + 0.071
      if (along * v + reach > gap) v = (gap - reach) / along
    }
    return v
  }
  return { y, tread, place, grade, limit, down: smooth(0.3, -0.3, b) }
}

function indoor(room, x, z, y) {
  if (room.cameraBlocked(x, z, y)) return true
  if (room.levels < 2) return false
  const { upX, downX, startZ } = room.stairs
  const H = room.stepHeight,
    r = downX - upX,
    d = abs(x - (upX + downX) * 0.5)
  // Overhead stair signs are above the player's head but can hide the
  // whole view on a low camera facing up or on a tight return flight.
  return d < r + 0.09 && abs(z - startZ - 0.13) < 0.184 && abs(y + 0.804 - H * round((y + 0.804) / H)) < 0.407
}

// A shallow chase angle would put the camera behind a riser when descending
// the shortest flights. Lift the boom before entering, then lower it gradually
// as the camera itself passes the last tread. User look offsets remain active.
function stairLook(flights, x, z, angle, altitude) {
  if (!flights) return 0
  for (const f of z < -2470 ? eastStairs : flights) {
    if (!f.straight && (f.base !== 0 || f.dd > 0.3)) continue
    const u = abs((x - f.x) * f.cs - (z - f.z) * f.sn)
    if (u > f.w * 0.5 + 1) continue
    const v = depth(f, x, z)
    if (f.straight && abs(altitude - f.base - clamp(v / f.d, 0, 1) * f.h) > 1.41) continue
    if (v <= -4.5 || v >= f.d + 2.6) continue
    const downhill = -cos(angle) * f.cs + sin(angle) * f.sn
    const incline = Math.atan(f.h / (f.n * f.dd))
    return (
      max(0, incline - 0.28) *
      smooth(0.1, 0.96, downhill) *
      smooth(f.w * 0.5 + 1, f.w * 0.5 - 0.28, u) *
      smooth(-4.5, -0.35, v) *
      smooth(f.d + 2.6, f.d - 0.1, v)
    )
  }
  return 0
}
export function footCamera(camera, hero, scene, solid) {
  let lastY = 0,
    r = 0,
    prev = null,
    shown = true
  return (st, dt, snap, flights) => {
    const { x, z, alt, body, angle, pitch, cam, room } = st
    // In low dormitories the sign above the first tread sits at head
    // height. Glide under it and lift the boom again once the player clears it.
    const fromEntry = room?.stairs ? room.stairs.startZ - z : 0
    const duck =
      room?.stairs && room.levels > 1 && room.stepHeight < 3.54
        ? 0.25 *
          smooth(-0.68, 0.63, fromEntry) *
          smooth(2.44, 1.28, fromEntry) *
          smooth(0.5, 0.97, cos(angle + st.yaw)) *
          smooth(1.35, 0.74, abs(x - room.stairs.upX))
        : 0
    const first = cam === 1,
      a = angle + st.yaw,
      arch =
        smooth(-4201, -4184, z) *
        smooth(-4151, -4168, z) *
        smooth(32, 3, abs(x + 490.69)) *
        smooth(0.54, 0.984, -cos(a)),
      p = clamp(
        pitch +
          (first
            ? 0
            : room
              ? duck
              : 0.142 * arch - stairLook(flights, x, z, a, alt) - 0.65 * woodlandGrade(x, z, a, 4.27)),
        -1.16,
        1.02
      )
    const profile = room
      ? stairProfile(room, x, z, alt, body)
      : (outdoorProfile(outdoorFlight(flights, x, z, 0.62, alt), x, z, alt, body) ??
        terrainProfile(x, z, alt, body))
    const h = (profile?.y ?? alt) + (room ? 0.01 : 0.077)
    const root = hero.root,
      host = room ? room.scene : scene
    if (root.parent !== host) host.add(root)
    const reset =
      snap || !prev || prev.room !== room || prev.cam !== cam || hypot(prev.x - x, prev.z - z) > 2.2
    const lift = st.jumpHeight || 0
    root.position.set(x, h + lift, z)
    root.rotation.y = -body
    hero.animate(dt, st.speed, st.step > 0, undefined, undefined, profile, lift)
    root.updateMatrixWorld(true)
    const rate = profile ? 25 : st.step > 0 ? 13 : 20
    lastY = reset ? h : lastY + (h - lastY) * (1 - exp(-dt * rate))
    const eye = lastY + 1.608 + lift * (first ? 1 : 0.52)
    // Ease the camera in before the trailing end of the boom meets
    // the sign. The collision sweep still protects the full segment.
    const base = room ? 2.36 - 4.25 * duck * smooth(0.08, 1.17, fromEntry) : 3.69
    function hit(X, Z, Y) {
      if (room) return indoor(room, X, Z, Y)
      if (cutWall(X, Z, alt, 0.16, Y) || cameraInsideWall(X, Z, Y)) return true
      if (
        (alt >= -0.05 && Y < hillY(X, Z) + hill(X, Z) + 0.21) ||
        solid.aircraft?.(X, Z, 0.13, Y - 0.21) ||
        solid.transit?.(X, Z, 0.13, Y - 0.21) ||
        (Y < 2.18 && solid.parked?.(X, Z, 0.14, Y - 0.25))
      )
        return true
      if (abs(Z + 815) < 10.8 && abs(X + 259) < 82) {
        const y = deckY(X)
        if (alt > 1 ? Y < y + 0.17 : y > 1 && abs(Y - y) < 0.66) return true
      }
      const r = max(abs(X + 147), abs(Z + 451))
      if (r < 31.51 || (r < 41 && r > 30.65 && abs(Y - 5.23) < 0.48)) return true
      // A stair footprint blocks cars at ground level. For a walking
      // camera, compare the boom with each actual tread instead of the box.
      // Include the clearance radius at the bottom edge: otherwise the
      // expanded car collider cuts the boom before the first tread.
      const flight = outdoorFlight(flights, X, Z, 0.583, alt)
      if (flight && depth(flight, X, Z) <= flight.d)
        return Y < flight.base + treadHeight(flight, depth(flight, X, Z) / flight.dd) + 0.21
      if (alt >= 0.4 && hill(X, Z) > 0.1) {
        const hit = solid.at(X, Z, 0.238, alt)
        if (hit === '树木') return true
        if (hit?.startsWith('林间'))
          return Y < hill(X, Z) + (hit === '林间矮灯' ? 1.083 : hit === '林间座椅' ? 1.264 : 2.567)
      }
      if (alt < 0.4) {
        // Entrance frames, handles and concrete piers stand up to 47 cm
        // proud of the 2D collision line used for walking.
        // Ground-floor walkable rooms still have a solid exterior shell for
        // cars. The eye sweep already checked the actual room, jambs and
        // pillars above. Only use this coarse driving mask outside them.
        const b = solid.at(X, Z, 0.583, alt)
        if ((b === '建筑' || b === '图书馆') && (eastRoom(X, Z, alt) || raisedWalk(X, Z, alt) != null))
          return false
        // The retaining wall in the narrow azalea ring is ankle height.
        // Keep low camera angles above its foliage while letting a shoulder
        // view see over it without collapsing into first person.
        if (b === '樱园花坛') return Y < 1.263
        if (b && b !== '水岸' && b !== '树木' && b !== '树池' && !(r < 41 && r > 30.65)) return true
      }
      return false
    }
    function height(d, up) {
      return eye + d * up - 0.238 * smooth(0.38, 2.31, d)
    }
    // Sweep to the *inclusive* endpoint. Previously the last 0–13 cm of
    // the boom were unchecked, and a retracted camera could be inside a wall.
    function sweep(x, z, a, p, limit, exact, dy = 0) {
      const up = sin(0.19 - p),
        back = cos(0.19 - p),
        dx = -sin(a) * back,
        dz = cos(a) * back
      const n = ceil(limit / (exact ? 0.163 : 0.268))
      let lo = 0
      for (let i = 1; i <= n; i++) {
        let d = (limit * i) / n
        if (hit(x + dx * d, z + dz * d, height(d, up) + dy)) {
          if (exact)
            for (let j = 0; j < 3; j++) {
              const m = (lo + d) * 0.5
              if (hit(x + dx * m, z + dz * m, height(m, up))) d = m
              else lo = m
            }
          return max(0, lo - 0.056)
        }
        lo = d
      }
      return limit
    }
    if (first) {
      r = 0
      shown = false
      const bob = sin(performance.now() * 0.013) * min(0.012, st.speed * 0.003)
      camera.position.set(x, eye + bob * (room ? 1 : 1 - (profile?.grade || 0)), z)
      camera.rotation.set(p, -a, 0, 'YXZ')
    } else {
      const safe = sweep(x, z, a, p, base, true)
      let target = safe
      if (!reset && dt > 0.0001) {
        // Predict the swept path before side-stepping across a doorway. Avoid
        // zooming through its jamb, then release a little slower than retraction.
        const vx = (x - prev.x) / dt,
          vz = (z - prev.z) / dt,
          vy = clamp((h - prev.h) / dt, -2.2, 2.2)
        const va = clamp(atan2(sin(a - prev.a), cos(a - prev.a)) / dt, -4.7, 4.7)
        const dp = clamp((p - prev.p) / dt, -2, 2)
        if (abs(vx) + abs(vz) + abs(va) + abs(dp) > 0.08) {
          for (const t of [0.066, 0.13, 0.2, 0.276]) {
            const pad = base * t * t * 6.12
            if (target <= pad) break
            const d = sweep(x + vx * t, z + vz * t, a + va * t, p + dp * t, target - pad, false, vy * t)
            target = min(target, d + pad)
          }
        }
      }
      r = reset ? safe : min(safe, lerp(r, target, 1 - exp(-dt * (target < r ? 14.5 : 5.4))))
      const up = sin(0.19 - p),
        back = cos(0.19 - p)
      camera.position.set(x - sin(a) * back * r, height(r, up), z + cos(a) * back * r)
      // Continue along the same physical boom through the close-view zone.
      // Hiding the body no longer teleports the camera by its remaining radius.
      // Keep a shoulder view on a return landing. A short boom here
      // clears the stairwell sign without flashing in and out of first person.
      const shoulder = room && profile
      if (reset) shown = r > (shoulder ? 1.06 : 1.28)
      else if (r < (shoulder ? 0.94 : 1.214)) shown = false
      else if (r > (shoulder ? 1.25 : 1.415)) shown = true
      camera.rotation.set(p - (room ? 0.227 : 0.214) * smooth(0.38, 2.14, r), -a, 0, 'YXZ')
    }
    root.visible = shown
    prev = { x, z, a, p, cam, room, h }
  }
}
