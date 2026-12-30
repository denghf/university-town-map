import { lerp } from '../shared/math.js'

const arc = (turn) => Math.atan2(Math.sin(turn), Math.cos(turn))
const suspension = [
  'heave',
  'pitch',
  'roll',
  'leftAngle',
  'rightAngle',
  'yawRate',
  'lateral',
  'frontSpin',
  'rearSpin',
  'frontLoad',
  'ay',
]

// Only vehicle and camera presentation read these reusable overlays. Physics,
// goals, odometry, pedestrian origins and game saves still see the real state.
export function createDrivePose(s) {
  const pose = Object.create(s)
  const previous = {},
    priorSuspension = {}
  let valid = false,
    chassis,
    visual,
    yawStep,
    pitchStep,
    walkTurn
  function enabled() {
    return !s.flight && !s.room
  }
  function reset() {
    valid = false
  }
  function beforeStep() {
    valid = enabled()
    if (!valid) return
    previous.x = s.x
    previous.z = s.z
    previous.alt = s.alt
    previous.angle = s.angle
    previous.body = s.body
    previous.cam = s.cam
    previous.vehicle = s.vehicle
    previous.walking = s.walking
    previous.speed = s.speed
    previous.steer = s.steer
    previous.pitch = s.pitch
    previous.yaw = s.yaw
    previous.jump = s.jumpHeight || 0
    if (chassis !== s.chassis) {
      chassis = s.chassis
      visual = chassis && Object.create(chassis)
    }
    if (!s.walking && chassis) for (const k of suspension) priorSuspension[k] = chassis[k]
  }
  function afterStep() {
    if (!valid) return
    // Only time-sample fixed changes from keys and auto-centering. A pointer
    // event between ticks (also on a zero-step frame) must be visible now.
    yawStep = arc(s.yaw - previous.yaw)
    pitchStep = s.pitch - previous.pitch
    walkTurn = s.walking ? arc(s.angle - previous.angle) : 0
  }
  function sample(alpha, cut) {
    const p = previous
    if (
      !valid ||
      cut ||
      !(alpha >= 0 && alpha < 1) ||
      !enabled() ||
      p.cam !== s.cam ||
      p.vehicle !== s.vehicle ||
      p.walking !== s.walking ||
      chassis !== s.chassis ||
      (s.x - p.x) ** 2 + (s.z - p.z) ** 2 + (s.alt - p.alt) ** 2 > 1
    ) {
      reset()
      return s
    }
    pose.x = lerp(p.x, s.x, alpha)
    pose.z = lerp(p.z, s.z, alpha)
    pose.yaw = s.yaw - (1 - alpha) * (yawStep || 0)
    pose.pitch = s.pitch - (1 - alpha) * (pitchStep || 0)
    pose.speed = lerp(p.speed, s.speed, alpha)
    pose.steer = lerp(p.steer || 0, s.steer || 0, alpha)
    pose.chassis = chassis
    if (s.walking) {
      // Feet use the real tread height. The outdoor stair profile places the
      // hips and eyes on the continuous grade at these rendered coordinates.
      pose.alt = s.alt
      pose.angle = s.angle - (1 - alpha) * (walkTurn || 0)
      pose.body = p.body + alpha * arc(s.body - p.body)
      pose.jumpHeight = lerp(p.jump, s.jumpHeight || 0, alpha)
    } else {
      pose.alt = lerp(p.alt, s.alt, alpha)
      pose.angle = p.angle + alpha * arc(s.angle - p.angle)
      if (chassis) {
        for (const k of suspension) visual[k] = lerp(priorSuspension[k], chassis[k], alpha)
        pose.chassis = visual
      }
    }
    return pose
  }
  return { beforeStep, afterStep, sample, reset }
}
