import * as T from 'three'
import { clamp, smooth } from './shared/math.js'
const { cos, sin, abs, PI, sqrt, max, exp, atan2 } = Math
const v = (...a) => new T.Vector3(...a),
  q = () => new T.Quaternion()
const X = v(1, 0, 0),
  Y = v(0, 1, 0)
export const cycle = {
  grip: 0.207,
  barY: 1.108,
  barZ: 0.402,
  seatZ: -0.185,
  crankY: 0.334,
  crankZ: -0.055,
  pedalX: 0.139,
  throw: 0.153,
  radius: 0.322,
}
const temp = q()
const turn = (axis, a) => temp.setFromAxisAngle(axis, a)
function orient(bone, parent, desired) {
  bone.quaternion.multiplyQuaternions(temp.copy(parent).invert(), desired)
}
// Solve each pair in the common bicycle frame. The rest axes come from the
// particular skeleton, including the different arm lengths of both riders.
function joint(first, second, end, pole) {
  const a = second.position.length(),
    b = end.position.length()
  const d1 = second.position.clone().normalize(),
    d2 = end.position.clone().normalize()
  const axis = v(),
    elbow = v(),
    target = v(),
    u = q(),
    l = q()
  return (parent, origin, to, rotation) => {
    axis.subVectors(to, origin)
    const r = clamp(axis.length(), abs(a - b) + 0.001, a + b - 0.0001)
    axis.normalize()
    const k = (a * a - b * b + r * r) / (2 * r)
    elbow
      .copy(pole)
      .addScaledVector(axis, -pole.dot(axis))
      .normalize()
      .multiplyScalar(sqrt(max(0, a * a - k * k)))
      .addScaledVector(axis, k)
    u.setFromUnitVectors(d1, target.copy(elbow).normalize())
    l.setFromUnitVectors(d2, target.copy(axis).multiplyScalar(r).sub(elbow).normalize())
    orient(first, parent, u)
    orient(second, u, l)
    orient(end, l, rotation)
  }
}
function side(rig, s, female) {
  const b = (name) => rig[name + (s > 0 ? '_l' : '_r')]
  const thigh = b('thigh'),
    knee = b('calf'),
    ankle = b('foot')
  const upper = b('upperarm'),
    elbow = b('lowerarm'),
    wrist = b('hand')
  const leg = joint(thigh, knee, ankle, v(s * 0.098, 0.08, 1))
  const arm = joint(upper, elbow, wrist, v(s * 0.358, -1, -0.54))
  const shoulders = b('clavicle').position.clone().add(upper.position)
  const forward = b('middle_01').position.clone().normalize()
  const across = b('pinky_01').position.clone().sub(b('index_01').position).multiplyScalar(s)
  const up = forward.clone().cross(across).normalize()
  across.normalize()
  forward.crossVectors(across, up)
  const palm = q()
    .setFromRotationMatrix(new T.Matrix4().makeBasis(across, up, forward))
    .invert()
  const grip = q().setFromAxisAngle(X, 0.293)
  const handle = v(s * cycle.grip, cycle.barY, cycle.barZ)
  const reach = handle.clone().sub(v(-s * 0.031, -0.035, female ? 0.08 : 0.092).applyQuaternion(grip))
  palm.premultiply(grip)
  const fingers = ['index', 'middle', 'ring', 'pinky'].map((key) => [1, 2, 3].map((j) => b(key + '_0' + j)))
  const thumb = b('thumb_01')
  const start = v(),
    goal = v(),
    contact = v(0, female ? -0.084 : -0.087, 0.112),
    shoe = q()
  return (torso, origin, chest, phase) => {
    const crank = phase + (s > 0 ? PI : 0)
    const pitch = 0.071 - 0.112 * sin(crank) - 0.036 * cos(crank)
    shoe.setFromAxisAngle(Y, s * 0.046).multiply(turn(X, pitch))
    start.copy(thigh.position).applyQuaternion(rig.pelvis.quaternion).add(origin)
    // The forefoot rests on the pedal's upper edge, not at its spindle.
    goal.copy(contact).applyQuaternion(shoe).negate()
    goal.x += s * cycle.pedalX
    goal.y += cycle.crankY + cycle.throw * sin(crank) + (female ? 0.026 : 0.023)
    goal.z += cycle.crankZ + cycle.throw * cos(crank)
    leg(rig.pelvis.quaternion, start, goal, shoe)
    start.copy(shoulders).applyQuaternion(torso).add(chest)
    arm(torso, start, reach, palm)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++)
        fingers[i][j].quaternion.setFromAxisAngle(
          across,
          j === 0 ? 0.618 + 0.018 * i : j === 1 ? (i === 3 ? 0.124 : i === 0 ? 0.437 : 0.558) : 0.662
        )
    thumb.quaternion.setFromAxisAngle(up, s * (female ? -0.066 : 0.084))
  }
}
export function cyclist(rig, female) {
  const l = side(rig, 1, female),
    r = side(rig, -1, female)
  const spine = [rig.spine_01, rig.spine_02, rig.spine_03],
    torso = q(),
    base = v(),
    chest = v(),
    offset = v()
  return (phase, t) => {
    const push = cos(phase)
    base.set(0.006 * push, 0.955, cycle.seatZ + 0.001)
    rig.pelvis.position.copy(base).sub(rig.pelvis.parent.position)
    rig.pelvis.rotation.set(0.108, 0, 0.018 * push)
    rig.spine_01.rotation.set(0.157, 0, 0)
    rig.spine_02.rotation.set(0.093 + 0.005 * sin(2.53 * t), 0.016 * push, 0)
    rig.spine_03.rotation.set(0.068, -0.013 * push, -0.034 * push)
    rig.neck_01.rotation.set(-0.185, 0, 0)
    rig.head.rotation.set(-0.144 + 0.012 * sin(t * 1.47), 0.088 * sin(t * 0.94), 0.007 * push)
    chest.copy(base)
    torso.copy(rig.pelvis.quaternion)
    for (const bone of spine) {
      chest.add(offset.copy(bone.position).applyQuaternion(torso))
      torso.multiply(bone.quaternion)
    }
    l(torso, base, chest, phase)
    r(torso, base, chest, phase)
  }
}

// Visuals only. Follow the existing path solver's travelled distance;
// decelerating, turning and periodic coasting disengage the freewheel.
export function spin(a, time, yaw) {
  const dt = time - a.crankTime
  const reset = !(dt >= 0 && dt < 0.32)
  const dist = reset ? 0 : (a.route - a.meter + 2 * a.len) % (2 * a.len)
  const turn = reset ? 0 : atan2(sin(yaw - a.bar), cos(yaw - a.bar))
  a.bar = yaw
  a.crankTime = time
  a.meter = a.route
  const phase = (time + a.offset * 2) % 6.85
  const coasting = 1 - smooth(0.025, 0.338, phase) * (1 - smooth(5.08, 5.51, phase))
  const load = a.speed < a.cruise * 0.974 || abs(a.dodge) > 0.14 || abs(turn) > dt * 0.37 ? 0 : 1 - coasting
  const rate = 1 - exp(-dt * 7.2)
  a.lean = reset
    ? 0
    : a.lean + (clamp((-turn / max(0.008, dt)) * a.speed * 0.058, -0.127, 0.127) - a.lean) * rate
  a.drive = reset ? load : a.drive + (load - a.drive) * rate
  a.roll = reset ? a.route / cycle.radius : (a.roll + dist / cycle.radius) % (2 * PI)
  a.crank = (((reset ? -a.phase : a.crank - dist * 1.414 * a.drive) % (2 * PI)) + 2 * PI) % (2 * PI)
  return a.crank
}
