// Sightseeing rig. The helicopter remains the subject. With a nearby
// landmark off the nose, move the eye sideways so it shares the frame.
// Heading is continuous even when the flight bearing wraps at north.
import { clamp, smooth } from './shared/math.js'
import { clearance } from './flight.js'
const { sin, cos, atan2, hypot, max, min, exp, tan } = Math
const turn = (a, b) => atan2(sin(a - b), cos(a - b))
const shots = [
  // Landmark east, south, height, full influence radius, fade out, weight.
  [-491, -4148, 7.9, 72, 205, 0.83],
  [-490, -3934, 5.1, 69, 142, 0.54],
  [-490, -3700, 19, 184, 359, 0.94],
  [-490, -3505, 13.4, 84, 184, 0.66],
  [-258, -4041, 14, 107, 235, 0.64],
  [-302, -3546, 5, 140, 256, 0.58],
  [-675, -3040, 15, 182, 340, 0.61],
  [-143, -451, 18, 230, 395, 0.64],
  [-315, -1903, 0, 116, 314, 0.43],
  [-526, -2422, 20, 390, 740, 1],
  [-1762, -717, 33, 105, 415, 0.55],
  [-1776, 113, 37, 260, 632, 0.96],
  [-925, -186, 16, 475, 703, 0.68],
  [-1047, 493, 2, 125, 351, 0.57],
  [-414, 921, 2, 194, 378, 0.58],
  [117, 1, 14, 627, 965, 0.6],
  [756, 446, 5, 197, 444, 0.51],
]
export function scenicRig() {
  let track = null,
    yaw = 0,
    pitch = 0.24,
    rear = 22,
    bank = 0,
    x0 = 0,
    z0 = 0,
    rate = 0,
    arm = 0
  return (state, camera, heading, height, dt) => {
    const { flight: f, x, z, alt } = state
    if (!f || state.cam !== 4) {
      track = null
      return
    }
    const sightseeing = f.mode === 'manual' && state.speed < 4 && Math.abs(f.yawRate) < 0.19,
      lift = smooth(5, 60, alt)
    const side = sightseeing ? 0.37 * sin(f.t * 0.135) + 0.32 * sin(f.t * 0.052) : 0
    const forward = heading + side * lift
    let wanted = forward,
      slope = 0.21 + 0.08 * lift,
      focus = 0
    if (sightseeing) {
      for (let i = 0; i < shots.length; i++) {
        const [u, v, y, near, far, power] = shots[i]
        const d = hypot(u - x, z - v)
        if (d >= far || d < 12) continue
        const bearing = atan2(u - x, z - v),
          a = turn(bearing, forward)
        const weight =
          power * (1 - smooth(near, far, d)) * smooth(12, 68, d) * (1 - smooth(1.95, 2.89, Math.abs(a)))
        if (weight <= focus) continue
        focus = weight
        wanted = forward + a * weight
        const angle = atan2(height - y, d)
        slope = 0.25 + weight * (clamp(angle, 0.045, 0.58) - 0.21)
      }
    }
    const far = 16 + lift * (15 + focus * 9 + (sightseeing ? 3.6 * sin(f.t * 0.23) : 0))
    const snap = track !== f || hypot(x - x0, z - z0) > 23
    if (snap) {
      yaw = wanted
      pitch = slope
      rear = far
      bank = rate = 0
      arm = rear
    } else {
      // Limit angular velocity and acceleration during waypoint hand-offs.
      const maxRate = sightseeing || f.mode === 'land' || f.mode === 'park' ? 0.31 : 1.24
      const target = clamp(turn(wanted, yaw) * 1.48, -maxRate, maxRate)
      rate += clamp(target - rate, -dt * 0.83, dt * 0.83)
      yaw += rate * dt
      pitch += clamp((slope - pitch) * (1 - exp(-dt * 1.7)), -dt * 0.18, dt * 0.18)
      rear += (far - rear) * (1 - exp(-dt * 1.3))
      bank += (f.roll * 0.075 - rate * 0.077 - bank) * (1 - exp(-dt * 2.4))
    }
    track = f
    x0 = x
    z0 = z
    const face = yaw + state.yaw,
      a = sin(face),
      b = cos(face)
    const grade = tan(clamp(pitch - state.pitch, 0.044, 0.87))
    let safe = rear
    if (height < 115)
      for (let r = 3.3; r <= rear + 1; r += 1.8) {
        if (clearance(x - a * r, z + b * r, 1) + 2.1 > height + 3.7 + grade * r) {
          safe = min(safe, max(2.85, r - 2.5))
          break
        }
      }
    arm = min(safe, arm + (safe - arm) * (1 - exp(-dt * 2.25)))
    camera.position.set(x - a * arm, height + 3.7 + arm * grade, z + b * arm)
    camera.lookAt(x + 0.93 * a + 1.2 * b, height + 1.78 + 0.052 * arm, z - 0.93 * b + 1.2 * a)
    camera.rotateZ(bank)
  }
}
