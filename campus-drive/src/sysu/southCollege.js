// 筱园 2 fronts the water at an angle. Its long wings return to an
// east–west alignment as they approach the library and swimming hall.
import { riverInterior } from './riverInterior.js'
import { riverSkin, riverCut, riverBridge, riverStrip } from './riverShell.js'
import {
  architect,
  elevations,
  openFrame,
  rooftop,
  paleBrick,
  pinkBrick,
  redBrick,
  board,
} from './collegeShell.js'
import { seating, lectern, projector } from './auditorium.js'
import { face } from './pavilion.js'
import { courtFrame as court, lawFrame as law, moot } from './lawPlan.js'
const { PI } = Math
const ivory = 0xeee3d1,
  white = 0xf5f1e8,
  slate = 0x434d51,
  cove = 0xe6e0d1,
  bronze = 0x786550,
  nut = 0x885841,
  gold = 0xe2cb99,
  glow = 0xffe8b4

function hearing(g) {
  const { lamps, joinery, lobby, trim, wood, tag } = g
  const z = -moot.mid
  // Blue upholstery, wooden doors and a stepped centre block reflect the
  // public views of the A101 auditorium. Table layout is interpretive.
  seating(g, moot, {
    cloth: 0x335e98,
    variant: 0x355889,
    edge: 0xb49271,
    under: 0xaca796,
    carpet: 0x817e73,
    cover: false,
  })
  const floor = {
    p: [
      [-19.662, -0.332],
      [14.974, -0.332],
      [14.974, -20.396],
      [-19.662, -20.396],
    ],
  }
  g.tile.poly(floor, 0.061, 0xddcfb8, 6.822)
  lobby.box(-2.406, 8.465, -10.383, 34.997, 0.417, 20.355, cove)
  for (const x of [-19.61, 14.869]) lobby.box(x, 4.222, -10.167, 0.344, 8.515, 20.809, ivory)
  lobby.box(-2.594, 4.166, -0.456, 34.983, 8.491, 0.269, white)
  lobby.box(-10.602, 4.173, -20.354, 17.682, 8.411, 0.278, white)
  lobby.box(8.465, 4.176, -20.342, 13.235, 8.395, 0.312, white)
  lobby.box(0, 5.781, -20.361, 3.913, 5.239, 0.343, white)
  for (const sign of [-1, 1]) {
    const a = sign > 0 ? -20.218 : -0.575
    for (let j = 0; j < 18; j++) {
      const x = -18.532 + j * 1.838
      if (sign < 0 || x < -2.884 || x > 2.767) {
        lobby.box(x, 4.166, a + sign * 0.021, 1.807, 8.026, 0.079, j % 2 ? 0xe2dfd7 : 0xe9e6da)
        wood.box(x, 0.821, a + sign * 0.085, 1.819, 1.621, 0.103, 0xab997e)
      }
    }
    trim.box(-2.431, 6.729, a + sign * 0.08, 34.092, 0.042, 0.085, 0xaaa38e)
    for (let j = 0; j < 4; j++) {
      const x = -11.336 + 7.472 * j
      joinery.box(x, 5.83, a + sign * 0.223, 0.76, 1.196, 0.407, 0x333b3a)
      trim.box(x, 5.878, a + sign * 0.437, 0.625, 0.983, 0.096, 0x4d5555)
      lamps.box(x, 5.513, a + sign * 0.499, 0.124, 0.035, 0.035, glow)
    }
  }
  // The ceiling modules and recessed light boxes follow the slope in plan.
  for (let j = 0; j < 23; j++) {
    const x = -19.141 + 1.529 * j
    trim.box(x, 8.241, -10.233, 0.054, 0.053, 19.262, 0x938e84)
    if (j % 2 !== 1) continue
    for (let i = -3; i <= 3; i++) {
      const a = z + i * 2.618
      trim.box(x + 0.461, 8.228, a, 0.848, 0.087, 1.133, 0xede7dd)
      lamps.box(x + 0.461, 8.176, a, 0.784, 0.06, 1.037, 0xfff6dc)
    }
  }
  for (let i = -6; i <= 6; i++) trim.box(-2.167, 8.229, z + i * 1.526, 34.124, 0.056, 0.042, 0x918b7c)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const x = -10.542 + i * 18.216
      joinery.box(x, 8.162, z + s * 5.266, 1.128, 0.261, 1.233, 0xdcdacc)
      for (let k = 0; k < 7; k++)
        trim.box(x - 0.368 + k * 0.121, 8.029, z + s * 5.261, 0.053, 0.051, 0.897, slate)
    }
    const a = z + s * 1.142
    wood.box(14.611, 4.149, a, 0.245, 3.623, 2.263, 0x91674b)
    for (let j = 0; j < 3; j++) joinery.box(14.484, 3.042 + j * 1.081, a, 0.082, 0.981, 1.917, 0x704437)
    trim.box(14.397, 4.011, z + s * 0.264, 0.113, 0.796, 0.074, gold)
    trim.box(14.411, 4.182, z + s * 2.353, 0.224, 3.904, 0.146, nut)
  }
  trim.box(14.363, 6.028, z, 0.379, 0.17, 4.984, nut)
  projector(g, 2.781, 8.278, z, 1.418)
  projector(g, -11.462, 8.266, z, 1.023)
  // The timber bench and lecture screen at the low end are scenery.
  joinery.box(-15.874, 0.236, z, 7.041, 0.403, 14.615, 0x916948)
  wood.box(-15.841, 0.46, z, 7.046, 0.071, 14.699, 0xd0b99c)
  for (let i = -13; i <= 13; i++) {
    joinery.box(-19.267, 4.122, z + i * 0.651, 0.432, 7.829, 0.628, i % 2 ? 0x926044 : 0x9b684b)
    trim.box(-19.042, 4.469, z + i * 0.651 - 0.264, 0.071, 7.071, 0.017, 0x6c4c35)
  }
  joinery.box(-18.87, 4.671, z, 0.389, 5.158, 10.426, slate)
  lamps.box(-18.681, 4.683, z, 0.078, 4.937, 10.218, 0xdfebf0)
  tag('中山大学法学院', -18.64, 5.052, z, 9.722, 1.526, PI * 0.5, {
    color: '#234b67',
    sub: 'SCHOOL OF LAW   /   SUN YAT-SEN UNIVERSITY',
  })
  tag('A 1 0 1    模 拟 法 庭', -18.64, 3.629, z, 7.148, 0.816, PI * 0.5, { color: '#49646f' })
  for (let j = -2; j <= 2; j++) {
    const a = z + 1.673 * j
    joinery.box(-16.679, 1.112, a, 0.686, 1.213, 0.841, nut)
    joinery.box(-16.912, 1.358, a, 0.26, 1.511, 0.811, 0x67382a)
    joinery.box(-16.851, 1.879, a, 0.433, 0.317, 0.944, 0x5c332a)
    trim.box(-15.404, 1.568, a, 0.214, 0.239, 0.561, ivory)
    trim.box(-15.318, 1.555, a, 0.056, 0.128, 0.435, 0x555447)
    g.fittings.tube(
      [
        [-15.736, 1.418, a + 0.285],
        [-15.759, 1.599, a + 0.262],
        [-16.021, 1.669, a + 0.114],
      ],
      0.019,
      slate,
      6
    )
  }
  wood.box(-15.428, 0.959, z, 0.907, 0.92, 9.396, 0x88563a)
  joinery.box(-15.41, 1.452, z, 1.019, 0.102, 9.551, nut)
  for (let j = -6; j <= 6; j++) {
    joinery.box(-14.961, 0.993, z + 0.694 * j, 0.104, 0.753, 0.642, 0x794531)
    trim.box(-14.898, 1.136, z + 0.694 * j, 0.025, 0.425, 0.529, 0x844e34)
  }
  lectern(g, -13.859, 0.476, z + 5.721, nut)
  const f = face(0, -20.384, PI, 3.778)
  openFrame(g, f, 3.767, 3.134, -0.039)
  board(g, f, 'A101 · 模拟法庭', 3.296, 0.142, 4.731, 0.549, 'MOOT COURT', 0x714137)
}
function eastPassage(g) {
  const { tile, lobby, wood, trim, lamps } = g
  tile.poly(
    {
      p: [
        [-2.076, -20.365],
        [2.56, -20.365],
        [2.56, -26.56],
        [-2.076, -26.56],
      ],
    },
    0.057,
    0xe3dcca,
    6.027
  )
  lobby.box(0.041, 3.891, -23.533, 5.017, 0.497, 6.407, ivory)
  lobby.box(-2.073, 1.936, -23.497, 0.24, 3.911, 6.49, ivory)
  lobby.box(0.102, 1.881, -26.459, 4.656, 3.879, 0.279, ivory)
  lobby.box(2.109, 1.916, -20.558, 0.478, 3.793, 0.818, ivory)
  wood.box(-1.944, 0.893, -23.622, 0.073, 1.748, 5.884, 0xa78568)
  trim.box(0.021, 3.611, -23.551, 1.764, 0.136, 1.927, 0xc8b995)
  lamps.box(0.018, 3.517, -23.533, 1.627, 0.077, 1.786, glow)
}

function endVolume(g) {
  elevations(g, {
    omit: [10, 11, 12, 13],
    terraces: [16, 18],
    curtainWall: [3, 6, 9],
    closed: [0, 15],
    tone: paleBrick,
  })
  rooftop(g, -0.572, -32.896, 3.418, 6.378)
  rooftop(g, -13.91, -11.118, 5.742, 11.283, 2.201)
  const f = g.wall(6)
  const { box } = f
  // The tall northern parapet and the recessed stripe turn the volume
  // beside the library. Its side entrance is reached from the diagonal wing.
  box(g.plaster, 0, 12.76, 0.166, 14.526, 1.989, 0.264, ivory)
  box(g.plaster, 0, g.top + 1.274, 0.267, 42.684, 0.413, 1.064, ivory)
  for (const s of [-1, 1]) box(g.brick, s * 17.891, 10.58, 0.513, 3.468, 21.085, 1.166, pinkBrick)
  board(g, face(f.x, f.z, 0, f.len), '中山大学法学院', 12.77, 0.309, 13.466, 1.76, 'SCHOOL OF LAW', 0x38565d)
  const s = g.wall(0)
  for (let i = -3; i <= 3; i++) {
    s.box(g.plaster, i * 2.249, 10.51, 0.122, 0.316, 20.941, 0.571, 0xdcc7b6)
    for (let j = 0; j < 4; j++)
      s.box(g.glass, i * 2.249, 3.157 + j * 4.687, 0.387, 0.872, 2.956, 0.117, 0xc1e2ed)
  }
  s.box(g.brick, 0, 9.24, 0.464, 13.923, 3.088, 0.742, redBrick)
  board(g, s, '模 拟 法 庭', 9.38, 0.801, 12.61, 2.194, 'SCHOOL OF LAW   /   MOOT COURT', 0x864d3d)
  hearing(g)
  eastPassage(g)
  const west = face(-1.941, -23.646, PI * 0.5, 4.337)
  board(g, west, 'A101 模拟法庭  ←', 2.287, 0.028, 3.849, 0.806, null, 0x2f615e)
}

function longHall(g) {
  const { tile, lobby, trim, wood, lamps, tag } = g
  const end = 67.352,
    begin = 2.39,
    x = (end + begin) * 0.5,
    z = -23.63
  tile.poly(
    {
      p: [
        [begin, -20.917],
        [end, -20.917],
        [end, -26.406],
        [begin, -26.406],
      ],
    },
    0.064,
    0xf8e9d1,
    6.277
  )
  lobby.box(x, 3.781, z, end - begin + 0.149, 0.31, 5.729, ivory)
  for (let j = 0; j < 11; j++) {
    const a = begin + 2.92 + 5.923 * j
    trim.box(a, 3.589, z, 0.127, 0.157, 5.493, bronze)
    lamps.box(a, 3.497, z, 0.174, 0.094, 3.825, glow)
    if (j > 9) break
    trim.box(a, 0.072, z, 0.065, 0.025, 5.296, 0xb29779)
  }
  for (const s of [-1, 1]) {
    const v = z + s * 2.78,
      end = s > 0 ? 64.64 : 69.14
    const length = end - begin
    const m = begin + length * 0.5
    lobby.box(m, 1.864, v, length + 0.105, 3.794, 0.231, 0xeae4d8)
    wood.box(m, 0.591, v - 0.141 * s, length - 0.097, 1.176, 0.102, 0x99795a)
    trim.box(m, 1.186, v - 0.189 * s, length - 0.149, 0.062, 0.077, bronze)
    trim.box(m, 0.069, z + s * 2.211, length - 0.091, 0.024, 0.079, 0x9c7658)
    for (let i = 0; i < 10; i++) {
      const u = 5.869 + i * 5.934
      lobby.box(u, 1.806, v - 0.137 * s, 0.238, 3.61, 0.344, cove)
      const glass = s > 0
      if (i === 9) continue
      if (glass) {
        g.glass.box(u + 2.91, 2.074, v - 0.152 * s, 4.317, 1.656, 0.104, 0xa4c6cd)
        trim.box(u + 2.918, 2.078, v - 0.22 * s, 0.091, 1.689, 0.065, slate)
        trim.box(u + 2.931, 1.255, v - 0.235 * s, 4.629, 0.061, 0.319, white)
      } else {
        wood.box(u + 2.908, 1.367, v - 0.172 * s, 1.741, 2.692, 0.139, nut)
        trim.box(u + 2.91, 1.368, v - 0.249 * s, 0.063, 2.711, 0.061, 0x775137)
        trim.box(u + 2.452, 1.854, v - 0.253 * s, 0.51, 0.892, 0.064, 0x446775)
        trim.box(u + 3.371, 1.854, v - 0.254 * s, 0.51, 0.891, 0.062, 0x446775)
        trim.box(u + 2.719, 1.103, v - 0.306 * s, 0.316, 0.062, 0.154, gold)
        trim.box(u + 4.461, 1.861, v - 0.159 * s, 0.896, 0.352, 0.187, 0x416066)
        tag('A' + (102 + i), u + 4.461, 1.861, v + 0.2549, 0.863, 0.334, 0, { color: '#f5e8b7' })
      }
    }
  }
  for (const u of [7.328, 39.419, 61.938]) {
    const f = face(u, z, PI * 0.5, 4.413)
    trim.box(u, 3.455, z, 0.089, 0.356, 3.754, bronze)
    board(g, f, 'A101 模拟法庭  ↑', 3.182, 0.022, 3.371, 0.556, null, 0x245959)
    board(g, face(u, z, -PI * 0.5, 4.413), '谷河  /  出口  ↑', 3.178, 0.017, 3.232, 0.534, null, 0x245959)
  }
}
function foyer(g) {
  const { tile, trim, lobby, wood, lamps, plaster, tag } = g
  const [x, d] = court.local(law.X, law.Z)
  const f = face(x, -d, court.angle - law.angle, 12.646)
  const { box, pos } = f
  const shape = [
    [-5.683, 0],
    [5.683, 0],
    [5.683, -9.213],
    [2.61, -9.213],
    [2.61, -25.759],
    [-2.61, -25.759],
    [-2.61, -9.213],
    [-5.683, -9.213],
  ]
  const xp = (u, v) => {
    const [i, , j] = pos(u, 0, v)
    return [i, j]
  }
  tile.poly({ p: shape.map(([u, v]) => xp(u, v)) }, 0.058, 0xfff1d0, 6.003)
  box(lobby, 0.017, 7.639, -4.862, 11.848, 0.417, 9.782, ivory)
  box(lobby, 0, 3.84, -17.371, 5.296, 0.388, 17.183, white)
  box(lobby, 0, 5.587, -9.13, 11.773, 3.858, 0.452, white)
  box(lobby, 0, 4.846, -0.231, 11.717, 3.228, 0.356, ivory)
  box(lobby, 0, 7.177, -0.281, 11.726, 1.53, 0.499, ivory)
  box(g.panes, 0, 2.778, -0.633, 5.253, 0.448, 0.078, 0x81abb7)
  openFrame(g, f, 5.146, 3.319, -1.032)
  box(trim, 0, 3.693, -0.79, 5.48, 0.903, 0.596, slate)
  box(plaster, 0, 4.144, 0.294, 9.346, 0.287, 3.913, ivory)
  box(plaster, 0, 3.876, 1.907, 8.986, 0.341, 0.571, bronze)
  box(g.brick, 0, 6.245, -0.116, 12.623, 4.472, 0.513, pinkBrick)
  box(trim, 0, 6.267, 0.091, 8.846, 1.716, 0.226, 0x824838)
  board(g, f, '法　学　院', 6.269, 0.172, 8.735, 1.613, 'SCHOOL OF LAW', 0x824838)
  box(lobby, 0, 5.086, -0.413, 7.47, 1.29, 0.185, 0x285066)
  tag('中山大学法学院', ...pos(0, 5.085, -0.508), 7.32, 1.278, f.dir + PI, {
    color: '#f4def0',
    sub: 'SCHOOL OF LAW',
  })
  for (const s of [-1, 1]) {
    box(g.brick, 4.491 * s, 1.987, -0.105, 3.786, 3.922, 0.387, pinkBrick)
    box(plaster, s * 3.328, 3.716, -0.025, 1.373, 7.431, 0.727, ivory)
    box(trim, s * 3.331, 1.278, 0.243, 1.394, 2.498, 0.462, 0x675541)
    box(g.glass, s * 4.856, 1.928, 0.091, 1.682, 2.835, 0.211, 0xc8dfec)
    box(plaster, s * 4.58, 7.932, -0.145, 3.601, 0.353, 0.914, ivory)
    box(trim, s * 5.996, 7.271, 0.171, 0.159, 14.487, 0.379, bronze)
    if (s < 0) box(lobby, s * 5.644, 3.834, -4.567, 0.311, 7.64, 9.331, cove)
    else {
      // The south-west internal doorway turns into the riverside arcade.
      box(lobby, s * 5.644, 3.837, -2.938, 0.311, 7.642, 6.066, cove)
      box(lobby, s * 5.644, 5.232, -7.551, 0.326, 4.863, 3.257, cove)
      box(trim, 5.493, 2.897, -7.512, 0.277, 0.248, 3.239, bronze)
      box(trim, 5.423, 1.378, -5.993, 0.311, 2.727, 0.197, bronze)
      board(
        g,
        face(...xp(5.476, -7.398), f.dir - PI * 0.5, 2.94),
        '南学院楼　B / C',
        3.359,
        0.019,
        2.792,
        0.557,
        'GALLERY',
        0x255555
      )
    }
    box(lobby, s * 4.139, 1.793, -9.127, 3.344, 3.746, 0.378, ivory)
    box(lobby, s * 2.482, 1.939, s > 0 ? -17.614 : -15.484, 0.252, 3.82, s > 0 ? 17.271 : 13.021, ivory)
    box(wood, s * 2.357, 0.639, s > 0 ? -17.615 : -15.544, 0.066, 1.214, s > 0 ? 17.147 : 12.807, 0xc99c78)
    box(trim, s * 2.327, 1.264, s > 0 ? -17.616 : -15.544, 0.066, 0.094, s > 0 ? 17.137 : 12.913, bronze)
    for (let j = 0; j < (s > 0 ? 1 : 2); j++) {
      const z = -3.455 - 2.97 * j
      box(wood, s * 5.311, 1.58, z, 0.377, 3.156, 2.746, 0xa57251)
      box(g.lobby, s * 5.103, 1.88, z, 0.077, 1.918, 2.476, 0x344d56)
      box(trim, s * 5.084, 2.889, z, 0.179, 0.103, 2.593, bronze)
      box(lamps, s * 5.022, 2.834, z, 0.137, 0.083, 2.367, glow)
      tag(
        [
          ['博　学', '慎　思'],
          ['审　问', '笃　行'],
        ][j][+(s < 0)],
        ...pos(s * 5.062, 1.927, z),
        2.272,
        0.913,
        f.dir - s * PI * 0.5,
        { color: '#e9d7b6' }
      )
    }
  }
  board(
    g,
    face(...xp(0, -9.137), f.dir, 4.413),
    'A101 模拟法庭  ↑',
    4.692,
    0.237,
    4.179,
    0.811,
    null,
    0x375864
  )
  for (let j = 0; j < 5; j++) {
    box(trim, 0, 3.582, -10.035 - 3.116 * j, 0.691, 0.207, 2.36, bronze)
    box(lamps, 0, 3.478, -10.035 - 3.116 * j, 0.592, 0.062, 2.228, glow)
  }
  for (let j = -2; j <= 2; j++) {
    box(trim, j * 1.711, 7.444, -4.548, 0.26, 0.21, 6.92, gold)
    box(lamps, j * 1.711, 7.318, -4.548, 0.249, 0.087, 6.795, glow)
  }
  const [X, Z] = law.at(0, -1.409)
  g.kit.wash(X, Z, 11, 12, 0.787)
}

function lawVolume(g) {
  elevations(g, {
    omit: [2, 3, 4, 12, 13, 15],
    lift: { 11: 2 },
    terraces: [8, 15],
    curtainWall: [5, 9, 12],
    closed: [7, 10, 13],
    tone: paleBrick,
  })
  riverCut(g, 12, 3.083, 1.542, 0, paleBrick)
  riverCut(g, 13, 0, 1.431, 0, paleBrick)
  riverCut(g, 15, -13.758, 1.358, 6.315, paleBrick)
  rooftop(g, 45.109, -23.691, 12.599, 3.941)
  rooftop(g, 20.986, -23.366, 5.575, 6.534, 2.149)
  longHall(g)
  foyer(g)
}

function fronts(g, suffix) {
  const { brick, plaster, steel } = g
  const office = suffix === 39 || suffix === 40
  const law = suffix === 37
  if (!office) {
    const n = law ? 7 : 6
    // Shaded horizontal verandas across the two river-facing bays.
    elevations(g, { omit: law ? [0, 6, 7] : [5, 6, 7], curtainWall: [law ? 3 : 2], tone: pinkBrick })
    const f = g.wall(n),
      { box } = f
    box(plaster, 0, g.top + 0.981, 0.386, f.len - 0.099, 0.337, 2.313, white)
    box(steel, 0, g.top + 1.241, 0.429, f.len - 0.128, 0.201, 2.363, 0x796c60)
    for (const sign of [-1, 1]) {
      for (const i of [0, 1]) {
        const x = sign * (9.746 + 7.331 * i)
        box(brick, x, g.top * 0.501, 0.556, 1.236, g.top + 0.144, 1.442, redBrick)
        box(plaster, x, 0.631, 0.64, 1.297, 1.219, 1.493, 0x999380)
        box(plaster, x, g.top - 0.433, 0.687, 1.457, 0.46, 1.327, ivory)
      }
    }
    riverSkin(g, f)
    for (const s of [-1, 1]) {
      box(brick, s * 4.583, 1.974, 0.763, 0.896, 3.964, 1.172, pinkBrick)
      box(plaster, s * 4.583, 0.339, 0.77, 1.015, 0.679, 1.226, 0xbaa089)
    }
    box(brick, 0, 3.608, 0.693, 10.461, 0.738, 1.123, pinkBrick)
    box(plaster, 0, 3.891, 1.756, 12.182, 0.282, 2.69, ivory)
    box(steel, 0, 3.768, 3.041, 11.985, 0.242, 0.144, slate)
    box(plaster, 0, 4.747, 1.04, 10.277, 1.296, 0.528, edgeTone)
    board(
      g,
      f,
      law ? '法 学 院' : '心 理 学 系',
      4.712,
      1.316,
      7.269,
      1.136,
      law ? 'SCHOOL OF LAW' : 'DEPARTMENT OF PSYCHOLOGY',
      0xc7b29b,
      '#203638'
    )
    return
  }
  const c = suffix === 39
  const tone = c ? pinkBrick : paleBrick
  elevations(g, {
    omit: c ? [1, 3, 5, 8, 13] : [1, 3, 5, 8, 10, 11, 13],
    lift: { 9: 1 },
    terraces: [5],
    curtainWall: [2, 7],
    closed: [6],
    tone,
  })
  riverCut(g, 3, c ? 17.67 : 17.739, 1.393, 2.918, tone, true)
  for (const n of [1, 5, 13]) riverStrip(g, g.wall(n), tone)
  if (!c) {
    riverCut(g, 10, -6.457, 1.645, 0, tone)
    riverCut(g, 11, -18.612, 1.366, 2.918, tone)
  }
  const f = g.wall(9)
  const { box } = f
  for (const s of [-1, 1]) box(brick, 4.353 * s, 1.665, -0.051, 4.024, 3.332, 0.434, redBrick)
  openFrame(g, f, 4.469, 2.761, -0.098)
  box(brick, 0, 3.091, -0.039, 4.797, 0.756, 0.441, pinkBrick)
  for (const j of [-1, 1]) {
    box(plaster, j * 3.481, 1.963, 0.364, 1.137, 3.856, 1.41, white)
    box(steel, j * 3.482, 0.474, 0.349, 1.316, 0.923, 1.638, bronze)
    box(steel, j * 3.48, 1.934, 1.081, 0.787, 0.67, 0.092, 0x8d6342)
    box(plaster, j * 5.374, 8.561, 0.084, 0.26, 16.884, 1.037, ivory)
  }
  box(plaster, 0, 3.396, 0.657, 9.042, 0.398, 3.379, ivory)
  box(steel, 0, 3.279, 2.228, 8.821, 0.318, 0.352, bronze)
  box(brick, 0, 4.477, 0.242, 8.858, 1.902, 0.711, pinkBrick)
  board(
    g,
    f,
    c ? '心 理 学 系' : '计算机学院南楼',
    4.514,
    0.571,
    8.281,
    1.488,
    c ? 'DEPARTMENT OF PSYCHOLOGY' : 'SCHOOL OF COMPUTER SCIENCE',
    0x955640
  )
  rooftop(g, c ? 89.51 : 44.134, c ? -98.752 : -64.116, 6.421, 5.136)
}
const edgeTone = 0xd6c2ac
const tags = {
  14: '南学院楼 · 西连廊',
  15: '南学院楼 · 东连廊',
  37: '南学院楼 · 北廊',
  38: '南学院楼 · 南廊',
  41: '法学院 · 模拟法庭',
}
const members = [14, 15, 37, 38, 39, 40, 41, 42]
export function southCollege(kit, q) {
  if (!q.id.startsWith('13884783')) return false
  const n = +q.id.slice(-2)
  if (!members.includes(n)) return false
  const g = architect(kit, q, court, tags[n] || q.name)
  if (n === 41) endVolume(g)
  else if (n === 42) lawVolume(g)
  else if (n < 16) riverBridge(g)
  else fronts(g, n)
  g.commit()
  if (n === 38) riverInterior(kit)
  return true
}
