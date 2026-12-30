// The dry crowd has no umbrella meshes or extra pose textures. Both are
// allocated lazily on the first exposed pedestrian in a shower.
import * as T from 'three'
import { roofExposure } from '../sysu/cover.js'
const { sin, cos, PI, min, max, sqrt } = Math
const V = (...xyz) => new T.Vector3(...xyz)
const axisX = V(1, 0, 0),
  axisY = V(0, 1, 0)
const colors = [
  0x34435e, 0x4f7f96, 0xbb4a54, 0xf3cc76, 0x8b81aa, 0x4c867c, 0xc0848b, 0xe9dfc7, 0x44565a, 0x83afca,
  0x455992,
].map((c) => new T.Color(c))

// Sample the same R8 overhead mask used by the rain shader. Use a band of
// hysteresis at roof edges so feet straddling a drip line don't flicker.
function outdoors(cover, a) {
  if (a.riding) return false
  if (a.east) return roofExposure(cover, a.px, a.pz, a.y ?? 0) > (a.uncovered ? 0.34 : 0.63)
  const x = a.px + 1379.5,
    z = a.pz + 1379.5
  if (!cover || x < 0 || z < 0 || x >= 2047 || z >= 1535) return true
  const i = x | 0,
    j = z | 0,
    n = j * 2048 + i,
    u = x - i,
    v = z - j
  const k = cover[n] * (1 - u) + cover[n + 1] * u,
    l = cover[n + 2048] * (1 - u) + cover[n + 2049] * u
  return k + (l - k) * v < (a.uncovered ? 168 : 95)
}

// Right palm in the skin's +Z rest frame. The index-to-pinky span follows
// the staff, while the knuckle direction is slightly turned in towards the
// sternum. A two-link solve keeps the shoulder and wrist lengths unchanged.
function arm(slot) {
  const rig = {},
    model = slot.root.children[0]
  model.traverse((o) => {
    if (o.isBone) rig[o.name] = o
  })
  const { upperarm_r: upper, lowerarm_r: elbow, hand_r: hand, thumb_01_r: thumb } = rig
  const aim1 = elbow.position.clone().normalize(),
    aim2 = hand.position.clone().normalize()
  const L1 = elbow.position.length(),
    L2 = hand.position.length()
  const fingers = ['index', 'middle', 'ring', 'pinky'].map((k) =>
    [1, 2, 3].map((i) => rig[k + '_0' + i + '_r'])
  )
  const forward = rig.middle_01_r.position.clone().normalize()
  const across = rig.index_01_r.position.clone().sub(rig.pinky_01_r.position)
  const inward = across.clone().cross(forward).normalize()
  across.crossVectors(forward, inward)
  const rest = new T.Quaternion()
    .setFromRotationMatrix(new T.Matrix4().makeBasis(inward, across, forward))
    .invert()
  const torso = new T.Quaternion(),
    armQ = new T.Quaternion(),
    fore = new T.Quaternion(),
    palm = new T.Quaternion()
  const origin = V(),
    wrist = V(),
    dir = V(),
    pole = V(),
    off = V(),
    tmp = V(),
    one = V(1, 1, 1)
  const inv = new T.Quaternion(),
    turn = new T.Quaternion(),
    grip = new T.Quaternion(),
    tip = new T.Quaternion()
  const set = (node, parent, goal) => node.quaternion.multiplyQuaternions(inv.copy(parent).invert(), goal)
  const matrix = new T.Matrix4(),
    chain = [rig.spine_01, rig.spine_02, rig.spine_03, rig.clavicle_r, upper]
  function solve(phase, stride, bias, t) {
    const sway = sin(phase) * stride,
      bob = cos(phase * 2) * stride
    const breath = sin(t * 2.37),
      lean = sin(t * 1.37)
    // Accumulate in model space so the same solution also works for a
    // scaled, yawed student or a reusable row of the crowd skin texture.
    origin.copy(rig.pelvis.parent.position).add(rig.pelvis.position)
    torso.copy(rig.pelvis.quaternion)
    for (const node of chain) {
      origin.add(tmp.copy(node.position).applyQuaternion(torso))
      if (node !== upper) torso.multiply(node.quaternion)
    }
    wrist.set(-0.219 + 0.017 * sway, 1.214 - 0.024 * bob + 0.011 * breath, 0.288 + 0.014 * sway)
    dir.subVectors(wrist, origin)
    const r = min(dir.length(), L1 + L2 - 0.001),
      proj = (L1 * L1 - L2 * L2 + r * r) / (2 * r)
    dir.normalize()
    pole.set(-0.438, -0.87, -0.58)
    pole.addScaledVector(dir, -pole.dot(dir)).normalize()
    off
      .copy(dir)
      .multiplyScalar(proj)
      .addScaledVector(pole, sqrt(max(0, L1 * L1 - proj * proj)))
    armQ.setFromUnitVectors(aim1, tmp.copy(off).normalize())
    fore.setFromUnitVectors(aim2, tmp.copy(dir).multiplyScalar(r).sub(off).normalize())
    set(upper, torso, armQ)
    set(elbow, armQ, fore)
    tip.setFromEuler(
      turnEuler.set(
        -0.117 + 0.018 * bob + 0.016 * breath,
        0.012 * sway,
        -0.129 + 0.021 * sway + 0.027 * lean - bias * 0.126,
        'YXZ'
      )
    )
    grip.copy(tip).multiply(turn.setFromAxisAngle(axisY, 0.395))
    palm.copy(grip).multiply(rest)
    set(hand, fore, palm)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++)
        fingers[i][j].quaternion.setFromAxisAngle(
          across,
          j === 0 ? 0.723 + 0.039 * i : j === 1 ? 1.218 : 0.655
        )
    thumb.quaternion.setFromAxisAngle(inward, 0.568)
    // The staff runs through the curled fingers, not through the wrist joint.
    tmp
      .set(0.032, 0.003, slot.female ? 0.093 : 0.103)
      .applyQuaternion(grip)
      .add(wrist)
    return matrix.compose(tmp, tip, one)
  }
  solve.thumb = thumb
  return solve
}
const turnEuler = new T.Euler()

// Curved panels, taut seams, a bound hem and an independently shaded lining.
// The reverse winding uses the existing single-sided crowd shader for both
// faces, including the underside that is visible from a car.
function canopy(close) {
  const pos = [],
    shade = [],
    index = []
  function point(x, y, z, l) {
    pos.push(x, y, z)
    shade.push(l, l, l)
    return pos.length / 3 - 1
  }
  function rod(a, b, r, l, segments = 4) {
    const v = b.clone().sub(a).normalize()
    const u = v
      .clone()
      .cross(Math.abs(v.y) > 0.87 ? axisX : axisY)
      .normalize()
    const w = v.clone().cross(u),
      first = pos.length / 3
    for (let i = 0; i < segments; i++) {
      const angle = (i * 2 * PI) / segments
      const n = u
        .clone()
        .multiplyScalar(r * cos(angle))
        .addScaledVector(w, r * sin(angle))
      const light = l * (0.79 + 0.21 * cos(angle))
      for (const p of [a, b]) point(p.x + n.x, p.y + n.y, p.z + n.z, light)
      const j = first + 2 * i,
        k = first + 2 * ((i + 1) % segments)
      index.push(j, k, k + 1, j, k + 1, j + 1)
    }
  }
  const radii = close ? [0.0, 0.31, 0.57, 0.77, 0.907, 0.951, 0.966, 0.991, 1] : [0.0, 0.52, 0.87, 0.97, 1]
  const steps = close ? 5 : 2
  function skin(i, r, t) {
    const a = (PI * (i + t)) / 4,
      s = sin(PI * t),
      d = 0.568 * r * (1 - 0.049 * s * r * r)
    return V(d * cos(a), 0.887 - 0.235 * r ** 2.33 + 0.032 * s * r ** 3, d * sin(a))
  }
  for (let i = 0; i < 8; i++) {
    for (let face = 0; face < 2; face++) {
      const tint = face ? 0.38 : 0.88 + 0.068 * cos(i * PI)
      for (const r of radii)
        for (let j = 0; j <= steps; j++) {
          const p = skin(i, r, j / steps)
          const dye =
            r === 1
              ? 0.224
              : r === 0.966
                ? 1.72
                : r === 0.991
                  ? 0.442
                  : tint * (j === 0 || j === steps ? 0.91 : 1.09)
          point(p.x, p.y, p.z, dye)
          if (j === 0 || !r) continue
          const c = pos.length / 3 - 1,
            b = c - 1 - steps,
            a = b - 1,
            d = c - 1
          if (face === 0) {
            if (r !== radii[1]) index.push(a, b, d)
            index.push(b, c, d)
          } else {
            if (r !== radii[1]) index.push(a, d, b)
            index.push(b, d, c)
          }
        }
    }
    if (close) {
      const tip = skin(i, 1.016, 0),
        mid = skin(i, 0.57, 0)
      mid.y -= 0.012
      tip.y -= 0.004
      rod(V(0, 0.605, 0), mid, 0.0033, 0.13)
      rod(V(0, 0.868, 0), mid, 0.0035, 0.14)
      rod(mid, tip, 0.0033, 0.115)
      rod(skin(i, 0.978, 0), tip, 0.006, 0.14, 5)
    }
  }
  rod(V(0, -0.09, 0), V(0, 0.917, 0), 0.007, 0.34, close ? 8 : 4)
  rod(V(0, -0.104, 0), V(0, 0.076, 0), 0.016, 0.109, close ? 10 : 4)
  if (close) {
    rod(V(0, 0.587, 0), V(0, 0.646, 0), 0.014, 0.098, 7)
    rod(V(0, 0.061, 0), V(0, 0.076, 0), 0.017, 0.68, 10)
    rod(V(0, 0.882, 0), V(0, 0.916, 0), 0.016, 0.166, 7)
    const first = pos.length / 3
    for (let i = 0; i <= 12; i++) {
      const a = (PI * i) / 12
      for (let k = 0; k < 10; k++) {
        const b = (PI * k) / 5,
          d = 0.036 + 0.015 * cos(b)
        point(0.015 * sin(b), -0.104 - d * sin(a), d * cos(a) - 0.036, 0.115)
        if (!i) continue
        const j = first + i * 10 + k,
          l = first + i * 10 + ((k + 1) % 10)
        index.push(j - 10, j, l, l, l - 10, j - 10)
      }
    }
    const cap = point(0, -0.1, -0.072, 0.11)
    for (let i = 0; i < 10; i++) index.push(first + 120 + i, cap, first + 120 + ((i + 1) % 10))
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(shade, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

// Extend the same pose texture once, on demand. The original rows continue
// to drive cyclists, covered pedestrians, chest and hat attachments. No new
// shader or draw call is required for the rain variant of the crowd.
function wetSkin(slot, dry, grasp) {
  const { root, animate } = slot,
    model = root.children[0]
  let skeleton
  model.traverse((o) => {
    if (o.isSkinnedMesh && !skeleton) skeleton = o.skeleton
  })
  const { palette, frames } = dry,
    offset = palette.image.height,
    stride = palette.image.width * 4
  const rows = offset + frames + 1,
    table = new Float32Array(rows * stride)
  table.set(palette.image.data)
  // The first on-screen skinned draw may have padded boneMatrices for a
  // square bone texture. Copy only the active joints into each short row.
  const bones = skeleton.boneMatrices.subarray(0, stride)
  const hand = [],
    rot = root.quaternion.clone(),
    pos = root.position.clone(),
    scale = root.scale.clone()
  root.position.set(0, 0, 0)
  root.quaternion.identity()
  root.scale.setScalar(1)
  model.rotation.y = 0
  for (let row = 0; row <= frames; row++) {
    const phase = (row * 2 * PI) / frames,
      walk = +(row !== frames)
    animate(0, 1.347 * walk, false, undefined, phase)
    hand.push(grasp(phase, walk, 0, 0).clone())
    root.updateMatrixWorld(true)
    skeleton.update()
    table.set(bones, (row + offset) * stride)
  }
  grasp.thumb.quaternion.identity()
  model.rotation.y = PI
  root.position.copy(pos)
  root.quaternion.copy(rot)
  root.scale.copy(scale)
  // Free the immutable WebGL allocation before the first resize. Preserve
  // this texture object so both the existing colour and depth uniforms see it.
  palette.dispose()
  palette.image = { data: table, width: stride / 4, height: rows }
  palette.needsUpdate = true
  return { hand, offset }
}

export function umbrellas(scene, data, skins, slots, capacity, mat) {
  const rig = new Map(),
    held = [],
    wet = [],
    props = []
  const transform = new T.Matrix4(),
    tilt = new T.Matrix4()
  function solver(slot) {
    if (!rig.has(slot)) rig.set(slot, arm(slot))
    return rig.get(slot)
  }
  function prop(tier) {
    const m = new T.InstancedMesh(canopy(!tier), mat, capacity)
    m.frustumCulled = false
    m.castShadow = m.receiveShadow = true
    m.name = '校园行人 · 雨伞' + (tier ? '远景' : '近景')
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.setColorAt(0, colors[0])
    m.instanceColor.setUsage(T.DynamicDrawUsage)
    m.visible = false
    m.count = 0
    scene.add(m)
    return m
  }
  function carry(a, base, handle, bias = 0) {
    const tier = +(a.d2 > 22 * 22)
    const mesh = (props[tier] ??= prop(tier))
    transform.multiplyMatrices(base, handle)
    if (bias) transform.multiply(tilt.makeRotationZ(-bias * 0.126))
    mesh.setMatrixAt(mesh.count, transform)
    mesh.setColorAt(mesh.count++, colors[Math.floor(a.offset * 7) % colors.length])
  }
  function clear() {
    for (const thumb of held) thumb.quaternion.identity()
    held.length = 0
    for (const m of props)
      if (m) {
        m.visible = false
        m.count = 0
      }
  }
  function start(visible) {
    clear()
    const cover = data.weather.cover?.value?.image?.data
    for (const a of visible) {
      a.uncovered = outdoors(cover, a)
      if (!a.uncovered || a.slot) continue
      const j = +a.long
      wet[j] ??= wetSkin(slots[j], skins[j], solver(slots[j]))
    }
  }
  function close(a, time, bias) {
    const slot = a.slot,
      model = slot.root.children[0]
    const grasp = solver(slot)
    held.push(grasp.thumb)
    const handle = grasp(a.phase, min(1, a.speed / 0.86), bias, time + a.offset)
    slot.root.updateMatrixWorld(true)
    carry(a, model.matrixWorld, handle)
  }
  function far(a, base, row, bias) {
    const skin = wet[+a.long]
    carry(a, base, skin.hand[row], bias)
    return row + skin.offset
  }
  function finish() {
    for (const m of props)
      if (m && m.count) {
        skins[0].flush(m)
        m.instanceColor.clearUpdateRanges()
        m.instanceColor.addUpdateRange(0, m.count * 3)
        m.instanceColor.needsUpdate = true
      }
  }
  return { start, close, far, finish, clear }
}
