import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { smooth } from '../shared/math.js'
import { shuttleTyreRadius as tyre } from '../shared/vehicleSpecs.js'
const { PI, abs, max } = Math
function bake(fine, alpha = false) {
  const pos = [],
    nor = [],
    col = [],
    uvs = [],
    tri = []
  const box = new T.BoxGeometry(),
    flat = new T.PlaneGeometry(),
    ball = new T.SphereGeometry(0.5, fine ? 7 : 6, fine ? 5 : 4)
  const rod = new T.CylinderGeometry(1, 1, 1, fine ? 6 : 5),
    Y = new T.Vector3(0, 1, 0)
  const v = new T.Vector3(),
    n = new T.Vector3(),
    c = new T.Color(),
    q = new T.Quaternion()
  const dir = new T.Vector3(),
    eul = new T.Euler()
  function add(geo, tint, x, y, z, w = 1, h = 1, l = 1, rx = 0, ry = 0, rz = 0, tag = -1) {
    const { position: p, normal: normal, color, uv } = geo.attributes
    const start = pos.length / 3
    if (rx?.isQuaternion) q.copy(rx)
    else q.setFromEuler(eul.set(rx, ry, rz))
    c.setHex(tint)
    for (let i = 0; i < p.count; i++) {
      v.set(p.getX(i) * w, p.getY(i) * h, p.getZ(i) * l).applyQuaternion(q)
      n.set(normal.getX(i) / w, normal.getY(i) / h, normal.getZ(i) / l)
        .normalize()
        .applyQuaternion(q)
      pos.push(x + v.x, y + v.y, z + v.z)
      nor.push(n.x, n.y, n.z)
      if (color) col.push(color.getX(i) * c.r, color.getY(i) * c.g, color.getZ(i) * c.b)
      else col.push(c.r, c.g, c.b)
      if (alpha) col.push(typeof tag === 'function' ? tag(uv.getX(i), uv.getY(i)) : tag)
      if (!alpha && tag >= 0 && tag < 4)
        uvs.push((4 + uv.getX(i) * 872) / 1024, 1 - (tag * 128 + 3 + (1 - uv.getY(i)) * 110) / 640)
      else uvs.push(tag === 4 ? 0.981 : tag === 5 ? 0.958 : 0.906, 0.5)
    }
    if (geo.index) for (const idx of geo.index.array) tri.push(start + idx)
    else for (let i = 0; i < p.count; i++) tri.push(start + i)
  }
  function tube(t, x, y, z, u, v, w, r) {
    dir.set(u - x, v - y, w - z)
    const h = dir.length()
    q.setFromUnitVectors(Y, dir.normalize())
    add(rod, t, (x + u) / 2, (y + v) / 2, (z + w) / 2, r, h, r, q)
  }
  function block(t, x, y, z, w, h, d, r = 0, rx = 0, ry = 0) {
    if (!fine || !r) add(box, t, x, y, z, w, h, d, rx, ry)
    else add(new RoundedBoxGeometry(w, h, d, 1, r), t, x, y, z, 1, 1, 1, rx, ry)
  }
  function plate(id, x, y, z, w, h, ry = 0) {
    add(flat, 0xffffff, x, y, z, w, h, 1, 0, ry, 0, id)
  }
  function ell(...args) {
    add(ball, ...args)
  }
  function end() {
    const geo = new T.BufferGeometry()
    for (const [name, values, k] of [
      ['position', pos, 3],
      ['normal', nor, 3],
      ['color', col, alpha ? 4 : 3],
      ['uv', uvs, 2],
    ])
      geo.setAttribute(name, new T.Float32BufferAttribute(values, k))
    geo.setIndex(tri)
    geo.computeBoundingSphere()
    return geo
  }
  return { add, tube, block, plate, ell, end, flat, rod, box }
}
const white = 0xf1f4f0,
  trim = 0x20292e,
  liveryGreen = 0x007771,
  silver = 0x8b9495
export const front = -1.33,
  rear = 1.37,
  hubs = 0.671
export function coach(fine, head) {
  const { add, tube, block: B, ell: E, plate, end, box, rod } = bake(fine)
  B(0x212b2d, 0, 0.23, 0, 1.21, 0.15, 3.61)
  B(white, 0, 0.368, 0, 1.36, 0.17, 3.88, 0.06)
  B(0x32393b, 0, 0.457, 0, 1.32, 0.029, 3.56)
  B(white, 0, 0.62, -1.69, 1.468, 0.583, 0.714, 0.109)
  B(white, 0, 0.567, 1.786, 1.45, 0.58, 0.5, 0.098)
  B(trim, 0, 0.371, -1.986, 1.457, 0.123, 0.176, 0.044)
  B(trim, 0, 0.357, 1.981, 1.46, 0.123, 0.162, 0.045)
  B(liveryGreen, 0, 0.63, -2.036, 1.34, 0.168, 0.048, 0.019)
  B(liveryGreen, 0, 0.659, 2.007, 1.39, 0.18, 0.073, 0.032)
  B(trim, 0, 0.895, -1.72, 1.4, 0.108, 0.523, 0.044)
  B(trim, 0, 1.822, 0, 1.496, 0.086, 4.086, 0.03)
  B(white, 0, 1.908, 0, 1.565, 0.148, 4.154, 0.065)
  B(trim, 0, 1.718, -1.566, 1.439, 0.216, 0.089, 0.045)
  plate(0, 0, 1.72, -1.611, 1.264, 0.166, PI)
  plate(2, 0, 0.64, -2.061, 0.623, 0.127, PI)
  plate(3, 0, 0.65, 2.046, 0.56, 0.122)
  for (const s of [-1, 1]) {
    B(trim, s * 0.641, 0.315, 0, 0.155, 0.122, 2.096, 0.027)
    B(silver, s * 0.66, 0.377, 0, 0.129, 0.025, 1.91)
    B(white, s * 0.667, 0.607, -1.325, 0.139, 0.13, 0.768, 0.045)
    B(white, s * 0.665, 0.603, 1.346, 0.142, 0.134, 0.808, 0.045)
    B(liveryGreen, s * 0.704, 0.623, -1.509, 0.071, 0.08, 0.88)
    B(liveryGreen, s * 0.704, 0.62, 1.588, 0.071, 0.079, 0.87)
    for (const z of [-0.73, 0.991, 1.88]) {
      B(trim, s * 0.681, 1.157, z, 0.037, 1.304, 0.043)
      if (fine) B(silver, s * 0.681, 1.121, z + 0.023, 0.029, 1.234, 0.009)
    }
    tube(trim, s * 0.686, 0.868, -1.925, s * 0.686, 1.831, -1.531, 0.033)
    B(white, s * 0.732, 1.765, 0.005, 0.05, 0.142, 1.534)
    plate(1, s * 0.76, 1.765, 0.005, 1.478, 0.119, (s * PI) / 2)
    B(trim, s * 0.51, 0.642, -2.05, 0.299, 0.178, 0.052, 0.023)
    add(box, 0xfff1c7, s * 0.513, 0.653, -2.081, 0.243, 0.116, 0.026, 0, 0, 0, 4)
    add(box, 0xff961c, s * 0.657, 0.656, -2.063, 0.04, 0.092, 0.024, 0, 0, 0, 4)
    B(trim, s * 0.566, 0.644, 2.034, 0.185, 0.24, 0.033, 0.026)
    add(box, 0xd51e15, s * 0.566, 0.675, 2.055, 0.159, 0.106, 0.023, 0, 0, 0, 5)
    add(box, 0xe67926, s * 0.566, 0.59, 2.055, 0.157, 0.036, 0.023, 0, 0, 0, 4)
    if (fine) {
      tube(trim, 0.675 * s, 1.19, -1.795, 0.855 * s, 1.285, -1.706, 0.016)
      B(trim, 0.866 * s, 1.332, -1.716, 0.119, 0.198, 0.065, 0.028, 0, -s * 0.31)
      B(silver, 0.859 * s, 1.334, -1.684, 0.096, 0.174, 0.012, 0, 0, -s * 0.31)
      B(silver, s * 0.572, 0.37, -2.074, 0.173, 0.048, 0.015)
      for (const z of [front, rear]) {
        tube(trim, s * 0.631, 0.262, z + 0.219, s * 0.631, 0.434, z + 0.353, 0.032)
        tube(trim, s * 0.631, 0.262, z - 0.219, s * 0.631, 0.434, z - 0.353, 0.032)
      }
    } else
      for (const z of [front, rear]) {
        add(rod, trim, s * hubs, tyre, z, tyre, 0.172, tyre, 0, 0, PI / 2)
        add(rod, silver, s * hubs, tyre, z, 0.155, 0.182, 0.155, 0, 0, PI / 2)
      }
  }
  if (fine) {
    tube(trim, -0.56, 0.931, -1.957, 0.075, 1.245, -1.818, 0.012)
    tube(trim, -0.254, 1.076, -1.892, 0.38, 1.376, -1.763, 0.014)
    B(trim, 0, 0.514, -2.048, 0.731, 0.074, 0.011)
    B(silver, 0, 0.517, -2.055, 0.699, 0.025, 0.007)
    B(trim, 0, 1.645, -1.522, 0.209, 0.077, 0.057, 0.019)
    tube(trim, -0.323, 0.905, -1.612, -0.323, 1.028, -1.433, 0.041)
    add(new T.TorusGeometry(0.168, 0.015, 6, 20), trim, -0.323, 1.028, -1.428, 1, 1, 1, -0.867)
    tube(trim, -0.49, 1.028, -1.428, -0.156, 1.028, -1.428, 0.023)
    E(trim, -0.323, 1.028, -1.428, 0.118, 0.092, 0.104)
  }
  const rows = [-0.999, -0.168, 0.667, 1.5]
  for (const z of rows) {
    B(0x46555a, 0, 0.542, z, 1.114, 0.17, 0.298)
    B(0x344446, 0, 0.664, z - 0.075, 1.26, 0.107, 0.417, 0.044)
    B(0x334347, 0, 0.906, z + 0.179, 1.245, 0.385, 0.092, 0.042, -0.149)
    if (fine) {
      B(0x5b6c68, 0, 1.088, z + 0.205, 1.228, 0.055, 0.091, 0.023)
      for (const s of [-1, 1]) {
        tube(silver, s * 0.628, 0.637, z - 0.176, s * 0.628, 0.897, z - 0.126, 0.017)
        tube(silver, s * 0.628, 0.897, z - 0.126, s * 0.628, 0.925, z + 0.17, 0.017)
        B(trim, s * 0.627, 0.922, z + 0.02, 0.048, 0.037, 0.24, 0.014)
      }
    }
  }
  function rider(x, row, shirt, pants, dir = 0, long = false) {
    const pilot = row === 0,
      z = rows[row],
      skin = 0xd7a17e
    if (!fine) {
      E(shirt, x, 1.005, z, 0.444, 0.669, 0.334)
      E(skin, x, 1.388, z, 0.223, 0.29, 0.227)
      E(0x251f1e, x, 1.467, z + 0.019, 0.23, 0.173, 0.241)
      return
    }
    E(shirt, x, 0.963, z, 0.391, 0.477, 0.283)
    E(shirt, x, 1.131, z, 0.441, 0.262, 0.266)
    E(shirt, x, 0.805, z, 0.399, 0.181, 0.332)
    tube(skin, x, 1.209, z, x, 1.36, z - 0.039, 0.064)
    if (head.length)
      for (const geo of head) add(geo, 0xfff5ec, x, 1.405, z - 0.056, 1.066, 1.066, 1.066, 0, dir)
    else E(skin, x, 1.392, z - 0.038, 0.199, 0.271, 0.219)
    if (pilot) {
      E(0x223e52, x, 1.518, z - 0.048, 0.242, 0.131, 0.241)
      E(0x294965, x, 1.493, z - 0.177, 0.197, 0.024, 0.14)
    }
    if (long) {
      E(0x2a201d, x, 1.411, z + 0.033, 0.226, 0.29, 0.181)
      E(0x231b1a, x, 1.292, z + 0.098, 0.156, 0.292, 0.139)
    }
    for (const s of [-1, 1]) {
      const u = x + s * 0.109,
        j = x + s * 0.209,
        k = x + s * 0.179
      tube(pants, u, 0.783, z, u, 0.794, z - 0.39, 0.085)
      E(pants, u, 0.779, z - 0.386, 0.167, 0.164, 0.184)
      tube(pants, u, 0.786, z - 0.38, u, 0.5, z - 0.406, 0.069)
      E(0xe3ded1, u, 0.514, z - 0.455, 0.142, 0.097, 0.249)
      tube(shirt, k, 1.154, z, j, 1.022, z - 0.091, 0.069)
      E(shirt, k, 1.155, z, 0.151, 0.156, 0.159)
      const a = x + s * (pilot ? 0.166 : 0.052),
        y = pilot ? 1.028 : 0.876,
        b = z - (pilot ? 0.429 : 0.289)
      tube(skin, j, 1.04, z - 0.084, j, 0.945, z - 0.117, 0.044)
      E(skin, j, 0.952, z - 0.117, 0.087, 0.091, 0.101)
      tube(skin, j, 0.949, z - 0.117, a, y, b, 0.038)
      E(skin, a, y, b, 0.097, 0.094, 0.108)
    }
  }
  rider(-0.323, 0, 0x7198ad, 0x262f3d)
  rider(0.309, 1, 0xdfdaca, 0x495264, -0.51, true)
  rider(-0.305, 1, 0x37516a, 0x232933, 0.19)
  rider(0.3, 2, 0xad5144, 0x35393f, 0.29)
  rider(-0.283, 3, 0x99ab93, 0x495569, -0.38, true)
  return end()
}
export function wheels() {
  const { add, box, end } = bake(true)
  const disk = new T.CylinderGeometry(1, 1, 1, 24).rotateZ(PI / 2)
  add(disk, 0x1b1b1e, 0, 0, 0, 0.154, tyre, tyre)
  add(disk, 0x919b9b, 0, 0, 0, 0.158, 0.166, 0.166)
  add(disk, 0x394147, 0, 0, 0, 0.16, 0.144, 0.144)
  add(disk, 0x99a3a6, 0, 0, 0, 0.172, 0.057, 0.057)
  for (let i = 0; i < 4; i++) add(box, 0xbbc3c1, 0, 0, 0, 0.164, 0.297, 0.034, (i * PI) / 4)
  return end()
}
export function windows() {
  const { add, flat, end } = bake(true, true)
  add(flat, 0x789da0, 0, 1.303, -1.748, 1.346, 0.84, 1, 0.389, 0, 0, 0.255)
  add(
    new T.PlaneGeometry(2.26, 5.1, 10, 16),
    0x030808,
    0,
    0.037,
    0,
    1,
    1,
    1,
    -PI / 2,
    0,
    0,
    (u, v) => 0.57 * (1 - smooth(0.48, 1, max(abs(u * 2 - 1), abs(v * 2 - 1))))
  )
  // Short, soft headlamp pool on the pavement. The final vertex rows only
  // need an alpha refresh on a change of time of day.
  const pool = new T.PlaneGeometry(5, 7.5, 10, 9)
  add(
    pool,
    0xffe6b7,
    0,
    0.034,
    -5.72,
    1,
    1,
    1,
    -PI / 2,
    0,
    0,
    (u, v) =>
      0.24 *
      smooth(0, 0.14, v) *
      (1 - smooth(0.12, 1, v)) *
      (1 - smooth(0.36, 1, abs(u * 2 - 1) / (0.38 + 0.62 * v)))
  )
  const geo = end()
  geo.userData.beam = geo.attributes.color.array.slice(-pool.attributes.position.count * 4)
  return geo
}
