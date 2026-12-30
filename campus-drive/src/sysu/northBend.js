// The round river-facing end uses the actual 13 chords. Every reveal lies
// on the same radial line as the return above and below it.
import { face } from './pavilion.js'
import * as T from 'three'
const { hypot, atan2, PI } = Math
const pale = 0xe8dbc2,
  edge = 0xa6937e,
  frame = 0x334448,
  grey = 0xa69a86
const tone = new T.Color(1.318, 1.478, 1.534)
export function roundReturn(g, plan, p, h) {
  const { plaster, brick, metal, windows, panes } = g
  const [cx, d] = plan.local(-896.42, -3784.81)
  const radial = p.slice(7, 21).map(([u, v]) => {
    const r = hypot(u - cx, v + d)
    return { u, v, s: (u - cx) / r, c: (v + d) / r }
  })
  const at = ({ u, v, s, c }, H, t) => [u + s * t, H, v + c * t]
  for (let i = 1; i < radial.length; i++) {
    const a = radial[i - 1],
      b = radial[i]
    const span = hypot(b.u - a.u, b.v - a.v)
    const f = face((a.u + b.u) / 2, (a.v + b.v) / 2, -atan2(b.v - a.v, b.u - a.u), span)
    function band(m, l, r, v, w, c) {
      const len = span / 4.56
      m.quad(at(a, l, w), at(b, l, w), at(b, r, w), at(a, r, w), c, len, (r - l) * 0.238, i * len)
      m.quad(at(a, l, v), at(b, l, v), at(b, l, w), at(a, l, w), c)
      m.quad(at(a, r, w), at(b, r, w), at(b, r, v), at(a, r, v), c)
      // The adjacent straight elevations already close both returns.
    }
    band(brick, 0.017, h + 0.142, -0.131, 0.069, tone)
    band(plaster, 0.043, 0.442, 0.037, 0.261, grey)
    band(plaster, h - 0.52, h - 0.392, 0.033, 0.166, edge)
    band(plaster, h - 0.25, h + 0.218, -0.067, 0.283, pale)
    for (let k = 1; k < 4; k++) {
      const y = h * k
      band(brick, y + 0.112, y + 1.046, -0.103, 0.067, tone)
      band(plaster, y + 0.924, y + 1.142, -0.114, 0.253, pale)
      band(brick, y + 3.665, y + h + 0.184, -0.124, 0.061, tone)
      band(plaster, y + 3.559, y + 3.785, -0.081, 0.172, pale)
      if (i > 4 && i < 10) f.pane(panes, -span * 0.5, span * 0.5, y + 1.06, y + 3.637, 0.007, 0x79b5bd)
      else
        f.pane(
          windows,
          -span * 0.5,
          span * 0.5,
          y + 1.074,
          y + 3.629,
          0.007,
          0xf6fcff,
          0.125,
          0.125,
          0,
          k * 0.125
        )
      f.box(metal, 0.041, y + 3.026, 0.069, span - 0.013, 0.073, 0.129, frame)
      f.box(metal, 0.032, y + 2.274, 0.064, 0.047, 2.535, 0.124, frame)
      const R = atan2(a.s, a.c)
      metal.box(...at(a, y + 2.433, 0.044), 0.102, 2.821, 0.219, frame, R)
      if ((i + 1) % 3 === 0) {
        brick.box(...at(a, y + 2.158, 0.111), 0.412, 3.754, 0.563, tone, R)
        plaster.box(...at(a, y + 3.798, 0.119), 0.487, 0.206, 0.612, pale, R)
      }
    }
    band(brick, 4 * h + 0.064, 4 * h + 0.934, -0.147, 0.044, tone)
    band(plaster, 4 * h + 0.794, 4 * h + 0.979, -0.164, 0.274, pale)
    if (i % 3 === 0) {
      const alpha = atan2(a.s, a.c)
      metal.box(...at(a, 2.563, 0.08), 0.279, 0.649, 0.212, frame, alpha)
      g.lamps.box(...at(a, 2.567, 0.172), 0.195, 0.417, 0.141, 0xffebae, alpha)
    }
  }
}
// The public corridor widens to meet the west window. The void between
// the straight wall and the segmented façade gets a deep sill and head.
export function bendViews(g, v) {
  for (const w of v.windows.filter((q) => q.key === 'bend')) {
    const y = w.level * v.layout.h
    const f = face(w.x, w.z, PI * 0.5)
    f.box(g.lobby, 0, y + 0.493, -0.349, w.width + 0.143, 0.964, 0.894, pale)
    f.box(g.trim, 0, y + 0.982, -0.33, w.width + 0.237, 0.117, 0.984, edge)
    f.box(g.lobby, 0, y + 3.509, -0.347, w.width + 0.149, 0.482, 0.903, pale)
    for (const s of [-1, 1]) {
      f.box(g.lobby, s * w.width * 0.5, y + 1.917, -0.351, 0.172, 3.487, 0.944, pale)
    }
    for (let i = -2; i <= 2; i++) f.box(g.trim, i * 1.146, y + 1.213, -0.058, 0.053, 0.512, 0.056, frame)
    f.box(g.trim, 0, y + 1.476, -0.053, w.width - 0.022, 0.068, 0.131, grey)
  }
}
