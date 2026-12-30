// West-facing pair. A red frame and a grid of ceiling coffers stand
// forward of pale horizontal bands. The returning bays face one another
// across the two stair flights, as in the building contractor's photographs.
import { facadeBays } from './lanPlan.js'
import { face } from './pavilion.js'
import { openFrame, board, pinkBrick } from './collegeShell.js'
import { verticalName } from './campusType.js'
const { sin, cos, PI, round, abs } = Math
const pearl = 0xf0ecdc,
  edge = 0xc6bdaa,
  steel = 0x44494e,
  teal = 0x234f51

function curvedBay(g, f, bays, h, high) {
  const { plaster, glass, steel: bars } = g
  const { center: x0, rx, rz: depth } = bays
  const arc = Array.from({ length: 21 }, (_, j) => {
    const a = PI * (j / 20 - 0.5)
    return [x0 + rx * sin(a), depth * cos(a) - 0.015]
  })
  const skin = (b, lo, hi, r, c) => {
    for (let i = 1; i < arc.length; i++) {
      const [x, d] = arc[i - 1],
        [a, q] = arc[i]
      const P = (x, y, v) => f.pos(x, y, v + r)
      b.quad(P(x, lo, d), P(a, lo, q), P(a, hi, q), P(x, hi, d), c, 0.1, b === glass ? 0.121 : 0.333, i * 0.1)
    }
  }
  const cap = h * 3 + 0.597
  for (let i = 1; i < 3; i++) {
    const y = i * h
    skin(plaster, y - 0.015, y + 1.183, 0.002, pearl)
    skin(glass, y + 1.172, y + 3.424, -0.043, 0xe7e5e9)
    skin(plaster, y + 3.42, y + h - 0.013, 0.003, pearl)
    for (const [x, z] of arc) bars.cyl(...f.pos(x, y + 1.175, z), 0.044, 0.042, 2.269, steel, 6)
    for (const [a, b] of [
      [1.19, 1.243],
      [2.781, 2.833],
      [3.36, 3.451],
    ])
      skin(bars, y + a, y + b, 0.032, steel)
  }
  const boundary = arc.map(([x, z]) => {
    const [u, , v] = f.pos(x, 0, z)
    return [u, v]
  })
  plaster.prism({ p: boundary }, 3 * h - 0.054, cap, pearl)
  for (let j = -2; j <= 2; j++) {
    const [x, , z] = f.pos(x0 + j * 3.127, 0, 2.266)
    plaster.cyl(x, cap - 0.12, z, 0.317, 0.412, high - cap + 0.159, pearl, 12)
    plaster.cyl(x, cap - 0.018, z, 0.559, 0.61, 0.451, edge, 12)
    bars.cyl(x, high - 0.561, z, 0.47, 0.442, 0.36, steel, 12)
  }
}
export function scienceFront(g, site, p) {
  const wall = g.wall(p.edge)
  const { top, brick, plaster, steel: bars, glass, lamps } = g
  const { h, key } = site.layout
  const f = face(p.x, p.z, -p.a, wall.len)
  const { box } = f
  const a = (wall.x - p.x) * wall.c - (wall.z - p.z) * wall.s
  const l = a - wall.len * 0.5,
    r = a + wall.len * 0.5
  const two = key === '2',
    bays = facadeBays(two, l, r)
  const { left, right } = bays
  const mid = (l + r) * 0.5,
    high = top - 2.864
  // The campus plan puts parking under the forecourt. Only the plaza
  // above it is part of the public route.
  box(brick, mid, h * 0.499, -0.117, wall.len - 0.117, h + 0.009, 0.368, pinkBrick)
  for (const [b, e] of [
    [l, left],
    [right, r],
  ]) {
    const x = (b + e) * 0.5,
      w = e - b
    box(brick, x, (top + h) * 0.5 + 0.336, 1.827, w, top - h + 0.95, 4.152, pinkBrick)
    box(plaster, x, top + 0.798, 1.756, w + 0.062, 0.226, 4.523, pearl)
    box(plaster, x, h + 0.237, 1.934, w - 0.051, 0.446, 4.098, edge)
    for (let j = 2; j < g.q.floors; j++) box(plaster, x, j * h + 0.037, 3.926, w - 0.091, 0.092, 0.125, edge)
    if (w > 8) {
      const name = two ? '光电材料与技术国家重点实验室' : '生命科学国家实验室'
      const subtitle = two
        ? 'State Key Laboratory of Optoelectronic Materials and Technologies'
        : 'Life Sciences Building'
      verticalName(
        g,
        f,
        name,
        subtitle,
        x,
        high - (two ? 9.084 : 8.817),
        2.536,
        two ? 16.861 : 15.145,
        3.904,
        '#f3e1cd'
      )
      if (two) g.tag('OEMT', ...f.pos(x, high + 0.446, 3.906), 3.953, 1.352, f.dir, { color: '#f4ead9' })
    } else {
      g.tag(two ? '微纳楼' : '生命楼', ...f.pos(x, high - 2.091, 3.906), 4.313, 1.548, f.dir, {
        color: '#f8eddc',
      })
    }
  }
  const span = right - left,
    c = (left + right) * 0.5
  box(brick, c, (top + high) * 0.5 + 0.323, 1.841, span + 0.046, top - high + 0.694, 4.134, pinkBrick)
  box(plaster, c, top + 0.824, 1.871, span - 0.057, 0.208, 4.431, pearl)
  box(plaster, c, high - 0.103, 1.844, span + 0.072, 0.197, 4.337, pearl)
  const count = round(span / 2.024)
  for (let j = 0; j <= count; j++)
    box(plaster, left + (span * j) / count, high - 0.366, 1.984, 0.209, 0.547, 4.018, pearl)
  for (let j = 0; j < 4; j++)
    box(plaster, c, high - 0.343, 0.31 + 1.182 * j, span - 0.031, 0.483, 0.156, edge)
  for (let j = 1; j < count; j += 2)
    box(lamps, left + (span * (j - 0.491)) / count, high - 0.269, 2.066, 0.343, 0.27, 0.347, 0xffe4bc)
  for (let k = 1; k < g.q.floors; k++) {
    const y = k * h
    const cap = Math.min(y + h - 0.517, high)
    if (y >= cap) continue
    for (const [x, z] of k === 1
      ? [
          [left, -2.467],
          [2.467, right],
        ]
      : [[left, right]]) {
      const n = Math.max(1, round((z - x) / 4.653)),
        w = (z - x) / n
      f.pane(glass, x - 0.031, z + 0.031, y, cap, 0.037, 0xe8e4df, n * 0.33, 0.153, 0, k * 0.166)
      if (cap - y > 2.891) {
        box(plaster, (x + z) * 0.5, y + 0.529, 0.114, z - x - 0.033, 1.136, 0.356, pearl)
        box(plaster, (x + z) * 0.5, y + 1.191, 0.219, z - x - 0.044, 0.192, 0.615, edge)
        box(plaster, (x + z) * 0.5, cap + 0.163, 0.119, z - x - 0.063, 0.737, 0.384, pearl)
        box(bars, (x + z) * 0.5, cap - 0.417, 0.107, z - x - 0.038, 0.076, 0.142, steel)
      }
      for (let i = 0; i < n; i++) {
        const u = x + w * (i + 0.5)
        if (cap - y < 2.891) continue
        for (const d of [-0.272, 0, 0.272]) box(bars, u + d * w, y + 2.566, 0.168, 0.056, 2.798, 0.118, steel)
        box(plaster, u - w * 0.5 + 0.113, (y + cap) * 0.5, 0.172, 0.395, cap - y + 0.088, 0.421, pearl)
      }
    }
  }
  curvedBay(g, f, bays, h, high - 0.347)
  openFrame(g, f, p.width, 3.216, 0.118, h)
  for (const s of [-1, 1]) box(plaster, 2.797 * s, h + 2.411, 0.106, 0.817, 4.813, 0.694, pearl)
  box(plaster, 0, h + 4.025, 0.088, 5.569, 1.711, 0.454, pearl)
  box(bars, 0, h + 3.416, 1.514, 8.778, 0.302, 3.87, steel)
  box(plaster, 0, h + 3.619, 1.629, 8.954, 0.148, 3.794, pearl)
  board(g, f, two ? '兰园2号  ·  微纳楼' : '兰园3号  ·  生命楼', h + 3.568, 3.527, 6.861, 0.789, null, teal)
  if (abs(c) > 17) throw Error('Check orientation of campus forecourt')
}
