import { face } from './pavilion.js'
import { openFrame, board } from './collegeShell.js'
import { indoorMesh } from './indoorMesh.js'
import { printmaker } from './exhibition.js'
import { garden } from './lanGarden.js'

const { round } = Math
const iron = 0x485059,
  brass = 0xaa8957,
  beech = 0xbe8e60,
  ink = 0x364e5d,
  ivory = 0xf2e7d3
const green = 0x255645
function glassWall(g, v) {
  const { h, court } = v.layout
  for (const [x, z] of court) g.plaster.cyl(x, 0.013, z, 0.335, 0.383, g.top + 0.021, 0xe1d2b8, 8)
  for (const p of v.windows) {
    const y = p.level * h,
      n = Math.max(1, round(p.width / 2.716))
    const f = face(p.x, p.z, -p.a, p.width)
    const { box, pane, len: w } = f
    const low = p.level ? 0.924 : 0.388
    pane(g.panes, -w * 0.5, w * 0.5, y + low, y + h - 0.365, -0.012, 0x719292)
    box(g.brick, 0, y + low * 0.5, -0.034, w + 0.029, low + 0.077, 0.306, 0xf9d7bf)
    box(g.plaster, 0, y + low + 0.068, -0.067, w - 0.031, 0.139, 0.573, ivory)
    box(g.plaster, 0, y + h - 0.227, -0.082, w + 0.057, 0.723, 0.489, 0xe3d8c5)
    box(g.steel, 0, y + h - 0.877, -0.046, w + 0.016, 0.081, 0.153, iron)
    for (let j = 0; j < n; j++) {
      const x = w * ((j + 0.5) / n - 0.5)
      box(g.steel, x, y + (low + h - 0.417) * 0.5, -0.031, 0.084, h - low - 0.285, 0.162, iron)
      if (p.level % 2 === 0 && j % 4 === 0)
        box(g.lamps, x, y + h - 0.549, -0.303, 0.523, 0.097, 0.261, 0xffdda6)
    }
    for (let j = 1; j < n; j += 2) {
      const x = w * (j / n - 0.5)
      box(g.steel, x, y + h * 0.495, -0.006, 0.242, h - 0.106, 0.339, 0x66665e)
      box(g.plaster, x, y + h * 0.492, 0.178, 0.172, h - 0.161, 0.087, ivory)
    }
  }
  for (const q of v.gates.filter((p) => p.kind === 'atrium')) {
    const f = face(q.x, q.z, -q.a)
    openFrame(g, f, q.width, 3.226)
    for (const s of [-1, 1]) f.box(g.plaster, s * 1.724, h * 0.504, 0.068, 0.24, h - 0.058, 0.468, ivory)
    f.box(g.lobby, 0, h * 0.5 + 1.568, -0.086, 3.224, h - 3.044, 0.196, ivory)
    board(g, f, '内庭  /  ' + v.layout.name, 3.757, 0.066, 3.435, 0.614, null, ink)
  }
}
function door(g, f, x, y, shade) {
  const { box } = f
  box(g.wood, x, y + 1.323, 0.113, 1.426, 2.674, 0.126, 0x82563e)
  box(g.joinery, x, y + 1.33, 0.182, 1.268, 2.487, 0.063, shade ? 0xccac87 : beech)
  box(g.trim, x, y + 1.795, 0.212, 0.651, 0.777, 0.064, 0x496267)
  box(g.lobby, x, y + 1.824, 0.249, 0.534, 0.678, 0.057, 0x758e90)
  box(g.trim, x + 0.451, y + 1.037, 0.231, 0.068, 0.237, 0.087, brass)
  box(g.trim, x + 0.36, y + 1.068, 0.276, 0.194, 0.048, 0.061, iron)
  box(g.lobby, x + 0.992, y + 1.746, 0.11, 0.433, 0.27, 0.089, ink)
  for (let t = 0; t < 3; t++)
    box(g.fittings, x + 0.966, y + 1.814 - 0.066 * t, 0.161, 0.293 - 0.042 * t, 0.029, 0.016, ivory)
}
function wall(g, f, k, i, display, title, h) {
  const y = k * h,
    { len } = f
  if (len < 3.934) return
  const n = Math.max(1, round(len / 5.694))
  for (let j = 0; j < n; j++) {
    const x = len * ((j + 0.5) / n - 0.5)
    if ((i + j + k) % 3 === 0) {
      const [a, b, c] = f.pos(x, y + 2.176, 0.128)
      display((i + j + k) % 8, a, b, c, Math.min(len / n - 0.571, 2.518), f.dir, false)
    } else if ((i + j) % 4 !== 2) door(g, f, x, y, (i + j) % 2)
    else {
      f.box(g.wood, x, y + 0.597, 0.094, len / n - 0.631, 1.048, 0.162, beech)
      f.box(g.trim, x, y + 1.126, 0.102, len / n - 0.413, 0.088, 0.193, brass)
      f.box(g.lobby, x, y + 2.261, 0.11, 2.993, 0.941, 0.144, ink)
      if (j % 2 === 0)
        g.tag(title + '   ' + (k + 1) + 'F', ...f.pos(x, y + 2.277, 0.184), 2.853, 0.669, f.dir, {
          color: '#ffe9ba',
        })
      else {
        for (const u of [-1, 0, 1]) f.box(g.trim, x + u * 0.858, y + 2.249, 0.191, 0.634, 0.662, 0.033, ivory)
      }
    }
  }
}
function hall(g, v) {
  const p = v.gates[0]
  const f = face(p.x, p.z, -p.a)
  for (const sign of [-1, 1]) {
    const x = sign * 1.366
    for (let j = 0; j < 3; j++) {
      const z = -1.883 - j * 1.729
      f.box(g.trim, x, v.layout.h - 0.572, z, 0.342, 0.122, 1.178, iron)
      f.box(g.lamps, x, v.layout.h - 0.651, z, 0.264, 0.066, 1.09, 0xffdda9)
    }
  }
  f.box(g.trim, 0, v.layout.h - 0.883, -3.64, 3.387, 0.626, 0.137, brass)
  board(g, f, '内庭 ↑　／　楼梯 ↑', v.layout.h - 0.881, -3.56, 3.284, 0.565, null, green)
  for (const side of [-1, 1])
    f.box(g.trim, 1.337 * side, v.layout.h - 0.612, -3.63, 0.044, 0.439, 0.058, iron)
  for (const t of v.flights) {
    const f = face(t.x, t.z, Math.atan2(t.sn, t.cs))
    f.box(g.trim, 0, t.base + 3.388, 0.416, 2.441, 0.683, 0.157, brass)
    board(
      g,
      f,
      t.level + 1 + 'F   ↗   ' + (t.level + 2) + 'F',
      t.base + 3.388,
      0.524,
      2.354,
      0.603,
      null,
      green
    )
    for (const s of [-1, 1]) f.box(g.trim, s * 0.887, t.base + 3.798, 0.428, 0.047, 0.678, 0.05, iron)
  }
}
export function lanInside(g, v) {
  const display = printmaker(g)
  const { name, h } = v.layout
  indoorMesh(g, v, {
    wall: 0xeee5d6,
    tone: 0xe1d9ca,
    base: 0x505356,
    rail: brass,
    wallDetail: (g, f, k, i) => wall(g, f, k, i, display, name, h),
  })
  glassWall(g, v)
  hall(g, v)
  garden(g, v)
}
