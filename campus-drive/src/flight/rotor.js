import { clamp, damp, saturate as sat } from '../shared/math.js'
const { sin, cos, hypot, max, min, sqrt } = Math
// Assisted cyclic and collective for a game helicopter. Coordinates in
// metres, velocities in m/s. These are tuning values, not aircraft data.
export const flightTopKmh = 300
export const topSpeed = flightTopKmh / 3.6
const windSpeeds = [1.45, 6.4, 4.35, 3.25]
export function resetControl(f) {
  f.push = 0
  f.cyclicX = f.cyclicZ = f.windX = f.windZ = f.windForceX = f.windForceZ = 0
  f.up = f.power = f.groundEffect = f.translationalLift = f.collective = 0
  f.holding = f.landing = false
}
export function controls(f, s, dt, tx, tz, speed, hold) {
  const t = f.t,
    alt = s.alt
  // A prevailing crosswind with two asynchronous gusts. A weather change
  // blends in instead of applying a step impulse to the rotor disc.
  const wind = (windSpeeds[s.weather] || windSpeeds[0]) * sat(alt / 23)
  const wx = wind * (-0.68 + 0.34 * sin(t * 1.37 + s.z * 0.009) + 0.12 * sin(t * 3.06))
  const wz = wind * (0.52 + 0.33 * cos(t * 0.84 + s.x * 0.014) + 0.09 * cos(t * 2.44))
  f.windX = damp(f.windX, wx, 2, dt)
  f.windZ = damp(f.windZ, wz, 2, dt)
  const airX = f.vx - f.windX,
    airZ = f.vz - f.windZ,
    airspeed = hypot(airX, airZ)
  // The velocity regulator compensates still-air drag. Apply the change
  // in drag due to actual airflow, even when hovering at zero ground speed.
  f.windForceX = 0.085 * f.windX + 0.0034 * (speed * f.vx - airspeed * airX)
  f.windForceZ = 0.085 * f.windZ + 0.0034 * (speed * f.vz - airspeed * airZ)
  const e = sat((airspeed - 4) / 10)
  f.translationalLift = e * e * (3 - 2 * e)
  if (!hold) f.holding = false
  else if (!f.holding && speed < 1.75) {
    // Retain braking distance when releasing the stick. Capture a local
    // hold point only after the outside world has slowed down.
    f.holding = true
    f.holdX = s.x + 0.38 * f.vx
    f.holdZ = s.z + 0.38 * f.vz
  }
  if (f.holding) {
    tx = clamp((f.holdX - s.x) * 1.86, -2, 2)
    tz = clamp((f.holdZ - s.z) * 1.86, -2, 2)
  }
  const gain = f.holding ? 3.06 : 0.84
  let ax = (tx - f.vx) * gain,
    az = (tz - f.vz) * gain
  // At fast cruise trim the cyclic for the wind, so the requested ground
  // speed remains reachable upwind. Keep the original gusts at low speed.
  const trim = sat((speed - 42) / 18)
  ax -= trim * f.windForceX
  az -= trim * f.windForceZ
  const authority = (7.55 + 0.67 * f.translationalLift - 0.82 * sat(f.vy / 10)) * f.rpm * f.rpm
  if (speed > 3) {
    // A coordinated turn needs lateral acceleration v * yaw rate. Reserve
    // this first and spend the remaining cyclic authority on speed changes.
    const nx = -f.vz / speed,
      nz = f.vx / speed
    const lateral = clamp(
      ax * nx + az * nz + f.yawRate * (hold ? 0.42 : 0.94) * speed,
      -authority * 0.93,
      authority * 0.93
    )
    const budget = sqrt(max(0, authority * authority - lateral * lateral))
    const tangent = clamp(ax * nz - az * nx, -budget, budget)
    ax = lateral * nx + tangent * nz
    az = lateral * nz - tangent * nx
  } else {
    const k = min(1, authority / (hypot(ax, az) || 1))
    ax *= k
    az *= k
  }
  const response = f.holding ? 11.5 : 8.6
  f.cyclicX = damp(f.cyclicX, ax, response, dt)
  f.cyclicZ = damp(f.cyclicZ, az, response, dt)
}
