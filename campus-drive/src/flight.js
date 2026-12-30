import { flightLimits as limits } from './flightRegion.js'
// Survey helicopter. Heading is clockwise from map north, heights above
// the game street datum. All guidance is part of the fictional game.
import { clamp, damp, saturate as sat } from './shared/math.js'
import { delta } from './navigation.js'
import { places } from './town/points.js'
import { pads, distance, nearest, padOccupied, padReady, takeoffError } from './flight/routes.js'
import { clearance, helicopterHit } from './flight/clearance.js'
import { topSpeed, controls, resetControl } from './flight/rotor.js'
export { flightTopKmh } from './flight/rotor.js'
export { pads, padOccupied, takeoffError, clearance, helicopterHit }
const { hypot, atan2, abs, max, min, sin, cos, sqrt } = Math
const fine = (x) => x * (1 - 0.48 * max(0, 1 - abs(x) * 2.2) ** 2)

export function flightControl(game, walk) {
  const { keys, s, tip } = game
  let previous = null,
    dock = pads[0]
  const hide = () => {
    game.stop()
    keys.clear()
    s.stick.x = s.stick.y = 0
    s.yaw = s.pitch = s.speed = s.steer = 0
    s.stopping = s.braking = s.gas = false
    game.snap = true
  }
  s.dock = dock
  if (game.solid) game.solid.aircraft = (x, z, r, alt) => !s.flight && helicopterHit(dock, x, z, r, alt)
  const saved = ['x', 'z', 'alt', 'angle', 'body', 'cam', 'vehicle', 'walking', 'street']
  function start(pad = dock, spin = true) {
    if (s.flight) {
      if (spin && s.flight.mode === 'park') depart()
      return true
    }
    const error = takeoffError(s, pad)
    if (error) {
      tip(error)
      return false
    }
    if (!s.walking) {
      Object.assign(s.vehicle, { x: s.x, z: s.z, angle: s.angle, alt: s.alt })
      if (!s.vehicle.base) game.solid?.parkingChanged?.()
    }
    previous = Object.fromEntries(saved.map((k) => [k, s[k]]))
    hide()
    dock = pad
    s.dock = dock
    s.flight = {
      ground: true,
      mode: spin ? 'depart' : 'park',
      altTarget: spin ? 56 : 0,
      dist: 0,
      vx: 0,
      vz: 0,
      vy: 0,
      yawRate: 0,
      roll: 0,
      pitch: 0,
      rpm: 0,
      t: 0,
      goal: null,
      travel: 0,
      near: pad,
      info: '',
      safe: 0,
      next: 0,
      landingSpeed: 0,
    }
    resetControl(s.flight)
    Object.assign(s, {
      x: pad.x,
      z: pad.z,
      angle: pad.angle,
      alt: 0,
      cam: 0,
      walking: false,
      vehicle: null,
      street: pad.name + ' · 停机坪',
    })
    tip(spin ? '旋翼启动　·　自动爬升至 56 米' : '按 W 或空格起飞', 2000)
    return true
  }
  function depart() {
    s.flight.mode = 'depart'
    s.flight.altTarget = 56
  }
  // Returning from the air restores the car or walker. Disembarking
  // after landing positions the walker beside the destination pad.
  function leave(onFoot = false) {
    if (!s.flight) return
    hide()
    Object.assign(s, previous, { flight: null, speed: 0 })
    previous = null
    if (onFoot) {
      if (!s.walking) walk.park(true)
      const q = dock,
        a = q.angle
      let x = q.x - 5.8 * cos(a),
        z = q.z - 5.8 * sin(a)
      for (const offset of [-5.8, 5.8, -3.9, 3.9, -2.4, 2.4]) {
        const X = q.x + offset * cos(a),
          Z = q.z + offset * sin(a)
        if (game.solid?.parked?.(X, Z, 0.37, 0) || (walk.ground && walk.ground(X, Z, 0) !== 0)) continue
        x = X
        z = Z
        break
      }
      const face = atan2(q.x - x, z - q.z)
      Object.assign(s, { walking: true, vehicle: null, x, z, alt: 0, angle: face, body: face, cam: 0 })
    }
    game.refresh()
    tip(onFoot ? '已离机　·　靠近机身可再次登机' : '已返回出发位置', 1450)
  }
  function atDock() {
    return s.walking && distance(s, dock) < 6.8
  }
  function approach(x, z, alt, name) {
    const f = s.flight
    Object.assign(f, {
      mode: 'land',
      goal: { x, z, alt, name },
      altTarget: alt,
      holding: false,
      landing: false,
      up: 0,
    })
    f.dist = distance(f.goal, s)
    f.info = name
    keys.clear()
    s.stick.x = s.stick.y = 0
  }
  function place(point) {
    const f = s.flight
    if (!f) return
    const [x, z, y, name, angle] = point
    const alt = max(y, clearance(x, z) + 6)
    hide()
    Object.assign(s, { x, z, alt, angle })
    resetControl(f)
    Object.assign(f, {
      ground: false,
      mode: 'manual',
      goal: null,
      nearestName: name,
      altTarget: alt,
      roll: 0,
      pitch: 0,
      vx: 0,
      vz: 0,
      vy: 0,
      yawRate: 0,
      rpm: 1,
      next: 0,
    })
    tip(name + '上空　·　悬停')
  }
  function land(pad = nearest(s)) {
    if (!s.flight) return
    if (!padReady(pad)) {
      manual()
      tip('停机坪信息不完整，已悬停，请重试')
      return
    }
    // A player may previously have driven another car onto a remote pad.
    const busy = (p) => padOccupied(s, p)
    if (busy(pad)) {
      const fallback = pads
        .filter((p) => padReady(p) && !busy(p))
        .sort((a, b) => distance(a, s) - distance(b, s))[0]
      if (!fallback) {
        manual()
        tip('停机坪被占用　·　已悬停')
        return
      }
      pad = fallback
    }
    approach(pad.x, pad.z, 63, pad.name)
    s.flight.pad = pad
    tip('自动降落　·　' + pad.name + '停机坪', 1650)
  }
  function manual() {
    const f = s.flight
    f.goal = null
    f.dist = 0
    f.mode = 'manual'
    f.landing = f.holding = false
    f.up = 0
    f.altTarget = max(6, s.alt)
  }
  function interact() {
    const f = s.flight
    if (f.mode === 'park') {
      leave(true)
      return
    }
    if (f.mode === 'land') {
      manual()
      tip('取消降落')
      return
    }
    land()
  }
  function tick(dt) {
    const f = s.flight,
      k = keys
    f.t += dt
    const up = +k.has('Space') - +(k.has('ShiftLeft') || k.has('ShiftRight'))
    const ahead = fine(clamp(+k.has('KeyW') - k.has('KeyS') - s.stick.y, -1, 1))
    const turn = fine(clamp(+k.has('KeyD') - k.has('KeyA') + s.stick.x, -1, 1))
    const side = +(k.has('KeyE') || k.has('KeyL')) - k.has('KeyQ')
    if (f.mode === 'park' && (up > 0 || ahead)) depart()
    const parked = f.mode === 'park'
    const rotorTarget = parked ? 0 : 1 - 0.019 * sat((f.power - 1.09) * 1.7)
    f.rpm += clamp(rotorTarget - f.rpm, -0.53 * dt, 0.68 * dt)
    if (parked) {
      s.street = dock.name + ' · 停机坪'
      return
    }
    if (f.ground && f.rpm < 0.92) return
    f.ground = false
    if (f.mode === 'depart' && s.alt >= 55.85) {
      manual()
      f.altTarget = 56
    }
    if (f.mode !== 'manual' && (turn || ahead || up || side)) {
      if (f.mode !== 'depart') tip('已接管飞行', 950)
      manual()
      if (s.alt < 16 && !up) f.altTarget = 46
    }
    let throttle = 0,
      yaw = 0,
      strafe = 0,
      descent = false
    const course = f.goal,
      V = hypot(f.vx, f.vz)
    if (course) {
      f.push = 0
      const d = (f.dist = distance(s, course))
      const aim = atan2(course.x - s.x, s.z - course.z)
      const heading = d < 2 ? s.angle : aim
      const err = delta(heading, s.angle)
      const entering = d < 3.1 && s.speed < 2.4
      yaw = clamp(err * 1.86, -1.06, 1.06)
      const goalSpeed = min(32, sqrt(max(0, d - 4) * 9.4), d * 0.64)
      const direct = d < 15 ? min(d * 0.77, 6.3) : goalSpeed * clamp((cos(err) - 0.38) * 1.9, 0, 1)
      throttle = direct * cos(delta(aim, s.angle))
      strafe = direct * sin(delta(aim, s.angle))
      if (entering || (f.landing && d < 4.1)) {
        f.landing = descent = true
        f.altTarget = 0
        yaw = clamp(delta(f.pad.angle, s.angle) * 1.3, -0.94, 0.94)
        if (s.alt <= 0.028 && d < 0.65) {
          f.landingSpeed = abs(f.vy)
          dock = f.pad
          s.dock = dock
          Object.assign(s, { x: dock.x, z: dock.z, alt: 0, speed: 0, angle: dock.angle })
          Object.assign(f, {
            ground: true,
            mode: 'park',
            goal: null,
            altTarget: 0,
            roll: 0,
            pitch: 0,
            vx: 0,
            vz: 0,
            vy: 0,
            yawRate: 0,
            landing: false,
            near: dock,
          })
          resetControl(f)
          tip('平稳着陆　·　点「离机」回到地面', 2100)
          return
        }
      } else {
        f.landing = false
        f.altTarget = course.alt
      }
    } else {
      // Keep full pedal turn in the hover. At cruise, constrain yaw to a
      // rate the rotor can follow without flying sideways through the turn.
      yaw = turn * min(1.21, 8.1 / max(1, V) + 0.012)
      // Keep precision at low speed. A steady forward command gradually
      // releases the full cruise range without a separate touch control.
      if (ahead > 0.7) f.push = min(13, f.push + dt)
      else if (V < 42) f.push = 0
      const ramp = sat((f.push - 6) / 6.5)
      const boost = ramp * ramp * (3 - 2 * ramp) * sat((ahead - 0.7) / 0.27)
      const straight = 1 - sat((abs(turn) - 0.12) * 1.68)
      const forward = 39 - 10 * turn * turn + boost * straight * (topSpeed - 39 + 2.5)
      throttle = ahead * (ahead > 0 ? forward : 14)
      strafe = side * 14
      // Slew the altitude bug with the collective. A 100 ms tap trims a
      // little over a metre, and releasing holds that value. Discard excess
      // lead on reversal instead of commanding an instant 32 m jump.
      if (up) {
        if (up !== f.up && (f.altTarget - s.alt) * up < 0) f.altTarget = s.alt
        const command = f.altTarget + up * dt * (up > 0 ? 13.2 : 10.8)
        f.altTarget = clamp(clamp(command, s.alt - 7.7, s.alt + 10.5), 5, 240)
      }
      f.up = up
    }
    // Rate-damped yaw and drag-limited horizontal motion. Anticipate the
    // actual roof and treetop field before accepting a low-altitude command.
    f.yawRate = damp(f.yawRate, yaw, course ? 4.3 : turn ? 5.4 : 11.7, dt)
    s.angle += f.yawRate * dt
    const si = sin(s.angle),
      co = cos(s.angle)
    let tx = si * throttle + co * strafe,
      tz = -co * throttle + si * strafe
    if (!course) {
      // Brake toward the fence without taking away the tangential component.
      const gap = min(s.x - limits.west, limits.east - s.x, s.z - limits.north, limits.south - s.z)
      if (gap < 890) {
        // Allow ~1.2 s for the velocity loop to settle to the new target.
        const brake = (v) => sqrt(9.4 * max(0, v - 2) + 36) - 6
        const a = clamp(tx, -brake(s.x - limits.west), brake(limits.east - s.x))
        const b = clamp(tz, -brake(s.z - limits.north), brake(limits.south - s.z))
        if ((a !== tx || b !== tz) && f.t > (f.edge || 0)) {
          tip('接近飞行边界　·　请转向', 1450)
          f.edge = f.t + 4
        }
        tx = a
        tz = b
      }
    }
    if (f.t > f.next) {
      f.next = f.t + 0.064
      f.near = nearest(s)
      let y = clearance(s.x, s.z)
      let future = y
      for (let k = 0.22; k < 2.64; k += 0.22) {
        const mix = clamp(k * 0.48, 0, 0.65)
        const u = s.x + (f.vx + (tx - f.vx) * mix) * k,
          v = s.z + (f.vz + (tz - f.vz) * mix) * k
        future = max(future, clearance(u, v) + 3 - min(6, k * 3))
      }
      // At 300 km/h the old .22 s interval leaves 18 m gaps. Scan a
      // continuous swath along the actual flight path, including the time
      // needed to reverse a descent. The ordinary and guided previews stay.
      if (V > 42) {
        const ux = f.vx / V,
          uz = f.vz / V
        const ahead = V * (0.8 + V / 10.6)
        const delay = 1.52 + max(0, -f.vy) * 0.24
        for (let d = 7; d <= ahead; d += 7) {
          const top = clearance(s.x + ux * d, s.z + uz * d, 8)
          future = max(future, top + 2 - max(0, d / V - delay) * 7.3)
        }
      }
      f.safe = y + 3
      f.future = max(f.safe, future + 5)
      f.nearestName = places.reduce((a, b) => (distance(s, a) < distance(s, b) ? a : b)).name
    }
    const avoid = descent ? 1 : min(clamp((s.alt - 1) / 10, 0, 1), clamp(1 + (s.alt - f.future) / 19, 0, 1))
    if (course) {
      // Preserve the validated waypoint and final-approach controller.
      const breeze = (s.weather === 1 ? 0.64 : 0.19) * (descent ? 0 : sat(s.alt / 26))
      const gain = f.dist < 20 ? 2.22 : 0.82
      const ax = (tx * avoid - f.vx) * gain + breeze * sin(f.t * 1.71)
      const az = (tz * avoid - f.vz) * gain + breeze * cos(f.t * 0.86)
      const scalar = min(1, 7.4 / (hypot(ax, az) || 1))
      f.cyclicX = ax * scalar
      f.cyclicZ = az * scalar
      f.windForceX = f.windForceZ = 0
      f.translationalLift = sat((V - 4) / 10)
    } else controls(f, s, dt, tx * avoid, tz * avoid, V, !ahead && !side)
    const ax = f.cyclicX,
      az = f.cyclicZ
    f.vx += (ax + f.windForceX) * dt
    f.vz += (az + f.windForceZ) * dt
    // Bound the physical velocity vector, including gusts, diagonal input
    // and the handover from a fast manual run to the autopilot.
    if (!course || V > 40) {
      const brake = (d) => sqrt(12.8 * max(0, d - 1))
      f.vx = clamp(f.vx, -brake(s.x - limits.west), brake(limits.east - s.x))
      f.vz = clamp(f.vz, -brake(s.z - limits.north), brake(limits.south - s.z))
      const speed = hypot(f.vx, f.vz)
      if (speed > topSpeed) {
        f.vx *= topSpeed / speed
        f.vz *= topSpeed / speed
      }
    }
    const target = descent ? 0 : max(f.altTarget, f.future)
    // Collective response. Ground effect fades over the first rotor
    // diameter, while forward motion adds translational lift. High cyclic
    // demand leaves less vertical authority for a simultaneous climb.
    f.groundEffect = (1 / (1 + (s.alt / 3.4) ** 2)) * (1 - f.translationalLift)
    const cyclic = (ax * ax + az * az) / 68
    const lift = 7.53 + 1.18 * f.groundEffect + 0.52 * f.translationalLift - 0.97 * cyclic
    const gap = target - s.alt,
      stop = sqrt(abs(gap) * (gap > 0 ? 8.4 : 9.6))
    const vDescent = descent ? min(8.2, max(0.24, s.alt * (0.62 - 0.11 * f.groundEffect))) : 9.2
    const desired = clamp(gap * 1.28, -min(vDescent, stop), min(11.5 - 0.89 * cyclic, stop))
    const demand = clamp((desired - f.vy) * 4.35, -7.75, lift * f.rpm * f.rpm)
    f.collective = damp(f.collective, demand, 16, dt)
    f.power = hypot(9.81 + f.collective, ax, az) / (9.81 + 0.7 * f.translationalLift + 1.2 * f.groundEffect)
    f.vy += f.collective * dt
    s.alt = clamp(s.alt + dt * f.vy, 0, 240)
    if ((s.alt >= 240 && f.vy > 0) || (s.alt <= 0 && f.vy < 0)) f.vy = f.collective = 0
    const X = s.x + f.vx * dt,
      Z = s.z + f.vz * dt
    const x = clamp(X, limits.west, limits.east),
      z = clamp(Z, limits.north, limits.south)
    if (x !== X) f.vx = 0
    if (z !== Z) f.vz = 0
    if (!descent && clearance(x, z) > max(0, s.alt - 2)) {
      f.vx = f.vz = 0
    } else {
      s.x = x
      s.z = z
    }
    s.speed = min(topSpeed, hypot(f.vx, f.vz))
    f.travel += s.speed * dt
    const response = clamp(s.alt * 0.3, 0, 1)
    f.roll = damp(
      f.roll,
      -response * clamp((ax * co + az * si) * 0.048 + f.yawRate * V * 0.003, -0.48, 0.48),
      3.6,
      dt
    )
    f.pitch = damp(
      f.pitch,
      -response * clamp((ax * si - az * co) * 0.041 + (f.vx * si - f.vz * co) * 0.004, -0.31, 0.38),
      3.8,
      dt
    )
    s.street = (f.nearestName || '校园') + '上空'
  }
  return {
    start,
    leave,
    interact,
    atDock,
    tick,
    place,
    land,
    manual,
    get dock() {
      return dock
    },
    get returnVehicle() {
      return previous?.vehicle
    },
  }
}
