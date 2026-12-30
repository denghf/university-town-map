// Two-level lecture hall and three stepped rooms. The individual chairs,
// risers and rear doors obey the same seating schedule as the floor map.
import { face } from './pavilion.js'
import { theatre as t, chambers } from './businessRoom.js'
import { random } from '../geometry.js'
import { lectern, projector } from './auditorium.js'
import { shrub } from './greenery.js'
const { PI } = Math
const walnut = 0x754330,
  bronze = 0xb7925a,
  maple = 0xc09266,
  ivory = 0xf1e5d1,
  ink = 0x252634
const blue = 0x246f93,
  lightBlue = 0x487e94,
  teal = 0x235047
const light = 0xffebc3,
  red = 0x9c342f,
  dark = 0x393c3b
function screen(g, f, x, y, z, w, height, main) {
  const { box } = f
  box(g.trim, x, y, z, w + 0.174, height + 0.177, 0.188, ink)
  box(g.joinery, x, y, z + 0.101, w, height, 0.047, main ? red : teal)
  if (main) {
    for (let j = 0; j < 12; j++) {
      const span = w * (0.997 - j * 0.032)
      box(
        g.fittings,
        x,
        y - height * (0.473 - j * 0.015),
        z + 0.133 + j * 0.002,
        span,
        0.017,
        0.011,
        j % 3 ? 0xce6854 : 0xac4e42
      )
    }
  }
  const width = main ? w * 0.789 : w * 0.734
  if (w > 4)
    g.tag(
      main ? '中山大学管理学院' : '中山大学',
      ...f.pos(x, y + 0.061, z + 0.126),
      width,
      height * 0.514,
      f.dir,
      {
        color: '#fff1cb',
        sub: main ? 'SCHOOL OF BUSINESS     •     SUN YAT-SEN UNIVERSITY' : 'SUN YAT-SEN UNIVERSITY',
      }
    )
}
function stage(g) {
  const { x, up, flights, stage: d, step: s } = t
  const { joinery, trim, wood, lamps } = g
  const f = face(x, -55.73, 0, 20)
  const { box } = f
  for (let j = -11; j <= 11; j++) {
    box(wood, j * 0.862, 3.863, -0.019, 0.836, 7.634, 0.309, j % 3 ? maple : 0xb07e59)
    box(trim, j * 0.862 + 0.408, 3.852, 0.129, 0.029, 7.619, 0.057, bronze)
  }
  screen(g, f, 0, 4.127, 0.217, 10.763, 4.887, true)
  for (const side of [-1, 1]) {
    const a = 7.428 * side
    screen(g, f, a, 3.156, 0.286, 2.96, 2.047, true)
    box(trim, a, 1.571, 0.207, 0.067, 1.482, 0.248, ink)
    for (let j = 0; j < 4; j++) box(trim, 5.987 * side, 7.093 - j * 0.361, 0.722, 0.542, 0.335, 0.687, ink)
    box(trim, 5.987 * side, 6.713, 0.535, 0.113, 1.863, 0.114, ink)
    box(g.trim, a, 7.247, 0.587, 0.067, 0.766, 0.091, dark)
    box(wood, side * 8.646, 1.279, 0.819, 0.809, 1.292, 1.021, walnut)
    box(g.lobby, side * 8.645, 1.978, 0.818, 0.947, 0.258, 1.065, ivory)
    shrub(g.green, random(518 + side), x + side * 8.647, 2.049, -54.906, 0.965, 0.136)
  }
  // Stepped hardwood apron. The centre flowers and the lectern sit to
  // either side of the cross-aisle leading to the speaker position.
  const start = d + s * 5
  wood.box(x, up * 0.5 + 0.016, -(start + 55.824) * 0.5, 19.669, up + 0.051, 55.824 - start + 0.009, walnut)
  for (const a of flights)
    for (let j = 0; j < 5; j++) {
      const y = (up * (j + 1)) / 5,
        z = -d - s * (j + 0.5)
      wood.box(a, y * 0.5 + 0.015, z, 1.984, y + 0.053, s - 0.001, maple)
      trim.box(a, y + 0.039, z + s * 0.5 - 0.027, 1.976, 0.019, 0.048, bronze)
      for (const side of [-1, 1])
        lamps.box(a + side * 0.776, y - 0.063, z + s * 0.5 + 0.005, 0.196, 0.047, 0.037, 0xffb664)
    }
  for (const [u, w] of [
    [x, 12.284],
    [-27.501, 1.537],
    [-9.659, 1.506],
  ]) {
    wood.box(u, up * 0.5 + 0.033, -(d + start) * 0.5, w, up + 0.028, start - d - 0.004, walnut)
    joinery.box(u, up + 0.016, -d - 0.029, w - 0.031, 0.082, 0.089, bronze)
  }
  // Five banks of flowers on the apron, with a clear approach on either side.
  const rng = random(1017)
  for (let i = -2; i <= 2; i++) {
    const b = x + i * 1.738
    joinery.box(b, up + 0.164, -52.186, 1.623, 0.258, 0.662, 0x493e32)
    for (let j = -2; j <= 2; j++)
      shrub(g.green, rng, b + j * 0.319, up + 0.248, -52.158, 0.329 + rng() * 0.217, 0.711)
  }
  const u = x + 5.072
  joinery.box(u, up + 0.136, -52.534, 1.295, 0.199, 0.802, 0x682f22)
  joinery.box(u, up + 0.655, -52.564, 1.085, 1.107, 0.717, walnut)
  joinery.box(u, up + 1.206, -52.601, 1.355, 0.134, 0.823, 0x713020)
  trim.box(u, up + 0.793, -52.193, 0.952, 0.462, 0.078, bronze)
  g.tag('中山大学', u, up + 0.781, -52.149, 0.857, 0.226, 0, { color: '#4a3322' })
  for (const side of [-1, 1]) {
    const a = [u + 0.336 * side, up + 1.26, -52.448],
      b = [u + 0.311 * side, up + 1.471, -52.45],
      c = [u + 0.22 * side, up + 1.563, -52.782]
    trim.tube([a, b, c], 0.014, dark, 5)
    trim.sphere(...c, 0.047, 0.047, 0.119, ink, 6, 4)
  }
}
function shell(g) {
  const { lobby, trim, lamps, wood, tile } = g
  const { x, a, b, front, rear, door, start, end, top } = t
  const w = b - a,
    d = front - rear
  tile.box(x, -0.066, -(start + front) * 0.5, w, 0.229, front - start + 0.032, 0xcabc9b)
  lobby.box(x, 7.681, -(front + rear) * 0.5, w + 0.324, 0.387, d + 0.095, ivory)
  for (const side of [-1, 1]) {
    const u = side < 0 ? a : b
    for (const [l, r] of side < 0
      ? [[rear, front]]
      : [
          [rear, door - 1.436],
          [door + 1.436, front],
        ]) {
      lobby.box(u + side * 0.068, 3.917, -(l + r) * 0.5, 0.207, 7.792, r - l + 0.038, 0xcfb796)
      const n = Math.round((r - l) / 0.654)
      for (let j = 0; j < n; j++) {
        const z = l + ((j + 0.5) * (r - l)) / n
        const h = z < end ? top : z < start ? ((start - z) / (start - end)) * top : 0
        wood.box(
          u - 0.035 * side,
          h + 1.539,
          -z,
          0.118,
          3.726,
          (r - l) / n - 0.016,
          j % 5 ? 0xbe956e : 0xb28662
        )
      }
      trim.box(u - side * 0.073, 6.977, -(l + r) * 0.5, 0.061, 0.237, r - l - 0.019, 0xb3916b)
      lamps.box(u - side * 0.109, 6.983, -(l + r) * 0.5, 0.027, 0.069, r - l - 0.108, light)
    }
    for (const z of [-27.58, -37.06, -46.736]) {
      const y = z < -45 ? 5.11 : 6.423
      trim.box(u - side * 0.209, y, z, 0.431, 0.729, 0.624, ink)
      for (let i = 0; i < 7; i++)
        trim.box(u - side * 0.422, y + 0.069 * i - 0.207, z, 0.039, 0.031, 0.549, 0x49473e)
    }
  }
  lobby.box(b + 0.049, 5.436, -door, 0.224, 4.218, 2.913, 0xd4b892)
  // Rear exits serve the first-floor balcony. Keep both aisles unbroken.
  for (const [u, width] of [
    [x, 6.318],
    [a + 1.946, 3.902],
    [b - 1.944, 3.898],
  ]) {
    wood.box(u, top + 1.766, -rear - 0.069, width, 3.614, 0.197, 0x926044)
    trim.box(u, top + 0.232, -rear - 0.19, width - 0.135, 0.379, 0.148, 0x503c38)
    if (u === x) {
      for (let i = -1; i <= 1; i++) {
        trim.box(x + 1.847 * i, top + 2.156, -rear - 0.191, 1.665, 1.284, 0.218, bronze)
        lobby.box(x + 1.847 * i, top + 2.156, -rear - 0.29, 1.529, 1.127, 0.112, 0x353f4a)
      }
    }
  }
  for (let i = 0; i < 10; i++) {
    const z = -22.162 - i * 3.376
    lobby.box(x, 7.376, z, w - 0.36, 0.281, 0.744, 0xecebe2)
    lamps.box(x, 7.236, z, 15.826, 0.103, 0.279, light)
    for (let j = -2; j <= 2; j++) {
      const u = x + j * 4.31
      trim.cyl(u, 7.343, z - 0.885, 0.213, 0.164, 0.192, 0x7f7168, 10)
      lamps.cyl(u, 7.321, z - 0.885, 0.123, 0.14, 0.074, light, 10)
    }
  }
  trim.box(x, 6.752, -51.193, 18.941, 0.117, 0.14, dark)
  for (let i = -7; i <= 7; i++) {
    const u = x + 1.234 * i
    trim.box(u, 7.115, -51.191, 0.071, 0.778, 0.078, dark)
    trim.cyl(u, 6.344, -51.191, 0.117, 0.148, 0.426, dark, 8)
    lamps.cyl(u, 6.327, -51.191, 0.131, 0.128, 0.061, light, 8)
  }
}
function house(g) {
  const { joinery, trim, lamps } = g
  const { x, start, rear, end, aisles, width, seats, top, run } = t
  const rng = random(4726)
  let count = 0
  for (let j = 0; j < t.n; j++) {
    const y = (j + 1) * t.rise,
      z = -start + (j + 0.5) * run
    // A complete row has two shallower risers in each aisle.
    for (const [u, w] of [
      [x, 7.616],
      [x + 7.619, 4.396],
      [x - 7.619, 4.396],
    ]) {
      joinery.box(u, y * 0.5 + 0.013, z, w, y + 0.063, run - 0.004, 0xc0b199)
    }
    for (const u of aisles)
      for (let k = 0; k < 2; k++) {
        const m = y - (1 - k) * t.rise * 0.5,
          b = z + (k - 0.5) * run * 0.5
        joinery.box(u, m * 0.5 + 0.016, b, width - 0.014, m + 0.055, run * 0.5 - 0.002, 0xbda882)
        trim.box(u, m + 0.051, b - run * 0.25 + 0.022, width - 0.037, 0.024, 0.038, walnut)
        for (const s of [-1, 1])
          lamps.box(u + 0.671 * s, m - 0.026, b - run * 0.25 - 0.009, 0.148, 0.035, 0.032, 0xffce76)
      }
    for (const [u, , d, w] of seats[j]) {
      const tone = rng() > 0.42 ? blue : lightBlue
      const a = w - 0.098
      joinery.box(u, y + 0.492, -d, a, 0.143, 0.548, tone)
      joinery.box(u, y + 0.839, -d + 0.241, a + 0.024, 0.748, 0.163, tone)
      trim.box(u, y + 0.828, -d + 0.325, a * 0.936, 0.556, 0.066, walnut)
      trim.box(u, y + 0.975, -d + 0.363, 0.097, 0.041, 0.018, bronze)
      trim.box(u, y + 0.287, -d, 0.137, 0.427, 0.191, dark)
      trim.box(u, y + 0.104, -d, 0.399, 0.139, 0.341, ink)
      trim.box(u, y + 0.451, -d + 0.143, w - 0.056, 0.075, 0.114, ink)
      for (const s of [-1, 1]) {
        const b = u + s * (w * 0.5 - 0.029)
        trim.box(b, y + 0.594, -d + 0.142, 0.041, 0.446, 0.119, ink)
        joinery.box(b, y + 0.806, -d + 0.042, 0.047, 0.086, 0.451, walnut)
      }
      count++
    }
  }
  if (count !== t.count) throw Error('Lan 6 seating differs from schedule')
  joinery.box(x, top * 0.5 + 0.015, -(rear + end) * 0.5, 19.788, top + 0.067, end - rear, 0xc2b196)
  for (const i of [-1, 0, 1]) {
    const u = x + 7.02 * i,
      w = i ? 3.055 : 7.413
    joinery.box(u, 0.859, -start - 0.436, w, 0.089, 0.738, 0x764136)
    joinery.box(u, 0.497, -start - 0.767, w - 0.037, 0.755, 0.089, 0x623029)
    for (let j = -1; j <= 1; j++)
      joinery.box(u + j * w * 0.456, 0.482, -start - 0.408, 0.091, 0.823, 0.646, walnut)
  }
}
export function businessHall(g) {
  stage(g)
  shell(g)
  house(g)
  for (const q of chambers) seminar(g, q)
}

function seminar(g, q) {
  const { joinery, trim, lamps, wood } = g
  const { start, offsets, finish, end, rise, rows, seats, run, space, z, code, across } = q
  const f = face(q.left + 0.184, z, PI / 2, 10.42),
    y = 4.05
  const large = code === '229',
    rng = random(124 + Number(code))
  for (let i = -7; i <= 7; i++)
    f.box(wood, i * 0.692, y + 1.778, 0.026, 0.675, 3.475, 0.246, i % 2 ? 0x926346 : 0x9a714f)
  screen(g, f, 0, y + 1.95, 0.217, 5.464, 2.66, false)
  for (const s of [-1, 1]) {
    f.box(trim, 4.314 * s, y + 2.275, 0.223, 0.389, 0.629, 0.307, dark)
    f.box(lamps, 3.336 * s, y + 1.818, 0.179, 0.061, 2.735, 0.092, light)
  }
  lectern(g, q.left + 1.286, y, z - 3.569)
  projector(g, q.left + 6.336, y + 3.579, z, 0.58)
  let total = 0
  for (let i = 0; i < rows; i++) {
    const m = (i + 1) * rise,
      b = y + m,
      u = start + (i + 0.5) * run
    joinery.box(
      u,
      y + m * 0.5 + 0.033 + (i % 2) * 0.004,
      -50.706,
      run + 0.006,
      m + 0.049,
      10.418 + (i % 2) * 0.008,
      0xbdad94
    )
    for (const a of offsets) {
      trim.box(u - run * 0.5 + 0.037, b + 0.063, a, 0.046, 0.022, q.aisle - 0.08, bronze)
      lamps.box(u - run * 0.5 - 0.012, b + 0.019, a + 0.484, 0.033, 0.022, 0.131, light)
    }
    for (const [a, n] of seats) {
      const tone = large ? 0x2b5a54 : 0x7f463e
      const depth = space * n
      const dx = run * 0.5
      wood.box(u - dx + 0.153, b + 0.832, a, 0.336, 0.066, depth - 0.019, maple)
      joinery.box(u - dx + 0.087, b + 0.653, a, 0.079, 0.343, depth - 0.049, walnut)
      for (const s of [-1, 1])
        trim.box(u - dx + 0.132, b + 0.472, a + s * (depth * 0.5 - 0.146), 0.172, 0.844, 0.069, dark)
      for (let j = 0; j < n; j++) {
        const w = a + (j - (n - 1) * 0.5) * space
        const colour = rng() > 0.239 ? tone : large ? 0x416461 : 0x985656
        const x = u + dx - 0.346
        joinery.box(x, b + 0.51, w, 0.411, 0.119, space - 0.046, colour)
        joinery.box(x + 0.186, b + 0.787, w, 0.094, 0.626, space - 0.029, colour)
        trim.box(x + 0.238, b + 0.932, w, 0.037, 0.203, space - 0.107, 0xb3805d)
        trim.box(x + 0.033, b + 0.281, w, 0.098, 0.446, 0.129, dark)
        trim.box(x + 0.042, b + 0.11, w, 0.306, 0.117, space - 0.126, dark)
        if (rng() > 0.871) g.fittings.box(u - dx + 0.197, b + 0.874, w, 0.221, 0.037, 0.319, 0xeae3d1)
        total++
      }
    }
  }
  if (total !== rows * across) throw Error('Incorrect seat count for ' + code)
  joinery.box((end + finish + 0.521) * 0.5, y + 0.5935, -50.704, finish - end + 0.531, 1.186, 10.45, 0xb6a084)
  for (let j = 0; j < rows; j += 2) {
    const u = start + j * run + 0.207
    trim.box(u, y + 3.486, z, 0.198, 0.143, 8.084, ivory)
    lamps.box(u, y + 3.404, z, 0.136, 0.045, 7.733, light)
  }
}
