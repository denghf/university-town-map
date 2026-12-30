import { aquatic } from './trainingPlan.js'
import { face } from './pavilion.js'
import { equipment } from './trainingEquipment.js'
const { PI } = Math
const sides = [-1, 1],
  cream = 0xf1ecde,
  bright = 0xeef5e3,
  dark = 0x2c494b,
  steel = 0xaabaa8
function tile(b, x, z, w, d, y, color, r = 5.81) {
  b.quad(
    [x - w / 2, y, z + d / 2],
    [x + w / 2, y, z + d / 2],
    [x + w / 2, y, z - d / 2],
    [x - w / 2, y, z - d / 2],
    color,
    w / r,
    d / r
  )
}
function partition(g, q, f, L, half) {
  const { inside: b, ribs: m, tag, windows, lamps } = g
  const l = L * 0.5
  f.box(b, 0, 3.771, 0, L - 0.141, 1.624, 0.199, cream)
  f.box(m, 0, 3.125, 0.141, 3.567, 0.394, 0.085, dark)
  tag(q.sign, ...f.pos(0, 3.141, 0.186), 3.252, 0.342, f.dir)
  for (const k of sides) {
    const c = k * (l + half) * 0.5,
      w = l - half
    f.box(b, c, 1.591, 0, w, 3.203, 0.213, 0xe2e3d8)
    f.box(b, c, 0.615, 0.004, w - 0.041, 1.144, 0.266, q.i === 1 ? 0x935347 : 0x386f70)
    f.box(m, k * half, 1.557, 0.008, 0.103, 3.118, 0.282, steel)
    f.box(m, c, 0.122, 0.017, w - 0.035, 0.185, 0.29, 0x465351)
    f.box(windows, c, 2.043, 0.024, w - 0.342, 1.457, 0.241, 0x658c93)
    for (let i = -2; i <= 2; i++) f.box(m, c + i * w * 0.191, 2.081, 0.034, 0.061, 1.492, 0.271, steel)
    f.box(m, c, 2.315, 0.028, w - 0.237, 0.046, 0.307, 0xbdcbc0)
  }
  f.box(m, 0, 3.076, -0.157, 1.323, 0.304, 0.133, dark)
  tag('安全出口', ...f.pos(0, 3.078, -0.226), 1.109, 0.252, f.dir + PI)
  f.box(lamps, 0, 3.255, -0.151, 1.39, 0.067, 0.159, 0xc7f9ca)
}
function room(g, q) {
  const { inside: b, handles: m, lamps, tag } = g
  const { x, z, i } = q
  const r = i === 1 ? 0xc96a52 : i === 0 ? 0x45656a : i === 3 ? 0x58898c : 0xfcdeaf
  b.box(x, 0.007, z, 24.042, 0.056, 23.339, r)
  g.mats(q)
  const [w, d] = [24.201, 23.494]
  for (const s of sides) {
    partition(g, q, face(x + s * w * 0.5, z, (s * PI) / 2), d - 0.059, 1.551)
    partition(g, q, face(x, z + s * d * 0.5, s > 0 ? 0 : PI), w + 0.031, 1.625)
    for (const k of sides) {
      const f = face(x + 7.04 * k, z + s * d * 0.5, s > 0 ? PI : 0)
      f.box(b, 0, 3.667, 0.096, 5.96, 1.118, 0.185, dark)
      tag(k === 1 ? q.name : q.english, ...f.pos(0, 3.708, 0.191), 5.439, 0.815, f.dir, { color: '#fff3d9' })
    }
  }
  for (let u = -2; u <= 2; u++) {
    const px = x + u * 4.827
    b.box(px, 4.447, z, 0.379, 0.264, 23.67, 0xa3aba8)
    for (let j = -2; j <= 2; j++) {
      const v = z + j * 4.473
      m.box(px, 4.316, v, 0.472, 0.143, 2.881, steel)
      lamps.box(px, 4.204, v, 0.292, 0.087, 2.617, bright)
    }
  }
}
export function practiceHalls(g) {
  const { inside: b, lamps, ribs: m } = g
  tile(g.tile, 0, 0, 71.214, 60.178, 0.017, 0xf9f6e8)
  tile(g.tile, -39.54, 0, 7.859, 41.839, 0.018, 0xe7ede3)
  for (const q of aquatic.areas) room(g, q)
  for (const p of aquatic.blocks) equipment(g, p)
  for (const t of sides) {
    b.box(t * 2.387, 0.012, 0, 0.159, 0.036, 60.401, 0x26605b)
    b.box(0.003, 0.014, t * 1.152, 57.041, 0.039, 0.153, 0x407266)
    for (let j = -5; j <= 5; j++) {
      m.box(1.092 * t, 4.361, j * 5.508, 0.186, 0.329, 3.85, 0x858f8a)
      lamps.box(1.092 * t, 4.198, j * 5.508, 0.103, 0.083, 3.793, bright)
    }
    for (const z of [-27.614, 0, 27.313])
      for (let i = 0; i < 6; i++) {
        const x = t * (4.671 + 4.893 * i)
        m.box(x, 4.428, z, 2.76, 0.206, 0.36, steel)
        lamps.box(x, 4.313, z, 2.624, 0.119, 0.167, 0xfff4db)
      }
  }
}
