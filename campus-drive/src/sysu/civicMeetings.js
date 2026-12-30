import { civicVenue, boardRooms, civicFurniture, b101 } from './civicPlan.js'
import { face } from './pavilion.js'
import { board } from './collegeShell.js'
import { chair, deskKit } from './conference.js'

const { PI } = Math
const sides = [-1, 1]
const { h } = civicVenue.layout
const walnut = 0x865332,
  oak = 0xcb9b69,
  green = 0x174839,
  white = 0xf2e9cd,
  steel = 0x78694c
function seat(g, f, u, y, v, a, color) {
  const [x, Y, z] = f.pos(u, y, v)
  chair(g, x, Y, z, f.dir + a, color)
}
function meeting(g, t) {
  const f = face(t.x, t.z, t.a)
  const { width: w, depth: d, side, ends } = t
  const { trim, fittings, lamps } = g
  const y = t.i * h
  f.box(trim, 0, y + 0.785, 0, w, 0.117, d, walnut)
  f.box(fittings, 0, y + 0.846, 0, w - 0.066, 0.029, d - 0.032, oak)
  f.box(fittings, 0, y + 0.864, 0, w - 1.433, 0.028, d - 0.994, 0x79644a)
  f.box(fittings, 0, y + 0.881, 0, w - 1.514, 0.019, d - 1.063, 0x407561)
  let count = 0
  for (const k of sides) {
    f.box(trim, 0, y + 0.407, k * (d * 0.5 - 0.442), w - 0.97, 0.756, 0.186, walnut)
    for (let j = 0; j < side; j++) {
      const a = w * ((j + 0.5) / side - 0.5)
      seat(g, f, a, y, k * (d * 0.5 + 0.385), k < 0 ? 0 : PI, t.color)
      deskKit(g, f, k, a, y + 0.864, k * (d * 0.5 - 0.267), j)
      count++
    }
    for (let j = 0; j < ends; j++) {
      const a = d * ((j + 0.5) / ends - 0.5)
      seat(g, f, k * (w * 0.5 + 0.382), y, a, -k * PI * 0.5, t.color)
      f.box(fittings, k * (w * 0.5 - 0.283), y + 0.871, a, 0.219, 0.026, 0.364, white)
      count++
    }
  }
  if (count !== (t.id === 'B202' ? 10 : 40)) throw Error(t.id + ' seat count')
  for (let j = -1; j <= 1; j++) {
    f.box(trim, 0, y + h - 0.59, j * d * 0.357, w * 0.921, 0.143, 0.234, steel)
    f.box(lamps, 0, y + h - 0.661, j * d * 0.357, w * 0.878, 0.043, 0.164, 0xffe4ba)
  }
  const wall =
    t.id === 'A301'
      ? face(-26.73, -46.241, PI / 2)
      : t.id === 'B201'
        ? face(6.833, 37.871, PI)
        : face(-49.136, -5.613, PI / 2)
  for (const s of sides) wall.box(trim, s * 1.658, y + 1.159, 0, 0.104, 2.24, 0.105, steel)
  wall.box(trim, 0, y + 2.055, 0, 4.152, 2.017, 0.192, 0x2c302c)
  wall.box(lamps, 0, y + 2.055, 0.104, 3.994, 1.885, 0.046, 0x265448)
  g.tag(t.id + ' 会议室', ...wall.pos(0, y + 2.089, 0.129), 3.761, 0.838, wall.dir, {
    sub: 'CONFERENCE CENTRE',
  })
}
function talk(g) {
  const { x, first, spacing, gap, n, run } = b101
  const { wood, lobby, trim, lamps, joinery } = g
  for (let j = 0; j < n; j++) {
    const z = first + j * run
    for (const s of sides) {
      const a = x + s * (gap + spacing * 2.5)
      wood.box(a, 0.763, z + 0.282, 5 * spacing - 0.014, 0.075, 0.39, 0xb78556)
      wood.box(a, 0.571, z + 0.367, 5 * spacing - 0.052, 0.346, 0.051, 0xa5724c)
      for (const e of [-1, 0, 1])
        trim.box(a + e * (spacing * 2.5 - 0.236), 0.401, z + 0.369, 0.052, 0.761, 0.049, 0x6a6054)
      for (let k = 0; k < 5; k++) {
        const u = x + s * (gap + (k + 0.5) * spacing)
        joinery.box(u, 0.472, z - 0.185, 0.492, 0.12, 0.413, 0x596b70)
        joinery.box(u, 0.778, z - 0.391, 0.488, 0.671, 0.083, 0x6a7982)
        wood.box(u, 0.79, z - 0.444, 0.447, 0.463, 0.059, 0xb47943)
        for (const e of sides) trim.box(u + e * 0.204, 0.272, z - 0.153, 0.041, 0.483, 0.378, 0x525253)
        if ((5 * j + k) % 8 === 2) wood.box(u, 0.811, z + 0.277, 0.334, 0.029, 0.226, white)
      }
    }
  }
  lobby.box(x, 2.016, 37.862, 9.677, 2.778, 0.184, green)
  wood.box(x, 2.018, 37.755, 5.857, 2.672, 0.083, 0x292d29)
  lamps.box(x, 2.017, 37.702, 5.71, 2.563, 0.043, 0xe0e9df)
  g.tag('B101 讲学厅', x, 2.204, 37.678, 4.438, 0.773, PI, {
    sub: 'SUN YAT-SEN UNIVERSITY',
    color: '#265344',
  })
  wood.box(x, 0.578, 35.568, 1.849, 1.102, 0.827, walnut)
  wood.box(x, 1.153, 35.568, 2.063, 0.084, 0.904, oak)
  g.tag('中山大学', x, 0.683, 35.151, 1.59, 0.38, PI)
  for (const s of sides) {
    for (let j = 0; j < 5; j++) {
      const a = x + s * 3.309,
        z = 23.468 + 2.472 * j
      trim.box(a, 3.639, z, 1.548, 0.223, 0.642, 0x696963)
      lamps.box(a, 3.517, z, 1.434, 0.032, 0.547, 0xffe9c1)
    }
  }
}
function benches(g) {
  for (const r of civicFurniture.filter((t) => t.type === 'bench')) {
    const f = face(r.x, r.z, r.a)
    const y = r.i * h
    for (const s of sides) {
      f.box(g.trim, s * r.w * 0.333, y + 0.234, 0, 0.115, 0.453, 0.53, steel)
      f.box(g.trim, s * r.w * 0.333, y + 0.677, -0.314, 0.065, 0.664, 0.061, steel)
    }
    for (let j = -2; j <= 2; j++) f.box(g.wood, 0, y + 0.476, j * 0.134, r.w, 0.075, 0.119, 0xa1754e)
    for (let j = 0; j < 3; j++)
      f.box(g.wood, 0, y + 0.626 + j * 0.151, -0.313, r.w - 0.067, 0.123, 0.072, 0x966744)
  }
}
export function meetingRooms(g) {
  for (const t of boardRooms) meeting(g, t)
  talk(g)
  benches(g)
  for (const [name, x, z, a, y] of [
    ['B101 讲学厅', 7.85, 20.335, PI, 0],
    ['B201 会议室', 7.85, 20.335, PI, h],
    ['A301 会议室', -12.873, -49.173, PI, h * 2],
    ['B202 会议室', -39.179, -5.691, PI / 2, h],
  ]) {
    const f = face(x, z, a)
    board(g, f, name, y + 3.021, 0.057, 2.741, 0.576)
    for (const s of sides) f.box(g.trim, s * 1.137, y + 3.483, 0.02, 0.042, 0.693, 0.053, steel)
  }
}
