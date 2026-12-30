// Lan Garden no. 6. The two planted courts and both landings of the
// stone stair are continuous with the outdoor pedestrian paths.
import { face } from './pavilion.js'
import { architect, elevations, board, openFrame, ribbon, rooftop, pinkBrick } from './collegeShell.js'
import { businessFrame as frame } from './businessRoom.js'
import { businessVenue as v, courts } from './businessPlan.js'
import { roundTower, waterside } from './businessGlass.js'
import { furnish } from './businessInterior.js'
import { shrub } from './greenery.js'
import { random } from '../geometry.js'
const { sin, cos, hypot, PI, atan2, round, abs } = Math
const ivory = 0xece4d0,
  ink = 0x313c3e,
  dark = 0x425356,
  edge = 0xbfb7a8
const { h } = v.layout
function gate(g, p, inside = false) {
  const f = face(p.x, p.z, -p.a, p.width)
  const y = p.level * h
  openFrame(g, f, p.width, 3.197, -0.004, y)
  const l = p.width * 0.5
  for (const side of [-1, 1]) {
    const x = (l + 0.134) * side
    f.box(g.plaster, x, y + 1.785, -0.04, 0.24, 3.592, 0.693, ivory)
    f.box(g.steel, x, y + 0.181, 0.011, 0.268, 0.311, 0.826, dark)
  }
  f.box(g.steel, 0, y + 3.39, 0.021, p.width + 0.234, 0.351, 0.328, dark)
  board(g, f, p.label, y + 3.44, 0.223, p.width + 0.483, 0.658, null, inside ? 0x825c48 : 0x255050)
  if (!inside) {
    f.box(g.trim, 0, y + 3.46, -0.549, p.width + 0.023, 0.226, 1.018, ink)
    f.box(g.lamps, 0, y + 3.322, -0.741, p.width - 0.135, 0.049, 0.094, 0xffda92)
  }
}
// The primary public entrance occupies the middle two bays. Above them
// the decorative surround and ribbon of square windows span the facade.
function entrance(g) {
  const left = face(-17.721, 0, 0, 22.674),
    right = face(17.717, 0, 0, 22.68)
  ribbon(g, left, 0, 'window', pinkBrick)
  ribbon(g, right, 0, 'window', pinkBrick)
  const { brick, plaster, steel, top, glass, lamps } = g
  for (const side of [-1, 1]) {
    const x = 6.126 * side
    brick.box(x, 11.771, 0.437, 2.096, 23.58, 2.592, pinkBrick)
    plaster.box(x, 0.647, 0.477, 2.197, 1.244, 2.606, edge)
    plaster.box(x, 21.873, 0.808, 2.188, 0.192, 2.102, ivory)
    for (const y of [5.345, 11.232, 17.287]) {
      plaster.box(x, y, 0.316, 2.184, 0.112, 2.952, ivory)
    }
    const u = 3.659 * side
    plaster.box(4.573 * side, 8.877, 0.653, 0.666, 17.804, 0.963, ivory)
    plaster.box(4.576 * side, 0.477, 0.651, 0.809, 0.948, 1.14, edge)
    face(u, -0.164, 0).pane(g.panes, -1.261, 1.261, 0.032, 3.624, 0, 0x84a9a8)
    steel.box(u, 0.161, -0.184, 2.387, 0.222, 0.167, ink)
    steel.box(u, 1.734, -0.143, 0.096, 3.483, 0.231, ink)
    for (let k = 0; k < 4; k++) lamps.box(4.583 * side, 2.033 + k * h, 1.157, 0.108, 2.732, 0.091, 0xffe5b1)
  }
  face(0, -0.192, 0).pane(glass, -5.07, 5.07, 3.842, 17.826, 0, 0xdbe8ee, 0.7, 0.667)
  for (let j = -3; j <= 3; j++) steel.box(j * 1.327, 10.787, -0.051, 0.094, 13.811, 0.469, ink)
  for (let j = 1; j <= 4; j++) {
    steel.box(0, h * j + 0.027, 0.017, 10.207, 0.378, 0.554, dark)
    steel.box(0, h * j + 1.099, 0.121, 10.152, 0.087, 0.403, ink)
  }
  plaster.box(0, 3.883, 1.387, 9.985, 0.448, 3.334, ivory)
  steel.box(0, 4.183, 1.59, 10.056, 0.201, 3.172, dark)
  for (const x of [-3.577, 0, 3.577]) lamps.box(x, 3.631, 1.855, 1.018, 0.128, 0.262, 0xffdfae)
  brick.box(0, 21.181, 0.269, 12.86, 7.498, 1.118, pinkBrick)
  plaster.box(0, 17.472, 0.311, 11.041, 0.201, 1.666, ivory)
  board(
    g,
    face(0, 0.886, 0),
    '中山大学管理学院',
    19.584,
    0,
    9.618,
    2.179,
    'SCHOOL OF BUSINESS    •    SUN YAT-SEN UNIVERSITY',
    0x874c3c
  )
  for (let j = -3; j <= 3; j++) {
    const x = j * 1.516
    plaster.box(x, 22.727, 0.854, 1.043, 1.118, 0.171, ivory)
    steel.box(x, 22.728, 0.963, 0.779, 0.831, 0.121, dark)
    face(x, 1.025, 0).pane(glass, -0.331, 0.331, 22.383, 23.09, 0.001, 0xdfe9f7, 0.1, 0.166)
  }
  plaster.box(0, top + 0.742, 0.366, 14.637, 0.263, 2.517, ivory)
}
function court(g, p, id) {
  const wing = id ? [1, 3] : [0, 11]
  const rot = id ? [PI, 0] : [0, PI]
  for (let i = 0; i < p.length; i++) {
    const [a, b] = p[i],
      [x, z] = p[(i + 1) % p.length],
      len = hypot(x - a, z - b)
    const f = face((a + x) * 0.5, (b + z) * 0.5, -atan2(z - b, x - a), len)
    const j = wing.indexOf(i)
    ribbon(g, f, j < 0 ? 0 : 1, 'window', pinkBrick)
    if (j < 0) continue
    const X = id ? 0 : j ? 55.691 : 64.93
    const opening = v.gates.find((q) => q.level === 0 && q.x === X && abs(q.a - rot[j]) < 0.01 && q.z < -17)
    const mid = (X - f.x) * f.c
    const L = opening.width * 0.5 + 0.11
    for (const [l, r] of [
      [-len * 0.5, mid - L],
      [mid + L, len * 0.5],
    ]) {
      const d = r - l,
        m = (l + r) * 0.5
      if (d < 0.08) continue
      f.pane(g.windows, l, r, 0.054, h, 0.027, 0xffffff, round(d / 3.19) / 8, 0.125)
      f.box(g.brick, m, 0.462, 0.086, d, 0.976, 0.271, pinkBrick)
      f.box(g.plaster, m, 0.96, 0.072, d - 0.07, 0.169, 0.38, ivory)
      const n = round(d / 3.27)
      for (let k = 1; k < n; k++)
        f.box(g.brick, l + (k * d) / n, 2.027, 0.153, 0.687, 4.116, 0.439, pinkBrick)
    }
    f.box(g.plaster, 0, 3.935, 0.134, len - 0.108, 0.228, 1.36, ivory)
  }
  g.tile.prism({ p: p.map(([x, z]) => [x + 0.017, z - 0.017]) }, -0.079, 0.038, 0xc3b9a7, 0xe2dccc)
}
function gardens(g) {
  const rng = random(58333)
  for (const [x, z, r] of courts) {
    g.plaster.cyl(x, 0.031, z, r - 0.022, r, 0.366, 0x8e8471, 24)
    g.plaster.cyl(x, 0.374, z, r + 0.037, r + 0.037, 0.123, ivory, 24)
    g.lobby.cyl(x, 0.44, z, r - 0.147, r - 0.129, 0.074, 0x485a37, 24)
    const n = round(r * 6)
    for (let j = 0; j < n; j++) {
      const a = (j * 2 * PI) / n
      shrub(
        g.green,
        rng,
        x + cos(a) * (r - 0.408),
        0.47,
        z + sin(a) * (r - 0.408),
        0.488 + rng() * 0.529,
        0.383
      )
    }
    if (r < 1.98) {
      shrub(g.green, rng, x, 0.47, z, 1.962, 0.092)
      continue
    }
    const k = 1.376 + r * 0.771
    g.joinery.cyl(x, 0.472, z, 0.119, 0.239, k, 0x6a4f37, 9)
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4,
        d = 0.263 + j * 0.218
      const u = x + cos(a) * d,
        b = z + sin(a) * d,
        y = k + 2.362 - j * 0.412
      g.joinery.beam([x, k * 0.741, z], [u, y + 0.192, b], 0.121, 0x58452f, 7, 0.039)
      shrub(g.green, rng, u, y - 0.441, b, 1.637 + rng() * 0.957, 0.012)
    }
  }
}
export function businessSchool(kit, q) {
  const g = architect(kit, q, frame)
  const omit = [
    0,
    ...Array.from({ length: 13 }, (_, i) => 4 + i),
    ...Array.from({ length: 18 }, (_, i) => 19 + i),
  ]
  const holes = q.holes.map((p) =>
    p.map((point) => {
      const [x, d] = frame.local(...point)
      return [x, -d]
    })
  )
  elevations(g, { omit, closed: [1, 2, 3, 17, 18, 38, 42, 44, 49], terraces: [50, 52], holes })
  entrance(g)
  holes.forEach((p, i) => court(g, p, i))
  gardens(g)
  for (const [x, z, w, d] of [
    [13.73, -7.208, 14.638, 8.111],
    [29.169, -47.781, 12.57, 5.333],
    [-18.914, -36.171, 8.649, 12.848],
    [89.68, -48.37, 14.177, 8.924],
  ])
    rooftop(g, x, z, w, d)
  waterside(g)
  roundTower(g)
  for (const p of v.gates) gate(g, p, p.x < -6)
  furnish(g)
  g.commit()
}
