import { face } from './pavilion.js'
import { board, openFrame } from './collegeShell.js'
import { chair, deskKit } from './conference.js'
import { southVenue as building } from './southPlan.js'
import { indoorMesh } from './indoorMesh.js'
import { southRooms } from './southRooms.js'
import { printmaker } from './exhibition.js'

const { PI, round } = Math
const { h } = building.layout
const green = 0x275a4d,
  bronze = 0xaa8248,
  teak = 0x8a5939,
  walnut = 0x663e2e,
  white = 0xf1e9d0,
  iron = 0x373d41
function meeting(g, display) {
  const { wood, lobby, trim, joinery, lamps } = g
  const y = 3 * h,
    mid = 28.751
  const f = face(-9.672, mid, PI / 2, 8.103)
  // Timber panels and writing wall. Leave both aisles and the centre
  // approach clear in front of the screen.
  for (let j = -7; j <= 7; j++)
    f.box(wood, j * 0.81, y + 2.038, 0.026, 0.787, 4.075, 0.296, j % 3 ? teak : walnut)
  f.box(trim, 0, y + 2.132, 0.21, 6.52, 3.322, 0.211, iron)
  f.box(lobby, 0, y + 2.129, 0.331, 6.348, 3.177, 0.073, white)
  f.box(joinery, 0, y + 3.269, 0.392, 6.322, 0.71, 0.117, green)
  g.tag('中 山 大 学', ...f.pos(0, y + 3.268, 0.452), 5.08, 0.617, f.dir, { color: '#ebd796' })
  g.tag('药学院　B404', ...f.pos(0, y + 1.966, 0.3696), 5.653, 1.216, f.dir, {
    color: '#225546',
    sub: 'SCHOOL OF PHARMACEUTICAL SCIENCES',
  })
  f.box(trim, 0, y + 0.766, 0.383, 6.324, 0.202, 0.087, bronze)
  f.box(wood, 0, y + 0.433, 0.26, 9.546, 0.819, 0.821, teak)
  for (const s of [-1, 1]) f.box(trim, s * 4.19, y + 3.326, 0.323, 0.619, 0.968, 0.541, iron)
  const cx = -0.562
  wood.box(cx, y + 0.876, mid, 9.163, 0.139, 2.322, teak)
  joinery.box(cx, y + 0.812, mid, 9.248, 0.073, 2.371, walnut)
  joinery.box(cx, y + 0.951, mid, 8.64, 0.038, 0.463, green)
  for (const s of [-1, 1]) {
    for (const j of [-1, 0, 1])
      wood.box(cx + 3.278 * j, y + 0.392, mid + 0.426 * s, 0.157, 0.868, 0.735, walnut)
    wood.box(cx, y + 0.443, mid + s * 0.552, 8.338, 0.654, 0.119, teak)
    for (let i = 0; i < 9; i++) {
      const x = cx + (i - 4) * 0.952
      chair(g, x, y, mid - 1.646 * s, s > 0 ? 0 : PI, 0x485451)
      deskKit(g, face(x, mid, 0, 0.94), s, 0, y + 0.946, -s * 0.832, i)
    }
    chair(g, cx - 4.943 * s, y, mid, (s * PI) / 2, 0x3c4440)
    const end = face(cx - 4.189 * s, mid, (s * PI) / 2, 0.938)
    deskKit(g, end, 1, 0, y + 0.946, 0, 1)
  }
  for (let j = 0; j < 3; j++) {
    const x = -6.172 + j * 5.913
    display(1 + j * 2, x, y + 2.093, 35.434, 3.493, PI, false)
  }
  const gate = face(9.809, 32.119, PI / 2, 3.065)
  openFrame(g, gate, 2.931, 3.132, -0.024, y)
  gate.box(wood, 0, y + 3.632, 0, 3.771, 0.961, 0.209, teak)
  board(g, gate, 'B404　会议室', y + 3.617, 0.117, 3.404, 0.821, 'MEETING ROOM', green)
  for (let i = -1; i <= 1; i++) {
    const x = cx + i * 2.992
    trim.box(x, y + 3.69, mid, 2.257, 0.219, 0.422, bronze)
    lamps.box(x, y + 3.56, mid, 2.118, 0.096, 0.338, 0xffe4b1)
    for (const s of [-1, 1]) trim.box(x + s * 0.861, y + 3.941, mid, 0.022, 0.408, 0.035, iron)
  }
}

function doors(g, f, x, y, shade) {
  const { box } = f
  box(g.wood, x, y + 1.527, 0.126, 1.888, 3.018, 0.131, shade)
  box(g.trim, x, y + 2.744, 0.197, 1.704, 0.459, 0.077, iron)
  for (const s of [-1, 1]) {
    const a = x + s * 0.434
    box(g.joinery, a, y + 1.282, 0.195, 0.821, 2.378, 0.047, green)
    box(g.trim, a, y + 1.703, 0.232, 0.593, 1.168, 0.036, bronze)
    box(g.lobby, a, y + 1.699, 0.255, 0.531, 1.087, 0.039, 0x7c9190)
    box(g.lobby, a, y + 2.74, 0.233, 0.78, 0.337, 0.03, 0x577478)
    box(g.trim, a - s * 0.323, y + 1.271, 0.277, 0.054, 0.546, 0.083, 0xc8b693)
    box(g.trim, a, y + 0.289, 0.228, 0.793, 0.272, 0.03, bronze)
  }
}
function ornament(g, display) {
  let index = 0
  return (g, f, k) => {
    const L = f.len
    if (
      (Math.abs(f.z - 72.52) < 0.01 && f.x > -43.937) ||
      (Math.abs(f.x + 26.711) < 0.005 && f.z > 77.07) ||
      (Math.abs(f.x + 55.032) < 0.005 && f.z > 77.07)
    )
      return
    if (!k && Math.abs(f.x - 27.864) < 0.002 && Math.abs(f.z - 11) < 15) return
    if (
      (f.x > 32.8 && f.z > 1.92 && f.z < 20.06) ||
      (f.x > -20.15 && f.z > 43.5 && f.z < 61.54) ||
      (f.x > 32.84 && f.z < -5.373)
    )
      return
    if (L < 4.83 || k >= 2 || (k === 0 && L < 7.495)) return
    const y = k * h
    const n = round(L / 4.721)
    for (let j = 0; j < n; j++) {
      const x = ((j - (n - 1) * 0.5) * L) / n
      const i = index++
      if (i % 3 !== 1) {
        doors(g, f, x, y, i % 2 ? teak : walnut)
        if (L / n > 3.982) {
          f.box(g.trim, x + 1.257, y + 1.627, 0.138, 0.44, 0.497, 0.078, bronze)
          f.box(g.joinery, x + 1.257, y + 1.629, 0.177, 0.374, 0.433, 0.03, green)
          g.tag(k + 1 + 'F', ...f.pos(x + 1.257, y + 1.629, 0.1939), 0.308, 0.313, f.dir, {
            color: '#eedfbe',
          })
        }
      } else {
        f.box(g.trim, x, y + 2.168, 0.12, 2.537, 1.74, 0.111, bronze)
        const [a, b, c] = f.pos(x, y + 2.174, 0.182)
        display(i % 8, a, b, c, 2.063, f.dir, false)
        f.box(g.trim, x, y + 3.187, 0.124, 2.148, 0.109, 0.186, iron)
        f.box(g.lamps, x, y + 3.131, 0.157, 2.063, 0.043, 0.109, 0xffe4a8)
      }
    }
  }
}
function lobby(g) {
  for (const [i, { x, z, a }] of building.layout.wings.entries()) {
    const front = face(x, z, -a, 10)
    const [u, , v] = front.pos(-6.596, 0, -7.102)
    const f = face(u, v, front.dir + PI / 2, 6.145)
    for (let j = -9; j <= 9; j++) {
      f.box(g.wood, j * 0.285, 2.063, 0.091, 0.26, 3.887, 0.157, j % 2 ? teak : walnut)
    }
    f.box(g.trim, 0, 2.161, 0.177, 4.558, 1.807, 0.113, bronze)
    board(
      g,
      f,
      '筱园四号　' + ['A', 'B', 'C'][i] + ' 座',
      2.161,
      0.235,
      4.419,
      1.716,
      'SUN YAT-SEN UNIVERSITY',
      green
    )
    for (const s of [-1, 1]) f.box(g.lamps, 2.434 * s, 2.232, 0.188, 0.073, 2.987, 0.119, 0xffe3a3)
    const [r, , t] = front.pos(6.66, 0, -7.103)
    const back = face(r, t, front.dir - PI / 2, 6.145)
    doors(g, back, -0.443, 0, teak)
    back.box(g.trim, 1.437, 1.74, 0.106, 1.193, 1.762, 0.197, 0x495251)
    back.box(g.lobby, 1.437, 1.742, 0.221, 1.112, 1.681, 0.036, 0xdfded3)
    for (let line = 0; line < 5; line++) {
      back.box(g.fittings, 1.172, 1.111 + 0.234 * line, 0.243, 0.318, 0.102, 0.036, 0xb0a78a)
      back.box(g.fittings, 1.694, 1.111 + 0.234 * line, 0.247, 0.473, 0.05, 0.024, green)
    }
    board(g, back, '楼层索引', 2.798, 0.116, 2.247, 0.446, 'DIRECTORY', green)
  }
  for (const { x, z, a, width } of building.gates) {
    const f = face(x, z, PI - a, width)
    f.box(g.trim, 0, 3.433, 0.243, 1.553, 0.459, 0.389, iron)
    f.box(g.lamps, 0, 3.418, 0.441, 1.462, 0.38, 0.044, 0x25603b)
    g.tag('安全出口', ...f.pos(0, 3.416, 0.466), 1.357, 0.355, f.dir)
  }
  for (const [i, s] of building.stairs.entries()) {
    const f = face(s.x - building.layout.x, s.z - building.layout.z, Math.atan2(s.sn, s.cs), s.w)
    const u = i === 3 ? '三楼　／　B404 ↑' : i === 4 ? '四楼　／　B404 ↑' : s.level + 2 + ' 楼　／　观景廊 ↑'
    f.box(g.trim, 0, s.base + 3.552, 0.347, 2.761, 0.676, 0.132, bronze)
    board(g, f, u, s.base + 3.552, 0.426, 2.704, 0.629, 'STAIR', green)
    for (const side of [-1, 1]) f.box(g.trim, side * 0.947, s.base + 3.927, 0.343, 0.049, 0.432, 0.054, iron)
  }
}
export function southernHalls(g) {
  const display = printmaker(g)
  indoorMesh(g, building, {
    tone: 0xe6dbbd,
    wall: 0xece7d6,
    base: 0x675f51,
    rail: bronze,
    wallDetail: ornament(g, display),
  })
  lobby(g)
  meeting(g, display)
  southRooms(g, display)
  landings(g, display)
}

// Deep returned sills follow the measured offset to the brick skin.
function landings(g, hang) {
  const { trim, lobby, lamps, wood } = g
  for (let k = 0; k < 5; k++) {
    const y = k * h
    for (const east of [true, false]) {
      if (!k && !east) continue
      const f = east ? face(67.943, -11.147, -PI / 2, 9.664) : face(-40.864, 82.887, PI, 26.728)
      const { box, len } = f
      const d = east ? 0.966 : 0.648,
        t = -d * 0.5 + 0.12
      box(lobby, 0, y + 0.401, t, len + 0.128, 0.852, d, white)
      box(trim, 0, y + 0.848, t, len + 0.182, 0.159, d + 0.131, bronze)
      box(lobby, 0, y + 3.956, t, len + 0.077, 0.593, d + 0.012, white)
      for (const s of [-1, 1]) box(lobby, s * len * 0.5, y + 1.988, t, 0.211, 3.991, d + 0.066, white)
      box(trim, 0, y + 1.272, 0.064, len + 0.148, 0.069, 0.088, iron)
      const n = east ? 5 : 11
      for (let j = 0; j < n; j++) {
        box(trim, ((j + 0.5) / n - 0.5) * len, y + 1.081, 0.056, 0.067, 0.432, 0.074, bronze)
      }
    }
    for (let x = 37.119; x < 55; x += 5.297) {
      const f = face(x, -6.206, PI)
      if (!k && x > 52) continue
      doors(g, f, 0, y, teak)
      f.box(trim, -1.338, y + 1.991, 0.135, 0.542, 0.327, 0.11, bronze)
      g.tag('A　' + (k + 1) + 'F', ...f.pos(-1.338, y + 1.991, 0.194), 0.473, 0.248, PI)
    }
    if (!k) {
      const f = face(52.447, -6.206, PI)
      doors(g, f, 0, 0, walnut)
      board(g, f, 'D102', 3.373, 0.131, 2.049, 0.497, 'D102B', green)
    }
    for (let j = 0; j < 3; j++) {
      const x = 58.523 + j * 3.551
      hang((k + j) % 8, x, y + 2.013, -16.867, 2.726, 0, false)
    }
    if (k === 4)
      for (const [x, name] of [
        [-3.529, 'B501'],
        [3.034, 'B502'],
      ]) {
        const f = face(x, 31.206, 0)
        doors(g, f, 0, y, walnut)
        board(g, f, '药学院　' + name, y + 3.356, 0.111, 2.374, 0.476, 'PHARMACEUTICAL SCIENCES', green)
      }
    walkwayLabels(g, k, hang)
    if (k < 2) continue
    for (const [j, [x, z]] of [
      [19.3453, -8.0324],
      [-33.5024, 33.5614],
      [-86.6692, 75.1562],
    ].entries()) {
      const f = face(x - 5.379, z, PI / 2),
        { box } = f
      for (let l = -6; l <= 6; l++)
        box(wood, l * 0.424, y + 2.01, 0.104, 0.407, 4.009, 0.152, l % 2 ? teak : walnut)
      hang((k * 3 + j) % 8, ...f.pos(0, y + 2.151, 0.221), 3.248, PI / 2, false)
      board(
        g,
        f,
        '南实验楼　' + 'ABC'[j] + ' 座　' + (k + 1) + 'F',
        y + 0.732,
        0.208,
        3.341,
        0.538,
        'XIAOYUAN 4',
        green
      )
      for (const s of [-1, 1]) box(lamps, s * 2.261, y + 2.102, 0.193, 0.084, 3.187, 0.122, 0xffe2b0)
    }
  }
}

function walkwayLabels(g, k, hang) {
  const y = k * h
  function framed(x, z, a, i, w = 2.287) {
    const f = face(x, z, a)
    hang(i, ...f.pos(0, y + 2.14, 0.119), w, a, false)
    f.box(g.trim, 0, y + 3.238, 0.127, w * 0.696, 0.133, 0.243, iron)
    f.box(g.lamps, 0, y + 3.171, 0.178, w * 0.626, 0.045, 0.097, 0xffebba)
  }
  function band(f, words, sub, n) {
    const { box } = f
    for (let j = -5; j <= 5; j++)
      box(g.wood, j * 0.396, y + 2.032, 0.103, 0.379, 4.074, 0.106, j % 3 ? teak : walnut)
    box(g.trim, 0, y + 2.236, 0.16, 3.692, 1.191, 0.119, bronze)
    board(g, f, words, y + 2.233, 0.234, 3.618, 1.113, sub, green)
    board(g, f, n + 'F', y + 1.247, 0.164, 1.203, 0.447, null, walnut)
  }
  if (k > 0) {
    band(face(-26.711, 79.939, -PI * 0.5), '南实验楼　C 座', 'XIAOYUAN 4　／　C', k + 1)
    framed(-55.032, 79.855, PI * 0.5, 4 + (k % 4), 2.995)
    for (let j = 0; j < 4; j++) framed(-41.477 + 4.317 * j, 72.52, 0, (j + k) % 8)
  }
  if (k < 2) return
  band(face(62.661, -5.341, PI), '南实验楼　A 座', 'XIAOYUAN 4　／　A', k + 1)
  const z = k === 3 ? 38.885 : 35.168
  for (let j = 0; j < 6; j++) framed(-9.55 + j * 4.163, z, PI, (j + k) % 8, 2.461)
  if (k === 3) {
    band(face(17.568, 36.662, -PI / 2), 'B404　会议室', '药学院　／　PHARMACY', 4)
    band(face(1.297, 36.023, 0), 'BC　观景廊', '南实验楼　／　向左', 4)
    for (const x of [-9.228, 10.127]) {
      board(
        g,
        face(x, 36.023, 0),
        '←　BC　　药学院　　AB　→',
        y + 2.329,
        0.106,
        3.048,
        0.448,
        'B404　→',
        green
      )
    }
  } else {
    for (const x of [-8.185, 7.503]) framed(x, 31.206, 0, x > 0 ? 3 : 5)
    if (k === 2) band(face(0.414, 31.206, 0), '南实验楼　B 座', 'XIAOYUAN 4　／　B', 3)
  }
}
