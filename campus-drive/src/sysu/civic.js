// The two wings of the conference centre frame the west side of the
// central lawn. The lake facade is a splayed quarter-circle of teal glass.
import * as T from 'three'
import { civicInterior } from './civicInterior.js'
import { civicTheatre } from './civicTheatre.js'
import { skin, frontGlass, underpass } from './civicEnvelope.js'
import { Stone, tau } from './kit.js'
import { curtain } from './materials.js'
const { PI, sin, cos } = Math
const brick = new T.Color(1.32, 1.45, 1.24),
  white = 0xe9e6d5,
  steel = 0xaab7af,
  green = 0x416160
function office(kit, q) {
  const title = (q.name || '行政连廊') + ' · ' + q.id
  kit.owner(title)
  const masonry = new Stone(),
    trim = new Stone(),
    metal = new Stone(),
    glass = new Stone(),
    detail = new Stone(),
    lit = new Stone(),
    glow = new Stone(),
    ribbon = new Stone()
  const emit = () => {
    for (const [b, key, range, part, cast = true] of [
      [masonry, 'brick', 2110, '陶砖体量'],
      [trim, 'masonry', 2020, '框架与屋面'],
      [glass, 'glass', 1740, '带形窗'],
      [lit, 'reading', 956, '透光窗'],
      [glow, 'lamp', 354, '嵌灯与灯带', false],
      [metal, 'metal', 539, '金属构架'],
      [detail, 'metal', 215, '窗框和栏杆', false],
      [ribbon, curtain(kit, 'admin'), 2050, '外倾弧形幕墙'],
    ])
      kit.finish(b, title, key, range, cast, part)
  }
  // A horizontal strip of inset punched windows with cast stone sill.
  function row(x, z, dir, count, w, y, h, seed) {
    const a = cos(dir),
      s = sin(dir)
    const box = (b, u, v, d, W, H, D, c) => b.box(x + a * u + s * d, v, z - s * u + a * d, W, H, D, c, dir)
    for (let i = 0; i < count; i++) {
      const u = (i - (count - 1) * 0.5) * w
      const tone = (i * 7 + seed * 21 + ((i + seed) % 5)) % 13
      box(tone < 4 ? lit : glass, u, y, 0.026, w - 0.331, h, 0.107, tone < 5 ? 0x375a61 : 0x273d47)
      box(trim, u, y - h * 0.5 - 0.069, 0.078, w - 0.216, 0.13, 0.251, 0xdacdb8)
      for (const k of [-1, 0, 1])
        box(detail, u + (w - 0.39) * 0.331 * k, y, 0.101, 0.049, h + 0.012, 0.054, 0x94a6a0)
      box(detail, u, y + 0.255 * h, 0.117, w - 0.347, 0.047, 0.035, steel)
    }
  }
  function keyhole(x, z, dir, height) {
    const b = (u, y, o, w, h, d, c, mat = trim) =>
      mat.box(x + cos(dir) * u + sin(dir) * o, y, z - sin(dir) * u + cos(dir) * o, w, h, d, c, dir)
    b(0, height * 0.451, 0.073, 1.316, height * 0.895, 0.174, white)
    b(0, height * 0.777, 0.11, 3.133, 3.723, 0.244, white)
    b(0, height * 0.454, 0.191, 0.886, height * 0.88, 0.106, 0x293f43, glass)
    b(0, height * 0.777, 0.236, 2.674, 3.246, 0.071, 0x36575c, glass)
    for (let i = 0; i < 8; i++) b(0, 1.13 + i * 1.94, 0.251, 0.861, 0.069, 0.047, steel, detail)
    for (const s of [-1, 1]) b(0.476 * s, height * 0.777, 0.27, 0.045, 3.24, 0.054, steel, detail)
    for (let i = -2; i <= 2; i++) b(0, height * 0.777 + i * 0.615, 0.29, 2.68, 0.052, 0.061, steel, detail)
  }
  return { masonry, trim, glass, lit, glow, ribbon, metal, detail, row, keyhole, emit }
}
export function conferenceCentre(kit, q) {
  const b = office(kit, q)
  if (q.id === '1388410636') south(kit, q, b)
  else if (q.id === '7790088') north(kit, q, b)
  else underpass(kit, q, b)
  if (q.id === '1388410636') frontGlass(kit, q, b)
  b.emit()
  if (q.id === '1388410636') civicTheatre(kit)
  if (q.id === '1388410635') civicInterior(kit)
}

// The survey's circular edge runs from vertex 26 to vertex 36. The two
// perpendicular wings extend beyond that arc to form the taller bookends.
function south(kit, q, { masonry, trim, glass, glow, metal, detail, ribbon, row, keyhole }) {
  const n = 40,
    ox = -566.41,
    oz = -3862.4
  const P = (i, y, d = 0, r = 39.04 + (y - 3.15) * 0.233) => [
    ox - cos((i * PI) / (2 * n)) * (r + d),
    y,
    oz + sin((i * PI) / (2 * n)) * (r + d),
  ]
  skin(q, masonry, 23.204, brick)
  for (let i = 0; i < n; i++) {
    ribbon.quad(
      P(i, 8.607),
      P(i + 1, 8.607),
      P(i + 1, 16.676),
      P(i, 16.676),
      0xe0f6ed,
      0.1,
      1,
      (i % 10) * 0.1,
      0
    )
    metal.beam(P(i, 3.093, 0.083), P(i, 16.921, 0.328), 0.094, 0x3f5556, 7, 0.127)
    for (let k = 0; k < 17; k++) {
      const y = 3.488 + k * 0.808
      const z = (j, h, off) => P(j, y + h, off)
      const wide = k % 4 === 0
      const e = wide ? 0.142 : 0.074
      const c = wide ? 0x334f52 : 0x51676a
      const p = (j, h) => z(j, h, 0.268)
      metal.quad(p(i, -e), p(i + 1, -e), p(i + 1, e), p(i, e), c)
      detail.quad(p(i, e), p(i + 1, e), z(i + 1, e, 0.013), z(i, e, 0.013), 0x899388)
    }
    trim.tri(P(i, 16.65), P(i + 1, 16.65), [ox, 16.65, oz], 0x9a9c91)
    metal.beam(P(i, 16.694), P(i + 1, 16.694), 0.163, 0x536a69, 6)
    if (i % 5 === 1 && i !== 16 && i !== 21) {
      const [x, , z] = P(i, 2.841, 0.233, 39.15)
      kit.wash(x, z, 5.6, 5.6, 0.322, 2)
      glow.cyl(x, 2.846, z, 0.134, 0.136, 0.136, 0xf5dab2, 8)
      metal.cyl(x, 2.96, z, 0.096, 0.076, 0.561, 0x596568, 7)
    }
  }
  metal.beam(P(n, 3.096, 0.038), P(n, 16.935, 0.195), 0.098, 0x536866, 6, 0.122)
  // Brick bars behind the arc and the stair core at their meeting point.
  trim.box(-590.701, 23.52, -3867.12, 57.17, 0.273, 9.882, white)
  trim.box(-559.869, 23.368, -3846.853, 13.337, 0.291, 47.603, white)
  trim.box(-584.023, 3.671, -3876.599, 8.486, 0.327, 2.436, 0xc9ba9f)
  for (let j = 0; j < 6; j++) {
    const y = 2.541 + 3.566 * j
    row(-610.146, -3871.898, PI, 4, 3.813, y, 1.92, j)
    if (j) row(-591.598, -3875.784, PI, 5, 3.417, y, 1.95, j)
    if (j) row(-553.412, -3848.691, PI / 2, 10, 3.934, y, 1.98, j + 51)
    if (j >= 4) {
      row(-587.29, -3862.384, 0, 12, 3.614, y + 0.677, 1.86, j + 36)
      row(-566.384, -3843.082, -PI / 2, 10, 3.704, y + 0.619, 1.84, j + 19)
    }
    row(-612.62, -3862.393, 0, 3, 3.391, y, 1.901, j + 42)
  }
  for (const x of [-619.114, -618.312]) trim.box(x, 11.812, -3871.847, 0.284, 23.359, 0.514, white)
  for (const x of [-557.354, -553.422]) trim.box(x, 11.711, -3823.17, 0.283, 23.426, 0.376, white)
  keyhole(-560.202, -3823.206, 0, 23.22)
  const a = -569.96,
    c = -3858.67
  trim.cyl(a, 16.348, c, 10.427, 10.428, 0.914, white, 48)
  glass.cyl(a, 17.16, c, 10.156, 10.156, 5.212, green, 48)
  masonry.cyl(a, 22.32, c, 10.472, 10.458, 0.946, brick, 48)
  trim.cyl(a, 23.241, c, 10.536, 10.536, 0.239, white, 48)
  for (let k = 0; k < 48; k++) {
    const u = (k * tau) / 48
    metal.cyl(a + 10.14 * sin(u), 17.237, c + 10.141 * cos(u), 0.062, 0.064, 5.12, steel, 6)
  }
  for (let k = 0; k < 5; k++) trim.cyl(a, 17.783 + 1.032 * k, c, 10.214, 10.214, 0.09, 0x95a3a1, 48, false)
  // Corner nameplate is tangent to the lakeside arc.
  const [x, y, z] = P(n * 0.48, 5.296, 0.51),
    dir = -PI * 0.26
  trim.box(x, y, z, 7.54, 0.96, 0.346, 0x264d45, dir)
  kit.text('行政会议中心 B', x + sin(dir) * 0.176, y, z + cos(dir) * 0.176, 7.28, 0.861, dir)
  kit.wash(x, z, 11, 11, 0.661)
  // Plant deck protects the ventilating units with a perimeter parapet.
  for (let i = 0; i < 4; i++) {
    const x = -611.4 + i * 4.366
    trim.box(x, 23.986, -3867.103, 3.29, 0.693, 2.98, 0xb5b3a8)
    metal.cyl(x, 24.315, -3867.103, 1.116, 1.117, 0.093, 0x454d4c, 14)
  }
}

function north(kit, q, { masonry, trim, glass, metal, detail, glow, row, keyhole }) {
  const h = 22.96
  skin(q, masonry, h, brick, true)
  trim.border(q, h + 0.135, 0.298, 0.314, white)
  trim.poly(q, h + 0.021, 0xc1b5a1)
  // Two inset stair ribbons on the north end wall, almost full height.
  for (const x of [-597.71, -557.89]) keyhole(x, -3954.146, PI, h)
  trim.box(-618.795, 11.451, -3918.21, 0.335, 22.868, 0.534, white)
  for (let k = 0; k < 6; k++) {
    const y = 2.218 + 3.532 * k
    row(-577.73, -3952.603, PI, 8, 3.74, y, 2.28, k + 43)
    if (k) row(-554.593, -3926.144, PI / 2, 10, 3.477, y, 2.024, k)
    row(-601.074, -3931.233, -PI / 2, 6, 3.889, y, 2.184, 21 + k)
    row(-609.964, -3918.394, PI, 4, 4.226, y, 1.948, k + 15)
    row(-609.985, -3908.872, 0, 4, 4.226, y, 1.968, k + 9)
    if (k !== 2) row(-591.369, -3905.331, 0, 5, 3.49, y, 1.996, k + 12)
  }
  for (let j = 0; j < 10; j++) {
    const x = -590.44 + j * 2.894
    trim.box(x, 11.211, -3952.885, 0.239, 21.97, 0.559, 0xe5ceac)
    detail.box(x, 11.009, -3953.183, 0.069, 21.45, 0.081, 0x857364)
  }
  for (let k = 0; k < 6; k++) {
    const z = -3942.14 + k * 7.36
    trim.box(-553.821, 10.067, z, 0.971, 20.068, 1.156, 0xe5dac1)
    trim.box(-553.781, 0.467, z, 1.088, 0.874, 1.241, 0xb7a389)
    trim.box(-553.821, 19.78, z, 1.108, 0.574, 1.296, white)
    glow.box(-553.218, 0.561, z, 0.134, 0.472, 0.551, 0xffdfab)
    kit.wash(-553.01, z, 7.85, 6.87, 0.757, 2)
  }
  trim.box(-553.93, 20.141, -3924.039, 1.811, 0.465, 40.83, white)
  masonry.box(-553.827, 21.63, -3924.055, 1.994, 2.626, 40.181, brick)
  trim.box(-553.815, 23.074, -3924.144, 2.114, 0.317, 40.366, white)
  // A wide door faces the central lawn. The thin letters sit on a bronze fascia.
  for (const s of [-1, 1]) {
    trim.box(-554.26, 2.258, -3924.174 + s * 3.536, 0.705, 4.482, 2.547, 0xb5a388)
    glass.box(-553.859, 1.928, -3924.184 + s * 3.376, 0.129, 3.731, 2.17, 0x335351)
  }
  trim.box(-552.171, 4.158, -3924.183, 4.918, 0.432, 11.11, 0x7c7262)
  trim.box(-549.816, 4.548, -3924.184, 0.476, 1.052, 10.977, 0x284739)
  glow.box(-550.71, 3.889, -3924.177, 0.641, 0.139, 9.91, 0xffe7bc)
  kit.text('行政会议中心 A', -549.575, 4.561, -3924.183, 8.03, 0.981, PI / 2)
  for (const i of [-2, -1, 1, 2])
    metal.box(-553.887, 2.015, -3924.18 + i * 2.168, 0.177, 3.901, 0.176, 0xc3c2b5)
  kit.wash(-548.69, -3924.2, 10.63, 9.23, 0.831)
  for (const x of [-597.713, -557.54]) {
    trim.box(x, 24.151, -3947.055, 5.932, 2.393, 7.988, 0xb2a48c)
    trim.box(x, 25.449, -3947.086, 6.382, 0.248, 8.419, 0xe1dbcd)
    for (const s of [-1, 1]) {
      metal.box(x, 24.123, -3947.049 + s * 4.026, 5.009, 1.339, 0.087, 0x484c4b)
      for (let k = -3; k <= 3; k++)
        detail.box(x, 24.098 + k * 0.174, -3947.034 + s * 4.128, 5.117, 0.057, 0.168, 0x989e93)
    }
  }
  trim.box(-598.061, 23.374, -3929.018, 4.388, 0.748, 16.128, 0x928f80)
  for (let j = 0; j < 4; j++)
    metal.cyl(-598.105, 23.694, -3934.98 + j * 3.921, 1.367, 1.368, 0.207, 0x484e4a, 15)
}
