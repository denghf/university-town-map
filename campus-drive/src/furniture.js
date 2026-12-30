// Street-level props. Curated locations in map metres, avoiding campus roads,
// trees, entrances, pedestrian paths and the library podium. Slot positions
// and bike colours are illustrative, not a live bike-share inventory.
import * as T from 'three'
import { detail, mat, random, tile, tau } from './geometry.js'

// x, z, facing clockwise in quarter turns (+Z, +X, -Z, -X)
import locations from '../data/furniture-locations.json' with { type: 'json' }
const { stands, seats } = locations
const rubber = 0x20262b,
  iron = 0x394548,
  steel = 0x9da8a8,
  cream = 0xf2eee1,
  red = 0xcb4335
const bikePaint = [0xffc32b, 0xffc32b, 0x138fd2, 0x138fd2, 0x25b2bd, 0xf3b221]
const scooterPaint = [0xd5e6d9, 0x50606b, 0xb23e33, 0x95bdb2, 0xe7d5b8]
const sin = Math.sin,
  cos = Math.cos

// Every mesh is baked in world space for per-tile distance and shadow culling.
function frame(batch, x, z, theta) {
  const s = sin(theta),
    c = cos(theta)
  function p(u, h, v) {
    return [x + c * u + s * v, h + 0.071, z + c * v - s * u]
  }
  function slab(u, h, v, w, H, d, tone) {
    batch.box(...p(u, h, v), w, H, d, tone, theta)
  }
  function face(a, b, c, d, tone) {
    batch.quad(p(...a), p(...b), p(...c), p(...d), tone)
  }
  // Open four-sided tubes, ends hidden by their joints.
  function tube(a, b, r, tone) {
    let A = p(...a),
      B = p(...b)
    const [dx, dy, dz] = B.map((v, i) => v - A[i]),
      len = Math.hypot(dx, dy, dz)
    const m = Math.hypot(dx, dz)
    if (len < 1e-4) return
    const X = m ? dz / m : 1,
      Z = m ? -dx / m : 0
    const e = [r * X, 0, r * Z],
      f = [(r * dy * Z) / len, (r * (dz * X - dx * Z)) / len, (-r * dy * X) / len]
    const shift = (pt, i, j) => pt.map((v, k) => v + i * e[k] + j * f[k])
    const q = (pt) => [shift(pt, -1, -1), shift(pt, 1, -1), shift(pt, 1, 1), shift(pt, -1, 1)]
    const l = q(A),
      rgt = q(B)
    for (let j = 0; j < 4; j++) batch.quad(l[j], l[(j + 1) % 4], rgt[(j + 1) % 4], rgt[j], tone)
  }
  return { p, slab, tube, face }
}

function wheel(F, z, powered, paint) {
  const { slab, face, tube } = F
  const R = powered ? 0.235 : 0.321,
    r = R - (powered ? 0.068 : 0.045),
    half = powered ? 0.055 : 0.029
  const point = (a, x, rad = R) => [x, R + sin(a) * rad, z + cos(a) * rad]
  // Faceted tire and alloy rim. The front and rear wheels share the same hub line.
  const count = powered ? 12 : 14
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count,
      b = ((i + 1) * tau) / count
    face(point(a, -half), point(a, half), point(b, half), point(b, -half), rubber)
    const inner = r - 0.019,
      rim = powered ? steel : paint
    // Close the inner circumference and mirror the left sidewall. Both
    // sides must meet the tread with opposite directions along the seam.
    face(point(a, half, inner), point(a, -half, inner), point(b, -half, inner), point(b, half, inner), rim)
    for (const x of [-half, half]) {
      const lo = x > 0 ? a : b,
        hi = x > 0 ? b : a
      face(point(lo, x, r), point(hi, x, r), point(hi, x), point(lo, x), rubber)
      face(point(lo, x, inner), point(hi, x, inner), point(hi, x, r), point(lo, x, r), rim)
    }
  }
  for (let k = 0; k < 3; k++)
    tube(point((k * tau) / 6, 0, r), point((k * tau) / 6 + Math.PI, 0, r), powered ? 0.019 : 0.007, steel)
  slab(0, R, z, 0.16, powered ? 0.19 : 0.07, powered ? 0.19 : 0.07, iron)
}

function bicycle(F, paint, rand) {
  const { slab, tube } = F
  for (const z of [-0.535, 0.535]) wheel(F, z, false, paint)
  const axle = [0, 0.32, -0.535],
    hub = [0, 0.32, -0.092],
    stem = [0, 0.73, -0.22]
  tube(axle, stem, 0.02, paint)
  tube(hub, axle, 0.019, paint)
  tube(hub, stem, 0.027, paint)
  tube(hub, [0, 0.78, 0.41], 0.032, paint)
  tube([0, 0.58, -0.18], [0, 0.73, 0.4], 0.018, paint)
  for (const side of [-1, 1]) {
    tube([side * 0.05, 0.32, 0.535], [side * 0.05, 0.73, 0.44], 0.017, paint)
    tube([side * 0.055, 0.32, -0.535], [side * 0.055, 0.68, -0.54], 0.013, steel)
    slab(side * 0.205, 1.02, 0.311, 0.175, 0.047, 0.049, rubber)
    slab(side * 0.14, 0.32 + side * 0.093, -0.09, 0.095, 0.028, 0.072, rubber)
    tube(hub, [side * 0.122, 0.32 + side * 0.093, -0.09], 0.012, iron)
  }
  tube([0, 0.66, 0.45], [0, 1.02, 0.36], 0.022, iron)
  tube([-0.25, 1.02, 0.31], [0.25, 1.02, 0.31], 0.016, steel)
  tube([0, 1.02, 0.31], [0, 1.02, 0.381], 0.019, steel)
  const h = 0.86 + rand() * 0.072
  tube(stem, [0, h, -0.25], 0.019, steel)
  slab(0, h, -0.293, 0.172, 0.056, 0.154, rubber)
  slab(0, h, -0.183, 0.105, 0.046, 0.087, rubber)
  slab(0.057, 0.349, -0.317, 0.029, 0.102, 0.568, paint)
  slab(0, 0.681, -0.55, 0.156, 0.034, 0.309, iron)
  slab(0, 0.642, -0.706, 0.072, 0.047, 0.023, red)
  // Open metal basket with tapered slats on each side.
  slab(0, 0.726, 0.61, 0.302, 0.036, 0.28, iron)
  for (const sign of [-1, 1]) {
    slab(0.169 * sign, 0.972, 0.61, 0.022, 0.027, 0.33, iron)
    slab(0, 0.972, 0.612 + 0.158 * sign, 0.34, 0.027, 0.021, iron)
    for (let i = -1; i <= 1; i++) {
      tube([0.146 * sign, 0.737, 0.61 + i * 0.13], [0.17 * sign, 0.97, 0.61 + i * 0.152], 0.009, iron)
      tube([i * 0.095, 0.737, 0.61 + 0.13 * sign], [i * 0.116, 0.97, 0.61 + 0.154 * sign], 0.009, iron)
    }
  }
  slab(0, 0.881, 0.77, 0.152, 0.095, 0.018, paint)
  slab(0, 0.878, 0.781, 0.097, 0.019, 0.007, cream)
}

function scooter(F, paint) {
  const { slab, tube, face } = F
  for (let z of [-0.547, 0.547]) wheel(F, z, true, paint)
  // Tapered panels around the battery housing, footwell and saddle.
  function shell(layers, color) {
    const rings = layers.map(([y, w, z, d]) =>
      Array.from({ length: 8 }, (_, i) => {
        const t = ((i + 0.5) * tau) / 8
        return [w * sin(t), y, z + cos(t) * d]
      })
    )
    for (let n = 1; n < rings.length; n++) {
      const a = rings[n - 1],
        b = rings[n]
      for (let i = 0; i < 8; i++) {
        let j = (i + 1) % 8
        face(a[i], a[j], b[j], b[i], color)
      }
    }
    const top = rings[rings.length - 1]
    for (let i = 1; i < 7; i += 2) face(top[0], top[i], top[i + 1], top[i + 2], color)
  }
  shell(
    [
      [0.26, 0.155, -0.29, 0.46],
      [0.49, 0.222, -0.351, 0.461],
      [0.65, 0.212, -0.387, 0.406],
    ],
    paint
  )
  shell(
    [
      [0.647, 0.195, -0.372, 0.401],
      [0.736, 0.196, -0.388, 0.394],
      [0.768, 0.167, -0.39, 0.371],
    ],
    rubber
  )
  shell(
    [
      [0.225, 0.191, 0.322, 0.115],
      [0.509, 0.236, 0.452, 0.189],
      [0.828, 0.163, 0.378, 0.126],
    ],
    paint
  )
  slab(0, 0.215, 0.104, 0.382, 0.109, 0.523, rubber)
  slab(0, 0.873, 0.369, 0.27, 0.16, 0.192, paint)
  slab(0, 0.872, 0.474, 0.184, 0.099, 0.036, cream)
  slab(0, 0.54, -0.761, 0.236, 0.066, 0.03, red)
  slab(0, 0.432, -0.778, 0.188, 0.1, 0.028, 0x92bf7b)
  slab(0, 0.93, 0.335, 0.654, 0.061, 0.06, rubber)
  for (const sign of [-1, 1]) {
    tube([sign * 0.083, 0.202, 0.55], [sign * 0.083, 0.582, 0.499], 0.024, steel)
    tube([sign * 0.179, 0.94, 0.32], [sign * 0.249, 1.127, 0.38], 0.011, iron)
    slab(sign * 0.249, 1.151, 0.38, 0.112, 0.074, 0.032, rubber)
    slab(sign * 0.249, 1.151, 0.36, 0.091, 0.057, 0.019, steel)
    slab(sign * 0.167, 0.819, 0.45, 0.057, 0.042, 0.049, 0xe7a33a)
  }
}

export function rack(B, x, z, yaw, rand, onlyBicycles = false) {
  const { slab, p } = frame(B, x, z, yaw)
  slab(0, -0.042, 0, 5.5, 0.084, 2.28, 0x9b9e97)
  for (const sign of [-1, 1]) {
    slab(sign * 2.65, 0.006, 0, 0.067, 0.012, 2.14, cream)
    slab(0, 0.006, sign * 1.04, 5.24, 0.012, 0.065, cream)
    slab(sign * 2.54, 0.265, -0.93, 0.072, 0.53, 0.072, steel)
  }
  slab(0, 0.478, -0.93, 5.11, 0.06, 0.064, steel)
  slab(0, 0.077, -0.93, 5.11, 0.069, 0.056, steel)
  // Blue parking sign, a white 'P' on either side.
  slab(-2.53, 0.75, -0.89, 0.066, 1.5, 0.066, steel)
  slab(-2.53, 1.57, -0.89, 0.386, 0.418, 0.047, 0x1e67a1)
  for (const side of [-1, 1]) {
    const z = -0.89 + 0.027 * side
    slab(-2.53 - 0.066 * side, 1.57, z, 0.048, 0.285, 0.01, cream)
    slab(-2.53 + 0.014 * side, 1.686, z, 0.142, 0.049, 0.01, cream)
    slab(-2.53 + 0.014 * side, 1.55, z, 0.128, 0.046, 0.01, cream)
    slab(-2.53 + 0.075 * side, 1.615, z, 0.047, 0.156, 0.01, cream)
  }
  const gap = rand() < 0.73 ? Math.floor(rand() * 6) : -1
  const concrete = new T.Color(0x9b9e97)
  function contact(F, d) {
    // Fade the tire contact into the ground even beyond the moving sun shadow.
    const point = (a) => F.p(0.127 * sin(a), 0.003, d + 0.231 * cos(a)),
      center = F.p(0, 0.003, d)
    for (let j = 0; j < 8; j += 2) {
      const k = B.c.length
      B.quad(center, point((j * tau) / 8), point(((j + 1) * tau) / 8), point(((j + 2) * tau) / 8), concrete)
      for (let n = k; n < k + 3; n++) B.c[n] *= 0.37
    }
  }
  for (let i = 0; i < 6; i++) {
    const offset = (i - 2.5) * 0.82
    for (let k of [-1, 1]) slab(offset + k * 0.102, 0.148, -0.691, 0.025, 0.19, 0.475, steel)
    if (i === gap) continue
    const [xx, , zz] = p(offset + (rand() - 0.5) * 0.05, 0, rand() * 0.06 - 0.015)
    const F = frame(B, xx, zz, yaw + (rand() - 0.5) * 0.145)
    contact(F, -0.54)
    contact(F, 0.54)
    if (!onlyBicycles && rand() < (z < -850 ? 0.4 : 0.205))
      scooter(F, scooterPaint[Math.floor(rand() * scooterPaint.length)])
    else bicycle(F, bikePaint[Math.floor(rand() * bikePaint.length)], rand)
  }
}

function bench(B, x, z, yaw, bins) {
  const { slab, tube } = frame(B, x, z, yaw)
  const wood = [0x9f6241, 0x96603d, 0xae7142, 0x9c6339]
  slab(0, -0.043, 0, bins ? 3.89 : 2.26, 0.086, 1.08, 0xb1aea1)
  const c = bins ? -0.772 : 0
  for (let i = 0; i < 5; i++) slab(c, 0.411, 0.255 - i * 0.119, 2.02, 0.062, 0.104, wood[i % 4])
  for (let i = 0; i < 3; i++) slab(c, 0.556 + i * 0.13, -0.244 - i * 0.036, 2.02, 0.104, 0.043, wood[i])
  for (let s of [-1, 1]) {
    const u = c + 0.776 * s
    slab(u, 0.193, 0, 0.075, 0.36, 0.496, iron)
    slab(u, 0.035, 0, 0.126, 0.055, 0.567, iron)
    tube([u, 0.29, -0.222], [u, 0.87, -0.369], 0.029, iron)
    slab(u, 0.618, 0.05, 0.058, 0.05, 0.507, iron)
    slab(u, 0.525, 0.281, 0.048, 0.162, 0.051, iron)
  }
  if (!bins) return
  // Paired bins with separate hatches and coloured panels.
  const x0 = 1.132
  slab(x0, 0.043, 0, 1.14, 0.086, 0.49, iron)
  slab(x0, 1.018, 0, 1.16, 0.077, 0.536, iron)
  for (const s of [-1, 1]) {
    const u = x0 + s * 0.271
    slab(u, 0.412, 0, 0.5, 0.707, 0.445, steel)
    slab(u, 0.585, 0.224, 0.472, 0.24, 0.023, s > 0 ? 0x346f98 : 0x377666)
    slab(u, 0.888, -0.169, 0.493, 0.231, 0.043, rubber)
    slab(u, 0.776, 0, 0.523, 0.052, 0.478, iron)
    slab(u + s * 0.263, 0.536, 0, 0.044, 0.975, 0.45, iron)
    if (s > 0)
      for (let i = 0; i < 3; i++) {
        const a = (i * tau) / 3,
          b = ((i + 1) * tau) / 3
        const point = (t) => [u + 0.083 * sin(t), 0.574 + 0.083 * cos(t), 0.239]
        const tip = point(b)
        tube(point(a), tip, 0.009, cream)
        tube(tip, [tip[0] - 0.038 * sin(b), tip[1] - 0.038 * cos(b), 0.239], 0.009, cream)
      }
    else {
      for (const dir of [-1, 1]) tube([u + dir * 0.07, 0.585, 0.24], [u, 0.647, 0.24], 0.008, cream)
      for (const dx of [-0.048, 0, 0.048]) slab(u + dx, 0.55, 0.24, 0.014, 0.08, 0.017, cream)
      slab(u, 0.504, 0.24, 0.134, 0.016, 0.017, cream)
    }
  }
}

export function furniture(scene, data, solid) {
  const cells = {},
    rand = random(73181),
    material = mat({ roughness: 0.7, metalness: 0.12, side: T.DoubleSide })
  function place([x, z, k], park, i) {
    const yaw = (k * tau) / 4,
      bins = i % 3 !== 0
    const u = park ? 2.75 : bins ? 1.96 : 1.14,
      v = park ? 1.14 : 0.54
    const w = k % 2 ? v : u,
      h = k % 2 ? u : v
    // Verify with live colliders too, including trees and any adjusted buildings.
    for (let j = 0; j <= Math.ceil(w * 3); j++)
      for (let n = 0; n <= Math.ceil(h * 3); n++) {
        const a = x - w + (j * 2 * w) / Math.ceil(w * 3),
          b = z - h + (n * 2 * h) / Math.ceil(h * 3)
        if (solid.at(a, b, 0.53)) return
      }
    const B = tile(cells, x, z, 92)
    if (park) rack(B, x, z, yaw, rand)
    else bench(B, x, z, yaw, bins)
    solid.rect(x - w, z - h, x + w, z + h, park ? '单车' : '座椅')
  }
  stands.forEach((p, i) => place(p, true, i))
  seats.forEach((p, i) => place(p, false, i))
  for (const B of Object.values(cells)) {
    const mesh = detail(B.build(scene, material, true, true, '共享单车与校园座椅'), 100)
    mesh.geometry.deleteAttribute('uv')
  }
}
