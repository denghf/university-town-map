// Interior circulation for A–D. Locations in the fixed metric frame of
// north_plan.py wrap around the original two atria and their gardens.
import { frame } from './hallPlan.js'
import { face } from './pavilion.js'
import { architect, board, openFrame } from './collegeShell.js'
import { indoorMesh } from './indoorMesh.js'
import { floorFinish } from './floorFinish.js'
import { printmaker } from './exhibition.js'
import { northWing as v, northFixtures, amphitheatre } from './northWingPlan.js'
import { bendViews } from './northBend.js'
import { projection } from './northScreens.js'
import { publicPolicy } from './northPolicy.js'
import { officesAndArchive, seminars } from './northStudy.js'
const { atan2, hypot, PI, min, ceil } = Math
const { layout: t } = v
const local = frame(t.x, t.z, 0)
const ivory = 0xeadcc1,
  stone = 0x8e7968,
  alum = 0x888b80,
  green = 0x215747,
  brass = 0xb69c6c,
  dark = 0x32404a
const sides = [-1, 1]
function longBridge(g) {
  const { lobby, lamps, panes, plaster, trim, steel, brick, roof } = g
  const [a, b, A, B] = t.bridge,
    d = hypot(a - A, b - B)
  const f = face((A + a) / 2, (B + b) / 2, -atan2(B - b, A - a), d)
  // Slender projecting sills on both sides and one flat cap. The clear
  // route passes between the columns and offers real views onto the path.
  const top = 4 * t.h
  f.box(plaster, 0, t.h - 0.314, 0, d + 0.086, 0.138, 5.769, 0xcdbd9e)
  f.box(roof, 0, top - 0.127, 0, d + 0.32, 0.467, 6.526, 0xb7a995)
  for (const s of sides) {
    f.box(brick, 0, top + 0.387, s * 3.025, d + 0.18, 1.01, 0.32, 0xd3a08e)
    f.box(plaster, 0, top + 0.943, s * 3.022, d + 0.23, 0.123, 0.453, ivory)
    for (let k = 1; k < 4; k++) {
      const y = t.h * k
      f.box(brick, 0, y + 0.332, s * 2.817, d, 0.987, 0.641, 0xf7e6e2)
      f.box(plaster, 0, y + 0.841, s * 2.826, d + 0.12, 0.133, 0.782, ivory)
      f.box(steel, 0, y + 3.364, s * 2.864, d + 0.08, 0.139, 0.396, alum)
      f.box(brick, 0, y + 3.759, s * 2.759, d - 0.058, 0.752, 0.671, 0xf0d2bb)
    }
    for (let j = 0; j < 12; j++) {
      const x = d * ((j + 0.5) / 12 - 0.5)
      f.box(brick, x, 10.571, s * 2.844, 0.5, 12.972, 0.739, 0xfae0d7)
      for (let i = 0; i < 3; i++) {
        f.box(plaster, x, t.h * (i + 1) + 1.013, s * 2.837, 0.638, 0.346, 0.781, ivory)
        f.box(steel, x, t.h * (i + 1) + 3.092, s * 2.941, 0.569, 0.362, 0.638, alum)
      }
    }
  }
  for (let i = -4; i <= 4; i++) {
    const u = i * 4.627
    f.box(steel, u, t.h - 0.412, 0, 0.351, 0.079, 5.634, dark)
    f.box(lamps, u, t.h - 0.46, 0, 0.218, 0.031, 3.086, 0xffe5b1)
    const [U, , V] = f.pos(u, t.h - 0.55, 0)
    g.kit.glint(t.x + U, t.h - 0.54, t.z + V, 0.381, 0.29)
  }
  for (const { level: k, x, z, a, width: w } of v.windows.filter((p) => p.key === 'sky')) {
    const edge = face(x, z, -a, w),
      { box } = edge
    const y = k * t.h
    box(lobby, 0, y + 0.418, 0.008, w + 0.242, 0.863, 0.307, ivory)
    box(lobby, 0, y + 3.389, 0.012, w + 0.169, 0.603, 0.346, ivory)
    box(trim, 0, y + 0.866, 0.047, w + 0.274, 0.097, 0.409, stone)
    edge.pane(panes, -w * 0.5, w * 0.5, y + 0.859, y + 3.189, 0.039, 0x9fc6c4)
    for (let j = 0; j <= 24; j++) {
      const u = (j / 24 - 0.5) * w
      box(trim, u, y + 1.987, 0.093, 0.096, 2.261, 0.161, green)
      if (j % 2) box(trim, u, y + 2.757, 0.112, 0.082, 0.532, 0.077, alum)
    }
    for (const h of [1.033, 2.723, 3.09]) box(trim, 0, y + h, 0.095, w + 0.171, 0.069, 0.153, green)
    box(trim, 0, y + 1.201, 0.207, w + 0.271, 0.071, 0.104, brass)
  }
  for (let k = 1; k < 4; k++)
    for (const s of sides) {
      const u = s * 14.176,
        y = t.h * k
      f.box(trim, u, y + 3.428, 0.053, 0.219, 0.691, 3.416, green)
      f.box(lamps, u, y + 3.117, 0.031, 0.25, 0.065, 3.059, 0xffeece)
      for (const d of sides) {
        const [x, , z] = f.pos(u + 0.117 * d, 0, 0.053)
        g.tag(
          d === 1 ? '←  政务学院  /  C · D' : 'B · A  /  信息管理学院  →',
          x,
          y + 3.433,
          z,
          3.149,
          0.526,
          f.dir + d * PI * 0.5,
          { color: '#fff2cf' }
        )
      }
    }
}
function doors(g) {
  for (const s of v.gates) {
    const court = s.label !== '楼梯厅'
    const len = court ? 7.501 : 2.899
    const f = face(s.x, s.z, PI - s.a, len)
    const { box } = f
    const gap = s.width
    const offset = court ? -0.185 : 0.021
    if (court) {
      box(g.brick, 0, 3.704, offset, len + 0.061, 1.038, 0.539, 0xf4e6d8)
      for (const sign of sides) {
        const w = (len - gap) * 0.5
        box(g.brick, sign * (gap + w) * 0.5, 1.664, offset, w, 3.36, 0.509, 0xf5dfcb)
        box(g.plaster, sign * (gap + w) * 0.5, 0.311, offset + 0.014, w + 0.035, 0.573, 0.637, ivory)
      }
      box(g.plaster, 0, 3.943, 0.059, 4.397, 0.222, 1.131, ivory)
    }
    openFrame(g, f, gap, 3.081, offset)
    const label = court ? s.label + '  /  教学区' : '楼梯厅  /  2–4F'
    board(
      g,
      f,
      label,
      3.479,
      court ? 0.163 : 0.186,
      court ? 3.777 : 2.494,
      0.583,
      court ? 'TEACHING WING' : 'STAIRS',
      green
    )
    board(
      g,
      face(s.x, s.z, -s.a),
      court ? '庭院' : '大堂',
      3.471,
      court ? 0.464 : 0.144,
      2.097,
      0.539,
      'EXIT',
      green
    )
  }
  for (const f of v.flights) {
    const { x, z, sn, cs, level, base } = f
    const r = atan2(sn, cs)
    const s = face(x, z, r)
    for (const d of sides) {
      const u = d * (f.w * 0.5 - 0.072)
      s.box(g.trim, u, base + 1.817, -0.941, 0.103, 0.723, 0.761, green)
      g.tag(
        level + 1 + 'F ↑ ' + (level + 2) + 'F',
        ...s.pos(u - 0.055 * d, base + 1.82, -0.941),
        0.717,
        0.303,
        r - (d * PI) / 2,
        { color: '#fff2d6' }
      )
    }
  }
}
function decor(g, f, k, i, hang) {
  const { len, box } = f,
    y = t.h * k
  if (len < 3.5) return
  if (
    t.rooms.some(
      (q) => q.k === k && f.x > q.l - 0.79 && f.x < q.r + 0.79 && f.z > q.t - 0.79 && f.z < q.b + 0.79
    )
  )
    return
  if (!k && f.x < -78.61 && f.z > 85) return
  for (const q of t.signs) if (q.k === k && hypot(f.x - q.x, f.z - q.z) < 18.317) return
  if (len > 8.32) {
    const n = ceil(len / 5.137)
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5 - n * 0.5) * len) / n
      if ((i + j) % 4 === 2) {
        hang((i + j + k) % 8, ...f.pos(x, y + 2.137, 0.138), min(2.137, len / n - 0.473), f.dir, false)
      } else {
        box(g.joinery, x, y + 1.482, 0.124, 1.918, 2.843, 0.136, 0x704c3b)
        box(g.trim, x, y + 1.477, 0.17, 1.786, 2.704, 0.089, 0x996849)
        box(g.trim, x, y + 1.38, 0.221, 0.049, 2.564, 0.036, 0xd79f67)
        for (const s of sides) {
          box(g.lobby, x + s * 0.42, y + 1.991, 0.215, 0.592, 0.802, 0.091, 0x49616b)
          box(g.trim, x + s * 0.103, y + 1.113, 0.243, 0.058, 0.392, 0.082, brass)
        }
        box(g.trim, x, y + 2.945, 0.09, 2.01, 0.148, 0.269, dark)
        box(g.lamps, x, y + 2.913, 0.224, 1.846, 0.057, 0.053, 0xffe6af)
      }
    }
  } else {
    box(g.lobby, 0, y + 0.674, 0.107, len - 0.286, 1.241, 0.089, 0xc8b497)
    box(g.trim, 0, y + 1.287, 0.151, len - 0.297, 0.062, 0.075, stone)
  }
}
export function northGallery(kit, q) {
  const g = architect(kit, q, local, '樱园1号 · 北学院楼公共空间')
  const finish = floorFinish(kit, 'North', t.levels, {
    left: -111,
    top: -16,
    size: 226,
    tile: 768,
    vertical: 512,
    draw(c, shade, row, k) {
      for (const b of northFixtures[k]) shade(b.x, b.z, b.w, b.d, 0.248)
      if (!k)
        for (const { r, start, end } of amphitheatre.rows)
          for (const s of sides) {
            c.strokeStyle = 'rgba(68,50,30,.218)'
            c.lineWidth = 1.641
            c.beginPath()
            c.arc(amphitheatre.x, amphitheatre.z, r + 0.213, s * start, s * end, s < 0)
            c.stroke()
          }
      for (const line of row.walls) {
        c.beginPath()
        for (const p of line) c.lineTo(...p)
        for (const d of [0.731, 1.413]) {
          c.lineWidth = d
          c.lineJoin = 'round'
          c.strokeStyle = 'rgba(70,45,28,.103)'
          c.stroke()
        }
      }
    },
  })
  g.project = projection(g)
  const hang = printmaker(g)
  g.tile = g.layer('北学院楼 · 双塔楼梯与走廊', finish.material, 403)
  indoorMesh(g, v, {
    tone: 0xf0e8d7,
    wall: 0xefe9d7,
    wallCycle: 17,
    rail: 0x926d51,
    base: 0x5f5949,
    wallDetail: (g, f, k, i) => decor(g, f, k, i, hang),
    floor: finish,
  })
  longBridge(g)
  bendViews(g, v)
  doors(g)
  officesAndArchive(g, hang)
  seminars(g)
  publicPolicy(g)
  g.commit()
}
