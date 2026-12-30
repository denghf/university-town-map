// Raised public teaching models. Each one is constructed on the same
// 6.7 metre bench, with an original profile, relief and miniature canopy.
import { face } from './pavilion.js'
import { board } from './collegeShell.js'
import { themes } from './ecoPanels.js'
import { random } from '../geometry.js'
const { sin, cos, PI } = Math
const ivory = 0xe8ddc2,
  bronze = 0x996e48,
  teal = 0x25504a,
  water = 0x549bb4
const sides = [-1, 1]
function table(g, b, k, y) {
  const { x, z, w, d } = b
  const { joinery, trim, lamps, fittings } = g
  const left = x < 9,
    rnd = random(k * 759 + (left ? 311 : 419))
  const f = face(x, z, left ? 0 : PI),
    { box, pos } = f
  box(joinery, 0, y + 0.416, 0, w - 0.594, 0.792, d - 0.332, teal)
  box(trim, 0, y + 0.098, 0, w - 0.407, 0.149, d - 0.212, bronze)
  box(trim, 0, y + 0.815, 0, w, 0.112, d, bronze)
  box(joinery, 0, y + 0.894, 0, w - 0.104, 0.111, d - 0.192, k === 2 || k === 5 ? 0x95ae67 : water)
  for (const s of sides) {
    box(trim, 0, y + 0.941, s * 0.997, w - 0.052, 0.124, 0.073, ivory)
    box(lamps, 0, y + 0.721, s * 0.943, w - 0.629, 0.059, 0.089, 0xffe3ad)
    box(trim, 0, y + 4.048, s * 0.553, w - 0.434, 0.158, 0.18, teal)
    box(lamps, 0, y + 3.967, s * 0.557, w - 0.477, 0.126, 0.154, 0xfff6db)
  }
  board(
    g,
    face(x, z + 0.939, 0),
    themes[k],
    y + 0.469,
    0.006,
    2.994,
    0.382,
    'ENVIRONMENTAL SCIENCE   /   MODEL STUDY',
    teal
  )
  const layers = [0x487c59, 0x6b984f, 0x7c9950, 0x98aa79]
  function tree(t, p, h) {
    const a = 0.1 + rnd() * 0.26
    fittings.cyl(...pos(t, h, p), 0.023, 0.016, a, 0x835840, 5)
    const r = 0.066 + a * 0.156
    joinery.cyl(
      ...pos(t, h + a - 0.051, p),
      r,
      r * 0.531,
      0.143 + rnd() * 0.149 + 0.011 * sin(4 * t),
      layers[Math.floor(rnd() * 4)],
      7
    )
  }
  for (let i = 0; i < 24; i++) {
    const t = (i - 11.5) * 0.266
    if (k === 2 || k === 5) {
      for (const s of sides) {
        if ((k === 5 && s === 1 && i % 6 < 4) || (k === 2 && s === -1 && i % 4 === 0)) {
          const h = 0.174 + rnd() * 0.491
          box(joinery, t, y + 0.928 + h * 0.5, 0.626 * s, 0.206, h, 0.483, ivory)
          box(trim, t, y + 0.933 + h, 0.626 * s, 0.223, 0.068, 0.532, 0xc9754f)
        } else tree(t, s * (0.47 + 0.234 * rnd()), y + 0.942)
      }
      if (k === 5) box(trim, t, y + 0.954, 0, 0.244, 0.046, 0.527, 0xbcb69d)
    } else {
      const bank = 0.273 * sin(0.462 * i + (left ? 0 : 2.237))
      for (const s of sides) {
        const w = 0.545 - bank * s + (k === 4 ? s * 0.228 : 0)
        if (w < 0.117) continue
        const v = s * (0.946 - 0.5 * w)
        const h = k === 4 ? 0.078 : 0.107 + 0.071 * rnd()
        box(joinery, t, y + 0.931 + 0.5 * h, v, 0.265, h, w, k === 4 ? 0xe6be82 : 0xaec16f)
        if (w > 0.36 && k !== 4 && rnd() > 0.33) tree(t, v, y + 0.925 + h)
        if (k === 3 && w > 0.193) {
          for (let m = 0; m < 3; m++) {
            fittings.cyl(
              ...pos(t + (m - 1) * 0.083, y + 0.936, s * (0.932 - w)),
              0.022,
              0.012,
              0.227 + rnd() * 0.195,
              0x71813e,
              5
            )
          }
        }
      }
    }
  }
  if (k === 1) {
    for (const x of [-1.224, 1.438]) {
      for (const j of sides) box(trim, x, y + 1.117, 0.814 * j, 0.143, 0.352, 0.124, 0x97674a)
      box(joinery, x, y + 1.275, 0, 0.291, 0.089, 1.928, ivory)
      for (const s of sides) box(trim, x + s * 0.128, y + 1.329, 0, 0.029, 0.053, 1.882, 0xc04c2f)
    }
  } else if (k === 2) {
    for (const x of [-2.876, -1.229, 0.253, 1.882, 2.691]) {
      const h = y + 1.321 + 0.111 * sin(x * 3.451)
      box(trim, x, (h + y + 0.943) * 0.5, 0, 0.026, h - y - 0.934, 0.025, bronze)
      box(fittings, x, h, 0, 0.565, 0.039, 0.039, 0x368dae)
      for (const s of sides)
        fittings.beam(
          pos(x + 0.261, h, 0),
          pos(x + 0.102, h + 0.084 * s, 0),
          s > 0 ? 0.021 : 0.017,
          0x347493,
          5
        )
    }
  } else if (k === 4) {
    for (let i = 0; i < 15; i++) {
      const t = i * 0.427 - 2.899
      box(lamps, t, y + 0.977, 0.158 + 0.276 * cos(t * 1.597), 0.359, 0.074, 0.057, 0xd0e7e9)
    }
  }
}
export function exhibits(g, v, objects) {
  const { trim, lobby, lamps } = g
  for (const { name, k } of v.layout.galleries) {
    const y = v.ground(k)
    for (const b of objects[k]) if (b.type === 'display') table(g, b, k, y)
    const f = face(-3.745, -5.801, PI / 2)
    board(g, f, name, y + 2.374, 0.177, 4.718, 1.137, 'SCHOOL OF ENVIRONMENTAL SCIENCE AND ENGINEERING', teal)
    f.box(trim, 0, y + 2.35, -0.028, 4.93, 1.291, 0.343, bronze)
    for (const [i, u] of [1.629, 9.248, 16.862].entries()) {
      const side = face(u, -0.864, PI)
      side.box(trim, 0, y + 2.198, 0.099, 5.158, 2.937, 0.156, teal)
      side.box(lobby, 0, y + 2.198, 0.164, 5.076, 2.844, 0.088, ivory)
      g.project(side, i === 1 ? k : (k + i + 1) % 6, y + 2.198, 0.21, 4.801)
      side.box(trim, 0, y + 3.821, 0.189, 4.662, 0.106, 0.314, bronze)
      side.box(lamps, 0, y + 3.76, 0.259, 4.616, 0.066, 0.117, 0xffe4c2)
    }
  }
}
