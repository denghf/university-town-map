import { multiHall as bowl } from './civicBowl.js'
import { civicVenue } from './civicPlan.js'
import { face, pavilion } from './pavilion.js'
import { frame } from './hallPlan.js'
import { board, openFrame } from './collegeShell.js'
const { PI, abs, atan, hypot } = Math
const signs = [-1, 1],
  milk = 0xf5e9cb,
  claret = 0x912221,
  carpet = 0xaf261b,
  walnut = 0x753821,
  cream = 0xe8d2ad,
  iron = 0x3c3532
function audience(g) {
  const { lobby, trim, joinery, lamps } = g
  const { half, run, aisle, rows, start, n, curve, back, rise } = bowl
  const seg = 32
  let total = 0
  for (let j = 0; j <= n; j++) {
    const y = 0.063 + (j === n ? n : j + 1) * rise,
      base = 0.063 + j * rise
    const r = start + j * run
    // Concentric treads are mitred along the same profile used by the feet.
    for (let m = 0; m < seg; m++) {
      const l = ((2 * m) / seg - 1) * half,
        u = ((2 * (m + 1)) / seg - 1) * half
      const a = r - curve(l),
        b = r - curve(u)
      lobby.quad(
        [l, y, a],
        [l, y, j === n ? back + 0.019 : a + run],
        [u, y, j === n ? back + 0.019 : b + run],
        [u, y, b],
        j === n ? 0xb19673 : j % 2 ? 0xcba782 : 0xd7b58e
      )
      if (j === n) continue
      lobby.quad([u, base, b], [l, base, a], [l, y, a], [u, y, b], 0x895436)
      trim.quad(
        [l, y + 0.005, a - 0.002],
        [l, y + 0.005, a + 0.067],
        [u, y + 0.005, b + 0.067],
        [u, y + 0.005, b - 0.002],
        0x9c6938
      )
    }
    if (j === n) continue
    const { seats, r: mid } = rows[j]
    const place = (u, i) => {
      const a = atan(u * 0.0188)
      const b = face(u, mid - curve(u), a)
      const cushion = i % 6 === 3 ? 0xe9d7bc : 0xf3deb9
      b.box(joinery, 0, y + 0.447, 0, 0.459, 0.153, 0.563, cushion)
      b.box(joinery, 0, y + 0.748, 0.227, 0.474, 0.632, 0.126, cushion)
      b.box(joinery, 0, y + 1.062, 0.241, 0.452, 0.069, 0.083, milk)
      b.box(trim, 0, y + 0.239, 0.065, 0.113, 0.437, 0.148, iron)
      b.box(trim, 0, y + 0.061, 0.042, 0.336, 0.104, 0.44, 0x77604d)
      b.box(joinery, 0, y + 0.702, 0.296, 0.422, 0.323, 0.057, 0xc4885d)
      b.box(trim, 0, y + 0.92, 0.298, 0.105, 0.039, 0.028, 0x875538)
      for (const s of signs) {
        b.box(trim, s * 0.243, y + 0.459, 0.05, 0.041, 0.554, 0.285, iron)
        b.box(joinery, s * 0.242, y + 0.73, 0.023, 0.054, 0.068, 0.422, 0xa16d46)
      }
      total++
    }
    for (let i = -7; i <= 7; i++) place(i * 0.547, i + 7 + j)
    for (const s of signs) {
      for (let i = 0; i < seats; i++) place(s * (5.991 + i * 0.547), i + j)
      for (const k of signs) {
        const u = s * (aisle + k * 0.597),
          z = r - curve(u)
        lamps.box(u, y - 0.071, z - 0.005, 0.153, 0.038, 0.032, 0xffc670, atan(0.0188 * u))
      }
    }
  }
  if (total !== 485) throw Error('B102 seat layout changed')
}
function stage(g) {
  const { lobby, trim, lamps, wood: grain, joinery } = g
  const { front, stageEdge: e, stageDepth: d, stageHeight: h } = bowl
  const H = h + 0.057
  grain.box(0, h * 0.5 + 0.047, (e - d + front) * 0.5, 24.937, h + 0.031, e - d - front + 0.065, carpet)
  for (const s of signs)
    grain.box(s * 7.021, h * 0.5 + 0.044, e - d * 0.5, 10.922, h + 0.039, d + 0.022, carpet)
  for (let j = 0; j < 4; j++) {
    const y = ((j + 1) * h) / 4,
      z = e - ((j + 0.5) * d) / 4
    grain.box(0, y * 0.5 + 0.052, z, 3.145, y + 0.018, d / 4 + 0.002, carpet)
    trim.box(0, y + 0.063, z + (d * 0.5) / 4 - 0.024, 3.063, 0.02, 0.041, 0xd5964d)
  }
  lobby.box(0, 4.96, front + 0.07, 24.581, 9.984, 0.387, 0x9f6336)
  for (let j = -67; j <= 67; j++) {
    grain.box(0.179 * j, 4.998, front + 0.283, 0.125, 9.39, 0.132, Math.abs(j) % 3 ? 0xae6836 : 0x9b5f33)
  }
  lobby.box(0, 5.102, front + 0.427, 14.313, 7.247, 0.135, iron)
  lamps.box(0, 5.087, front + 0.497, 14.039, 7.046, 0.058, 0xe3eee8)
  g.tag('中山大学', 0, 6.068, front + 0.53, 6.772, 1.947, 0, {
    font: '700 92px "Kaiti SC",serif',
    color: '#245543',
    sub: 'SUN YAT-SEN UNIVERSITY',
  })
  g.tag('行 政 会 议 中 心', 0, 4.382, front + 0.528, 7.279, 0.913, 0, { color: '#375e55' })
  for (const s of signs) {
    const x = s * 9.672
    lobby.box(x, 5.373, front + 0.557, 2.749, 1.929, 0.297, 0x3b2922)
    lamps.box(x, 5.372, front + 0.717, 2.607, 1.76, 0.055, 0xe6eacf)
    g.tag('B102', x, 5.38, front + 0.746, 2.381, 0.746, 0, { color: '#274e43' })
    for (let i = 0; i < 9; i++)
      joinery.cyl(
        s * (7.412 + i * 0.088),
        H - 0.004 * (i % 4),
        front + 0.681 + 0.087 * (i % 2),
        0.146,
        0.147,
        9.117 - 0.011 * (i % 3),
        claret,
        10
      )
    for (let j = 0; j < 4; j++) {
      const a = s * (9.22 + j * 0.573)
      trim.box(a, 7.507, front + 0.524, 0.567, 1.572, 0.424, 0x221e1b)
      for (let k = 0; k < 7; k++) trim.box(a, 6.866 + 0.22 * k, front + 0.762, 0.45, 0.04, 0.056, 0x595455)
    }
  }
  lobby.box(0, 9.635, 6.149, 24.826, 1.312, 2.894, 0xe6dcc5)
  joinery.box(0, 9.467, 7.611, 20.367, 0.872, 0.096, claret)
  g.tag('博学　审问　慎思　明辨　笃行', 0, 9.463, 7.662, 17.759, 0.804, 0, { color: '#ffdc8f' })
  for (let j = -5; j <= 5; j++) {
    const x = j * 1.282
    trim.box(x, 8.836, 7.244, 0.406, 0.327, 0.583, 0x302b28)
    lamps.cyl(x, 8.591, 7.341, 0.161, 0.184, 0.116, 0xffe6af, 12)
  }
  const L = -7.017
  grain.box(L, H + 0.605, 6.843, 1.014, 1.211, 0.646, walnut)
  grain.box(L, H + 1.228, 6.85, 1.119, 0.094, 0.754, 0x633623)
  grain.box(L, H + 0.077, 6.861, 1.126, 0.103, 0.723, 0x552e20)
  g.tag('中大', L, H + 0.819, 7.169, 0.781, 0.464, 0, { color: '#fbeec4' })
  for (const s of signs) {
    trim.beam([L + s * 0.346, H + 1.253, 6.95], [L + s * 0.353, H + 1.686, 6.91], 0.019, iron)
    trim.beam([L + s * 0.352, H + 1.683, 6.916], [L + s * 0.185, H + 1.777, 6.747], 0.026, iron)
  }
}
function acoustic(g) {
  const { half, back, front, door } = bowl
  const { lobby, trim, lamps, wood } = g
  const width = back - front
  const mid = (back + front) * 0.5
  for (const s of signs) {
    const f = face(s * half, door, -s * PI * 0.5)
    for (const k of signs) {
      const end = k === 1 ? back : front
      const w = abs(door - end) - 1.446
      lobby.box(s * half, 5.551, door + k * (1.446 + w * 0.5), 0.214, 11.167, w + 0.042, 0x8c6545)
    }
    lobby.box(s * half, 7.106, door, 0.222, 8.098, 3.071, cream)
    openFrame(g, f, 2.842, 3.093, -0.147)
    board(g, f, '出口', 3.516, 0.119, 1.529, 0.429, 'EXIT', 0x176343)
    for (let j = 0; j < 12; j++)
      for (let k = 0; k < 8; k++) {
        const z = front + 1.017 + j * 1.977
        if (abs(z - door) < 1.968 && k < 3) continue
        lobby.box(
          s * (half - 0.122),
          0.728 + k * 1.322,
          z,
          0.139,
          1.283,
          1.941,
          (k + j * 3) % 8 === 0 ? 0xd9c5a5 : 0xede0c9
        )
      }
    for (const z of [15.063, 25.911]) {
      trim.box((half - 0.375) * s, 7.491, z, 0.562, 1.123, 0.581, iron)
      trim.box((half - 0.659) * s, 7.501, z, 0.054, 1.026, 0.516, 0x29231e)
    }
    for (let i = 0; i < 4; i++) {
      const z = 12.221 + i * 4.143
      const r = hypot(i - 1, 2)
      trim.box(s * (4.76 + r * 0.312), 10.744, z, 0.055, 0.623, 0.047, iron)
      trim.box(s * (4.76 + r * 0.312), 10.283, z, 0.471, 0.367, 0.592, iron)
      lamps.box(s * (4.76 + r * 0.312), 10.081, z, 0.295, 0.045, 0.388, 0xffeac5)
    }
  }
  lobby.box(0, 5.577, back, 25.207, 11.179, 0.177, 0x875338)
  for (let j = -6; j <= 6; j++)
    for (let i = 0; i < 6; i++)
      lobby.box(j * 1.904, 3.259 + i * 1.323, back - 0.094, 1.871, 1.291, 0.131, cream)
  lobby.box(0, 11.332, mid, 25.22, 0.522, width + 0.149, 0xf1e5cd)
  for (let j = -4; j <= 4; j++) {
    const x = j * 2.726
    wood.box(x, 10.966, mid, 2.672, 0.254, width - 0.218, 0xeadec3)
    for (let m = 0; m < 5; m++) {
      const z = 9.843 + m * 4.063
      if (j % 2) lamps.box(x, 10.826, z, 0.206, 0.044, 3.751, 0xffeac7)
      else trim.box(x, 10.847, z, 0.646, 0.062, 0.428, 0x887b69)
    }
  }
  trim.box(0, 10.041, 26.719, 0.064, 1.919, 0.089, iron)
  trim.box(0, 9.194, 26.689, 1.222, 0.386, 0.891, 0x463c35)
  lamps.box(0, 9.164, 26.228, 0.207, 0.168, 0.058, 0xb8dbee)
}
export function civicTheatre(kit) {
  const { x, z } = civicVenue.layout
  const g = pavilion(kit, { name: '行政会议中心B座', id: '1388410636' }, frame(x, z, PI / 4))
  const L = g.layer
  g.lobby = L('多功能厅 · 地面和吸声板', 'hall', 195)
  g.wood = L('多功能厅 · 舞台与吊顶', 'hall', 142)
  g.trim = L('台阶包边与音响', 'hall', 99)
  g.joinery = L('485 座 · 奶白软座', 'hall', 117)
  g.lamps = L('舞台灯具及银幕', 'lamp', 126, false)
  g.panes = L('多功能厅内门', 'ice', 88)
  g.lobby.box(
    0,
    -0.097,
    (bowl.front + bowl.back) * 0.5,
    bowl.half * 2 + 0.171,
    0.294,
    bowl.back - bowl.front + 0.05,
    0xd9ba91
  )
  audience(g)
  stage(g)
  acoustic(g)
  g.commit()
}
