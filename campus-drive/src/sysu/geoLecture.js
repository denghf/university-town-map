// A104: warm wood seat shells, two side aisles and a three-section screen.
// The fit inside A, number of seats and the lobby exhibit are illustrative.
import { geoA, A104, geoStage as stage, modelTable } from './geoLecturePlan.js'
import { architect, openFrame, board, redBrick } from './collegeShell.js'
import { lectureSeats } from './lectureSeating.js'
import { lectern } from './auditorium.js'
import { miniature } from './modelTable.js'
import { face } from './pavilion.js'
import { printmaker } from './exhibition.js'
const { PI } = Math
const mid = A104.mid
const oak = 0xae794d,
  iron = 0x464136,
  dark = 0x292830,
  aluminium = 0x9f9b91
const cream = 0xf1e9da,
  glass = 0x77a7a4,
  warm = 0xffe5a6
function street(g) {
  const { glass: outside, plaster, brick, lamps, steel, panes } = g
  const ext = geoA.building.entry.t - geoA.building.entry.w * 0.5
  for (const s of [-1, 1]) {
    // Ground entry cut into the north elevation of A. Acoustic louvres
    // outside the auditorium, full glazing at the exhibition end.
    const w = ext - 2.689,
      x = s * (2.689 + 0.5 * w)
    brick.box(s * (ext + 0.31), 4.672, 0, 6.927, 9.438, 0.328, redBrick)
    if (s === 1) {
      brick.box(x, 4.639, -0.014, w - 0.031, 9.342, 0.283, redBrick)
      const f = face(x, 0.138, 0, w)
      f.pane(outside, -w / 2, w / 2, 5.047, 8.873, 0.031, 0xe3e8d5, 1.413, 0.216)
      f.pane(outside, -w / 2, w / 2, 1.27, 3.89, 0.089, 0xebedef, 1.017, 0.168)
      for (let j = 0; j < 61; j++) f.box(steel, (j - 30) * 0.433, 2.537, 0.143, 0.14, 2.857, 0.161, aluminium)
    } else {
      const f = face(x, 0, 0, w)
      f.pane(panes, -w / 2, w / 2, 0.078, 8.997, 0.013, glass)
      f.pane(panes, w / 2, -w / 2, 0.078, 8.999, -0.013, glass)
      for (let j = -10; j <= 10; j++) f.box(steel, j * 1.317, 4.418, 0, 0.087, 9.12, 0.254, aluminium)
      for (const y of [1.067, 3.77, 5.171, 7.62]) f.box(steel, 0, y, 0.019, w - 0.039, 0.128, 0.298, iron)
    }
    for (let j = 0; j <= 6; j++) {
      const u = s * (2.922 + (j * (w - 0.427)) / 6)
      brick.box(u, 4.674, 0.104, 0.538, 9.461, 0.756, redBrick)
      plaster.box(u, 0.296, 0.124, 0.597, 0.571, 0.78, aluminium)
    }
    plaster.box(x, 9.024, 0.142, w - 0.201, 0.359, 0.91, cream)
    plaster.box(x, 4.46, 0.098, w - 0.027, 0.381, 0.78, cream)
    brick.box(s * 2.481, 4.623, 0, 0.686, 9.309, 0.659, redBrick)
  }
  const f = g.wall(6)
  f.box(brick, 0, 6.297, 0, 4.413, 5.979, 0.421, redBrick)
  openFrame(g, f, 4.391, 3.417, 0.236)
  f.box(plaster, 0, 3.862, 1.281, 8.827, 0.304, 3.785, cream)
  f.box(steel, 0, 3.962, 3.107, 8.897, 0.247, 0.271, bronze)
  board(g, f, '樱园4号　A 座', 4.703, 0.374, 4.297, 0.981, 'SCHOOL OF GEOGRAPHY')
  f.box(lamps, 0, 3.701, 2.277, 5.36, 0.082, 0.168, warm)
  for (const s of [-1, 1])
    steel.beam(f.pos(s * 3.673, 3.97, 2.874), f.pos(s * 3.673, 6.113, 0.137), 0.054, bronze)
}
const bronze = 0x6c563e
function foyer(g) {
  const { tile, wood, lobby, trim, lamps, joinery } = g
  tile.box(-5.178, -0.067, -8.513, 19.729, 0.221, 18.267, 0xf4efe4)
  lobby.box(-5.134, 8.468, -8.762, 19.589, 0.226, 17.624, 0xfff1d7)
  lobby.box(-14.687, 4.113, -3.446, 0.348, 8.617, 7.178, 0xd8ccb9)
  lobby.box(-14.687, 4.118, -13.964, 0.352, 8.593, 7.467, 0xd8ccb9)
  lobby.box(-14.687, 5.881, -8.674, 0.351, 5.166, 3.341, 0xd8ccb9)
  const door = face(-14.661, -8.672, PI / 2, 3.283)
  openFrame(g, door, 3.052, 3.436, 0)
  board(g, door, 'A座东厅  ↑', 3.744, 0.163, 3.742, 0.673, '东侧楼梯', 0x235856)
  lobby.box(-5.016, 4.175, -17.651, 19.808, 8.513, 0.369, cream)
  wood.box(-5.268, 2.842, -17.438, 18.85, 5.737, 0.281, 0x8d5835)
  board(
    g,
    face(-5.119, -17.184, 0, 13),
    '地理科学与规划学院',
    3.218,
    0.014,
    9.18,
    1.386,
    'SCHOOL OF GEOGRAPHY AND PLANNING',
    0x2f4c43
  )
  const print = printmaker(g)
  for (const j of [0, 2]) print([6, 5, 1][j], -14.461, 2.153, -4.218 - j * 4.452, 3.648, PI / 2)
  for (const s of [-1, 1]) {
    const x = -7.384 + s * 4.801
    trim.box(x, 8.194, -8.858, 0.241, 0.389, 17.141, iron)
    for (let j = 0; j < 6; j++) {
      const z = -2.419 - 2.629 * j
      joinery.cyl(x, 7.766, z, 0.148, 0.223, 0.429, iron)
      lamps.cyl(x, 7.741, z, 0.199, 0.192, 0.052, warm)
    }
  }
  for (let j = 0; j < 4; j++) {
    const x = -10.215 + j * 1.87
    trim.box(x, 6.935, -9.871, 0.031, 2.979, 0.031, bronze)
    lamps.cyl(x, 5.377, -9.871, 0.529, 0.528, 0.241, warm)
  }
  miniature(g, modelTable)
}
function envelope(g) {
  const { lobby, trim, wood, lamps, plaster } = g
  wood.box(16.398, -0.069, -mid, 24.227, 0.238, 17.173, 0xbba482)
  lobby.box(28.714, 4.108, -mid, 0.311, 8.718, 17.322, cream)
  // Rear acoustic panels and the glazing into a small control booth.
  const rear = face(28.522, -mid, -PI * 0.5, 16.8)
  for (const side of [-1, 1]) {
    for (const dx of [3.77, 5.56, 7.347]) rear.box(wood, side * dx, 4.007, 0.032, 1.738, 7.966, 0.136, oak)
    for (const end of [-1, 1]) {
      rear.box(trim, side * 6.962 + end * 0.798, 3.219, 0.119, 0.129, 3.811, 0.21, bronze)
      rear.box(wood, side * 6.962 + end * 0.399, 3.127, 0.143, 0.776, 3.359, 0.184, 0x634937)
      rear.box(trim, side * 6.962 + end * 0.193, 2.671, 0.246, 0.043, 0.61, 0.089, aluminium)
    }
    rear.box(lamps, side * 6.962, 5.133, 0.108, 0.744, 0.183, 0.164, 0x8cb379)
  }
  rear.box(trim, 0, 4.19, 0.055, 5.581, 1.986, 0.274, iron)
  rear.box(g.glass, 0, 4.19, 0.186, 5.399, 1.822, 0.071, 0x4d6562)
  for (let j = -1; j <= 1; j++) rear.box(trim, j * 1.358, 4.19, 0.214, 0.073, 1.891, 0.097, aluminium)
  rear.box(trim, 0, 3.264, 0.223, 5.812, 0.109, 0.468, bronze)
  lobby.box(16.407, 8.524, -mid, 24.326, 0.21, 17.214, cream)
  lobby.box(4.503, 4.219, -0.72, 0.293, 8.654, 1.563, cream)
  lobby.box(4.483, 4.201, -10.977, 0.349, 8.553, 14.041, cream)
  lobby.box(4.481, 5.913, -2.742, 0.261, 5.146, 2.712, cream)
  for (const d of [1.539, 3.957]) wood.box(4.472, 1.67, -d, 0.422, 3.464, 0.178, oak)
  wood.box(4.473, 3.349, -2.743, 0.461, 0.218, 2.624, oak)
  board(g, face(4.373, -2.736, -PI / 2, 2.897), 'A104　讲学厅', 3.942, 0.057, 2.839, 0.719, 'LECTURE HALL')
  for (const s of [-1, 1]) {
    const z = -mid + s * 8.438
    lobby.box(16.427, 4.152, z, 24.182, 8.591, 0.212, cream)
    for (let j = 0; j < 16; j++) {
      const u = 5.268 + 1.497 * j
      const rib = j % 5 === 1
      const b = rib ? wood : plaster
      b.box(u, 3.564, z - s * 0.116, 1.474, 7.122, 0.089, rib ? oak : j % 2 ? 0xd3d5cb : 0xcfcac0)
      trim.box(u, 4.21, z - s * 0.159, 1.451, 0.047, 0.04, aluminium)
    }
    for (let i = 0; i < 3; i++) {
      const u = 7.039 + i * 7.524
      trim.box(u, 5.311, z - s * 0.338, 0.477, 1.423, 0.48, dark)
      trim.box(u, 5.222, z - s * 0.574, 0.374, 1.159, 0.034, 0x222224)
    }
  }
  for (let j = 0; j < 6; j++) {
    const x = 6.538 + j * 3.931
    const y = 6.394 + 0.242 * j
    wood.box(x, y, -mid, 3.821, 0.244, 16.81, j % 2 ? 0x533731 : 0x4f3b38)
    lobby.box(x, y + 0.493, -mid, 0.416, 0.926, 16.814, cream)
    lamps.box(x + 1.915, y + 0.137, -mid, 0.186, 0.296, 16.722, warm)
    for (let k = -3; k <= 3; k++) lamps.cyl(x, y - 0.187, -mid + k * 2.179, 0.14, 0.12, 0.074, 0xfff2df, 12)
  }
}
function podium(g) {
  const { wood, lobby, joinery, trim, lamps, steel, tag } = g
  const { edge, back, half, h, n, dd } = stage
  const span = 2 * half
  wood.box((edge + back) / 2, h / 2 + 0.031, -mid, edge - back, h + 0.054, span, 0xba8651)
  for (const s of [-1, 1]) {
    const z = -mid + s * stage.stair
    for (let j = 0; j < n; j++) {
      const u = edge + dd * (n - j - 0.5),
        y = (h * (j + 1)) / n
      wood.box(u, y * 0.5 + 0.019, z, dd + 0.001, y + 0.063, 1.828, oak)
      trim.box(u + 0.167, y + 0.042, z, 0.039, 0.048, 1.836, 0xcf9f5c)
    }
  }
  lectern(g, 6.649, h, -mid + 2.37, 0x904722)
  const f = face(4.908, -mid, PI * 0.5, 11)
  f.box(lobby, 0, 3.274, -0.09, span + 0.192, 5.64, 0.336, 0xe3e0d6)
  f.box(trim, 0, 3.103, 0.143, 9.748, 3.592, 0.234, 0x221e24)
  for (const i of [-1, 0, 1]) {
    const u = i * 3.526
    const w = i ? 2.576 : 4.459
    f.box(joinery, u, 3.112, 0.279, w, 3.419, 0.068, i ? 0x903224 : 0xe7ebde)
    if (i) {
      tag('中山大学', ...f.pos(u, 3.268, 0.316), 2.439, 0.648, f.dir, {
        color: '#f3dcac',
        sub: 'SUN YAT-SEN UNIVERSITY',
      })
      f.box(trim, u, 2.514, 0.31, 1.971, 0.022, 0.026, 0xbe9758)
    } else {
      f.box(joinery, 0, 4.412, 0.311, 4.402, 0.536, 0.021, 0x235449)
      tag('地理科学与规划学院', ...f.pos(0, 4.427, 0.324), 3.784, 0.394, f.dir)
      tag('学术报告', ...f.pos(0, 3.135, 0.316), 3.629, 0.739, f.dir, {
        color: '#275545',
        sub: 'ACADEMIC SEMINAR',
      })
      f.box(trim, 0, 2.137, 0.314, 2.854, 0.023, 0.018, 0xad8745)
    }
  }
  const rig = face(6.292, -mid, PI / 2, 11)
  for (const z of [-0.194, 0.194]) {
    rig.box(steel, 0, 5.621, z, 10.212, 0.076, 0.082, iron)
    for (const x of [-3.979, 0, 3.979]) rig.box(steel, x, 5.954, z, 0.072, 0.706, 0.071, iron)
  }
  for (let j = -6; j <= 6; j++) {
    const x = 0.764 * j
    rig.box(trim, x, 5.546, 0, 0.055, 0.198, 0.468, dark)
    rig.box(trim, x, 5.336, 0.019, 0.327, 0.362, 0.522, iron)
    rig.box(lamps, x, 5.137, -0.183, 0.218, 0.067, 0.123, 0xffecd8)
  }
}
export function buildLectures(kit, q) {
  const g = architect(kit, q, geoA)
  street(g)
  foyer(g)
  envelope(g)
  podium(g)
  lectureSeats(g, A104, { frame: 0x797772, fabric: 0x928e83, tread: 0xa38b6e, woodback: 0xbd935d })
  g.commit()
}
