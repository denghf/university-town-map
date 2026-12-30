import { random } from '../geometry.js'
import { shrub } from './greenery.js'
const { PI, sin, cos } = Math
const pearl = 0xf3eee5,
  warm = 0xe2d4c4,
  bronze = 0xa87854,
  brass = 0xe1c78b,
  coal = 0x303c40,
  oak = 0xc0905b,
  nut = 0x885634,
  steel = 0xa3adb0,
  glow = 0xffe3b4,
  gilt = 0xffedcb

// Open leaves fold along each reveal. The 3.16 m central passage is
// also used by the path planner and the shoulder camera.
function entrance(g, x, z, w, high) {
  const { panes, trim, joinery } = g
  const upper = high - 0.477,
    depth = Math.min(1.285, w * 0.46)
  for (const s of [-1, 1]) {
    const a = x + s * w * 0.5
    trim.box(a, high * 0.5, z, 0.097, high, 0.219, coal)
    panes.box(a, upper * 0.51, z + depth * 0.5, 0.021, upper - 0.123, depth, 0xaaccda)
    trim.box(a, upper * 0.5, z + depth, 0.054, upper, 0.065, steel)
    trim.box(a - s * 0.086, 1.154, z + depth - 0.23, 0.061, 0.482, 0.061, brass)
    for (const y of [0.951, 1.363]) trim.box(a - s * 0.038, y, z + depth - 0.23, 0.103, 0.036, 0.037, brass)
    for (const y of [0.124, upper - 0.039])
      trim.box(a, y, z + depth * 0.5, 0.054, 0.088, depth + 0.119, steel)
  }
  panes.box(x, high - 0.237, z, w, 0.429, 0.028, 0xa1bbd6)
  trim.box(x, upper, z, w + 0.108, 0.083, 0.149, coal)
  joinery.box(x, high - 0.02, z, w + 0.133, 0.092, 0.314, bronze)
}
function treeInPot(g, x, z, i) {
  const { joinery, low } = g
  const rng = random(74819 + i)
  joinery.cyl(x, 0.056, z, 0.418, 0.311, 0.51, 0xb58648, 12)
  joinery.cyl(x, 0.52, z, 0.438, 0.461, 0.1, 0xd6af65, 12)
  joinery.cyl(x, 0.592, z, 0.385, 0.388, 0.045, 0x534f3a, 12)
  joinery.cyl(x, 0.594, z, 0.043, 0.074, 0.924, nut, 8)
  for (let j = 0; j < 5; j++) {
    const a = 2.4 * j,
      d = 0.23 + rng() * 0.092
    const u = x + d * cos(a),
      v = z + d * sin(a),
      y = 1.11 + j * 0.141
    joinery.beam([x, 0.82 + j * 0.078, z], [u, y + 0.147, v], 0.024, nut, 6)
    shrub(low, rng, u, y, v, 0.453 + rng() * 0.179, 0)
  }
}
function rearWay(g) {
  const { ceiling, metal, lamps, tile, plan: q } = g
  const x = 6.37,
    b = q.back
  for (const s of [-1, 1]) {
    if (s === 1) {
      ceiling.box(x + s * 2.011, 1.896, -20.121, 0.194, 3.809, 8.138, warm)
      metal.box(x + s * 1.919, 0.18, -19.921, 0.071, 0.321, 7.718, bronze)
      for (let j = 0; j < 3; j++)
        metal.box(x + s * 1.914, 2.035, -17.841 - 1.916 * j, 0.081, 3.401, 0.076, bronze)
    } else {
      for (const [a, b] of [
        [16.052, 19.501],
        [22.135, 24.186],
      ]) {
        ceiling.box(x - 2.011, 1.896, -(a + b) * 0.5, 0.194, 3.809, b - a, warm)
        metal.box(x - 1.919, 0.181, -(a + b) * 0.5, 0.071, 0.321, b - a - 0.12, bronze)
      }
      ceiling.box(x - 2.011, 3.461, -20.816, 0.212, 0.611, 2.706, warm)
    }
  }
  ceiling.box(x, 3.948, -20.144, 4.264, 0.454, 8.071, pearl)
  for (let j = 0; j < 4; j++) lamps.box(x, 3.703, -17.078 - j * 2.071, 1.431, 0.066, 0.2, gilt)
  tile.poly(
    {
      p: [
        [4.376, -15.969],
        [8.371, -15.969],
        [8.371, -b - 0.143],
        [4.376, -b - 0.143],
      ],
    },
    0.069,
    0xf0e2cd,
    5.776
  )
  ceiling.box(3.367, 2.096, -b, 2.371, 4.134, 0.307, pearl)
  ceiling.box(10.449, 2.107, -b, 4.497, 4.149, 0.307, pearl)
  entrance(g, x, -b + 0.054, 3.71, 3.196)
  ceiling.box(x, 3.671, -b, 3.982, 1.047, 0.304, pearl)
  metal.box(x, 3.451, -b + 0.168, 1.896, 0.431, 0.089, 0x245e51)
  g.tag('内院  →', x, 3.451, -b + 0.215, 1.811, 0.386, 0, { color: '#fff1cb' })
}
export function collegeLobby(g) {
  const { ceiling, metal, lamps, tile, trim, joinery, panes, tag, plan: q } = g
  const room = {
    p: [
      [-9.305, -16.101],
      [9.305, -16.101],
      [9.305, -3.081],
      [3.621, -3.081],
      [3.621, -0.33],
      [-3.621, -0.33],
      [-3.621, -3.081],
      [-9.305, -3.081],
    ],
  }
  tile.poly(room, 0.063, 0xfff5e3, 6.734)
  for (const r of [2.574, 3.613, 4.653]) {
    for (let k = 0; k < 4; k++) {
      const a = k * PI * 0.5
      trim.box(sin(a) * r * 0.499, 0.064, -8.293 + cos(a) * r * 0.499, r - 0.013, 0.016, 0.094, bronze, a)
    }
  }
  ceiling.box(0, 8.209, -9.597, 18.837, 0.368, 13.228, warm)
  ceiling.box(0, 8.035, -8.817, 12.806, 0.098, 8.431, pearl)
  for (let i = -2; i <= 2; i++) {
    trim.box(i * 2.799, 7.965, -8.622, 0.068, 0.087, 8.137, brass)
    lamps.box(i * 2.799, 7.899, -8.622, 0.227, 0.081, 6.874, gilt)
  }
  for (const [x, d] of q.columns) {
    ceiling.cyl(x, 0.002, -d, 0.355, 0.354, 8.472, pearl, 12)
    trim.cyl(x, 0.049, -d, 0.386, 0.392, 0.476, bronze, 12)
    trim.cyl(x, 7.923, -d, 0.421, 0.406, 0.21, brass, 12)
  }
  for (const s of [-1, 1]) {
    ceiling.box(s * 9.282, 4.182, -9.741, 0.258, 8.483, 13.193, pearl)
    ceiling.box(s * 6.438, 4.181, -3.51, 5.629, 8.465, 0.302, warm)
    trim.box(s * 9.116, 0.254, -9.823, 0.097, 0.397, 12.225, coal)
    lamps.box(s * 9.123, 7.25, -9.787, 0.117, 0.24, 11.582, glow)
    for (let k = 0; k < 4; k++) {
      const z = -4.616 - 3.183 * k
      trim.box(s * 9.146, 3.814, z, 0.089, 6.896, 0.196, bronze)
      if (k === 3) break
      joinery.box(s * 9.139, 1.914, z - 1.5, 0.099, 1.543, 1.81, 0xb19d76)
      joinery.box(s * 9.07, 1.923, z - 1.5, 0.064, 1.432, 1.714, 0xebeadf)
      for (let j = 0; j < 5; j++)
        joinery.box(
          s * 9.032,
          2.421 - j * 0.216,
          z - 1.532,
          0.014,
          0.065,
          j === 0 ? 1.372 : 1.05,
          j ? 0xc1bfad : 0x355471
        )
    }
  }
  entrance(g, 0, -2.433, 6.592, 3.713)
  ceiling.box(0, 5.989, -3.476, 7.284, 4.566, 0.343, pearl)
  panes.box(0, 6.066, -3.245, 5.966, 4.114, 0.064, 0x5e9ab4)
  metal.box(0, 6.177, -3.668, 1.021, 3.173, 0.077, 0xc0b29b)
  // A two-storey ivory wall, thin marble joints and a recessed red LED
  // panel form the backdrop of the entry. Keep both exits in clear view.
  ceiling.box(0, 4.132, -14.814, 8.795, 8.541, 2.863, pearl)
  ceiling.box(-6.796, 4.156, -16.053, 5.109, 8.48, 0.246, warm)
  ceiling.box(8.827, 4.15, -16.076, 1.277, 8.499, 0.296, pearl)
  ceiling.box(6.358, 6.111, -16.17, 3.994, 4.652, 0.249, pearl)
  for (let j = 0; j <= 7; j++) trim.box(0, 0.593 + j * 1.031, -13.383, 8.764, 0.023, 0.022, 0xc7b8a2)
  for (const s of [-1, 1]) {
    trim.box(3.644 * s, 4.141, -13.379, 0.029, 8.446, 0.032, 0xad9f86)
    trim.box(3.551 * s, 2.817, -13.31, 1.314, 0.884, 0.178, coal)
    joinery.box(3.55 * s, 2.829, -13.217, 1.197, 0.773, 0.042, 0x25424d)
    treeInPot(g, 5.173 * s, -12.811, s)
  }
  trim.box(0, 1.934, -13.302, 5.675, 3.624, 0.247, steel)
  joinery.box(0, 1.936, -13.176, 5.518, 3.457, 0.048, 0xb91d2c)
  tag(q.notice, 0, 2.211, -13.1496, 5.234, 0.647, 0, { color: '#fff5c9' })
  tag(q.info ? '传承文化  引领未来' : '博学审问  慎思明辨', 0, 1.543, -13.1496, 4.726, 0.581, 0, {
    color: '#ffe7af',
  })
  joinery.box(0, 5.414, -13.216, 6.093, 1.693, 0.412, 0xe2e4df)
  trim.box(0, 4.529, -13.172, 6.138, 0.075, 0.433, steel)
  trim.box(0, 6.288, -13.146, 6.263, 0.088, 0.492, steel)
  tag(q.dept, 0, 5.399, -13.0075, 5.827, 1.092, 0, { color: '#124265', sub: q.english })
  for (const s of [-1, 1]) trim.box(s * 3.039, 3.948, -13.206, 0.101, 4.813, 0.421, bronze)
  for (let i = -5; i <= 5; i++) trim.box(i * 0.51, 6.988, -13.268, 0.055, 1.38, 0.337, bronze)
  rearWay(g)
}

function archives(g) {
  const { plan: q, trim, joinery, ceiling, lamps, fittings, tag } = g
  const rng = random(24841),
    books = [0xba552f, 0x297870, 0xd59851, 0xeedcb1, 0x3e5968, 0x85a2aa, 0x8e5d50, 0x9d825b]
  const green = 0x0d8858
  const x = 20.72,
    z = -22.312
  joinery.box(x, 0.713, z, 9.768, 0.135, 2.942, oak)
  joinery.box(x, 0.787, z, 9.827, 0.042, 3.002, green)
  for (const sign of [-1, 1]) {
    joinery.box(x + sign * 4.861, 0.497, z, 0.121, 0.599, 3.021, green)
    trim.box(x, 0.639, z + sign * 1.457, 9.743, 0.204, 0.081, green)
    for (const t of [-1, 1]) joinery.box(x + t * 4.55, 0.367, z + sign * 1.332, 0.112, 0.714, 0.123, nut)
    for (let j = 0; j < 10; j++) {
      const u = x + (j - 4.5) * 0.949,
        z0 = z + sign * 1.889
      joinery.box(u, 0.521, z0, 0.592, 0.133, 0.571, 0xb3914e)
      joinery.box(u, 0.823, z0 + sign * 0.25, 0.612, 0.583, 0.125, 0xe8e1cb)
      trim.box(u, 0.293, z0, 0.097, 0.457, 0.095, bronze)
      trim.box(u, 0.084, z0, 0.587, 0.073, 0.541, 0x867a60)
      for (const t of [-1, 1]) {
        trim.box(u + t * 0.301, 0.626, z0 + sign * 0.042, 0.041, 0.238, 0.068, steel)
        joinery.box(u + t * 0.298, 0.757, z0 + sign * 0.041, 0.059, 0.047, 0.382, warm)
      }
      const a = z + sign * 1.083
      fittings.box(u, 0.834, a, 0.354, 0.055, 0.237, books[(j + 1) % 8], 0.059)
      fittings.box(u, 0.861, a, 0.327, 0.021, 0.208, pearl, 0.059)
      fittings.cyl(u + 0.332, 0.798, a - sign * 0.143, 0.046, 0.051, 0.201, 0xdce9e8, 7)
      fittings.cyl(u + 0.332, 0.982, a - sign * 0.143, 0.034, 0.034, 0.067, 0x2e7763, 7)
    }
  }
  const rows = 7,
    cell = 1.413
  // A system of low cabinets with continuous vertical ends. The spines
  // are inset faces with small gaps and varying heights, not loose stickers.
  for (let j = 0; j < rows; j++) {
    const u = 14.082 + cell * (j + 0.5),
      z = -q.depth + 0.355
    joinery.box(u, 1.623, z, cell - 0.011, 3.257, 0.294, 0xb38859)
    joinery.box(u - cell * 0.5, 1.648, z + 0.197, 0.068, 3.243, 0.31, oak)
    for (let k = 0; k < 6; k++) {
      const y = 0.318 + 0.469 * k
      joinery.box(u, y, z + 0.112, cell - 0.016, 0.039, 0.56, 0xe4cc96)
      const start = 0.173 * rng(),
        num = 3 + Math.floor(rng() * 9)
      for (let i = 0; i < num; i++) {
        const a = u - 0.612 + start + i * 0.093,
          H = 0.203 + rng() * 0.186,
          dy = y + 0.015
        const face = z + 0.338 + rng() * 0.027
        const tone = books[Math.floor(rng() * books.length)]
        fittings.quad(
          [a, dy, face],
          [a + 0.085, dy, face],
          [a + 0.085, dy + H, face],
          [a, dy + H, face],
          tone
        )
        if (i % 3 === 1) fittings.box(a + 0.042, dy + 0.061, face, 0.086, 0.032, 0.016, 0xf7e4bd)
      }
    }
  }
  joinery.box(14.082 + cell * rows, 1.648, -q.depth + 0.556, 0.077, 3.261, 0.31, oak)
  for (let i = 0; i < 5; i++) {
    const a = -18.727 - i * 1.795
    ceiling.box(14.122, 1.664, a, 0.287, 3.229, 1.727, 0xd7ae7a)
    for (let j = 0; j < 5; j++) {
      const y = 0.388 + j * 0.531
      joinery.box(14.171, y, a, 0.372, 0.051, 1.722, 0x945e3c)
      for (let k = 0; k < 5; k++) {
        const z = a - 0.522 + 0.161 * k
        joinery.box(14.282, y + 0.212, z, 0.141, 0.403 - 0.073 * rng(), 0.123, books[(i + j + k) % 8])
      }
    }
  }
  joinery.box(14.347, 2.011, -22.263, 0.088, 1.221, 4.19, 0x2c594b)
  tag(q.room, 14.393, 2.011, -22.263, 3.973, 1.012, PI * 0.5, { color: '#f1daa3', sub: 'SCHOOL COLLECTIONS' })
  for (let k = 0; k < 3; k++) {
    const u = 17.157 + k * 3.611
    trim.box(u, 3.661, z, 3.084, 0.165, 3.941, bronze)
    lamps.box(u, 3.561, z, 2.912, 0.052, 3.729, 0xfff3d4)
  }
}
function theatre(g) {
  const { plan: q, trim, lamps, fittings, joinery, tag } = g
  const z = -22.329
  joinery.box(14.251, 1.983, z, 0.31, 3.963, 8.813, 0x816447)
  for (let j = 0; j < 30; j++) trim.box(14.429, 1.954, z + (j - 14.5) * 0.273, 0.077, 3.725, 0.036, bronze)
  joinery.box(14.511, 2.153, z, 0.217, 2.752, 5.627, coal)
  lamps.box(14.62, 2.14, z, 0.052, 2.507, 5.417, 0xbedeee)
  tag('政治与公共事务管理学院', 14.648, 2.417, z, 5.033, 0.736, PI * 0.5, {
    color: '#255373',
    sub: q.english,
  })
  tag('学 术 讲 堂', 14.648, 1.836, z, 3.712, 0.387, PI * 0.5, { color: '#52606a' })
  joinery.box(15.106, 0.204, z, 1.411, 0.336, 4.331, 0x98623f)
  joinery.box(15.265, 0.802, z + 1.449, 0.653, 0.882, 0.864, nut)
  trim.box(15.254, 1.275, z + 1.453, 0.797, 0.087, 1.02, oak)
  tag('中山大学', 15.594, 1.062, z + 1.449, 0.775, 0.286, PI * 0.5, { color: '#ffdfaf' })
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const x = 16.481 + j * 3.064
      trim.box(x, 3.759, z + s * 2.471, 2.572, 0.152, 0.377, steel)
      lamps.box(x, 3.677, z + s * 2.471, 2.488, 0.071, 0.296, gilt)
    }
    for (let j = 0; j < 7; j++) {
      const x = 18.331 + j * 1.13
      for (let i = 0; i < 3; i++) {
        const a = z + s * (1.143 + i * 0.825)
        joinery.box(x, 0.541, a, 0.538, 0.179, 0.665, 0xab4d32)
        joinery.box(x + 0.233, 0.833, a, 0.142, 0.696, 0.692, 0xb5502c)
        fittings.box(x + 0.305, 1.033, a, 0.031, 0.159, 0.432, pearl)
        trim.box(x, 0.266, a, 0.156, 0.48, 0.411, steel)
        for (const k of [-1, 1]) {
          trim.box(x + 0.089, 0.674, a + k * 0.351, 0.109, 0.219, 0.079, bronze)
          trim.box(x, 0.812, a + k * 0.351, 0.573, 0.074, 0.086, 0xe4cb97)
        }
      }
    }
  }
  trim.box(22.649, 3.591, z, 0.107, 0.627, 0.131, coal)
  joinery.box(22.64, 3.286, z, 0.618, 0.319, 0.734, 0x6d766e)
  lamps.box(22.326, 3.263, z, 0.028, 0.123, 0.221, 0xcfe5f1)
}
export function readingRoom(g) {
  const { plan: q, brick, plaster, glazing, ceiling, metal, tile, joinery, trim, panes, tag } = g
  const a = q.door,
    D = q.depth
  const L = q.info ? 17.507 : 17.541
  const z = -(L + D) / 2
  const len = D - L
  tile.poly(
    {
      p: [
        [13.787, -L + 0.123],
        [32.072, -L + 0.123],
        [32.072, -D - 0.179],
        [13.787, -D - 0.179],
      ],
    },
    0.067,
    q.info ? 0xf9ebd2 : 0xe5ccb0,
    5.204
  )
  ceiling.box(22.886, 3.974, z, 18.779, 0.256, len + 0.145, pearl)
  ceiling.box(13.89, 2.103, z, 0.32, 4.193, len, warm)
  ceiling.box(31.96, 2.084, z, 0.267, 4.183, len, warm)
  for (const s of [-1, 1]) {
    const face = s > 0 ? -L : -D,
      dir = s === 1 ? 0 : PI
    entrance(g, a, face - 0.077 * s, 3.212, 2.902)
    plaster.box(a, 3.529, face, 3.464, 1.371, 0.429, pearl)
    metal.box(a, 3.299, face + 0.257 * s, 3.389, 0.709, 0.153, 0x745236)
    tag(q.room, a, 3.299, face + 0.336 * s, 3.161, 0.614, dir, { color: '#ffecc0' })
    for (const side of [-1, 1]) {
      const x = a + 1.829 * side
      brick.box(x, 2.109, face, 0.422, 4.224, 0.713, 0xffffff)
      plaster.box(x, 0.358, face, 0.525, 0.703, 0.743, 0x9c907d)
    }
    // The left bay cuts through the lobby corridor. Recess the glass
    // outside the room and leave the route to the other wing visible.
    const left = s > 0 ? 12.657 : 8.962
    const right = s > 0 ? 2 * a - left : 32.832
    const w = a - 2.011 - left
    brick.box(left + w * 0.5, 0.512, face, w, 1.031, 0.314, 0xffffff)
    plaster.box(left + w * 0.5, 1.047, face, w + 0.079, 0.122, 0.406, 0xd5cab8)
    brick.box(left + w * 0.5, 3.875, face, w, 0.69, 0.317, 0xffffff)
    const next = a + 2.022
    brick.box((right + next) * 0.5, 2.063, face, right - next, 4.189, 0.369, 0xffffff)
    const n = s > 0 ? 5 : 6
    for (let j = 0; j < n; j++) {
      const cell = w / n,
        x = left + cell * (j + 0.5)
      const b = s > 0 && j > 0 ? panes : glazing
      b.box(x, 2.307, face, cell - 0.048, 2.526, 0.028, 0xaccfda)
      metal.box(x - cell * 0.5, 2.319, face, 0.097, 2.571, 0.184, coal)
      metal.box(x, 3.09, face, cell - 0.065, 0.067, 0.119, coal)
    }
    if (s > 0) {
      // Folds gather at the window jambs, opening opposite the green table.
      for (let j = 1; j <= n; j++) {
        const x = left + (w / n) * j - 0.221
        for (let k = 0; k < 5; k++)
          joinery.box(
            x - 0.098 * k,
            2.113,
            face - 0.292 + 0.033 * (k % 2),
            0.148,
            3.381 + 0.007 * k,
            0.141,
            k % 2 ? 0x667782 : 0x889aa2,
            0.232 * (k % 2 ? 1 : -1)
          )
        trim.box(x - 0.196, 3.706, face - 0.136, 0.687, 0.154, 0.463, steel)
      }
    } else {
      ceiling.box(18.524, 1.913, face + 0.136, 15.862, 3.935, 0.218, 0xdcc7a3)
    }
    ceiling.box(a, 3.381, face - 0.212 * s, 4.932, 1.178, 0.17, warm)
  }
  const u = 13.163
  ceiling.box(u, 2.047, z, 0.495, 4.166, len - 0.136, warm)
  joinery.box(31.797, 1.964, z, 0.153, 1.314, 4.861, 0x39576a)
  tag(q.room, 31.718, 1.981, z, 4.667, 0.812, -PI * 0.5, { color: '#f8ecd1', sub: q.english })
  for (const v of [z - 2.018, z + 2.018]) g.lamps.box(a, 3.813, v, 0.931, 0.109, 0.527, gilt)
  if (q.info) archives(g)
  else theatre(g)
}
