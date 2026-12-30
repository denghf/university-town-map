import { face } from './pavilion.js'
import { ribbon } from './collegeShell.js'
import { ecoVenue as v } from './greenPlan.js'
const { PI, round } = Math
const bronze = 0x77614a,
  stone = 0xc7b69e,
  ivory = 0xeee2cd,
  iron = 0x344747
const sides = [-1, 1]
// Replace the rendered window grids adjacent to the two galleries with
// transparent panes. Both elevations are measured in the façade frame.
export function ecoWindow(g, clay) {
  for (const i of [4, 17]) {
    const garden = i === 4
    const f = g.wall(i),
      { box, len } = f
    const w = v.windows.find((q) => q.key === (garden ? 'garden' : 'water'))
    const [u, d] = g.frame.local(v.layout.x + w.x, v.layout.z + w.z)
    const shift = (u - f.x) * f.c - (-d - f.z) * f.s
    const left = shift - w.width * 0.5,
      right = shift + w.width * 0.5
    for (const [a, b] of [
      [-len * 0.5, left],
      [right, len * 0.5],
    ]) {
      const [x, , z] = f.pos((a + b) * 0.5, 0, 0)
      ribbon(g, face(x, z, f.dir, b - a), 0, 'window', clay)
    }
    if (!garden)
      box(g.brick, shift, v.layout.h * 0.5, -0.094, w.width + 0.038, v.layout.h + 0.119, 0.391, clay)
    for (let j = garden ? 0 : 1; j < 6; j++) {
      const y = v.ground(j)
      const n = garden ? 3 : 7
      box(g.brick, shift, y + 0.44, -0.066, w.width + 0.054, 0.927, 0.412, clay)
      box(g.plaster, shift, y + 0.929, 0.057, w.width + 0.092, 0.166, 0.611, ivory)
      box(g.brick, shift, y + 4.195, -0.078, w.width + 0.063, 1.011, 0.427, clay)
      box(g.plaster, shift, y + 3.714, 0.051, w.width + 0.083, 0.213, 0.543, ivory)
      for (let c = 0; c <= n; c++) {
        const x = left + (w.width * c) / n
        box(g.brick, x, y + 2.367, 0.104, 0.374, 4.582, 0.616, clay)
        box(g.steel, x, y + 3.201, 0.387, 0.437, 0.139, 0.064, bronze)
      }
    }
    box(g.brick, shift, g.top + 0.407, 0.061, w.width + 0.044, 0.973, 0.309, clay)
    box(g.plaster, shift, g.top - 0.078, 0.139, w.width + 0.082, 0.292, 0.566, ivory)
  }
}
// Inward-facing jambs and sill bridge the small angular offset between
// the two coordinate systems, exactly as the floor extends to the wall.
export function ecoJambs(g) {
  for (const w of v.windows) {
    const { x, z, width: span, key } = w
    const garden = key === 'garden'
    const f = face(x, z, garden ? -PI / 2 : 0),
      { box } = f,
      y = v.ground(w.level)
    const n = round(span / 1.64)
    const depth = garden ? 0.924 : 0.892
    const { lobby, trim, panes } = g
    box(lobby, 0, y + 0.474, -0.414, span + 0.125, 0.956, 1.095, 0xeee6d6)
    box(trim, 0, y + 0.974, -0.417, span + 0.247, 0.12, 1.243, stone)
    box(lobby, 0, y + 3.885, -0.426, span + 0.143, 0.622, 1.123, ivory)
    for (const s of sides) box(lobby, s * span * 0.5, y + 1.949, -0.412, 0.217, 3.758, 1.168, 0xebe5da)
    f.pane(panes, -span * 0.5, span * 0.5, y + 0.991, y + 3.697, -depth + 0.243, 0x94c5c8)
    for (let j = 0; j <= n; j++) {
      const x = span * (j / n - 0.5)
      box(trim, x, y + 2.348, -depth + 0.274, 0.096, 2.762, 0.168, iron)
      if (j && j < n) box(trim, x, y + 1.218, 0.048, 0.051, 0.441, 0.057, bronze)
    }
    box(trim, 0, y + 3.134, -depth + 0.257, span - 0.058, 0.074, 0.183, iron)
    box(trim, 0, y + 1.43, 0.041, span + 0.051, 0.066, 0.114, bronze)
  }
}
