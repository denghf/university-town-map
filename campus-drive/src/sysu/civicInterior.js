import { pavilion, face } from './pavilion.js'
import { frame } from './hallPlan.js'
import { board, openFrame } from './collegeShell.js'
import { indoorMesh } from './indoorMesh.js'
import { civicVenue as v, civicBeds } from './civicPlan.js'
import { shopGlass } from './materials.js'
import { meetingRooms } from './civicMeetings.js'
import { civicDining } from './civicDining.js'
import { leaves, shrub } from './greenery.js'
import { random } from '../geometry.js'
const { x: X, z: Z, h } = v.layout
const { PI, round, atan2, cos, sin } = Math
const signs = [-1, 1],
  bronze = 0x88653e,
  ivory = 0xf5ead3,
  iron = 0x43504e,
  green = 0x235348,
  oak = 0xa06d3f
function gates(g) {
  const { lobby, trim } = g
  for (const p of v.gates) {
    if (p.cafe) continue
    const f = face(p.x, p.z, -p.a, p.width)
    const span = p.width - 0.136
    openFrame(g, f, span, 3.103)
    for (const s of signs) {
      f.box(lobby, s * (span * 0.25 + 2.035), 1.633, -0.022, 4.084 - 0.5 * span, 3.236, 0.198, ivory)
      f.box(trim, s * (span * 0.25 + 2.035), 1.387, 0.096, 3.651 - 0.5 * span, 2.447, 0.083, 0x426c67)
    }
    f.box(lobby, 0, 3.523, -0.027, 8.118, 0.89, 0.236, 0xb68f62)
    if (p.x !== 11.817)
      board(g, f, p.label, 3.451, 0.124, 3.621, 0.518, p.garden ? 'COURTYARD' : 'CONFERENCE CENTRE', green)
  }
  for (const p of v.windows) {
    const { width: w } = p,
      y = p.level * h
    const f = face(p.x, p.z, -p.a, w)
    const n = Math.max(1, round(w / 2.342))
    const low = p.key === 'balcony' ? 1.169 : 0.951
    f.pane(g.panes, -0.5 * w, 0.5 * w, y + 0.211, y + h - 0.486, 0.012, 0x8dbbb5)
    f.box(lobby, 0, y + 0.199, 0.022, w + 0.116, 0.352, 0.267, 0xb59268)
    f.box(lobby, 0, y + h - 0.477, 0.017, w + 0.136, 0.379, 0.314, ivory)
    f.box(trim, 0, y + low, 0.007, w + 0.144, 0.102, 0.22, iron)
    for (let j = 0; j <= n; j++) {
      const u = w * (j / n - 0.5)
      f.box(trim, u, y + 1.928, 0.008, 0.111, 3.549, 0.107, iron)
      if (j === n) continue
      if (p.key === 'balcony') {
        for (let k = 1; k < 4; k++)
          f.box(trim, u + (k * w) / (4 * n), y + 0.739, 0.021, 0.036, 0.851, 0.041, bronze)
      } else f.box(trim, u + (w * 0.5) / n, y + h - 0.948, 0.012, w / n - 0.062, 0.074, 0.116, iron)
    }
  }
  for (const t of v.flights) {
    const f = face(t.x, t.z, atan2(t.sn, t.cs))
    f.box(trim, 0, t.base + 3.213, 0.324, 2.302, 0.549, 0.193, 0xb49c61)
    board(g, f, t.level + 1 + 'F　↑　' + (t.level + 2) + 'F', t.base + 3.219, 0.398, 2.193, 0.509)
    for (const s of signs) f.box(trim, s * 0.996, t.base + 3.652, 0.339, 0.038, 0.514, 0.047, bronze)
  }
}
function garden(g) {
  const { leaf, lobby, wood, trim } = g
  const rnd = random(71207)
  lobby.prism(v.layout.court, -0.108, 0.051, 0xc8bd9c)
  for (const [x, z, w, d] of civicBeds) {
    lobby.box(x, 0.171, z, w, 0.304, d, 0xbdad8a)
    wood.box(x, 0.33, z, w - 0.367, 0.054, d - 0.365, 0x545323)
    for (const s of signs) {
      trim.box(x, 0.346, z + s * (d * 0.5 - 0.062), w + 0.081, 0.119, 0.24, ivory)
      trim.box(x + s * (w * 0.5 - 0.078), 0.332, z, 0.206, 0.121, d - 0.056, 0xe5d2ae)
    }
    for (let i = 0; i < 36; i++)
      shrub(
        leaf,
        rnd,
        x + (w - 1.02) * (rnd() - 0.5),
        0.299,
        z + (d - 1.128) * (rnd() - 0.5),
        0.417 + rnd() * 0.57,
        0.114
      )
    for (const s of signs) {
      const a = x + s * w * 0.241,
        b = z + s * 0.46
      const height = 3.011 + 1.271 * rnd()
      wood.cyl(a, 0.325, b, 0.131, 0.185, height, 0x625337, 9)
      for (let j = 0; j < 12; j++) {
        const d = 2.4 * j
        const r = 1.606 - 0.082 * j
        const end = [a + r * cos(d), height * 0.865 + j * 0.137, b + r * sin(d)]
        wood.beam([a, height * 0.63 + j * 0.084, b], end, 0.061, 0x5b4b2a, 6, 0.026)
        shrub(leaf, rnd, end[0], end[1] - 0.17, end[2], 1.344, 0.032)
      }
    }
    for (let i = 0; i < 4; i++) wood.box(x, 0.417, z + d * 0.433 + i * 0.123, w * 0.51, 0.079, 0.114, oak)
    for (const s of signs)
      trim.box(x + 0.165 * w * s, 0.343, z + d * 0.433 + 0.144, 0.102, 0.109, 0.522, iron)
  }
  for (let j = 0; j < 22; j++) trim.box(-26.246 + j * 1.392, 0.057, -65.456, 0.024, 0.021, 3.08, 0x857c6a)
}
function wayfinding(g) {
  const { trim } = g
  for (const [x, z, a, label, from] of [
    [8.218, -60.042, 0, 'A 座　·　大堂', 0],
    [-17.475, -5.613, PI, '← B102　　楼梯 →', 0],
    [7.894, 18.874, PI, 'B101　讲学厅 ↑', 0],
    [-12.76, -27.98, 0, '↑ A 座　西廊', 1],
    [8.31, -28.23, PI, '↑ B 座　东廊', 1],
  ]) {
    const f = face(x, z, a)
    for (let k = from; k < (from ? 5 : 1); k++) {
      const y = h * k
      f.box(trim, 0, y + 3.09, 0, 3.46, 0.57, 0.159, bronze)
      board(g, f, label, y + 3.09, 0.083, 3.394, 0.54, from ? k + 1 + 'F' : '1F', green)
      for (const s of signs) f.box(trim, s * 1.459, y + 3.568, 0.027, 0.033, 0.619, 0.06, iron)
    }
  }
}
export function civicInterior(kit) {
  const g = pavilion(kit, { name: '行政连廊', id: '1388410635' }, frame(X, Z, 0))
  const L = g.layer
  g.tile = L('行政中心 · 各层楼板', 'hall', 416)
  g.lobby = L('行政中心 · 门厅、会议室与长廊', 'hall', 448)
  g.panes = L('内庭与连廊玻璃', shopGlass(kit), 341, false)
  g.trim = L('栏杆与指示牌', 'hall', 208)
  g.lamps = L('行政中心 · 室内照明', 'lamp', 250, false)
  g.fittings = L('桌面设施与会议话筒', 'hall', 82)
  g.wood = L('临湖餐厅、餐台与内院', 'hall', 181)
  g.joinery = L('会议椅与木饰面', 'hall', 143)
  g.leaf = L('内庭绿植', leaves(kit), 174, false)
  indoorMesh(g, v, { wall: 0xefe6d3, tone: 0xe2d7c5, base: 0x78634e, rail: 0xaf8759 })
  gates(g)
  garden(g)
  wayfinding(g)
  meetingRooms(g)
  civicDining(g)
  g.commit()
}
