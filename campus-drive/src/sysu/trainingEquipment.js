import { face } from './pavilion.js'
const { PI } = Math
const sides = [-1, 1],
  rubber = 0x213339,
  blue = 0x2265a6,
  chalk = 0xf4f0df,
  steel = 0x9aa9ad,
  seal = 0x2c5357,
  coral = 0xce603d
function table(g, x, z, k) {
  const { fitness: b, furniture: body, handles: m } = g
  body.box(x, 0.772, z, 1.525, 0.058, 2.74, blue)
  b.box(x, 0.692, z, 1.476, 0.135, 2.677, 0x174365)
  for (const d of sides) {
    b.box(x + d * 0.749, 0.801, z, 0.025, 0.009, 2.728, chalk)
    b.box(x, 0.804, z + d * 1.354, 1.484, 0.01, 0.023, chalk)
    m.box(x + d * 0.847, 0.826, z, 0.027, 0.312, 0.031, rubber)
    m.box(x + d * 0.782, 0.751, z, 0.176, 0.046, 0.038, steel)
    const v = z + d * 0.898
    body.box(x, 0.233, v, 1.251, 0.089, 0.081, rubber)
    for (const t of sides) {
      body.box(x + t * 0.589, 0.388, v, 0.071, 0.668, 0.074, 0x284960)
      m.beam([x + t * 0.592, 0.155, v], [x + t * 0.592, 0.665, z + d * 0.324], 0.026, steel)
      m.beam([x + t * 0.636, 0.099, v], [x + t * 0.543, 0.099, v], 0.068, rubber, 10)
    }
  }
  b.box(x, 0.801, z, 0.012, 0.011, 2.688, chalk)
  b.box(x, 0.881, z, 1.692, 0.148, 0.017, 0x263e4f)
  b.box(x, 0.957, z, 1.712, 0.018, 0.022, chalk)
  for (let n = -29; n <= 29; n++) b.box(x + n * 0.028, 0.882, z, 0.003, 0.131, 0.02, 0x67868b)
  if (k) {
    b.cyl(x + 0.436, 0.807, z - 0.944, 0.083, 0.086, 0.016, coral, 12)
    b.box(x + 0.454, 0.817, z - 1.057, 0.045, 0.023, 0.127, 0xba9f71, -0.152)
    b.cyl(x + 0.186, 0.809, z - 1.08, 0.018, 0.017, 0.034, chalk, 8)
  }
}
function bike(g, x, z, t) {
  const { fitness: b, handles: m, furniture: f } = g
  const v = (a) => z + t * a
  for (const a of [-0.469, 0.469]) {
    f.box(x, 0.083, v(a), 0.569, 0.104, 0.088, rubber)
    for (const k of sides) b.box(x + k * 0.246, 0.076, v(a), 0.081, 0.097, 0.116, steel)
  }
  m.beam([x, 0.12, v(-0.469)], [x, 0.124, v(0.469)], 0.069, steel)
  m.beam([x, 0.109, v(0.469)], [x, 1.009, v(0.281)], 0.058, seal)
  m.beam([x, 0.117, v(-0.398)], [x, 1.12, v(-0.353)], 0.056, steel)
  m.beam([x, 0.679, v(-0.334)], [x, 0.62, v(0.338)], 0.074, seal)
  m.beam([x - 0.065, 0.391, v(-0.318)], [x + 0.065, 0.391, v(-0.318)], 0.248, rubber, 14)
  m.beam([x - 0.072, 0.39, v(-0.318)], [x + 0.072, 0.39, v(-0.318)], 0.199, coral, 14)
  m.beam([x - 0.133, 0.382, v(0.071)], [x + 0.133, 0.382, v(0.071)], 0.088, steel, 8)
  for (const k of sides) {
    const u = x + k * 0.133
    m.beam([u, 0.381, v(0.074)], [u, 0.38 + k * 0.141, v(-0.019)], 0.017, rubber)
    b.box(u + k * 0.051, 0.381 + k * 0.141, v(-0.018), 0.121, 0.029, 0.089, rubber)
  }
  f.box(x, 1.026, v(0.249), 0.254, 0.107, 0.323, rubber)
  m.beam([x - 0.31, 1.138, v(-0.349)], [x + 0.31, 1.138, v(-0.349)], 0.039, rubber)
  f.box(x, 1.203, v(-0.324), 0.224, 0.113, 0.155, 0x405663)
  b.box(x, 1.262, v(-0.329), 0.168, 0.019, 0.12, 0x77b8bf)
}
function treadmill(g, x, z, t) {
  const { fitness: b, furniture: f, handles: m } = g
  const v = z - t * 0.779
  f.box(x, 0.131, z, 0.856, 0.187, 1.94, 0x495860)
  b.box(x, 0.231, z, 0.669, 0.052, 1.888, rubber)
  for (const s of sides) {
    m.box(x + s * 0.411, 0.193, z, 0.106, 0.159, 1.853, steel)
    m.beam([x + s * 0.381, 0.232, v], [x + s * 0.381, 1.268, v + t * 0.154], 0.049, steel)
    m.beam([x + s * 0.382, 1.087, v + 0.159 * t], [x + s * 0.382, 1.013, v + t * 0.765], 0.035, rubber)
  }
  f.box(x, 1.369, v + 0.186 * t, 0.851, 0.309, 0.18, 0x33424b)
  b.box(x, 1.39, v + 0.276 * t, 0.48, 0.206, 0.026, 0x4e8396)
  b.box(x, 1.231, v + 0.352 * t, 0.828, 0.057, 0.249, rubber)
  b.box(x, 1.261, v + 0.395 * t, 0.077, 0.025, 0.051, coral)
  for (const k of sides)
    for (let j = 0; j < 3; j++)
      b.box(x + k * (0.176 + 0.057 * j), 1.266, v + 0.396 * t, 0.029, 0.019, 0.034, steel)
}
function weights(g, x, z, d) {
  const { furniture: b, handles: m, fitness: f } = g
  const v = z + d * 0.489
  b.box(x, 0.518, z, 0.326, 0.123, 1.348, 0x202e38)
  for (const s of sides) {
    const a = z + s * 0.448
    b.box(x, 0.27, a, 0.068, 0.437, 0.09, steel)
    b.box(x, 0.091, a, 0.563, 0.091, 0.082, steel)
    const u = x + 0.589 * s
    b.box(u, 0.734, v, 0.092, 1.392, 0.103, steel)
    b.box(u, 0.09, v, 0.112, 0.108, 1.372, rubber)
    m.beam([u, 0.51, v], [u, 0.139, v - d * 0.544], 0.038, steel)
    for (let k = 0; k < 4; k++) f.box(u, 1.137 + k * 0.082, v - d * 0.068, 0.11, 0.037, 0.109, rubber)
    for (let i = 0; i < 3; i++) {
      const end = x + s * (0.747 + 0.057 * i)
      m.beam(
        [end, 1.255, v - 0.089 * d],
        [end + s * 0.047, 1.255, v - 0.089 * d],
        0.217 - i * 0.042,
        [0xb34e3d, 0x386ea4, 0xdeb54b][i],
        14
      )
    }
  }
  m.beam([x - 1.077, 1.255, v - 0.089 * d], [x + 1.077, 1.255, v - 0.089 * d], 0.024, steel, 10)
}
function dumbbells(g, x, z) {
  const { furniture: b, fitness: f, handles: m } = g
  for (const s of sides) {
    const u = x + s * 2.896
    b.box(u, 0.65, z, 0.083, 1.225, 0.139, steel)
    b.box(u, 0.079, z, 0.096, 0.117, 0.808, rubber)
  }
  for (let j = 0; j < 3; j++) {
    const v = z + 0.236 * (j - 1),
      y = 0.398 + 0.346 * j
    b.box(x, y, v, 6.191, 0.067, 0.31, seal)
    for (let l = -10; l <= 10; l++) {
      const u = x + 0.283 * l,
        size = 0.122 - (j % 2) * 0.021
      for (const s of sides) f.box(u, y + size + 0.016, v + 0.126 * s, size * 1.72, size * 2, 0.086, 0x2a3c41)
      m.beam([u, y + size + 0.025, v - 0.132], [u, y + size + 0.025, v + 0.132], 0.023, steel)
    }
  }
}
function workout(g, p) {
  const { furniture: b, fitness: f, handles: m, windows } = g
  const { x, z, s, t } = p
  const mirror = face(x, z + t * 4.074, t > 0 ? PI : 0)
  for (let i = -2; i <= 2; i++) {
    mirror.box(b, i * 1.627, 1.47, 0.008, 1.621, 2.884, 0.134, 0xb29c70)
    mirror.box(windows, i * 1.628, 1.467, 0.076, 1.576, 2.664, 0.051, 0x82a4ad)
    mirror.box(m, i * 1.628, 0.696, 0.451, 0.052, 1.221, 0.052, 0xb5beb2)
  }
  m.beam([x - 4.069, 1.314, z + t * 3.626], [x + 4.069, 1.314, z + t * 3.626], 0.039, 0xbf8459)
  const hue = [0x427678, 0xa97171, 0x535982, 0x4f8269]
  for (let i = -2; i <= 2; i++)
    for (let j = -1; j <= 1; j++) {
      const a = x + i * 1.576,
        v = z + j * 2.21 - 0.518 * t,
        c = hue[(i + 2 + j + 1 + (s > 0 ? 1 : 0)) % 4]
      b.box(a, 0.059, v, 0.721, 0.038, 1.838, c)
      f.box(a, 0.136, v + 0.673 * t, 0.242, 0.14, 0.133, 0xb77b56)
      m.beam([a - 0.309, 0.124, v - 0.796 * t], [a + 0.309, 0.124, v - 0.796 * t], 0.063, 0xe4e5d5, 9)
    }
}
export function equipment(g, p) {
  const { x, z, s, t, q } = p
  if (q.i === 2) {
    workout(g, p)
    return
  }
  if (q.i === 1) {
    for (const k of [-1, 0, 1]) table(g, x + k * 2.859, z, k === s)
  } else if (q.i === 3) {
    if (s > 0)
      for (let k = -2; k <= 2; k++)
        for (let j = -1; j <= 1; j++) treadmill(g, x + k * 1.559, z + j * 2.785, t)
    else for (let k = -2; k <= 2; k++) for (let j = -1; j <= 1; j++) bike(g, x + k * 1.589, z + j * 2.518, t)
  } else {
    for (const a of [-1, 0, 1]) for (const v of [-1.667, 1.393]) weights(g, x + a * 2.74, z + v, t)
    dumbbells(g, x, z + t * 3.604)
  }
}
