// Four wheel hubs in the road frame, converted back into the moving body.
// The steering knuckle turns about local up, then the wheel spins about its
// OWN axle. Rolling the axle after spin would make it wobble once per turn.
import { Euler, Quaternion } from 'three'
import { clamp, deckY } from './shared/math.js'
const { cos, sin, PI } = Math
const inverseBody = new Quaternion(),
  knuckle = new Euler(0, 0, 0, 'YZX')
const tau = 2 * PI
export function rideWheels(body, wheels, st, dt) {
  const c = st.chassis,
    u = st.speed,
    r = c?.yawRate || 0,
    v = c?.centreLateral || 0
  const radius = body.userData.radius || 0.396
  const longitudinal = (c?.frontLoad || 0) - (c?.staticFront || 0)
  const transverse = clamp((c?.ay || 0) * 0.061, -0.69, 0.69)
  const ramp = st.alt > 0.001 && st.alt < 5.72
  const pitch = ramp ? body.parent.rotation.x : 0
  const C = ramp ? cos(pitch) : 1,
    S = ramp ? sin(pitch) : 0
  const A = ramp ? sin(st.angle) : 0,
    B = ramp ? cos(st.angle) : 1
  inverseBody.copy(body.quaternion).invert()
  for (let i = 0; i < 4; i++) {
    const wheel = wheels[i]
    if (!wheel) continue
    const hub = wheel.userData
    const rest = (hub.contactRest ??= wheel.position.clone())
    const front = rest.z < 0,
      left = rest.x < 0
    const steer = front ? ((left ? c?.leftAngle : c?.rightAngle) ?? st.steer * 0.46) : 0
    // Project the velocity at this hub onto the wheel plane. This naturally
    // produces different inner/outer speeds, in both forward and reverse.
    const along = u - r * rest.x,
      across = v - r * rest.z
    const speed = front ? along * cos(steer) + across * sin(steer) : along
    const slip = (front ? c?.frontSpin : c?.rearSpin) || 0
    const spin = (hub.spin = ((hub.spin || 0) - (dt * speed * (1 + slip)) / radius) % tau)
    const load = (front ? longitudinal : -longitudinal) * 2 + (left ? transverse : -transverse)
    const compression = 0.015 + clamp(load * 0.007, -0.007, 0.008)
    // The rig already pitches along a bridge. Account for the residual
    // cross slope under individual contact patches on a diagonal crossing.
    const grade = ramp ? (deckY(st.x + B * rest.x - A * C * rest.z) - st.alt + S * rest.z) / C : 0
    wheel.position.copy(rest)
    wheel.position.y += grade - compression
    wheel.position.sub(body.position).applyQuaternion(inverseBody)
    knuckle.set(spin, -steer, (c?.roll || 0) * 0.094, 'YZX')
    wheel.quaternion.setFromEuler(knuckle).premultiply(inverseBody)
  }
}
