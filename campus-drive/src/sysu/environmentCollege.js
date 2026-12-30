import * as T from 'three'
import { environmentInside } from './environmentInside.js'
import { ecoWindow } from './ecoWindow.js'
import { face } from './pavilion.js'
import { architect, elevations, rooftop, board, openFrame } from './collegeShell.js'
import { verticalName } from './campusType.js'
import { env, panel as b, seats } from './environmentPlan.js'
import { random } from '../geometry.js'
import { shrub } from './greenery.js'
import { lectern, upholstered } from './auditorium.js'
import { deskKit } from './conference.js'

const { PI } = Math
const bronze = 0x8a6239,
  cream = 0xeee7d6,
  grey = 0x9d9889,
  cap = 0xdccdb2,
  iron = 0x494245,
  dark = 0x272831,
  oak = 0x935c3b,
  warm = 0xffdfad
const clay = new T.Color(1.49, 1.737, 1.74)
function tower(g) {
  const { brick, step, top, plaster, steel, glass } = g
  // Narrow strips on the west end. Every high bay has two paired windows
  // with individually recessed dark heads, pale stone sills and jambs.
  for (const i of [21, 22, 23]) {
    const f = g.wall(i),
      { box, len, pane } = f
    const L = len / 2
    box(brick, 0, (top + 0.92) / 2, -0.136, len - 0.012, top + 0.95, 0.321, clay)
    for (let j = 0; j < 6; j++) {
      box(plaster, 0, 0.417 + j * 0.713, 0.041, len - 0.019, 0.25, 0.121, j === 0 ? grey : cap)
    }
    box(plaster, 0, step - 0.32, 0.026, len + 0.027, 0.139, 0.298, cream)
    box(steel, 0, top + 0.86, 0.057, len - 0.021, 0.114, 0.327, grey)
    const sets = i === 22 ? [-3.494, 0.993] : i === 21 ? [0] : [-3.521]
    for (let j = 1; j < 6; j++) {
      const y = j * step
      box(steel, 0, y + 0.05, 0.034, len - 0.056, 0.05, 0.077, 0x826359)
      for (const pos of sets)
        for (const side of [-1, 1]) {
          const x = pos + side * 0.554,
            w = 0.663
          box(plaster, x, y + 2.316, 0.063, w + 0.137, 3.662, 0.154, cap)
          pane(
            glass,
            x - 0.5 * w,
            x + 0.5 * w,
            y + 0.622,
            y + 4.013,
            0.143,
            0xf2d8b9,
            0.089,
            0.154,
            0.31,
            0.471
          )
          box(steel, x, y + 1.334, 0.113, w + 0.013, 0.062, 0.131, iron)
          box(steel, x, y + 3.444, 0.112, w + 0.033, 0.088, 0.127, iron)
          box(plaster, x, y + 0.536, 0.13, w + 0.206, 0.154, 0.217, cream)
        }
    }
    if (i === 22) {
      verticalName(
        g,
        f,
        '环境科学与工程学院',
        'School of Environmental Science and Engineering',
        4.517,
        18.39,
        2.614,
        18.153,
        0.045,
        '#835836'
      )
      for (let i = 0; i < 3; i++) box(steel, -L + 0.728, 11.676 + i * 6.429, 0.08, 0.221, 0.162, 0.221, grey)
    }
  }
}
function frontage(g) {
  const { brick, plaster, steel, step, glass, panes, top, lamps } = g
  const f = g.wall(25)
  const { box } = f
  box(brick, 0, (step + top) / 2, -0.135, f.len - 0.04, top - step + 1.149, 0.314, clay)
  f.pane(glass, -3.91, 3.91, step, top, 0.116, 0xfff0dc, 0.398, 0.814, 0.771, 0.101)
  for (const x of [-3.881, -2, 0, 2, 3.881])
    box(steel, x, (top + step) / 2, 0.144, 0.132, top - step + 0.037, 0.124, grey)
  for (let j = 1; j <= 6; j++) box(plaster, 0, j * step, 0.22, 8.183, 0.263, 0.36, cream)
  for (const s of [-1, 1]) {
    box(brick, s * 3.273, 2.248, -0.132, 2.163, 4.712, 0.391, clay)
    box(steel, s * 3.23, 1.927, 0.094, 1.786, 3.636, 0.246, iron)
    box(glass, s * 3.229, 1.927, 0.209, 1.691, 3.371, 0.117, 0x678481)
  }
  box(plaster, 0, 3.895, 0.011, 4.62, 1.694, 0.386, cream)
  openFrame(g, f, 4.437, 3.162, 0.092)
  box(steel, 0, 3.602, 2.388, 8.138, 0.238, 5.343, iron)
  for (let j = -3; j <= 3; j++) box(lamps, j * 1.067, 3.479, 2.296, 0.117, 0.066, 3.712, warm)
  for (const s of [-1, 1]) box(plaster, s * 3.737, 1.793, 4.061, 0.528, 3.612, 0.519, cap)
  const port = face(0, 4.975, 0, 8.496)
  board(
    g,
    port,
    '环境科学与工程学院',
    3.979,
    0.017,
    7.12,
    0.852,
    'SCHOOL OF ENVIRONMENTAL SCIENCE AND ENGINEERING',
    0x684630
  )
  // South-facing ground windows of B103.
  const win = g.wall(27)
  win.box(plaster, 0, 0.518, 0, win.len - 0.033, 1.056, 0.293, 0xd2c1a0)
  win.box(brick, 0, 3.947, 0, win.len - 0.041, 1.206, 0.291, clay)
  const bridge = 8.711
  for (const [a, b] of [
    [-win.len * 0.5, bridge - 1.575],
    [bridge + 1.575, win.len * 0.5],
  ]) {
    const w = b - a,
      x = (a + b) * 0.5
    win.box(brick, x, 6.876, -0.156, w - 0.019, 4.81, 0.392, clay)
    win.box(plaster, x, 5.458, 0.103, w - 0.063, 0.391, 0.371, cream)
    const n = Math.max(1, Math.round(w / 3.262))
    for (let i = 0; i < n; i++) {
      const j = a + ((i + 0.5) * w) / n,
        l = (w / n) * 0.352
      win.pane(glass, j - l, j + l, 5.659, 8.522, 0.047, 0x9fb6b4, 0.153, 0.216, 0.116, 0.141)
      win.box(steel, j, 7.131, 0.08, 0.103, 2.982, 0.137, cap)
      win.box(plaster, j, 5.611, 0.106, 2 * l + 0.211, 0.165, 0.431, cream)
    }
  }
  win.pane(panes, -win.len / 2, win.len / 2, 0.953, 3.662, 0.015, 0xb7d2d3)
  win.pane(panes, win.len / 2, -win.len / 2, 0.961, 3.669, -0.026, 0x94becd)
  for (let j = -9; j <= 9; j++) {
    const u = j * 1.467
    win.box(steel, u, 2.203, 0.037, 0.122, 2.487, 0.26, grey)
    if (j % 3 === 0) win.box(brick, u, 2.187, 0.101, 0.661, 4.636, 0.639, clay)
  }
  for (const y of [1.008, 3.141, 3.617]) win.box(steel, 0, y, 0.024, win.len - 0.029, 0.112, 0.257, iron)
  for (let j = 0; j < 6; j++) g.wall(29).box(plaster, 0, 0.479 + j * 0.679, 0.152, 34.797, 0.182, 0.412, cap)
  const pier = g.wall(28)
  pier.box(plaster, 0, 13.983, 0.035, pier.len - 0.078, 28.081, 0.391, cream)
  // A full-height glass stair tower beside the lower bridge.
  const tower = face(33.061, 8.618, -PI / 2, 4.72)
  for (const u of [-1.871, 1.871]) tower.box(plaster, u, 15.07, 0.314, 0.398, 30.172, 0.922, cream)
  tower.box(glass, 0, 14.987, 0.172, 3.617, 29.644, 0.278, 0x689593)
  tower.box(plaster, 0, 29.616, 0.094, 4.152, 1.441, 1.057, cream)
  for (let j = 0; j < 14; j++) tower.box(steel, 0, 1.389 + j * 2.051, 0.297, 3.5, 0.093, 0.159, iron)
  tower.box(steel, 0, 14.592, 0.277, 0.122, 28.688, 0.186, grey)
}
function foyer(g) {
  const { lobby, lamps, trim, wood, tile } = g
  tile.box(-0.164, -0.087, -6.19, 9.118, 0.273, 14.047, 0xdcd5b7)
  lobby.box(-4.521, 2.126, -6.48, 0.274, 4.451, 13.421, 0xe8e1cf)
  lobby.box(-0.111, 2.183, -12.973, 9.41, 4.53, 0.312, cream)
  lobby.box(-0.128, 4.203, -6.233, 9.398, 0.244, 13.462, 0xdedad4)
  for (let j = 0; j < 8; j++) {
    const d = -3.726 + j * 0.959
    wood.box(d, 2.476, -12.753, 0.92, 3.431, 0.172, 0x9e583a)
  }
  board(
    g,
    face(0, -12.672, 0, 6.62),
    '樱园二号',
    2.543,
    0.027,
    4.913,
    1.135,
    'SCHOOL OF ENVIRONMENTAL SCIENCE AND ENGINEERING',
    0x305147
  )
  for (const s of [-1, 1])
    for (let j = 0; j < 5; j++) {
      const d = 1.381 + j * 2.353
      trim.box(2.184 * s, 4.052, -d, 0.846, 0.139, 0.818, grey)
      lamps.box(2.184 * s, 3.995, -d, 0.783, 0.052, 0.757, 0xffe8c8)
    }
  const rnd = random(315)
  for (let i = 0; i < 3; i++) {
    const x = -3.95,
      z = -8.891 - i * 1.539
    trim.cyl(x, 0.041, z, 0.449, 0.285, 0.636, 0x774632, 10)
    shrub(g.green, rnd, x, 0.59, z, 0.809, 0.116)
  }
}

function audience(g) {
  const { tile, lobby, lamps, trim, wood, joinery, fittings } = g
  const { entry, mid, door, back, high } = b
  const span = back - entry
  tile.box((entry + back) * 0.5, -0.071, -mid, span + 0.054, 0.226, 16.739, 0xe4d3b0)
  lobby.box((entry + back) * 0.5, 4.297, -mid, span + 0.14, 0.273, 16.829, 0xe5e5e0)
  lobby.box((entry + back) * 0.5, 2.096, -high - 0.144, span + 0.251, 4.232, 0.243, cream)
  // An exit at the back opens onto the stair to the science buildings.
  const rear = 11.028
  for (const [a, b] of [
    [mid - 8.37, rear - 1.281],
    [rear + 1.281, mid + 8.37],
  ]) {
    lobby.box(back + 0.079, 2.102, -(a + b) / 2, 0.233, 4.322, b - a, cream)
  }
  lobby.box(back + 0.079, 3.683, -rear, 0.231, 1.032, 2.646, cream)
  for (const s of [-1, 1]) wood.box(back + 0.071, 1.613, -rear + s * 1.223, 0.417, 3.319, 0.166, oak)
  wood.box(back + 0.071, 3.235, -rear, 0.422, 0.155, 2.521, oak)
  board(
    g,
    face(back - 0.09, -rear, -PI / 2, 2.781),
    '北实验楼连廊',
    3.713,
    0.054,
    2.531,
    0.575,
    'SCIENCE GALLERY',
    0x315043
  )
  lobby.box(entry, 2.095, -3.08, 0.26, 4.357, 13.364, cream)
  lobby.box(entry, 2.091, -12.533, 0.261, 4.367, 0.881, cream)
  lobby.box(entry, 3.644, -door, 0.291, 1.103, 2.679, oak)
  for (const s of [-1, 1]) {
    wood.box(entry, 1.646, -door + s * 1.214, 0.364, 3.387, 0.168, oak)
    fittings.box(entry + 0.206, 1.652, -door + s * 1.156, 0.118, 0.459, 0.076, bronze)
  }
  board(
    g,
    face(entry - 0.105, -door, -PI / 2, 2.83),
    'B103  讲学厅',
    3.54,
    0.068,
    2.831,
    0.671,
    'SESE   /   LECTURE HALL',
    0x454d3c
  )
  const f = face(4.811, -mid, PI / 2, 10.41)
  for (let j = 0; j < 10; j++) {
    f.box(joinery, (j - 4.5) * 1.024, 2.128, 0.114, 0.989, 4.194, 0.292, 0x803c34)
  }
  f.box(trim, 0, 2.249, 0.364, 5.702, 3.406, 0.158, 0x2b2726)
  f.box(lobby, 0, 2.261, 0.443, 5.493, 3.297, 0.056, 0xe6dbc4)
  f.box(wood, 0, 3.493, 0.481, 5.462, 0.639, 0.034, 0x36705a)
  g.tag('环境科学与工程学院', ...f.pos(0, 3.486, 0.499), 4.411, 0.53, f.dir, { color: '#f2e6c1' })
  g.tag('永銮论坛', ...f.pos(0, 2.34, 0.474), 4.177, 1.059, f.dir, {
    sub: 'YONGLUAN FORUM',
    color: '#305740',
  })
  f.box(joinery, 0, 0.853, 0.478, 5.62, 0.228, 0.054, 0x36705a)
  lectern(g, 6.407, 0, -mid + 3.316)
  wood.box(6.968, 0.812, -mid - 0.575, 1.017, 0.126, 4.582, 0x854d2c)
  joinery.box(7.301, 0.432, -mid - 0.574, 0.121, 0.772, 4.46, 0x7a442b)
  for (const s of [-1, 1]) {
    joinery.box(6.914, 0.426, -mid - 0.581 + s * 2.124, 0.859, 0.806, 0.124, oak)
    deskKit(g, face(6.835, -mid - 0.566, -PI / 2, 3.726), 1, s * 1.045, 0.876, -0.022, 1)
    const z = s < 0 ? -8.76 : -mid + 6.798
    wood.box(back - 0.089, 2.141, z, 0.229, 4.377, 1.999, 0x916044)
    const clock = face(back - 0.222, z, -PI / 2, 1.082)
    clock.box(trim, 0, 3.139, 0, 0.976, 0.913, 0.124, iron)
    clock.box(lobby, 0, 3.141, 0.078, 0.87, 0.803, 0.056, cream)
    trim.beam(clock.pos(0, 3.141, 0.105), clock.pos(0.22, 3.31, 0.105), 0.027, dark)
    trim.beam(clock.pos(0, 3.133, 0.108), clock.pos(-0.12, 3.362, 0.109), 0.025, dark)
    trim.box(5.117, 3.476, z, 0.431, 0.781, 0.416, 0x222627)
  }
  for (let j = -3; j <= 5; j++) {
    const z = -mid + j * 1.011
    lobby.box(back - 0.078, 2.179, z, 0.131, 3.936, 0.987, j % 2 ? 0xd8d5c9 : 0xcccac3)
    trim.box(back - 0.13, 0.251, z, 0.118, 0.316, 1.009, 0xa59b8a)
  }
  for (let j = 0; j <= 7; j++) {
    const x = 6.425 + j * 2.19
    trim.box(x, 4.156, -mid, 0.042, 0.041, 16.532, aluminium)
    for (let k = -2; k <= 2; k++) {
      const z = -mid + 2.961 * k
      trim.box(x - 0.042, 4.112, z, 1.067, 0.113, 0.553, aluminium)
      for (let i = -1; i <= 1; i++) lamps.box(x - 0.047, 4.046, z + i * 0.16, 1.018, 0.063, 0.131, 0xfff1d6)
    }
  }
  for (let i = 0; i <= 6; i++)
    fittings.box(14, 4.134, -mid + (i - 3) * 2.282, 18.364, 0.087, 0.034, aluminium)
  const { n, left, side, seat, aisle, step } = seats
  for (let j = 0; j < n; j++) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < side; i++) {
        const x = left + step * j,
          z = -mid + s * (aisle + (i + 0.5) * seat)
        const tone = i % 3 === 1 ? 0x786f66 : 0x807469
        joinery.box(x, 0.512, z, 0.571, 0.147, seat - 0.118, tone)
        upholstered(joinery, x + 0.221, 0.047, z, seat - 0.089, tone)
        trim.box(x, 0.273, z, 0.152, 0.431, 0.193, iron)
        trim.box(x, 0.073, z, 0.413, 0.065, 0.444, dark)
        trim.box(x, 0.437, z, 0.17, 0.084, seat - 0.013, dark)
        for (const a of !i ? [-1, 1] : [1]) {
          trim.box(x + 0.091, 0.544, z + a * seat * 0.5, 0.089, 0.337, 0.091, dark)
          joinery.box(x, 0.711, z + a * seat * 0.5, 0.46, 0.069, 0.108, iron)
        }
      }
    }
  }
}
const aluminium = 0xbab7ae
export function environmentCollege(kit, q) {
  if (q.id !== '1388507280') return false
  const g = architect(kit, q, env)
  elevations(g, {
    omit: [4, 17, 21, 22, 23, 25],
    lift: { 27: 2 },
    closed: [13, 18, 24, 26, 28],
    curtainWall: [16, 38],
    tone: clay,
  })
  ecoWindow(g, clay)
  rooftop(g, 11.17, -5.211, 9.844, 5.901, 2.027)
  rooftop(g, 55.07, -0.973, 6.981, 8.016, 1.77)
  rooftop(g, 43.89, -37.713, 7.244, 9.437, 1.811)
  tower(g)
  frontage(g)
  foyer(g)
  audience(g)
  g.commit()
  environmentInside(kit, q)
  return true
}
