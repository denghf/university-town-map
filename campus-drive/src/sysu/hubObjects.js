import { face } from './pavilion.js'

const { PI, cos, sin } = Math
const black = 0x151b1c,
  charcoal = 0x2e3134,
  silver = 0x969c99,
  brass = 0xd7a950,
  ivory = 0xfff4db,
  walnut = 0x744329,
  burgundy = 0x913328
const visibleRoom = (s) => (s === 1 ? 0 : PI)

// Cabinet and bench dimensions in metres. Keys are geometry only. No sound,
// actions, note data or music are associated with the instruments.
export function upright(g, f, y) {
  const { box, pos } = f,
    b = g.instruments,
    m = g.metal
  box(b, 0, y + 0.684, 0.457, 1.517, 1.177, 0.344, black)
  box(b, 0, y + 1.261, 0.441, 1.582, 0.071, 0.438, charcoal)
  box(b, 0, y + 0.737, 0.191, 1.548, 0.151, 0.239, black)
  box(b, 0, y + 0.69, 0.102, 1.573, 0.121, 0.397, charcoal)
  box(b, 0, y + 0.961, 0.24, 1.41, 0.347, 0.118, black)
  box(m, 0, y + 1.135, 0.174, 0.866, 0.016, 0.037, brass)
  box(b, 0, y + 0.114, 0.308, 1.487, 0.218, 0.203, charcoal)
  for (const s of [-1, 1]) {
    box(b, s * 0.718, y + 0.451, 0.061, 0.091, 0.772, 0.437, black)
    box(b, s * 0.718, y + 0.079, 0.178, 0.121, 0.145, 0.837, charcoal)
    box(b, s * 0.712, y + 0.606, -0.111, 0.074, 0.176, 0.127, walnut)
  }
  for (let i = -1; i <= 1; i++) box(m, i * 0.047, y + 0.065, 0.129, 0.033, 0.036, 0.193, brass)
  const w = 1.274 / 52
  for (let i = 0; i < 52; i++) {
    const x = (i - 25.5) * w
    box(b, x, y + 0.768, 0.028, w - 0.00131, 0.041, 0.228, ivory)
    if (i < 51 && ![1, 4].includes(i % 7))
      box(b, x + w * 0.5, y + 0.803, 0.067, 0.014, 0.046, 0.118, 0x0b0e15)
  }
  box(b, 0, y + 0.901, 0.167, 0.625, 0.034, 0.136, walnut)
  for (let i = 0; i < 2; i++) box(b, (i - 0.5) * 0.223, y + 1.046, 0.158, 0.218, 0.275, 0.014, 0xe5d4ae)
  box(b, 0, y + 0.487, -0.493, 0.693, 0.134, 0.369, 0x38251e)
  box(b, 0, y + 0.409, -0.493, 0.62, 0.077, 0.346, charcoal)
  for (const x of [-0.247, 0.247])
    for (const v of [-0.603, -0.382])
      b.beam(pos(x, y + 0.018, v), pos(x, y + 0.422, v), 0.029, black, 8, 0.041)
}
function mic(g, { pos }, y, u, v) {
  const b = g.metal
  const foot = pos(u, y + 0.124, v),
    head = pos(u, y + 1.493, v)
  for (let j = 0; j < 3; j++) {
    const a = (j * 2 * PI) / 3
    b.beam(foot, pos(u + 0.309 * sin(a), y + 0.017, v + 0.309 * cos(a)), 0.021, black, 6)
  }
  b.beam(foot, head, 0.018, black, 8, 0.012)
  b.cyl(...pos(u, y + 0.923, v), 0.031, 0.029, 0.102, charcoal, 8)
  b.beam(pos(u, y + 1.463, v - 0.163), pos(u, y + 1.551, v + 0.129), 0.031, black, 9, 0.044)
  b.sphere(...pos(u, y + 1.558, v + 0.159), 0.101, 0.103, 0.121, silver, 9, 5)
}
function drums(g, { pos, box }, y) {
  const b = g.instruments,
    m = g.metal
  box(g.joinery, 0, y + 0.003, 0, 3.384, 0.043, 2.963, 0x62382f)
  function tom(x, v, z, r, h) {
    const p = (a, dx, d) => pos(x + cos(a) * d, v + dx, z + sin(a) * d)
    b.cyl(...pos(x, y + v, z), r, r, h, burgundy, 16)
    for (const a of [-0.012, h - 0.029])
      m.cyl(...pos(x, y + v + a, z), r + 0.013, r + 0.015, 0.043, silver, 18)
    b.cyl(...pos(x, y + v + h, z), r - 0.015, r - 0.013, 0.021, ivory, 18)
    for (let j = 0; j < 8; j++) {
      const a = (j * PI) / 4
      m.beam(p(a, y + 0.01, r + 0.018), p(a, y + h - 0.017, r + 0.018), 0.011, black, 5)
    }
    m.beam(pos(x, y + 0.047, z), pos(x, y + v + 0.03, z), 0.031, silver, 7)
    m.cyl(...pos(x, y + 0.017, z), 0.034, r * 0.674, 0.059, charcoal, 9)
  }
  b.beam(pos(0, y + 0.394, -0.723), pos(0, y + 0.394, -0.102), 0.369, burgundy, 24)
  for (const z of [-0.722, -0.102])
    m.beam(pos(0, y + 0.394, z - 0.03), pos(0, y + 0.394, z + 0.021), 0.391, silver, 24)
  b.beam(pos(0, y + 0.394, -0.769), pos(0, y + 0.394, -0.741), 0.358, black, 24)
  b.beam(pos(0, y + 0.394, -0.777), pos(0, y + 0.394, -0.761), 0.095, 0x414848, 14)
  tom(0.658, 0.346, 0.168, 0.278, 0.443)
  tom(-0.636, 0.567, 0.263, 0.258, 0.204)
  tom(-0.248, 0.759, -0.328, 0.201, 0.246)
  tom(0.247, 0.767, -0.343, 0.222, 0.291)
  for (const [u, h, v, r] of [
    [-1.063, 1.063, 0.161, 0.272],
    [-0.806, 1.366, -0.595, 0.364],
    [0.873, 1.514, -0.531, 0.461],
  ]) {
    m.cyl(...pos(u, y + 0.042, v), 0.015, 0.023, h, silver, 8)
    for (let i = 0; i < 3; i++)
      m.beam(
        pos(u, y + 0.231, v),
        pos(u + 0.293 * cos((2 * PI * i) / 3), y + 0.026, v + 0.293 * sin((2 * PI * i) / 3)),
        0.018,
        charcoal,
        5
      )
    m.cyl(...pos(u, y + h - 0.077, v), 0.081, r, 0.082, brass, 22)
    m.cyl(...pos(u, y + h - 0.096, v), r - 0.006, r, 0.027, 0x96712e, 22)
    b.sphere(...pos(u, y + h + 0.026, v), 0.09, 0.059, 0.09, black, 7, 4)
  }
  b.cyl(...pos(0, y + 0.492, 0.785), 0.223, 0.205, 0.087, black, 16)
  m.cyl(...pos(0, y + 0.018, 0.785), 0.061, 0.09, 0.49, silver, 7)
}

function desk(g, { pos, box }, y) {
  const b = g.instruments
  box(g.joinery, 0, y + 0.757, 0.116, 2.954, 0.121, 1.031, walnut)
  for (const s of [-1, 1]) {
    box(g.joinery, s * 1.35, y + 0.386, 0.152, 0.131, 0.747, 0.921, charcoal)
    box(b, s * 1.13, y + 1.162, 0.253, 0.421, 0.692, 0.429, 0x191d23)
    for (const [h, r] of [
      [1.063, 0.145],
      [1.357, 0.062],
    ]) {
      g.metal.beam(pos(s * 1.13, y + h, 0.012), pos(s * 1.13, y + h, 0.05), r, silver, 15)
      b.beam(pos(s * 1.13, y + h, -0.013), pos(s * 1.13, y + h, 0.021), r * 0.8, black, 15)
    }
    box(b, s * 0.436, y + 1.264, 0.485, 0.847, 0.497, 0.051, black)
    box(g.glow, s * 0.436, y + 1.262, 0.454, 0.79, 0.434, 0.018, 0x1c6566)
    box(b, s * 0.436, y + 0.921, 0.494, 0.071, 0.232, 0.081, silver)
  }
  box(b, 0, y + 0.856, -0.123, 1.841, 0.098, 0.461, charcoal)
  for (let j = 0; j < 24; j++) {
    const x = (j - 11.5) * 0.071
    box(b, x, y + 0.911, -0.151, 0.014, 0.022, 0.232, black)
    box(
      g.trim,
      x,
      y + 0.923,
      -0.202 + 0.082 * sin(j * 13),
      0.051,
      0.037,
      0.036,
      j % 6 === 0 ? burgundy : ivory
    )
    b.cyl(...pos(x, y + 0.899, 0.028), 0.019, 0.023, 0.04, j < 16 ? silver : brass, 6)
  }
  box(g.joinery, 0, y + 0.507, -0.71, 0.675, 0.126, 0.531, 0x172623)
  box(g.joinery, 0, y + 0.785, -0.933, 0.61, 0.571, 0.113, charcoal)
  box(g.metal, 0, y + 0.272, -0.71, 0.091, 0.482, 0.073, silver)
  box(g.metal, 0, y + 0.054, -0.71, 0.478, 0.067, 0.355, black)
}

function easel(g, { box, pos }, y, tone) {
  const b = g.joinery
  for (const s of [-1, 1])
    b.beam(pos(s * 0.427, y + 0.01, 0.189), pos(s * 0.118, y + 1.858, 0.189), 0.043, walnut, 6)
  b.beam(pos(0, y + 0.015, 0.69), pos(0, y + 1.697, 0.189), 0.039, walnut, 6)
  box(b, 0, y + 0.773, 0.119, 1.068, 0.071, 0.224, walnut)
  box(b, 0, y + 1.262, 0.127, 0.857, 0.919, 0.061, ivory)
  box(g.fittings, 0, y + 1.264, 0.088, 0.763, 0.804, 0.034, 0xd1dcd2)
  // Original painted compositions built up from narrow strips of colour.
  const colours = [0x9a4430, 0x285351, 0xd49d38, 0x7b8759]
  for (let j = 0; j < 13; j++) {
    const s = (3 + tone + j) % 4
    const h = 0.074 + 0.316 * (0.51 + 0.47 * sin(2 * tone + 0.525 * j))
    box(g.fittings, (j - 6) * 0.053, y + 0.918 + h * 0.5, 0.068, 0.051, h, 0.024, colours[s])
  }
  box(b, 0, y + 0.467, -0.556, 0.43, 0.079, 0.43, 0xc0935d)
  for (let i = 0; i < 3; i++)
    b.beam(
      pos(0.226 * sin((i * tau) / 3), y + 0.012, -0.556 + 0.226 * cos((i * tau) / 3)),
      pos(0.136 * sin((i * tau) / 3), y + 0.47, -0.556 + 0.136 * cos((i * tau) / 3)),
      0.034,
      walnut,
      6
    )
}
const tau = 2 * PI
function chairAndStand(g, { pos, box }, y) {
  box(g.joinery, 0, y + 0.501, -0.329, 0.495, 0.103, 0.485, 0x604436)
  box(g.joinery, 0, y + 0.773, -0.537, 0.468, 0.543, 0.097, 0x634239)
  for (const x of [-0.2, 0.2])
    for (const z of [-0.507, -0.164]) box(g.metal, x, y + 0.245, z, 0.034, 0.492, 0.042, black)
  g.metal.cyl(...pos(0, y + 0.038, 0.385), 0.014, 0.019, 1.124, black, 6)
  for (let i = 0; i < 3; i++)
    g.metal.beam(
      pos(0, y + 0.213, 0.385),
      pos(0.246 * sin((tau * i) / 3), y + 0.008, 0.385 + 0.246 * cos((tau * i) / 3)),
      0.016,
      black,
      6
    )
  box(g.instruments, 0, y + 1.179, 0.399, 0.531, 0.364, 0.047, black)
  box(g.instruments, 0, y + 1.029, 0.361, 0.542, 0.026, 0.104, charcoal)
}
function mirror(g, { box }, y, p) {
  const b = g.metal,
    s = p.dir
  const count = Math.ceil(p.b / 1.752)
  for (let j = 0; j < count; j++) {
    const v = p.b * ((j + 0.5) / count - 0.5)
    box(g.glass, s * 0.249, y + 1.438, v, 0.041, 2.654, p.b / count - 0.025, 0x758589)
    box(b, s * 0.213, y + 1.289, v - (p.b / count) * 0.5, 0.056, 2.867, 0.035, silver)
    box(b, -s * 0.041, y + 0.561, v, 0.04, 1.088, 0.05, silver)
    box(b, s * 0.042, y + 0.082, v, 0.247, 0.126, 0.221, charcoal)
  }
  for (const h of [0.791, 1.103]) box(g.trim, -s * 0.051, y + h, 0, 0.079, 0.084, p.b, 0xae633b)
}
function amp(g, { box, pos }, y) {
  box(g.instruments, 0, y + 0.556, 0, 1.084, 1.079, 0.678, charcoal)
  box(g.fittings, 0, y + 0.479, -0.338, 0.981, 0.811, 0.058, 0x352d2c)
  for (let j = 0; j < 8; j++) {
    g.metal.beam(
      pos((j - 3.5) * 0.109, y + 0.973, -0.374),
      pos((j - 3.5) * 0.109, y + 0.973, -0.311),
      0.028,
      j % 4 === 0 ? burgundy : brass,
      7
    )
  }
  for (let i = 0; i < 17; i++) box(g.trim, 0, y + 0.136 + 0.044 * i, -0.373, 0.922, 0.009, 0.021, 0x786651)
}
function instrumentRack(g, { pos, box }, y) {
  for (let j = -1; j <= 1; j++) {
    const a = j * 0.483
    const b = g.instruments,
      paint = [0xa64b1e, 0x95491b, 0xb3723c][j + 1]
    b.sphere(...pos(a, y + 0.592, -0.074), 0.469, 0.689, 0.263, paint, 11, 6)
    b.sphere(...pos(a, y + 0.914, -0.074), 0.378, 0.394, 0.221, paint, 11, 6)
    box(b, a, y + 1.38, -0.096, 0.073, 0.913, 0.093, walnut)
    box(b, a, y + 0.618, -0.169, 0.082, 0.632, 0.116, black)
    box(b, a, y + 1.854, -0.084, 0.159, 0.183, 0.115, charcoal)
    box(b, a, y + 0.267, -0.1, 0.046, 0.502, 0.042, silver)
  }
  box(g.joinery, 0, y + 0.068, 0, 1.657, 0.123, 0.486, charcoal)
  box(g.joinery, 0, y + 0.711, 0.11, 1.555, 0.083, 0.097, walnut)
  for (const s of [-1, 1]) box(g.metal, s * 0.749, y + 0.394, 0.11, 0.046, 0.713, 0.046, black)
}
function keys(g, { box, pos }, y) {
  const b = g.instruments
  for (const s of [-1, 1]) {
    b.beam(pos(s * 0.644, y + 0.01, 0.07), pos(-s * 0.575, y + 0.739, 0.07), 0.052, charcoal, 7)
    box(b, s * 0.642, y + 0.05, 0.069, 0.099, 0.075, 0.483, black)
  }
  box(b, 0, y + 0.749, 0.033, 1.642, 0.125, 0.529, 0x24323a)
  for (let j = 0; j < 42; j++) {
    const x = (j - 20.5) * 0.0343
    box(b, x, y + 0.813, -0.058, 0.031, 0.055, 0.29, ivory)
    if (![2, 6].includes(j % 7)) box(b, x + 0.017, y + 0.854, -0.008, 0.021, 0.023, 0.174, black)
  }
}
export function hubObjects(g, r, y) {
  for (const [idx, p] of r.items.entries()) {
    const f = face(p.x, -p.z, visibleRoom(r.s), p.a)
    switch (p.style) {
      case 'piano':
        upright(g, f, y)
        break
      case 'keys':
        keys(g, f, y)
        break
      case 'barre':
        mirror(g, f, y, p)
        break
      case 'amp':
        amp(g, f, y)
        break
      case 'drums':
        drums(g, f, y)
        break
      case 'mic':
        mic(g, f, y, 0, 0)
        break
      case 'mix':
        desk(g, f, y)
        break
      case 'basses':
        instrumentRack(g, f, y)
        break
      case 'musicChair':
        chairAndStand(g, f, y)
        break
      case 'easel':
        easel(g, f, y, idx)
        break
    }
  }
}

// Felt blocks and oak diffusers sit inside the baseboard footprint. Leave
// the transverse gallery side and the entire outer ribbon of windows free.
export function treatment(g, r, y) {
  const record = r.kind === 'record',
    piano = r.kind === 'piano'
  if (!(record || piano || ['band', 'recital', 'orchestra'].includes(r.kind))) return
  const { w, s, d, x, gate } = r,
    b = g.joinery
  const tones = record ? [0x384542, 0x293833, 0x4c6867] : [0x6a8b80, 0x345751, 0x8c583c]
  for (const side of [-1, 1]) {
    const u = x + side * (w / 2 - 0.106),
      n = Math.round((d - 0.923) / 0.848)
    const step = (d - 0.93) / n
    for (let j = 0; j < n; j++) {
      const z = -gate + s * (0.458 + (j + 0.5) * step)
      if (j % 4 === 0) {
        for (let i = -2; i <= 2; i++)
          b.box(
            u,
            y + 2.173,
            z + step * i * 0.176,
            0.105 + (i % 2) * 0.013,
            2.19,
            0.098,
            i % 2 ? 0x965435 : 0xc88d59
          )
      } else {
        b.box(u, y + 2.123, z, 0.079, 2.073, step - 0.081, tones[(j + 2) % 3])
        g.trim.box(u - side * 0.032, y + 2.273, z, 0.067, 0.028, step - 0.076, 0xebce9e)
      }
    }
  }
  if (!(piano || record)) return
  const v = -gate + s * (d - 0.149)
  b.box(x, y + 1.822, v, w - 0.372, 2.961, 0.139, record ? 0x334744 : 0x9a5f38)
  const n = Math.floor((w - 0.521) / 0.122)
  for (let i = 0; i < n; i++) {
    const u = x + (i + 0.5 - n * 0.5) * 0.122
    const h = record ? 0.591 + 0.783 * (0.5 + 0.5 * sin(i * 1.562)) : 2.69
    g.trim.box(u, y + (record ? 2.402 : 1.855), v - s * 0.07, 0.079, h, 0.065, record ? 0xcba875 : 0xc18a58)
  }
}
