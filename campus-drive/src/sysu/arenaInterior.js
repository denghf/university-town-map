// East Campus gymnasium. The dark display, acoustic wall, upper lights,
// motto and tier colours follow the public sports department match photos.
// Fold-out seats are deployed. All markings are part of the scenery.
import { arena, bowl } from './arenaPlan.js'
import { arenaSeats } from './arenaSeats.js'
const { PI, abs } = Math
const { top } = arena,
  { south } = bowl
const sides = [-1, 1],
  ink = 0x284451,
  steel = 0xa9b3b6,
  teal = 0x277061
export function courtLines(lines, X, y, Z) {
  for (const s of sides)
    for (const u of [-8.794, 0, 8.794]) {
      const stripe = (x0, z0, x1, z1, t) =>
        lines.strip(
          [X + u + x0, Z + s * (24.65 + z0)],
          [X + u + x1, Z + s * (24.65 + z1)],
          0.05,
          y + t,
          0xffde7d
        )
      for (const a of sides) {
        for (const x of [2.59, 3.05]) stripe(x * a, -6.7, x * a, 6.7, 0.025)
        stripe(0, 1.98 * a, 0, 6.7 * a, 0.025)
        for (const z of [1.98, 5.94, 6.7]) stripe(-3.05, z * a, 3.05, z * a, 0.028)
      }
    }
}
function endScreens(g, s) {
  const { stands: b, glass, hardware: m, lamps, tag } = g
  const h = s === 1 ? 32.901 : 33.919
  const z = (v) => s * (h - v)
  const angle = s === 1 ? PI : 0
  const clear = s === 1 ? south.door : 0
  const half = s === 1 ? 1.839 : 2.721
  const pos = clear + half
  // Segmented acoustic baffle with a single opening to the north, two to
  // the south. Clerestory panes sit in front of the backing wall.
  b.box(0, 14.728, z(-0.389), 69.92, 13.157, 0.959, 0xdadfdf)
  for (const k of sides) {
    b.box(
      k * (35.095 + pos) * 0.5,
      6.611,
      z(s > 0 ? -0.967 : -0.244),
      35.095 - pos,
      3.212,
      s > 0 ? 2.067 : 0.619,
      0xc3c9c8
    )
    if (s === 1) b.box(k * 22.83, 7.224, 35.996, 25.431, 4.418, 2.563, 0xaaa192)
    const post = k * pos
    m.box(post, 6.682, z(0.061), 0.131, 3.283, 0.161, 0x778588)
    for (let j = 0; j < 6; j++) {
      const x = k * (pos + 0.184 + j * 1.883 + 0.897)
      b.box(x, 6.288, z(0.11), 1.859, 2.483, 0.174, j % 2 ? 0xbfc9ce : 0xb7bcbc)
      for (let t = 0; t < 3; t++) m.box(x, 5.118 + t * 0.431, z(0.196), 1.754, 0.013, 0.031, 0x94a39c)
    }
    if (s < 0 && k < 0) continue
    m.box(k * clear, 8.157, z(0.11), half * 2 + 0.328, 0.243, 0.182, 0x6e8183)
    lamps.box(k * clear, 8.381, z(0.214), 1.711, 0.414, 0.355, teal)
    tag(s < 0 ? '北门   EXIT' : '南门   EXIT', k * clear, 8.381, z(0.395), 1.569, 0.366, angle)
  }
  if (s > 0) {
    b.box(0, 6.597, z(-1.395), 2 * (clear - half), 3.209, 2.959, 0xdce0db)
    for (const k of sides) m.box(k * (clear - half), 6.649, z(0.065), 0.128, 3.275, 0.169, 0x788490)
    for (let j = -9; j <= 9; j++) b.box(j * 0.658, 6.543, z(0.057), 0.634, 2.984, 0.138, 0xc8d0ce)
  }
  // The lintel spans the door openings above head height.
  b.box(0, 9.057, z(0.012), 48.961, 1.399, 0.317, 0xb6c0c2)
  for (let i = -28; i <= 28; i++) {
    const x = i * 1.174
    m.box(x, 15.549, z(0.089), 0.026, 10.966, 0.066, 0xc3c7c4)
  }
  for (let j = 0; j < 13; j++) m.box(0, 10.008 + j * 0.913, z(0.093), 66.71, 0.026, 0.074, 0xc3c9c6)
  for (let i = -5; i <= 5; i++) {
    const u = i * 5.792
    b.box(u, 19.222, z(0.128), 5.144, 2.448, 0.257, 0x818d94)
    glass.box(u, 19.232, z(0.228), 4.928, 2.214, 0.135, 0x3e535c)
    for (let k = -3; k <= 3; k++) m.box(u + 0.624 * k, 19.257, z(0.315), 0.048, 2.306, 0.061, 0x7c8989)
    const x = i * 4.345
    if (!i) continue
    for (const y of [10.662, 13.192]) {
      if (abs(i) === 1 && y > 11) continue
      const w = y > 11 ? 1.757 : 2.506
      glass.box(x, y, z(0.15), w, 1.463, 0.145, 0x69838e)
      m.box(x, y, z(0.217), 0.088, 1.51, 0.067, 0x334954)
      m.box(x, y - 0.434, z(0.218), w + 0.027, 0.049, 0.077, 0x324852)
      for (const k of sides) m.box(x + k * w * 0.5, y, z(0.165), 0.123, 1.569, 0.167, 0x5e6973)
    }
  }
  if (s === 1) {
    b.box(0, 14.613, z(0.278), 11.247, 5.924, 0.639, 0x8b9399)
    m.box(0, 14.606, z(0.59), 10.516, 5.222, 0.169, 0x182a31)
    glass.box(0, 14.573, z(0.663), 10.393, 5.096, 0.088, 0x11232c)
    for (const [j, word] of ['博学', '审问', '慎思', '明辨', '笃行'].entries()) {
      const x = (2 - j) * 3.097
      tag(word, x, 9.068, z(0.173), 2.475, 1.026, PI, { color: '#183b47' })
    }
  } else {
    b.box(0, 14.316, z(0.179), 14.386, 4.529, 0.31, 0xbfcaca)
    b.box(0, 14.349, z(0.333), 14.2, 4.36, 0.087, 0xe3e6e2)
    tag('中 山 大 学', 0, 14.836, z(0.379), 12.04, 2.147, 0, { color: '#225746' })
    tag('SUN YAT-SEN UNIVERSITY', 0, 13.042, z(0.379), 11.12, 0.784, 0, {
      font: '600 75px Arial',
      color: '#3d5965',
    })
  }
  for (const k of sides) {
    const u = k * 25.469
    b.box(u, 14.288, z(0.391), 3.736, 12.497, 0.739, 0xbfc9cb)
    for (let j = -3; j <= 3; j++) m.box(u + j * 0.446, 14.376, z(0.756), 0.116, 11.991, 0.139, 0xaab4b5)
    m.box(k * 19.073, 16.278, z(0.426), 0.68, 1.893, 0.683, 0x293438)
    for (let j = 0; j < 4; j++) m.box(k * 19.063, 15.619 + j * 0.436, z(0.765), 0.621, 0.396, 0.083, 0x162530)
  }
}
function perimeter(g) {
  const { hardware: m, stands: b, lamps } = g
  for (const s of sides) {
    endScreens(g, s)
    b.box(s * 32.192, 16.694, 0.017, 5.734, 0.731, 66.781, 0xc2c6c4)
    for (let k = -4; k <= 4; k++) {
      const z = k * 7.69
      m.beam([s * 28.339, 20.564, z], [s * 34.951, 16.956, z], 0.153, 0x808f8e)
      m.beam([s * 29.507, 19.391, z], [s * 35.023, 19.219, z], 0.149, steel)
      m.beam([s * 29.537, 19.418, z], [s * 29.537, 20.652, z], 0.122, steel)
      m.box(s * 24.614, 18.964, z, 1.007, 0.412, 0.737, ink)
      m.box(s * 24.612, 19.565, z, 0.197, 1.153, 0.147, steel)
      lamps.box(s * 24.63, 18.727, z, 0.886, 0.113, 0.643, 0xfff6d9)
    }
    m.beam([s * 24.598, 19.483, -34.11], [s * 24.598, 19.483, 33.207], 0.133, 0x727d7d, 8)
    for (let k = 0; k <= 3; k++) {
      const x = s * (3.743 + 5.923 * k)
      m.box(x, 22.633 - 0.00251 * x * x, 0.024, 0.136, 0.239, 67.971, steel)
    }
  }
}
function stairs(g) {
  const { entry: b, exterior: m, daylight, lamps } = g
  const { run, rail, finish, half, upper, n, door } = south
  const rise = top / 2 / n
  const sign = 0x345f55
  // South vestibule, sheltered terrace and two independent runs of stairs.
  b.box(0, top * 0.5 - 0.002, 38.692, 34.214, top - 0.006, 5.941, 0xbd7851)
  b.box(0, top * 0.25 - 0.004, 48.743, 34.18, top * 0.5 - 0.012, 5.146, 0xb68462)
  b.box(0, 9.057, 34.686, 34.71, 1.787, 3.517, 0xa4967f)
  b.box(0, 9.246, 38.322, 35.312, 0.478, 4.149, 0xddd5bc)
  for (const s of sides) {
    b.box(s * (half + door + 1.839) * 0.5, 6.681, 35.392, half - door - 1.836, 3.358, 1.021, 0x947963)
    b.box(s * (door - 1.829), 6.616, 35.408, 0.215, 3.277, 1.107, 0xa3957b)
    daylight.box(s * 3.092, 6.662, 35.814, 6.08, 3.214, 0.19, 0x497479)
    for (let j = 0; j < 5; j++) {
      const x = s * (0.086 + j * 1.522)
      m.box(x, 6.718, 35.927, 0.092, 3.323, 0.129, steel)
    }
    for (const v of [-1, 1]) m.box(s * door + v * 1.857, 6.759, 35.937, 0.161, 3.481, 0.209, steel)
    m.box(s * door, 8.549, 36.527, 4.737, 0.624, 0.231, sign)
    m.box(s * door, 8.335, 35.868, 3.938, 0.297, 0.854, 0xa4977b)
    g.tag('体育馆南门', s * door, 8.549, 36.645, 4.51, 0.555, 0)
    for (let i = -3; i <= 3; i++) {
      const v = 38.225 + i * 0.61
      m.box(s * 8.624, 9.004, v, 17.231, 0.096, 0.071, 0xbeb49f)
    }
    for (let i = 0; i < 4; i++) lamps.box(s * (2.45 + i * 3.952), 8.965, 38.303, 1.13, 0.108, 0.32, 0xffe3a6)
    for (const [v, d, y] of [
      [38.728, 5.906, top],
      [48.741, 5.36, top * 0.5],
    ]) {
      b.box(s * (half - 0.059), y + 0.286, v, 0.312, 0.626, d, 0xb68763)
      m.beam([s * 16.723, y + 1.007, v - d * 0.5], [s * 16.723, y + 1.007, v + d * 0.5], 0.043, steel, 8)
      for (const j of [-1, 0, 1]) m.box(s * 16.723, y + 0.475, v + j * d * 0.442, 0.059, 1.071, 0.067, steel)
    }
  }
  for (const [first, y0] of [
    [upper, top * 0.5],
    [finish, 0],
  ]) {
    const dd = run / n
    const profile = [[first, 0.021]]
    for (let j = 1; j <= n; j++) {
      const v = first - j * dd,
        y = y0 + j * rise
      profile.push([v + dd, y], [v, y])
      m.box(0, y + 0.003, v + dd - 0.058, 33.61, 0.014, 0.047, 0xdbbd96)
      if (j % 4 === 2)
        for (const r of rail) lamps.box(r * 0.979, y - 0.083, v + dd + 0.009, 0.309, 0.063, 0.032, 0xffe0a6)
    }
    profile.push([first - run, 0.021])
    b.extrusion(-half, half, profile.reverse(), 0xad825f, true)
    for (const x of rail) {
      if (abs(x) > 16) {
        const r = Math.sign(x) * 17.017
        b.extrusion(
          r - 0.157,
          r + 0.157,
          [
            [first - run - 0.061, 0.023],
            [first - run - 0.061, y0 + top * 0.5 + 0.615],
            [first + 0.07, y0 + 0.615],
            [first + 0.07, 0.023],
          ],
          0xab704c
        )
      }
      for (let i = 0; i <= n; i += 2) {
        m.box(x, y0 + i * rise + 0.488, first - i * dd - 0.071, 0.061, 1.064, 0.072, steel)
      }
      for (const h of [0.686, 1.013])
        m.beam(
          [x, y0 + h, first + 0.116],
          [x, y0 + top * 0.5 + h, first - run - 0.108],
          h > 0.7 ? 0.046 : 0.023,
          steel,
          8
        )
    }
  }
}
export function arenaInterior(kit) {
  const { x, z } = arena
  const tags = [
    ['stands', 'hall', 170, true, '看台阶板与吸音板墙'],
    ['bench', 'hall', 111, false, '活动坐席与固定坐席'],
    ['hardware', 'metal', 119, false, '栏杆、席号与记分屏'],
    ['glass', 'ice', 163, false, '比赛厅采光窗'],
    ['lamps', 'lamp', 163, false, '看台照明及出口灯'],
    ['entry', 'masonry', 762, true, '南面平台与两段台阶'],
    ['exterior', 'metal', 247, false, '南门栏杆及雨蓬'],
    ['daylight', 'litGlass', 410, false, '南门前厅玻璃'],
  ]
  const g = { tag: (label, u, y, v, w, h, a, opts) => kit.text(label, x + u, y, z + v, w, h, a, opts) }
  for (const [key, material] of tags) g[key] = kit.batch(material)
  perimeter(g)
  stairs(g)
  arenaSeats(g)
  for (const [k, material, r, cast, label] of tags) {
    const mesh = g[k]
    mesh.place(x, z, 1, 0, 0)
    kit.finish(mesh, '体育馆', material, r, cast, label)
  }
}
