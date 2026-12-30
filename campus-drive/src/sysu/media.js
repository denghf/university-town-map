import { studioFloor } from './studioMesh.js'
import { architect, board, elevations, openFrame, redBrick, paleBrick, rooftop } from './collegeShell.js'
import { seating, lectern, projector } from './auditorium.js'
import { theatre, press, levelStep as h, mediaSteps, boardroom, forum } from './mediaPlan.js'
import { face } from './pavilion.js'
import { printmaker } from './exhibition.js'
import { random } from '../geometry.js'
const { PI, sin, cos } = Math
const ivory = 0xf0e8d7,
  coal = 0x3e3935,
  steel = 0x767973,
  bronze = 0x644736,
  dark = 0x23323a,
  brick = 0x9e4739,
  wood = 0xb68459,
  honey = 0xd9b783,
  glow = 0xffd9a3,
  warm = 0xfff0d9,
  leaf = 0x275155

function auditorium(g) {
  const { lobby, tile, joinery, trim, lamps, wood: plank, tag } = g
  const z = -theatre.mid
  seating(g, theatre, {
    cloth: 0xaf3731,
    variant: 0xa82f2d,
    edge: 0x784935,
    under: 0x775849,
    carpet: 0xb23932,
    cover: true,
  })
  const wallAngle = (i) => 1.117 - (i * 2.234) / 16
  const wallPoint = (i, r = 12.366) => [36.716 + r * cos(wallAngle(i)), z + r * sin(wallAngle(i))]
  const top = 8.554,
    lo = 14.413,
    hi = 38.734
  const shape = {
    p: [
      [8.19, -lo],
      [38.175, -lo],
      ...Array.from({ length: 17 }, (_, i) => wallPoint(i)),
      [38.163, -hi],
      [8.186, -hi],
    ],
  }
  tile.poly(shape, 0.066, 0xb39985, 6.741)
  lobby.prism(shape, top, top + 0.412, 0x766457)
  // The outer curve continues inside as individual acoustic panels, with
  // inset bronze joints. A flat clear path runs behind the last row.
  for (let i = 0; i < 16; i++) {
    const p = wallPoint(i),
      q = wallPoint(i + 1)
    const dir = PI * 0.5 - wallAngle(i + 0.5) + PI
    const f = face((p[0] + q[0]) * 0.5, (p[1] + q[1]) * 0.5, dir, 1.732)
    f.box(lobby, 0, 4.252, 0, 1.712, 8.591, 0.267, i % 2 ? 0xb08d69 : 0x9c775e)
    for (let j = 0; j < 3; j++) f.box(plank, 0, 1.448 + j * 2.769, 0.149, 1.5, 2.701, 0.137, 0x99704e)
    for (const y of [1.137, 6.92]) f.box(trim, 0, y, 0.214, 1.634, 0.073, 0.06, bronze)
    if (i % 3 === 0) {
      f.box(trim, 0, 2.756, 0.231, 0.298, 1.381, 0.134, coal)
      f.box(lamps, 0, 2.766, 0.279, 0.11, 1.121, 0.113, glow)
    }
  }
  for (const sign of [-1, 1]) {
    const v = sign > 0 ? -lo : -hi
    lobby.box(24.948, 4.308, v, 33.548, 8.631, 0.254, 0x643d34)
    for (let j = 0; j < 15; j++) {
      const x = 9.43 + 2.178 * j
      const a = v - sign * 0.138
      plank.box(x, 4.277, a, 2.112, 8.314, 0.17, j % 2 ? 0xb08a62 : 0xc89972)
      trim.box(x, 2.469, a - sign * 0.092, 2.142, 0.137, 0.129, coal)
      for (let i = -2; i <= 2; i++)
        trim.box(x + i * 0.339, 6.419, a - sign * 0.088, 0.043, 3.43, 0.114, 0x63412d)
      if (j % 3 === 1) {
        joinery.box(x, 3.374, a - sign * 0.12, 0.339, 1.413, 0.274, 0x462d26)
        lamps.box(x, 3.382, a - sign * 0.258, 0.131, 1.234, 0.082, glow)
      }
    }
    for (let j = 0; j < 5; j++) {
      const x = 17.014 + j * 5.244
      const f = face(x, v - sign * 0.536, sign > 0 ? PI : 0, 0.794)
      f.box(joinery, 0, 5.384, -0.086, 0.914, 1.566, 0.597, dark)
      for (let i = 0; i < 3; i++) f.box(trim, 0, 4.903 + i * 0.474, 0.217, 0.823, 0.413, 0.121, 0x465053)
    }
    for (const x of [18.632, 37.734]) {
      const f = face(x, v - sign * 0.247, sign > 0 ? PI : 0, 2.863)
      f.box(joinery, 0, 1.434, 0.028, 2.944, 2.881, 0.187, 0x483530)
      for (const s of [-1, 1]) {
        f.box(plank, s * 0.686, 1.412, 0.119, 1.327, 2.711, 0.104, 0x966845)
        f.box(trim, s * 0.207, 1.128, 0.21, 0.274, 0.056, 0.124, honey)
      }
      board(g, f, '安全出口', 3.141, 0.06, 1.777, 0.414, null, 0x26715e)
    }
  }
  // Hush ceiling and lighting bars. The projection screen is sized from
  // the listed 400-inch diagonal at a cinematic 16:9 working aspect.
  for (let j = 0; j < 9; j++) {
    const x = 11.986 + j * 3.594
    trim.box(x, 8.386, z, 2.651, 0.413, 22.782, 0x574d48)
    trim.box(x + 1.424, 8.209, z, 0.193, 0.461, 22.631, deepWood)
    for (let i = -4; i <= 4; i++) {
      trim.cyl(x, 8.037, z + i * 2.563, 0.244, 0.186, 0.228, slate, 8)
      lamps.cyl(x, 8.024, z + i * 2.563, 0.136, 0.153, 0.054, glow, 8)
    }
  }
  projector(g, 35.768, 8.575, z, 1.148)
  projector(g, 35.761, 8.563, z + 1.228, 1.157)
  joinery.box(11.432, 0.341, z, 6.361, 0.588, 15.916, 0x9b6447)
  plank.box(11.433, 0.674, z, 6.547, 0.153, 15.993, 0xb7896a)
  trim.box(14.709, 0.517, z, 0.044, 0.29, 15.414, bronze)
  lamps.box(14.745, 0.584, z, 0.033, 0.032, 14.961, glow)
  lobby.box(8.542, 4.361, z, 0.307, 8.659, 16.978, coal)
  trim.box(8.856, 4.018, z, 0.543, 5.563, 9.372, 0x322e2b)
  joinery.box(9.144, 3.974, z, 0.058, 4.982, 8.855, 0xe7e7dc)
  tag('中山大学新闻传播学院', 9.1753, 4.404, z, 8.592, 1.379, PI * 0.5, {
    color: '#853d31',
    sub: 'SCHOOL OF JOURNALISM AND COMMUNICATION',
  })
  tag('101    小 剧 院', 9.1753, 3.123, z, 6.698, 0.787, PI * 0.5, { color: '#41362a' })
  // Full-height velvet folds, valance, battens and stage lights.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 12; j++) {
      const u = 10.121 + 0.118 * sin(j * 1.39),
        v = z + s * (4.88 + j * 0.233)
      const w = 0.227 + 0.024 * cos(j * 1.44)
      joinery.cyl(u, 0.719 - 0.012 * j, v, w, w + 0.053, 6.563 + j * 0.051, j % 2 ? 0x86232a : 0x9c2e33, 8)
    }
    joinery.box(11.278, 4.483, z + s * 7.936, 5.686, 7.661, 0.279, 0x60362a)
    joinery.box(14.124, 4.539, z + s * 7.673, 0.696, 7.78, 0.667, 0x794a33)
    trim.box(14.421, 4.614, z + s * 7.611, 0.17, 7.347, 0.134, honey)
    for (let j = 0; j < 3; j++)
      joinery.box(14.376, 1.147 + j * 0.811, z + 6.441 * s, 0.715, 0.826, 1.249, 0x222728)
  }
  joinery.box(10.074, 7.546, z, 0.611, 1.339, 15.599, 0x7a1923)
  trim.box(10.413, 6.944, z, 0.189, 0.148, 15.445, 0xd5a756)
  trim.box(13.947, 7.699, z, 0.737, 1.08, 16.03, 0x734834)
  trim.box(14.326, 7.27, z, 0.116, 0.068, 15.761, honey)
  for (let i = -5; i <= 5; i++) {
    const v = z + i * 1.291
    trim.box(14.357, 7.141, v, 0.241, 0.346, 0.207, coal)
    trim.box(14.359, 6.836, v, 0.536, 0.338, 0.379, 0x332f2b)
    lamps.box(14.09, 6.823, v, 0.029, 0.263, 0.296, 0xffd088)
  }
  lectern(g, 13.086, 0.727, z + 4.711)
}
const deepWood = 0x433632,
  slate = 0x536060

import { chair } from './conference.js'
function meeting(g) {
  const { joinery, trim, lobby, lamps, tag, wood: plank } = g
  const { x, d, hw, hd } = boardroom,
    z = -d
  // Forty individual seats around the open-centred conference table.
  let count = 0
  for (const s of [-1, 1]) {
    for (let j = 0; j < 16; j++) {
      const u = x + (j - 7.5) * 0.846
      chair(g, u, h, z + s * (hd + 0.533), s < 0 ? 0 : PI, 0x4b4745)
      const a = z + s * (hd - 0.284)
      g.fittings.box(u, h + 0.86, a, 0.358, 0.019, 0.216, 0xf6eddb)
      trim.box(u + 0.262, h + 0.876, a - s * 0.175, 0.114, 0.083, 0.146, slate)
      trim.beam([u + 0.264, h + 0.866, a - s * 0.156], [u + 0.08, h + 1.034, a], 0.014, dark, 5)
      count++
    }
    for (let j = 0; j < 4; j++) {
      chair(g, x + s * (hw + 0.574), h, z + (j - 1.5) * 0.948, -s * PI * 0.5, 0x454543)
      count++
    }
    const a = hd - 0.417
    joinery.box(x, h + 0.421, z + s * a, hw * 2 - 0.046, 0.717, 0.549, 0x73432d)
    plank.box(x, h + 0.786, z + s * a, hw * 2, 0.124, 0.86, 0xba895a)
    trim.box(x, h + 0.689, z + s * (a + 0.263), hw * 2 - 0.093, 0.041, 0.084, honey)
    const b = hw - 0.455
    joinery.box(x + s * b, h + 0.432, z, 0.574, 0.723, 2 * hd - 1.089, 0x75442c)
    plank.box(x + s * b, h + 0.769, z, 0.941, 0.143, 2 * hd - 1.644, 0xb6845b)
    for (let j = 0; j < 6; j++) {
      const u = -12.467 + j * 3.247
      const a = s > 0 ? -22.636 : -39.806
      if (s > 0 && Math.abs(u) < 3.339) continue
      lobby.box(u, h + 2.047, a, 3.166, 4.068, 0.159, j % 2 ? 0xdec8af : 0xe3d0b7)
      trim.box(u, h + 2.129, a - 0.1 * s, 1.046, 1.866, 0.317, 0x7f5438)
      lamps.box(u, h + 2.123, a - 0.212 * s, 0.254, 1.418, 0.157, glow)
    }
  }
  if (count !== 40) throw Error('202 seat schedule')
  const planter = -12.317
  lobby.box(-4.22, h + 2.133, -39.926, 22.658, 4.291, 0.206, ivory)
  lobby.box(-15.432, h + 2.114, z, 0.224, 4.262, 17.71, ivory)
  lobby.box(7.108, h + 2.184, z, 0.219, 4.421, 17.457, ivory)
  lobby.box(-8.535, h + 2.131, -22.416, 13.865, 4.279, 0.198, ivory)
  lobby.box(4.421, h + 2.124, -22.424, 5.536, 4.287, 0.209, ivory)
  lobby.box(0, h + 3.658, -22.409, 3.517, 1.276, 0.217, ivory)
  trim.box(x, h + 0.44, z, 10.396, 0.816, 1.042, 0x734733)
  joinery.box(x, h + 0.861, z, 10.127, 0.042, 0.881, 0x758f44)
  const rng = random(4371)
  for (let i = 0; i < 53; i++) {
    const u = x - 4.913 + 0.184 * i,
      v = z + 0.282 * (rng() - 0.5)
    const a = h + 0.931 + 0.174 * rng()
    trim.beam([u, h + 0.848, v], [u - 0.09, a, v + 0.124], 0.039, i % 2 ? 0x57814a : 0x738839, 5)
    joinery.sphere(u - 0.097, a, v + 0.138, 0.22, 0.128, 0.158, i % 4 ? 0xcf5477 : 0xf6ecce, 6, 3)
  }
  const f = face(0, -22.452, 0, 3.441)
  openFrame(g, f, 3.377, 3.064, -0.031, h)
  board(g, f, '202 会议室', h + 3.514, 0.115, 3.919, 0.71, 'CONFERENCE ROOM', leaf)
  trim.box(-15.189, h + 2.542, z, 0.314, 2.261, 5.333, coal)
  joinery.box(-15.026, h + 2.552, z, 0.073, 2.151, 5.116, 0x295573)
  tag('新闻传播学院', -14.987, h + 2.548, z, 4.732, 1.142, PI * 0.5, { color: '#fbf6de', sub: 'ROOM 202' })
  for (let i = 0; i < 6; i++) {
    const u = planter + 3.226 * i
    trim.box(u, h + 4.153, z, 1.268, 0.243, 9.347, honey)
    lamps.box(u, h + 4.015, z, 1.098, 0.073, 9.157, 0xffe7bc)
  }
}
function forumHall(g) {
  const { lamps, lobby, joinery, wood: plank, trim, tag } = g
  const z = -forum.mid,
    k = 2 * h
  // Ten rows of two banks of seven seats correspond to the listed 140.
  let count = 0
  for (let j = 0; j < forum.n; j++) {
    const a = forum.left + j * forum.step
    for (const s of [-1, 1]) {
      const c = z + s * (forum.gap + forum.count * forum.pitch * 0.5)
      plank.box(a + 0.239, k + 0.799, c, 0.536, 0.093, 7.341, 0xcfa36f)
      joinery.box(a + 0.097, k + 0.443, c, 0.197, 0.664, 7.201, 0x714831)
      trim.box(a + 0.477, k + 0.751, c, 0.067, 0.068, 7.316, bronze)
      for (let i = 0; i < forum.count; i++) {
        const b = z + s * (forum.gap + forum.pitch * (i + 0.5))
        chair(g, a + 0.966, k, b, -PI * 0.5, 0x365771)
        count++
      }
    }
  }
  if (count !== 140) throw Error('301 seat schedule')
  lobby.box(23.217, k + 2.187, -12.817, 29.759, 4.423, 0.214, ivory)
  lobby.box(23.197, k + 2.16, -39.314, 29.738, 4.331, 0.256, ivory)
  lobby.box(38.087, k + 2.16, z, 0.203, 4.412, 27.889, ivory)
  lobby.box(8.473, k + 2.161, -13.854, 0.222, 4.371, 2.35, ivory)
  lobby.box(8.447, k + 2.166, -28.701, 0.221, 4.404, 21.326, ivory)
  lobby.box(8.425, k + 3.696, -16.386, 0.222, 1.421, 3.599, ivory)
  const f = face(8.381, -16.386, -PI * 0.5, 3.428)
  openFrame(g, f, 3.307, 3.04, 0.021, k)
  board(g, f, '301 会议室', k + 3.561, 0.094, 4.241, 0.796, 'CONFERENCE ROOM', leaf)
  plank.box(11.913, k + 0.187, z, 5.888, 0.334, 14.237, 0xc2976b)
  for (let i = -9; i <= 9; i++)
    joinery.box(8.612, k + 2.182, z + i * 0.706, 0.374, 4.161, 0.68, i % 2 ? 0x976b4b : 0xb17c54)
  trim.box(8.874, k + 2.387, z, 0.148, 2.876, 6.716, dark)
  joinery.box(8.968, k + 2.392, z, 0.089, 2.729, 6.526, 0xf5f4ea)
  tag('新闻传播学院', 9.015, k + 2.634, z, 6.223, 1.251, PI * 0.5, {
    color: '#842c2d',
    sub: 'SCHOOL OF JOURNALISM AND COMMUNICATION',
  })
  tag('301    会 议 室', 9.015, k + 1.706, z, 4.414, 0.476, PI * 0.5, { color: '#614542' })
  lectern(g, 12.668, k + 0.341, z + 4.568)
  projector(g, 17.628, k + 4.191, z, 0.969)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      trim.box(14.293 + j * 6.827, k + 2.819, z + s * 12.984, 1.16, 1.221, 1.306, coal)
      trim.box(14.324 + j * 6.827, k + 2.86, z + s * 12.284, 1.043, 1.089, 0.134, slate)
    }
  }
  for (let j = 0; j < 4; j++) {
    const a = -16.906 - 6.28 * j
    trim.box(23.208, k + 4.177, a, 26.891, 0.198, 0.426, steel)
    lamps.box(23.227, k + 4.069, a, 26.792, 0.076, 0.318, warm)
  }
  for (let j = -3; j <= 3; j++)
    for (let i = 0; i < 5; i++) {
      const x = 12.191 + i * 5.618,
        a = z + 3.176 * j
      trim.box(x, k + 4.136, a, 1.422, 0.229, 1.163, 0xc1bbaa)
      lamps.box(x, k + 4.004, a, 1.292, 0.041, 1.081, 0xf9ebd5)
    }
}

function floors(g) {
  const { tile, lobby, trim, lamps, panes } = g
  const rectangle = (left, right, near, far) => ({
    p: [
      [left, -near],
      [right, -near],
      [right, -far],
      [left, -far],
    ],
  })
  const slab = (q, y, c) => {
    lobby.prism(q, y - 0.224, y + 0.047, 0xeee6d7)
    tile.poly(q, y + 0.063, c, 6.292)
  }
  slab(rectangle(-8.174, 8.48, -0.256, 36.194), 0, 0xe7d9c7)
  slab(
    {
      p: [
        [-8.273, -16.876],
        [7.294, -16.876],
        [7.294, -22.134],
        [7.414, -22.134],
        [7.414, -40.044],
        [-15.501, -40.044],
        [-15.501, -22.134],
        [-8.273, -22.134],
      ],
    },
    h,
    0xf1deba
  )
  const cut = rectangle(-7.928, -1.412, 6.314, 16.951)
  const upper = {
    p: [
      [-8.282, -0.365],
      [8.447, -0.365],
      [8.447, -12.729],
      [38.261, -12.729],
      [38.261, -39.458],
      [8.227, -39.458],
      [8.227, -20.855],
      [-8.282, -20.855],
    ],
    holes: [cut.p],
  }
  slab(upper, h * 2, 0xeadec5)
  studioFloor(g, h * 3)
  lobby.prism(rectangle(-15.653, 8.114, 20.881, 40.211), h * 2 - 0.321, h * 2 - 0.136, ivory)
  for (const f of mediaSteps) {
    const { u, sign, d0, dd, n, base } = f
    const y = base + 0.062,
      dy = h / n,
      d = d0 + f.d * sign
    const a = u - 1.412,
      b = u + 1.413
    for (let j = 0; j < n; j++) {
      const v = d0 + dd * j * sign,
        p = y + (j + 1) * dy
      const pos = (offset, k, s) => [s * sign === 1 ? b : a, p + dy * k, -v - offset * dd * sign]
      for (const [lo, hi] of [
        [0, 0],
        [-2.401, -1.401],
      ]) {
        const points = [pos(0, lo, -1), pos(0, lo, 1), pos(1, hi, 1), pos(1, hi, -1)]
        lobby.quad(...(lo ? points.reverse() : points), lo ? 0xcaba9e : 0xd5c9b3)
      }
      lobby.quad(pos(0, -1, -1), pos(0, -1, 1), pos(0, 0, 1), pos(0, 0, -1), 0xb79e7e)
      for (const s of [-1, 1]) {
        const side = [pos(0, -2.401, s), pos(1, -1.401, s), pos(1, 0, s), pos(0, 0, s)]
        lobby.quad(...(s === 1 ? side : side.reverse()), 0xc8b8a3)
      }
      if (!j) lobby.quad(pos(0, -2.401, -1), pos(0, -2.401, 1), pos(0, -1, 1), pos(0, -1, -1), 0xc8b8a3)
      if (j === n - 1)
        lobby.quad(pos(1, -1.401, 1), pos(1, -1.401, -1), pos(1, 0, -1), pos(1, 0, 1), 0xc8b8a3)
      trim.box(u, p + 0.005, -v - 0.029 * sign, 2.729, 0.021, 0.039, 0xc2a570)
      if (j % 4 === 0)
        for (const side of [-1, 1])
          lamps.box(u + 1.144 * side, p - 0.084, -v + 0.011 * sign, 0.179, 0.061, 0.034, glow)
    }
    for (const s of [-1, 1]) {
      const a = u + s * 1.339
      for (let j = 0; j <= 9; j++) {
        const t = (0.285 + 2.915 * j) / n
        trim.box(a, y + h * t + 0.524, -d0 - t * f.d * sign, 0.078, 1.17, 0.077, 0x75512d)
      }
      for (const [offset, r] of [
        [1.124, 0.061],
        [0.777, 0.038],
      ]) {
        trim.beam([a, y + offset, -d0], [a, y + h + offset, -d], r, bronze, 8)
      }
    }
  }
  // Safety screens around the double-height lobby and the upper void.
  function glassRail(f, y) {
    const count = Math.ceil(f.len / 1.33)
    for (let i = 0; i <= count; i++)
      f.box(trim, (f.len - 0.091) * (i / count - 0.5), y + 0.644, 0, 0.059, 1.241, 0.076, bronze)
    f.box(trim, 0, y + 1.269, 0, f.len, 0.087, 0.096, honey)
    f.box(panes, 0, y + 0.682, 0, f.len - 0.054, 1.093, 0.032, 0x76a7b6)
    f.box(trim, 0, y + 0.122, 0, f.len + 0.023, 0.163, 0.107, steel)
  }
  glassRail(face(2.721, -16.941, 0, 8.822), h)
  glassRail(face(-1.316, -11.675, PI * 0.5, 10.767), 2 * h)
  glassRail(face(-4.576, -17.078, 0, 6.556), 2 * h + 0.014)
  glassRail(face(-6.347, -6.229, 0, 3.159), 3 * h)
  glassRail(face(-4.776, -11.635, PI * 0.5, 10.679), 3 * h)
  glassRail(face(-7.925, -11.642, PI * 0.5, 10.696), 3 * h)
  lobby.box(7.927, h + 2.21, -18.514, 1.472, 4.563, 6.667, coveTone)
  lobby.box(-8.125, 6.636, -11.228, 0.272, 13.287, 22.231, ivory)
  lobby.box(-0.19, 2.082, -36.245, 16.751, 4.187, 0.269, ivory)
  lobby.box(-0.02, 11.366, -20.796, 16.926, 4.384, 0.273, ivory)
  lobby.box(8.386, 4.381, -7.368, 0.242, 8.872, 15.073, ivory)
  lobby.box(8.396, 2.086, -27.056, 0.226, 4.258, 18.468, ivory)
  lobby.box(8.384, 6.024, -16.422, 0.253, 5.812, 3.543, ivory)
  lobby.box(-8.073, 2.157, -29.264, 0.319, 4.279, 14.422, ivory)
  lobby.box(8.324, 11.341, -6.43, 0.266, 4.444, 13.083, ivory)
  const f = face(8.397, -16.386, -PI * 0.5, 3.433)
  openFrame(g, f, 3.022, 3.11, 0.017)
  board(g, f, '101  小剧院', 3.613, 0.263, 4.123, 0.861, 'THEATRE', brick)
  for (const [x, y, label] of [
    [-3.078, h, '2 F     202  会议室'],
    [0.446, 2 * h, '3 F     301  会议室'],
  ]) {
    const f = face(x, -20.414, 0, 3.841)
    if (y === h) {
      const side = face(-8.016, -19.182, PI * 0.5, 3.4)
      board(g, side, label, y + 2.009, 0.028, 3.068, 0.648, null, leaf)
    } else {
      f.box(trim, 0, y + 2.221, -0.233, 6.521, 1.39, 0.494, wood)
      board(g, f, label, y + 2.229, 0.051, 5.393, 0.896, null, leaf)
    }
  }
}
const coveTone = 0xebede2
function gallery(g) {
  const { lobby, trim, lamps, tag } = g
  const picture = printmaker(g)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const x = 5.634 * s,
        z = -22.791 - 3.363 * j
      const a = -s * PI * 0.5
      const f = face(x, z, a, 3.127)
      f.box(trim, 0, 0.112, 0, 3.098, 0.127, 0.652, 0x7f7363)
      f.box(lobby, 0, 1.826, -0.063, 3.026, 3.506, 0.221, 0xfff2dd)
      f.box(trim, 0, 3.343, 0.137, 2.515, 0.094, 0.237, bronze)
      f.box(lamps, 0, 3.271, 0.164, 2.331, 0.062, 0.158, glow)
      picture(j + (s === 1 ? 4 : 0), ...f.pos(0, 1.916, 0.081), 2.401, a)
    }
  }
  const back = face(0, -36.104, 0, 8.492)
  back.box(trim, 0, 2.116, 0, 9.486, 2.859, 0.207, leaf)
  tag('谷河两岸', 0, 2.314, -35.998, 8.479, 1.926, 0, {
    color: '#fae7c7',
    sub: 'EAST CAMPUS   /   PHOTOGRAPHY',
  })
  for (const u of [-4.337, -3.94, 3.94, 4.337]) trim.box(u, 2.089, -35.989, 0.036, 2.117, 0.099, honey)
  // A continuous brass inlay leads from the portal to the exhibition.
  for (const s of [-1, 1]) {
    trim.box(s * 2.186, 0.069, -18.067, 0.072, 0.023, 35.87, 0xa18458)
    trim.box(s * 3.666, h - 0.332, -26.347, 0.187, 0.233, 16.587, steel)
    lamps.box(s * 3.65, h - 0.463, -26.378, 0.166, 0.081, 16.327, warm)
    for (let j = 0; j < 7; j++) {
      const x = s * 7.851,
        z = -2.84 - j * 1.649
      if (s === -1 && j > 1) continue
      lobby.box(x, 2.034, z, 0.624, 4.039, 0.232, wood)
    }
  }
  for (let j = 0; j < 4; j++) {
    const x = -5.817 + j * 3.974
    trim.box(x, 8.917, -8.809, 0.684, 0.243, 14.441, 0xb28e61)
    lamps.box(x, 8.789, -8.809, 0.466, 0.077, 14.281, warm)
    trim.box(x, 13.417, -10.307, 0.356, 0.185, 15.704, slate)
    lamps.box(x, 13.276, -10.307, 0.231, 0.116, 15.493, warm)
  }
  for (let i = 0; i < 3; i++) {
    const x = -5.612 + i * 5.343
    trim.box(x, 8.801, -19.211, 3.619, 0.332, 0.824, steel)
    lamps.box(x, 8.624, -19.211, 3.487, 0.079, 0.723, warm)
  }
  const beam = face(1.974, -15.783, 0, 5.52)
  beam.box(lobby, 0, 4.295, 0, 8.122, 0.883, 0.314, 0x7c5037)
  for (const s of [-1, 1]) beam.box(trim, 3.731 * s, 6.651, 0, 0.074, 4.822, 0.082, coal)
  board(g, beam, '新闻摄影展廊  ↑     101 小剧院  →', 4.329, 0.165, 7.98, 0.772, null, 0x476966)
}

function facade(g) {
  const { lobby, brick: clay, plaster, windows, glass, steel: metal, lamps, tag } = g
  const f = g.wall(13),
    { box } = f
  const H = g.top
  // Portal behind a deep blade canopy. The brick fins stop against the
  // white header, leaving the two-storey centre open to the atrium.
  box(lobby, 0, 10.627, -0.437, 16.739, 5.168, 0.292, ivory)
  box(windows, 0, 15.843, -0.212, 18.222, 5.477, 0.102, 0xd5e8df)
  box(plaster, 0, H + 0.791, -0.13, 18.697, 1.021, 1.138, ivory)
  box(clay, 0, 12.415, 0.012, 18.362, 1.927, 0.648, paleBrick)
  box(metal, 0, 11.737, 0.574, 18.684, 0.324, 1.306, bronze)
  box(metal, 0, 13.481, 0.432, 18.561, 0.261, 0.936, bronze)
  for (const s of [-1, 1]) {
    box(clay, 7.167 * s, 5.562, -0.06, 3.871, 11.347, 0.693, redBrick)
    box(plaster, 7.662 * s, 0.442, 0.078, 3.162, 0.876, 0.643, 0x9e8b76)
    box(lobby, 6.19 * s, 4.422, -0.419, 4.911, 8.748, 0.28, ivory)
    box(plaster, 5.331 * s, 5.81, 0.004, 1.351, 11.745, 1.427, ivory)
    box(metal, 5.405 * s, 0.563, 0.086, 1.489, 1.027, 1.429, bronze)
    box(glass, 7.356 * s, 6.307, 0.286, 1.824, 9.942, 0.217, 0xdfecf5)
    for (let i = 0; i < 9; i++) {
      box(metal, 7.35 * s, 1.761 + i * 1.05, 0.403, 1.873, 0.081, 0.198, 0x997959)
    }
    for (const x of [3.038, 4.342]) {
      box(metal, x * s, 4.287, -0.302, 0.121, 8.417, 0.257, steel)
    }
    box(glass, s * 3.817, 2.013, -0.412, 2.221, 3.955, 0.254, 0xcbe1e5)
    for (let i = 0; i < 6; i++) box(metal, s * 3.794, 4.949 + i * 1.146, -0.122, 1.695, 0.091, 0.539, steel)
    box(plaster, 6.219 * s, 13.81, 0.364, 0.498, 9.633, 1.068, ivory)
    box(clay, s * 4.834, 15.838, 0.317, 0.494, 4.696, 0.819, paleBrick)
  }
  openFrame(g, f, 5.424, 3.491, -0.743)
  box(metal, 0, 3.757, -0.628, 5.572, 0.641, 0.431, bronze)
  box(plaster, 0, 4.183, 0.966, 13.19, 0.338, 4.467, ivory)
  box(metal, 0, 4.023, 3.061, 13.383, 0.351, 0.379, deepWood)
  box(lamps, 0, 3.841, 2.972, 12.148, 0.069, 0.077, warm)
  box(g.panes, 0, 6.149, -0.178, 9.331, 3.883, 0.059, 0x639ebc)
  for (let i = -2; i <= 2; i++) box(metal, i * 1.817, 6.184, -0.162, 0.076, 3.867, 0.141, slate)
  for (const y of [5.562, 7.31]) box(metal, 0, y, -0.171, 9.55, 0.085, 0.149, slate)
  box(clay, 0, 9.91, -0.073, 9.767, 3.472, 0.633, redBrick)
  box(plaster, 0, 10.075, 0.243, 11.438, 2.669, 0.232, ivory)
  board(
    g,
    f,
    '新闻传播学院',
    10.143,
    0.344,
    10.143,
    1.872,
    'SCHOOL OF JOURNALISM AND COMMUNICATION',
    0xe1d7bf,
    '#27383a'
  )
  tag('筱园 3 号', 0, 3.735, -0.411, 3.831, 0.582, 0, { color: '#f9e6c5' })
  const rear = face(0, -0.558, PI, 7.778)
  board(g, rear, '广州校区东校园', 9.821, 0.058, 8.497, 0.964, 'SUN YAT-SEN UNIVERSITY', leaf)
  const [x, z] = press.at(0, 0.47)
  g.kit.wash(x, z, 12.914, 13.571, 0.986)
  g.kit.glint(x, 4.013, z, 1.628, 0.418)
  // The north-west wall bends through thirteen measured chords. Carry
  // the fluted sun shades around the full curve, including the end posts.
  for (let i = 17; i <= 29; i++) {
    const { box, pane, len } = g.wall(i)
    pane(glass, -len * 0.5, len * 0.5, 0.125, H, 0.031, 0xe4f3e9, 0.178, 0.68)
    for (let k = 0; k < 4; k++) {
      const y = k * g.step
      box(clay, 0, y + 0.686, 0.254, len - 0.073, 1.156, 0.529, redBrick)
      box(plaster, 0, y + 1.336, 0.315, len - 0.127, 0.172, 0.668, ivory)
      box(metal, 0, y + 2.54, 0.13, len - 0.097, 0.079, 0.119, steel)
    }
    for (const sign of [-1, 1]) {
      box(metal, sign * 0.643, H * 0.538, 0.122, 0.084, H * 0.914, 0.211, slate)
    }
    box(plaster, -len * 0.5 + 0.072, H * 0.505, 0.497, 0.391, H + 0.104, 1.304, ivory)
    box(clay, 0, H + 0.452, 0.227, len - 0.168, 0.971, 0.683, paleBrick)
    box(plaster, 0, H + 0.992, 0.326, len - 0.149, 0.134, 1.102, ivory)
  }
  rooftop(g, -0.014, -14.471, 10.333, 6.99, 2.047)
  rooftop(g, 18.172, -27.317, 6.666, 14.862, 1.635)
  for (let j = 0; j < 6; j++) {
    const v = j * 3.471 - 35.082
    plaster.box(32.114, H + 0.396, v, 5.924, 0.813, 2.281, 0xb1aca0)
    metal.box(32.103, H + 0.829, v, 5.642, 0.093, 1.976, slate)
    for (let i = -3; i <= 3; i++) metal.box(32.106 + i * 0.714, H + 0.904, v, 0.113, 0.071, 1.82, steel)
  }
}
export function mediaCentre(kit, q) {
  const g = architect(kit, q, press)
  elevations(g, {
    omit: [13, ...Array.from({ length: 13 }, (_, i) => 17 + i)],
    terraces: [8, 15, 31],
    curtainWall: [1, 10, 16],
    tone: redBrick,
  })
  facade(g)
  floors(g)
  gallery(g)
  auditorium(g)
  meeting(g)
  forumHall(g)
  g.commit()
}
