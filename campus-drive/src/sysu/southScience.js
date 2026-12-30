// The east bank of the western creek has three staggered entries.
// Short blank sections between wings are wall openings, not applied decals.
import { frame } from './hallPlan.js'
import { face } from './pavilion.js'
import { redBrick, architect, elevations, rooftop, board, openFrame, ribbon } from './collegeShell.js'
import { southVenue } from './southPlan.js'
import { southernHalls } from './southInterior.js'

const { h } = southVenue.layout
const { abs, min, max, round } = Math
const cream = 0xe8dbbe,
  iron = 0x424448,
  soft = 0xb7bab3,
  cap = 0xdbd3ba,
  pine = 0x2e5950
const origin = frame(-900, -3500, 0)
function section(f, x1, x2) {
  const a = (x1 - f.x) / f.c,
    b = (x2 - f.x) / f.c
  const [x, , z] = f.pos((a + b) * 0.5, 0, 0)
  return face(x, z, f.dir, abs(b - a))
}
function offset(f, u, v, w) {
  const [x, , z] = f.pos(u, 0, v)
  return face(x, z, f.dir, w)
}
function sill(g, f, y, clear, columns) {
  const { plaster, steel, brick, glass, panes } = g
  const { len, box, pane } = f
  const w = len / columns
  if (len < 0.33) return
  const inset = clear ? 0.015 : -0.071,
    tint = clear ? 0xb8d3d0 : 0xabbaba
  const dw = clear ? 0.52 : 0.747
  box(brick, 0, y + 0.402, 0.021, len - 0.036, 0.842, 0.342, redBrick)
  box(plaster, 0, y + 0.854, 0.069, len - 0.021, 0.185, 0.477, cream)
  box(brick, 0, y + h - 0.418, 0.117, len - 0.063, 0.912, 0.45, redBrick)
  box(plaster, 0, y + h - 0.813, 0.183, len - 0.054, 0.167, 0.478, cap)
  if (len < 1.9) {
    box(brick, 0, y + 2.228, 0.024, len - 0.017, 3.756, 0.328, redBrick)
    return
  }
  pane(
    clear ? panes : glass,
    -len * 0.5 + 0.012,
    len * 0.5 - 0.012,
    y + 0.729,
    y + h - 0.738,
    inset,
    tint,
    columns * 0.132,
    0.188,
    0.561,
    0.14
  )
  for (let j = 0; j < columns; j++) {
    const a = j * w - 0.5 * len
    box(steel, a + 0.5 * w, y + 2.208, inset + 0.046, 0.079, 3.154, 0.19, soft)
    box(steel, a + w * 0.5, y + 3.121, 0.087, w - 0.109, 0.073, 0.166, iron)
    box(brick, a + 0.184, y + 2.243, 0.143, j ? min(dw, w * 0.387) : 0.394, 3.408, 0.563, redBrick)
  }
  box(brick, 0.5 * len - 0.206, y + 2.244, 0.113, 0.447, 3.167, 0.67, redBrick)
  if (clear) {
    box(steel, 0, y + 1.166, -0.295, len - 0.163, 0.069, 0.12, iron)
    box(plaster, 0, y + 0.888, -0.241, len - 0.031, 0.206, 0.281, cap)
    for (let i = 0; i < columns; i++)
      box(steel, (i + 0.5 - columns / 2) * w, y + 1.024, -0.296, 0.059, 0.404, 0.08, iron)
  }
}
function portico(g, f, w, letter, kind) {
  const { plaster, steel, brick, lamps } = g
  const { box } = f
  const wing = (f.len - w) / 2
  const r = kind === 'front' ? 2.664 : kind === 'bank' ? 1.115 : 1.84
  for (const s of [-1, 1]) {
    const a = (w + wing) * s * 0.5
    const part = offset(f, a, 0.008, wing)
    sill(g, part, 0, kind === 'bank' || kind === 'front', max(1, round(wing / 2.81)))
    box(plaster, s * (w * 0.5 + 0.223), 2.002, 0.019, 0.463, 4.13, 0.851, cap)
  }
  box(brick, 0, 3.988, 0.072, w + 0.074, 1.428, 0.533, redBrick)
  openFrame(g, f, w, 3.184, 0.077)
  box(steel, 0, 3.841, r * 0.5, w + 3.105, 0.264, r + 0.442, iron)
  box(plaster, 0, 4.036, r * 0.5, w + 3.417, 0.199, r + 0.553, cream)
  for (const side of [-1, 1]) {
    box(lamps, 1.316 * side, 3.689, r * 0.5, 0.167, 0.062, r - 0.192, 0xffdaac)
    box(steel, (w * 0.5 + 0.911) * side, 3.699, r * 0.47, 0.065, 0.216, r + 0.114, 0x704d35)
  }
  const title =
    kind === 'bank'
      ? '水岸门'
      : kind === 'front'
        ? '筱园 4 号　' + letter + ' 座'
        : kind === 'side'
          ? '南实验楼 B 座'
          : letter + ' 庭院'
  const subtitle = kind === 'bank' ? 'RIVERSIDE' : kind === 'court' ? 'COURTYARD' : 'SOUTH SCIENCE BUILDING'
  board(g, offset(f, 0, r + 0.274, w + 2.611), title, 3.968, 0.012, w + 2.661, 0.787, subtitle, pine)
}

// A tall brick lantern over the river entrance. It is open above the
// roof line and framed with a second set of stone returns and steel bars.
function entrance(g, edge, letter) {
  const { brick, plaster, steel, glass, roof, top, step } = g
  const f = g.wall(edge)
  portico(g, f, 3.328, letter, 'front')
  const { box, pane } = f
  const w = f.len * 0.5
  pane(glass, -w + 0.06, w - 0.06, step - 0.133, top + 0.241, -0.279, 0xb0c9cd, 0.491, 0.67, 0.193, 0.18)
  for (let j = 1; j < 5; j++) {
    const y = step * j
    box(brick, 0, y + 0.252, -0.115, f.len - 0.053, 0.672, 0.564, redBrick)
    box(plaster, 0, y + 0.618, -0.021, f.len - 0.092, 0.152, 0.644, cream)
    box(steel, 0, y + 3.461, -0.123, f.len - 0.375, 0.102, 0.354, iron)
    for (let k = -4; k <= 4; k++) box(steel, k * 1.011, y + 2.457, -0.138, 0.086, 3.747, 0.332, iron)
  }
  for (const s of [-1, 1]) {
    box(brick, s * (w - 0.691), 12.473, 0.196, 1.446, 25.02, 0.892, redBrick)
    box(plaster, s * (w - 0.652), 0.437, 0.237, 1.582, 0.849, 1.006, cap)
    box(brick, s * (w - 1.788), 13.831, 0.123, 0.525, 18.868, 0.813, redBrick)
    box(plaster, s * (w - 1.78), 4.785, 0.166, 0.688, 0.362, 0.892, cream)
    for (let j = 1; j <= 4; j++)
      box(plaster, s * (w - 0.206), j * step + 0.296, 0.626, 0.266, 0.929, 0.211, cream)
  }
  for (const v of [-0.319, -6.51]) {
    box(brick, 0, top + 0.596, v, f.len - 0.234, 1.13, 0.62, redBrick)
    box(brick, 0, top + 4.609, v, f.len - 0.062, 1.481, 0.845, redBrick)
    box(plaster, 0, top + 5.39, v, f.len + 0.216, 0.238, 1.017, cream)
    for (const s of [-1, 1]) {
      box(brick, s * 4.538, top + 2.281, v, 1.448, 4.541, 0.808, redBrick)
      box(plaster, s * 4.534, top + 3.817, v, 1.623, 0.247, 0.96, cap)
    }
    box(steel, 0, top + 1.611, v + 0.154, 8.736, 0.07, 0.088, iron)
    for (let j = -4; j <= 4; j++) box(steel, j * 0.867, top + 1.337, v + 0.16, 0.043, 0.595, 0.046, iron)
  }
  for (const s of [-1, 1]) {
    box(brick, s * 4.744, top + 4.641, -3.498, 0.861, 1.504, 6.293, redBrick)
    box(plaster, s * 4.743, top + 5.396, -3.502, 0.933, 0.227, 6.407, cream)
  }
  box(roof, 0, top + 5.032, -3.502, 9.338, 0.197, 6.387, 0xc3ae90)
  // Room blocks are distinguished by the main letter on the high lintel.
  box(steel, 0, top + 4.591, 0.138, 4.341, 1.113, 0.106, 0x613f36)
  g.tag('南实验楼　' + letter, ...f.pos(0, top + 4.598, 0.1935), 4.114, 1.038, f.dir, { color: '#ffe4af' })
}
function junction(g, edge, lo, hi, end = false) {
  const f = g.wall(edge)
  const a = f.x - abs((f.c * f.len) / 2),
    b = f.x + abs((f.c * f.len) / 2)
  for (const [x1, x2] of [
    [a, lo],
    [hi, b],
  ]) {
    if (x2 - x1 < 0.14) continue
    if (!end || x1 > lo) {
      ribbon(g, section(f, x1, x2), 0, 'window', redBrick)
      continue
    }
    for (const [x, z] of [
      [x1, -9.833],
      [9.81, x2],
    ])
      ribbon(g, section(f, x, z), 0, 'window', redBrick)
    const t = section(f, -9.833, 9.81)
    for (let j = 0; j < 5; j++) sill(g, t, h * j, j === 3, 6)
    t.box(g.brick, 0, g.top + 0.486, 0.063, t.len - 0.014, 1.093, 0.462, redBrick)
    t.box(g.plaster, 0, g.top + 0.031, 0.104, t.len - 0.136, 0.229, 0.616, cream)
  }
}
function backDoor(g, edge, letter) {
  const f = g.wall(edge)
  const water = letter === 'C'
  if (water) {
    for (const [a, b] of [
      [-90.72, -69.845],
      [-55.072, -24.63],
    ])
      sill(g, section(f, a, b), 0, false, round((b - a) / 3.76))
    const t = section(f, -69.845, -55.072)
    portico(g, offset(t, (-62.554 - t.x) / t.c, 0, t.len - 0.273), 2.727, letter, 'bank')
  } else portico(g, f, 3.083, letter, 'side')
}
function passage(g, j) {
  const letter = j === 5 ? 'AB' : 'BC'
  elevations(g, { omit: [0, 1, 3], curtainWall: [2] })
  const f = g.wall(0),
    w = 10.112
  portico(g, offset(f, 0, 0.035, w), 2.527, letter, 'court')
  for (const s of [-1, 1]) sill(g, offset(f, s * (f.len + w) * 0.25, 0.167, (f.len - w) * 0.5), 0, false, 2)
  for (let i = 1; i < 5; i++) sill(g, f, h * i, true, 7)
  f.box(g.brick, 0, g.top + 0.471, 0.046, f.len - 0.026, 1.152, 0.467, redBrick)
  f.box(g.plaster, 0, g.top - 0.023, 0.092, f.len - 0.094, 0.21, 0.534, cream)
  f.box(g.steel, 0, 4.773, 0.29, f.len - 0.21, 0.299, 0.132, pine)
  for (const s of [-1, 1]) {
    const x = s * (f.len * 0.5 - 0.336)
    f.box(g.brick, x, 11.625, 0.314, 0.586, 23.221, 0.658, redBrick)
    for (let i = 0; i < 6; i++) f.box(g.plaster, x, 0.27 + i * h, 0.349, 0.729, 0.236, 0.777, cap)
  }
}

function upperWindows(g, letter) {
  const east = letter === 'A'
  const f = g.wall(east ? 17 : 14)
  const t = east ? f : section(f, -55.1, -26.65)
  if (!east) {
    const a = f.x - abs((f.c * f.len) / 2),
      b = f.x + abs((f.c * f.len) / 2)
    for (const [x, u] of [
      [a, -55.1],
      [-26.65, b],
    ])
      ribbon(g, section(f, x, u), 1, 'window', redBrick)
  }
  for (let i = east ? 0 : 1; i < 5; i++) sill(g, t, h * i, true, east ? 5 : 9)
  t.box(g.brick, 0, g.top + 0.403, 0.041, t.len - 0.079, 0.961, 0.348, redBrick)
  t.box(g.plaster, 0, g.top + 0.03, 0.089, t.len - 0.122, 0.196, 0.495, cream)
}
function roofs(g, id) {
  const { steel, plaster, top } = g
  const rows = {
    4: [[-16.474, 51.217, 7.719, 9.625]],
    5: [[36.562, 9.916, 7.749, 9.673]],
    6: [
      [43.657, -10.558, 10.017, 8.211],
      [59.097, -10.113, 8.043, 6.978],
    ],
    7: [
      [-7.443, 30.69, 9.317, 7.088],
      [24.761, 31.53, 9.264, 8.553],
    ],
    8: [
      [-60.627, 72.188, 10.018, 8.247],
      [-29.316, 73.105, 9.527, 7.662],
    ],
  }
  for (const [x, z, w, d] of rows[id]) {
    rooftop(g, x, z, w, d, 2.303)
    for (let j = 0; j < 3; j++) {
      const u = x + (j - 1) * 1.921
      plaster.cyl(u, top + 2.067, z, 0.624, 0.701, 1.144, 0xb6b4a4, 12)
      steel.cyl(u, top + 3.107, z, 0.537, 0.611, 0.421, iron, 12)
      steel.cyl(u, top + 3.512, z, 0.743, 0.423, 0.193, 0x888784, 12)
    }
  }
}
const forms = {
  6: { omit: [5, 10, 17], terraces: [0, 8], closed: [2, 4, 6], curtainWall: [18] },
  7: { omit: [4, 11, 16], lift: { 2: 1 }, terraces: [8, 14], closed: [6, 9, 10, 12], curtainWall: [19] },
  8: { omit: [2, 9, 14], terraces: [5, 12], closed: [4, 8, 10], curtainWall: [0] },
}
export function southScience(kit, q) {
  const j = Number(q.id) - 1388478300
  if (!Number.isInteger(j) || j < 4 || j > 8) return false
  const g = architect(kit, q, origin, q.name || '筱园4号 · ' + (j === 4 ? 'BC' : 'AB') + ' 连接楼')
  if (j < 6) passage(g, j)
  else {
    const letter = 'ABC'[j - 6]
    elevations(g, { ...forms[j], tone: redBrick })
    entrance(g, [5, 11, 9][j - 6], letter)
    if (j !== 7) upperWindows(g, letter)
    if (j === 6) junction(g, 10, 27.84, 45.16)
    if (j === 7) {
      junction(g, 4, 27.92, 45.24, true)
      junction(g, 16, -25.22, -7.97)
      backDoor(g, 2, 'B')
    }
    if (j === 8) {
      junction(g, 2, -25.15, -7.9)
      backDoor(g, 14, 'C')
    }
  }
  roofs(g, j)
  if (j === 5) southernHalls(g)
  g.commit()
  return true
}
