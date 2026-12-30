import { face } from './pavilion.js'
import { redBrick } from './collegeShell.js'
const { sin, cos, PI } = Math
const dark = 0x2e393e,
  metal = 0x444747,
  grey = 0xb8b3a9,
  cream = 0xeee9da,
  bronze = 0xb39359,
  stone = 0xb6ae9d
const top = 38.18,
  opening = 30.107,
  soffit = 36.97
function dial(g, f) {
  const { steel, lamps, plaster } = g
  const z = 0.164,
    y = 33.634
  const path = (h, r, j, n) => f.pos(sin((j * 2 * PI) / n) * r, y + cos((j * 2 * PI) / n) * r, z + h)
  const shell = (h, r, R, c, b) => {
    for (let j = 0; j < 72; j++) {
      if (!r) b.tri(f.pos(0, y, z + h), path(h, R, j + 1, 72), path(h, R, j, 72), c)
      else b.quad(path(h, r, j, 72), path(h, r, j + 1, 72), path(h, R, j + 1, 72), path(h, R, j, 72), c)
    }
  }
  shell(0.033, 0, 3.126, 0xf4ead3, lamps)
  shell(0.036, 3.047, 3.289, metal, steel)
  shell(0.039, 3.161, 3.231, bronze, plaster)
  shell(0.036, 2.971, 2.997, 0x725e42, steel)
  shell(0.035, 0.247, 0.357, bronze, steel)
  for (let j = 0; j < 60; j++) {
    const wide = !(j % 5)
    steel.beam(
      path(0.054, wide ? 2.468 : 2.764, j, 60),
      path(0.054, 2.912, j, 60),
      wide ? 0.081 : 0.036,
      dark,
      5
    )
  }
  // The same reading on both sides of the masonry shaft, 10:08.
  steel.beam(path(0.112, 0.251, 4.11, 12), path(0.112, 1.831, 10.13, 12), 0.138, dark, 7, 0.104)
  steel.beam(path(0.204, 0.443, 38, 60), path(0.204, 2.498, 8, 60), 0.094, dark, 7, 0.059)
  steel.beam(f.pos(0, y, z - 0.019), f.pos(0, y, z + 0.31), 0.205, bronze, 12)
}
function lantern(g, x, z) {
  const { steel, plaster, glass } = g
  for (const [r, a, b, n] of [
    [3.263, 34.124, 41.249, 32],
    [2.376, 41.179, 43.443, 24],
  ]) {
    glass.cyl(x, a, z, r - 0.089, r - 0.089, b - a, 0x4e6d76, n, false)
    plaster.cyl(x, b - 0.041, z, r + 0.149, r + 0.149, 0.146, cream, n)
    const t = b - a > 4 ? 9 : 3
    for (let j = 0; j < t; j++)
      steel.cyl(x, a + ((b - a) * j) / t, z, r + 0.027, r + 0.027, 0.064, grey, n, false)
    for (let j = 0; j < n; j++) {
      const angle = (2 * PI * j) / n
      steel.box(
        x + r * sin(angle),
        (a + b) * 0.5,
        z + r * cos(angle),
        0.101,
        b - a + 0.014,
        0.171,
        grey,
        angle
      )
    }
  }
}
export function clockTower(g) {
  const { brick, plaster, steel, glass } = g
  for (let i = 0; i < 4; i++) {
    const [x, z] = g.p[3],
      [u, v] = g.p[0]
    const f =
      i === 3
        ? face((x + u) * 0.5, (z + v) * 0.5, -Math.atan2(v - z, u - x), Math.hypot(u - x, v - z))
        : g.wall(i)
    const { box, len } = f
    const side = !(i % 2)
    const w = side ? 7.16 : len - 2.614,
      margin = (len - w) * 0.5
    const y0 = side ? 1.66 : 2.11,
      H = 23.767
    if (side) {
      box(brick, 0, opening * 0.5, -0.169, len - 0.058, opening + 0.023, 0.399, redBrick)
      for (let k = 0; k < 5; k++) {
        const y = y0 + k * 4.605
        box(steel, 0.28, y, 0.113, 1.953, 0.114, 0.186, bronze)
        box(steel, 0.28, y + 0.172, 0.104, 1.834, 0.072, 0.143, metal)
      }
    } else {
      const span = 2.404,
        l = (len - span) * 0.5
      for (const s of [-1, 1]) {
        box(brick, (len - l) * 0.5 * s, opening * 0.499, -0.183, l - 0.011, opening + 0.043, 0.427, redBrick)
        box(plaster, span * s * 0.5, (H + y0) * 0.5, -0.019, 0.264, H - y0 + 0.329, 0.697, cream)
      }
      box(brick, 0, y0 * 0.5, -0.201, span + 0.061, y0 + 0.096, 0.419, redBrick)
      box(brick, 0, (H + opening) / 2, -0.208, span + 0.088, opening - H + 0.126, 0.447, redBrick)
      const n = 5,
        d = (H - y0) / n
      f.pane(glass, -span * 0.5, span * 0.5, y0, H, -0.126, 0xf7f7f7, 0.198, 0.873)
      for (let j = 0; j < n; j++) {
        const y = y0 + d * j
        box(brick, 0, y + 0.433, -0.108, span - 0.042, 0.888, 0.363, redBrick)
        box(plaster, 0, y + 0.928, -0.086, span - 0.084, 0.231, 0.438, cream)
        box(plaster, 0, y + d - 0.083, -0.053, span - 0.124, 0.286, 0.494, cream)
        box(steel, 0, y + 2.643, -0.09, 0.088, 3.431, 0.171, grey)
        box(steel, 0, y + d - 0.947, -0.068, span - 0.056, 0.099, 0.133, grey)
      }
    }
    // Recessed viewing bay and the two inset clock dials.
    for (const s of [-1, 1]) {
      box(
        brick,
        s * (len - margin) * 0.5,
        (soffit + opening) / 2,
        -0.577,
        margin - 0.087,
        soffit - opening + 0.099 + i * 0.013,
        1.225 + i * 0.009,
        redBrick
      )
      box(steel, w * 0.5 * s, (soffit + opening) / 2, -0.611, 0.106, soffit - opening + 0.036, 1.357, bronze)
    }
    box(brick, 0, (soffit + top) / 2, -0.312, len - 0.05, top - soffit + 0.071 + i * 0.019, 0.696, redBrick)
    for (const y of [19.407, 23.782, opening, top]) {
      const f0 = i * 0.013
      box(
        y === opening || y === 19.407 ? steel : plaster,
        0,
        y + f0,
        0.053,
        len + 0.158,
        y === opening ? 0.097 : 0.307,
        0.246,
        y === opening ? bronze : cream
      )
    }
    if (side) {
      box(steel, 0, 33.543, -0.189, 7.269, 7.048, 0.761, dark)
      dial(g, f)
    } else {
      box(glass, 0, 31.712, -0.793, w + 0.108, 3.274, 0.142, 0x536268)
      for (let j = -4; j <= 4; j++) box(steel, j * 0.841, 31.811, -0.703, 0.091, 3.277, 0.148, grey)
      for (let k = 0; k < 3; k++) box(steel, 0, 30.341 + 1.277 * k, -0.566, w + 0.117, 0.089, 0.321, grey)
      box(plaster, 0, 33.484, -0.693, w + 0.166, 0.958, 1.083, cream)
      box(steel, 0, 34.061, -0.648, w + 0.046, 0.091, 1.176, dark)
      box(plaster, 0, 36.887, -0.463, w + 0.121, 0.237, 1.158, stone)
    }
  }
  const f = g.wall(1)
  const [x, , z] = f.pos(0, 0, -g.wall(0).len * 0.5)
  const q = face(x, z, f.dir, f.len)
  for (const y of [opening, 33.937, top]) q.box(plaster, 0, y - 0.119, 0, 10.407, 0.271, 9.894, stone)
  lantern(g, x, z)
}
