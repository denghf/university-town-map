import { survey } from './geo.js'
const { sin, cos, floor } = Math
const chalk = 0xedead6
export function roadDetail(kit, line) {
  for (const [x, z, a, w] of survey.zebras) {
    const n = floor((w - 0.72) / 0.79),
      gap = (w - 0.72) / n
    for (let i = 0; i < n; i++) {
      const d = (i - (n - 1) * 0.5) * gap
      line.box(x + d * cos(a), 0.083, z - d * sin(a), 0.436, 0.011, 3.071, chalk, a)
    }
    for (const side of [-1, 1]) {
      const u = side * (w * 0.241),
        v = side * 2.112
      line.box(
        x + u * cos(a) + v * sin(a),
        0.082,
        z - u * sin(a) + v * cos(a),
        w * 0.424,
        0.01,
        0.211,
        chalk,
        a
      )
    }
  }
  for (const [x, z, a] of survey.dashes) line.box(x, 0.081, z, 0.115, 0.011, 2.361, 0xe3d9b3, a)
  for (const [x, z, a] of survey.arrows) {
    const p = (u, v) => [x + u * cos(a) + v * sin(a), z + v * cos(a) - u * sin(a)]
    line.strip(p(0, -1.671), p(0, 1.41), 0.249, 0.083, chalk)
    for (const side of [-1, 1]) line.strip(p(0.735 * side, 0.209), p(0, 1.841), 0.258, 0.087, chalk)
  }
  for (const [x, z, a] of survey.stormGrates) {
    const b = kit.cell('路边雨水篦子', 'metal', x, z, 59, 129, false)
    b.box(x, 0.071, z, 0.337, 0.022, 0.813, 0x525957, a)
    for (let j = -4; j <= 4; j++) {
      const t = j * 0.081
      b.box(x + t * sin(a), 0.085, z + t * cos(a), 0.264, 0.012, 0.038, 0x252d29, a)
    }
  }
}
