// The public walk runs through three differently oriented wings. The rear
// gates, the three narrow crossings and all staircases are authored as one
// continuous path. The laboratories themselves have closed external windows.
import { frame } from './hallPlan.js'
import { architect, elevations, rooftop, redBrick } from './collegeShell.js'
import { scienceCourts } from './scienceCourts.js'
import { gallery } from './westGallery.js'
import { layout } from './westPlan.js'
import { face } from './pavilion.js'
const { floor, max } = Math
const origin = frame(layout.x, layout.z, 0)
const limestone = 0xe4d7ba,
  dark = 0x44474a,
  glassTint = 0xb2cccc
const A = 1388507278,
  B = 1388507275,
  C = 1388507276,
  EA = 1388507279,
  AB = 1388507277,
  BC = 1388507274
const low = layout.h
// The fourth column is the centre of a passage in local world coordinates.
const doors = {
  [A]: [
    [11, 0, 47.14, 6.01],
    [9, 0, 37.96, -5.577],
    [16, 1, -0.789, -54.225],
    [5, 1, -2.232, -23.633],
  ],
  [B]: [
    [15, 0, -26.7, -7.605],
    [7, 0, -26.7, 10.218],
    [13, 1, -2.232, -8.634],
    [5, 1, -52.211, 16.016],
  ],
  [C]: [
    [6, 0, -77.635, 31.611],
    [24, 0, -70.234, 48.953],
    [4, 1, -52.11, 30.771],
  ],
}
function bay(g, f, x1, x2, y, h) {
  const { plaster, steel, brick, glass } = g
  const { box, pane } = f
  const w = x2 - x1
  if (w <= 0.047) return
  const x = (x2 + x1) * 0.5
  if (w < 2.617) {
    box(brick, x, y + h / 2, -0.041, w - 0.004, h + 0.038, 0.417, redBrick)
    return
  }
  const n = max(1, floor(w / 3.154)),
    span = w / n
  pane(
    glass,
    x1 + 0.013,
    x2 - 0.013,
    y + 0.143,
    y + h - 0.147,
    -0.131,
    glassTint,
    n * 0.169,
    0.178,
    0.115,
    0.217
  )
  for (let j = 0; j < n; j++) {
    const a = x1 + span * j
    box(brick, a + 0.296, y + h * 0.5, 0.054, 0.619, h - 0.026, 0.527, redBrick)
    box(steel, a + span * 0.6, y + h * 0.548, -0.072, 0.083, h * 0.757, 0.214, 0xc3c3b9)
  }
  box(brick, x2 - 0.196, y + h * 0.5, 0.083, 0.423, h - 0.031, 0.479, redBrick)
  box(brick, x, y + 0.397, 0.022, w - 0.046, 0.802, 0.319, redBrick)
  box(plaster, x, y + 0.856, 0.042, w - 0.032, 0.194, 0.481, limestone)
  box(steel, x, y + h - 0.868, 0.011, w - 0.039, 0.087, 0.351, 0xc9c8ba)
  box(plaster, x, y + h - 0.221, 0.084, w - 0.088, 0.498, 0.492, limestone)
}
function lowerStoreys(g, [edge, level, x, z]) {
  const { steel, brick, plaster } = g
  const f = g.wall(edge),
    { box, len } = f
  const u = (x - f.x) * f.c - (z - f.z) * f.s
  const half = level ? 1.58 : 1.338
  if (level) bay(g, f, -len / 2, len / 2, 0, low - 0.071)
  const y = level * low
  const long = level && !(x > -1 && z < -50)
  const end = long ? g.top + 0.281 : g.step * (level + 1)
  bay(g, f, -len / 2, u - half, y, end - y)
  bay(g, f, u + half, len * 0.5, y, end - y)
  for (const s of [-1, 1]) {
    box(brick, u + s * (half + 0.187), (end + y) * 0.5, 0.083, 0.388, end - y - 0.064, 0.783, redBrick)
    box(plaster, u + s * (half + 0.217), y + 0.367, 0.129, 0.519, 0.694, 0.842, 0xad9a80)
  }
  if (!level) {
    box(brick, u, 4.207, -0.068, 2 * half + 0.057, 0.894, 0.398, redBrick)
    box(steel, u, 3.267, -0.071, 2 * half + 0.251, 0.118, 0.237, dark)
  }
}
const styles = {
  [A]: { terraces: [7, 8, 14], closed: [0, 3, 15], curtainWall: [12] },
  [B]: { terraces: [1, 8, 9], closed: [0, 16], curtainWall: [11] },
  [C]: { terraces: [14, 19, 21], closed: [13, 16, 22], curtainWall: [26] },
}
function roofline(g, id) {
  const { plaster, steel, top } = g
  const blocks = {
    [A]: [
      [-10.331, -45.324, 11.37, 6.84],
      [46.33, -37.991, 7.13, 11.811],
      [62, -21.44, 12.336, 7.121, -0.91],
    ],
    [B]: [
      [-69.511, -4.936, 12.611, 6.16],
      [-21.639, 1.713, 9.753, 7.381],
      [8.761, 6.428, 11.375, 7.913, -0.922],
    ],
    [C]: [
      [-93.652, 40.773, 8.276, 8.935],
      [-56.961, 40.278, 8.281, 10.662],
      [-81.369, 76.009, 12.488, 7.119, 0.671],
    ],
  }
  for (const [j, [x, z, w, d, a]] of blocks[id].entries()) {
    rooftop(g, x, z, w, d, j === 0 ? 2.846 : 2.426, a)
    if (j === 2) continue
    for (const k of [-1, 1]) {
      plaster.cyl(x + k * 1.719, top + 1.927, z, 0.569, 0.687, 2.49, 0xd8d1b9, 12)
      steel.cyl(x + k * 1.719, top + 4.013, z, 0.654, 0.673, 0.481, dark, 12)
      plaster.cyl(x + k * 1.719, top + 4.467, z, 0.497, 0.718, 0.175, limestone, 12)
    }
  }
}
function bridge(g, i) {
  const { roof, lobby, plaster, steel, top, p } = g
  const q = { p }
  roof.prism(q, i === EA ? 8.667 : low - 0.421, i === EA ? 9.19 : low - 0.116, 0x9c927e)
  roof.border(q, low - 0.198, 0.151, 0.286, 0xdcd4c3)
  if (i === EA) {
    roof.prism(q, low - 0.318, low - 0.124, 0x9d917c)
    roof.border(q, 9.241, 0.244, 0.419, 0xe2d9c5)
    for (const edge of [0, 2, 4, 6]) {
      const f = g.wall(edge)
      f.box(steel, 0, 8.728, 0.046, f.len - 0.113, 0.424, 0.173, 0x613f34)
    }
  } else {
    roof.prism(q, top - 0.192, top + 0.051, 0xb6ab96)
    roof.border(q, top + 0.563, 0.266, 0.931, 0xc1aa8e)
    roof.border(q, top + 1.021, 0.301, 0.191, 0xf2e6cd)
    roof.prism(q, 8.722, 9.223, 0xc2b8a6)
    for (const edge of [1, 3]) {
      const f = g.wall(edge)
      const l = f.len
      f.box(plaster, 0, top + 0.483, 0.018, l - 0.323, 0.631, 0.227, limestone)
      for (let k = 2; k < 5; k++) {
        f.box(plaster, 0, k * low - 0.071, 0.046, l - 0.053, 0.592, 0.548, 0xe8dabe)
        f.box(steel, 0, k * low + 0.079, 0.278, l - 0.106, 0.097, 0.177, dark)
        for (let j = -1; j < 2; j++) {
          const x = j * (l * 0.5 - 0.607)
          f.box(g.brick, x, low * k + 2.252, 0.082, 0.726, 4.603, 0.513, redBrick)
          f.box(plaster, x, low * k + 0.594, 0.197, 0.866, 0.126, 0.618, limestone)
        }
      }
      for (const j of [-1, 0, 1]) {
        f.box(plaster, j * (l * 0.5 - 0.249), 6.618, 0.044, 0.424, 4.491, 0.452, limestone)
        f.box(lobby, j * (l * 0.5 - 0.249), 6.619, 0.275, 0.262, 4.421, 0.083, 0x8d593c)
      }
    }
  }
}
function signs(g, id) {
  const letter = id === A ? 'A' : id === B ? 'B' : 'C'
  const i = id === A ? 11 : id === B ? 11 : 26
  const side = g.wall(i)
  const { steel, plaster, brick } = g
  const w = Math.min(12.894, side.len - 1.301)
  side.box(brick, 0, 19.194, 0.29, w, 2.217, 0.474, redBrick)
  side.box(steel, 0, 19.22, 0.491, w - 0.121, 1.667, 0.118, dark)
  g.tag('基础实验大楼　' + letter + ' 座', ...side.pos(0, 19.231, 0.552), w - 0.418, 1.473, side.dir, {
    sub: 'NORTH SCIENCE BUILDING',
    color: '#f7d99c',
  })
  if (id === C) return
  // A brick pier with narrow light-coloured openings addresses the river.
  const tower = g.wall(12)
  const x = (id === A ? -0.31 : 0.25) * tower.len
  const [u, , v] = tower.pos(x, 0, 0.347)
  const f = face(u, v, tower.dir, 5.7)
  for (let j = 0; j < 2; j++) {
    f.box(brick, (j - 0.5) * 4.517, 12.319, 0.146, 1.022, 24.689, 0.941, redBrick)
    f.box(plaster, (j - 0.5) * 4.517, 23.621, 0.234, 1.217, 0.417, 1.131, limestone)
  }
  f.box(brick, 0, 24.216, 0.194, 5.727, 1.279, 1.011, redBrick)
  f.box(plaster, 0, 24.856, 0.174, 5.94, 0.153, 1.224, limestone)
  for (let j = 0; j < 5; j++) {
    f.box(plaster, 0, 0.919 + j * g.step, 0.174, 4.372, 0.218, 1.041, limestone)
    for (const s of [-1, 1]) f.box(steel, s * 0.633, 2.66 + j * g.step, 0.051, 0.088, 3.49, 0.297, dark)
  }
}
export function scienceNorth(kit, q) {
  const id = Number(q.id)
  if (!doors[id] && id !== EA && id !== AB && id !== BC) return false
  const name = q.name || '樱园3号 · ' + (id === EA ? '环科连廊' : id === AB ? 'AB 连廊' : 'BC 连廊')
  const g = architect(kit, q, origin, name)
  if (doors[id]) {
    const omit = doors[id].filter(([, y, x, z]) => y && !(x > -1 && z < -50)).map((r) => r[0])
    const lift = Object.fromEntries(doors[id].map(([e, y]) => [e, y + 1]))
    if (id === C) {
      omit.push(9)
      const side = g.wall(9)
      bay(g, side, -side.len / 2, side.len / 2, 0, low - 0.198)
      for (let k = 1; k <= 4; k++) {
        side.box(g.brick, 0, k * low + 0.337, 0.041, side.len - 0.021, 0.948, 0.338, redBrick)
        side.box(g.plaster, 0, k * low + 0.843, 0.077, side.len - 0.044, 0.197, 0.552, limestone)
        side.box(g.brick, 0, k * low + 4.166, 0.051, side.len - 0.029, 1.174, 0.354, redBrick)
        side.box(g.plaster, 0, k * low + 3.623, 0.067, side.len - 0.077, 0.203, 0.485, limestone)
      }
      for (const s of [-1, 1]) side.box(g.brick, s * 2.401, 14.017, 0.059, 0.843, 19.298, 0.511, redBrick)
      side.box(g.brick, 0, g.top + 0.411, 0.05, side.len - 0.173, 0.918, 0.361, redBrick)
    }
    elevations(g, { ...styles[id], omit, lift, tone: redBrick })
    for (const row of doors[id]) lowerStoreys(g, row)
    roofline(g, id)
    signs(g, id)
    scienceCourts(g, id === A ? 'A' : id === B ? 'B' : 'C')
  } else {
    bridge(g, id)
    if (id === EA) gallery(g)
  }
  g.commit()
  return true
}
