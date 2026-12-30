import { bikes } from './bikePort.js'
import { face } from './pavilion.js'
const { PI, abs, round } = Math
const sides = [-1, 1],
  cream = 0xffecce,
  iron = 0x515750,
  green = 0x30554e,
  apricot = 0xd79656
function sign(g, f, x, y, z, w, h, text, tone = green) {
  const [u, , v] = f.pos(x, y, z + 0.037)
  f.box(g.trim, x, y, z, w, h, 0.068, tone)
  g.tag(text, u, y, v, w - 0.029, h - 0.027, f.dir, { color: '#fff2cc' })
}
export function activity(g, c) {
  const { trim, lamps, walls, h, glass } = g
  const { roomX: x, wall, wallBack, U, active, club } = c
  const f = face(x, wall, U > 0 ? PI : 0)
  const m = 0.5 * (wall + wallBack)
  const d = abs(wall - wallBack)
  if (active) {
    walls.box(x, h * 0.5 - 0.024, wallBack, 9.122, h - 0.114, 0.167, cream)
    for (const s of sides) {
      walls.box(x + 4.508 * s, 0.55, m, 0.182, 1.017, d + 0.035, cream)
      walls.box(x + 4.508 * s, h - 0.461, m, 0.197, 0.679, d + 0.032, cream)
      glass.box(x + 4.515 * s, h * 0.5 + 0.13, m, 0.128, h - 1.711, d - 0.062, 0x53706a)
      for (const j of [-2, -1, 0, 1, 2]) {
        trim.box(x + 4.517 * s, 1.78, m + j * d * 0.243, 0.204, h - 1.584, 0.071, 0x786855)
      }
      f.box(walls, s * 2.852, 0.571, 0, 3.327, 1.066, 0.217, 0xe8dabf)
      f.box(glass, s * 2.851, 1.786, 0.017, 3.254, 1.478, 0.162, 0x526970)
      f.box(trim, s * 1.217, 1.34, 0.026, 0.146, 2.663, 0.319, green)
      f.box(trim, s * 2.867, 1.777, 0.077, 0.073, 1.546, 0.217, 0xbba78a)
      f.box(trim, s * 2.826, 1.104, 0.065, 3.193, 0.092, 0.317, 0xae9676)
      f.box(trim, s * 2.819, 2.362, 0.064, 3.227, 0.071, 0.183, green)
    }
    f.box(walls, 0, (h + 2.284) * 0.5, 0, 9.194, h - 2.511, 0.283, 0xedd7bd)
    sign(g, f, 0, 2.757, 0.154, 3.174, 0.569, club, g.colours[4])
    const rear = face(x, wallBack, f.dir)
    rear.box(trim, 0, 1.672, 0.119, 6.548, 1.606, 0.142, 0x7c5137)
    rear.box(trim, 0, 1.672, 0.199, 6.394, 1.462, 0.063, 0x365852)
    rear.box(trim, 0, 0.924, 0.244, 6.612, 0.066, 0.183, 0xcdab83)
    sign(g, rear, 0, 1.877, 0.234, 3.5, 0.677, '读 书 交 流 会', 0x365852)
    for (let i = -2; i < 3; i++) rear.box(trim, i * 0.571, 1.39, 0.237, 0.261, 0.024, 0.019, 0xcab78c)
    for (const j of sides) {
      for (let i = 0; i < 4; i++) {
        rear.box(
          trim,
          j * 2.427 + (i % 2) * 0.524 - 0.227,
          1.353 + Math.floor(i / 2) * 0.632,
          0.244,
          0.439,
          0.571,
          0.029,
          [0xd98963, 0xb3c1a4, cream, 0xd9b984][i]
        )
      }
      rear.box(walls, j * 2.489, 0.464, 0.276, 1.735, 0.836, 0.533, 0x805944)
      for (let i = -1; i <= 1; i++)
        rear.box(trim, j * 2.489 + i * 0.55, 0.472, 0.552, 0.529, 0.727, 0.039, 0xc79e66)
    }
  } else {
    for (const s of sides) walls.box(x + s * 4.478, h * 0.5, wall, 0.218, h - 0.055, 0.211, cream)
    f.box(walls, 0, h - 0.449, 0, 9.149, 0.394, 0.452, 0xcbaf89)
    sign(g, f, 0, h - 0.515, 0.244, 2.57, 0.491, club)
  }
  for (const s of [-1, 0, 1]) {
    trim.box(x + s * 2.953, h - 0.319, m, 0.442, 0.094, 2.086, 0xa3927c)
    lamps.box(x + s * 2.953, h - 0.38, m, 0.331, 0.061, 1.931, 0xffe0ac)
  }
}
function desk(g, x, z, dy = 0) {
  const { rng } = g
  const trim = dy ? { box: (x, y, z, ...opts) => g.trim.box(x, y + dy, z, ...opts) } : g.trim
  trim.box(x, 0.81, z, 1.292, 0.106, 2.672, 0xc89661)
  for (const s of sides) {
    trim.box(x, 0.424, z + s * 1.052, 1.111, 0.703, 0.097, iron)
    for (const j of [-1, 0, 1]) {
      const z0 = z + j * 0.809
      const tone = rng() > 0.53 ? 0x9c5c36 : 0x406763
      trim.box(x + s * 0.866, 0.525, z0, 0.448, 0.091, 0.458, tone)
      trim.box(x + s * 1.051, 0.794, z0, 0.083, 0.521, 0.431, tone)
      for (const a of sides) trim.box(x + s * (0.87 + a * 0.157), 0.275, z0, 0.041, 0.454, 0.386, iron)
      if (rng() > 0.444) {
        trim.box(
          x + s * 0.327,
          0.883,
          z0,
          0.305,
          0.048,
          0.231,
          [0x37635a, 0xe7d4a9, 0xb6684f, 0x356589][Math.floor(rng() * 4)]
        )
        trim.box(x + s * 0.325, 0.92, z0, 0.287, 0.032, 0.214, 0xeadab6)
      }
    }
  }
}
function counter(g, o, c) {
  const { x, z, key } = o
  const { trim, walls } = g
  const f = face(x, z, o.angle ?? (c.U === 1 ? 0 : PI))
  const water = key === 'water'
  f.box(walls, 0, 1.106, -0.394, 4.41, 2.158, 0.347, green)
  f.box(trim, 0, 0.194, 0, 4.428, 0.255, 1.174, 0x7c705f)
  f.box(trim, 0, 2.173, 0, 4.473, 0.179, 1.211, cream)
  sign(g, f, 0, 2.244, 0.582, 3.562, 0.465, water ? '饮用水服务点' : '楼  栋  信  箱')
  if (water) {
    for (const j of [-2, -1, 0, 1, 2]) {
      for (let k = 0; k < 2; k++) {
        const [a, , b] = f.pos(j * 0.816, 0, 0.187)
        const y = 0.294 + k * 0.937
        trim.cyl(a, y, b, 0.321, 0.332, 0.61, 0x4189a3, 9)
        trim.cyl(a, y + 0.585, b, 0.112, 0.337, 0.135, 0x639dda, 9)
        trim.cyl(a, y + 0.704, b, 0.105, 0.111, 0.144, 0x316287, 8)
        f.box(trim, j * 0.816, y + 0.335, 0.493, 0.24, 0.159, 0.069, 0xb2ddd0)
      }
    }
    f.box(walls, 0, 1.19, 0.063, 4.356, 0.102, 0.978, 0xb6ad9b)
  } else {
    f.box(trim, 0, 1.218, 0.075, 4.392, 1.879, 0.69, 0x775e45)
    for (let j = 0; j < 9; j++)
      for (let k = 0; k < 5; k++) {
        const x = (j - 4) * 0.475,
          y = 0.493 + k * 0.355
        f.box(trim, x, y, 0.447, 0.462, 0.339, 0.066, (k + j) % 4 ? 0xdac9ac : 0xcfb586)
        f.box(trim, x, y + 0.057, 0.487, 0.303, 0.043, 0.031, 0x473e38)
      }
  }
}
export function residenceFurniture(g, o, courts) {
  const { key, x, z, w } = o
  const dy = (o.level || 0) * g.h
  const trim = dy ? { box: (x, y, z, ...opts) => g.trim.box(x, y + dy, z, ...opts) } : g.trim
  if (key === 'office') caretaker(g, o)
  if (key === 'cycles') bikes(g, o)
  if (key === 'desk' || key === 'study') desk(g, x, z, dy)
  if (key === 'water' || key === 'mail')
    counter(
      g,
      o,
      courts.length &&
        courts.reduce((a, b) => (Math.hypot(b.cx - x, b.cz - z) < Math.hypot(a.cx - x, a.cz - z) ? b : a))
    )
  if (key === 'seat') {
    const count = round(w / 2.389)
    for (let j = 0; j < count; j++) {
      const length = w / count,
        u = x + (j + 0.5) * length - w * 0.5
      for (let i = -1; i <= 1; i++) trim.box(u, 0.521, z + i * 0.155, length - 0.059, 0.081, 0.133, apricot)
      for (const s of sides) trim.box(u + s * length * 0.374, 0.28, z, 0.148, 0.461, 0.46, iron)
    }
  }
}
function caretaker(g, o) {
  const { trim, walls: wall, lamps } = g
  const f = face(o.x, o.z, o.angle)
  const { box } = f
  box(wall, 0, 1.26, -0.601, 3.712, 2.453, 0.187, 0xc5986e)
  box(trim, 0, 1.648, -0.494, 3.472, 1.279, 0.091, green)
  box(wall, 0, 0.557, 0.241, 3.497, 1.038, 0.838, 0xa66641)
  box(trim, 0, 1.074, 0.191, 3.61, 0.124, 1.011, 0xe8cf9f)
  for (let i = -5; i <= 5; i++) box(trim, 0.286 * i, 0.579, 0.673, 0.044, 0.864, 0.047, 0xd89a69)
  box(trim, -0.768, 1.176, 0.235, 0.614, 0.096, 0.348, iron)
  box(trim, -0.768, 1.37, 0.19, 0.086, 0.43, 0.097, iron)
  box(trim, -0.768, 1.56, 0.205, 0.85, 0.564, 0.084, 0x252e31)
  box(trim, -0.768, 1.572, 0.255, 0.038, 0.082, 0.021, 0xd4d7d4)
  box(trim, 0.464, 1.162, 0.377, 0.476, 0.059, 0.381, 0x6d937d)
  box(trim, 0.478, 1.198, 0.375, 0.443, 0.027, 0.35, 0xf1e6c8)
  box(trim, 1.27, 1.269, 0.379, 0.269, 0.304, 0.276, 0xcdab87)
  box(trim, 1.266, 1.487, 0.366, 0.053, 0.347, 0.046, 0x446349)
  box(trim, 1.148, 1.523, 0.368, 0.287, 0.078, 0.113, 0x598655)
  for (const s of sides) {
    box(trim, 1.762 * s, 1.253, -0.199, 0.083, 2.413, 1.027, 0x774d37)
    box(trim, 1.765 * s, 1.67, 0.281, 0.097, 1.378, 0.128, 0x4e3c2b)
  }
  for (let i = 0; i < 4; i++) {
    const x = -0.08 + i * 0.428
    box(trim, x, 1.714, -0.427, 0.358, 0.437, 0.054, i % 2 ? 0xfae8c2 : 0xdfa15e)
    for (let j = 0; j < 3; j++)
      box(trim, x, 1.746 - j * 0.067, -0.394, 0.25 - 0.038 * j, 0.02, 0.019, 0x7a5944)
  }
  box(wall, 0, 2.456, -0.001, 3.898, 0.124, 1.494, 0x295a4f)
  box(lamps, 0, 2.373, 0.333, 3.462, 0.089, 0.236, 0xffde9e)
  sign(g, f, 0, 2.442, 0.741, 2.472, 0.469, '宿 舍 值 班 台')
}
