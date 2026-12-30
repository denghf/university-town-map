// Eight additional U-shaped stairs serve the centre and east landings.
// One walk datum per 12 treads, with continuous frame beams under the flights.
import { turn, levelHeight as H } from './studyLayout.js'
const { start, stop, n, half } = turn
const dd = (start - stop) / n,
  dh = H / 2 / n
const ivory = 0xe1d7bf,
  jade = 0x275246,
  silver = 0x858d89
export const opening = (x, z) => [
  [x - 2.147, z + 0.295],
  [x + 2.147, z + 0.295],
  [x + 2.147, z + start],
  [x - 2.147, z + start],
]
export function stairStack(b, o, x) {
  const { z } = b,
    { plate, band, iron, stone, light, kit } = o
  // Two wall returns and a tiled half-landing at each floor.
  for (const s of [-1, 1]) {
    const u = x + 2.233 * s
    if (x === b.middle) continue
    plate.box(u, 10.203, z + 3.468, 0.164, 20.354, 6.371, ivory)
  }
  for (let level = 0; level < 5; level++) {
    const y = level * H + 0.07
    if (level < 4) {
      plate.box(x, y + H * 0.5 - 0.127, z + 1.237, 4.369, 0.254, 2.19, ivory)
      light.box(x, y + 3.763, z + 4.513, 0.199, 0.358, 1.837, 0xffedbb)
      for (const s of [-1, 1]) {
        const X = x + s * half,
          d = (v) => z + (s === -1 ? start : stop) + s * v
        const Y = s < 0 ? y : y + H * 0.5
        // Tessellate each side against the sloping soffit. A single
        // triangulation of all the collinear noses can produce slivers.
        const side = (v, i, h) => [X + s * v * 1.054, Y + h, d(i * dd)]
        const mat = s < 0 ? 0xd9cfc0 : 0xe4d6b8
        for (let i = 0; i < n; i++) {
          const h = i * dh
          const p = (k, v, y) => side(k, i + v, y + h)
          plate.quad(p(-1, 0, dh), p(-1, 1, dh), p(1, 1, dh), p(1, 0, dh), mat)
          plate.quad(p(-1, 0, 0), p(-1, 0, dh), p(1, 0, dh), p(1, 0, 0), mat)
          plate.quad(p(-1, 0, -0.247), p(1, 0, -0.247), p(1, 1, dh - 0.247), p(-1, 1, dh - 0.247), ivory)
          if (!i) plate.quad(p(-1, 0, -0.247), p(-1, 0, 0), p(1, 0, 0), p(1, 0, -0.247), mat)
          if (i === n - 1)
            plate.quad(p(-1, 1, dh), p(-1, 1, dh - 0.247), p(1, 1, dh - 0.247), p(1, 1, dh), mat)
          for (const t of [-1, 1]) {
            const a = p(t, 0, -0.247),
              b = p(t, 0, 0),
              c = p(t, 0, dh),
              d = p(t, 1, dh),
              e = p(t, 1, dh - 0.247)
            plate.quad(...(t > 0 ? [a, b, d, e] : [a, e, d, b]), mat)
            plate.tri(b, t > 0 ? c : d, t > 0 ? d : c, mat)
          }
        }
        for (let i = 0; i < n; i++) {
          const h = Y + dh * (i + 1)
          iron.box(X, h + 0.006, d(i * dd + 0.032), 2.014, 0.016, 0.057, 0xac9164)
          if (i % 4 === 0)
            light.box(X + s * 0.837, h - 0.087, d(i * dd - 0.001), 0.216, 0.041, 0.021, 0xffedbb)
        }
        for (const j of [-1, 1]) {
          const u = X + j * 0.999
          for (let i = 0; i <= n; i += 2)
            stone.cyl(
              u,
              Y + i * dh - 0.043,
              d(i * dd + (i === n ? -0.054 : 0.071)),
              0.036,
              0.036,
              1.147,
              silver,
              8
            )
          for (const m of [0.524, 1.091])
            stone.beam(
              [u, Y + m, d(0.013)],
              [u, Y + H * 0.5 + m, d(n * dd - 0.011)],
              m < 0.8 ? 0.027 : 0.046,
              0x677875,
              8
            )
        }
      }
    }
    const d = z + start
    const title = b.label + ' 座 ' + (x === b.tower ? '东' : '中') + '梯　' + (level + 1) + 'F'
    band.box(x, y + 3.012, d + 0.552, 3.347, 0.673, 0.109, jade)
    for (const s of [-1, 1]) iron.box(x + s * 1.281, y + 3.534, d + 0.55, 0.058, 0.641, 0.051, 0x6e7871)
    for (const s of [-1, 1]) iron.box(x + s * 1.257, y + 3.581, z + 6.729, 0.047, 0.595, 0.056, 0x606d6e)
    kit.text(title, x, y + 3.011, d + 0.608, 3.211, 0.606, 0, {
      sub: (x === b.tower ? 'EAST' : 'CENTRAL') + ' STAIRS',
    })
    if (level === 0 || level === 4) {
      const u = x + (level ? -1 : 1) * half
      plate.box(u, y + 0.424, d - 0.029, 2.057, 0.876, 0.166, 0xb09a76)
      stone.box(u, y + 0.916, d - 0.03, 2.109, 0.129, 0.183, silver)
    }
  }
}
