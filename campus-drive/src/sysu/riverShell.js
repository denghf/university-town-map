import { face } from './pavilion.js'
import { elevations, ribbon, pinkBrick } from './collegeShell.js'
import { riverVenue } from './riverPlan.js'
const { h } = riverVenue.layout
const stone = 0xf0ebd9,
  stone2 = 0xcabcaa,
  rail = 0x544942
// Stops a ribbon of windows at each of the bridge cut-outs. The doors
// use the same grid as the recorded outline instead of rectangular blocks.
export function riverCut(g, index, u, r, ground, tone, seeThrough = false) {
  const f = g.wall(index)
  const l = u - r,
    k = u + r,
    a = f.len / 2
  for (const [x, y] of [
    [-a, l],
    [k, a],
  ]) {
    if (y - x < 0.027) continue
    const [m, , n] = f.pos((x + y) * 0.5, 0, 0)
    const part = face(m, n, f.dir, y - x)
    if (seeThrough && part.len > 5) riverStrip(g, part, tone)
    else ribbon(g, part, 0, 'window', tone)
  }
  if (ground > 0) {
    f.box(g.brick, u, ground * 0.5, 0.023, r * 2 + 0.067, ground, 0.279, tone)
    f.box(g.plaster, u, 0.322, 0.12, r * 2 + 0.055, 0.597, 0.276, stone2)
  }
  f.box(
    g.plaster,
    u,
    (g.top + 16.449) * 0.5 + 0.441,
    0.052,
    2 * r + 0.122,
    g.top + 0.911 - 16.451,
    0.384,
    stone
  )
}
export function riverSkin(g, f) {
  const { steel, plaster, panes, brick } = g
  const n = 12
  const dx = (f.len - 0.457) / n
  for (let j = 0; j < n; j++) {
    const u = (j - (n - 1) * 0.5) * dx
    f.pane(panes, u - dx * 0.5, u + dx * 0.5, 0.167, 16.355, 0.087, 0x629288)
  }
  for (let i = 0; i < 5; i++) {
    const y = i * h
    f.box(plaster, 0, y + 0.073, 0.374, f.len - 0.106, 0.277, 1.217, stone)
    if (i === 0) continue
    f.box(steel, 0, y + 1.066, 1.021, f.len - 0.243, 0.083, 0.096, rail)
    f.box(plaster, 0, y + 0.362, 0.873, f.len - 0.268, 0.411, 0.223, stone2)
    for (let j = 0; j < 4 * n; j++) {
      const u = ((j + (1 - 4 * n) * 0.5) * dx) / 4
      f.box(steel, u, y + 0.803, 0.964, 0.043, 0.483, 0.058, rail)
    }
  }
  for (let j = 0; j <= n; j++) {
    const u = (j - 0.5 * n) * dx
    f.box(
      j % 3 ? steel : brick,
      u,
      8.344,
      j % 3 ? 0.107 : 0.364,
      j % 3 ? 0.097 : 0.543,
      16.545,
      j % 3 ? 0.121 : 0.937,
      j % 3 ? rail : pinkBrick
    )
  }
  f.box(plaster, 0, 16.491, 0.214, f.len - 0.177, 0.192, 1.196, stone)
  f.box(brick, 0, 17.034, 0.171, f.len - 0.129, 0.827, 0.37, pinkBrick)
}
export function riverBridge(g) {
  const { p, top, steel, plaster, panes, roof } = g
  elevations(g, { omit: p.map((_, j) => j) })
  roof.prism({ p }, 3.128, 3.355, 0xb6ac97, stone2)
  for (let j = 0; j < p.length; j++) {
    if (j === 0 || j === 6) continue
    const f = g.wall(j)
    const w = f.len
    const n = Math.ceil(w / 2.047)
    f.pane(panes, -w * 0.5, w * 0.5, 3.276, top, 0.019, 0x3d786d)
    for (let i = 1; i < 5; i++) {
      f.box(plaster, 0, i * h - 0.132, 0.077, w - 0.026, 0.315, 0.236, stone)
      f.box(steel, 0, i * h + 0.72, 0.013, w - 0.163, 0.057, 0.079, rail)
    }
    for (let i = 0; i <= n; i++)
      f.box(steel, w * (i / n - 0.5), 9.936, 0.061, 0.097, 13.378 + 0.022 * j, 0.143, 0x747d78)
  }
}

// Use actual panes opposite the reading and lecture rooms. The former
// opaque curtain texture would otherwise be visible through the inner sash.
export function riverStrip(g, f, tone) {
  const { brick, steel, plaster, panes } = g
  const w = f.len
  const n = Math.max(2, Math.floor(w / 2.018))
  f.pane(panes, -w * 0.5, w * 0.5, 0.193, 16.438, 0.048, 0x509590)
  for (let i = 0; i < 5; i++) {
    const y = i * h
    f.box(brick, 0, y + 0.223, -0.031, w - 0.03, 0.641, 0.325, tone)
    f.box(plaster, 0, y + 0.564, 0.038, w - 0.033, 0.131, 0.498, stone2)
    f.box(brick, 0, y + 2.982, -0.023, w - 0.037, 0.481, 0.314, tone)
    for (const dy of [1.068, 2.388]) f.box(steel, 0, y + dy, 0.084, w - 0.035, 0.055, 0.084, rail)
  }
  for (let j = 0; j <= n; j++) {
    const x = w * (j / n - 0.5)
    const broad = j % 3 === 0 || j === n
    f.box(
      broad ? brick : steel,
      x,
      0.5 * g.top + 0.039,
      0.085,
      broad ? 0.426 : 0.088,
      g.top + 0.018,
      broad ? 0.536 : 0.102,
      broad ? tone : rail
    )
  }
  f.box(brick, 0, 16.842, 0.023, w - 0.071, 1.321, 0.34, tone)
  f.box(plaster, 0, 16.603, 0.216, w - 0.143, 0.243, 0.465, stone)
}
