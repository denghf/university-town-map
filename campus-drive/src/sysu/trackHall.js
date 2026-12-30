// The sheltered straight is below the western third of the stand. Its
// shell, entry portals and warm-up bays share the walking plan's frame.
import { laneMid as mid, stand, trackFittings, trackShops } from './standPlan.js'
import { trackFurniture } from './trackFurniture.js'
const { PI } = Math
const enamel = 0xeae9d9,
  jade = 0x285953,
  rust = 0xbb6141,
  olive = 0x97a99b
const silver = 0x9da7a2,
  ink = 0x2b383e,
  bronze = 0xb28246
const sides = [-1, 1]
function floorMark(g, u, y, v, w, d, tone) {
  const { lines, P } = g
  const pt = (i, j) => P(u + (i * w) / 2, y, v + (j * d) / 2)
  lines.quad(pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1), tone)
}
// Lane numbers are painted on the track in the runner's reading direction.
function numeral(g, i, u, v, w, h, tone) {
  const segs = ['', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg'][i]
  for (const [a, s] of [
    ['a', -1],
    ['g', 0],
    ['d', 1],
  ])
    if (segs.includes(a)) floorMark(g, u, 0.0774, v - s * h * 0.45, w, 0.093, tone)
  for (const [a, x, z] of [
    ['f', -1, 1],
    ['b', 1, 1],
    ['e', -1, -1],
    ['c', 1, -1],
  ])
    if (segs.includes(a))
      floorMark(g, u + x * w * 0.405, 0.0777, v + z * h * 0.225, 0.095, h * 0.45 - 0.077, tone)
}
function straight(g) {
  const { box, tag } = g
  box('tile', 16.179, 0.008, 0.005, 13.817, 0.1, 114.409, 0xb7b197)
  box('mat', mid, 0.049, 0, 8.252, 0.05, 114.287, 0xa54b3b)
  for (let i = 0; i < 6; i++) {
    const u = mid + (i - 2.5) * 1.22
    floorMark(g, u, 0.0757, 0, 1.203, 114.036, i % 2 === 1 ? 0xbf5a43 : 0xb35440)
    numeral(g, i + 1, u, -51.191, 0.555, 1.317, enamel)
    numeral(g, i + 1, u, 48.676, 0.555, 1.317, enamel)
    for (let k = -4; k < 5; k++)
      if (k !== 0 && k !== 1) {
        const v = k * 10
        floorMark(g, u - 0.504, 0.0773, v, 0.157, 0.071, enamel)
      }
  }
  for (let i = -3; i <= 3; i++) floorMark(g, mid + i * 1.22, 0.0766, 0, 0.055, 114.328, enamel)
  for (const s of sides) {
    floorMark(g, mid, 0.0779, s * 50, 7.436, 0.109, enamel)
    floorMark(g, mid + 4.443 * s, 0.061, 0, 0.22, 114.153, jade)
    floorMark(g, mid + 4.666 * s, 0.061, 0, 0.057, 114.092, bronze)
  }
  for (const v of [0, 10]) floorMark(g, mid, 0.0779, v, 7.417, 0.065, v === 0 ? enamel : 0xffc144)
  for (const [v, m] of [
    [-50, '00'],
    [-40, '10'],
    [-30, '20'],
    [-20, '30'],
    [-10, '40'],
    [0, '50'],
    [10, '60'],
    [20, '70'],
    [30, '80'],
    [40, '90'],
    [50, '100'],
  ]) {
    box('case', 9.639, 2.347, v, 0.259, 1.493, 2.283, jade)
    box('case', 9.616, 1.592, v, 0.264, 0.089, 2.317, bronze)
    tag(m + ' m', 9.771, 2.341, v, 2.192, 1.251, -PI / 2, {
      color: '#ffebbb',
      sub: v === 50 ? 'FINISH' : v === -50 ? 'START' : 'STRAIGHT',
    })
  }
}
function portals(g) {
  const { box, tag } = g
  const sandstone = 0xc4b296
  // Edge bands and a light threshold span the west curb and both returns.
  for (const s of sides) {
    box('tile', mid, 0.019, 61.326 * s, 9.864, 0.082, 8.554, 0xfff0d5)
    for (const j of sides) {
      box('mat', mid + j * 4.581, 0.062, 61.324 * s, 0.369, 0.014, 8.572, jade)
      box('mat', mid + j * 4.316, 0.062, 61.324 * s, 0.067, 0.013, 8.567, bronze)
      for (const k of [-1, 0, 1])
        box('case', mid + j * 4.876, 0.092, (61.338 + 2.45 * k) * s, 0.154, 0.064, 0.639, sandstone)
    }
  }
  box('tile', 25.969, 0.018, 0, 6.14, 0.086, 9.277, 0xfff8ec)
  for (const s of sides) box('mat', 26.167, 0.058, s * 4.092, 5.833, 0.026, 0.369, olive)
  for (const s of sides) {
    const v = s * 57.206
    box('wall', 10.024, 2.234, v, 2.387, 4.489, 0.272, rust)
    box('wall', 21.391, 2.251, v, 3.478, 4.551, 0.27, rust)
    box('wall', 15.378, 3.978, v, 8.611, 1.149, 0.332, 0xdbd2bc)
    box('case', mid, 3.871, v + s * 0.218, 9.041, 0.844, 0.261, jade)
    box('case', mid, 4.316, v + s * 0.241, 9.126, 0.076, 0.276, bronze)
    tag('风 雨 跑 道', mid, 3.888, v + s * 0.351, 5.264, 0.744, s > 0 ? 0 : PI, {
      sub: 'INDOOR STRAIGHT   /   ' + (s > 0 ? 'SOUTH' : 'NORTH'),
    })
    box('case', mid, 3.861, v - s * 0.197, 8.989, 0.781, 0.119, ink)
    tag(
      (s > 0 ? '南' : '北') + '出口　↑　东田径场看台',
      mid,
      3.86,
      v - s * 0.2589,
      7.362,
      0.687,
      s > 0 ? PI : 0,
      { sub: 'EXIT   /   GRANDSTAND' }
    )
    for (const k of sides) {
      box('metal', mid + k * 4.269, 1.719, v, 0.151, 3.497, 0.43, silver)
      box('mat', mid + k * 4.264, 0.619, v - s * 0.127, 0.204, 1.13, 0.471, jade)
      box('metal', mid + k * 4.338, 2.861, v - s * 0.324, 0.107, 0.159, 0.359, ink)
      box('lamp', mid + k * 4.338, 2.848, v - s * 0.538, 0.092, 0.089, 0.094, 0xffc971)
    }
    const U = 22.942
    box('wall', U, 2.225, 8.298 * s, 0.32, 4.502, 12.099, sandstone)
    box('wall', U + 0.002, 2.232, 56.103 * s, 0.313, 4.566, 2.329, sandstone)
    // Central west portal aligned with the dropped kerb on the short loop.
    box('metal', 23.19, 1.717, s * 2.25, 0.37, 3.553, 0.168, ink)
    box('glass', 23.267, 1.682, s * 3.286, 0.087, 3.26, 1.834, 0x324e54)
    box('metal', 23.345, 1.672, s * 3.268, 0.106, 0.087, 1.889, silver)
    box('metal', 23.548, 2.298, s * 3.96, 0.138, 3.027, 0.137, silver)
    box('case', 23.604, 1.949, s * 3.963, 0.13, 1.659, 0.159, rust)
    box('mat', 21.667, 0.04, s * 0.983, 2.069, 0.073, 1.941, 0x4d6657)
  }
  box('wall', 22.967, 3.965, 0, 0.389, 1.08, 4.678, enamel)
  box('case', 23.237, 3.88, 0.001, 0.266, 0.773, 8.82, jade)
  tag('风雨跑道　·　西门', 23.374, 3.88, 0, 6.799, 0.693, -PI / 2, { sub: 'WEST   /   INDOOR STRAIGHT' })
  box('wall', 23.73, 4.422, 0.008, 2.35, 0.144, 9.372, 0x977e58)
  for (let j = -3; j <= 3; j++) box('lamp', 24.188, 4.343, j * 1.317, 0.411, 0.056, 0.142, 0xffe3af)
  box('case', 22.709, 3.694, 0.036, 0.231, 1.019, 10.413, jade)
  tag('←  跆拳道室　　　 教材中心  →', 22.589, 3.691, 0, 9.657, 0.903, PI / 2, {
    sub: 'TAEKWONDO                   TEXTBOOKS',
    color: '#ffefc7',
  })
}
function bays(g) {
  const { box, tag } = g
  box('wall', 9.276, 2.234, 0.009, 0.356, 4.501, 114.468, enamel)
  box('case', 9.452, 0.819, 0, 0.093, 1.652, 114.248, olive)
  box('case', 9.49, 1.59, 0, 0.11, 0.167, 114.234, jade)
  box('case', 9.483, 0.208, 0, 0.102, 0.284, 114.239, ink)
  box('wall', 16.128, 4.41, 0.004, 14.423, 0.213, 114.501, 0xe6deca)
  for (let i = -8; i <= 8; i++) {
    const v = i * 6.88
    box('wall', 16.1, 4.232, v, 13.474, 0.359, 0.34, enamel)
    box('case', 15.189, 4.043, v, 10.379, 0.085, 0.358, olive)
    for (const u of [11.085, 15.487, 20.031]) {
      box('case', u, 4.274, v + 1.569, 1.501, 0.145, 0.254, ink)
      box('lamp', u, 4.188, v + 1.569, 1.404, 0.051, 0.205, 0xffefd3)
      if (i > -8) box('lamp', u, 4.249, v - 1.734, 1.237, 0.174, 0.213, 0xffefd3)
    }
  }
  for (const u of [10.283, 21.197]) {
    box('metal', u, 3.924, 0, 0.159, 0.162, 112.804, 0x834136)
    for (let k = -7; k <= 7; k++) {
      box('metal', u, 4.051, k * 7.016, 0.224, 0.213, 0.108, silver)
      box('metal', u, 3.84, k * 7.016, 0.083, 0.107, 0.082, bronze)
    }
  }
  for (const s of sides) {
    box('wall', 24.932, 4.393, s * 34.538, 4.043, 0.25, 41.237, 0xd5cfb7)
    box('wall', 26.735, 2.212, s * 34.686, 0.214, 4.483, 40.997, 0xcca278)
  }
  for (const [i, q] of trackShops.entries()) {
    const { gate: u, a, b, v, kind, name, subtitle } = q
    const w = 26.735 - u
    const l = b - a
    const col = [0x805134, 0x295b4c, 0x33677a, 0x276774, 0x983f38, 0x365e4d][i]
    box('mat', u + w * 0.5, 0.033, v, w + 0.046, 0.054, l - 0.088, kind === 'dojo' ? 0x385e77 : 0xd2b48b)
    if (i === 3 || i === 4) box('wall', 24.317, 2.216, b, 5.019, 4.531, 0.186, 0xe2d8c7)
    else box('wall', 24.875, 2.227, b, 3.893, 4.518, 0.15, 0xe2d8c7)
    if (i === 0 || i === 3) box('wall', 24.863, 2.225, a, 3.933, 4.512, 0.174, 0xe2d8c7)
    for (const s of sides) {
      const L = l / 2 - 1.27,
        z = v + s * (L / 2 + 1.27)
      box('wall', u, 2.16, z, 0.23, 4.387, L - 0.092, enamel)
      box('case', u - 0.097, 0.661, z, 0.145, 1.349, L - 0.163, olive)
      box('case', u - 0.113, 1.276, z, 0.156, 0.144, L - 0.189, col)
      box('case', u - 0.121, 0.157, z, 0.171, 0.218, L - 0.17, ink)
      box('case', u - 0.011, 1.472, v + s * 1.276, 0.347, 2.903, 0.132, col)
      // The open sliding leaves return along the corridor wall, clear
      // of both the doorway and shelves inside the compact west bays.
      const x = u - 0.271,
        t = v + s * 1.951
      box('case', x, 1.457, t, 0.102, 2.834, 1.297, 0x936436)
      box('glass', x - 0.052, 1.856, t, 0.035, 1.286, 1.013, 0x67948f)
      box('case', x - 0.049, 0.694, t, 0.051, 0.716, 1.057, 0xb18451)
      box('metal', x - 0.119, 1.149, t - s * 0.543, 0.057, 0.533, 0.057, silver)
      for (const y of [0.918, 1.379]) box('metal', x - 0.073, y, t - s * 0.543, 0.121, 0.049, 0.053, silver)
      box('case', x + 0.009, 2.842, t, 0.177, 0.097, 1.361, col)
      for (const d of [2.181, 5.301])
        box('lamp', u + 0.481 * w, 4.26, v + s * d, 1.617, 0.121, 0.302, 0xffecd4)
    }
    box('wall', u - 0.019, 3.592, v, 0.312, 1.508, 2.702, enamel)
    box('case', u - 0.157, 3.328, v, 0.283, 0.874, 4.527, col)
    box('lamp', u - 0.176, 2.893, v, 0.219, 0.046, 2.572, 0xffe8be)
    tag(name, u - 0.301, 3.336, v, 4.324, 0.757, PI / 2, { sub: subtitle, color: '#fff3d4' })
    // Punched daylight panels align with the metal fins on the west front.
    const n = Math.round(l / 4.56)
    for (let j = 0; j < n; j++) {
      const z = a + (l * (j + 0.5)) / n
      box('case', 26.613, 2.461, z, 0.124, 2.548, l / n - 0.369, ink)
      box('glass', 26.55, 2.462, z, 0.062, 2.336, l / n - 0.534, 0x91afb1)
      box('metal', 26.513, 2.466, z, 0.073, 2.392, 0.078, silver)
      box('case', 26.519, 1.189, z, 0.238, 0.116, l / n - 0.322, 0xb48857)
    }
  }
}
export function trackHall(kit, P) {
  const group = (label, kind, reach = 205, cast = false) =>
    kit.cell('东田径场 · ' + label, kind, stand.x - 17, stand.z, reach, 136, cast)
  const wall = group('风雨跑道结构', 'hall', 674, true)
  const g = {
    P,
    wall,
    case: group('墙裙与装饰', 'hall', 193, true),
    mat: group('塑胶与地垫', 'hall', 318),
    lines: group('跑道标线', 'paint', 248),
    metal: group('管线和五金', 'metal', 183),
    glass: group('内窗', 'ice', 214),
    tile: group('通道地砖', 'tiles', 282),
    lamp: group('照明', 'lamp', 292),
    props: group('跑道设施', 'hall', 171, true),
    small: group('教材与体育器材', 'hall', 123),
    ink: group('展陈', 'paint', 146),
  }
  g.box = (key, u, y, v, w, h, l, c, a = 0) => g[key].box(...P(u, y, v), w, h, l, c, a)
  g.tag = (txt, u, y, v, ...args) => kit.text(txt, ...P(u, y, v), ...args)
  straight(g)
  portals(g)
  bays(g)
  for (const f of trackFittings) trackFurniture(g, f)
}
