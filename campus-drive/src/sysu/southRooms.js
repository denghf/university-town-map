// Ten public rooms along the two 5F links. Furnishings are aligned to
// southPlan, including the gaps by the western and eastern walls.
import { face } from './pavilion.js'
import { board } from './collegeShell.js'
import { southVenue as v, southFixtures } from './southPlan.js'
import { chair, deskKit } from './conference.js'
import { spines, racks } from './books.js'
import { random } from '../geometry.js'
import { shrub } from './greenery.js'
const { sin, cos, PI } = Math
const ivory = 0xf2e7cf,
  gold = 0xb19759,
  green = 0x20534b,
  dark = 0x302e2e,
  ash = 0x737069,
  oak = 0xaf7e4b
const sides = [-1, 1]
// A sloping six-sided specimen with separate side and termination facets.
function specimen(batch, x, y, z, height, radius, tilt, tint, phase) {
  const p = (i, r, h) => [
    x + tilt * h + sin(phase + (PI * i) / 3) * r,
    y + h,
    z + cos(phase + (PI * i) / 3) * r,
  ]
  const top = p(0, 0, height)
  for (let i = 0; i < 6; i++) {
    const a = p(i, radius, 0),
      b = p(i + 1, radius, 0)
    const c = p(i + 1, radius * 0.869, height * 0.79),
      d = p(i, radius * 0.869, height * 0.79)
    batch.quad(a, b, c, d, tint[i % 3])
    batch.tri(d, c, top, tint[(i + 1) % 3])
  }
}
const tones = [
  [0x70b8b0, 0x6aa59f, 0x9fd2c1],
  [0x8d799b, 0x706391, 0xbba6ca],
  [0xe4b775, 0xd6a056, 0xdd9352],
]
function display(g, b, y, rnd) {
  const { x, z, type, q } = b
  const { trim, joinery, panes, lamps, fittings } = g
  const plant = type === 'plant',
    rock = type === 'rock'
  const index = z < q.z ? 0 : z > q.z ? 2 : 1
  const key = plant
    ? ['林下', '花境', '灌木']
    : rock
      ? ['脉石', '砾石', '原石']
      : ['六方柱', '晶簇', '双锥体']
  joinery.box(x, y + 0.436, z, 4.056, 0.828, 1.832, green)
  trim.box(x, y + 0.092, z, 4.127, 0.123, 1.948, gold)
  trim.box(x, y + 0.838, z, 4.311, 0.129, 2.061, gold)
  joinery.box(x, y + 0.908, z, 4.154, 0.092, 1.922, plant ? 0x926244 : 0xede5d9)
  for (const s of sides) {
    const f = face(x, z, (s * PI) / 2)
    board(g, f, key[index], y + 0.487, 2.066, 1.156, 0.452, '0' + (index + 1), green)
    f.box(panes, 0, y + 1.716, 2.059, 1.986, 1.582, 0.022, 0x86b7b6)
    for (const d of sides) trim.box(x + s * 2.062, y + 1.722, z + d * 0.952, 0.057, 1.598, 0.057, green)
    trim.box(x, y + 2.499, z + 0.948 * s, 4.166, 0.066, 0.057, gold)
    lamps.box(x, y + 2.448, z + 0.937 * s, 3.981, 0.043, 0.052, 0xffebce)
  }
  trim.box(x, y + 2.506, z, 4.24, 0.091, 1.974, green)
  for (let i = 0; i < 5; i++)
    for (const s of sides) {
      const u = x + (i - 2) * 0.75,
        t = z + s * 0.418
      if (plant) {
        const p = 0.416 + rnd() * 0.296
        joinery.cyl(u, y + 0.934, t, 0.287, 0.19, 0.391, 0xa26345, 11)
        shrub(g.green, rnd, u, y + 1.278, t, p, index === 1 ? 0.497 : 0.034)
        if (i % 2 === 0) shrub(g.green, rnd, u + 0.04, y + 1.256, t, p * 0.674, 0.073)
      } else {
        const h = rock ? 0.41 + rnd() * 0.373 : 0.696 + rnd() * 0.699
        specimen(
          fittings,
          u,
          y + 0.93,
          t,
          h,
          rock ? 0.331 : 0.189 + rnd() * 0.077,
          (rnd() - 0.5) * 0.249,
          tones[index],
          rnd() * 4
        )
        if (!rock && i % 2 === 0)
          specimen(fittings, u + 0.233, y + 0.936, t - 0.181, h * 0.66, 0.145, 0.174, tones[index], rnd() * 5)
      }
    }
}
function meeting(g, b, y) {
  const { trim, joinery, fittings } = g
  const { x, z, q } = b,
    large = q.kind === 'meeting'
  const a = large ? PI / 2 : 0
  const f = face(x, z, a),
    { box } = f
  const w = large ? 9.897 : 4.114,
    d = large ? 2.231 : 1.411
  box(joinery, 0, y + 0.815, 0, w, 0.139, d, large ? 0x653d2d : 0xa27645)
  box(trim, 0, y + 0.738, 0, w - 0.047, 0.061, d - 0.098, dark)
  box(joinery, 0, y + 0.408, 0, w - 0.601, 0.697, 0.731, 0x734e35)
  box(joinery, 0, y + 0.892, 0, w - 0.261, 0.043, d * 0.277, large ? 0x554a41 : green)
  for (const s of sides) {
    for (let i = 0; i < (large ? 9 : 4); i++) {
      const u = large ? 1.035 * (i - 4) : 0.948 * (i - 1.5)
      const p = f.pos(u, y, (d * 0.5 + 0.364) * s)
      chair(g, ...p, a + (s > 0 ? PI : 0), large ? 0x373132 : 0x316057)
      if (large) {
        box(joinery, u, y + 0.969, (d * 0.5 + 0.638) * s, 0.565, 0.664, 0.094, dark)
        if (i % 3 === 1) {
          box(trim, u, y + 0.913, 0.744 * s, 0.524, 0.063, 0.411, dark)
          box(trim, u, y + 1.132, 0.562 * s, 0.514, 0.394, 0.032, dark)
          box(fittings, u, y + 1.144, 0.584 * s, 0.471, 0.319, 0.026, 0x76969c)
        } else deskKit(g, f, s, u, y + 0.887, 0.699 * s, i)
      } else if (!(i % 2)) box(fittings, u, y + 0.905, 0.45 * s, 0.394, 0.044, 0.27, ivory)
    }
  }
}

function partition(g, b, y) {
  const { trim, joinery, panes } = g
  const { x, z, d } = b
  const f = face(x, z, PI * 0.5)
  const { box } = f
  box(joinery, 0, y + 0.422, 0, d, 0.891, 0.232, oak)
  box(trim, 0, y + 0.846, 0, d + 0.043, 0.07, 0.266, gold)
  box(joinery, 0, y + 3.705, 0, d, 0.841, 0.226, ivory)
  box(trim, 0, y + 3.273, 0, d + 0.032, 0.061, 0.251, ash)
  const n = Math.ceil(d / 1.92),
    length = d / n
  for (let i = 0; i < n; i++) {
    const c = (i - (n - 1) * 0.5) * length
    box(panes, c, y + 2.042, 0, length - 0.02, 2.442, 0.032, 0x9cc4bf)
    box(trim, c + length * 0.5, y + 2.047, 0, 0.07, 2.466, 0.118, ash)
  }
  box(trim, 0, y + 1.276, 0, d - 0.086, 0.087, 0.041, green)
  box(trim, 0, y + 1.588, 0, d - 0.058, 0.024, 0.04, gold)
}
function equipment(g, q, hang) {
  const { x, z, k, w, d, name, kind } = q
  const y = k * v.layout.h
  const { joinery, wood, trim, lobby, lamps } = g
  const door = face(x, z - 6.762, -PI / 2)
  for (const s of sides) {
    door.box(joinery, s * 1.068, y + 1.707, 0, 0.167, 3.368, 0.319, green)
    door.box(trim, s * 1.108, y + 1.704, 0, 0.053, 3.377, 0.352, gold)
  }
  door.box(wood, 0, y + 3.604, 0, 2.211, 0.964, 0.235, oak)
  door.box(trim, 0, y + 3.152, 0, 2.221, 0.127, 0.357, gold)
  board(g, door, name, y + 3.613, 0.149, 2.415, 0.638, k + 1 + 'F　·　' + (x > 0 ? 'AB' : 'BC'), green)
  door.box(lamps, 0, y + 3.079, 0, 1.944, 0.073, 0.163, 0xffedc7)
  const east = face(x + w, z, -PI / 2)
  const talk = kind === 'meeting' || kind === 'tables'
  for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * 3.786
    const id = (i + (x > 0 ? 0 : 4) + k) % 8
    hang(id, ...east.pos(a, y + 2.012, 0.112), 2.967, east.dir, false)
    east.box(trim, a, y + 3.411, 0.126, 2.029, 0.099, 0.285, ash)
    east.box(lamps, a, y + 3.36, 0.19, 1.991, 0.073, 0.121, 0xffe2b0)
  }
  const panel = face(x + w * 0.5, z + d * 0.5, PI)
  const color = talk ? 0xc79753 : 0xb28149
  for (let i = -11; i <= 11; i++) {
    panel.box(wood, i * 0.451, y + 2.016, 0.096, 0.434, 4.118, 0.113, i % 4 ? color : oak)
  }
  for (const s of sides) {
    panel.box(trim, 3.938 * s, y + 2.119, 0.189, 0.287, 3.614, 0.234, dark)
    panel.box(lamps, 3.938 * s, y + 2.121, 0.318, 0.123, 3.308, 0.063, 0xffedd8)
  }
  panel.box(trim, 0, y + 2.164, 0.179, 5.533, 2.729, 0.203, dark)
  panel.box(lobby, 0, y + 2.156, 0.282, 5.386, 2.598, 0.091, talk ? 0xf2eee2 : green)
  panel.box(trim, 0, y + 1.427, 0.344, 3.867, 0.032, 0.042, gold)
  const tone = talk ? '#155046' : '#ffdeb4'
  g.tag('中 山 大 学', ...panel.pos(0, y + 2.961, 0.3298), 3.086, 0.512, PI, { color: tone })
  g.tag(name, ...panel.pos(0, y + 2.129, 0.3298), 4.893, 0.784, PI, {
    color: tone,
    sub: talk ? 'SEMINAR' : 'COLLECTION',
  })
  const rear = face(x + w * 0.5, z - d * 0.5, 0)
  rear.box(joinery, 0, y + 2.112, 0.091, 6.061, 2.06, 0.152, dark)
  rear.box(lobby, 0, y + 2.117, 0.186, 5.843, 1.874, 0.099, green)
  rear.box(wood, 0, y + 1.14, 0.242, 5.923, 0.103, 0.241, oak)
  for (const s of sides) rear.box(trim, s * 1.427, y + 1.217, 0.276, 0.286, 0.073, 0.092, ivory)
  for (let i = -1; i <= 1; i++) {
    const mid = z + 3.706 * i
    trim.box(x + w * 0.5, y + 3.729, mid, 3.322, 0.119, 0.486, ash)
    lamps.box(x + w * 0.5, y + 3.644, mid, 3.211, 0.098, 0.357, 0xfff5e5)
    for (const s of sides) trim.box(x + w * 0.5 + 1.317 * s, y + 3.937, mid, 0.038, 0.351, 0.032, dark)
  }
}
export function southRooms(g, hang) {
  g.shelf = g.layer('筱园南楼 · 资料架', 'hall', 213)
  g.sheet = g.layer('筱园南楼 · 书脊', spines(g.kit), 127, false)
  const rnd = random(1567)
  for (const q of v.layout.rooms) equipment(g, q, hang)
  for (const [k, list] of southFixtures.entries()) {
    const y = k * v.layout.h
    for (const b of list) {
      if (b.type === 'partition') partition(g, b, y)
      else if (b.type === 'shelves')
        racks(g, { i: k + 1, y, shelves: [{ x: b.x, z: b.z, len: b.d, dir: PI / 2 }] })
      else if (b.type === 'desk') meeting(g, b, y)
      else display(g, b, y, rnd)
    }
  }
}
