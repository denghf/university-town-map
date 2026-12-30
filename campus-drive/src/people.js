// Pedestrian skinning, animation and camera-specific visibility.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { clamp } from './shared/math.js'
import { createPedestrianMotion } from './world/pedestrianMotion.js'
import { umbrellas } from './world/umbrellas.js'
import { cycle, spin } from './cyclist.js'
import { campusLife } from './world/campusLife.js'

const { cos, sin, PI, atan2, hypot, min } = Math,
  TAU = 2 * PI
const white = 0xffffff
// Linear-light palette cache. No per-frame colour conversion for repeating fabrics.
const palette = new Map()
function linear(c) {
  if (!palette.has(c)) palette.set(c, new T.Color(c))
  return palette.get(c)
}
function tint(geo, c = white) {
  const color = new T.Color(c),
    count = geo.attributes.position.count
  const a = new T.BufferAttribute(new Float32Array(count * 3), 3)
  for (let i = 0; i < count; i++) a.setXYZ(i, color.r, color.g, color.b)
  return geo.setAttribute('color', a)
}
function oval(x, y, z, w, h, d, c) {
  return tint(new T.SphereGeometry(1, 8, 5).scale(w, h, d).translate(x, y, z), c)
}
// Radius and height pairs around the local vertical axis of a joint.
function profile(depth, ...pairs) {
  const points = []
  for (let i = 0; i < pairs.length; i += 2) points.push(new T.Vector2(pairs[i], pairs[i + 1]))
  return tint(new T.LatheGeometry(points, 10).scale(1, 1, depth))
}
function tube(a, b, r, c) {
  const start = new T.Vector3(...a),
    end = new T.Vector3(...b)
  const vec = end.clone().sub(start),
    m = start.lerp(end, 0.5)
  const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), vec.clone().normalize())
  return tint(new T.CylinderGeometry(r, r, vec.length(), 7).applyQuaternion(q).translate(m.x, m.y, m.z), c)
}
function rim() {
  const parts = []
  for (const [r, w, c] of [
    [0.3, 0.022, 0x242729],
    [0.274, 0.009, 0xa7aeb3],
  ])
    parts.push(tint(new T.TorusGeometry(r, w, 6, 24).rotateY(PI / 2), c))
  for (let i = 0; i < 7; i++) {
    const u = 0.275 * cos((PI * i) / 7),
      v = 0.275 * sin((PI * i) / 7)
    parts.push(tube([0, u, v], [0, -u, -v], 0.0024, 0x9aa3a6))
  }
  parts.push(
    tube([-0.043, 0, 0], [0.043, 0, 0], 0.023, 0x49515a),
    tint(new T.BoxGeometry(0.012, 0.029, 0.062).translate(0, 0.221, 0), 0xffb22e)
  )
  return mergeGeometries(parts)
}
function bicycle() {
  const charcoal = 0x20262c,
    steel = 0x8b9a9f,
    paint = 0xffb91b,
    parts = []
  const crank = [0, cycle.crankY, cycle.crankZ],
    seat = [0, 0.821, cycle.seatZ],
    head = [0, 0.82, 0.406],
    rear = [0, cycle.radius, -0.535]
  const frame = (a, b, r, c = paint) => parts.push(tube(a, b, r, c))
  frame(rear, crank, 0.018)
  frame(rear, [0, 0.7, -0.15], 0.016)
  frame(crank, seat, 0.024)
  frame(crank, head, 0.034)
  frame([0, 0.63, -0.14], [0, 0.74, 0.42], 0.016)
  frame([0, 0.322, 0.535], head, 0.022)
  frame(head, [0, 1.108, 0.402], 0.019, steel)
  frame([-0.27, cycle.barY, cycle.barZ], [0.27, cycle.barY, cycle.barZ], 0.011, steel)
  for (const side of [-1, 1]) {
    const grip = side * cycle.grip
    frame([grip - 0.061, cycle.barY, cycle.barZ], [grip + 0.061, cycle.barY, cycle.barZ], 0.014, charcoal)
    frame([side * 0.132, 1.107, 0.403], [side * 0.188, 1.08, 0.454], 0.006, charcoal)
    frame([side * 0.132, 1.095, 0.403], [side * 0.092, 0.884, 0.453], 0.004, charcoal)
    frame([side * 0.092, 0.884, 0.453], [side * 0.015, 0.719, 0.462], 0.004, charcoal)
  }
  frame([-0.091, 0.37, -0.515], [-0.091, 0.418, -0.055], 0.012, charcoal)
  frame([-0.091, 0.283, -0.515], [-0.091, 0.259, -0.055], 0.01, charcoal)
  parts.push(
    tint(
      new T.CylinderGeometry(0.089, 0.089, 0.023, 18).rotateZ(PI / 2).translate(-0.091, 0.334, -0.055),
      0x474a48
    )
  )
  frame([-0.15, 0.334, -0.055], [0.15, 0.334, -0.055], 0.027, charcoal)
  // A welded wire basket, front lamp, saddle and fork stays share the
  // original frame draw. Leave the yellow steering tube clear of the bars.
  for (const end of [-1, 1]) {
    const rim = end * 0.111 + 0.595,
      base = end * 0.085 + 0.595
    frame([-0.181, 0.951, rim], [0.181, 0.951, rim], 0.006, charcoal)
    frame([-0.147, 0.749, base], [0.147, 0.749, base], 0.005, charcoal)
    frame([end * 0.181, 0.951, 0.484], [end * 0.181, 0.951, 0.706], 0.006, charcoal)
    frame([end * 0.147, 0.749, 0.51], [end * 0.147, 0.749, 0.68], 0.005, charcoal)
    frame([end * 0.119, 0.749, 0.604], [end * 0.023, 0.723, 0.459], 0.009, steel)
    frame([end * 0.126, 0.933, 0.482], [end * 0.016, 0.918, 0.405], 0.008, steel)
    frame([end * 0.049, 0.322, 0.535], [end * 0.019, 0.675, 0.441], 0.012)
    frame([end * 0.051, 0.322, -0.535], [end * 0.031, 0.747, -0.171], 0.011)
    for (let i = -2; i <= 2; i++) frame([0.089 * i, 0.951, rim], [0.073 * i, 0.749, base], 0.0028, charcoal)
  }
  parts.push(
    tint(new T.BoxGeometry(0.296, 0.009, 0.179).translate(0, 0.752, 0.595), charcoal),
    tint(new T.BoxGeometry(0.082, 0.036, 0.016).translate(0, 0.88, 0.705), 0xffefe1)
  )
  parts.push(oval(0, 0.823, cycle.seatZ, 0.088, 0.034, 0.146, charcoal))
  return mergeGeometries(parts)
}
export function people(scene, data, solid, avatarFactory, camera) {
  // Headless route audits don't need the glTF skins. The in-game pool is
  // shared by the entire campus; distance and visibility select its occupants.
  if (!avatarFactory) return crowd(scene, solid, [], camera)
  return Promise.all(
    [false, true, false, true].map(async (female) => {
      const slot = await avatarFactory(female)
      slot.female = female
      slot.root.visible = false
      slot.root.name = female ? '校园行人 · 女生' : '校园行人 · 男生'
      scene.add(slot.root)
      return slot
    })
  ).then((slots) => crowd(scene, solid, slots, camera, data))
}
function crowd(scene, solid, slots, camera, data) {
  const life = slots[0]?.batch && solid?.at ? campusLife(solid) : null
  const motion = createPedestrianMotion(solid, life, data?.weather)
  const { actors } = motion
  const skins = slots[0]?.batch
    ? [slots[0].batch(scene, actors.length), slots[1].batch(scene, actors.length)]
    : null
  for (const a of actors) {
    a.fabric = linear(a.pants).clone().multiplyScalar(2.2).lerp(linear(white), 0.43)
    // Keep the outdoor sneaker's light/dark choice in the sign bit.
    // Clothing, skin shade and the pose row still fit the two vec4 attributes.
    a.skinTone = (0.72 + linear(a.face).r * 0.29) * (a.shoes < 0x808080 ? -1 : 1)
  }
  const set = [],
    mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })
  const batch = (name, ...parts) => {
    const g = parts.length === 1 ? parts[0] : mergeGeometries(parts)
    const m = new T.InstancedMesh(g, mat, Math.max(1, actors.length * 2))
    m.name = '校园行人 · ' + name
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.setColorAt(0, new T.Color(white))
    m.instanceColor.setUsage(T.DynamicDrawUsage)
    m.frustumCulled = false
    m.castShadow = m.receiveShadow = true
    m.count = 0
    set.push(m)
    scene.add(m)
    return m
  }
  const fallback = {}
  if (!skins) {
    const shirt = batch(
      '上衣',
      profile(
        0.675,
        0,
        -0.076,
        0.177,
        -0.064,
        0.18,
        0.008,
        0.166,
        0.16,
        0.196,
        0.355,
        0.201,
        0.423,
        0.17,
        0.461,
        0.074,
        0.501,
        0,
        0.49
      )
    )
    const face = batch(
      '头部',
      oval(0, 0.619, 0.016, 0.091, 0.122, 0.107),
      oval(0, 0.517, 0.002, 0.061, 0.102, 0.056),
      oval(0, 0.566, 0.107, 0.021, 0.003, 0.004, 0x995044),
      oval(-0.087, 0.609, 0.005, 0.012, 0.025, 0.02),
      oval(0.087, 0.609, 0.005, 0.012, 0.025, 0.02),
      oval(0, 0.605, 0.114, 0.015, 0.021, 0.018),
      oval(-0.039, 0.632, 0.107, 0.012, 0.005, 0.005, 0x282222),
      oval(0.039, 0.632, 0.107, 0.012, 0.005, 0.005, 0x282222)
    )
    const cap = batch(
      '短发',
      oval(0, 0.688, -0.006, 0.106, 0.083, 0.12),
      oval(0, 0.641, -0.056, 0.098, 0.105, 0.074),
      oval(-0.039, 0.69, 0.055, 0.058, 0.043, 0.057),
      oval(0.043, 0.684, 0.033, 0.054, 0.048, 0.071)
    )
    const tail = batch(
      '束发',
      oval(0, 0.55, -0.141, 0.052, 0.141, 0.057),
      oval(0, 0.639, -0.14, 0.055, 0.052, 0.063)
    )
    Object.assign(fallback, { shirt, face, cap, tail })
  }
  const bagParts = [
    profile(
      0.63,
      0,
      0.03,
      0.134,
      0.036,
      0.164,
      0.068,
      0.163,
      0.301,
      0.132,
      0.386,
      0.079,
      0.412,
      0,
      0.415
    ).translate(0, 0, -0.166),
    tint(
      profile(0.38, 0, 0.065, 0.113, 0.071, 0.132, 0.098, 0.123, 0.184, 0, 0.196).translate(0, 0, -0.234),
      0xd1d1d1
    ),
    tube([-0.093, 0.172, -0.267], [0.093, 0.172, -0.267], 0.006, 0x8f8f8f),
  ]
  for (let s of [-1, 1]) {
    bagParts.push(
      tube([s * 0.119, 0.443, 0.099], [s * 0.129, 0.276, 0.137], 0.019),
      tube([s * 0.129, 0.276, 0.137], [s * 0.155, 0.122, 0.082], 0.017),
      tube([s * 0.119, 0.443, 0.099], [s * 0.118, 0.477, -0.014], 0.023),
      tube([s * 0.118, 0.477, -0.014], [s * 0.126, 0.405, -0.136], 0.023)
    )
  }
  // Near rucksacks use full-body coordinates, not a hip-relative frame.
  if (skins) for (const part of bagParts) part.translate(0, 0.98, 0)
  const bag = batch('双肩包', ...bagParts)
  const visor = skins
    ? batch('遮阳帽', oval(0, 0.023, 0, 0.113, 0.1, 0.131), oval(0, -0.009, 0.112, 0.094, 0.008, 0.074))
    : null
  if (!skins) {
    const sleeve = batch(
      '袖口',
      profile(1, 0, -0.214, 0.075, -0.211, 0.079, -0.09, 0.081, -0.026, 0.063, 0.033, 0, 0.061)
    )
    const arm = batch(
      '手臂',
      profile(0.96, 0, -0.326, 0.039, -0.312, 0.048, -0.174, 0.037, -0.124, 0, -0.116)
    )
    const forearm = batch(
      '前臂',
      profile(0.91, 0, -0.27, 0.028, -0.262, 0.043, -0.078, 0.037, 0.004, 0, 0.029),
      oval(0, -0.299, 0.008, 0.036, 0.068, 0.039)
    )
    const thigh = batch(
      '长裤',
      profile(1.14, 0, -0.458, 0.06, -0.438, 0.073, -0.337, 0.092, -0.064, 0.089, 0.006, 0, 0.068)
    )
    const shin = batch(
      '裤脚',
      profile(1.13, 0, -0.422, 0.057, -0.415, 0.057, -0.28, 0.072, -0.108, 0.059, 0.013, 0, 0.047)
    )
    const shoe = batch(
      '运动鞋',
      oval(0, -0.037, 0.055, 0.066, 0.05, 0.135),
      oval(0, -0.014, -0.003, 0.057, 0.048, 0.071)
    )
    const sole = batch('鞋底', oval(0, -0.072, 0.055, 0.069, 0.019, 0.138))
    Object.assign(fallback, { sleeve, arm, forearm, thigh, shin, shoe, sole })
  }
  const { shirt, face, cap, tail, sleeve, arm, forearm, thigh, shin, shoe, sole } = fallback
  const bike = batch('单车', bicycle()),
    wheel = batch('车轮', rim())
  const crank = batch(
    '脚踏',
    tube([0, 0, 0], [0, 0, cycle.throw], 0.012, 0x414448),
    tube([-0.045, 0, cycle.throw], [0.045, 0, cycle.throw], 0.016, 0x353637)
  )
  const dummy = new T.Object3D()
  let px,
    pz,
    cs,
    sn,
    yaw,
    scale,
    roll,
    bank,
    slope,
    grade = 0.046
  function place(mesh, x, y, z, angle = 0, tone = white) {
    const u = x * bank - y * slope
    dummy.position.set(
      px + scale * (u * cs + z * sn),
      grade + (y * bank + x * slope) * scale,
      pz + scale * (z * cs - u * sn)
    )
    dummy.rotation.set(angle, yaw, roll, 'YZX')
    dummy.scale.setScalar(scale)
    dummy.updateMatrix()
    mesh.setMatrixAt(mesh.count, dummy.matrix)
    mesh.setColorAt(mesh.count++, linear(tone))
  }
  const shade = skins
    ? new T.InstancedMesh(
        new T.PlaneGeometry(0.93, 1.11).rotateX(-PI / 2),
        slots[0].root.getObjectByName('脚下阴影').material,
        actors.length * 3
      )
    : null
  life?.init(slots, skins, batch, tint, shade)
  if (shade) {
    shade.name = '校园行人 · 接触阴影'
    shade.frustumCulled = false
    scene.add(shade)
  }
  const frame = new T.Matrix4(),
    attachment = new T.Matrix4()
  const sphere = new T.Sphere(new T.Vector3(), 1.65)
  const vis = new T.Frustum(),
    proj = new T.Matrix4()
  const visible = [],
    nearby = [],
    mirrorPeople = []
  const distanceSort = (a, b) => a.d2 - b.d2
  let previous = 0,
    rainGear,
    raining = false
  // Keep the callable API used by standalone actor previews. In the game,
  // fixed ticks call step and rendering only reads the current pose.
  function update(x, z, time, walking = false, warm = false, st) {
    motion.sample(x, z, time, walking, st)
    return present(x, z, walking, warm, st)
  }
  function present(x, z, walking = false, warm = false, st) {
    const time = motion.time
    const dt = Math.min(0.1, Math.max(0, time - previous))
    previous = time
    if (camera) {
      camera.updateMatrixWorld()
      vis.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    }
    for (const mesh of set) mesh.count = 0
    if (shade) shade.count = 0
    if (skins) for (const skin of skins) for (const mesh of skin.groups) mesh.count = 0
    for (const slot of slots) slot.root.visible = false
    visible.length = nearby.length = mirrorPeople.length = 0
    const cabin = st?.cam === 1 && !st.walking && !st.flight && !st.room
    if (st) st.mirrorPeople = cabin ? mirrorPeople : null
    for (const a of motion.view(x, z, walking, st)) {
      // Rear cameras only read this bounded snapshot. Their actors neither
      // consume the forward skin pool nor change pedestrian collision tests.
      if (cabin && a.d2 < 38 ** 2) {
        if (a.activity) a.mirrorRow = life.row(a)
        mirrorPeople.push(a)
      }
      if (camera) {
        sphere.center.set(a.px, 0.9, a.pz)
        if (
          !vis.intersectsSphere(sphere) &&
          !(st?.cam === 1 && st.speed < -0.04 && !st.walking && !st.flight && a.d2 < 400)
        )
          continue
      }
      const retained = a.slot?.actor === a
      a.slot = null
      visible.push(a)
      const radius = a.activity
        ? walking
          ? 7.9
          : 5.8
        : (walking ? 12 : 8.8) - (a.riding && !retained ? 0.84 : 0)
      if (slots.length && a.d2 < radius * radius) nearby.push(a)
    }
    nearby.sort(distanceSort)
    // Only the closest students need the detailed, articulated skin. Others
    // stay in the inexpensive instanced crowd, including distant cyclists.
    let budget = walking ? 3 : 1
    for (const a of nearby) {
      if (!budget) break
      let free
      for (const slot of slots) {
        if (slot.female !== a.long || slot.root.visible) continue
        free = slot
        if (slot.actor === a) break
      }
      if (!free) continue
      if (free.actor !== a) {
        free.actor = a
        free.dress(a)
      }
      free.root.visible = true
      a.slot = free
      budget--
    }
    const rain = !!(skins && data?.weather?.rain?.value && !warm && !st?.room)
    if (rain) {
      rainGear ??= umbrellas(scene, data, skins, slots, actors.length, mat)
      rainGear.start(visible)
    } else if (raining) {
      rainGear.clear()
      for (const a of actors) a.uncovered = false
    }
    raining = rain
    for (const a of visible) {
      const { t } = a
      px = a.px
      pz = a.pz
      grade = a.y ?? 0.046
      const ride = a.riding,
        turn = a.activity ? 0 : Math.min(0.12, (0.5 * a.cruise) / a.len)
      yaw = a.activity
        ? a.theta
        : a.theta +
          clamp(a.dodge, -0.48, 0.48) +
          PI *
            (T.MathUtils.smoothstep(t, 1 - turn, 1 + turn) +
              (t < turn
                ? T.MathUtils.smoothstep(t, -turn, turn) - 1
                : T.MathUtils.smoothstep(t, 2 - turn, 2 + turn)))
      scale = a.size * (a.long && !a.activity ? 0.955 : 1)
      cs = cos(yaw)
      sn = sin(yaw)
      let step = ride ? spin(a, time, yaw) : a.phase
      const carry = rain && a.uncovered
      roll = ride ? a.lean : 0
      bank = ride ? cos(roll) : 1
      slope = ride ? sin(roll) : 0
      if (ride) {
        // Close to the LOD boundary, converge on the exact baked crank pose.
        const frames = skins?.[+a.long].frames || 32,
          unit = TAU / frames
        const limit = walking ? 12 : 8.8
        const mix = a.slot ? T.MathUtils.smoothstep(Math.sqrt(a.d2), limit - 2.12, limit - 0.19) : 1
        step += (Math.round(step / unit) * unit - step) * mix
        // Share the walkers' shadow texture and draw call for both tyre
        // footprints. Their centres stay on the road even while leaning.
        if (shade && a.d2 < 42 * 42) {
          dummy.scale.set(0.216 * scale, 1, 0.45 * scale)
          dummy.rotation.set(0, yaw, 0)
          for (let k = -1; k <= 1; k += 2) {
            const distance = 0.535 * k * scale
            dummy.position.set(px + sn * distance, grade + 0.015, pz + cs * distance)
            dummy.updateMatrix()
            shade.setMatrixAt(shade.count++, dummy.matrix)
          }
        }
        place(bike, 0, 0, 0)
        place(wheel, 0, cycle.radius, 0.535, a.roll)
        place(wheel, 0, cycle.radius, -0.535, a.roll)
        place(crank, -cycle.pedalX, cycle.crankY, cycle.crankZ, -step)
        place(crank, cycle.pedalX, cycle.crankY, cycle.crankZ, -step - PI)
      }
      // Neighbours tilt outwards. Project the offset onto the rotating
      // shoulder axis so the tips stay apart while they turn at a path end.
      const bias = carry && a.bias ? a.bias * (cs * a.cs + sn * a.sn) : 0
      if (a.slot) {
        const { root, animate } = a.slot
        root.position.set(px, a.y ?? 0.046, pz)
        root.rotation.set(0, yaw + PI, -roll, 'YZX')
        root.scale.setScalar(ride || a.activity ? scale : scale * 0.971)
        if (a.activity) {
          life.close(a, dt)
          continue
        }
        if (ride) {
          animate(dt, a.speed, false, step, step)
        } else animate(dt, a.speed / root.scale.y, false, undefined, step)
        if (carry) rainGear.close(a, time, bias)
        else root.updateMatrixWorld(true)
        continue
      }
      if (skins) {
        const skin = skins[+a.long],
          tier = a.d2 < 23 * 23 ? 0 : 1
        const row = a.activity
          ? life.row(a)
          : !ride && a.speed < 0.15
            ? 2 * skin.frames
            : (Math.round((step * skin.frames) / TAU) % skin.frames) + (ride ? skin.frames : 0)
        dummy.rotation.set(0, yaw, roll, 'YZX')
        dummy.scale.setScalar(ride || a.activity ? scale : scale * 0.971)
        dummy.position.set(px, a.y ?? 0.046, pz)
        dummy.updateMatrix()
        frame.copy(dummy.matrix)
        if (a.activity) life.far(a, frame, row)
        const pose = carry ? rainGear.far(a, frame, min(row, skin.frames), bias) : row
        const mesh = skin.groups[tier]
        const i = mesh.count++,
          top = linear(a.top),
          jeans = a.fabric,
          attr = mesh.geometry.attributes
        mesh.setMatrixAt(i, frame)
        if (a.d2 < 42 * 42) {
          dummy.position.y += 0.018
          dummy.updateMatrix()
          shade.setMatrixAt(shade.count++, dummy.matrix)
        }
        attr.dye.setXYZW(i, top.r, top.g, top.b, pose)
        attr.textile.setXYZW(i, jeans.r, jeans.g, jeans.b, a.skinTone)
        if (a.bag) {
          attachment.multiplyMatrices(frame, skin.chest[row])
          bag.setMatrixAt(bag.count, attachment)
          bag.setColorAt(bag.count++, linear(a.bag))
        }
        if (ride || a.offset < 1.8) {
          attachment.multiplyMatrices(frame, skin.head[row])
          visor.setMatrixAt(visor.count, attachment)
          visor.setColorAt(visor.count++, linear(ride ? 0x385179 : a.pants))
        }
        continue
      }
      const hipY = ride ? 0.952 : 0.899 - 0.024 * cos(2 * step),
        hipZ = ride ? -0.184 : 0
      const lean = ride ? 0.377 : 0.052 + 0.016 * sin(step * 2)
      place(shirt, 0, hipY, hipZ, lean, a.top)
      if (a.bag) place(bag, 0, hipY, hipZ, lean, a.bag)
      const headY = hipY + 0.5 * (cos(lean) - 1),
        headZ = hipZ + 0.5 * sin(lean)
      place(face, 0, headY, headZ, 0, a.face)
      place(cap, 0, headY, headZ, 0, a.hair)
      if (a.long) place(tail, 0, headY, headZ, 0, a.hair)
      for (const s of [-1, 1]) {
        const phase = step + (s > 0 ? PI : 0),
          sw = cos(phase),
          bend = sin(phase)
        // The planted shoe travels at the inverse of the walking speed.
        const stride = 0.3375 / scale
        const footZ = ride
          ? -0.115 + 0.153 * sw
          : bend >= 0
            ? stride * (1 - 2 * ((phase % TAU) / PI))
            : stride * sw
        const footY = ride ? 0.414 + 0.153 * bend : 0.091 + 0.127 * Math.max(0, -bend)
        const reach = hipY - footY,
          dz = footZ - hipZ
        const knee = Math.acos(Math.min(1, hypot(reach, dz) / 0.85))
        const upper = -atan2(dz, reach) - knee,
          lower = upper + 2 * knee
        const legX = s * (ride ? 0.139 : 0.091)
        place(thigh, legX, hipY, hipZ, upper, a.pants)
        place(shin, legX, hipY - 0.425 * cos(upper), hipZ - 0.425 * sin(upper), lower, a.pants)
        place(shoe, legX, footY, footZ, 0, a.shoes)
        place(sole, legX, footY, footZ)
        const ax = s * 0.197,
          ay = hipY + 0.404 * cos(lean),
          az = hipZ + 0.404 * sin(lean)
        const pitch = ride ? -0.688 : 0.07 + 0.337 * sw
        place(sleeve, ax, ay, az, pitch, a.top)
        place(arm, ax, ay, az, pitch, a.face)
        place(
          forearm,
          ax,
          ay - 0.303 * cos(pitch),
          az - 0.303 * sin(pitch),
          ride ? -1.396 : pitch - 0.293,
          a.face
        )
      }
    }
    if (rain) rainGear.finish()
    if (shade) skins[0].flush(shade)
    if (skins) for (const skin of skins) for (const mesh of skin.groups) skin.flush(mesh)
    for (const m of set) {
      m.visible = m.count > 0
      if (m.visible) {
        m.instanceMatrix.clearUpdateRanges()
        m.instanceMatrix.addUpdateRange(0, 16 * m.count)
        m.instanceColor.clearUpdateRanges()
        m.instanceColor.addUpdateRange(0, 3 * m.count)
        m.instanceMatrix.needsUpdate = true
        m.instanceColor.needsUpdate = true
      }
    }
    // Upload both uniform and skin variants before the first encounter on
    // the south plaza. An unused slot is invisible again on the next update.
    if (warm)
      for (const [i, a] of slots.entries()) {
        a.root.position.set(x - 4, 0.06, z - 0.8 + i * 0.57)
        a.root.visible = true
        a.actor = null
        a.dress({
          top: 0x687882,
          pants: 0x343941,
          riding: false,
          offset: 1,
          bag: 0x342437,
          face: 0xeab698,
          shoes: 0x333434,
        })
        a.animate(0, 0)
        a.root.updateMatrixWorld(true)
      }
    return visible
  }
  if (__TEST__) update.motion = motion
  return Object.assign(update, { step: motion.step, present })
}
