import { Color } from 'three'
import { random } from '../geometry.js'
import { bark, litter, sprays, flagStone } from './redwoodFinish.js'
import survey from '../../data/sysu.json' with { type: 'json' }
const { cos, sin, PI, round, min, max } = Math,
  tau = 2 * PI

function trunk(b, x, z, h, r, rand) {
  const lean = rand() * 0.536 - 0.268,
    away = rand() * 0.508 - 0.254
  const axis = (t) => [x + lean * t ** 2, t < 0 ? -0.149 : h * t, z + away * t ** 2]
  const ring = (j, t, radius) => {
    const [u, y, v] = axis(t),
      a = (tau * j) / 15
    const d = radius * (1 + t * 0.103 * cos(3 * a) + 0.07 * sin(a * 8) + 0.086 * cos(5 * a))
    return [u + d * sin(a), y, v + d * cos(a)]
  }
  const R = 0.013 * h + 0.046
  const slices = [
    [-0.009, R * 1.71],
    [0.039, R * 1.15],
    [0.115, R],
    [0.282, 0.85 * R],
    [0.531, 0.68 * R],
    [0.776, 0.41 * R],
    [0.997, 0.027],
  ]
  for (let i = 1; i < slices.length; i++) {
    const a = slices[i - 1],
      c = slices[i]
    for (let j = 0; j < 15; j++) {
      b.quad(
        ring(j, ...a),
        ring(j + 1, ...a),
        ring(j + 1, ...c),
        ring(j, ...c),
        j % 3 ? 0xe6ded8 : 0xc5b9b0,
        1 / 15,
        (c[0] - a[0]) * h * 0.392,
        j / 15,
        a[0] * h * 0.392
      )
    }
  }
  for (let i = 0; i < 7; i++) {
    const a = (tau * i) / 7,
      rad = (0.101 + rand() * 0.099) * r
    b.beam(
      [x + sin(a) * rad, -0.063, z + cos(a) * rad],
      [x + sin(a) * R * 0.532, 0.202 + rand() * 0.21, z + cos(a) * R * 0.532],
      0.046,
      0xddc9ab,
      6,
      0.125
    )
  }
  return axis
}

const colourRamp = [
  0xa66c2e, 0xbf7532, 0xd17929, 0xe29237, 0xd59a36, 0xe7b849, 0xaba640, 0x84963e, 0x768339,
].map((c) => new Color(c))
function crown(stem, leaves, rand, axis, h, r, tint) {
  const n = round(h * 3.245),
    lower = 0.204 + rand() * 0.124
  const rootColour = colourRamp[min(8, Math.floor(tint * 9))]
  const next = colourRamp[min(8, Math.floor(tint * 9) + 1)]
  const origin = rand() * tau
  // Flatten the lower whorls and turn the upper sprays towards the leader.
  // Each fan has its own twisted cross-section so that it keeps its volume
  // from a helicopter as well as from underneath.
  for (let j = 0; j < n; j++) {
    const t = (j + 0.57) / n
    const f = lower + (0.996 - lower) * t
    const [x, y, z] = axis(f)
    const a = origin + j * 2.39996 + (rand() - 0.5) * 0.562 + 0.18 * sin(j * j + 0.72)
    const c = cos(a),
      s = sin(a)
    const radial = (0.59 + rand() * 0.629) * r * (1 - 0.794 * t ** 1.66)
    const rise = radial * (t * 0.824 + 0.468 * rand() - 0.176) + 0.218
    const swing = (rand() - 0.5) * 0.568
    const point = (q, v = 0, lift = 0) => {
      const reach = q * radial
      v += swing * q * q
      return [
        x + reach * c - v * s,
        y + rise * q - (1 - t) * 0.206 * sin(q * PI) + lift,
        z + reach * s + v * c,
      ]
    }
    const mid = point(0.637),
      tip = point(0.856)
    const l = point(0),
      size = 0.049 - 0.032 * t
    for (const [A, B, d, e] of [
      [l, mid, size, size * 0.473],
      [mid, tip, size * 0.473, 0.004],
    ]) {
      // Open tapered joints are buried in timber or in the final leaf fan.
      const at = (p, idx, R) => [
        p[0] - R * s * sin((tau * idx) / 4),
        p[1] + R * cos((tau * idx) / 4),
        p[2] + R * c * sin((tau * idx) / 4),
      ]
      for (let i = 0; i < 4; i++)
        stem.quad(at(A, i, d), at(A, i + 1, d), at(B, i + 1, e), at(B, i, e), 0x6c4228)
    }
    const tilt = 0.36 * (rand() - 0.5)
    for (let k = 0; k < 2; k++) {
      const pitch = tilt + k * (PI * 0.47)
      const w = radial * (0.276 + rand() * 0.218) + 0.137
      const shade = rootColour
        .clone()
        .lerp(next, 0.572 * rand())
        .multiplyScalar((0.712 + t * 0.562) * (0.847 + rand() * 0.538))
      const bend = 0.346 * rand()
      const end = (side, q) => {
        const wd = (1 - bend * q) * side * w
        const p = point(q, wd * cos(pitch), wd * sin(pitch) + bend * q * 0.53)
        p[1] = max(2.254 + 0.146 * t + 0.091 * q + 0.036 * side, p[1])
        return p
      }
      const i = leaves.c.length
      leaves.quad(end(-1, 0), end(1, 0), end(1, 1.034), end(-1, 1.034), shade)
      for (let n = 0; n < 6; n++) leaves.c[i + n] *= 0.582
    }
  }
}
function fall(plate, x, z, w, nearby) {
  const u = w * 0.606
  let layer = 0
  const mask = nearby.reduce(
    (a, p) => (Math.abs(x - p.x) < p.u + u && Math.abs(z - p.z) < p.u + u ? a | (1 << p.layer) : a),
    0
  )
  while (mask & (1 << layer)) layer++
  nearby.push({ x, z, u, layer })
  const f = (dx, dz) => [x + dx * u, 0.023 + 0.0021 * layer, z + dz * u]
  plate.quad(f(-1, 1), f(1, 1), f(1, -1), f(-1, -1), 0xe9dbbd)
}
export function redwoods(kit) {
  const { trees, stones } = survey.cypress
  const graniteFinish = flagStone(kit)
  const wood = bark(kit),
    plume = sprays(kit),
    mat = litter(kit)
  const road = ['谷河水杉径', '北学院楼石板路']
  const rand = random(205688)
  // A continuous compacted aggregate base below the turf links the flags.
  // The turf remains visible between the stepping stones.
  for (const q of survey.walks.filter((p) => p.stone)) {
    kit.owner('绿化 · ' + q.name)
    const [x, z] = q.p[0]
    const course = kit.cell('步道 · 级配碎石垫层', 'masonry', x, z, 135, 118, false)
    const sections = q.p.map(([x, z], i) => {
      const p = q.p[max(0, i - 1)],
        v = q.p[min(i + 1, q.p.length - 1)]
      const a = Math.atan2(v[1] - p[1], v[0] - p[0])
      const at = (w, y) => [x - w * sin(a), y, z + w * cos(a)]
      return [at(-0.61, -0.193), at(0.61, -0.193), at(0.61, -0.106), at(-0.61, -0.106)]
    })
    for (let i = 1; i < sections.length; i++) {
      const p = sections[i - 1],
        r = sections[i]
      for (let k = 0; k < 4; k++) {
        const j = (k + 1) % 4
        course.quad(p[k], r[k], r[j], p[j], 0x84776a)
      }
    }
    course.quad(...sections[0], 0x84776a)
    course.quad(...sections.at(-1).toReversed(), 0x84776a)
  }
  const granite = [0xd4c8ad, 0xd6cec1, 0xbfb6a1, 0xdad9c3, 0xbab3a0]
  for (const [x, z, a, w, d, id] of stones) {
    kit.owner('绿化 · ' + road[id])
    const rock = kit.cell('步道 · 汀步', graniteFinish, x, z, 284, 109, false)
    const tone = granite[Math.floor(granite.length * rand())]
    const j = rock.uv.length
    const top = 0.041 + rand() * 0.009,
      base = -0.149
    rock.box(x, (base + top) * 0.5, z, w, top - base, d, new Color(tone).multiplyScalar(1.495), a)
    rock.uv.splice(j + 32, 8, 0, 0, 0, 1, 1, 1, 1, 0)
  }
  const nearby = []
  for (const [x, z, h, r, t, id] of trees) {
    kit.owner('绿化 · ' + road[id])
    const trunkwood = kit.cell('水杉 · 主干与根系', wood, x, z, 472, 117)
    const bare = kit.cell('水杉 · 四向骨枝', 'masonry', x, z, 178, 117)
    const fan = kit.cell('水杉 · 落羽形叶簇', plume, x, z, 496, 117)
    const axis = trunk(trunkwood, x, z, h, r, rand)
    crown(bare, fan, rand, axis, h, r, t)
    const plate = kit.cell('林下落叶', mat, x, z, 127, 117, false)
    fall(plate, x, z, min(5.867, max(3.61, r * 1.77)), nearby)
  }
  kit.owner('地表与路网')
}
