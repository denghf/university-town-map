import * as T from 'three'
import { eastBoom } from '../sysu/cameraRoof.js'
import { north as nearEast, cutWall } from '../sysu/geo.js'
import { roofscape } from '../roofscape.js'
import { clamp, lerp, smooth } from '../shared/math.js'
const { sin, cos, PI } = Math

const drivingFov = [56, 66, 58, 55]
const flightFov = [60, 68, 57, 49, 47]
const seatHeight = [1.205, 1.344, 1.205, 1.625, 1.217]
const seatForward = [0.22, 0.24, 0.166, 0.125, 0.199]

// Complete the descent before the first soffit instead of snapping at the
// boundary. Distance-based blending also handles reversing and camera cuts.
function openSky(x, z) {
  const gap = Math.min(
    Math.max(z + 20, -751 - z, -241 - x, x - 440),
    Math.max(x + 590, z + 620),
    Math.abs(x + 259) - 16
  )
  return smooth(0, 11, gap)
}

// Six suspended boards in roadSigns.js hang below the bridge soffits. Use
// the actual boom endpoint, so reversing or orbiting cannot push the lens
// through the panel. Keep the same clearance between consecutive boards.
function signClearance(x, z, height) {
  if (height <= 3) return height
  const gap = Math.min(
    Math.max(Math.abs(x) - 5.5, z + 66, -100 - z),
    Math.max(Math.abs(z + 42.5) - 5, x - 65, 31 - x),
    Math.max(Math.abs(x + 259.5) - 5.5, z + 808, -823 - z)
  )
  if (gap >= 13) return height
  // The lowest board starts at 3.425 m. Leave room for the moving chassis
  // and the near plane, and preserve any lower view chosen by the player.
  return lerp(3, height, smooth(0, 13, gap))
}

function fogDensity(st, low, kind) {
  if (st.flight) {
    if (kind) return low ? 0.00102 : 0.00072
    const height = smooth(12, 147, st.alt)
    return low ? lerp(0.00091, 0.000726, height) : lerp(0.00056, 0.000467, height)
  }
  if (st.cam === 3) return low ? 0.00295 : 0.00185
  return low ? 0.0037 : kind ? 0.00285 : 0.00186
}

export function createCameraView({
  scene,
  d,
  camera,
  solid,
  model,
  vehicles,
  foot,
  contact,
  aerial,
  lighting,
}) {
  const { weather, city } = lighting
  const look = new T.Vector3()
  let lastView = -1,
    visualAngle = 0,
    chaseDistance = -1,
    releaseSpeed = 0,
    previousX = 0,
    previousZ = 0,
    previousHeading = 0,
    roofs
  function getRoofs() {
    return (roofs ??= roofscape(scene, d))
  }
  const vertical = new T.Vector3(0, 1, 0)
  function applyLens(lens) {
    camera.rotateOnWorldAxis(vertical, lens.yaw)
    camera.rotateX(lens.pitch)
    camera.fov = (Math.atan(Math.tan((camera.fov * PI) / 360) / lens.zoom) * 360) / PI
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }

  function projection(st, low) {
    const { flight, walking, cam, room, alt, speed } = st
    // Give long views a tighter depth range while keeping cabin surfaces visible.
    let fov = drivingFov[cam] ?? 56
    let near = cam === 1 ? 0.19 : 0.34
    let far = low ? 505 : 735
    if (flight) {
      fov = flightFov[cam] ?? 60
      near = clamp(alt * 0.032 + 0.48, 0.48, 3.2)
      far = low ? 1680 : 2260
    } else if (walking) {
      fov = cam === 1 ? 73 : room ? 65 : 55
      near = 0.07
      if (room) far = room.windowFar || 99
    } else if (cam === 3 && alt > -0.33) near = 2
    if (!flight || cam !== 1) fov += clamp(Math.abs(speed) - 6, 0, 10) * 0.44
    if (camera.aspect < 1.2) fov += 11
    if (camera.near === near && camera.far === far && camera.fov === fov) return
    camera.near = near
    camera.far = far
    camera.fov = fov
    camera.updateProjectionMatrix()
  }
  function sweep(x, z, heading, limit, alt, preview = false) {
    const dx = -sin(heading),
      dz = cos(heading)
    const radius = preview ? 0.32 : 0.24
    function blocked(d) {
      const u = x + d * dx,
        v = z + d * dz
      if (cutWall(u, v, alt, radius, alt + 1.64 + 0.126 * d)) return true
      const hit = solid.at(u, v, radius, alt)
      return hit && hit !== '水岸' && hit !== '树木' && hit !== '树池'
    }
    // Include both ends. A reversing SUV can get closer to a pillar than
    // the old minimum camera distance. Refine the last safe point in metres.
    const n = Math.ceil(limit / (preview ? 0.61 : 0.43))
    let lo = 0
    for (let i = 1; i <= n; i++) {
      let hi = (limit * i) / n
      if (blocked(hi)) {
        if (!preview)
          for (let j = 0; j < 4; j++) {
            const m = (lo + hi) * 0.5
            if (blocked(m)) hi = m
            else lo = m
          }
        return Math.max(0, lo - 0.28)
      }
      lo = hi
    }
    return limit
  }
  function boom(x, z, heading, limit, dt, alt) {
    const safe = sweep(x, z, heading, limit, alt)
    let target = safe
    if (chaseDistance >= 0 && dt > 0 && dt < 0.09) {
      const vx = clamp((x - previousX) / dt, -14, 14),
        vz = clamp((z - previousZ) / dt, -14, 14)
      const va = clamp(
        Math.atan2(sin(heading - previousHeading), cos(heading - previousHeading)) / dt,
        -3.5,
        3.5
      )
      // Predict lateral occlusion before the boom crosses a pier. Limit the
      // rate of approach only where today's actual clearance allows it.
      if (Math.abs(vx) + Math.abs(vz) + Math.abs(va) > 0.06) {
        for (const t of [0.08, 0.17, 0.28, 0.4]) {
          const pad = limit * t * t * 4
          if (target <= pad) break
          target = Math.min(
            target,
            pad + sweep(x + t * vx, z + t * vz, heading + t * va, target - pad, alt, true)
          )
        }
      }
    }
    previousX = x
    previousZ = z
    previousHeading = heading
    if (chaseDistance < 0 || target <= chaseDistance) {
      releaseSpeed = 0
      if (chaseDistance >= 0) target = Math.max(target, chaseDistance - dt * 18)
    } else {
      // Exact critically damped release starts at rest. An abrupt clearing
      // cannot turn into a full-speed outward jerk on the very next frame.
      const offset = chaseDistance - target,
        slope = releaseSpeed + 12 * offset
      const decay = Math.exp(-12 * dt)
      target += Math.min(0, (offset + slope * dt) * decay)
      releaseSpeed = (releaseSpeed - 12 * slope * dt) * decay
    }
    return (chaseDistance = Math.min(safe, target))
  }
  function driveCamera(st, elapsed, dt) {
    const { x, z, alt, cam, angle, yaw, pitch, chassis, vehicle } = st
    const replacement = vehicles.replacement
    const active = replacement ? vehicles.alternate : model.rig
    const s = sin(angle),
      c = cos(angle),
      h = 0.078 + alt
    if (cam === 1) {
      const eye = replacement ? seatHeight[vehicle.type] : 1.51
      const fore = replacement ? seatForward[vehicle.type] : 0.15
      camera.position.set(x - 0.37 * c + fore * s, h + eye, z - 0.37 * s - fore * c)
      camera.position.y += (chassis?.heave || 0) * 0.51
      camera.rotation.set(
        -0.026 + pitch + active.rotation.x + (chassis?.pitch || 0) * 0.46,
        -angle - yaw,
        (chassis?.roll || 0) * 0.47,
        'YXZ'
      )
    } else if (cam === 3 && alt > -0.33) {
      const a = visualAngle + yaw
      const distance = st.aerial || 89
      const t = clamp(pitch + 1.02, 0.56, 1.43),
        r = Math.cos(t) * distance
      const rise = Math.sin(t) * distance
      const u = sin(a),
        v = cos(a)
      camera.position.set(x - u * r, h + rise, z + v * r)
      camera.lookAt(x + u * distance * 0.27, h, z - v * distance * 0.27)
    } else {
      const a = visualAngle + yaw
      const r = boom(x, z, a, cam === 2 ? 12.7 : 8.65, dt, alt)
      const backX = -sin(a),
        backZ = cos(a)
      const cx = x + r * backX,
        cz = z + r * backZ
      const overhead = nearEast(x, z) ? eastBoom(x, z, cx, cz, alt) : null
      const outside = overhead ? overhead.sky : Math.min(openSky(x, z), openSky(cx, cz))
      const height = lerp(
        clamp((cam === 2 ? 4.27 : 3.74) - pitch * 3.8, 1.42, 4.29),
        clamp((cam === 2 ? 7.28 : 3.74) - pitch * 3.8, 1.42, 10),
        outside
      )
      const clear = overhead
        ? Math.min(height, overhead.height)
        : alt > 1
          ? height
          : signClearance(cx, cz, height)
      camera.position.set(cx, h + clear, cz)
      const sight = height - (cam === 2 ? lerp(2.1, 4.8, outside) : 1.35) + pitch * 2.7
      look.set(
        x - backX * 3.4,
        h + (overhead ? Math.min(overhead.height - 0.63, sight) : sight),
        z - backZ * 3.4
      )
      look.y = lerp(h + 1.93, look.y - (overhead ? 0 : (height - clear) * 0.35), smooth(5.5, 6.5, r))
      camera.lookAt(look)
    }
    if (cam !== 1 && cam !== 3 && chassis) {
      camera.rotateZ(
        chassis.roll * 0.089 + chassis.impact * (0.01 + 0.011 * chassis.impactSide) * sin(elapsed * 47)
      )
      camera.position.y += chassis.heave * 0.28 + chassis.impact * 0.087 * sin(elapsed * 70)
    }
  }
  function update(st, dt, snap, lens, elapsed, quality) {
    const { cam, angle, x, z, alt, flight, walking } = st
    const { warm, dark } = lighting
    const low = quality.qual === 'low'
    const reduced = low || quality.pressure >= 3
    if (snap || lastView !== cam) visualAngle = angle
    visualAngle += Math.atan2(sin(angle - visualAngle), cos(angle - visualAngle)) * (1 - Math.exp(-dt * 8.2))
    const cameraSwitch = lastView !== cam
    if (snap || cameraSwitch || walking || flight) chaseDistance = -1
    lastView = cam
    weather.update(elapsed, fogDensity(st, low, weather.kind))
    projection(st, low)
    if (flight || (cam === 3 && !walking && alt > -0.33)) {
      getRoofs().update(x, z, flight ? alt : st.aerial || 89, reduced)
    } else if (roofs) roofs.root.visible = false
    contact.update(st, dt)
    city.update(st)
    aerial.update(st, dt, camera, visualAngle, warm || dark, weather.kind, reduced)
    if (flight) {
      if (cam === 1) camera.updateMatrixWorld()
    } else if (walking) {
      foot(st, dt, snap, d?.flights)
    } else driveCamera(st, elapsed, dt)
    if (lens) applyLens(lens)
    if (__TEST__ && flight) flight.filmLens?.(camera)
    return cameraSwitch
  }
  return { update, getRoofs }
}
