import { fanTread } from './sysu/gpPlan.js'
import { eastStairs } from './sysu/geo.js'
import { inEastLawn } from './world/eastHill.js'
import { walkable } from './access.js'
import { delta } from './navigation.js'
import { clamp } from './shared/math.js'
const { sin, cos, abs, hypot, atan2 } = Math
const sprintSpeed = 40 / 3.6

export function exploration(game, world, data) {
  const { s, solid, tip } = game,
    { fleet, doors } = world,
    ground = walkable(data, solid, game.free)
  // Very short treads make the vertical speed exceed the walking speed.
  // Limit travel along their slope; transverse movement remains unrestricted.
  const steep = (data.flights || []).filter((f) => f.h > 0 && f.dd < 0.3)
  const base = {
    x: s.x,
    z: s.z,
    angle: s.angle,
    name: '越野车',
    alt: 0,
    halfLength: 2.05,
    halfWidth: 0.95,
    base: true,
  }
  const cars = [base, ...fleet.cars]
  const stick = { x: 0, y: 0, sprint: false }
  let strideSpeed = 0
  let lastCar = base,
    previousCam = 0,
    nearTimer = 0
  Object.assign(s, { walking: false, vehicle: base, base, room: null, body: s.angle, stick, doors, cars })
  const usable = (q, x, z, alt) => Math.abs(q.alt - alt) < 1.85 && Math.hypot(q.x - x, q.z - z) < 3.68
  const blocks = (x, z, r, alt, occupied) => {
    if (solid.aircraft?.(x, z, r, alt) || fleet.hit(x, z, r, occupied, alt)) return true
    if (occupied === base || abs(alt - base.alt) > 1.88) return false
    const dx = x - base.x,
      dz = z - base.z,
      c = cos(base.angle),
      h = sin(base.angle)
    return abs(dx * c + dz * h) < 0.95 + r && abs(dz * c - dx * h) < 2.01 + r
  }
  solid.parked = (x, z, r, alt, occupied = s.vehicle) => blocks(x, z, r, alt, occupied)
  const idle = () => {
    s.jumpHeight = s.step = 0
    game.stop()
    game.snap = true
    game.keys.clear()
    stick.x = stick.y = strideSpeed = 0
    stick.sprint = false
    Object.assign(s, { steer: 0, speed: 0, braking: false, gas: false, yaw: 0, pitch: 0 })
  }
  function prompt() {
    if (!s.walking) return { type: 'park', text: '下车' }
    const q = cars.find((q) => usable(q, s.x, s.z, s.alt))
    return q ? { type: 'ride', text: '上车', q } : null
  }
  function park(force = false) {
    if (s.walking) return true
    if (!force && abs(s.speed) > 0.78) {
      tip('请先刹停再下车')
      return false
    }
    const { x, z, angle, alt, vehicle } = s,
      h = sin(angle),
      c = cos(angle)
    const spots = [
      [-1.64, 0],
      [1.64, 0],
      [-1.68, -1.3],
      [1.68, 1.3],
      [0, -3.03],
      [0, 3.03],
      [-2.6, 0],
      [2.6, 0],
    ]
    let location
    for (const [u, v] of spots) {
      const X = x + c * u + h * v,
        Z = z + h * u - c * v,
        Y = ground(X, Z, alt)
      if (
        Y !== null &&
        !solid.transit?.(X, Z, 0.3, Y) &&
        !solid.traffic?.(X, Z, 0.3, Y) &&
        !blocks(X, Z, 0.28, Y, vehicle)
      ) {
        location = { x: X, z: Z, alt: Y }
        break
      }
    }
    if (!force && !location) {
      tip('两侧空间不足，请把车移到开阔处')
      return false
    }
    Object.assign(vehicle, { x, z, angle, alt })
    if (!vehicle.base) solid.parkingChanged?.()
    previousCam = s.cam
    lastCar = vehicle
    idle()
    Object.assign(s, location || { x, z, alt }, { cam: 0, body: angle, walking: true, vehicle: null })
    if (!force)
      tip(
        matchMedia('(pointer:coarse)').matches
          ? '轻推走，推满跑，推过外圈冲刺'
          : 'WASD 移动 · Shift 加速步行',
        3300
      )
    return true
  }
  function ride(q) {
    idle()
    Object.assign(s, {
      x: q.x,
      z: q.z,
      angle: q.angle,
      cam: previousCam,
      alt: q.alt,
      vehicle: q,
      walking: false,
    })
    s.chassis?.reset(q, s.payloadKg)
    game.refresh()
    tip('已上车　' + q.name, 1600)
  }
  function tick(dt) {
    if (!s.walking) {
      strideSpeed = 0
      return game.tick(dt)
    }
    const k = game.keys
    const forward = +k.has('KeyW') - k.has('KeyS') - stick.y
    const side = +k.has('KeyD') - k.has('KeyA') + stick.x
    const turn = +k.has('KeyL') - k.has('KeyQ')
    if (turn) s.angle += turn * dt * 2.15
    const mag = hypot(side, forward),
      push = hypot(stick.x, stick.y)
    s.jumpHeight = 0
    const sprint = k.has('ShiftLeft') || k.has('ShiftRight') || (stick.sprint && push > 0.87)
    const running = sprint || push > 0.87
    const v = clamp(mag, 0, 1) * (running ? (sprint ? sprintSpeed : 5.3) : 1.78)
    strideSpeed += clamp(v - strideSpeed, -dt * 21, dt * 13)
    if (s.step > 0) strideSpeed = Math.min(strideSpeed, 5.3)
    if (mag > 0.03) {
      const a = atan2(side, forward) + s.angle
      const fan = fanTread(s.x, s.z, 0.35)
      for (const f of fan ? [fan] : s.z < -2470 ? eastStairs : steep) {
        const dx = s.x - f.x,
          dz = s.z - f.z
        if (abs(dx * f.cs - dz * f.sn) > f.w / 2) continue
        const v = -dx * f.sn - dz * f.cs
        if (v < -0.35 || v > f.d + 0.35 || abs(s.alt - f.base - clamp(v / f.d, 0, 1) * f.h) > 0.64) continue
        const projection = abs(cos(a) * f.cs - sin(a) * f.sn)
        if (projection > 0.01) strideSpeed = Math.min(strideSpeed, (1.38 * f.n * f.dd) / (f.h * projection))
      }
      s.body += delta(a, s.body) * (1 - Math.exp(-dt * 14))
      // At 120 Hz even a full sprint is one collision query. Subdivide
      // larger time steps so a long frame cannot skip a post or stair tread.
      const steps = Math.max(1, Math.ceil((strideSpeed * dt) / 0.1)),
        x0 = s.x,
        z0 = s.z
      const dx = (sin(a) * strideSpeed * dt) / steps,
        dz = (-cos(a) * strideSpeed * dt) / steps
      const shift = (x, z) => {
        const y = ground(x, z, s.alt)
        if (
          y == null ||
          abs(y - s.alt) > 0.5 ||
          blocks(x, z, 0.26, y, null) ||
          solid.transit?.(x, z, 0.26, y) ||
          solid.traffic?.(x, z, 0.26, y)
        )
          return false
        if (abs(y - s.alt) > 0.027 && !inEastLawn(x, z)) s.step = 0.33
        s.x = x
        s.z = z
        s.alt = y
        return true
      }
      let deflected = false
      for (let i = 0; i < steps; i++) {
        if (shift(s.x + dx, s.z + dz)) continue
        deflected = true
        if ((abs(dx) > 1e-6 && shift(s.x + dx, s.z)) || (abs(dz) > 1e-6 && shift(s.x, s.z + dz))) continue
        strideSpeed = 0
        break
      }
      // Footfalls, animation and speed readout use actual motion along
      // an obstruction, independently of the requested velocity.
      s.speed = deflected && dt > 0 ? Math.min(sprintSpeed, hypot(s.x - x0, s.z - z0) / dt) : strideSpeed
    } else s.speed = strideSpeed = 0
    s.footBlocked = mag > 0.03 && s.speed < 0.02 ? (s.footBlocked || 0) + dt : 0
    if (s.step > 0) s.step -= dt
    if ((nearTimer -= dt) > 0) return
    nearTimer = 0.12

    game.refresh()
    if (s.speed > 0.36)
      s.footSurface = s.z < -1630 ? game.free.surface(s.x, s.z) : game.surface.sample(s, game.nearest)
  }
  return {
    cars,
    ground,
    stick,
    prompt,
    park,
    ride,
    idle,
    tick,
    byCar() {
      if (s.walking) ride(lastCar)
    },
    get lastCar() {
      return lastCar
    },
  }
}
