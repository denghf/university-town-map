import { hillY, inEastLawn } from './eastHill.js'
// Outdoor vignettes use the same slots, clothing, shadows and instanced
// skin palettes as people on the paths. Coordinates are local game metres.
import * as T from 'three'
import { clamp, lerp, smooth } from '../shared/math.js'
const { PI, sin, cos, hypot, max, sqrt, atan2, abs, round, exp } = Math
const tau = PI * 2
const V = (...a) => new T.Vector3(...a),
  Q = () => new T.Quaternion()
const X = V(1, 0, 0),
  Y = V(0, 1, 0),
  Z = V(0, 0, 1),
  tmp = Q()
const rotate = (axis, t) => tmp.setFromAxisAngle(axis, t)
function set(node, parent, world) {
  node.quaternion.multiplyQuaternions(tmp.copy(parent).invert(), world)
}
const colors = [
  [0xe3e3d9, 0x28394f, 0x393a46],
  [0x527298, 0x29323f, 0x504840],
  [0xa33644, 0x282a34, 0],
  [0x274a40, 0x606785, 0],
  [0xd7a84e, 0x222935, 0x31365c],
  [0xc4899b, 0x405065, 0],
  [0x567064, 0x353e4f, 0x2e3842],
  [0xe56f49, 0x243043, 0],
  [0x305194, 0x1d263f, 0],
  [0xe2e7ea, 0x354563, 0],
  [0xb4c5e2, 0x2b2c38, 0],
  [0x3b343a, 0x756552, 0x645645],
]
const seated = (kind) => kind === 'read' || kind === 'sit'
const sport = (kind) => kind === 'ball' || kind === 'guard'
const propFor = (kind) =>
  kind === 'ball' ? 'ball' : kind === 'read' ? 'book' : kind === 'photo' || kind === 'phone' ? 'phone' : null
function siteList(solid) {
  const list = []
  function add(kind, long, x, z, yaw, palette, opts = {}) {
    const seat = seated(kind),
      block = solid?.at(x, z, seat ? 0.03 : 0.425)
    if (seat ? block !== '座椅' : block) return
    if (!seat && solid?.parked?.(x, z, 0.47, 0)) return
    const [top, pants, bag] = colors[palette],
      n = list.length
    const phase = opts.phase ?? ((n + 1) * 1.713) % tau
    const size = seat ? 0.97 : (long ? 0.926 : 0.976) + 0.026 * cos(n * 2.34)
    const hat = opts.hat ?? false
    const y = seat ? 0.071 : sport(kind) ? 0.071 : 0.057
    list.push({
      activity: kind,
      seat,
      sport: sport(kind),
      x,
      z,
      y,
      px: x,
      pz: z,
      theta: yaw,
      sn: sin(yaw),
      cs: cos(yaw),
      top,
      pants,
      long,
      bag: seat || sport(kind) ? 0 : bag,
      size,
      face: n % 2 ? 0xe8b598 : 0xd79c74,
      shoes: n % 4 === 1 ? 0x242d40 : 0xf1ede4,
      offset: hat ? 0.91 : 3.27,
      phase,
      clock: phase,
      prop: propFor(kind),
      t: 0.26,
      cruise: 0,
      speed: 0,
      len: 0,
      riding: false,
      dodge: 0,
      last: -100,
      reach: 62,
    })
  }
  function bench(x, z, k, bins, kind, long, where, shirt) {
    // Match furniture.js: quarter-turn facing, offset for bins, armrests
    // at +/- 0.776 m and a seat top 0.442 m above the stone plinth.
    const yaw = k * PI * 0.5,
      c = where - (bins ? 0.772 : 0)
    add(kind, long, x + cos(yaw) * c, z - sin(yaw) * c, yaw, shirt)
  }
  function pair(x, z, u, w, first, second, colorA, colorB, swap = false) {
    const yaw = atan2(u - x, w - z)
    add(first, swap, x, z, yaw, colorA, { phase: 2.342 + x * 0.23, hat: first === 'ball' && x < -500 })
    add(second, !swap, u, w, yaw + PI, colorB, { phase: 1.53 + x * 0.23 })
  }
  // Tuanjie Lake. Keep a clear walking gap behind each bench.
  bench(-11, -284, 3, false, 'read', true, 0.277, 5)
  bench(-12, -320, 3, true, 'sit', false, -0.29, 8)
  bench(-12, -320, 3, true, 'read', true, 0.334, 9)
  bench(-11, -373, 3, true, 'read', false, 0.116, 3)
  add('photo', false, -12.46, -287.72, -1.71, 4)
  add('photo', true, -13.49, -365.28, -1.174, 6, { hat: true })
  // Library forecourt, cultural centre, dormitory and canteen courtyards.
  bench(-130, -508, 2, true, 'read', false, 0.08, 10)
  bench(-201, -509, 2, false, 'read', true, 0.132, 2)
  bench(-314, -519, 2, false, 'sit', false, -0.21, 8)
  bench(-420, -541, 0, true, 'read', true, 0.12, 9)
  bench(-459, -643, 1, false, 'sit', true, -0.36, 3)
  bench(-98, -1112, 2, true, 'read', true, 0.019, 10)
  bench(-413, -1095, 0, true, 'sit', false, -0.28, 2)
  bench(-987, -1018, 0, true, 'read', false, 0.086, 8)
  pair(-146.84, -509.63, -148.05, -509.35, 'talk', 'listen', 1, 5)
  pair(-374.3, -505.62, -375.41, -505.27, 'phone', 'talk', 6, 4, true)
  pair(-218.5, -995.91, -219.63, -996.23, 'talk', 'listen', 0, 11, true)
  pair(-357.2, -1082.4, -356.37, -1083.33, 'listen', 'talk', 5, 6)
  pair(-302, -1044, -301, -1043.5, 'talk', 'listen', 4, 8)
  add('photo', true, -276, -1058, 2.06, 5)
  // Warm-up near the sports hall and a player checking a timer.
  add('stretch', false, -731.44, -797.58, 2.54, 7)
  add('phone', true, -730.06, -797.83, -1.87, 10)
  add('stretch', true, -747.59, -800.27, 2.93, 2)
  // Half-court pairs face each other and stay clear of the two stanchions.
  pair(-379.71, -476.13, -378.89, -477.65, 'ball', 'guard', 7, 10)
  pair(-395.57, -464.65, -394.97, -463.19, 'ball', 'guard', 9, 8, true)
  pair(-412.79, -440.42, -414.24, -441.27, 'ball', 'guard', 3, 9)
  pair(-534.45, -563.74, -535.74, -564.61, 'ball', 'guard', 8, 7, true)
  pair(-587.53, -530.61, -586.81, -529.04, 'ball', 'guard', 2, 9)
  pair(-671.28, -566.53, -672.39, -567.81, 'ball', 'guard', 9, 3)
  return list
}
function straighten(v) {
  return Q()
    .setFromAxisAngle(X, atan2(v.z, hypot(v.x, v.y)))
    .multiply(rotate(Z, -atan2(v.x, -v.y)))
}
function limb(rig, s) {
  const b = (k) => rig[k + (s > 0 ? '_l' : '_r')]
  const hip = b('thigh'),
    knee = b('calf'),
    ankle = b('foot')
  const upper = b('upperarm'),
    fore = b('lowerarm'),
    hand = b('hand')
  const hipRest = straighten(knee.position),
    shinRest = straighten(ankle.position)
  const anchor = b('clavicle').position.clone().add(upper.position)
  const thigh = Q(),
    shin = Q(),
    foot = Q(),
    arm = Q(),
    lower = Q(),
    palm = Q()
  const A = fore.position.length(),
    B = hand.position.length()
  const a = fore.position.clone().normalize(),
    b2 = hand.position.clone().normalize()
  const forward = b('middle_01').position.clone().normalize()
  const across = b('pinky_01').position.clone().sub(b('index_01').position).multiplyScalar(s)
  const up = forward.clone().cross(across).normalize()
  across.crossVectors(up, forward)
  const rest = Q()
    .setFromRotationMatrix(new T.Matrix4().makeBasis(across, up, forward))
    .invert()
  const fingers = ['pinky', 'ring', 'middle', 'index'].map((n) => [1, 2, 3].map((i) => b(n + '_0' + i)))
  const start = V(),
    wrist = V(),
    toward = V(),
    pole = V(),
    offset = V(),
    target = V()
  return (kind, torso, chest, pose, look, level, prop) => {
    const seat = seated(kind),
      guard = kind === 'guard',
      basket = kind === 'ball'
    if (seat || basket || guard) {
      const kneeBend = seat ? -1.421 : guard ? -0.49 : -0.252
      const side = seat ? 0.062 : guard ? 0.272 : 0.167
      const forward = seat ? 0.167 : guard ? 0.352 : 0.183
      thigh
        .setFromAxisAngle(X, kneeBend)
        .multiply(rotate(Z, s * side))
        .multiply(hipRest)
      shin
        .setFromAxisAngle(X, forward)
        .multiply(rotate(Z, s * side))
        .multiply(shinRest)
      foot.setFromAxisAngle(Y, s * (seat ? 0.131 : 0.241))
      set(hip, rig.pelvis.quaternion, thigh)
      set(knee, thigh, shin)
      set(ankle, shin, foot)
    }
    let x = 0.193 * s,
      y = 1.032,
      z = 0.126,
      tilt = 1.26,
      yaw = -s * 0.214,
      roll = s * 1.02,
      grip = 0.18
    if (kind === 'read') {
      x = 0.133 * s
      y = prop.y - 0.027
      z = prop.z - 0.077
      tilt = -0.06
      yaw = -s * 0.19
      roll = s * 2.18
      grip = 0.241
    } else if (kind === 'sit') {
      x = 0.148 * s
      y = 0.633
      z = 0.302
      tilt = 0.352
      yaw = -s * 0.389
      roll = s * 0.214
    } else if (kind === 'photo' || kind === 'phone') {
      const camera = kind === 'photo'
      x = prop.x + 0.102 * s
      y = prop.y - (camera ? 0.076 : 0.045)
      z = prop.z - (camera ? 0.041 : 0.058)
      tilt = camera ? -0.843 : -0.389
      yaw = -s * 0.259
      roll = -s * 1.492
      grip = 0.257
    } else if (kind === 'talk' && s < 0) {
      x = s * (0.175 + 0.043 * pose)
      y = 1.126 + 0.144 * pose
      z = 0.342 + 0.046 * look
      tilt = -0.322 + 0.37 * look
      yaw = -s * 0.338
      roll = s * 2.51
      grip = 0.16
    } else if (kind === 'listen' && s > 0) {
      x = 0.221
      y = 1.011
      z = 0.01
      tilt = 0.925
      yaw = -0.821
      roll = 1.034
    } else if (kind === 'stretch') {
      x = s * (0.144 + 0.094 * pose)
      y = 1.848
      z = 0.079 + 0.024 * s
      tilt = -1.278
      yaw = -s * 0.526
      roll = s * 0.571
      grip = 0.104
    } else if (basket && s < 0) {
      x = prop.x + 0.01
      y = max(0.926, prop.y + 0.161)
      z = prop.z - 0.092
      tilt = 0.246 - 0.11 * level
      yaw = -0.342
      roll = -0.014
      grip = 0.132
    } else if (guard || basket) {
      x = s * (guard ? 0.619 : 0.472)
      y = (guard ? 1.274 : 1.048) + 0.092 * pose * s
      z = 0.255
      tilt = guard ? -0.116 : 0.391
      yaw = s * 0.755
      roll = -s * 1.22
    }
    start.copy(anchor).applyQuaternion(torso).add(chest)
    wrist.set(x, y, z)
    toward.subVectors(wrist, start)
    const r = clamp(toward.length(), abs(A - B) + 0.008, A + B - 0.001)
    const k = (A * A - B * B + r * r) / (2 * r)
    toward.normalize()
    pole.set(s * 0.5, -1, kind === 'stretch' ? -0.24 : -0.6)
    offset
      .copy(pole)
      .addScaledVector(toward, -pole.dot(toward))
      .normalize()
      .multiplyScalar(sqrt(max(0, A * A - k * k)))
      .addScaledVector(toward, k)
    arm.setFromUnitVectors(a, target.copy(offset).normalize())
    lower.setFromUnitVectors(b2, target.copy(toward).multiplyScalar(r).sub(offset).normalize())
    set(upper, torso, arm)
    set(fore, arm, lower)
    palm.setFromAxisAngle(Y, yaw).multiply(rotate(X, tilt)).multiply(rotate(Z, roll)).multiply(rest)
    set(hand, lower, palm)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++)
        fingers[i][j].rotation.set(0.025, -s * (grip + 0.044 * (3 - i)), -s * grip * 0.71)
  }
}

// Frames for instancing, cycles per second, torso lean and gaze elevation.
const clips = {
  ball: [22, 1.29, 0.207, 0.107],
  guard: [12, 0.63, 0.227, -0.082],
  stretch: [9, 0.186, -0.052, -0.25],
  talk: [10, 0.39, 0.023, -0.06],
  listen: [5, 0.33, 0.028, 0.074],
  phone: [4, 0.26, 0.087, 0.571],
  photo: [5, 0.177, 0.021, 0.089],
  read: [5, 0.224, 0.174, 0.51],
  sit: [5, 0.124, 0.048, -0.038],
}
function solver(slot) {
  const rig = {},
    model = slot.root.children[0]
  let skeleton
  model.traverse((o) => {
    if (o.isBone) rig[o.name] = o
    if (o.isSkinnedMesh && !skeleton) skeleton = o.skeleton
  })
  const left = limb(rig, 1),
    right = limb(rig, -1)
  const torso = Q(),
    chest = V(),
    v = V(),
    prop = V(),
    rot = Q(),
    unit = V(1, 1, 1),
    matrix = new T.Matrix4()
  const spine = [rig.spine_01, rig.spine_02, rig.spine_03]
  const base = rig.pelvis.position.clone()
  function pose(kind, u, dt) {
    slot.animate(dt, 0, false, undefined, 0)
    const wave = sin(u * tau),
      side = cos(u * tau)
    const [, , lean, gaze] = clips[kind],
      seat = seated(kind),
      dribble = kind === 'ball',
      guard = kind === 'guard'
    const bend = lean + 0.009 * wave + (dribble ? 0.051 * side : 0)
    const look = gaze + (kind === 'listen' ? 0.086 : 0.029) * wave
    const yaw = (kind === 'sit' ? 0.418 : kind === 'photo' ? 0.036 : kind === 'talk' ? 0.117 : 0.06) * side
    const roll = guard ? 0.082 * side : kind === 'stretch' ? 0.079 * wave : 0.013 * side
    rig.pelvis.position.copy(base)
    if (seat) rig.pelvis.position.set(0, 0.559, 0.002)
    if (guard || dribble) rig.pelvis.position.y -= guard ? 0.084 : 0.016
    rig.pelvis.rotation.set(0, 0, 0)
    rig.spine_01.rotation.set(bend * 0.43, 0, roll * 0.52)
    rig.spine_02.rotation.set(bend * 0.31, yaw * 0.13, roll * 0.34)
    rig.spine_03.rotation.set(bend * 0.26, yaw * 0.11, roll * 0.14)
    rig.neck_01.rotation.set(0.32 * look, yaw * 0.26, 0)
    rig.head.rotation.set(0.68 * look, yaw * 0.5, 0.023 * wave)
    torso.copy(rig.pelvis.quaternion)
    chest.copy(rig.pelvis.parent.position).add(rig.pelvis.position)
    for (const bone of spine) {
      chest.add(v.copy(bone.position).applyQuaternion(torso))
      torso.multiply(bone.quaternion)
    }
    const level = 4 * u * (1 - u)
    if (dribble) {
      prop.set(-0.352, 0.119 + 0.866 * level, 0.243)
      rot.setFromAxisAngle(X, tau * u)
    } else if (kind === 'photo' || kind === 'phone') {
      const photo = kind === 'photo'
      prop.set(0.017 * side, (photo ? 1.53 : 1.179) + 0.011 * wave, photo ? 0.413 : 0.342)
      rot.setFromAxisAngle(Y, yaw).multiply(rotate(X, photo ? 0.045 : 0.48))
    } else if (kind === 'read') {
      prop.set(0, 0.811 + 0.013 * wave, 0.356)
      rot.setFromAxisAngle(X, 0.472 + 0.025 * side)
    }
    left(kind, torso, chest, wave, side, level, prop)
    right(kind, torso, chest, wave, side, level, prop)
    return propFor(kind) ? matrix.compose(prop, rot, unit) : null
  }
  return { model, skeleton, pose }
}
// The distant tiers and the animated foreground share the exact same rig,
// clip clock and contact points. Only one additional texture upload at boot.
function bake(slot, skin) {
  const {
    root,
    activity: { model, skeleton, pose },
  } = slot
  const cap = root.getObjectByName('遮阳帽'),
    pack = root.getObjectByName('GDUT · canvas daypack')
  const { palette } = skin,
    { width, height, data } = palette.image,
    stride = width * 4
  const prop = [],
    offset = {}
  let rows = height
  for (const kind in clips) {
    offset[kind] = rows
    rows += clips[kind][0]
  }
  const table = new Float32Array(rows * stride)
  table.set(data)
  const bones = skeleton.boneMatrices.subarray(0, stride)
  model.rotation.y = 0
  for (const kind in clips) {
    const n = clips[kind][0]
    for (let i = 0; i < n; i++) {
      const row = offset[kind] + i
      prop[row] = pose(kind, i / n, 0)?.clone()
      root.updateMatrixWorld(true)
      skeleton.update()
      table.set(bones, row * stride)
      skin.head[row] = cap.matrixWorld.clone()
      skin.chest[row] = pack.matrixWorld.clone()
    }
  }
  model.rotation.y = PI
  slot.animate(0, 0, false, undefined, 0)
  root.updateMatrixWorld(true)
  palette.image = { width, height: rows, data: table }
  palette.needsUpdate = true
  return { prop, offset }
}
function props(batch, tint) {
  const box = (w, h, d, x, y, z, c) => tint(new T.BoxGeometry(w, h, d).translate(x, y, z), c)
  const pages = []
  for (const s of [-1, 1]) {
    const page = (w, h, d, x, y, z, c) => pages.push(box(w, h, d, x * s, y, z, c).rotateZ(s * 0.154))
    page(0.157, 0.005, 0.213, 0.076, -0.014, 0, 0x9f322e)
    page(0.148, 0.021, 0.205, 0.074, 0, 0, 0xfff3d9)
    page(0.104, 0.0015, 0.013, 0.075, 0.0115, 0.061, s > 0 ? 0x398481 : 0xa65a4e)
    for (let j = 0; j < 8; j++)
      page(0.11 - (j % 3) * 0.007, 0.0015, 0.0036, 0.072, 0.0115, 0.041 - j * 0.014, 0x77655a)
  }
  const phone = batch(
    '手机',
    box(0.079, 0.159, 0.011, 0, 0, 0, 0x253748),
    box(0.072, 0.148, 0.002, 0, 0, -0.006, 0x83b7bb),
    box(0.062, 0.041, 0.002, 0, 0.041, -0.008, 0x3e647f),
    box(0.03, 0.035, 0.003, 0.018, 0.055, 0.006, 0x121721),
    box(0.011, 0.011, 0.002, 0.024, 0.064, 0.008, 0x4d6985),
    box(0.011, 0.011, 0.002, 0.012, 0.051, 0.008, 0x4d6985)
  )
  const seam = () => tint(new T.TorusGeometry(0.117, 0.0032, 4, 24), 0x32202a)
  const ball = batch(
    '篮球',
    tint(new T.SphereGeometry(0.118, 18, 12), 0xc95f2c),
    seam(),
    seam().rotateX(PI / 2),
    seam().rotateY(PI / 2),
    seam().rotateY(0.7)
  )
  return { book: batch('读本', ...pages), phone, ball }
}
export function campusLife(solid) {
  const guests = siteList(solid)
  const world = new T.Matrix4(),
    white = new T.Color(0xffffff)
  const shadow = new T.Matrix4()
  let tables, items, shade
  function init(slots, skins, batch, tint, ground) {
    shade = ground
    for (const slot of slots) slot.activity = solver(slot)
    tables = skins.map((skin, i) => bake(slots[i], skin))
    items = props(batch, tint)
  }
  function place(a, base, matrix) {
    const mesh = items[a.prop]
    world.multiplyMatrices(base, matrix)
    mesh.setMatrixAt(mesh.count, world)
    mesh.setColorAt(mesh.count++, white)
    if (a.prop === 'ball' && a.d2 < 26 * 26) {
      const e = world.elements,
        k = 0.42 - 0.205 * e[13]
      shadow.makeScale(k, 1, k).setPosition(e[12], a.y + 0.008, e[14])
      shade.setMatrixAt(shade.count++, shadow)
    }
  }
  function close(a, dt) {
    const { root, activity } = a.slot
    const matrix = activity.pose(a.activity, a.clock, dt)
    root.updateMatrixWorld(true)
    if (a.prop) place(a, activity.model.matrixWorld, matrix)
  }
  function row(a) {
    const n = clips[a.activity][0]
    return tables[+a.long].offset[a.activity] + (round(a.clock * n) % n)
  }
  function far(a, frame, row) {
    if (a.prop) place(a, frame, tables[+a.long].prop[row])
  }
  function advance(a, x, z, time, weather, walking) {
    const dx = x - a.x,
      dz = z - a.z,
      d2 = dx * dx + dz * dz
    if (
      d2 > a.reach * a.reach ||
      weather?.rain?.value ||
      weather?.snow?.value ||
      (weather?.midnight?.value > 0.5 &&
        (inEastLawn(a.x, a.z) || a.sport || a.seat || a.activity === 'stretch'))
    )
      return false
    const dt = clamp(time - a.last, 0, 0.1)
    a.last = time
    // Do not displace seated readers from their benches. On the open paving
    // shift a step to the side and return after the player passes by.
    if (!a.seat && (d2 < 7 || a.dodge)) {
      const d = sqrt(d2),
        step = walking ? 0.94 : 1.67
      const delta = step * (1 - smooth(0.55, walking ? 1.55 : 2.18, d))
      if (delta && !a.dodge) {
        // Hold one perpendicular through a pass, even if the player crosses
        // the actor's original position. Prefer a side-step over stepping back.
        let u = d > 0.001 ? -dz / d : a.cs,
          v = d > 0.001 ? dx / d : -a.sn
        if (u * a.cs - v * a.sn < 0) {
          u = -u
          v = -v
        }
        if (solid.at(a.x + u * step, a.z + v * step, 0.39)) {
          u = -u
          v = -v
        }
        a.ux = u
        a.uz = v
      }
      if (delta || a.dodge) {
        let side = lerp(a.dodge, delta, 1 - exp(-dt * (delta ? 8.7 : 3.6)))
        if (abs(side) < 0.002) side = 0
        const px = a.x + side * a.ux,
          pz = a.z + side * a.uz
        if (!solid.at(px, pz, 0.37) && !solid.parked?.(px, pz, 0.41, 0)) {
          a.px = px
          a.pz = pz
          a.dodge = side
        }
      }
    }
    a.d2 = (x - a.px) ** 2 + (z - a.pz) ** 2
    if (inEastLawn(a.x, a.z)) a.y = hillY(a.px, a.pz) + 0.057
    a.clock = (time * clips[a.activity][1] + a.phase / tau) % 1
    if (a.clock < 0) a.clock++
    return true
  }
  return { guests, init, advance, row, far, close }
}
