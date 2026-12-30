import { Stone, tau } from './kit.js'
import { survey } from './geo.js'
import { grandstand } from './stand.js'
const white = 0xeeeedd
function pitch(kit, q) {
  const [x, z] = q.c,
    [x0, z0, x1, z1] = q.bounds,
    sport = q.sport
  const grass = sport === 'soccer',
    hoops = sport === 'basketball'
  const W = (x1 - x0) * 0.484,
    D = (z1 - z0) * 0.481
  const field = kit.cell('运动场地', 'masonry', x, z, 2100, 237, false)
  const line = kit.cell('球场标线', 'paint', x, z, 667, 178, false)
  const obj = kit.cell('场边设施', 'masonry', x, z, 346, 138)
  const fence = kit.cell('球网', 'metal', x, z, 121, 122, false)
  const layer = 0.088
  const path = (a, b, w = 0.092, o = 0) =>
    line.strip([x + a[0], z + a[1]], [x + b[0], z + b[1]], w, layer + 0.011 + o, white)
  const box = (l, r, t, b, w = 0.091) => {
    path([l, t], [r, t], w)
    path([l, b], [r, b], w)
    path([l, t], [l, b], w)
    path([r, t], [r, b], w)
  }
  field.poly(
    q,
    layer,
    grass
      ? 0x498448
      : hoops
        ? 0xa75744
        : sport === 'tennis'
          ? 0x477b80
          : sport === 'badminton'
            ? 0x408067
            : 0x638574
  )
  box(-W, W, -D, D, grass ? 0.145 : 0.095)
  path([-W, 0], [W, 0])
  if (grass) {
    for (let j = 0; j < 12; j += 2)
      field.strip([x, z - D + (j * D) / 6], [x, z - D + ((j + 1) * D) / 6], 2 * W, 0.091, 0x528f4f)
    line.ring(x, z, 9.2, 0.12, 0.105, white)
    line.cyl(x, 0.094, z, 0.22, 0.22, 0.013, white)
    for (let s of [-1, 1]) {
      for (let [w, d] of [
        [20.16, 16.5],
        [9.14, 5.5],
      ])
        box(-w, w, s * D, s * (D - d), 0.15)
      line.cyl(x, 0.094, z + s * (D - 11), 0.21, 0.21, 0.011, white)
      for (let i of [-1, 1]) {
        obj.cyl(x + i * 3.66, 0.078, z + s * D, 0.076, 0.076, 2.47, white, 8)
        obj.beam([x + i * 3.66, 2.54, z + s * D], [x + i * 3.66, 0.092, z + s * (D + 2.21)], 0.048, white, 5)
      }
      obj.box(x, 2.535, z + s * D, 7.46, 0.138, 0.134, white)
      for (let j = -15; j <= 15; j++)
        fence.beam(
          [x + j * 0.24, 2.52, z + s * D],
          [x + j * 0.24, 0.099, z + s * (D + 2.21)],
          0.013,
          white,
          3
        )
      for (let j = 0; j < 10; j++)
        fence.box(x, 0.128 + j * 0.241, z + s * (D + 2.18 - 0.213 * j), 7.29, 0.019, 0.019, white)
    }
  } else if (hoops) {
    line.ring(x, z, 1.83, 0.084, 0.102, white, 28)
    for (const s of [-1, 1]) {
      const y = z + s * (D - 1.48)
      line.strip([x, z + s * D], [x, z + s * (D - 5.8)], 4.92, 0.093, 0x637572)
      box(-2.46, 2.46, s * D, s * (D - 5.8))
      line.ring(x, z + s * (D - 5.8), 1.78, 0.083, 0.105, white, 26)
      for (let i = 0; i < 26; i++) {
        const p = (j) => [
          x + 6.66 * Math.cos((j * Math.PI) / 26),
          y - 6.66 * s * Math.sin((j * Math.PI) / 26),
        ]
        line.strip(p(i), p(i + 1), 0.086, 0.104, white)
      }
      obj.box(x, 0.48, z + s * (D + 0.55), 0.93, 0.87, 1.54, 0x1e4b47)
      obj.beam([x, 0.8, z + s * (D + 0.9)], [x, 3.54, y + s * 0.23], 0.107, 0x254f49, 6)
      obj.box(x, 3.651, y, 1.82, 1.09, 0.086, 0xe1e4ce)
      obj.box(x, 3.56, y - 0.054 * s, 0.64, 0.46, 0.047, 0xab5138)
      obj.box(x, 3.56, y - 0.088 * s, 0.54, 0.374, 0.032, white)
      obj.ring(x, y - s * 0.286, 0.249, 0.054, 3.129, 0xca4823, 14)
      for (let j = 0; j < 8; j++)
        fence.beam(
          [x + 0.243 * Math.sin((tau * j) / 8), 3.117, y - s * 0.29 + 0.243 * Math.cos((tau * j) / 8)],
          [x + 0.144 * Math.sin((tau * j) / 8), 2.761, y - s * 0.29 + 0.144 * Math.cos((tau * j) / 8)],
          0.011,
          white,
          3
        )
    }
  } else {
    const high = sport === 'volleyball' ? 2.42 : sport === 'tennis' ? 1.01 : 1.53
    for (const s of [-1, 1]) {
      obj.cyl(x + s * (W + 0.14), 0.08, z, 0.055, 0.075, high, 0x45615a, 6)
      const shift = sport === 'tennis' ? 1.36 : 0.67
      path([-W, s * D * 0.55], [W, s * D * 0.55])
      path([s * (W - shift), -D], [s * (W - shift), D])
    }
    path([0, -D * 0.55], [0, D * 0.55])
    obj.box(x, high + 0.08, z, 2 * W + 0.41, 0.047, 0.042, white)
    for (let j = 0; j < 6; j++) fence.box(x, high - 0.132 * j, z, 2 * W, 0.017, 0.012, 0x454d49)
    for (let j = -14; j <= 14; j++) fence.box(x + (W * j) / 14, high - 0.35, z, 0.012, 0.836, 0.017, 0x535d52)
  }
}
export function sports(kit) {
  const tracks = new Stone(),
    poles = new Stone(),
    spots = new Stone()
  for (const t of survey.tracks) {
    const [l, b, r, e] = t.bounds,
      x = (l + r) / 2,
      z = (b + e) / 2,
      radius = (r - l) / 2,
      straight = (e - b) / 2 - radius
    tracks.poly({ p: t.p }, 0.062, 0xb3664e)
    for (let sign of [-1, 1]) {
      for (let i = 0; i <= 8; i++) {
        const R = radius - 1.22 * i
        for (let j = 0; j < 52; j++) {
          const point = (k) => [
            x + R * Math.cos((Math.PI * k) / 52),
            z + sign * (straight + R * Math.sin((Math.PI * k) / 52)),
          ]
          tracks.strip(point(j), point(j + 1), 0.091, 0.078, white)
        }
        tracks.strip([x + R * sign, z - straight], [x + R * sign, z + straight], 0.093, 0.078, white)
      }
      for (let j = 0; j < 9; j++)
        tracks.strip(
          [x + sign * radius, z - straight + j * 5.6],
          [x + sign * (radius - 9.76), z - straight + j * 5.6],
          0.084,
          0.079,
          white
        )
      for (const s of [-1, 1]) {
        const X = x + sign * (radius + 1.65),
          Z = z + 61.6 * s
        poles.cyl(X, 0.07, Z, 0.139, 0.302, 17.96, 0x757e7a, 10)
        poles.box(X, 18.124, Z, 3.7, 1.49, 0.32, 0x333f42)
        for (let j = -2; j <= 2; j++)
          for (let k of [-1, 1])
            spots.box(X + j * 0.711, 18.14 + 0.33 * k, Z - s * 0.189, 0.6, 0.554, 0.116, 0xe2e2c6)
      }
    }
    tracks.poly({ p: t.holes[0] }, 0.073, 0x589449)
  }
  for (const q of survey.courts) pitch(kit, q)
  grandstand(kit)
  kit.finish(tracks, '东西田径场', 'paint', 2250, false)
  kit.finish(poles, '场地灯塔', 'metal', 825)
  kit.finish(spots, '场地灯阵', 'glow', 725, false)
}
