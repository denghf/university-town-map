import { chair, deskKit } from './conference.js'
import { face } from './pavilion.js'
import { upper as h } from './gpSite.js'
import { meeting as m } from './gpPlan.js'
import { board, openFrame } from './collegeShell.js'
import { printmaker } from './exhibition.js'
const { PI } = Math
const dark = 0x313135,
  oak = 0x8a4b2d,
  lacquer = 0x955737,
  cream = 0xede6d7,
  light = 0xf4e3b8
const top = h + 4.163
function room(g, l, r, w, z = 0, level = h) {
  const { tile, lobby, trim } = g,
    x = -(l + r) / 2
  tile.box(x, level - 0.112, z, r - l, 0.225, w, 0xe3d8bf)
  lobby.box(x, top + 0.086, z, r - l - 0.02, 0.182, w + 0.026, 0xe9e4d7)
  for (const s of [-1, 1]) {
    lobby.box(x, h + 2.075, z + s * w * 0.5, r - l + 0.04, 4.218, 0.207, cream)
    trim.box(x, h + 0.108, z + s * (w * 0.5 - 0.069), r - l - 0.027, 0.223, 0.142, 0x967d65)
  }
}
function entrance(g) {
  const { lobby, joinery, trim, lamps, fittings } = g
  room(g, 56.26, 58.89, 4.433)
  room(g, 58.86, m.front + 0.015, 9.56, 0, h + 0.005)
  for (const s of [-1, 1]) {
    lobby.box(-58.86, h + 2.083, s * 3.479, 0.231, 4.222, 2.689, cream)
    const f = face(-m.front, 0, (s * PI) / 2, 11.696)
    if (s < 0) continue
    board(g, f, 'B210  会议室', h + 2.881, 0.157, 3.827, 0.708, 'CONFERENCE ROOM', 0x314743)
  }
  for (const z of [-2.117, 0, 2.117]) lamps.box(-62.248, h + 4.117, z, 4.802, 0.096, 0.174, light)
  lobby.box(-m.front, h + 2.082, 0, 0.243, 4.242, 5.268, cream)
  for (const s of [-1, 1]) {
    const z = m.door * s
    lobby.box(-m.front, h + 2.089, s * 5.259, 0.262, 4.211, 1.187, cream)
    joinery.box(-m.front, h + 3.622, z, 0.281, 1.121, 2.182, oak)
    for (const dir of [-1, 1]) {
      joinery.box(-m.front, h + 1.547, z + dir * 1.029, 0.338, 3.18, 0.134, oak)
      trim.box(-m.front, h + 1.511, z + dir * 1.034, 0.392, 3.13, 0.061, 0xd4ac72)
    }
    g.panes.box(-m.front - 0.14, h + 3.634, z, 0.014, 0.972, 1.889, 0x88bbb6)
    trim.box(-m.front, h + 3.076, z, 0.357, 0.167, 2.187, 0x544433)
    lamps.box(-m.front - 0.194, h + 3.143, z, 0.093, 0.222, 0.576, 0x35bd77)
    g.tag('安全出口', -m.front - 0.242, h + 3.143, z, 0.574, 0.223, -PI / 2, { color: '#ffffed' })
    fittings.box(-m.front + 0.19, h + 1.542, z - 0.904 * s, 0.049, 0.12, 0.244, dark)
    fittings.box(-m.front + 0.196, h + 1.542, z - 0.883 * s, 0.051, 0.349, 0.067, dark)
  }
  // One screen between the two tall glazed entry doors.
  const front = face(-m.front - 0.292, 0, -PI / 2, 5.24)
  for (const s of [-1, 1]) {
    front.box(trim, s * 1.659, h + 0.676, 0, 0.077, 1.325, 0.244, dark)
    front.box(trim, s * 1.659, h + 0.176, 0, 0.263, 0.102, 0.547, dark)
    for (const t of [-1, 1])
      front.box(fittings, s * 1.659, h + 0.085, t * 0.197, 0.089, 0.139, 0.076, 0x202227)
  }
  front.box(trim, 0, h + 1.939, 0, 4.36, 2.463, 0.278, dark)
  front.box(lamps, 0, h + 1.937, 0.144, 4.214, 2.332, 0.062, 0xdba877)
  front.box(joinery, 0, h + 1.937, 0.185, 4.117, 2.284, 0.047, 0x96322d)
  g.tag('地理科学与规划学院', ...front.pos(0, h + 1.997, 0.211), 3.612, 0.589, -PI / 2, {
    color: '#fff5ce',
    sub: 'SCHOOL OF GEOGRAPHY AND PLANNING',
  })
  for (const y of [0.969, 2.916]) front.box(trim, 0, h + y, 0.216, 3.852, 0.017, 0.023, 0xd8a257)
  front.box(fittings, 0, h + 3.301, 0.114, 0.296, 0.371, 0.173, 0x24262d)
  front.box(fittings, 0, h + 3.298, 0.247, 0.127, 0.119, 0.158, 0x567a84)
}
function table(g) {
  const { wood, joinery, trim, lamps, fittings } = g
  const w = m.right - m.left,
    x = -(m.left + m.right) / 2
  const f = face(0, 0, 0, w)
  wood.box(x, h + 0.813, 0, w, 0.102, 3.47, lacquer)
  joinery.box(x, h + 0.771, 0, w - 0.072, 0.156, 3.427, oak)
  trim.box(x, h + 0.868, 0, w - 0.781, 0.027, 0.883, 0x532d27)
  for (const s of [-1, 1]) {
    joinery.box(x, h + 0.412, s * 1.164, w - 0.213, 0.742, 0.194, oak)
    trim.box(x, h + 0.129, s * 1.164, w - 0.116, 0.168, 0.28, 0x4e3229)
    trim.box(x, h + 0.872, s * 0.498, w - 0.353, 0.021, 0.027, 0xc39458)
    for (let j = 0; j < 14; j++) {
      const a = x + (j - 6.5) * 0.866
      chair(g, a, h, s * 2.181, s < 0 ? 0 : PI, 0x353033)
      deskKit(g, f, s, a, h + 0.864, s * 1.302, j)
      if (j === 0 || j === 13) continue
      chair(g, a, h, s * 5.199, s < 0 ? 0 : PI, 0x464341)
    }
    for (let k = -2; k < 3; k++) {
      const t = x + k * 3.407
      trim.box(t, h + 4.073, s * 3.221, 0.924, 0.171, 0.959, 0xa19988)
      lamps.box(t, h + 3.979, s * 3.221, 0.847, 0.046, 0.866, light)
      lamps.box(t, h + 4.081, s * 1.438, 0.762, 0.153, 0.766, light)
    }
    for (const d of [68.97, 81.924]) {
      const z = s * 4.129
      trim.box(-d, h + 4.12, z, 1.434, 0.127, 1.308, 0x524d45)
      for (let j = 0; j < 8; j++) {
        fittings.box(-d, h + 4.032, z + (j - 3.5) * 0.143, 1.373, 0.064, 0.093, 0xcdcab9)
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = -68.554 - i * 7.383
      joinery.box(x, h + 2.881, s * 5.561, 0.367, 0.827, 0.381, dark)
      fittings.box(x, h + 2.78, s * 5.363, 0.263, 0.261, 0.082, 0x46474d)
      fittings.box(x, h + 3.074, s * 5.373, 0.179, 0.134, 0.074, 0x555864)
    }
  }
  for (let i = 1; i < 6; i++) trim.box(x - w / 2 + (i * w) / 6, h + 0.866, 0, 0.011, 0.013, 3.463, 0x654433)
}
export function b210(g) {
  room(g, m.front, m.back, 2 * m.half)
  const f = face(-m.back, 0, PI * 0.5, 3.256)
  for (const s of [-1, 1]) f.box(g.lobby, s * 3.697, h + 2.073, 0, 4.287, 4.211, 0.197, 0xece4d6)
  f.box(g.lobby, 0, h + 3.789, 0, 3.331, 0.905, 0.246, 0xece4d6)
  openFrame(g, f, 3.078, 3.389, 0, h)
  board(g, f, 'B座西廊  ↑', h + 3.581, 0.158, 3.188, 0.511, '二楼', 0x235856)
  table(g)
  entrance(g)
  const print = printmaker(g)
  for (const j of [0, 2]) print(4 + ((2 * j) % 8), -m.back + 0.119, h + 2.076, (j - 1) * 3.418, 2.542, PI / 2)
}
