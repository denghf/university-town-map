import { riverHall, riverVenue as venue } from './riverPlan.js'
import { face } from './pavilion.js'
import { board } from './collegeShell.js'
const { PI } = Math
const { h } = venue.layout
const sides = [-1, 1]
const white = 0xf4efdf,
  wood = 0x87422c,
  blue = 0x344c83,
  iron = 0x4c5257,
  bronze = 0x8b7462,
  dark = 0x2b2b30
function seats(g, t) {
  const y = t.i * h
  const { trim, joinery, fittings } = g
  const psy = t.i === 2
  for (let j = 0; j < t.rows; j++) {
    const x = t.x + t.first + t.run * j
    const w = t.spacing * t.each
    for (const s of sides) {
      const z = t.z + 12.18 + s * (1.09 + w * 0.5)
      const f = face(x, z, PI * 0.5)
      f.box(joinery, 0, y + 0.795, 0.357, w - 0.012, 0.072, psy ? 0.463 : 0.57, psy ? 0xe4e6dc : 0xac8867)
      f.box(trim, 0, y + 0.731, 0.482, w - 0.078, 0.066, 0.289, psy ? 0xbdc4c8 : iron)
      for (const e of sides) {
        f.box(trim, e * (w * 0.5 - 0.166), y + 0.415, 0.461, 0.077, 0.723, 0.112, 0x939ca2)
        f.box(trim, e * (w * 0.5 - 0.166), y + 0.104, 0.356, 0.112, 0.085, 0.518, iron)
      }
      for (let i = 0; i < t.each; i++) {
        const a = (i - (t.each - 1) * 0.5) * t.spacing
        const shade = psy ? blue : 0x315e63
        f.box(joinery, a, y + 0.497, -0.159, 0.47, 0.109, 0.426, shade)
        f.box(joinery, a, y + 0.78, -0.372, 0.463, 0.574, 0.092, shade)
        for (const e of sides) {
          f.box(trim, a + e * 0.183, y + 0.273, -0.145, 0.033, 0.452, 0.391, 0x767f86)
          f.box(trim, a + e * 0.197, y + 0.649, -0.406, 0.046, 0.384, 0.042, iron)
        }
        if (psy) {
          for (const u of [-1, 0, 1])
            f.box(fittings, a + 0.088 * u, y + 0.972, -0.414, 0.037, 0.042, 0.027, 0x1b2b53)
        } else {
          f.box(trim, a, y + 0.844, 0.359, 0.531, 0.036, 0.361, 0x303d43)
          f.box(fittings, a, y + 1.009, 0.525, 0.503, 0.353, 0.047, 0x363c46)
          f.box(fittings, a, y + 1.012, 0.495, 0.459, 0.296, 0.017, (i + j) % 2 ? 0x629799 : 0x436476)
          f.box(fittings, a, y + 0.872, 0.368, 0.412, 0.017, 0.178, 0x252a2e)
        }
        if (psy && ((j * 7 + i * 3 + s) % 9 === 1 || !j)) {
          f.box(fittings, a, y + 0.841, 0.359, 0.333, 0.027, 0.242, white)
          f.box(trim, a + 0.087, y + 0.856, 0.369, 0.013, 0.018, 0.178, 0x58607d)
        }
      }
    }
  }
}
function presentation(g, t) {
  const { trim, joinery, lobby, lamps } = g
  const y = t.i * h
  const f = face(t.x + 70.263, t.z + 12.18, -PI * 0.5)
  const psy = t.i === 2
  f.box(lobby, 0, y + 1.45, -0.934, 8.481, 2.898, 2.264, psy ? 0x413b40 : 0xb47e56)
  for (let j = -7; j <= 7; j++)
    f.box(trim, j * 0.546, y + 1.415, 0.209, 0.014, 2.774, 0.062, psy ? dark : wood)
  f.box(trim, 0, y + 1.669, 0.24, 3.893, 2.204, 0.078, iron)
  f.box(lamps, 0, y + 1.662, 0.28, 3.798, 2.087, 0.044, 0xe6f0e8)
  g.tag(psy ? '心理学系每周论坛' : '人工智能实践', ...f.pos(0, y + 1.819, 0.304), 3.41, 0.742, f.dir, {
    color: psy ? '#384438' : '#244558',
    sub: psy ? 'DEPARTMENT OF PSYCHOLOGY' : 'SCHOOL OF COMPUTER SCIENCE',
  })
  f.box(trim, 0, y + 2.809, 0.304, 4.165, 0.138, 0.178, 0x9d9078)
  for (const s of sides) {
    f.box(trim, s * 3.131, y + 2.369, 0.401, 0.354, 0.614, 0.416, dark)
    f.box(trim, s * 3.131, y + 2.378, 0.622, 0.314, 0.565, 0.051, 0x191918)
    for (let i = 0; i < 6; i++) f.box(trim, s * 3.131, y + 2.166 + i * 0.082, 0.647, 0.28, 0.017, 0.016, iron)
  }
  const p = face(t.x + 67.346, t.z + 10.516, -PI * 0.5)
  p.box(joinery, 0, y + 0.595, 0, 1.058, 1.071, 0.73, wood)
  p.box(trim, 0, y + 0.123, 0, 1.131, 0.14, 0.811, bronze)
  p.box(joinery, 0, y + 1.151, 0, 1.189, 0.166, 0.961, 0x632f24)
  p.box(trim, 0, y + 0.827, 0.374, 0.947, 0.362, 0.057, 0x62332a)
  g.tag('中山大学', ...p.pos(0, y + 0.841, 0.405), 0.896, 0.291, p.dir, { color: '#f5e9ce' })
  for (const s of sides)
    trim.beam(p.pos(s * 0.386, y + 1.202, 0.193), p.pos(s * 0.267, y + 1.514, 0.064), 0.014, iron)
  const projector = face(t.x + 62.116, t.z + 12.029, PI * 0.5)
  projector.box(trim, 0, y + 2.792, 0, 0.095, 0.313, 0.091, iron)
  projector.box(trim, 0, y + 2.579, 0, 0.563, 0.179, 0.491, white)
  projector.box(lamps, 0.144, y + 2.58, 0.251, 0.123, 0.094, 0.032, 0xc3e6e9)
}
function room(g, t) {
  const y = t.i * h
  const { lobby, lamps, trim } = g
  const f = face(t.x + 42.239, t.z + 12.181, -PI / 2)
  for (const s of sides) {
    f.box(lobby, s * 2.846, y + 1.194, 0, 2.669, 2.32, 0.246, white)
    f.box(trim, s * 1.533, y + 1.191, 0, 0.101, 2.374, 0.32, wood)
    f.box(g.joinery, s * 1.539, y + 1.107, -0.701, 0.085, 2.087, 1.297, 0x8e4c31)
    f.box(g.panes, s * 1.479, y + 1.562, -0.753, 0.051, 0.754, 0.802, 0x629395)
    f.box(trim, s * 1.446, y + 1.009, -1.077, 0.126, 0.045, 0.221, bronze)
  }
  f.box(lobby, 0, y + 2.602, 0, 8.551, 0.596, 0.283, white)
  board(g, f, t.name, y + 2.595, 0.161, 3.423, 0.528, t.faculty, 0x255151)
  board(g, face(f.x, f.z, PI / 2), '出口', y + 2.6, 0.169, 1.346, 0.408, 'EXIT', 0x176152)
  for (const s of sides) {
    for (let k = 0; k < 8; k++) {
      const z = t.z + 12.253 + s * 4.015,
        x = t.x + 45.267 + k * 3.052
      trim.box(x, y + 2.691, z, 3.046, 0.104, 0.177, bronze)
      lamps.box(x, y + 2.612, z, 2.832, 0.078, 0.127, 0xffe9d1)
      const c = t.i === 2 ? 0x7594a9 : 0x9a8d75
      for (let j = 0; j < 4; j++) {
        const v = x - 1.4 + j * 0.127
        lobby.box(v, y + 1.464, z + s * 0.032 * (j % 2), 0.124, 2.414, 0.143, c)
      }
    }
  }
  seats(g, t)
  presentation(g, t)
}
export function riverRooms(g) {
  for (const t of riverHall) room(g, t)
}
