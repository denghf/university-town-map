import * as T from 'three'
import { redwoods } from './redwoods.js'
import { relief } from './woodland.js'
import { landing } from './landing.js'
import { channelWalls } from './quay.js'
import { Stone } from './kit.js'
import { roadDetail } from './roadDetail.js'
import { streetProps } from './streetProps.js'
import { tunnel } from './tunnel.js'
import { survey, bridgeY } from './geo.js'
import { roadSurface } from '../weather.js'
const { sin, cos, hypot, PI } = Math
const paving = new T.Color(1.49, 1.49, 1.38),
  asphalt = new T.Color(0.695, 0.758, 0.787)
const turf = new T.Color(0.755, 1.31, 0.554)
function pathsAndBanks(kit, d) {
  const green = new Stone(),
    tile = new Stone(),
    road = new Stone(),
    line = new Stone(),
    kerbs = new Stone(),
    shade = new Stone()
  for (const q of survey.turf) green.poly(q, 0.012, turf, 12)
  for (const q of survey.lawns) green.poly(q, 0.018, new T.Color(0.99, 1.46, 0.576), 8)
  for (const q of survey.pavement) tile.poly(q, 0.041, paving, 4.15)
  for (const q of survey.asphalt) road.poly(q, 0.067, asphalt, 7.75)
  for (const q of survey.kerbs) kerbs.poly(q, 0.077, 0xc8bdab, 2)
  for (const q of survey.bridges) tile.poly(q, 0.052, new T.Color(1.19, 1.28, 1.25), 3)
  for (const q of survey.buildings) {
    if (q.kind === 'link') continue
    for (const r of [q.p, ...q.holes]) {
      for (let j = 0; j < r.length; j++) {
        const a = r[j],
          b = r[(j + 1) % r.length]
        shade.strip(a, b, 0.94, 0.047, 0x756b5b, 0.44)
      }
    }
  }
  roadDetail(kit, line)
  // Stone posts with inset rails along the water-facing sides of each deck.
  for (const [k, rail] of survey.bankRails.entries()) {
    for (let j = 1; j < rail.length; j++) {
      const a = rail[j - 1],
        b = rail[j]
      const D = hypot(a[0] - b[0], a[1] - b[1]),
        n = Math.ceil(D / 2.51)
      const frame = kit.cell('跨水桥 · 花岗岩桥栏', 'masonry', ...a, 617, 188)
      const iron = kit.cell('跨水桥 · 钢制栏杆', 'metal', ...a, 238, 188)
      frame.bar(a, b, 0.148, 0.35, 0.215, 0xbdb5aa, 0, 0.08)
      frame.bar(a, b, 1.125, 0.203, 0.118, 0xe1d6c2, 0, 0.04)
      iron.bar(a, b, 0.414, 0.082, 0.068, 0x625f58)
      iron.bar(a, b, 0.832, 0.076, 0.062, 0x676459)
      for (let t = 0; t <= n; t++) {
        if (j > 1 && !t) continue
        const x = a[0] + ((b[0] - a[0]) * t) / n,
          z = a[1] + ((b[1] - a[1]) * t) / n
        const angle = -Math.atan2(b[1] - a[1], b[0] - a[0])
        frame.box(x, 0.656, z, 0.22, 1.115, 0.232, 0xc9c2af, angle)
        frame.box(x, 1.226, z, 0.292, 0.082, 0.289, 0xf4eadb, angle)
        if (k % 2 === 0) frame.cyl(x, 1.27, z, 0.065, 0.107, 0.102, 0xd9cbb0, 8)
        const moon = hypot(x + 938, z + 3219) < 19
        if (moon && D > 6 && (t === 0 || t === n || t === Math.round(n * 0.5))) {
          const bulb = kit.cell('月影坡人行桥 · 柱头灯', 'lamp', x, z, 220, 114, false)
          iron.box(x, 1.357, z, 0.271, 0.162, 0.268, 0x6c5748, angle)
          bulb.box(x, 1.514, z, 0.193, 0.271, 0.198, 0xffe7a9, angle)
          for (const s of [-1, 1])
            for (const u of [-1, 1])
              iron.box(
                x + 0.105 * (s * cos(angle) + u * sin(angle)),
                1.523,
                z + 0.105 * (u * cos(angle) - s * sin(angle)),
                0.038,
                0.238,
                0.036,
                0x554435,
                angle
              )
          iron.box(x, 1.673, z, 0.278, 0.097, 0.28, 0x4a4d46, angle)
          iron.cyl(x, 1.711, z, 0.053, 0.181, 0.098, 0x7b684d, 8)
          kit.wash(x, z, 9.412, 9.412, 0.892)
          kit.glint(x, 1.55, z, 1.645, 0.882)
        }
        if (t === n) continue
        for (let s = 1; s <= 7; s++) {
          const q = (t + s / 8) / n
          iron.box(
            a[0] + (b[0] - a[0]) * q,
            0.656,
            a[1] + (b[1] - a[1]) * q,
            0.036,
            0.825,
            0.044,
            0x545955,
            angle
          )
        }
      }
    }
  }
  for (const s of [-1, 1]) {
    const x = -490.76 + s * 7.98
    const bed = kit.cell('逸仙大道桥 · 中央花坛', 'masonry', x, -4083, 378)
    for (const z of [-4098, -4083, -4068]) {
      bed.box(x, 0.179, z, 6.6, 0.261, 10.5, 0xb9aa98)
      bed.box(x, 0.32, z, 6.14, 0.021, 10.07, 0x537339)
      for (let j = -4; j <= 4; j++)
        for (const i of [-1, 1]) {
          bed.sphere(x + i * 2.39, 0.57, z + j, 0.976, 0.72, 1.15, j % 3 ? 0x4b6c27 : 0x7e8933, 8, 4)
        }
    }
  }
  channelWalls(kit)
  landing(kit)
  kit.owner('地表与路网')
  roadSurface(kit.materials.road, d, true)
  roadSurface(kit.materials.tiles, d, false)
  for (const [b, m, name] of [
    [green, 'field', '校园草地'],
    [tile, 'tiles', '广场与人行道'],
    [road, 'road', '车道'],
    [kerbs, 'masonry', '路缘石'],
    [line, 'paint', '车行标线'],
    [shade, 'masonry', '墙裙投影'],
  ])
    kit.finish(b, '地表与路网', m, 2160, false, name)
}
function overpasses(kit) {
  const support = new Stone(),
    bar = new Stone(),
    lanes = new Stone()
  tunnel(kit)
  const trail = survey.skywalk
  for (let i = 1; i < trail.length; i++) {
    const a = trail[i - 1],
      b = trail[i],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      len = hypot(dx, dz)
    const p = (t, o) => [a[0] + dx * t - (o * dz) / len, a[1] + dz * t + (o * dx) / len]
    const n = Math.ceil(len / 1.69)
    for (let j = 0; j < n; j++) {
      const s = j / n,
        t = (j + 1) / n,
        A = p(s, 0),
        B = p(t, 0),
        y = bridgeY(i, s) + 0.074,
        h = bridgeY(i, t) + 0.074
      lanes.strip(A, B, 5.87, y, 0xcdbda4, 0, h)
      lanes.strip(A, B, 0.32, y + 0.013, 0xe1ae57, 0, h + 0.013)
      for (const sign of [-1, 1]) {
        const C = p(s, 2.86 * sign),
          D = p(t, 2.86 * sign)
        const btm = (q, Y) => [q[0], Y, q[1]]
        support.quad(btm(C, y), btm(D, h), btm(D, h - 0.44), btm(C, y - 0.44), 0x938b7f)
        bar.cyl(C[0], y, C[1], 0.052, 0.068, 1.17, 0x4c645f, 6)
        for (const k of [0.36, 0.71, 1.131])
          bar.beam(btm(C, y + k), btm(D, h + k), k > 1 ? 0.063 : 0.031, 0x5d7773)
      }
      lanes.strip(B, A, 5.73, h - 0.42, 0x928c7c, 0, y - 0.42)
    }
    if (i < 3) {
      support.cyl(b[0], 0, b[1], 0.53, 0.61, 5.84, 0xc3baa9, 10)
      support.cyl(b[0], 5.14, b[1], 1.76, 0.59, 0.67, 0xcebfac, 12)
      support.box(b[0], 6.057, b[1], 5.81, 0.41, 5.81, 0xbcaf9c, 1.2)
    }
  }
  kit.finish(support, '中环东路 · 天桥桥墩', 'paint', 2200)
  kit.finish(bar, '天桥 · 栏杆', 'metal', 304)
  kit.finish(lanes, '中大人行天桥与标线', 'paint', 1380)
}
function amenities(kit) {
  streetProps(kit)
  for (const [x, z, a] of survey.lamps) {
    const metal = kit.cell('路灯', 'metal', x, z, 278, 174),
      lamp = kit.cell('街灯光源', 'glow', x, z, 432, 260, false)
    const toward = [sin(a), -cos(a)]
    metal.cyl(x, 0.04, z, 0.18, 0.22, 0.33, 0x343e3d, 8)
    metal.cyl(x, 0.36, z, 0.061, 0.111, 5.03, 0x4a5657, 7)
    const point = (d, y) => [x + toward[0] * d, y, z + toward[1] * d]
    metal.beam(point(0, 5.28), point(0.61, 5.913), 0.073, 0x546364, 6)
    metal.beam(point(0.61, 5.913), point(1.76, 5.932), 0.059, 0x546364, 6)
    const p = point(1.79, 5.91)
    metal.box(p[0], 5.88, p[2], 0.77, 0.156, 0.34, 0x4c5a59, PI / 2 - a)
    lamp.box(p[0], 5.792, p[2], 0.67, 0.043, 0.254, 0xffecc0, PI / 2 - a)
  }
  for (const [x, z, a] of survey.benches) {
    const b = kit.cell('休息座椅', 'masonry', x, z, 132, 165)
    for (const i of [-1, 1])
      b.box(x + i * 0.72 * cos(a), 0.249, z - i * 0.72 * sin(a), 0.119, 0.43, 0.494, 0x4d5550, a)
    for (let j = -2; j < 3; j++)
      b.box(
        x + j * 0.11 * sin(a),
        0.492,
        z + j * 0.11 * cos(a),
        1.98,
        0.079,
        0.099,
        j % 2 ? 0x9c5935 : 0xac6e46,
        a
      )
    for (let j = 0; j < 3; j++)
      b.box(x + 0.211 * sin(a), 0.662 + j * 0.118, z + 0.211 * cos(a), 1.98, 0.098, 0.075, 0x935432, a)
  }
  const signs = survey.signs
  for (const [x, z, a, name, en] of signs) {
    const b = kit.cell('路口导向牌', 'masonry', x, z, 286, 220)
    b.box(x, 1.21, z, 0.146, 2.41, 0.16, 0x454542, a)
    b.box(x, 2.813, z, 2.862, 1.038, 0.14, 0x185044, a)
    b.box(x, 3.321, z, 2.871, 0.056, 0.16, 0xb9995d, a)
    for (const angle of [a, a + PI])
      kit.text(name, x + 0.072 * sin(angle), 2.81, z + 0.072 * cos(angle), 2.7, 0.836, angle, { sub: en })
  }
}
export function landscape(kit, data) {
  pathsAndBanks(kit, data)
  relief(kit)
  redwoods(kit)
  overpasses(kit)
  amenities(kit)
}
