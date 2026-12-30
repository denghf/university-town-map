import { ribbon, board, redBrick, openFrame } from './collegeShell.js'
import { geoWing } from './geoWingPlan.js'
const { ceil } = Math
const { ground: level } = geoWing
const ivory = 0xebe6da,
  grey = 0xb4b1a7,
  steel = 0x4f585a,
  bronze = 0x846754,
  green = 0x2a5347
function windows(g, f, first, balcony) {
  const { len: w } = f
  const n = ceil(w / 2.113),
    dx = w / n
  const start = level(first)
  f.pane(g.panes, -w * 0.5, w * 0.5, start + 0.266, g.top - 0.115, -0.086, 0x5b9d9e)
  for (let k = first; k < 5; k++) {
    const y = level(k),
      top = level(k + 1)
    f.box(g.brick, 0, y + 0.466, 0.027, w - 0.046, 0.982, 0.353, redBrick)
    f.box(g.plaster, 0, y + 1, 0.084, w - 0.043, 0.159, 0.487, ivory)
    f.box(g.brick, 0, top - 0.463, 0.039, w - 0.07, 0.968, 0.29, redBrick)
    f.box(g.steel, 0, top - 1.579, -0.021, w - 0.514, 0.091, 0.141, grey)
    f.box(g.plaster, 0, y + 1.127, 0.172, w - 0.046, 0.087, 0.446, grey)
    if (balcony && k > 0) {
      f.box(g.plaster, 0, y + 0.076, 0.661, w - 0.049, 0.214, 1.732, ivory)
      for (let i = 0; i < n; i++)
        f.box(g.steel, (i - (n - 1) * 0.5) * dx, y + 0.686, 1.426, 0.069, 1.026, 0.076, steel)
      f.box(g.steel, 0, y + 1.202, 1.438, w - 0.062, 0.095, 0.117, green)
      f.box(g.plaster, 0, y + 0.574, 1.417, w - 0.065, 0.618, 0.191, grey)
    }
  }
  for (let j = 0; j <= n; j++) {
    const p = j === 0 || j === n || j % 3 === 0
    const u = (j - n / 2) * dx
    f.box(
      p ? g.brick : g.steel,
      u,
      (g.top + start) * 0.5,
      p ? 0.071 : -0.069,
      p ? 0.518 : 0.109,
      g.top - start - 0.147,
      p ? 0.756 : 0.179,
      p ? redBrick : steel
    )
  }
  f.box(g.plaster, 0, g.top - 0.179, 0.247, w - 0.054, 0.248, 1.139, ivory)
  f.box(g.brick, 0, g.top + 0.374, 0.073, w - 0.087, 1.082, 0.337, redBrick)
}

function gate(g, f, letter) {
  const { box, len } = f
  ribbon(g, f, 1, 'window', redBrick)
  const half = 2.308,
    a = (len * 0.5 - half) * 0.5
  for (const s of [-1, 1]) {
    box(g.brick, s * (half + a), 2.412, -0.095, a * 2, 4.906, 0.657, redBrick)
    box(g.plaster, s * (half + 0.404), 1.868, 0.081, 0.602, 3.943, 1.081, ivory)
    box(g.steel, s * (half + 0.404), 0.536, 0.094, 0.701, 0.982, 1.134, bronze)
  }
  box(g.brick, 0, 4.151, -0.088, 5.514, 1.697, 0.684, redBrick)
  openFrame(g, f, 4.386, 3.266, 0.129)
  box(g.steel, 0, 3.614, 1.183, 7.024, 0.354, 2.788, steel)
  box(g.plaster, 0, 3.424, 1.262, 6.885, 0.154, 2.554, grey)
  box(g.lamps, 0, 3.372, 2.215, 5.871, 0.112, 0.154, 0xfcdd9c)
  board(g, f, '樱园4号　' + letter + ' 座', 4.443, 0.287, 5.238, 1.095, 'SCHOOL OF GEOGRAPHY', green)
}

export function geoEnvelope(g, n) {
  if (n === 1) {
    gate(g, g.wall(18), 'C')
    for (const i of [0, 9, 24]) windows(g, g.wall(i), 0, i === 24)
    return
  }
  if (n === 2) {
    gate(g, g.wall(6), 'B')
    for (const i of [5, 18]) windows(g, g.wall(i), 0, i === 18)
    return
  }
  windows(g, g.wall(6), 2, false)
  windows(g, g.wall(26), 0, true)
  // The short covered link to the clock sits a storey above the ground.
  for (const i of [27, 28]) {
    const f = g.wall(i)
    const { box, len } = f
    box(g.brick, 0, 2.433, 0.009, len + 0.027, 4.898, 0.384, redBrick)
    box(g.plaster, 0, 4.872, -0.094, len - 0.051, 0.383, 0.68, grey)
    box(g.plaster, 0, 0.386, 0.004, len - 0.023, 0.774, 0.534, grey)
    box(g.brick, 0, 9.284, -0.067, len - 0.041, 0.938, 0.446, redBrick)
    ribbon(g, f, 2, 'window', redBrick)
  }
}
