// East track west stand. All dimensions here are in the track datum. The
// steps run west so the seats and the upper concourse look east at the oval.
import { Stone } from './kit.js'
import { stand } from './standPlan.js'
import { trackHall } from './trackHall.js'
const { PI } = Math
const concrete = 0xc6bfaf,
  warm = 0xe9ddc3,
  silver = 0xa6ada8
export function grandstand(kit) {
  const title = '东田径场看台 · 1387983600'
  kit.owner(title)
  const { x: X, z: Z, h: H, d: D, n, aisles } = stand
  const at = (u, y, v) => [X - u, y, Z + v]
  const box = (b, u, y, v, w, h, l, c) => b.box(X - u, y, Z + v, w, h, l, c)
  const rises = new Stone(),
    wall = new Stone(),
    frame = new Stone(),
    top = new Stone(),
    glass = new Stone(),
    rail = new Stone()
  const seat = new Stone(),
    rim = new Stone(),
    lamps = new Stone(),
    gaps = new Stone()
  // Closed stair and seating profiles use an orthogonal rotation so each
  // block is one solid mesh. Each seat occupies two pedestrian treads.
  function flight(a, b, count, c) {
    const start = rises.p.length
    // Split exactly at the 24th tread so the six-lane straight fits below
    // the upper bank. Both halves still use the same slope and tread count.
    const split = (count * 2) / 3
    for (const [first, last, y] of [
      [0, split, 0.014],
      [split, count, 4.447],
    ]) {
      const p = [[(first * D) / count, y]]
      for (let j = first + 1; j <= last; j++)
        p.push([((j - 1) * D) / count, (j * H) / count], [(j * D) / count, (j * H) / count])
      p.push([(last * D) / count, y])
      rises.extrusion(a, b, p, c, true)
    }
    for (let k = start; k < rises.p.length; k += 3) {
      const u = rises.p[k + 2],
        v = rises.p[k]
      rises.p[k] = X - u
      rises.p[k + 2] = Z + v
    }
  }
  for (const v of aisles) {
    flight(v - 1.185, v + 1.185, n, 0xe6d8bd)
    for (let j = 1; j <= n; j++) {
      if (j % 3 === 1)
        box(rim, ((j - 1) * D) / n + 0.049, (j * H) / n + 0.006, v, 0.076, 0.013, 2.26, 0xe0bf73)
      if (j % 5 === 1)
        for (const s of [-1, 1]) {
          const u = ((j - 1) * D) / n + 0.194
          rail.cyl(...at(u, (j * H) / n - 0.039, v + s * 1.101), 0.037, 0.041, 1.026, silver, 7)
        }
    }
    for (const s of [-1, 1]) {
      rail.beam(at(0.154, 1.086, v + s * 1.101), at(D - 0.14, H + 0.931, v + s * 1.101), 0.055, silver, 8)
    }
  }
  for (let i = -4; i < 4; i++) {
    const a = i < -3 ? -55.7 : 14 * i + 1.185,
      b = i > 2 ? 55.7 : 14 * (i + 1) - 1.185,
      mid = (a + b) * 0.5
    const c = [0xb13f37, 0x266893, 0xe4b638, 0x9d342f][Math.min(i + 4, 3 - i)]
    flight(a, b, n / 2, concrete)
    for (let j = 0; j < n / 2; j++) {
      const u = ((j + 0.5) * D * 2) / n,
        h = ((j + 1) * H * 2) / n
      // Lighter and darker rows break up a large continuous block of colour.
      box(gaps, u, h + 0.009, mid, 0.72, 0.022, b - a - 0.02, c)
      const count = Math.floor((b - a - 0.21) / 0.763)
      for (let k = 0; k < count; k++) {
        const v = a + 0.105 + ((b - a - 0.21) * (k + 0.5)) / count
        box(seat, u, h + 0.121, v, 0.532, 0.219, 0.653, c)
        box(seat, u + 0.251, h + 0.352, v, 0.091, 0.431, 0.64, c)
      }
    }
    box(frame, 17.12, H + 0.489, mid, 0.31, 0.99, b - a - 0.04, warm)
    kit.text(
      (i < 0 ? '北' : '南') + '区 ' + (i < 0 ? -i : i),
      X - 16.959,
      H + 0.53,
      Z + mid,
      2.956,
      0.694,
      PI / 2,
      { color: '#43554d' }
    )
  }
  // Suspended rear concourse, west wings and press fascia.
  box(wall, 15.374, (H + 4.419) * 0.5, 0, 3.4, H - 4.419, 111.46, 0xbba895)
  box(wall, 19.94, 6.262, 0, 6.31, 3.678, 114.5, 0xab6147)
  box(wall, 20.13, 8.224, 0, 6.786, 0.368, 114.84, 0xe2dace)
  for (const s of [-1, 1]) {
    box(wall, 4.531, 3.43, s * 55.86, 9.082, 6.836, 0.312, 0xe2d6b7)
    box(wall, 24.913, 5.452, s * 34.64, 3.844, 1.992, 40.77, 0xe3d7c5)
    box(wall, 25.012, 6.519, s * 34.64, 4.11, 0.258, 41.28, concrete)
    for (let j = 0; j < 8; j++) {
      const v = s * (16.54 + 5.17 * j)
      box(frame, 26.888, 2.078, v, 0.164, 4.107, 4.55, 0x86715f)
      box(glass, 27.01, 1.724, v, 0.146, 3.39, 4.114, 0x435655)
      box(rim, 27.095, 1.642, v, 0.105, 3.216, 0.094, silver)
      box(frame, 27.174, 3.533, v, 0.78, 0.216, 4.774, 0x948576)
      box(glass, 26.895, 5.29, v, 0.172, 1.54, 4.16, 0x456171)
    }
    for (let j = 1; j < 3; j++) box(glass, 23.183, 2.148, s * (2.035 + j * 4.24), 0.266, 4.25, 3.88, 0x304f55)
    const u = 15.14
    box(frame, u, H + 0.39, 55.41 * s, 3.51, 0.819, 0.191, concrete)
    box(rail, u, H + 0.901, 55.414 * s, 3.51, 0.132, 0.218, silver)
  }
  box(frame, 23.21, 5.514, 0, 0.55, 1.526, 18.28, 0x265849)
  kit.text('东 田 径 场', X - 23.488, 5.528, Z, 8.13, 1.29, -PI / 2, { sub: 'EAST ATHLETICS FIELD' })
  // A single shallow roof covers the central blocks. The end banks are open.
  for (let j = -3; j <= 3; j++) {
    const v = j * 8.95
    frame.cyl(...at(18.91, 8.386, v), 0.29, 0.519, 5.09, 0x949c98, 12)
    frame.beam(at(18.91, 11.58, v), at(-0.42, 14.262, v), 0.172, 0x919d9f, 7)
    frame.beam(at(21.09, 13.22, v), at(-0.42, 14.408, v), 0.199, 0xa8aba3, 7)
    for (let k = 0; k < 9; k++) {
      const a = k * 2.19,
        b = (k + 1) * 2.19
      const p = (u, y) => at(19.31 - u, y, v)
      const p1 = (u) => p(u, 11.55 + 0.139 * u),
        p2 = (u) => p(u, 13.316 + 0.056 * u)
      frame.beam(p1(a), p2(b), 0.065, silver, 5)
      frame.beam(p2(a), p1(a), 0.062, 0x758080)
    }
    box(lamps, 4.233, 13.559, v, 0.732, 0.193, 1.118, 0xffedc6)
  }
  for (let i = 0; i < 48; i++) {
    const a = -29.14 + (i * 58.28) / 48,
      b = -29.14 + ((i + 1) * 58.28) / 48
    const p = (u, v, y = 0) => at(u, 14.61 - (u + 0.42) * 0.056 + y, v)
    top.quad(p(-0.58, a), p(-0.58, b), p(21.83, b), p(21.83, a), i % 2 ? 0xbbb9ac : 0xd1cfc3)
    top.quad(p(-0.58, a, -0.167), p(21.83, a, -0.167), p(21.83, b, -0.167), p(-0.58, b, -0.167), 0x877e70)
    if (i % 4 === 0) top.beam(p(-0.47, a, 0.041), p(21.83, a, 0.041), 0.057, silver, 6)
  }
  for (const s of [-1, 1]) {
    top.beam(at(-0.57, 14.515, 29.08 * s), at(21.84, 13.29, 29.08 * s), 0.187, 0xd4d1c5, 8)
  }
  box(top, -0.564, 14.476, 0, 0.316, 0.413, 58.421, 0xc3c3b8)
  box(top, 21.832, 13.233, 0, 0.289, 0.399, 58.385, 0xb2aea3)
  for (const [b, m, r, label, shadow = true] of [
    [wall, 'masonry', 2050, '场馆与通廊'],
    [rises, 'masonry', 1750, '七道台阶与座台'],
    [gaps, 'masonry', 1488, '彩色分区'],
    [top, 'paint', 1940, '中央挑篷'],
    [frame, 'masonry', 914, '立柱及桁架'],
    [rail, 'metal', 211, '扶手'],
    [rim, 'metal', 181, '防滑条和门框'],
    [glass, 'litGlass', 427, '后场门窗'],
    [lamps, 'lamp', 565, '篷下灯具', false],
    [seat, 'masonry', 195, '红黄蓝座席', false],
  ])
    kit.finish(b, title, m, r, shadow, label)
  trackHall(kit, at)
  kit.owner(null)
}
