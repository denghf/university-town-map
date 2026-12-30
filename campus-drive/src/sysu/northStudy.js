// The three ground-floor capacities are taken from the School of
// Information Management's 2025 public booking instructions, page 3.
// Window colours, the two meeting rooms and the teaching furniture follow
// published campus photographs. Other floor uses are illustrative.
import { face } from './pavilion.js'
import { northWing as v, northFixtures, seminarLayouts } from './northWingPlan.js'
import { board } from './collegeShell.js'
import { chair, deskKit } from './conference.js'
import { racks, spines } from './books.js'
const { min, PI } = Math
const metal = 0x5a5950,
  green = 0x235448,
  walnut = 0x763a21,
  light = 0xeedcb7,
  ivory = 0xf5ecd6,
  blue = 0x234871
const sides = [-1, 1]
function meeting(g, b, y) {
  const { x, z, q, w } = b
  const { joinery, lamps, trim } = g
  const red = q.name.includes('B202'),
    logo = q.name.includes('B204')
  const wood = red || logo ? 0x884c2d : 0xb98455
  const hue = red ? 0xa12e2a : logo ? 0x493836 : 0x466362
  const n = q.seats / 2,
    pitch = (w - 0.379) / n
  joinery.box(x, y + 0.818, z, w, 0.103, 1.727, wood)
  joinery.box(x, y + 0.748, z, w - 0.113, 0.057, 1.638, walnut)
  joinery.box(x, y + 0.406, z, w - 0.584, 0.719, 0.674, wood)
  trim.box(x, y + 0.885, z, w - 0.216, 0.038, 0.077, metal)
  for (const s of sides) {
    trim.box(x, y + 0.893, z + s * 0.65, w - 0.31, 0.055, 0.027, 0xc09b68)
    for (let j = 0; j < n; j++) {
      const X = x + pitch * (j + 0.5 - n * 0.5)
      chair(g, X, y, z + s * 1.164, s === 1 ? PI : 0, hue)
      if (j % 2 === 0) deskKit(g, face(X, z, 0), s, 0, y + 0.874, 0.379 * s, j)
    }
  }
  const beam = face(q.l + 0.273, z, PI * 0.5)
  beam.box(joinery, 0, y + 1.823, 0, q.b - q.t - 0.328, 3.638, 0.416, logo ? 0xd4b28d : 0xc19e70)
  if (logo) {
    board(
      g,
      beam,
      '中山大学  信息管理学院',
      y + 1.852,
      0.234,
      3.769,
      0.739,
      'SCHOOL OF INFORMATION MANAGEMENT',
      0xd5b18d,
      '#342d4c'
    )
    for (let i = 0; i < 3; i++)
      trim.beam(
        [q.l + 0.472 + i * 0.019, y + 2.695, z],
        [q.l + 0.541 + i * 0.017, y + 2.695, z],
        0.351 - i * 0.034,
        i === 1 ? 0xd6be89 : blue,
        20
      )
  } else {
    const span = min(q.b - q.t - 0.716, 4.226)
    beam.box(trim, 0, y + 1.971, 0.243, span, 2.144, 0.133, metal)
    g.project(beam, q.group === 'C' ? 5 : q.group === 'B' ? 2 : 1, y + 1.971, 0.3123, span - 0.146, 2.003)
    beam.box(trim, 0, y + 3.108, 0.242, q.b - q.t - 0.673, 0.132, 0.237, metal)
  }
  for (const s of sides) {
    lamps.box(x, y + 3.583, z + s * 1.409, w + 0.357, 0.104, 0.131, 0xffe6c3)
    trim.box(x, y + 3.614, z + s * 1.41, w + 0.461, 0.106, 0.217, 0xb19057)
  }
  const cx = q.x
  trim.box(cx, y + 3.255, z, 0.091, 0.927, 0.126, metal)
  joinery.box(cx, y + 2.937, z, 0.451, 0.204, 0.577, 0xe6e1cc)
  lamps.box(cx - 0.23, y + 2.933, z + 0.115, 0.046, 0.108, 0.143, 0xc2d8de)
}
function sideWindows(g, q, y) {
  const { lobby, trim, joinery } = g
  const w = q.r - q.l - 1.664,
    n = Math.max(2, Math.round(w / 3.315))
  const span = w / n,
    z = q.t + 0.062
  const tone = q.name.includes('B202') ? 0x882825 : q.group === 'A' ? 0x536e82 : 0x847761
  // Real recesses between the slab and the brick return. The glass sits
  // at the outer sash so the water and trees remain visible from a seat.
  const v = q.group === 'D' ? 1.129 : 0.798
  lobby.box(q.x, y + 0.539, z - 0.5 * v, w + 0.081, 1.097, v + 0.175, 0xf3ebdc)
  lobby.box(q.x, y + 3.429, z - 0.5 * v, w + 0.088, 0.764, v + 0.217, 0xe1dece)
  trim.box(q.x, y + 1.085, z - 0.5 * v, w + 0.149, 0.089, v + 0.325, 0xb19572)
  for (const sign of sides) {
    lobby.box(q.x + sign * (0.5 * w - 0.017), y + 2.064, z - 0.5 * v, 0.167, 2.084, v + 0.202, 0xf4e9d6)
  }
  for (let i = 0; i < n; i++) {
    const x = q.x + (i + 0.5) * span - w * 0.5
    for (const d of [1.154, 2.592, 3.066]) trim.box(x, y + d, z - 0.247, span - 0.039, 0.066, 0.107, metal)
    trim.box(x, y + 2.053, z - 0.239, 0.076, 1.987, 0.079, metal)
    trim.box(x - span * 0.5 + 0.01, y + 2.033, z - 0.281, 0.095, 2.163, 0.147, metal)
    for (let j = 0; j < 5; j++) {
      const u = x - span * 0.5 + 0.162 + 0.099 * j
      joinery.box(
        u,
        y + 1.847,
        z + 0.121 + 0.069 * (j % 2),
        0.123,
        3.082 - 0.011 * j,
        0.125,
        tone,
        j % 2 ? 0.197 : -0.197
      )
    }
  }
  trim.box(q.x, y + 3.387, z + 0.154, w + 0.151, 0.087, 0.224, metal)
}
function lecture(g, b, y) {
  const { x, z, n, pitch, d, q } = b
  const { trim, joinery, fittings } = g
  const hue = q.group === 'C' ? 0x578083 : q.name.includes('A105') ? 0xc4482a : 0xbb6928
  const side = b.side
  joinery.box(x - 0.273, y + 0.813, z, 0.413, 0.087, d - 0.038, 0xe2bf8c)
  joinery.box(x - 0.407, y + 0.633, z, 0.085, 0.338, d - 0.046, 0xab764b)
  for (const s of sides) {
    const Z = z + s * (0.5 * d - 0.143)
    trim.box(x - 0.188, y + 0.437, Z, 0.071, 0.714, 0.099, metal)
    trim.box(x - 0.181, y + 0.102, Z, 0.413, 0.078, 0.125, metal)
  }
  for (let i = 0; i < n; i++) {
    const Z = z + pitch * (i + 0.5 - n * 0.5)
    const span = pitch - 0.029
    joinery.box(x + 0.151, y + 0.486, Z, 0.437, 0.111, span, hue)
    joinery.box(x + 0.365, y + 0.766, Z, 0.098, 0.686, span - 0.014, hue)
    trim.box(x + 0.151, y + 0.284, Z, 0.099, 0.433, 0.093, metal)
    trim.box(x + 0.097, y + 0.103, Z, 0.341, 0.074, 0.292, metal)
    fittings.box(x + 0.418, y + 0.919, Z, 0.024, 0.068, 0.209, light)
    if ((i + b.i + (side > 0 ? 1 : 0)) % 5 === 1)
      fittings.box(x - 0.282, y + 0.867, Z, 0.29, 0.028, 0.178, ivory)
  }
}
function screen(g, q, y) {
  const f = face(q.l + 0.238, q.z, PI * 0.5)
  const { box } = f
  box(g.joinery, 0, y + 1.843, 0, q.b - q.t - 0.211, 3.64, 0.332, 0xd3b284)
  box(g.trim, 0, y + 2.04, 0.167, 4.254, 2.384, 0.126, 0x231f19)
  g.project(
    f,
    q.group === 'C' ? 3 + (q.k % 3) : q.name.includes('A105') ? 2 : q.k % 3,
    y + 2.041,
    0.2326,
    4.086,
    2.212
  )
  box(g.trim, 0, y + 3.241, 0.176, 4.464, 0.138, 0.282, metal)
  const x = q.l + 1.457,
    z = q.z - 1.259
  g.joinery.box(x, y + 0.562, z, 0.639, 1.039, 0.981, walnut)
  g.joinery.box(x, y + 1.134, z, 0.78, 0.129, 1.131, 0xc38954)
  g.trim.box(x, y + 1.273, z, 0.486, 0.221, 0.537, 0x293536)
  g.fittings.box(x + 0.246, y + 1.273, z, 0.012, 0.161, 0.468, 0x4d6479)
  g.trim.beam([x + 0.047, y + 1.156, z + 0.379], [x + 0.193, y + 1.528, z + 0.383], 0.021, metal)
  g.fittings.sphere(x + 0.21, y + 1.533, z + 0.387, 0.063, 0.063, 0.068, 0x252525, 6, 4)
  for (let j = 0; j < 3; j++)
    for (const s of sides) {
      g.lamps.box(q.x + (j - 1) * 3.016, y + 3.618, q.z + s * 1.51, 2.118, 0.165, 0.501, 0xfff2db)
    }
}

export function seminars(g) {
  sideWindows(g, { group: 'D', name: 'D114', x: -87.865, t: 88.016, l: -95.8775, r: -79.8525 }, 0)
  const shelf = g.layer('专业阅览室 · 书架', 'hall', 204)
  const sheet = g.layer('专业阅览室 · 彩色书脊', spines(g.kit), 116, false)
  for (const q of seminarLayouts) {
    const { l, r, b, k, door, group, name, kind } = q
    const y = v.ground(k)
    const w = r - l
    const list = northFixtures[k].filter((e) => e.q === q)
    const e = face(door, b, 0, 2.043)
    // Sliding panels retract into the two end pockets. They never open
    // across the narrower stretch of the riverside passage.
    for (const u of list) {
      if (u.key === 'divide') {
        g.lobby.box(u.x, y + 1.465, b, u.w + 0.014, 2.896, 0.248, 0xe3d4b5)
        g.trim.box(u.x, y + 0.189, b + 0.112, u.w - 0.023, 0.283, 0.093, 0x72604c)
        if (u.w > 2.441) {
          g.joinery.box(u.x, y + 1.94, b + 0.096, u.w - 0.726, 1.171, 0.097, metal)
          g.panes.box(u.x, y + 1.96, b + 0.145, u.w - 0.842, 1.048, 0.038, 0x87a99d)
          for (let j = 1; j < 4; j++)
            g.trim.box(u.x + (u.w - 0.831) * (j / 4 - 0.5), y + 1.919, b + 0.139, 0.053, 1.139, 0.07, light)
        }
      }
      if (u.key === 'table') meeting(g, u, y)
      if (u.key === 'lecture') lecture(g, u, y)
    }
    g.lobby.box(q.x, y + 3.278, b, w + 0.019, 0.971, 0.221, 0xdbcdb4)
    e.box(g.trim, 0, y + 2.862, 0.066, 2.349, 0.129, 0.187, walnut)
    for (const s of sides) {
      e.box(g.joinery, s * 1.083, y + 1.448, 0.013, 0.131, 2.876, 0.307, walnut)
      e.box(g.trim, s * 1.031, y + 1.016, 0.148, 0.056, 0.367, 0.079, light)
    }
    const plate = face(door - 0.329, b, 0)
    board(
      g,
      plate,
      name,
      y + 3.218,
      0.159,
      3.224,
      0.578,
      group + '  ·  ' + (k + 1) + 'F',
      group === 'C' ? green : blue
    )
    if (kind === 'library') {
      const shelves = list
        .filter((o) => o.key === 'shelves')
        .map((o) => ({ ...o, low: false, dir: PI * 0.5, len: o.d }))
      racks({ ...g, shelf, sheet }, { i: k + 1, y, shelves })
      board(g, face(q.x, q.t, 0), name, y + 2.041, 0.114, 2.664, 0.912, '阅览区', green)
    } else {
      sideWindows(g, q, y)
      if (kind === 'lecture') screen(g, q, y)
    }
  }
}
// The two reading balconies above the double-height rotundas share one
// gallery wall with inset prints, and a long study table on the top floor.
export function officesAndArchive(g, hang) {
  for (const q of v.layout.signs) {
    const y = v.ground(q.k),
      F = face(q.x, q.z, -q.a),
      { box, pos } = F
    const [a, , b] = pos(0, 0, -15.514)
    const wall = face(a, b, -q.a)
    board(
      g,
      wall,
      q.name,
      y + 2.179,
      0.02,
      5.34,
      1.227,
      q.group === 'B' ? '信息管理学院' : '政治与公共事务管理学院',
      q.group === 'B' ? blue : green
    )
    if (q.k === 2) {
      box(g.joinery, 0, y + 0.511, -14.916, 10.531, 1.012, 1.013, 0x925f40)
      box(g.trim, 0, y + 1.036, -14.929, 10.574, 0.098, 1.042, light)
      for (let i = -4; i <= 4; i++) {
        const u = i * 1.157
        box(g.panes, u, y + 1.297, -14.91, 1.119, 0.486, 0.899, 0xa6c8c6)
        box(g.fittings, u, y + 1.147, -14.893, 0.467, 0.082, 0.584, i % 2 ? 0xb15844 : green)
        box(g.fittings, u, y + 1.193, -14.893, 0.348, 0.022, 0.364, ivory)
      }
    } else {
      box(g.joinery, 0, y + 0.82, -12.663, 10.393, 0.109, 1.38, 0xbf864d)
      for (const d of sides) {
        box(g.joinery, d * 4.691, y + 0.407, -12.636, 0.169, 0.781, 1.321, walnut)
        for (let j = -5; j <= 5; j++) {
          const u = j * 0.866
          chair(g, ...pos(u, y, -12.683 + 1.039 * d), -q.a + (d > 0 ? PI : 0), 0x315c53)
        }
      }
      for (let i = -2; i <= 2; i++) {
        box(g.trim, i * 2.083, y + 1.209, -12.674, 0.054, 0.806, 0.077, metal)
        box(g.trim, i * 2.083, y + 1.593, -12.674, 0.949, 0.118, 0.254, green)
        box(g.lamps, i * 2.083, y + 1.526, -12.674, 0.913, 0.053, 0.218, 0xffda99)
      }
    }
    for (let j = 0; j < 4; j++)
      hang(
        j + (q.group === 'B' ? 0 : 4),
        ...pos((j - 1.5) * 3.496, y + 1.973, -5.291),
        2.476,
        PI - q.a,
        false
      )
  }
}
