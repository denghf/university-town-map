// The campus student's skeleton is posed in metres in MakeHuman's +Z forward
// space. The enclosing group faces -Z to match the vehicle and camera.
import * as T from 'three'
import { cyclist } from './cyclist.js'
import { prepareStudent, campusShirt, hairLocks } from './world/heroDetail.js'
import { indices } from './indoorLife-mesh.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { canvasTex, clamp, lerp, random, smooth } from './geometry.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import studentFile from '../assets/hero-npc.glb'
import heroFile from '../assets/hero.glb'
const { sin, cos, atan2, hypot, PI, acos } = Math
const TAU = PI * 2
const X = new T.Vector3(1, 0, 0),
  Y = new T.Vector3(0, 1, 0),
  Z = new T.Vector3(0, 0, 1)
const tmp = new T.Quaternion()
const Q = (axis, a) => tmp.setFromAxisAngle(axis, a)

const boxes = [
  [674, 2, 348, 661],
  [2, 677, 309, 344],
  [316, 677, 359, 344],
  [680, 680, 167, 166],
  [852, 680, 168, 166],
  [680, 851, 167, 169],
  [2, 2, 666, 668],
]

const skinAtlases = new WeakMap(),
  skinGeometry = new WeakMap()
export function fabric(skins, palette, depth = false) {
  // The GLB has one material per garment. Pack colour maps once, preserving
  // alpha-tested hair cards and the jersey mask for independent textile dyes.
  const key = skins[0].geometry.index
  const atlas =
    skinAtlases.get(key) ||
    canvasTex(1024, 1024, (c) => {
      skins.forEach((o, i) => {
        const [x, y, w, h] = boxes[i]
        c.drawImage((o.material.userData.uniform || o.material.map).image, x, y, w, h)
      })
    })
  atlas.flipY = false
  atlas.anisotropy = 2
  skinAtlases.set(key, atlas)
  const mat = depth
    ? new T.MeshDepthMaterial({
        depthPacking: T.RGBADepthPacking,
        map: atlas,
        alphaTest: 0.16,
        side: T.DoubleSide,
      })
    : new T.MeshStandardMaterial({
        map: atlas,
        vertexColors: true,
        roughness: 0.78,
        envMapIntensity: 0.34,
        alphaTest: 0.16,
        side: T.DoubleSide,
      })
  mat.onBeforeCompile = (s) => {
    s.uniforms.poseMap = { value: palette }
    const pose = `mat4 skin=joint(joints.x)*influence.x+joint(joints.y)*influence.y+
      joint(joints.z)*influence.z+joint(joints.w)*influence.w;`
    s.vertexShader =
      `
    uniform highp sampler2D poseMap;
    attribute vec4 joints;
    attribute vec4 influence;
    attribute vec4 dye;
    attribute vec4 textile;
    attribute float garment;
    mat4 joint(float ix){
      ivec2 at=ivec2(int(ix)*4,int(dye.w));
      return mat4(texelFetch(poseMap,at,0),texelFetch(poseMap,at+ivec2(1,0),0),
                  texelFetch(poseMap,at+ivec2(2,0),0),texelFetch(poseMap,at+ivec2(3,0),0));
    }
  ` +
      s.vertexShader
        .replace(
          '#include <color_vertex>',
          `#include <color_vertex>
    if(garment<.5)vColor.rgb*=dye.rgb;
    else if(garment<1.5)vColor.rgb*=textile.rgb;
    else if(garment<2.5)vColor.rgb*=vec3(1.,.952,.923)*abs(textile.a);
    else if(garment>3.5&&textile.a<0.)vColor.rgb*=vec3(.029,.033,.041);`
        )
        .replace(
          '#include <beginnormal_vertex>',
          depth
            ? '#include <beginnormal_vertex>'
            : '#include <beginnormal_vertex>\n' + pose + 'objectNormal=mat3(skin)*objectNormal;'
        )
        .replace(
          '#include <begin_vertex>',
          (depth ? pose : '') + 'vec3 transformed=(skin*vec4(position,1.)).xyz;'
        )
  }
  return mat
}
// Compact pre-simplified face lists once, preserving the original skin's
// joint weights, UV seams and crease normals at all distances.
function compactSkin(skins, tier, female) {
  const streams = { position: [], normal: [], uv: [], joints: [], influence: [], color: [], garment: [] }
  const idx = []
  skins.forEach(({ geometry: g, material: m }, part) => {
    const { position: p, normal: n, skinIndex: I, skinWeight: B, uv: t, _jersey: shirt } = g.attributes
    const level = tier === 2 && part === 2 ? 1 : tier
    let tri =
      level === 0
        ? g.index.array
        : new Uint16Array(
            Uint8Array.from(atob(indices[+female][level - 1][part]), (c) => c.charCodeAt(0)).buffer
          )
    // Retain the middle-distance facial loops. The neck and bare arms are
    // separate islands under the jersey, so no visible edge needs stitching.
    if (tier === 2 && part === 6) {
      const face = new Uint16Array(
        Uint8Array.from(atob(indices[+female][0][part]), (c) => c.charCodeAt(0)).buffer
      )
      const combined = []
      for (const list of [tri, face]) {
        for (let i = 0; i < list.length; i += 3) {
          const j = list[i],
            head = p.getY(j) > 1.386 && Math.abs(p.getX(j)) < 0.155
          if ((list === face) === head) combined.push(j, list[i + 1], list[i + 2])
        }
      }
      tri = combined
    }
    const remap = new Int32Array(p.count).fill(-1)
    const [u, v, w, h] = boxes[part]
    for (let i = 0; i < tri.length; i++) {
      const j = tri[i]
      let a = remap[j]
      if (a < 0) {
        a = streams.position.length / 3
        remap[j] = a
        const U = t.getX(j),
          S = t.getY(j),
          x = Math.abs(p.getX(j)),
          y = p.getY(j),
          z = p.getZ(j)
        const sleeve = part === 6 && x > 0.178 && y > 1.21 && y < 1.426
        const pad = shirt ? 0.0026 + 0.0018 * tier : part === 2 ? 0.0022 * tier : sleeve ? -0.007 * tier : 0
        const lip = y - (female ? 1.564 : 1.553)
        const mouth =
          part === 6 && tier > 0 && x < 0.031 && Math.abs(lip) < 0.016 && z > (female ? 0.072 : 0.091)
        // Keep the lips together where the reduced topology exposes the mouth.
        const height = mouth ? y - 0.953 * lip : tier === 2 && shirt?.getX(j) && y < 0.99 ? y - 0.021 : y
        streams.position.push(
          p.getX(j) + n.getX(j) * pad,
          height + n.getY(j) * pad,
          z + n.getZ(j) * pad - (part === 3 ? 0.003 * tier : 0)
        )
        streams.normal.push(n.getX(j), n.getY(j), n.getZ(j))
        streams.uv.push((u + U * w) / 1024, (v + S * h) / 1024)
        streams.joints.push(I.getX(j), I.getY(j), I.getZ(j), I.getW(j))
        streams.influence.push(B.getX(j), B.getY(j), B.getZ(j), B.getW(j))
        const lift = part === 4 ? 0.016 : part === 5 ? 0.035 : 0
        // Coarse lips and eyes need ambient occlusion at their inner rims.
        const ao = !tier ? 1 : mouth ? 0.78 : part === 3 ? 0.622 : 1
        const scale = part === 6 && g.attributes.color
        streams.color.push(
          m.color.r * ao * (scale ? scale.getX(j) : 1) + lift,
          m.color.g * ao * (scale ? scale.getY(j) : 1) + lift * 0.74,
          m.color.b * ao * (scale ? scale.getZ(j) : 1) + lift * 0.52
        )
        streams.garment.push(shirt ? (shirt.getX(j) ? 0 : 1) : part === 6 ? 2 : m.name === 'shoes05' ? 4 : 3)
      }
      idx.push(a)
    }
  })
  const g = new T.BufferGeometry()
  for (const [key, values] of Object.entries(streams)) {
    g.setAttribute(
      key,
      new T.Float32BufferAttribute(values, { joints: 4, influence: 4, uv: 2, garment: 1 }[key] || 3)
    )
  }
  g.setIndex(idx)
  return g
}
export function buildSkin(skins, tier, mat, parent, female, capacity) {
  const key = skins[0].geometry.index,
    cache = skinGeometry.get(key) || []
  skinGeometry.set(key, cache)
  const source = (cache[tier] ??= compactSkin(skins, tier, female))
  const g = new T.BufferGeometry().setIndex(source.index)
  for (const k of Object.keys(source.attributes)) g.setAttribute(k, source.attributes[k])
  for (const k of ['dye', 'textile'])
    g.setAttribute(
      k,
      new T.InstancedBufferAttribute(new Float32Array(capacity * 4), 4).setUsage(T.DynamicDrawUsage)
    )
  const set = new T.InstancedMesh(g, mat, capacity)
  set.frustumCulled = false
  set.count = 0
  set.instanceMatrix.setUsage(T.DynamicDrawUsage)
  set.name = '室内师生 · ' + (tier === 0 ? '近景' : tier === 1 ? '中景' : '远景')
  parent.add(set)
  return set
}
export function flush(set) {
  set.visible = set.count > 0
  if (!set.count) return
  for (const attr of [set.instanceMatrix, set.geometry.attributes.dye, set.geometry.attributes.textile]) {
    if (!attr) continue
    attr.clearUpdateRanges()
    attr.addUpdateRange(0, set.count * attr.itemSize)
    attr.needsUpdate = true
  }
}

// Tailored canvas rucksack. A single batch includes a zip, pull tabs,
// contrasting shoulder webbing, top handle and a small insulated bottle.
function rucksack() {
  const parts = [],
    black = 0x171c20,
    slate = 0x304054,
    rim = 0x3f5264,
    accent = 0xd4512c,
    steel = 0xbbc2bf
  function add(g, c) {
    const n = g.attributes.position.count,
      data = new Float32Array(n * 3)
    const tone = new T.Color(c)
    for (let i = 0; i < n; i++) tone.toArray(data, 3 * i)
    g.setAttribute('color', new T.BufferAttribute(data, 3))
    parts.push(g.index ? g.toNonIndexed() : g)
  }
  const box = (x, y, z, w, h, d, r, c, a = 0) =>
    add(
      (r <= 0.004 ? new T.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 1, r))
        .rotateX(a)
        .translate(x, y, z),
      c
    )
  function pipe(r, c, ...points) {
    const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    add(new T.TubeGeometry(path, points.length * 3, r, 6, false), c)
  }
  function webbing(nodes, width, depth, tone) {
    const path = new T.CatmullRomCurve3(nodes.map((v) => new T.Vector3(...v)))
    const points = [],
      uv = [],
      index = [],
      a = new T.Vector3(),
      b = new T.Vector3()
    const n = nodes.length * 3
    for (let j = 0; j <= n; j++) {
      const t = j / n,
        p = path.getPoint(t),
        v = path.getTangent(t)
      b.crossVectors(X, v).normalize()
      a.crossVectors(v, b)
      const w = width * (0.96 + 0.04 * sin(t * PI))
      for (let i = 0; i < 8; i++) {
        const u = i * PI * 0.25,
          dx = w * Math.sign(cos(u)) * Math.abs(cos(u)) ** 0.26,
          dz = depth * sin(u)
        const q = p.clone().addScaledVector(a, dx).addScaledVector(b, dz)
        // Follow the sloped upper trapezius. The inner edge rises with the
        // collarbone while the outer one rests lower on the shoulder.
        const slope = smooth(0.1, 0.36, t) * smooth(0.79, 0.54, t)
        q.y += slope * (0.004 - 0.39 * dx * Math.sign(p.x))
        points.push(...q.toArray())
        uv.push(i / 8, 2 * t)
        const h = 8 * j + i,
          k = 8 * j + ((i + 1) % 8)
        if (j) index.push(h - 8, k - 8, k, k, h, h - 8)
      }
    }
    const g = new T.BufferGeometry().setIndex(index)
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.computeVertexNormals()
    add(g, tone)
  }
  box(0, 1.213, -0.18, 0.309, 0.438, 0.171, 0.08, slate)
  box(0, 1.215, -0.192, 0.308, 0.433, 0.156, 0.076, black)
  box(0, 1.207, -0.214, 0.297, 0.425, 0.132, 0.065, slate)
  box(0, 1.1, -0.262, 0.277, 0.188, 0.101, 0.045, rim)
  box(0, 1.139, -0.31, 0.24, 0.01, 0.009, 0.004, black)
  box(-0.075, 1.123, -0.317, 0.008, 0.039, 0.009, 0.004, accent)
  box(0, 1.179, -0.312, 0.2, 0.006, 0.005, 0.002, 0x91a6ad)
  box(0, 1.291, -0.28, 0.069, 0.038, 0.005, 0.002, 0xb96837)
  for (const side of [-1, 1]) {
    box(side * 0.011, 1.291, -0.283, 0.004, 0.013, 0.003, 0.001, 0x543529)
    box(side * 0.011, 1.291, -0.283, 0.003, 0.011, 0.003, 0.001, 0x302324)
  }
  pipe(
    0.008,
    black,
    [-0.058, 1.408, -0.169],
    [-0.046, 1.448, -0.169],
    [0, 1.458, -0.169],
    [0.046, 1.448, -0.169],
    [0.058, 1.408, -0.169]
  )
  for (const side of [-1, 1]) {
    const p = (x, y, z) => [x * side, y, z]
    // Wide shoulder pads follow the collarbones; narrow straps under the arm.
    const pad = [
      p(0.123, 1.363, -0.154),
      p(0.123, 1.449, -0.105),
      p(0.123, 1.482, -0.02),
      p(0.123, 1.467, 0.068),
      p(0.123, 1.393, 0.119),
      p(0.133, 1.31, 0.143),
      p(0.147, 1.215, 0.125),
    ]
    webbing(pad, 0.024, 0.0115, slate)
    pipe(
      0.0084,
      black,
      p(0.151, 1.22, 0.121),
      p(0.172, 1.159, 0.041),
      p(0.17, 1.103, -0.057),
      p(0.136, 1.067, -0.191)
    )
    box(side * 0.147, 1.225, 0.131, 0.046, 0.032, 0.013, 0.004, black, 0.14)
    box(side * 0.147, 1.225, 0.139, 0.026, 0.009, 0.003, 0.001, rim, 0.14)
    box(side * 0.144, 1.251, 0.145, 0.029, 0.004, 0.004, 0.001, steel, 0.14)
    box(side * 0.135, 1.268, 0.145, 0.009, 0.015, 0.003, 0.001, accent, 0.15)
    pipe(
      0.0035,
      rim,
      p(0.141, 1.097, -0.243),
      p(0.144, 1.277, -0.241),
      p(0.118, 1.371, -0.247),
      p(0.068, 1.396, -0.247),
      p(0, 1.397, -0.247)
    )
  }
  box(0.128, 1.339, -0.254, 0.008, 0.043, 0.009, 0.004, steel)
  for (const side of [-1, 1]) {
    const u = side * 0.087
    box(u, 1.431, -0.187, 0.018, 0.008, 0.044, 0.001, rim)
    box(u, 1.428, -0.219, 0.016, 0.008, 0.02, 0.002, steel, -0.31)
    box(u, 1.419, -0.231, 0.006, 0.02, 0.005, 0.002, black, 0.65)
  }
  box(-0.075, 1.138, -0.318, 0.015, 0.013, 0.009, 0.003, steel)
  box(0, 1.26, -0.281, 0.056, 0.002, 0.002, 0.0005, rim)
  box(0, 1.322, -0.281, 0.056, 0.002, 0.002, 0.0005, rim)
  add(new T.CylinderGeometry(0.034, 0.034, 0.183, 16).translate(-0.157, 1.143, -0.198), 0x76959e)
  add(new T.CylinderGeometry(0.03, 0.033, 0.031, 16).translate(-0.157, 1.247, -0.198), black)
  box(-0.151, 1.091, -0.196, 0.088, 0.131, 0.103, 0.022, slate)
  const weave = canvasTex(128, 128, (ctx) => {
    const rnd = random(519),
      pix = ctx.createImageData(128, 128)
    for (let i = 0; i < 128 * 128; i++) {
      const v = 210 + 25 * rnd() + 19 * ((i + (i >> 7)) % 2)
      pix.data.set([v, v, v, 255], i * 4)
    }
    ctx.putImageData(pix, 0, 0)
  })
  weave.wrapS = weave.wrapT = T.RepeatWrapping
  weave.repeat.set(3, 3)
  const pack = new T.Mesh(
    mergeGeometries(parts),
    new T.MeshStandardMaterial({ map: weave, roughness: 0.8, vertexColors: true })
  )
  pack.name = 'GDUT · canvas daypack'
  pack.castShadow = pack.receiveShadow = true
  return pack
}

// A-pose to downward rest frame, retaining the model's twist around each limb.
function down(v) {
  const spread = atan2(v.x, -v.y)
  return new T.Quaternion().setFromAxisAngle(X, atan2(v.z, hypot(v.x, v.y))).multiply(Q(Z, -spread))
}
const inv = new T.Quaternion()
function local(node, parentWorld, desired) {
  node.quaternion.multiplyQuaternions(inv.copy(parentWorld).invert(), desired)
}
function limb(rig, s) {
  const suffix = s === 1 ? '_l' : '_r'
  const bone = (k) => rig[k + suffix]
  const hip = bone('thigh'),
    knee = bone('calf'),
    ankle = bone('foot')
  const arm = bone('upperarm'),
    fore = bone('lowerarm'),
    hand = bone('hand')
  const A = knee.position.length(),
    B = ankle.position.length(),
    neutral = -(knee.position.y + ankle.position.y)
  const hipRest = down(knee.position),
    kneeRest = down(ankle.position)
  const armRest = down(fore.position),
    foreRest = down(hand.position)
  const upper = new T.Quaternion(),
    lower = new T.Quaternion(),
    foot = new T.Quaternion()
  const upperArm = new T.Quaternion(),
    lowerArm = new T.Quaternion()
  const thighBase = new T.Vector3()
  let placed = false,
    offset = 0,
    stance = false,
    lastT = 0,
    wx = 0,
    wz = 0,
    bearing = 0
  let settle = false,
    lastX = 0,
    lastZ = 0,
    lastHeight = 0,
    lastPitch = 0,
    offsetX = 0,
    offsetZ = 0,
    offsetYaw = 0
  let restX = 0,
    restZ = 0,
    restHeight = 0,
    restPitch = 0,
    delay = 0
  const spread = [-0.165, -0.072, 0.041, 0.233]
  const fingers = ['pinky', 'ring', 'middle', 'index'].map((n) => [1, 2, 3].map((i) => bone(n + '_0' + i)))
  return function pose(
    phase,
    v,
    run,
    walk,
    climb,
    backward,
    bodyWorld,
    hipDrop,
    idle,
    profile,
    motion,
    jump = 0
  ) {
    const t = (phase / TAU + (s < 0 ? 0.5 : 0)) % 1,
      sw = cos(t * TAU)
    // A sprinter is airborne longer. Shorter stance keeps the ankle's
    // travel inside the leg's reach even with a 4.78 m full stride.
    const dash = smooth(5.31, 11.1, v) * run
    const contact = motion ? lerp(0.597, 0.3, run) - 0.109 * dash : lerp(0.554, 0.308, run) - 0.105 * dash
    const air = clamp((t - contact) / (1 - contact), 0, 1),
      lift = sin(air * PI)
    // Flat stance has constant world velocity. The returning foot follows a
    // curved swing with an early heel pickup and delayed knee extension.
    const span = 0.5 * contact * stride(v, run, climb) * walk
    const swing = t < contact ? 1 - (2 * t) / contact : -cos(air * PI) - 0.36 * sin(TAU * air)
    const direction = backward ? -1 : 1
    let dz = span * swing * direction + 0.025 - 0.094 * run * lift + 0.047 * climb * lift
    const toe =
      walk *
        (0.18 * smooth(0.28, 0.53, t) * (1 - smooth(0.57, 0.8, t)) - 0.115 * Math.pow(Math.max(0, sw), 9)) +
      0.9 * run * lift
    let dy =
      neutral +
      hipDrop -
      lift * (0.104 * walk + 0.21 * run + 0.112 * dash + 0.145 * climb) -
      Math.abs(sin(toe)) * (toe > 0 ? 0.16 : 0.065)
    let lateral = s * (0.048 - 0.097 * walk)
    let yaw = s * (0.093 - 0.051 * walk),
      pitchFoot = toe * direction
    if (motion) {
      // Solve in the student's +Z-forward space. The sole rolls around the
      // heel at contact, then around the toe during push-off. Keep the pivot
      // stationary in world space even as pelvis and shoulders counter-rotate.
      const m = motion,
        c = m.c,
        h = m.h,
        support = t <= contact,
        u = air
      const L = m.stride * walk,
        k = 3.8 + run * 1.7 + dash * 3.7
      const curve = u * Math.pow(1 - u, k) - (1 - u) * Math.pow(u, k)
      const travel = support ? contact * 0.5 - t : contact * (smooth(0, 1, u) - 0.5) - (1 - contact) * curve
      const start = lerp(-0.223, 0.108, run) + 0.089 * dash
      const roll = lerp(0.734, 0.945, run)
      const pivot = support
        ? start * (1 - smooth(0, 0.19, t / contact)) + roll * smooth(0.53, 1, t / contact)
        : lerp(roll, start, smooth(0.072, 0.86, u)) + 0.12 * run * sin(PI * u)
      pitchFoot = pivot * walk
      const side = s * lerp(0.145, 0.076 - 0.016 * run, walk)
      const target = lerp(0.012, -0.09 - 0.049 * run, walk) + travel * L
      let x = side,
        z = target
      const plant = support && walk > 0.36
      if (plant && stance && t >= lastT && !m.reset) {
        const a = wx - m.x,
          b = wz - m.z
        offsetX = clamp(-c * a + h * b - x, -0.179, 0.179)
        offsetZ = clamp(-h * a - c * b - z, -0.097, 0.097)
        offsetYaw = clamp(atan2(sin(bearing - m.angle), cos(bearing - m.angle)), -0.36, 0.36)
      } else if (plant) {
        wx = m.x - c * x - h * z
        wz = m.z + h * x - c * z
        bearing = m.angle
        offsetX = offsetZ = offsetYaw = 0
      }
      if (m.reset || !walk) offsetX = offsetZ = offsetYaw = 0
      const release = (1 - smooth(0, 0.65, u)) * walk
      x += offsetX * release
      z += offsetZ * release
      yaw += offsetYaw * release
      stance = plant
      lastT = t
      const sn = sin(pitchFoot),
        co = cos(pitchFoot)
      // Vertical distances from ankle to measured shoe outline, including
      // the rig's fixed Root translation. Retain a little toe clearance.
      const ankle = Math.max(
        -0.101 * sn + 0.054 * co,
        -0.067 * sn + 0.06 * co,
        -0.023 * sn + 0.064 * co,
        0.091 * sn + 0.069 * co,
        0.152 * sn + 0.066 * co,
        0.198 * sn + 0.058 * co
      )
      const rollZ = (pitchFoot < 0 ? -0.084 : 0.182) * (1 - co) + 0.061 * sn
      x += sin(yaw) * rollZ
      z += cos(yaw) * rollZ
      const push = 1 - smooth(0.04, 0.25, u)
      let height =
        ankle +
        0.004 +
        walk *
          (Math.pow(Math.max(0, lift), 1.43) *
            (0.048 + run * 0.206 + dash * 0.069) *
            (1 + 0.54 * run * cos(u * PI)) +
            0.035 * smooth(0, 0.09, u) * push)
      if (m.rest < 0.42 && settle && !m.reset) {
        if (m.rest === 0) {
          restX = lastX
          restZ = lastZ
          restHeight = lastHeight
          restPitch = lastPitch
          delay = t < 0.5 ? 0.147 : 0
        }
        // Let the non-weight-bearing shoe settle first. A short closing
        // step prevents dragging two flat soles back together on key-up.
        const f = smooth(delay, delay + 0.212, m.rest)
        x = lerp(restX, s * 0.145, f)
        z = lerp(restZ, 0.012, f)
        pitchFoot = lerp(restPitch, 0, f)
        const reach = Math.min(1, hypot(restZ - 0.012, restX - s * 0.145) * 5)
        height = lerp(restHeight, 0.073, f) + 0.071 * reach * sin(PI * f)
      }
      // During a sudden release, finish lowering the lifted shoe instead of
      // snapping the airborne leg back to the bind stance in a single frame.
      if (settle && !m.reset) {
        const rate = m.dt * (3.3 + Math.min(v, Math.abs(m.speed)) * 1.74)
        x = lastX + clamp(x - lastX, -m.dt * 2.4, m.dt * 2.4)
        z = lastZ + clamp(z - lastZ, -rate, rate)
        height = lastHeight + clamp(height - lastHeight, -m.dt * 4.7, m.dt * 6.7)
        pitchFoot = lastPitch + clamp(pitchFoot - lastPitch, -m.dt * 14, m.dt * 14)
        height = Math.max(height, Math.sin(pitchFoot) * 0.198 + Math.cos(pitchFoot) * 0.058)
      }
      lastX = x
      lastZ = z
      lastHeight = height
      lastPitch = pitchFoot
      settle = true
      thighBase.copy(hip.position).applyQuaternion(rig.pelvis.quaternion).add(rig.pelvis.position)
      const off = x - thighBase.x
      dy = thighBase.y - height
      dz = z - thighBase.z
      lateral = atan2(off, hypot(dy, dz))
      const scale = 1 / Math.max(0.91, cos(lateral))
      dy *= scale
      dz *= scale
    } else {
      stance = settle = false
    }
    if (profile) {
      // Fit heel, ball and toe to the actual stair noses. Their positions
      // depend on ankle pitch, lateral stance and the player's heading.
      thighBase.copy(hip.position).applyQuaternion(rig.pelvis.quaternion).add(rig.pelvis.position)
      const x = thighBase.x + sin(lateral) * (A + B)
      if (air > 0.37 && air < 0.66) placed = false
      if (!placed && (air > 0.66 || !air)) {
        // Predict the toe location at the end of the returning stride.
        const travel = air ? (1 - air) * (1 - contact) * stride(v, run, climb) : 0
        offset = profile.place(x, thighBase.z + (air ? span + 0.025 + travel : dz))
        placed = true
      }
      dz += offset * (air < 0.5 ? smooth(0.41, 0, air) : smooth(0.66, 0.97, air)) * walk * profile.grade
      // On a descent steeper than 1:1, a landing can span several treads.
      // Centre the heel on a step within leg reach, rather than centring
      // the forefoot while the heel still catches the previous riser.
      if (profile.down > 0.95 && profile.tread(x, -0.25) - profile.tread(x, 0.25) > 0.5) {
        const weight = 1 - smooth(0.03, 0.44, lift)
        const heel = Math.min(0.124, thighBase.z + dz)
        dz += (heel + profile.place(x, heel - 0.145) - thighBase.z - dz) * weight
      }
      // Shorten the last sideways step before the shoe reaches a post.
      // The foot outline extends about 20 cm beyond the ankle.
      if (profile.limit) dz = profile.limit(x, thighBase.z + dz) - thighBase.z
      const z = thighBase.z + dz
      const c = cos(pitchFoot),
        sn = sin(pitchFoot),
        u = sin(yaw),
        w = cos(yaw)
      const floor = (d, h, r) => {
        const off = d * c - h * sn
        const a = x + off * u,
          b = z + off * w
        const surface = Math.max(profile.tread(a + r * w, b - r * u), profile.tread(a - r * w, b + r * u))
        return surface + d * sn + h * c
      }
      const sole = Math.max(
        floor(-0.101, 0.054, 0.035),
        floor(-0.067, 0.06, 0.035),
        floor(-0.023, 0.064, 0.038),
        floor(0.091, 0.069, 0.046),
        floor(0.152, 0.066, 0.038),
        floor(0.198, 0.058, 0.021)
      )
      dy = thighBase.y - sole - 0.006 - lift * (0.097 * walk + 0.172 * run + 0.123 * climb)
    } else {
      placed = false
      offset = 0
    }
    let r = clamp(hypot(dy, dz), 0.01, A + B - 0.00001)
    if (motion) {
      const reach = A + B - 0.013
      if (r > reach) r = reach + 0.01 * (1 - Math.exp(-(r - reach) * 100))
    }
    const aim = -atan2(dz, dy)
    const thigh = aim - acos(clamp((A * A + r * r - B * B) / (2 * r * A), -1, 1))
    const shin = aim + acos(clamp((B * B + r * r - A * A) / (2 * r * B), -1, 1))
    const tuck = smooth(0, 0.46, jump)
    upper
      .setFromAxisAngle(X, lerp(thigh, -0.58 + s * 0.22, tuck))
      .multiply(Q(Z, lateral))
      .multiply(hipRest)
    lower
      .setFromAxisAngle(X, lerp(shin, 0.58 + s * 0.12, tuck))
      .multiply(Q(Z, lateral))
      .multiply(kneeRest)
    foot.setFromAxisAngle(Y, yaw).multiply(Q(X, pitchFoot))
    local(hip, rig.pelvis.quaternion, upper)
    local(knee, upper, lower)
    local(ankle, lower, foot)
    const drive = cos(t * TAU - (motion ? 0.345 - 0.54 * run : 0.116 + 0.085 * run)),
      lag = sin(t * TAU - 0.24)
    const pitch =
      0.087 +
      drive * walk * (0.321 + 0.31 * run + 0.24 * dash - 0.072 * climb) * direction +
      0.274 * run +
      (motion ? 0.058 * walk + 0.079 * run : 0) +
      idle * 0.018 +
      s * 0.026 * (1 - walk)
    const elbow =
      0.253 + 0.163 * walk + 0.802 * run + 0.16 * dash + climb * 0.083 - 0.081 * drive + 0.074 * lag * walk
    upperArm
      .setFromAxisAngle(X, lerp(pitch, -0.43 - s * 0.34, tuck))
      .multiply(Q(Z, s * (0.178 + 0.028 * run)))
      .multiply(armRest)
    lowerArm
      .setFromAxisAngle(X, lerp(pitch - elbow, -1.15 - s * 0.34, tuck))
      .multiply(Q(Z, s * (0.033 - 0.111 * run)))
      .multiply(foreRest)
    local(arm, bodyWorld, upperArm)
    local(fore, upperArm, lowerArm)
    hand.rotation.set(
      0.102 - 0.101 * run + 0.063 * walk * lag,
      -s * (0.062 + 0.027 * drive),
      s * (0.074 + 0.054 * walk * lag)
    )
    // Loose hands at rest, relaxed fists on a run.
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++) {
        const grip = 0.019 * idle + 0.022 * walk * lag - 0.013 * j
        fingers[i][j].rotation.set(
          !j ? spread[i] : 0.035,
          -s * (0.251 + 0.043 * (3 - i) + 0.285 * run + grip),
          -s * (0.177 + 0.315 * run + grip)
        )
      }
  }
}
function stride(v, run, climb) {
  return lerp(
    lerp(
      1.18 + Math.min(v, 2.2) * 0.164,
      2.32 + Math.min(1, Math.max(0, v - 4) * 0.37) + 1.46 * smooth(5.31, 11.1, v),
      run
    ),
    0.89,
    climb
  )
}
// Optional sun visor for the campus pool, batched with its brim and button.
function ballcap() {
  const crown = new T.SphereGeometry(1, 24, 12, 0, TAU, 0, 1.69).scale(0.102, 0.111, 0.126)
  const rim = new T.CylinderGeometry(0.102, 0.103, 0.014, 24, 1, true)
    .scale(1, 1, 1.233)
    .translate(0, -0.012, 0)
  const peak = new T.CylinderGeometry(1, 1, 0.005, 32).scale(0.092, 1, 0.069)
  const pos = peak.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) - 2.36 * pos.getX(i) ** 2)
  peak.computeVertexNormals()
  peak.rotateX(0.091).translate(0, -0.008, 0.133)
  const button = new T.SphereGeometry(0.008, 10, 6).scale(1, 0.54, 1).translate(0, 0.111, 0)
  const hat = new T.Mesh(
    mergeGeometries([crown, rim, peak, button]),
    new T.MeshStandardMaterial({ roughness: 0.88 })
  )
  hat.name = '遮阳帽'
  hat.castShadow = hat.receiveShadow = true
  return hat
}
let packSource, shadeSource, hatSource
const sources = []
export async function makeAvatar(female = false) {
  const key = +female
  if (!sources[key])
    sources[key] = new GLTFLoader()
      .parseAsync((female ? studentFile : heroFile).buffer, '')
      .then((asset) => prepareStudent(asset, female))
  const model = clone((await sources[key]).scene)
  let top, shirt, skin, shoes, skeleton, relax, blink, eyelash
  const root = new T.Group(),
    rig = {}
  root.name = '广工 · 步行'
  model.rotation.y = PI
  root.add(model)
  model.traverse((o) => {
    if (o.isBone) rig[o.name] = o
    if (o.isMesh) {
      o.castShadow = o.receiveShadow = true
      o.frustumCulled = false
      // glTF splits the skin at material boundaries. Reuse one bone texture
      // per student so the renderer uploads the pose once per frame.
      if (o.isSkinnedMesh) {
        if (!skeleton) skeleton = o.skeleton
        else if (o.skeleton.bones.every((b, i) => skeleton.bones[i] === b)) o.skeleton = skeleton
      }
      if (o.material.name.startsWith('eyeb')) {
        o.material.forceSinglePass = true
        o.material.transparent = true
        o.material.alphaTest = 0.012
        o.material.depthWrite = false
        o.material.opacity = female ? 0.73 : 0.91
      }
      if (o.material.name.startsWith('eyelash')) {
        if (!female) eyelash = o
        o.material.forceSinglePass = true
        o.material.transparent = true
        o.material.alphaTest = 0.03
        o.material.depthWrite = false
        o.material.opacity = 0.49
      }
      if (o.material.name === 'skin') {
        skin = o.material = o.material.clone()
        blink = o.morphTargetInfluences
      }
      if (o.material.name === 'shoes05') shoes = o.material = o.material.clone()
      if (o.geometry.attributes._jersey) {
        top = o.geometry.attributes._jersey
        // Only the dynamic tint attribute is private; all mesh data stays shared.
        const g = new T.BufferGeometry()
        g.setIndex(o.geometry.index)
        for (const k in o.geometry.attributes) g.setAttribute(k, o.geometry.attributes[k])
        shirt = new T.BufferAttribute(new Float32Array(top.count * 3).fill(1), 3)
        g.setAttribute('color', shirt)
        o.geometry = g
        if (!female) relax = campusShirt(o)
        o.material.vertexColors = true
      }
      if (o.material.map) o.material.map.anisotropy = 4
    }
  })
  const fringe = female ? null : hairLocks(model, rig.head)
  const hat = (hatSource ??= ballcap()).clone()
  hat.position.set(0, female ? 0.079 : 0.087, female ? 0.012 : 0.006)
  hat.rotation.x = -0.068
  hat.visible = false
  hat.material = hat.material.clone()
  rig.head.add(hat)
  const pack = (packSource ??= rucksack()).clone()
  pack.material = pack.material.clone()
  const chest = new T.Vector3()
  rig.spine_03.getWorldPosition(chest)
  pack.position.copy(model.worldToLocal(chest)).negate()
  if (female) {
    pack.scale.set(0.93, 1.014, 0.97)
    pack.position.z -= 0.018
    pack.position.y -= 0.014
  }
  const packPos = pack.position.clone()
  rig.spine_03.add(pack)
  const shade = (shadeSource ??= new T.Mesh(
    new T.PlaneGeometry(0.88, 1.09),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      map: canvasTex(64, 64, (g) => {
        const grad = g.createRadialGradient(32, 32, 2, 32, 32, 32)
        grad.addColorStop(0, 'rgba(10,14,21,.49)')
        grad.addColorStop(0.58, 'rgba(9,14,22,.21)')
        grad.addColorStop(1, 'rgba(0,0,0,0)')
        g.fillStyle = grad
        g.fillRect(0, 0, 64, 64)
      }),
    })
  )).clone()
  shade.name = '脚下阴影'
  shade.rotation.x = -PI / 2
  shade.position.y = 0.018
  root.add(shade)
  const home = rig.pelvis.position.clone(),
    qBody = new T.Quaternion()
  const left = limb(rig, 1),
    right = limb(rig, -1)
  let ridePose,
    wasRiding = false
  let phase = 0,
    clock = 0,
    v = 0,
    stairs = 0
  const moving = { x: 0, z: 0, angle: 0, c: 1, h: 0, dt: 0, reset: true, stride: 1, speed: 0, rest: 1 }
  let tracked = false,
    lean = 0,
    leanTurn = 0,
    stanceBlend = 0
  const tint = new T.Color()
  function dress(a) {
    relax?.()
    if (fringe) fringe.visible = false
    if (top) {
      const c = tint.setHex(a.top),
        jeans = new T.Color(a.pants).multiplyScalar(2.2).lerp(new T.Color(0xffffff), 0.43)
      for (let i = 0; i < shirt.count; i++) {
        const dye = top.getX(i) ? c : jeans
        shirt.setXYZ(i, dye.r, dye.g, dye.b)
      }
      shirt.needsUpdate = true
    }
    hat.visible = a.riding || a.offset < 1.8
    hat.material.color.setHex(a.riding ? 0x385179 : a.pants)
    pack.visible = !!a.bag
    pack.material.color.setHex(a.bag).multiplyScalar(2.1).lerp(tint.setHex(0xffffff), 0.45)
    skin.color.setHex(a.face).lerp(tint.setHex(0xffffff), 0.64)
    shoes.color.setHex(a.shoes)
    phase = a.offset
    v = a.speed
    clock = phase
  }
  function animate(dt, speed, climbing = false, pedal, at, profile, lift = 0) {
    const riding = pedal !== undefined
    clock += dt
    if (blink) {
      const t = (clock + 0.32) % 8.91
      const wait = t < 3.14 ? 2.59 : t < 5.74 ? 5.11 : 8.41
      const amount = smooth(-0.071, 0, t - wait) * smooth(0.104, 0.018, t - wait)
      blink[0] = amount
      eyelash.visible = amount < 0.42
    }
    const live =
      !female && at === undefined && !riding && !climbing && !profile && (!root.parent || root.parent.isScene)
    const old = v
    v += (Math.abs(speed) - v) * (1 - Math.exp(-dt * (live ? 13 : 17)))
    if (at !== undefined) v = Math.abs(speed)
    let walk = smooth(0, 0.86, v)
    const idle = sin(clock * 2.43)
    stairs += ((climbing ? walk : 0) - stairs) * (1 - Math.exp(-dt * 13))
    const run = smooth(2.25, 3.78, v) * (1 - stairs)
    const dash = smooth(5.31, 11.1, v) * run
    let motion = null
    if (live) {
      const m = (motion = moving),
        a = root.rotation.y,
        x = root.position.x,
        z = root.position.z
      const dx = x - m.x,
        dz = z - m.z,
        d = hypot(dx, dz),
        turn = atan2(sin(a - m.angle), cos(a - m.angle))
      m.reset = !tracked || d > Math.max(1, dt * 16) || dt > 0.14
      const drive = Math.abs(speed)
      m.rest = drive > 0.04 || m.reset ? 1 : Math.abs(m.speed) > 0.04 ? 0 : Math.min(1, m.rest + dt)
      m.x = x
      m.z = z
      m.c = cos(a)
      m.h = sin(a)
      m.angle = a
      m.dt = dt
      m.speed = speed
      const ramp = 1 - Math.exp(-dt * 11)
      lean += (clamp((drive - old) * 0.85, -1, 1) - lean) * ramp
      leanTurn += ((m.reset ? 0 : clamp((turn / Math.max(0.01, dt)) * 0.22, -1, 1)) - leanTurn) * ramp
      stanceBlend += (+(drive > 0.04) - stanceBlend) * (1 - Math.exp(-dt * (drive > 0.04 ? 11 : 9)))
      walk = Math.min(walk, smooth(0.01, 0.93, stanceBlend))
      // Distance-based phase prevents skidding when render and simulation
      // have different timesteps. Explicit crowd rows keep their shared cycle.
      m.stride = lerp(0.68 + Math.min(v, 1.9) * 0.506, stride(v, run, 0), run)
      const distance = !m.reset && d > 1e-6 ? d : drive * dt
      phase = (phase + TAU * Math.min(dt * 2.55, distance / m.stride)) % TAU
    } else {
      lean = leanTurn = 0
      stanceBlend = walk
      phase = at ?? (phase + TAU * dt * Math.min(2.47, v / stride(v, run, stairs))) % TAU
    }
    tracked = live
    if (riding) {
      ridePose ??= cyclist(rig, female)
      ridePose(pedal, clock)
      pack.position.y = packPos.y + 0.004 * sin(pedal * 2 + 0.45)
      pack.rotation.z = 0.009 * sin(pedal - 0.41)
      wasRiding = true
      return
    }
    if (wasRiding) {
      rig.thumb_01_l.quaternion.identity()
      rig.thumb_01_r.quaternion.identity()
      wasRiding = false
    }
    const bend = cos(2 * phase),
      sway = cos(phase - (live ? 0.21 - 0.47 * run : 0))
    const hipDrop = live
      ? lerp(
          -0.006,
          lerp(
            -0.039 - 0.029 * cos(2 * phase - 0.29),
            -0.049 - 0.031 * cos(2 * phase - 1.73 + 0.49 * dash),
            run
          ),
          walk
        )
      : lerp(-0.006, -0.044 - 0.035 * bend, walk) +
        run * (-0.014 - 0.046 * sin(2 * phase)) -
        0.018 * stairs -
        (0.045 + 0.048 * (profile?.down || 0)) * (profile?.grade || 0)
    rig.pelvis.position.copy(home)
    rig.pelvis.position.x +=
      (live ? 0.024 - 0.013 * run : 0.023) * walk * sin(phase - (live ? 0.31 : 0)) +
      0.008 * (1 - walk) * sin(clock * 1.24)
    rig.pelvis.position.y += hipDrop
    rig.pelvis.rotation.set(
      0,
      -(live ? 0.095 : 0.07) * walk * sway,
      (live ? -0.031 : 0.028) * walk * sin(phase)
    )
    rig.spine_01.rotation.set(
      0.021 + 0.083 * run + 0.108 * dash + 0.059 * stairs + 0.094 * lean,
      0.062 * walk * sway,
      (live ? 0.018 : -0.025) * walk * sin(phase) + 0.09 * leanTurn * walk
    )
    rig.spine_02.rotation.set(0.005 * idle + 0.019 * walk + 0.047 * run, 0.062 * walk * sway, 0.002 * idle)
    rig.spine_03.rotation.set(0.009 * walk * bend + 0.012 * idle, 0.077 * walk * sway, 0)
    rig.neck_01.rotation.set(
      -0.034 - 0.082 * run - 0.068 * dash - 0.055 * lean,
      -0.048 * walk * sway + 0.14 * leanTurn * walk,
      -0.045 * leanTurn * walk
    )
    rig.head.rotation.set(
      -0.019 + 0.016 * idle - 0.022 * run,
      -0.059 * walk * sway + 0.142 * (1 - walk) * sin(clock * 0.84),
      0.008 * idle
    )
    qBody
      .copy(rig.pelvis.quaternion)
      .multiply(rig.spine_01.quaternion)
      .multiply(rig.spine_02.quaternion)
      .multiply(rig.spine_03.quaternion)
    pack.position.y = packPos.y + 0.006 * walk * sin(phase * 2 + 0.45)
    pack.rotation.z = 0.014 * walk * sin(phase - 0.41)
    left(phase, v, run, walk, stairs, speed < 0, qBody, hipDrop, idle, profile, motion, lift)
    right(phase, v, run, walk, stairs, speed < 0, qBody, hipDrop, idle, profile, motion, lift)
  }
  animate(0, 0)
  // Freeze two cycles once. All outdoor instances sample immutable rows,
  // including the depth pass. Accessory transforms follow the same bones.
  function batch(parent, capacity) {
    const frames = 32,
      rows = 2 * frames + 1,
      stride = skeleton.bones.length * 16
    const palette = new T.DataTexture(
      new Float32Array(rows * stride),
      stride / 4,
      rows,
      T.RGBAFormat,
      T.FloatType
    )
    const skins = [],
      head = [],
      chest = []
    model.traverse((o) => {
      if (o.isSkinnedMesh) skins.push(o)
    })
    const meshMat = fabric(skins, palette),
      depthMat = fabric(skins, palette, true)
    const groups = [1, 2].map((tier) => {
      const mesh = buildSkin(skins, tier, meshMat, parent, female, capacity)
      mesh.name = '校园行人 · ' + (female ? '女' : '男') + (tier === 1 ? '中景' : '远景')
      mesh.castShadow = mesh.receiveShadow = true
      mesh.customDepthMaterial = depthMat
      return mesh
    })
    model.rotation.y = 0
    for (let row = 0; row < rows; row++) {
      const t = (TAU * (row % frames)) / frames
      animate(0, row === 2 * frames ? 0 : 1.347, false, row >= frames && row < 2 * frames ? t : undefined, t)
      root.updateMatrixWorld(true)
      skeleton.update()
      palette.image.data.set(skeleton.boneMatrices, row * stride)
      head.push(hat.matrixWorld.clone())
      chest.push(pack.matrixWorld.clone())
    }
    palette.needsUpdate = true
    model.rotation.y = PI
    root.updateMatrixWorld(true)
    return { groups, frames, head, chest, flush, palette }
  }
  return { root, animate, dress, batch }
}
