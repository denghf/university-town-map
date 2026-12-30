import * as T from 'three'
import { clamp } from '../shared/math.js'
const { abs, min, max } = Math
// The existing parked meshes already contain all seven parts in one
// geometry. Reuse those buffers, the number-plate atlas and the paint
// shader. Only the axle and optical tags are unique to moving traffic.
export function parts(source, spec, lod) {
  const geo = new T.BufferGeometry(),
    src = source.geometry
  for (const [name, attribute] of Object.entries(src.attributes))
    if (name !== 'livery') geo.setAttribute(name, attribute)
  geo.setIndex(src.index)
  const { finish, position } = src.attributes,
    n = position.count,
    tag = new T.BufferAttribute(new Float32Array(n * 4), 4)
  const wheelX = spec.w / 2 - 0.129,
    wheelZ = spec.wb / 2
  // Last four components are FL, FR, RL, RR. Determine each wheel's
  // vertex count from the side change at the final axle. L2 uses discs.
  let wheelCount = 0
  if (lod < 2) {
    for (let i = n - 1; i >= 0 && position.getX(i) > 0 && position.getZ(i) > 0; i--) wheelCount++
  }
  for (let i = 0; i < n; i++) {
    if (wheelCount && i >= n - 4 * wheelCount) {
      const x = position.getX(i) > 0 ? wheelX : -wheelX,
        z = position.getZ(i) > 0 ? wheelZ : -wheelZ
      tag.setXYZW(i, x, spec.r, z, 2)
    } else {
      const r = finish.getX(i),
        m = finish.getY(i),
        z = position.getZ(i)
      const x = position.getX(i),
        y = position.getY(i)
      // Use the actual light guides, including the outer return and mirror
      // repeater. Positive x is the driver's right. No billboard can drift.
      if (abs(r - 0.19) < 0.002 && abs(m - 0.35) < 0.002 && z < 0) tag.setXYZW(i, x, 0, 0, 1)
      if (
        !lod &&
        abs(r - 0.18) < 0.002 &&
        abs(m - 0.55) < 0.002 &&
        abs(x) > spec.w * 0.49 &&
        abs(y - spec.belt - 0.072) < 0.023
      )
        tag.setXYZW(i, x, 1, 0, 1)
      if (
        z > 0 &&
        ((abs(r - 0.16) < 0.002 && abs(m - 0.15) < 0.002) ||
          (lod === 2 && abs(r - 0.2) < 0.002 && abs(m - 0.27) < 0.002))
      )
        tag.setXYZW(i, x, 0, +(y > spec.h - 0.23), -1)
    }
  }
  geo.setAttribute('component', tag)
  return geo
}
// Only L0 has a cabin. The seats, seated student and glazing share one
// instanced draw per near model. Submit opaque interior triangles first,
// followed by the existing factory pane triangles. The depth buffer keeps
// the driver in front of the far window and behind the near one.
export function cabin(geo, spec, heads) {
  const { position: base, finish, normal: bn } = geo.attributes
  const eye = [1.205, 1.344, 1.205, 1.625, 1.217][spec.id]
  const z = [-0.145, -0.162, -0.095, -0.09, -0.117][spec.id]
  const pos = [],
    norm = [],
    col = [],
    panel = [],
    pivot = [],
    idx = []
  let joint = 0
  const rimZ = z - 0.415,
    rimY = eye - 0.249
  const c = new T.Color(),
    p = new T.Vector3(),
    n = new T.Vector3(),
    q = new T.Quaternion()
  const e = new T.Euler(),
    up = new T.Vector3(0, 1, 0),
    axis = new T.Vector3()
  function add(g, color, x, y, z, w = 1, h = 1, l = 1, tilt = 0, turn = 0) {
    const { position: v, normal, color: tint } = g.attributes,
      k = pos.length / 3
    c.setHex(color)
    if (tilt.isQuaternion) q.copy(tilt)
    else q.setFromEuler(e.set(tilt, turn, 0))
    for (let i = 0; i < v.count; i++) {
      p.set(v.getX(i) * w, v.getY(i) * h, v.getZ(i) * l).applyQuaternion(q)
      n.set(normal.getX(i) / w, normal.getY(i) / h, normal.getZ(i) / l)
        .normalize()
        .applyQuaternion(q)
      pos.push(x + p.x, y + p.y, z + p.z)
      norm.push(n.x, n.y, n.z)
      panel.push(-joint)
      // Forearms follow the rim at the wrist, fading to a fixed elbow.
      pivot.push(joint === 3 ? clamp((rimZ + 0.276 - z - p.z) / 0.248, 0, 1) : 1, rimY, rimZ)
      if (tint) col.push(c.r * tint.getX(i), c.g * tint.getY(i), c.b * tint.getZ(i))
      else col.push(c.r, c.g, c.b)
    }
    if (g.index) for (const i of g.index.array) idx.push(k + i)
    else for (let i = 0; i < v.count; i++) idx.push(k + i)
  }
  const box = new T.BoxGeometry(),
    ball = new T.SphereGeometry(0.5, 8, 6)
  const rod = new T.CylinderGeometry(1, 1, 1, 7)
  function tube(color, x, y, z, u, v, w, r) {
    axis.set(u - x, v - y, w - z)
    const length = axis.length()
    q.setFromUnitVectors(up, axis.normalize())
    add(rod, color, (x + u) / 2, (y + v) / 2, (z + w) / 2, r, length, r, q)
  }
  const leather = 0x25282d,
    skin = 0xc28a70
  const shirt = [0x547388, 0x818c8b, 0x9b8a79, 0x485869, 0x63727a][spec.id]
  // The parked shell has a solid belt-height deck. Trim only the patch
  // between the two sills and line its opening with the dark lower cabin.
  const mid = (spec.A + spec.D) * 0.5,
    len = spec.D - spec.A
  add(box, leather, 0, spec.belt - 0.245, mid, spec.w - 0.32, 0.462, len - 0.3)
  add(box, 0x1a1c21, 0, spec.belt - 0.049, z - 0.708, spec.w - 0.41, 0.21, 0.29, 0.045)
  add(box, leather, 0, spec.belt - 0.023, spec.D - 0.46, spec.w - 0.45, 0.206, 0.79)
  for (const side of [-1, 1]) {
    add(box, leather, 0.37 * side, eye - 0.347, z + 0.238, 0.45, 0.5, 0.126, 0.13)
    add(ball, 0x393b3d, 0.37 * side, eye - 0.072, z + 0.239, 0.268, 0.211, 0.136, 0.09)
  }
  // A shallow visor hides the third brake lamp from inside the cabin.
  const rearLamp = spec.h - 0.058 - (spec.id < 2 ? 0.068 : 0.043) + 0.026
  add(box, 0x16191b, 0, rearLamp, spec.S - 0.02, 0.474, 0.05, 0.052)
  const x = -0.37
  add(ball, shirt, x, eye - 0.354, z + 0.074, 0.405, 0.495, 0.26)
  add(ball, shirt, x, eye - 0.212, z + 0.064, 0.465, 0.198, 0.26)
  tube(skin, x, eye - 0.177, z + 0.044, x, eye - 0.04, z + 0.019, 0.064)
  joint = 1
  for (const head of heads) add(head, 0xfff0e4, x, eye, z + 0.022, 0.967, 0.967, 0.967)
  joint = 2
  add(new T.TorusGeometry(0.184, 0.018, 5, 22), 0x191a1c, x, rimY, rimZ, 1, 1, 1, -0.235)
  add(box, 0x24262a, x, rimY, rimZ, 0.339, 0.041, 0.038)
  add(ball, 0x202226, x, rimY, rimZ, 0.158, 0.118, 0.065)
  for (const side of [-1, 1]) {
    const elbow = x + side * 0.19,
      grip = x + side * 0.166
    joint = 0
    tube(shirt, x + side * 0.153, eye - 0.2, z + 0.07, elbow, eye - 0.325, z - 0.139, 0.062)
    joint = 3
    tube(skin, elbow, eye - 0.325, z - 0.139, grip, rimY + 0.077, rimZ - 0.02, 0.044)
    joint = 2
    add(ball, skin, grip, rimY + 0.077, rimZ - 0.018, 0.079, 0.092, 0.092)
    add(ball, skin, grip - side * 0.028, rimY + 0.09, rimZ + 0.005, 0.031, 0.06, 0.036, -0.49, side * 0.41)
  }
  joint = 0
  tube(0x14161a, -0.622, eye - 0.134, z + 0.171, -0.526, eye - 0.162, z - 0.017, 0.024)
  tube(0x14161a, -0.526, eye - 0.162, z - 0.017, -0.23, eye - 0.443, z - 0.1, 0.021)
  const keep = [],
    glass = new Map(),
    src = geo.index.array
  function pane(i) {
    if (glass.has(i)) return glass.get(i)
    const k = panel.length
    glass.set(i, k)
    panel.push(1)
    pivot.push(0, 0, 0)
    pos.push(base.getX(i), base.getY(i), base.getZ(i))
    norm.push(bn.getX(i), bn.getY(i), bn.getZ(i))
    col.push(0.019, 0.047, 0.074)
    return k
  }
  for (let i = 0; i < src.length; i += 3) {
    const a = src[i],
      b = src[i + 1],
      f = src[i + 2]
    const y = (base.getY(a) + base.getY(b) + base.getY(f)) / 3
    if (
      finish.getZ(a) === 1 &&
      abs(bn.getY(a)) > 0.64 &&
      y > spec.belt - 0.055 &&
      y < spec.belt + 0.083 &&
      min(base.getZ(a), base.getZ(b), base.getZ(f)) > spec.A + 0.018 &&
      max(base.getZ(a), base.getZ(b), base.getZ(f)) < spec.D - 0.057 &&
      max(abs(base.getX(a)), abs(base.getX(b)), abs(base.getX(f))) < spec.w * 0.5 - 0.116
    )
      continue
    if (abs(finish.getX(a) - 0.082) < 0.0001) {
      const X = abs((base.getX(a) + base.getX(b) + base.getX(f)) / 3),
        Z = (base.getZ(a) + base.getZ(b) + base.getZ(f)) / 3
      if (
        X < spec.w * 0.5 &&
        y > spec.belt - 0.087 &&
        Z > spec.A - 0.15 &&
        (Z < spec.R - 0.001 || (abs(bn.getX(a)) > 0.57 && Z < spec.D))
      ) {
        idx.push(pane(a), pane(b), pane(f))
        continue
      }
    }
    keep.push(a, b, f)
  }
  geo.setIndex(keep)
  const kit = new T.BufferGeometry()
  for (const [name, array, size] of [
    ['position', pos, 3],
    ['normal', norm, 3],
    ['color', col, 3],
    ['pane', panel, 1],
    ['pivot', pivot, 3],
  ])
    kit.setAttribute(name, new T.Float32BufferAttribute(array, size))
  kit.setIndex(idx)
  kit.setAttribute('runningGear', geo.attributes.runningGear)
  return kit
}
