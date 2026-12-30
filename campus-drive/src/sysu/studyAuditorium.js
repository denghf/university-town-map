// Local u grows away from the entrance and v grows southward. Horizontal
// distance along the central aisle is the datum for all lecture seating.
import { levelHeight as H } from './studyLayout.js'
import { rowHeight } from './studyWings.js'
const { PI, sin, round } = Math
const sides = [-1, 1]
const ivory = 0xe3d9c0,
  warm = 0xf1e4c9,
  band = 0xb46645,
  blue = 0x486c7b,
  jade = 0x22594c
const slate = 0x3c474c,
  silver = 0xb0b6b4,
  dark = 0x75472c,
  oak = 0xb7814d
function space(o, a, k) {
  const y = (k + a.baseK) * H,
    s = a.s
  const P = (u, h, v) => [a.x + s * u, y + h, a.z + v]
  const put = (b, u, h, v, w, l, d, c, r = 0) => b.box(...P(u, h, v), w, l, d, c, r)
  const tag = (name, u, h, v, ...d) => o.kit.text(name, ...P(u, h, v), ...d)
  return { ...o, ...a, y, P, put, tag, index: k, code: a.codes[k], door: s < 0 ? PI / 2 : -PI / 2 }
}
export function readingRoom(o, a) {
  const shell = space(o, a, 0)
  for (let k = 0; k < 2; k++) {
    const g = space(o, a, k)
    exterior(g)
    auditorium(g)
    faculty(g)
  }
  roof(shell)
}

function exterior(g) {
  const {
    outer,
    band: b,
    iron,
    lit,
    windows,
    stone,
    plate,
    light,
    P,
    put,
    tag,
    L,
    edge,
    w,
    door,
    code,
    s,
    i,
  } = g
  put(plate, L * 0.5, -0.069, 0, L, 0.276, w, 0xdcc7a7)
  for (const t of sides) {
    const d = edge - 1.372
    put(outer, 0.048, 1.979, t * (1.361 + d / 2), 0.187, 4.012, d, ivory)
    put(b, 0.122, 0.682, t * (1.368 + d / 2), 0.147, 1.235, d - 0.074, 0xbf8a5b)
    put(b, 0.025, 1.485, t * 1.383, 0.348, 2.945, 0.167, 0x714933)
    put(b, -0.042, 2.846, t * 1.441, 0.384, 0.343, 0.548, 0x98724b)
    const z = edge * t
    const n = round(L / 3.316),
      p = L / n
    put(outer, L * 0.5, 0.576, z, L - 0.046, 1.151, 0.222, ivory)
    put(b, L * 0.5, 0.53, z + 0.093 * t, L - 0.183, 0.93, 0.164, band)
    put(outer, L * 0.5, 3.733, z, L - 0.041, 0.726, 0.313, warm)
    put(iron, L * 0.5, 1.176, z + 0.164 * t, L - 0.052, 0.161, 0.601, 0xe4ddcb)
    for (let j = 0; j < n; j++) {
      const x = p * (j + 0.5)
      put(outer, x - p * 0.5, 1.989, z, 0.242, 4.064, 0.39, warm)
      put((j + i) % 3 === 0 ? lit : windows, x, 2.268, z, p - 0.17, 2.401, 0.156, blue)
      put(light, x, 2.267, z - 0.073 * t, p - 0.192, 2.384, 0.061, 0x97b7b9)
      put(stone, x, 2.823, z, p - 0.126, 0.055, 0.275, silver)
      for (let l of [-1, 0, 1]) put(iron, x + l * 0.232 * p, 2.278, z, 0.057, 2.277, 0.247, 0x969790)
      if (s > 0)
        for (const r of [-1, 1])
          put(
            iron,
            x + r * (p * 0.5 - 0.367),
            2.308,
            z + 0.273 * t,
            0.093,
            2.476,
            0.584,
            ivory,
            t * s * 0.387
          )
    }
    put(outer, L - 0.089, 2.011, z, 0.314, 4.037, 0.407, warm)
  }
  put(outer, 0.026, 3.459, 0, 0.236, 1.076, 2.827, ivory)
  put(b, -0.056, 3.19, 0, 0.219, 0.754, 3.75, jade)
  tag(code + '　教室', -0.168, 3.194, 0, 3.517, 0.706, door, {
    sub: s > 0 ? 'LECTURE HALL' : 'WEST CLASSROOM',
  })
  put(light, -0.091, 2.797, 0, 0.113, 0.043, 2.973, 0xffebc5)
  // Faceted bow windows on the two shorter halls.
  put(outer, L - 0.075, 1.986, 0.004, 0.191, 4.036, w - 0.135, 0xdcd4bd)
  if (g.curve) {
    const radius = 5.013
    const p = (j) => {
      const v = (j * radius) / 6
      return [L + 0.062 + 1.096 * (1 - (j / 6) ** 2), v]
    }
    for (let j = -6; j < 6; j++) {
      const [u, v] = p(j),
        [x, z] = p(j + 1),
        X = g.x + s * u,
        X2 = g.x + s * x
      const left = [X, g.z + v],
        right = [X2, g.z + z]
      b.bar(left, right, g.y + 0.426, 0.167, 0.928, band)
      windows.bar(left, right, g.y + 2.152, 0.116, 2.673, blue)
      outer.bar(left, right, g.y + 3.718, 0.282, 0.728, ivory)
      put(iron, u, 2.159, v, 0.223, 2.672, 0.076, silver)
    }
    put(iron, L + 0.062, 2.159, radius, 0.223, 2.672, 0.094, silver)
    for (const t of sides) put(outer, L + 0.056, 1.977, t * 6.313, 0.349, 4.096, 2.815, ivory)
  } else {
    for (let i = -3; i <= 3; i++) {
      const v = i * w * 0.131
      put(b, L + 0.021, 1.812, v, 0.192, 3.442, w * 0.115, band)
      put(windows, L + 0.13, 2.142, v, 0.147, 2.311, w * 0.092, blue)
      put(iron, L + 0.199, 2.145, v, 0.091, 2.372, 0.065, silver)
      put(outer, L + 0.134, 3.389, v, 0.527, 0.152, w * 0.103, warm)
    }
  }
  for (let j = 1; j <= 4; j++)
    for (const t of [-1, 0, 1]) {
      const x = ((j - 0.5) * L) / 4,
        v = t * edge * 0.613
      put(plate, x, 3.831, v, 1.923, 0.182, 0.477, 0x8b918d)
      put(light, x, 3.719, v, 1.809, 0.048, 0.329, 0xfff4df)
    }
  if (s > 0)
    for (const j of [-1, 1]) {
      const point = (u, h) => P(u, h, j * (edge - 0.327))
      stone.beam(point(0.099, 3.528), point(L - 0.116, 3.528), 0.081, 0x893f2b, 9)
      for (let k = 1; k <= 6; k++)
        put(iron, (L * k) / 7, 3.729, j * (edge - 0.327), 0.107, 0.461, 0.125, silver)
    }
}
function roof(g) {
  const { outer, band: b, iron, put, L, w, s, edge } = g
  const y = 2 * H
  put(outer, L * 0.5, y - 0.023, 0, L + 0.109, 0.324, w + 0.257, ivory)
  for (const t of sides) {
    put(b, L * 0.5, y + 0.242, t * (edge - 0.056), L + 0.05, 0.358, 0.179, 0xcaad86)
    put(outer, L * 0.5, y + 0.427, t * (edge - 0.058), L + 0.034, 0.089, 0.231, 0xe5d9c4)
  }
  if (g.curve) {
    const p = Array.from({ length: 13 }, (_, k) => [
      g.x + L + 0.065 + 1.114 * (1 - ((k - 6) / 6) ** 2),
      g.z + (k - 6) * 0.837,
    ])
    p.push([g.x + L - 0.186, g.z + 5.023], [g.x + L - 0.186, g.z - 5.021])
    outer.prism({ p }, g.y + y - 0.251, g.y + y + 0.104, ivory)
  }
  if (s > 0)
    for (const t of sides) {
      put(outer, 3.8, y + 0.527, t * (edge - 2.43), 3.232, 0.825, 2.186, 0xa09b88)
      for (let j = 0; j < 5; j++)
        put(iron, 3.799, y + 0.964, t * (edge - 2.43) + (j - 2) * 0.322, 2.842, 0.108, 0.147, slate)
    }
}

function auditorium(g) {
  const {
    s,
    n,
    side,
    w,
    first,
    from,
    pitch,
    cross,
    block,
    top,
    put,
    plate,
    iron,
    P,
    stone,
    light,
    make,
    code,
  } = g
  const desks = make(code + ' · 座椅与排桌', 'hall', 117, false)
  const paint = make(code + ' · 书本与题号', 'hall', 82, false)
  const spacing = (block - cross) / side
  const tint = [0x8a322d, 0x1c5b66, 0x2b5550, 0x354962][g.i]
  if (s > 0) {
    const dx = (first - from) / n
    for (let i = 0; i < n; i++) {
      const x = from + (i + 0.5) * dx,
        h = (i + 1) * rowHeight
      put(plate, x, h * 0.5 + 0.065, 0, dx + 0.003, h + 0.01, 1.901, 0xc6ac87)
      put(iron, x - dx * 0.5 + 0.021, h + 0.075, 0, 0.048, 0.018, 1.831, 0x96713a)
      if (i >= 2 && i % 3 === 0)
        for (const t of sides) {
          stone.cyl(...P(x, h + 0.016, t * 0.939), 0.033, 0.039, 1.105, silver, 7)
        }
    }
    for (const t of sides)
      stone.beam(
        P(from + dx * 1.418, 1.316, 0.933 * t),
        P(first - 0.03, 1.092 + top, 0.933 * t),
        0.042,
        0x65675d,
        8
      )
  }
  for (let j = 0; j < n; j++) {
    const x = first + (j + 0.5) * pitch,
      y = s > 0 ? rowHeight * (n - j) : 0
    if (s > 0) {
      put(plate, x, 0.05 + y / 2, 0, pitch + 0.002, y + 0.039, w - 3.363, 0xc59f75)
      put(iron, x + pitch * 0.5 - 0.041, y + 0.077, 0, 0.079, 0.019, 2.131, 0xa87831)
      for (const t of sides) put(light, x + pitch * 0.5, y + 0.002, t * 0.888, 0.026, 0.036, 0.223, 0xffdf9c)
    }
    for (const t of sides) {
      const z = t * (block + cross) * 0.5,
        L = block - cross
      put(desks, x + 0.278, y + 0.798, z, 0.337, 0.062, L, oak)
      put(desks, x + 0.381, y + 0.667, z, 0.049, 0.249, L - 0.054, dark)
      for (let i = 0; i <= 3; i++)
        put(desks, x + 0.294, y + 0.411, z + (0.5 - i / 3) * (L - 0.317), 0.107, 0.723, 0.089, slate)
      for (let i = 0; i < side; i++) {
        const v = t * (cross + spacing * (i + 0.5))
        const seat = spacing - 0.057
        put(desks, x - 0.199, y + 0.258, v, 0.166, 0.419, 0.117, slate)
        put(desks, x - 0.168, y + 0.479, v, 0.349, 0.097, seat, s > 0 ? tint : oak)
        put(desks, x - 0.351, y + 0.662, v, 0.089, 0.443, seat - 0.034, s > 0 ? tint : 0xab744a)
        if (s > 0) put(paint, x - 0.345, y + 0.887, v, 0.091, 0.041, seat - 0.063, dark)
        if ((i * 97 + j * 73 + g.index * 99 + t) % 13 === 3) {
          put(paint, x + 0.277, y + 0.843, v, 0.223, 0.033, 0.294, ivory)
          put(paint, x + 0.273, y + 0.859, v, 0.235, 0.013, 0.299, t > 0 ? tint : 0xa45432)
        }
      }
    }
  }
}
function faculty(g) {
  const { L, s, stone, put, plate, light, P, edge, tag, code, door, iron } = g
  const W = edge * 1.54
  put(plate, L - 0.236, 1.927, 0, 0.184, 2.369, W, dark)
  put(plate, L - 0.321, 1.938, 0, 0.098, 2.19, W - 0.134, 0x264841)
  put(iron, L - 0.334, 0.881, 0, 0.205, 0.078, W - 0.016, oak)
  put(iron, L - 0.359, 3.16, 0, 0.188, 0.194, 5.219, silver)
  put(plate, L - 0.406, 2.112, 0, 0.066, 2.081, 4.959, 0xfff7e6)
  tag(s === 1 ? '阶梯教室　' + code : '研讨教室　' + code, L - 0.441, 2.327, 0, 4.523, 0.984, door, {
    sub: 'SUN YAT-SEN UNIVERSITY',
    color: '#205348',
  })
  for (const t of sides) {
    for (let j = 0; j < 5; j++) {
      const v = t * (W * 0.25 + 1.014)
      put(iron, L - 0.377, 1.411 + j * 0.251, v, 0.02, 0.027, 1.51 + 0.397 * sin(j + t), 0xb0b69a)
    }
    const v = t * (edge - 0.93)
    put(plate, L - 0.216, 2.617, v, 0.241, 1.314, 0.705, 0x262d2f)
    for (let j = -2; j <= 2; j++) put(iron, L - 0.341, 2.617 + j * 0.201, v, 0.041, 0.036, 0.639, 0x464846)
  }
  put(plate, L - 1.583, 0.559, 0, 0.839, 0.997, 3.311, oak)
  put(plate, L - 1.582, 1.081, 0, 1.027, 0.077, 3.537, dark)
  put(plate, L - 1.989, 0.646, 0, 0.065, 0.604, 3.244, jade)
  tag(code, L - 2.024, 0.652, 0, 1.866, 0.489, door, { color: '#fff2c5' })
  put(plate, L - 1.715, 1.183, 0.509, 0.115, 0.221, 0.186, slate)
  put(plate, L - 1.721, 1.437, 0.51, 0.091, 0.448, 0.747, slate)
  put(light, L - 1.674, 1.427, 0.51, 0.028, 0.373, 0.669, 0x43697a)
  put(iron, L - 1.618, 1.144, -0.579, 0.253, 0.059, 0.513, ivory)
  stone.beam(P(L - 1.855, 1.066, -1.052), P(L - 1.592, 1.447, -1.093), 0.016, slate, 6)
  put(plate, L - 1.576, 1.458, -1.092, 0.087, 0.071, 0.063, slate)
  const x = L * 0.6
  put(stone, x, 3.581, 0, 0.074, 0.609, 0.067, slate)
  put(plate, x, 3.286, 0, 0.507, 0.194, 0.694, ivory)
  put(light, x + 0.256, 3.273, -0.204, 0.046, 0.116, 0.134, 0xc5d9eb)
}
