import { frame } from './hallPlan.js'
import { architect, board } from './collegeShell.js'
import { lanGallery as link } from './lanPlan.js'
import { face } from './pavilion.js'
import { shrub } from './greenery.js'
import { random } from '../geometry.js'

const { PI } = Math
const ivory = 0xeee8d7,
  edge = 0xc5baa5,
  iron = 0x414d51,
  brass = 0xb4915f
export function lanBridge(kit, building) {
  const { h, x, z } = link
  const g = architect(kit, { ...building, name: '兰园1号 · AB 连廊' }, frame(x, z, 0))
  const q = { p: g.p }
  const { plaster, tile, roof, steel, trim, panes, lamps } = g
  const rnd = random(52361)
  for (let k = 1; k <= 4; k++) {
    const y = h * k
    if (k === 4) roof.prism(q, y - 0.51, y + 0.097, edge, 0xbfbcb0)
    else tile.prism(q, y - 0.364, y + 0.043, 0xb1a182, 0xe3d3aa)
    plaster.border(q, y - 0.119, k === 4 ? 0.414 : 0.294, 0.537, ivory)
    if (k === 4) {
      steel.border(q, y + 0.187, 0.311, 0.094, iron)
      plaster.border(q, y + 0.521, 0.226, 0.733, edge)
      steel.border(q, y + 0.946, 0.262, 0.132, iron)
      continue
    }
    for (const i of [1, 2, 3, 5]) {
      const f = g.wall(i)
      f.box(steel, 0, y + 0.198, 0, f.len - 0.023, 0.094, 0.311, iron)
      f.box(plaster, 0, y + 0.529, 0, f.len + 0.028, 0.738, 0.231, ivory)
      f.box(steel, 0, y + 0.944, 0, f.len - 0.034, 0.126, 0.267, iron)
    }
    for (let i = -5; i <= 5; i++) {
      const u = i * 2.573
      trim.box(u, y + h - 0.538, 0, 0.413, 0.114, 2.158, iron)
      lamps.box(u, y + h - 0.596, 0, 0.316, 0.062, 2.062, 0xffe9b5)
      if (i % 2 === 0) continue
      for (const side of [-1, 1]) {
        const z = 5.382 * side
        plaster.box(u, y + 0.298, z, 2.718, 0.578, 0.834, edge)
        plaster.box(u, y + 0.594, z, 2.798, 0.114, 0.938, ivory)
        for (const j of [-1, 0, 1])
          shrub(g.green, rnd, u + j * 0.771, y + 0.617, z, 0.728 + rnd() * 0.185, 0.283)
      }
    }
    const h1 = h - 0.391
    for (const s of [-1, 1]) {
      const f = face(0, 2.518 * s, s < 0 ? PI : 0, 29.957)
      const w = 14.887
      f.box(plaster, 0, y + 0.418, 0.012, 2 * w, 0.821, 0.226, ivory)
      f.box(trim, 0, y + 0.924, 0.026, 2 * w - 0.077, 0.229, 0.343, iron)
      f.pane(panes, -w, w, y + 0.937, y + h1, -0.013, 0x77a9b7)
      f.box(trim, 0, y + h1 - 0.298, 0.004, 2 * w + 0.036, 0.386, 0.292, iron)
      f.box(steel, 0, y + h1 - 0.896, 0.026, 2 * w + 0.025, 0.09, 0.17, brass)
      for (let j = -7; j <= 7; j++) {
        f.box(steel, j * 2.013, y + h * 0.472, 0.037, 0.086, h - 0.456, 0.211, iron)
      }
    }
    for (const j of [-1, 1]) {
      const f = face(j * 8.437, 0, j === 1 ? -PI / 2 : PI / 2)
      for (const s of [-1, 1]) f.box(trim, s * 1.38, y + 3.93, 0, 0.037, 0.791, 0.046, iron)
      board(
        g,
        f,
        (j < 0 ? 'A 座' : 'B 座') + '  ↑   ' + (k + 1) + 'F',
        y + 3.576,
        0.033,
        3.523,
        0.592,
        null,
        0x255943
      )
    }
  }
  for (const x of [-10.892, 10.894])
    for (const z of [-6.737, 6.574]) {
      plaster.cyl(x, 0.01, z, 0.388, 0.462, 4 * h - 0.351, ivory, 10)
      plaster.cyl(x, 0.016, z, 0.541, 0.618, 0.731, 0xa29e96, 10)
      for (let k = 1; k <= 4; k++) steel.cyl(x, k * h - 0.747, z, 0.473, 0.407, 0.274, iron, 10)
    }
  // The public lane is below the lighting and the lowest structural beam.
  for (const m of [-1, 1]) {
    plaster.box(0.013, h - 0.552, 6.642 * m, 29.81, 0.56, 0.714, ivory)
    for (let i = -2; i <= 2; i++) lamps.box(i * 4.737, h - 0.872, 6.642 * m, 1.618, 0.113, 0.257, 0xffe8bc)
  }
  g.commit()
}
