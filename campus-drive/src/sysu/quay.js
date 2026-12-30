import * as T from 'three'
import { quayFrame, left, right } from './landingPlan.js'
import { Stone } from './kit.js'
import { random } from '../geometry.js'
import { level } from './channels.js'
import survey from '../../data/sysu.json' with { type: 'json' }

const { cos, sin, atan2, hypot, max, ceil, PI } = Math
const pale = 0xbeb8a5,
  moist = 0x656253,
  bronze = 0x534f3f,
  stone = 0x948d7b
function supports(kit) {
  const beams = new Stone(),
    facing = new Stone()
  for (const { deck, piers } of survey.section.spans) {
    const q = survey.bridges[deck]
    // The paving from site.js caps this deck at +52 mm. Continue each
    // parapet down to the drip course and the underside of the road.
    beams.wall(q, -0.393, 0.052, 0x948e84)
    beams.poly(q, -0.389, 0x6c695f, 4.7, true)
    facing.border(q, -0.101, 0.126, 0.136, pale)
    facing.border(q, -0.339, 0.148, 0.108, stone)
    for (const [x, z, u, v] of piers) {
      const n = ceil(hypot(u - x, v - z) / 5.176)
      const m = Math.min(n, 8),
        r = m === 1 ? 0.302 : 0.412
      beams.bar([x, z], [u, v], -0.483, 0.988, 0.277, pale, 0, 0.493)
      for (let i = 0; i < m; i++) {
        const t = (i + 0.5) / m
        const a = x + t * (u - x),
          b = z + t * (v - z)
        beams.cyl(a, level - 0.173, b, r, r * 1.19, 1.421, stone, 14)
        facing.cyl(a, -0.837, b, r * 1.637, r * 0.943, 0.267, pale, 14)
        facing.cyl(a, level - 0.042, b, r * 1.137, r * 1.239, 0.28, moist, 14)
      }
    }
  }
  for (const q of survey.section.foundations) {
    beams.prism(q, level - 0.205, 0.034, 0x85867b)
    facing.border(q, -0.325, 0.161, 0.237, pale)
    facing.border(q, level + 0.149, 0.108, 0.359, moist)
  }
  kit.finish(beams, '水面桥梁', 'stone', 947, true, '谷河 · 桥墩与水上承台')
  kit.finish(facing, '水面桥梁', 'masonry', 472, false, '谷河 · 梁端滴水线')
}
function crossSection(a) {
  const [x, z, u, v, t] = a
  const at = (r, h) => [x + u * r, h, z + v * r]
  return [
    at(0, 0.012),
    at(0.16 * t, -0.288),
    at(0.373 + 0.449 * t, -1.217 - 0.082 * t),
    at(0.984, level + 0.063),
    at(1.022, level - 0.169),
  ]
}
function fence(kit, a, b, first, last) {
  const [x, z] = a
  const line = kit.cell('谷河 · 亲水栏杆', 'metal', x, z, 278, 163)
  const post = ([x, z]) => {
    line.box(x, 0.55, z, 0.097, 1.097, 0.097, 0x405648)
    line.box(x, 0.162, z, 0.166, 0.261, 0.161, bronze)
    line.box(x, 1.136, z, 0.143, 0.072, 0.143, 0x7e7561)
  }
  if (first) post(a)
  post(b)
  for (const y of [0.422, 0.789, 1.088])
    line.bar(a, b, y, y > 1 ? 0.091 : 0.045, y > 1 ? 0.079 : 0.047, 0x42544e, 0, 0.009)
  if (first || last) {
    const p = first ? a : b
    line.box(p[0], 0.46, p[1], 0.269, 0.897, 0.268, stone)
    line.box(p[0], 0.971, p[1], 0.301, 0.16, 0.303, pale)
  }
}

const soil = new T.Color(1.13, 1.24, 0.721)
function rushes(b, rnd, x, z, d) {
  const h = 0.33 + rnd() * 0.599
  for (let i = 0; i < 7; i++) {
    const a = d + i * PI * 0.369 + rnd() * 0.264
    const s = sin(a),
      c = cos(a),
      r = 0.129 + rnd() * 0.153
    const u = x + r * c,
      v = z + r * s
    const span = 0.061 + rnd() * 0.06
    const top = [u + 0.25 * c, level + h * (0.62 + 0.5 * rnd()), v + 0.25 * s]
    const low = [u - s * span, level - 0.126, v + c * span],
      high = [u + s * span, level - 0.126, v - c * span]
    b.tri(low, high, top, i % 2 ? 0x839443 : 0xa0a648)
  }
}

export function channelWalls(kit) {
  const rock = new Stone(),
    moss = new Stone(),
    grass = new Stone(),
    curb = new Stone()
  const rnd = random(32523)
  supports(kit)
  for (const chain of survey.section.banks) {
    const cut = chain.map(crossSection)
    const n = cut.length
    const hard = chain.map(([, , , , t, d], i) => {
      const b = chain[(i + 1) % n]
      const [u, v] = quayFrame.local(chain[i][0], chain[i][1])
      if (v > -2.1 && v < 1 && u > left - 2.52 && u < right) return false
      return d > 0.406 && b[5] > 0.406 && t + b[4] < 0.959
    })
    let start = 0
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      const a = chain[i],
        b = chain[j],
        p = cut[i],
        q = cut[j]
      const length = hypot(b[0] - a[0], b[1] - a[1])
      const t = (a[4] + b[4]) * 0.5
      for (let v = 0; v < 4; v++) {
        const planted = t >= 0.354 && v < 2
        const group = planted ? grass : v >= 2 ? moss : rock
        const tint = planted ? soil : v === 0 ? 0xbbb3a2 : v === 1 ? 0xa79e8b : v === 2 ? 0x7d795e : 0x4c5548
        const scale = planted ? 5.32 : 2.829
        group.quad(
          p[v],
          q[v],
          q[v + 1],
          p[v + 1],
          tint,
          length / scale,
          (p[v][1] - p[v + 1][1]) / scale,
          start / scale,
          -p[v][1] / scale
        )
      }
      start += length
      if (hard[i]) {
        fence(kit, a, b, !hard[(i + n - 1) % n], !hard[j])
        curb.bar(a, b, 0.087, 0.48, 0.185, stone, 0, 0.018)
        curb.bar(a, b, 0.184, 0.531, 0.055, pale, 0, 0.009)
      }
      if (a[5] < 2.417 || b[5] < 2.417 || length < 0.376) continue
      const [u0, v0] = quayFrame.local(a[0], a[1])
      if (v0 > -2.1 && v0 < 1 && u0 > left - 2.52 && u0 < right) continue
      const d = -atan2(b[1] - a[1], b[0] - a[0])
      if (t < 0.297) {
        rock.bar(
          [a[0] + a[2] * 0.53, a[1] + a[3] * 0.53],
          [b[0] + b[2] * 0.53, b[1] + b[3] * 0.53],
          -0.669,
          0.113,
          0.096,
          stone
        )
      } else {
        const [x, , z] = p[3]
        const block = kit.cell('谷河 · 滨水卵石带', 'stone', x, z, 163, 162, false)
        const m = max(1, ceil(length / 0.701))
        for (let k = 0; k < m; k++) {
          const r = (k + rnd() * 0.586) / m
          const u = x + (q[3][0] - x) * r,
            v = z + (q[3][2] - z) * r
          block.sphere(
            u,
            level + 0.064 + rnd() * 0.136,
            v,
            0.438 + 0.491 * rnd(),
            0.314 + 0.31 * rnd(),
            0.483 + 0.281 * rnd(),
            k % 3 ? 0x8e836f : 0x675e4c,
            6,
            3
          )
          if (rnd() < 0.151)
            rushes(
              kit.cell('谷河 · 岸边芦苇', 'field', u, v, 187, 128, false),
              rnd,
              u + 0.29 * sin(d),
              v - 0.29 * cos(d),
              d
            )
        }
      }
    }
  }
  for (const [b, m, name] of [
    [rock, 'stone', '谷河 · 砌石驳岸'],
    [moss, 'stone', '谷河 · 水痕和青苔'],
    [grass, 'field', '谷河 · 岸坡'],
    [curb, 'masonry', '谷河 · 压顶'],
  ])
    kit.finish(b, '水岸剖面', m, 825, false, name)
}
