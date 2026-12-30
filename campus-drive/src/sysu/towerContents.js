import { teachingRoom } from './towerLecture.js'
import { face } from './pavilion.js'
const { PI, sin, cos, round } = Math
const amber = 0xeab354,
  walnut = 0x7f4927,
  oak = 0xcca36a,
  cream = 0xf3e9d8,
  red = 0xad4938,
  deep = 0x313539,
  teal = 0x345952,
  slate = 0x39516a,
  stone = 0xd0c6aa
const swatch = [0xcb7543, 0x418377, 0xdaae4e, 0x405771, 0x96452e, 0x819787, 0x374147]
function chair(g, f, y, x, z, sign, tone) {
  const { box } = f,
    b = g.items
  box(b, x, y + 0.193, z, 0.145, 0.376, 0.189, deep)
  box(b, x, y + 0.042, z, 0.443, 0.067, 0.375, deep)
  box(b, x, y + 0.447, z, 0.564, 0.169, 0.468, tone)
  box(b, x, y + 0.712, z + sign * 0.214, 0.573, 0.567, 0.089, tone)
}
function seats(g, f, y, width) {
  const { box } = f,
    b = g.items
  box(b, 0, y + 0.32, 0, width - 0.112, 0.589, 0.856, g.deep)
  box(b, 0, y + 0.657, -0.416, width, 0.904, 0.221, g.leaf)
  for (let j = -1; j <= 1; j++)
    box(b, j * width * 0.306, y + 0.608, 0.07, width * 0.298, 0.138, 0.68, j === 0 ? oak : cream)
}
function coffee(g, f, y) {
  const { box, pos } = f,
    b = g.items
  b.cyl(...pos(0, y + 0.004, 0), 0.274, 0.454, 0.729, walnut, 9)
  b.cyl(...pos(0, y + 0.731, 0), 1.01, 0.932, 0.104, oak, 12)
  box(g.fine, 0, y + 0.832, 0.294, 0.476, 0.063, 0.306, teal)
  for (const s of [-1, 1])
    for (const j of [-1, 1]) chair(g, f, y, s * 0.662, j * 1.169, j, s === j ? teal : red)
}
function study(g, f, y, w, kind) {
  const { box, pos } = f,
    b = g.items,
    read = kind === 'desk',
    talk = kind === 'audience',
    D = read ? 1.031 : talk ? 0.458 : 2.371
  const v = talk ? 0.261 : 0
  box(b, 0, y + 0.735, v, w, 0.109, D, read ? oak : walnut)
  for (const j of [-1, 1]) box(b, j * (w / 2 - 0.492), y + 0.365, v, 0.154, 0.745, D - 0.126, deep)
  if (read) {
    box(b, 0, y + 0.946, v, w - 0.168, 0.349, 0.089, g.leaf)
    box(g.light, 0, y + 1.132, v, w - 0.214, 0.072, 0.172, cream)
  }
  if (kind === 'meeting') {
    box(b, 0, y + 0.788, 0, w - 0.451, 0.072, 0.62, deep)
    for (let j = -2; j <= 2; j++) box(g.fine, j * 2.137, y + 0.843, 0, 0.521, 0.062, 0.397, g.leaf)
  }
  const n = round((w - 0.767) / (talk ? 0.781 : 1.21))
  for (const j of talk ? [-1] : [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5 - n / 2) * (w - 0.357)) / n
      const z = v + (D / 2 + 0.218) * j
      chair(g, f, y, x, z, j, talk ? slate : read ? 0x547665 : g.deep)
      if (talk) continue
      const p = v + j * (D * 0.5 - 0.23)
      if (read) box(g.fine, x, y + 0.789, p, 0.378, 0.061, 0.256, swatch[(i + 3) % 7])
      else {
        box(g.fine, x, y + 0.798, p, 0.411, 0.037, 0.273, cream)
        g.fine.cyl(...pos(x + 0.376, y + 0.784, p), 0.076, 0.061, 0.142, cream, 7)
      }
    }
  }
}
function bookcase(g, f, y, length) {
  const { box } = f,
    b = g.items,
    q = g.fine
  const count = round(length / 1.681),
    d = length / count
  box(b, 0, y + 1.081, -0.171, length, 2.083, 0.196, walnut)
  box(b, 0, y + 0.086, 0, length + 0.07, 0.157, 0.493, deep)
  box(b, 0, y + 2.194, 0, length + 0.05, 0.155, 0.58, walnut)
  for (let i = 0; i <= count; i++)
    box(b, length * (i / count - 0.5), y + 1.17, 0.065, 0.095, 2.11, 0.436, oak)
  for (let j = 0; j < 4; j++) {
    const h = y + 0.162 + 0.469 * j
    box(b, 0, h, 0.072, length + 0.061, 0.077, 0.488, oak)
    for (let i = 0; i < count; i++) {
      const n = 6
      for (let z = 0; z < n; z++) {
        const x = (i + (z + 0.5) / n - count / 2) * d
        const H = 0.266 + 0.043 * ((7 * i + j + z * 3) % 4)
        box(q, x, h + H / 2 + 0.034, 0.111, d / n - 0.034, H, 0.311, swatch[(j * 3 + i + z) % 7])
        if (z % 3 === 0) box(q, x, h + H * 0.738, 0.271, d / n - 0.079, 0.042, 0.041, cream)
      }
    }
  }
}
export function towerContents(g, f, y) {
  const { s } = g
  for (const q of f.rooms) {
    if (q.kind === 'b625') {
      teachingRoom(g, q, y)
      continue
    }
    const dir = q.a ? (q.a * PI) / 2 : s < 0 ? PI : 0
    const local = face(q.x, s * q.z, dir)
    for (const p of q.items) {
      const [x, , z] = local.pos(p.u, 0, p.v)
      const obj = face(x, z, dir)
      switch (p.type) {
        case 'desk':
        case 'audience':
        case 'meeting':
          study(g, obj, y, q.a ? p.d : p.w, p.type)
          break
        case 'club':
          coffee(g, obj, y)
          break
        case 'bookcase':
          bookcase(g, face(x, z, dir - PI * 0.5 * p.extra), y, q.a ? p.w : p.d)
          break
        case 'base':
          sculpture(g, obj, y, p, q.kind)
          break
        case 'panel':
          display(g, obj, y, q, f)
          break
      }
    }
  }
  for (const p of f.furniture)
    if (p.type === 'seat') seats(g, face(p.x, p.z * s, (-p.extra * PI) / 2), y, p.d)
}
function display(g, f, y, q, level) {
  const b = g.items,
    { box, pos } = f
  box(b, 0, y + 1.691, 0, 7.574, 3.304, 0.243, g.deep)
  box(b, 0, y + 1.992, -0.113, 7.194, 2.371, 0.084, 0xe8ddc5)
  for (let i = 0; i < 5; i++) {
    box(g.fine, (i - 2) * 1.12, y + 1.295, -0.162, 1.067, 0.122, 0.058, swatch[(i + level.k) % 7])
  }
  g.tag(q.name, ...pos(0, y + 2.171, -0.157), 6.734, 1.293, f.dir + PI, {
    color: '#294241',
    sub: level.title + '   /   东 校 园',
  })
  box(g.light, 0, y + 3.24, -0.139, 7.056, 0.046, 0.06, cream)
}
function ceramic(b, f, y, u, v, variant) {
  const profile = [
    [
      [0.204, 0],
      [0.44, 0.205],
      [0.419, 0.44],
      [0.328, 0.64],
      [0.168, 0.81],
      [0.163, 1.137],
      [0.241, 1.194],
    ],
    [
      [0.188, 0],
      [0.21, 0.089],
      [0.377, 0.227],
      [0.565, 0.562],
      [0.578, 0.656],
    ],
    [
      [0.227, 0],
      [0.294, 0.448],
      [0.277, 0.691],
      [0.13, 0.912],
      [0.189, 0.99],
    ],
  ][variant % 3]
  for (let i = 1; i < profile.length; i++) {
    const [r, h] = profile[i - 1],
      [a, t] = profile[i]
    b.cyl(...f.pos(u, y + h - 0.006, v), a, r, t - h + 0.01, i === 1 ? walnut : swatch[(variant + 1) % 7], 14)
  }
  const [a, t] = profile.at(-1)
  b.cyl(...f.pos(u, y + t, v), a * 0.875, a * 0.874, 0.013, deep, 16)
}
function truss(b, f, y, i) {
  const c = swatch[(i + 3) % 7]
  for (const s of [-1, 1]) {
    const end = (x, t) => f.pos(x, y + t, s * 0.395)
    b.beam(end(-1.31, 0.128), end(1.31, 0.128), 0.073, slate, 7)
    b.beam(end(-1.166, 0.821), end(1.166, 0.821), 0.044, red, 6)
    for (let j = -3; j <= 3; j++) {
      const x = 0.354 * j
      b.beam(end(x - 0.182, 0.126), end(x, 0.828), 0.033, c, 6)
      b.beam(end(x + 0.182, 0.126), end(x, 0.828), 0.034, c, 6)
      if (s > 0) b.beam(end(x, 0.828), f.pos(x, y + 0.828, -0.392), 0.037, walnut, 6)
    }
    b.cyl(...end(1.04, 0), 0.113, 0.18, 0.169, deep, 7)
    b.cyl(...end(-1.04, 0), 0.113, 0.18, 0.169, deep, 7)
  }
}
function sculpture(g, f, y, p, kind) {
  const { box, pos } = f,
    i = p.extra,
    b = g.objects
  box(g.items, 0, y + 0.096, 0, 2.712, 0.179, 2.166, g.deep)
  box(g.items, 0, y + 0.483, 0, 2.548, 0.648, 1.988, cream)
  box(g.items, 0, y + 0.817, 0, 2.738, 0.132, 2.069, oak)
  const Y = y + 0.885
  const col = swatch[(i + 3) % 7]
  if (kind === 'cup') {
    for (const s of [-1, 1]) ceramic(b, f, Y, s * 0.629, 0, i + (s === 1 ? 2 : 0))
  } else if (kind === 'model') {
    box(b, 0, Y + 0.028, 0, 2.46, 0.085, 1.712, 0x74885d)
    for (let j = 0; j < 4; j++)
      for (const t of [-1, 1]) {
        const x = (j - 1.5) * 0.58,
          v = t * 0.48,
          h = 0.257 + ((j + i + t + 4) % 4) * 0.167
        box(b, x, Y + 0.046 + h / 2, v, 0.479, h, 0.549, cream)
        box(b, x, Y + 0.062 + h, v, 0.51, 0.085, 0.573, red)
        for (let a = 0; a < 3; a++)
          box(b, x, Y + 0.087 + (h * (a + 0.45)) / 4, v, 0.488, 0.027, 0.567, g.deep)
      }
  } else if (kind === 'structure') {
    truss(b, f, Y, i)
  } else if (kind === 'weave') {
    for (let j = 0; j < 15; j++) {
      const x = (j - 7) * 0.139
      b.beam(pos(x, Y, 0), pos(x, Y + 1.327, 0), 0.047, cream, 5)
    }
    for (let j = 0; j < 7; j++) {
      const z = Y + 0.119 + j * 0.184
      for (let m = 0; m < 7; m++) {
        const u = (m - 3.5) * 0.31
        b.beam(
          pos(u, z, 0.096 * ((j + m) % 2 ? 1 : -1)),
          pos(u + 0.31, z, 0.096 * ((j + m) % 2 ? -1 : 1)),
          0.058,
          swatch[(i + j) % 7],
          6
        )
      }
    }
  } else if (kind === 'colour' || kind === 'light') {
    for (let j = 0; j < 9; j++) {
      const u = (j - 4) * 0.239,
        H = 0.811 + 0.516 * sin((j + i) * 0.772)
      b.cyl(...pos(u, Y - 0.011, 0), 0.086, 0.109, H, swatch[(j + i) % 7], 7)
      b.sphere(...pos(u, Y + H, 0.01), 0.211, 0.214, 0.211, (j + i) % 2 ? amber : cream, 7, 4)
    }
  } else if (kind === 'metal' || kind === 'crystal') {
    const t = kind === 'metal' ? g.metal : b
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 0.389,
        z = 0.347 * cos(j * 4 + i),
        H = 0.711 + 0.331 * cos(j * 2 + i)
      t.cyl(...pos(x, Y - 0.014 - 0.004 * j, z), 0.206, 0.258, H + 0.004 * j, j % 2 ? col : stone, 6)
      t.cyl(...pos(x, Y + H - 0.015, z), 0, 0.207, 0.367, j % 2 ? cream : col, 6)
    }
  } else {
    const p = (x, j, t) => pos(0.501 * x, Y + 0.227 + 0.837 * j, 0.523 * t)
    for (const x of [-1, 1])
      for (const j of [0, 1])
        for (const t of [-1, 1]) {
          const a = p(x, j, t)
          b.sphere(...a, 0.439, 0.443, 0.437, j ? col : red, 8, 5)
          if (x === 1) b.beam(a, p(-x, j, t), 0.043, deep, 6)
          if (t === 1) b.beam(a, p(x, j, -t), 0.046, deep, 6)
          if (!j) b.beam(a, p(x, 1, t), 0.051, deep, 6)
        }
  }
}
