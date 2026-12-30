import { face } from './pavilion.js'
import { businessVenue as v, meeting, activity } from './businessPlan.js'
import { businessHall } from './businessHall.js'
import { indoorMesh } from './indoorMesh.js'
import { chair, deskKit } from './conference.js'
import { board, openFrame } from './collegeShell.js'
import { printmaker } from './exhibition.js'

const { PI, abs, hypot } = Math
const walnut = 0x74482e,
  maple = 0xb68b5f,
  ivory = 0xf0e4ce,
  blue = 0x334553,
  teal = 0x21534a
const iron = 0x3b4347,
  brass = 0xac8658
const { h } = v.layout
function table(g, m) {
  const { small, length: l, width: w, gap, places, x, z, code, level } = m
  const f = face(x, z, small ? PI / 2 : 0, l)
  const y = level * h
  f.box(g.wood, 0, y + 0.846, 0, l, 0.092, w, walnut)
  f.box(g.trim, 0, y + 0.799, 0, l + 0.022, 0.036, w + 0.041, brass)
  f.box(g.joinery, 0, y + 0.905, 0, l - 0.15, 0.033, 0.206, teal)
  const n = Math.ceil(l / 3.419)
  for (let i = 0; i < n; i++)
    f.box(g.wood, ((i + 0.5) / n - 0.5) * l, y + 0.446, 0, 0.187, 0.771, w - 0.228, walnut)
  for (const s of [-1, 1]) {
    f.box(g.wood, 0, y + 0.483, s * w * 0.244, l - 0.521, 0.637, 0.087, maple)
    for (let j = 0; j < places; j++) {
      const q = (j - (places - 1) * 0.5) * gap
      const [a, , b] = f.pos(q, y, s * (w * 0.5 + 0.422))
      chair(g, a, y, b, f.dir + (s > 0 ? PI : 0), small ? 0x7d5c54 : blue)
      if (j % 2 === 0 || small) deskKit(g, f, -s, q, y + 0.893, s * (w * 0.5 - 0.298), j)
    }
  }
  const wall = small ? face(x, -55.951, 0) : face(m.left + 0.107, z, PI / 2)
  const size = small ? 3.651 : 5.783
  wall.box(g.wood, 0, y + 1.794, 0, size + 0.861, 3.459, 0.162, maple)
  wall.box(g.trim, 0, y + 1.932, 0.119, size + 0.211, 2.38, 0.158, iron)
  wall.box(g.lobby, 0, y + 1.938, 0.21, size, 2.178, 0.103, ivory)
  wall.box(g.lobby, 0, y + 2.759, 0.269, size - 0.044, 0.51, 0.076, teal)
  g.tag('中山大学  ·  管理学院', ...wall.pos(0, y + 2.75, 0.309), size * 0.83, 0.496, wall.dir, {
    color: '#eaddbb',
  })
  g.tag(
    code + (small || m.n === 10 ? ' 讨论室' : ' 会议室'),
    ...wall.pos(0, y + 1.804, 0.264),
    size * 0.87,
    0.942,
    wall.dir,
    { color: '#295447', sub: 'SCHOOL OF BUSINESS' }
  )
  if (!small) {
    for (let i = 0; i < places; i += 4) {
      const u = x + (i - (places - 1) * 0.5) * gap
      g.trim.box(u, y + 3.113, z, 1.687, 0.127, 0.393, iron)
      g.lamps.box(u, y + 3.046, z, 1.627, 0.058, 0.274, 0xffdbb4)
      for (const side of [-1, 1]) g.trim.box(u + 0.681 * side, y + 3.323, z, 0.044, 0.397, 0.047, iron)
    }
  }
}
function club(g) {
  for (const [k, b] of activity.entries()) {
    for (let i = 0; i < 5; i++) {
      const x = b.x + (i - 2) * 0.989
      g.wood.box(x - 0.311, 0.779, b.z, 0.364, 0.096, 3.677, maple)
      for (const side of [-1, 1]) g.trim.box(x - 0.344, 0.389, b.z + side * 1.605, 0.212, 0.761, 0.117, iron)
      for (let j = 0; j < 4; j++) {
        const z = b.z + (j - 1.5) * 0.899
        chair(g, x + 0.149, 0, z, -PI / 2, (i + j + k) % 5 ? 0x476573 : 0xbc8051)
        if ((k + j + i) % 3 === 0) g.fittings.box(x - 0.258, 0.843, z, 0.23, 0.032, 0.31, 0xeae3d2)
      }
    }
  }
  for (let j = -2; j <= 2; j++) chair(g, -26.362, 0, -9.182 + j * 0.976, PI / 2, walnut)
  const f = face(-27.503, -9.182, PI / 2)
  f.box(g.wood, 0, 1.778, 0, 9.985, 3.544, 0.29, maple)
  f.box(g.trim, 0, 2.119, 0.217, 5.603, 2.276, 0.177, iron)
  f.box(g.lobby, 0, 2.12, 0.309, 5.527, 2.148, 0.082, ivory)
  g.tag('119  学生活动室', ...f.pos(0, 2.217, 0.355), 4.332, 1.147, PI / 2, {
    sub: '中山大学管理学院',
    color: '#23534d',
  })
  for (let i = -2; i <= 2; i++)
    for (const z of [-6.262, -11.677]) {
      g.trim.box(-17.338 + i * 3.253, 3.482, z, 0.416, 0.117, 3.605, ivory)
      g.lamps.box(-17.338 + i * 3.253, 3.416, z, 0.281, 0.036, 3.548, 0xffe4bb)
    }
}

// Plaques face the public corridor. Open leaves leave the entire centre
// clear even at the two small discussion rooms beside the western stairs.
function plaque(g, x, z, y, width, label) {
  const f = face(x, z, 0, width)
  openFrame(g, f, width - 0.143, 2.912, 0.026, y)
  f.box(g.wood, 0, y + 3.189, 0, width + 0.349, 0.682, 0.256, maple)
  board(g, f, label, y + 3.17, 0.152, width + 0.091, 0.579, null, teal)
}
function wayfinding(g) {
  for (const room of meeting)
    plaque(g, room.door, -45.434, h * room.level, 2.211, room.code + (room.n > 10 ? ' 会议室' : ' 讨论室'))
  for (const a of v.layout.annex)
    plaque(g, a.door, -45.273, h, 2.582, a.code + (a.code === '229' ? ' 报告厅' : ' 阶梯课室'))
  for (const q of v.flights) {
    if (q.exposed) continue
    const f = face(q.x, q.z, Math.atan2(q.sn, q.cs))
    const side = q.x < 19
    const label = side ? '西楼梯 · ' : '北楼梯 · '
    const y = q.base + 3.162
    for (const s of [-1, 1]) f.box(g.trim, 0.878 * s, y + 0.316, 0.417, 0.032, 0.622, 0.039, iron)
    f.box(g.trim, 0, y, 0.437, 2.416, 0.61, 0.151, brass)
    board(g, f, label + (q.level + 2) + 'F  ↑', y, 0.533, 2.35, 0.556, null, blue)
  }
  const f = face(-7.743, -6.931, PI / 2)
  openFrame(g, f, 2.901, 2.992)
  f.box(g.trim, 0, 3.268, 0, 3.148, 0.569, 0.184, maple)
  board(g, f, '119  学生活动室', 3.221, 0.088, 2.93, 0.593, null, teal)
}
function details(g, f, k, i, display) {
  const { len, x, z, box } = f,
    y = k * h
  if ((z < -44.806 && x < 107.1 && k > 0) || (x < -7.557 && z > -17.156 && k === 0) || len < 2.41) return
  if (i % 3 === 1 && len > 3.254) {
    const [u, b, w] = f.pos(0, y + 2.156, 0.132)
    display((i + k) % 8, u, b, w, Math.min(2.945, len * 0.683), f.dir, false)
  } else if (i % 4 === 2) {
    box(g.wood, 0, y + 1.27, 0.091, 1.489, 2.398, 0.132, walnut)
    box(g.joinery, 0, y + 1.271, 0.174, 1.332, 2.289, 0.087, maple)
    box(g.trim, 0.433, y + 1.06, 0.273, 0.124, 0.536, 0.134, brass)
    box(g.lobby, 0, y + 2.022, 0.218, 0.653, 0.278, 0.065, blue)
  } else if (len > 3.684) {
    box(g.wood, 0, y + 0.649, 0.066, len - 0.186, 1.041, 0.177, maple)
    box(g.trim, 0, y + 1.217, 0.091, len - 0.165, 0.063, 0.101, brass)
  }
}
function lamps(g) {
  // Circular ceiling at the top-floor reading window. Light boxes follow
  // the inner glass alignment instead of protruding through its curve.
  for (const k of [0, 1, 2, 5])
    for (let j = 0; j < 12; j++) {
      const a = (PI * j) / 6,
        y = (k + 1) * h - 0.583
      const x = 113.603 + Math.sin(a) * 5.218,
        z = -48.885 + Math.cos(a) * 5.218
      const f = face(x, z, a)
      f.box(g.trim, 0, y, 0, 2.347, 0.128, 0.337, blue)
      f.box(g.lamps, 0, y - 0.089, 0, 2.264, 0.067, 0.24, 0xffdfae)
    }
  for (let j = 0; j < 6; j++) {
    const x = 113.603,
      z = -48.885
    const f = face(x, z, (PI * j) / 3)
    for (let a = 1; a <= 3; a++) {
      const [u, , b] = f.pos(0, 0, a * 1.119)
      if (hypot(u - x, b - z) > 4 || abs(b - z) > 3.6) continue
      g.lamps.cyl(u, 5 * h + 3.452, b, 0.194, 0.179, 0.094, 0xffecd2, 10)
    }
  }
}
export function furnish(g) {
  const display = printmaker(g)
  indoorMesh(g, v, {
    tone: 0xe7ded0,
    wall: 0xeee4cf,
    base: 0x655b50,
    rail: brass,
    wallDetail: (...args) => details(...args, display),
  })
  for (const m of meeting) table(g, m)
  club(g)
  businessHall(g)
  wayfinding(g)
  lamps(g)
}
