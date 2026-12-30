// The existing student is rigged facing +Z. Its enclosing group faces the
// vehicle's -Z axis; limb targets below are solved in the skeleton's space.
import * as T from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { glazing } from './rendering/vehicleFinish.js'
import { specs } from './fleet-models.js'
import { clamp } from './shared/math.js'
const { sin, cos, abs, max, min, sqrt, PI } = Math
const vec = () => new T.Vector3(),
  quat = () => new T.Quaternion()
const eyeHeight = [1.51, 1.205, 1.344, 1.205, 1.625, 1.217]
const eyeDepth = [0.089, -0.145, -0.162, -0.095, -0.09, -0.117]

// Only index buffers change. Attribute arrays remain shared with the original
// templates. The renderer can discard the hidden legs and backpack altogether.
function subset(g, indices) {
  const out = new T.BufferGeometry()
  for (const k in g.attributes) out.setAttribute(k, g.attributes[k])
  out.setIndex(indices)
  return out
}
function crop(g, test) {
  const out = [],
    idx = g.index.array,
    p = g.attributes.position
  for (let i = 0; i < idx.length; i += 3) {
    const k = idx[i]
    if (test(p.getX(k), p.getY(k), p.getZ(k))) out.push(k, idx[i + 1], idx[i + 2])
  }
  return subset(g, out)
}

// A narrow, unbranded sports watch gives the near wrist a clear edge and
// conveys the forearm rotation. Strap, bezel and face share one draw call.
function sportWatch() {
  const parts = [],
    tint = new T.Color()
  function add(shape, color) {
    const g = shape.index ? shape.toNonIndexed() : shape
    const rgb = new Float32Array(g.attributes.position.count * 3)
    tint.setHex(color)
    for (let i = 0; i < rgb.length; i += 3) tint.toArray(rgb, i)
    g.setAttribute('color', new T.BufferAttribute(rgb, 3))
    parts.push(g)
  }
  add(
    new T.CylinderGeometry(0.036, 0.034, 0.024, 32, 1, true).rotateX(PI * 0.5).scale(1.015, 0.94, 1),
    0x15191b
  )
  for (const s of [-1, 1]) {
    add(new T.TorusGeometry(0.035, 0.0015, 6, 32).scale(1.015, 0.94, 1).translate(0, 0, 0.011 * s), 0x22272a)
    add(new RoundedBoxGeometry(0.013, 0.008, 0.026, 1, 0.0014).translate(0.021 * s, 0.028, 0), 0x25282a)
  }
  add(new T.CylinderGeometry(0.022, 0.021, 0.009, 40).translate(0, 0.036, 0), 0x44494e)
  add(new T.CylinderGeometry(0.0206, 0.0206, 0.002, 40).translate(0, 0.041, 0), 0x0b1318)
  for (let n = 0; n < 12; n++) {
    const angle = (n * PI) / 6
    add(
      new T.BoxGeometry(0.0009, 0.001, n % 3 ? 0.0014 : 0.0033).translate(0, 0.042, 0.017).rotateY(angle),
      0xcbd0d1
    )
  }
  for (const [angle, l, col] of [
    [-0.87, 0.009, 0xe1e6e7],
    [1.17, 0.014, 0xc1c8ca],
    [3.2, 0.016, 0xf67847],
  ]) {
    add(new T.BoxGeometry(0.0013, 0.001, l).translate(0, 0.0425, l * 0.5).rotateY(angle), col)
  }
  const watch = new T.Mesh(
    mergeGeometries(parts),
    new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.26, roughness: 0.44, side: T.DoubleSide })
  )
  watch.name = '腕表'
  return watch
}

function arm(rig, side, watch) {
  const joint = (k) => rig[k + (side === 1 ? '_l' : '_r')]
  const upper = joint('upperarm'),
    lower = joint('lowerarm'),
    hand = joint('hand')
  const A = lower.position.length(),
    B = hand.position.length()
  const ua = lower.position.clone().normalize(),
    fa = hand.position.clone().normalize()
  const fingers = ['index', 'middle', 'ring', 'pinky'].map((f) => [1, 2, 3].map((i) => joint(f + '_0' + i)))
  const palm = fingers[1][0].position.clone(),
    reach = palm.length()
  const forward = palm.normalize(),
    up = fingers[0][0].position.clone().sub(fingers[3][0].position)
  const across = vec().crossVectors(up, forward).normalize()
  up.crossVectors(forward, across).normalize()
  const handRest = quat()
    .setFromRotationMatrix(new T.Matrix4().makeBasis(across, up, forward))
    .invert()
  const armQ = quat(),
    foreQ = quat(),
    handQ = quat(),
    inv = quat()
  const tangent = vec(),
    normal = vec(),
    out = vec(),
    cross = vec(),
    wrist = vec(),
    axis = vec(),
    offset = vec(),
    elbow = vec()
  const matrix = new T.Matrix4(),
    shoulder = vec()
  // Shoulder in the rest skeleton with the seated spine.
  const parent = upper.parent
  let node = upper
  while (node && node.isBone) {
    shoulder.applyQuaternion(node.quaternion).add(node.position)
    node = node.parent
  }
  const shoulderQ = quat(),
    home = upper.position.clone(),
    advance = vec()
  node = parent
  while (node && node.isBone) {
    shoulderQ.premultiply(node.quaternion)
    node = node.parent
  }
  // Advance each phalanx around a circular cross-section. Smaller fingers
  // wrap a shorter arc; each rest offset already includes its natural splay.
  for (const finger of fingers) {
    const base = finger[0].position
    const along = base.dot(forward) - reach + 0.023
    let a = Math.atan2(along, 0.031 + side * base.dot(across))
    const parentQ = quat(),
      goal = quat(),
      dir = vec()
    for (let n = 0; n < 3; n++) {
      const rest = finger[min(2, n + 1)].position
      const arc = 2 * Math.asin((rest.length() * (n === 2 ? 0.79 : 1)) / 0.065)
      const phi = a + arc * 0.5
      dir
        .copy(forward)
        .multiplyScalar(cos(phi))
        .addScaledVector(across, -side * sin(phi))
      goal.setFromUnitVectors(rest.clone().normalize(), dir)
      finger[n].quaternion.multiplyQuaternions(inv.copy(parentQ).invert(), goal)
      parentQ.copy(goal)
      a += arc
    }
  }
  joint('thumb_01').rotation.set(0.22, side * 0.044, -side * 0.26)
  joint('thumb_02').rotation.set(0.37, side * 0.21, -side * 0.22)
  joint('thumb_03').rotation.set(0.49, side * 0.16, side * 0.04)
  return (wheel, pitch, r, grip, turn) => {
    // The inside hand feeds the wheel at large lock instead of crossing arms.
    const angle = grip + clamp(side * turn, -1.03, 0.76)
    const c = cos(angle),
      s = sin(angle),
      cp = cos(pitch),
      sp = sin(pitch)
    tangent.set(-side * s, c * cp, c * sp)
    normal.set(0, -sp, cp)
    out.set(side * c, s * cp, s * sp)
    // Roll the palm over the rim. The knuckles lead the wrist, especially
    // at the top of a turn; a flat wrist here would point sharply downwards.
    const tilt = 0.43 + 0.16 * max(0, s)
    normal.multiplyScalar(cos(tilt)).addScaledVector(out, sin(tilt))
    cross.crossVectors(tangent, normal)
    handQ.setFromRotationMatrix(matrix.makeBasis(cross, tangent, normal)).multiply(handRest)
    wrist
      .copy(wheel)
      .addScaledVector(out, r)
      .addScaledVector(cross, 0.031 * side)
      .addScaledVector(normal, 0.023 - reach)
    axis.subVectors(wrist, shoulder)
    const distance = axis.length(),
      d = clamp(distance, 0.075, A + B - 0.0001)
    axis.normalize()
    // Protract the shoulder as the hand reaches the top of the rim.
    advance
      .copy(axis)
      .multiplyScalar(distance - d)
      .applyQuaternion(inv.copy(shoulderQ).invert())
    upper.position.copy(home).add(advance)
    const along = (d * d + A * A - B * B) / (2 * d)
    offset.set(side * 0.44, -1, 0.01)
    offset.addScaledVector(axis, -offset.dot(axis)).normalize()
    elbow
      .copy(axis)
      .multiplyScalar(along)
      .addScaledVector(offset, sqrt(max(0, A * A - along * along)))
    armQ.setFromUnitVectors(ua, elbow.normalize())
    foreQ.setFromUnitVectors(fa, axis.multiplyScalar(d).addScaledVector(elbow, -A).normalize())
    if (watch?.visible) {
      watch.position.copy(wrist).addScaledVector(axis, -0.045)
      offset.copy(cross).addScaledVector(tangent, 0.52)
      offset.addScaledVector(axis, -offset.dot(axis)).normalize()
      elbow.crossVectors(offset, axis)
      watch.quaternion.setFromRotationMatrix(matrix.makeBasis(elbow, offset, axis))
    }
    upper.quaternion.multiplyQuaternions(inv.copy(shoulderQ).invert(), armQ)
    lower.quaternion.multiplyQuaternions(inv.copy(armQ).invert(), foreQ)
    hand.quaternion.multiplyQuaternions(inv.copy(foreQ).invert(), handQ)
  }
}
function occupant(hero) {
  const model = clone(hero.root.children[0]),
    rig = {},
    parts = []
  let arms, skin, upper, skeleton
  model.name = '驾驶员 · 学生'
  model.traverse((o) => {
    if (o.isBone) {
      rig[o.name] = o
      o.rotation.set(0, 0, 0)
    }
    if (!o.isMesh) return
    o.visible = false
    o.castShadow = o.receiveShadow = false
    const m = o.material.name
    if (!o.isSkinnedMesh || !['skin', 'short02', 'male_casualsuit06', 'low-poly'].includes(m)) return
    skeleton ??= o.skeleton
    o.skeleton = skeleton
    o.material = o.material.clone()
    o.material.envMapIntensity = 0.53
    if (m === 'skin') {
      skin = o
      upper = crop(o.geometry, (x, y) => y > 0.96)
      arms = crop(o.geometry, (x, y) => abs(x) > 0.304 && y > 0.84)
    }
    if (m === 'male_casualsuit06') o.geometry = crop(o.geometry, (x, y) => y > 0.86)
    parts.push(o)
  })
  rig.pelvis.position.set(0, 0.90849, -0.00488)
  rig.spine_01.rotation.x = -0.071
  rig.spine_02.rotation.x = -0.04
  rig.spine_03.rotation.x = 0.062
  rig.neck_01.rotation.x = 0.046
  for (const s of ['l', 'r']) {
    rig['thigh_' + s].rotation.x = -1.79
    rig['calf_' + s].rotation.x = 1.32
    rig['foot_' + s].rotation.x = 0.29
  }
  const watch = sportWatch()
  model.add(watch)
  const left = arm(rig, 1, watch),
    right = arm(rig, -1)
  const rim = vec(),
    wheelShape = new T.Vector4()
  const exteriorSkin = skin.material,
    insideSkin = skin.material.clone()
  insideSkin.envMapIntensity = 0.77
  insideSkin.color.setHex(0xf1ddcf)
  exteriorSkin.color.setHex(0xf0e4dc)
  // The cockpit has no shadow map. Approximate local occlusion where the
  // fingers meet leather, including the larger four-wheel-drive rim.
  insideSkin.onBeforeCompile = (s) => {
    s.uniforms.wheelShape = { value: wheelShape }
    s.vertexShader =
      'varying vec3 contactPosition;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n contactPosition=(modelMatrix*vec4(transformed,1.)).xyz;'
      )
    s.fragmentShader =
      'varying vec3 contactPosition; uniform vec4 wheelShape;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   vec3 p=contactPosition-vec3(0.,wheelShape.xy);
   float u=cos(wheelShape.z),v=sin(wheelShape.z);
   p.yz=mat2(u,v,-v,u)*p.yz;
   float d=length(vec2(length(p.xy)-wheelShape.w,p.z));
   outgoingLight*=.54+.46*smoothstep(.015,.068,d);
   #include <opaque_fragment>`
      )
  }
  let cabin = null
  function pose(st, first, id, steer, t) {
    if (first !== cabin) {
      cabin = first
      watch.visible = first
      for (const m of parts) {
        m.visible = !first || m === skin
        m.layers.set(first ? 0 : 1)
      }
      skin.geometry = first ? arms : upper
      skin.material = first ? insideSkin : exteriorSkin
    }
    const y = eyeHeight[id],
      z = eyeDepth[id]
    const pitch = first && !id ? 0.26 : 0.235
    const radius = first ? (!id ? 0.184 * 1.229 : id === 4 ? 0.199 : id === 2 ? 0.182 : 0.19) : 0.184
    const wheelY = first ? (!id ? -0.373 : id === 4 ? -0.295 : -0.288) : y - 0.249
    const wheelZ = first ? (!id ? -0.543 : -0.54) : z - 0.415
    model.position.set(first ? 0 : -0.37, first ? -1.627 : y - 1.627, first ? 0.015 : z + 0.08)
    rim.set(0, wheelY - model.position.y, model.position.z - wheelZ)
    wheelShape.set(wheelY, wheelZ, pitch, radius)
    const turn = steer * (id === 2 ? 1.85 : 2.15)
    left(rim, pitch, radius, 0.49, turn)
    right(rim, pitch, radius, 0.49, turn)
    rig.head.rotation.set(
      -0.008 + 0.011 * sin(t * 1.69) + 0.016 * (st.chassis?.brake || 0),
      -0.24 * steer + 0.031 * sin(t * 0.88),
      0.016 * steer
    )
    model.updateMatrixWorld(true)
  }
  return { model, pose }
}

// One batch for both headrests, the seat backs, wheel and dark dash. The
// existing exterior deck below the windows is covered with a padded shelf.
function interior(id) {
  const c = new T.Color(),
    parts = [],
    y = eyeHeight[id],
    z = eyeDepth[id],
    spec = specs[id - 1]
  const seat = 0x292b2e,
    trim = 0x484643,
    dash = 0x222629
  function add(geo, tint) {
    const g = geo.index ? geo.toNonIndexed() : geo
    const a = new Float32Array(g.attributes.position.count * 3)
    c.setHex(tint)
    for (let i = 0; i < a.length; i += 3) c.toArray(a, i)
    g.setAttribute('color', new T.BufferAttribute(a, 3))
    parts.push(g)
  }
  const box = (x, y, z, w, h, d, r, tint, lean = 0) =>
    add(new RoundedBoxGeometry(w, h, d, 1, r).rotateX(lean).translate(x, y, z), tint)
  const deck = spec ? spec.belt + 0.018 : 1.134
  if (spec) {
    const L = spec.D - spec.A,
      C = (spec.A + spec.D) * 0.5,
      edge = spec.w * 0.5 - 0.161
    const slope = spec.id === 3 ? 0 : -0.065 / L
    const h = deck + (spec.id === 3 ? -0.014 : 0.018)
    for (const s of [-1, 1]) {
      box(edge * s, h - 0.151, C, 0.155, 0.305, L - 0.16, 0.019, dash, slope)
      box((edge - 0.094) * s, h - 0.132, C, 0.093, 0.057, L - 0.24, 0.014, trim, slope)
    }
    box(0, h - 0.467, C, spec.w - 0.318, 0.046, L - 0.178, 0.01, dash)
    box(0, h - 0.249, spec.D - 0.45, spec.w - 0.43, 0.487, 0.821, 0.043, dash)
    box(0, deck - 0.153, spec.A + 0.252, spec.w - 0.39, 0.31, 0.447, 0.027, dash)
    box(0, deck - 0.117, z - 0.73, spec.w - 0.372, 0.224, 0.306, 0.032, dash)
  } else {
    box(0, 1.133, 0.568, 1.582, 0.029, 2.02, 0.009, dash)
    box(0, 1.145, -0.334, 1.401, 0.074, 0.212, 0.034, dash)
  }
  for (const side of [-1, 1]) {
    const x = 0.37 * side
    box(x, y - 0.447, z + 0.235, 0.502, 0.653, 0.16, 0.062, seat, 0.139)
    box(x, y - 0.139, z + 0.267, 0.166, 0.233, 0.038, 0.015, trim, 0.139)
    box(x, y - 0.067, z + 0.264, 0.268, 0.211, 0.154, 0.058, seat, 0.12)
    box(x, y - 0.059, z + 0.197, 0.216, 0.165, 0.039, 0.019, trim, 0.12)
  }

  // Fabric three-point belt from the left B-pillar over the shoulder.
  const strap = new T.BufferGeometry(),
    belt = []
  const segments = [
    [-0.677, y - 0.087, z + 0.268],
    [-0.538, y - 0.148, z + 0.102],
    [-0.491, y - 0.171, z + 0.01],
    [-0.387, y - 0.287, z - 0.048],
    [-0.19, y - 0.486, z - 0.065],
  ]
  for (let i = 1; i < segments.length; i++) {
    const [ax, ay, az] = segments[i - 1],
      [bx, by, bz] = segments[i]
    belt.push(
      ax - 0.018,
      ay - 0.015,
      az,
      bx - 0.018,
      by - 0.015,
      bz,
      bx + 0.018,
      by + 0.015,
      bz,
      ax - 0.018,
      ay - 0.015,
      az,
      bx + 0.018,
      by + 0.015,
      bz,
      ax + 0.018,
      ay + 0.015,
      az
    )
  }
  strap.setAttribute('position', new T.Float32BufferAttribute(belt, 3))
  strap.setAttribute('uv', new T.BufferAttribute(new Float32Array((belt.length * 2) / 3), 2))
  strap.computeVertexNormals()
  add(strap, 0x292a2c)
  const axisY = y - 0.249,
    axisZ = z - 0.415
  add(new T.TorusGeometry(0.184, 0.017, 7, 42).rotateX(-0.235).translate(-0.37, axisY, axisZ), 0x151618)
  box(-0.37, axisY, axisZ, 0.313, 0.034, 0.03, 0.012, 0x2f3135)
  box(-0.37, axisY, axisZ + 0.013, 0.131, 0.115, 0.049, 0.02, 0x222321)
  const result = new T.Mesh(
    mergeGeometries(parts),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: T.DoubleSide })
  )
  result.layers.set(1)
  result.name = '前排 · 座椅与方向盘'
  return result
}

// The wagon uses three solid, nested layers beneath the tinted surface. The
// reveal matches the front and door windows generated in art/car.py.
const reveal = `
  varying vec3 localWindow;
  bool aperture(vec2 p,vec2 halfSize,float r){
   return length(max(abs(p)-halfSize+r,vec2(0.)))<r;
  }
  bool glazing(vec3 p){
   if(p.y<1.188||p.y>1.611)return false;
   float t=p.y-1.399;
   if(p.z<-.27&&aperture(vec2(p.x/(1.-.18*t),t),vec2(.641,.202),.063))return true;
   t=p.y-1.397;
   float u=(-p.z-.142+.205*t)/(1.-.41*t/.735);
   return abs(p.x)>.72&&abs(p.x)<.9&&aperture(vec2(u,t),vec2(.364,.196),.046);
  }`
function frame(original) {
  const m = original.clone()
  m.customProgramCacheKey = () => original.customProgramCacheKey() + '-open-wagon'
  m.onBeforeCompile = (s, renderer) => {
    original.onBeforeCompile(s, renderer)
    s.vertexShader =
      'varying vec3 localWindow;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n localWindow=position;')
    s.fragmentShader =
      reveal +
      '\n' +
      s.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\n if(glazing(localWindow))discard;'
      )
  }
  return m
}
function cabinKit(body, id) {
  const mount = new T.Group(),
    frames = []
  mount.name = '行驶中 · 前排'
  mount.add(interior(id))
  const panel = body.getObjectByName(id ? 'Body' : 'Wagon_4')
  const original = panel.geometry,
    idx = original.index.array
  const { position: p, finish, normal } = original.attributes,
    cut = [],
    rest = []
  const spec = specs[id - 1]
  for (let i = 0; i < idx.length; i += 3) {
    const k = idx[i],
      j = idx[i + 1],
      l = idx[i + 2]
    // The original parked body closes the entire compartment at belt height.
    // Open only the central portion, keeping the door sills, hood and deck lid.
    if (id && finish.getZ(k) === 1 && abs(normal.getY(k)) > 0.64) {
      const middle = (p.getY(k) + p.getY(j) + p.getY(l)) / 3
      if (
        middle > spec.belt - 0.055 &&
        middle < spec.belt + 0.083 &&
        min(p.getZ(k), p.getZ(j), p.getZ(l)) > spec.A + 0.018 &&
        max(p.getZ(k), p.getZ(j), p.getZ(l)) < spec.D - 0.057 &&
        max(abs(p.getX(k)), abs(p.getX(j)), abs(p.getX(l))) < spec.w * 0.5 - 0.116
      )
        continue
    }
    let glass = false
    if (!finish || abs(finish.getX(k) - 0.082) < 0.0001) {
      const x = abs((p.getX(k) + p.getX(j) + p.getX(l)) / 3),
        z = (p.getZ(k) + p.getZ(j) + p.getZ(l)) / 3
      const y = (p.getY(k) + p.getY(j) + p.getY(l)) / 3
      if (id) {
        glass =
          x < spec.w * 0.5 &&
          y > spec.belt - 0.087 &&
          z > spec.A - 0.15 &&
          (z < spec.R - 0.001 || (abs(normal.getX(k)) > 0.57 && z < spec.D))
      } else glass = (x < 0.68 && z < -0.32) || (x > 0.705 && x < 0.92 && z < 0.26)
    }
    ;(glass ? cut : rest).push(k, j, l)
  }
  const opened = subset(original, rest),
    pane = subset(original, cut)
  const tint = new T.MeshStandardMaterial({
    color: 0x254158,
    metalness: 0.39,
    roughness: 0.094,
    transparent: true,
    side: T.DoubleSide,
    opacity: id ? 0.407 : 0.202,
    forceSinglePass: true,
    depthWrite: false,
    envMapIntensity: 1.11,
  })
  glazing(body, tint)
  const windows = new T.Mesh(pane, tint)
  windows.layers.set(1)
  windows.name = '前排 · 车窗'
  windows.renderOrder = 1
  mount.add(windows)
  if (!id)
    for (const i of [1, 2, 3]) {
      const o = body.getObjectByName('Wagon_' + i)
      frames.push([o, o.material, frame(o.material)])
    }
  function show(root, on) {
    const mesh = root.getObjectByName(id ? 'Body' : 'Wagon_4')
    mesh.geometry = on ? opened : original
    for (const [o, solid, open] of frames) o.material = on ? open : solid
    if (on) {
      root.add(mount)
      mount.updateMatrixWorld(true)
    } else mount.removeFromParent()
  }
  return { mount, show }
}

export function makeDriver(hero, cab) {
  const person = occupant(hero),
    kits = []
  let current = null,
    was = null,
    clock = 0
  function update(st, dt, body) {
    const id = st.vehicle?.base ? 0 : 1 + st.vehicle?.type
    const visible = !!st.vehicle && !st.walking && !st.flight && !st.room && st.cam !== 3
    const first = st.cam === 1
    // The opaque backlight hides the driver in the usual following camera.
    const exterior = visible && !first && abs(st.yaw) > 0.47
    const next = exterior ? body : null
    if (next !== was) {
      if (current) current.show(was, false)
      current = next ? (kits[id] ??= cabinKit(next, id)) : null
      if (current) current.show(next, true)
      was = next
    }
    const target = visible && first ? cab : current?.mount
    if (!target) {
      person.model.removeFromParent()
      return
    }
    if (person.model.parent !== target) target.add(person.model)
    clock += dt
    person.pose(st, first, id, st.steer || 0, clock)
  }
  return { update }
}
