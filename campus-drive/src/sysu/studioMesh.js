import { face } from './pavilion.js'
import { board, openFrame } from './collegeShell.js'
import { printmaker } from './exhibition.js'
import { fourthOutline, panes, booths, furniture } from './studioPlan.js'
const { PI, sin, cos, ceil } = Math
const plaster = 0xebe6da,
  oak = 0xbd8651,
  wood = 0x794126,
  steel = 0x727b7c,
  dark = 0x232a2d,
  black = 0x101619,
  felt = 0x294941,
  rust = 0xb04732,
  ink = 0x193342,
  sea = 0x3a7672,
  amber = 0xe8ac54,
  milk = 0xfff1cd

function tripod(g, f, y, kind, num = 0) {
  const { pos, box } = f,
    b = g.fittings
  const lit = kind === 'light',
    tv = kind === 'cam'
  const rise = lit ? 2.106 : tv ? 1.4 : 1.389
  const legs = tv ? 0.756 : 0.544
  for (let j = 0; j < 3; j++) {
    const a = (PI * 2 * j) / 3
    const foot = pos(legs * sin(a), y + 0.031, legs * cos(a))
    b.beam(pos(0, y + rise * 0.84, 0), foot, 0.033, dark, 7, 0.025)
    b.beam(pos(0, y + 0.28, 0), pos(0.75 * legs * sin(a), y + 0.268, 0.75 * legs * cos(a)), 0.017, steel, 5)
    b.sphere(...foot, 0.148, 0.105, 0.153, black, 6, 4)
  }
  b.cyl(...pos(0, y + 0.152, 0), 0.04, 0.037, rise - 0.155, steel, 8)
  b.cyl(...pos(0, y + rise - 0.191, 0), 0.107, 0.087, 0.203, dark, 10)
  if (lit) {
    box(b, 0, y + rise + 0.136, 0, 0.81, 0.942, 0.407, black)
    box(g.lamps, 0, y + rise + 0.138, -0.203, 0.765, 0.89, 0.042, 0xfff6e5)
    for (const s of [-1, 1]) box(b, 0.407 * s, y + rise + 0.135, -0.232, 0.026, 0.965, 0.158, dark)
    return
  }
  const w = tv ? 0.417 : 0.352
  box(b, 0, y + rise + 0.133, 0.067, w, 0.293, tv ? 0.599 : 0.221, dark)
  box(b, 0, y + rise + 0.151, tv ? 0.368 : 0.179, w - 0.057, 0.203, 0.031, black)
  box(g.lamps, 0, y + rise + 0.151, tv ? 0.383 : 0.193, w - 0.081, 0.172, 0.014, 0x275256)
  b.beam(pos(0, y + rise + 0.144, -0.011), pos(0, y + rise + 0.144, -0.429), 0.1105, black, 14, 0.146)
  b.beam(pos(0, y + rise + 0.144, -0.259), pos(0, y + rise + 0.144, -0.283), 0.154, rust, 14)
  b.beam(pos(0, y + rise + 0.144, -0.424), pos(0, y + rise + 0.144, -0.449), 0.119, 0x31515c, 14)
  if (tv) {
    box(b, 0, y + rise + 0.309, 0.104, 0.151, 0.124, 0.22, steel)
    box(b, 0, y + rise + 0.431, 0.068, 0.398, 0.163, 0.238, black)
    box(g.lamps, 0, y + rise + 0.468, -0.057, 0.135, 0.044, 0.024, rust)
    for (const s of [-1, 1])
      b.beam(
        pos(w * 0.44 * s, y + rise + 0.092, 0.014),
        pos(w * 0.76 * s, y + rise - 0.163, 0.738),
        0.023,
        black,
        7,
        0.034
      )
  }
}
function chair(g, f, y, x, z, color) {
  const { box, pos } = f,
    b = g.joinery
  box(b, x, y + 0.47, z, 0.533, 0.136, 0.529, color)
  box(b, x, y + 0.775, z + 0.226, 0.537, 0.586, 0.115, color)
  b.cyl(...pos(x, y + 0.017, z), 0.056, 0.082, 0.422, steel, 8)
  b.cyl(...pos(x, y, z), 0.22, 0.27, 0.051, black, 10)
}
function pod(g, f, y) {
  const { box, pos } = f,
    b = g.fittings
  box(g.joinery, 0, y + 0.441, 0, 1.339, 0.78, 0.637, wood)
  box(g.joinery, 0, y + 0.828, 0, 2.361, 0.083, 1.367, oak)
  for (const s of [-1, 1]) {
    const [a, , z] = pos(1.565 * s, y, 0)
    chair(g, face(a, z, PI * s * 0.5), y, 0, 0, ink)
    b.cyl(...pos(0.686 * s, y + 0.865, 0.339), 0.042, 0.139, 0.356, dark, 9)
    b.beam(pos(0.686 * s, y + 1.211, 0.339), pos(0.918 * s, y + 1.439, 0.108), 0.026, steel, 6)
    b.beam(pos(0.91 * s, y + 1.406, 0.114), pos(1.182 * s, y + 1.196, 0.064), 0.072, black, 10, 0.099)
    b.sphere(...pos(1.146 * s, y + 1.217, 0.064), 0.173, 0.161, 0.167, rust)
    box(b, s * 0.588, y + 0.871, -0.187, 0.444, 0.027, 0.286, plaster)
  }
}
function anchor(g, f, y) {
  const { box, pos } = f,
    b = g.joinery
  box(b, 0, y + 0.11, -0.144, 6.183, 0.219, 1.52, dark)
  box(b, 0, y + 0.534, -0.204, 5.947, 0.739, 1.246, ink)
  for (let j = -16; j <= 16; j++)
    box(g.trim, j * 0.173, y + 0.532, -0.825, 0.119, 0.691, 0.081, j % 2 ? sea : felt)
  box(g.lamps, 0, y + 0.857, -0.871, 5.931, 0.049, 0.048, 0xffce7b)
  box(b, 0, y + 0.925, -0.169, 6.53, 0.082, 1.592, oak)
  box(g.trim, 0, y + 0.997, -0.154, 6.581, 0.079, 1.61, plaster)
  board(g, face(f.x, f.z + 0.861, 0, 3.721), '谷河青年', y + 0.49, 0.04, 3.197, 0.557, 'CAMPUS MEDIA', ink)
  for (let s of [-1, 1]) {
    const [u, , v] = pos(s * 1.272, 0, 0.913)
    chair(g, face(u, v, PI), y, 0, 0, dark)
    box(g.fittings, s * 1.297, y + 1.041, 0.089, 0.484, 0.026, 0.321, plaster)
    box(g.fittings, s * 1.798, y + 1.062, -0.071, 0.263, 0.074, 0.139, dark)
    g.fittings.beam(pos(s * 1.766, y + 1.066, -0.082), pos(s * 1.612, y + 1.268, 0.186), 0.018, dark, 7)
  }
}
function studioDesk(g, f, y, p, picture) {
  const { box, pos } = f,
    b = g.joinery,
    control = p.kind === 'panel',
    l = control ? p.w : p.w - 0.113
  box(b, 0, y + 0.391, 0.137, l - 0.33, 0.764, 0.631, control ? ink : wood)
  box(b, 0, y + 0.759, 0.117, l, 0.108, 1.019, control ? dark : oak)
  const n = control ? 6 : 2,
    dx = (l - 0.194) / n
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5 - n / 2) * dx
    const [X, , Z] = pos(x, y, 0.801)
    chair(g, face(X, Z, f.dir), y, 0, 0, control ? dark : felt)
    box(b, x, y + 1.002, -0.247, 0.046, 0.437, 0.091, steel)
    const w = control ? 0.793 : 0.596
    picture((p.detail + j) % 8, ...pos(x, y + 1.273, -0.221), w, f.dir, false)
    box(g.trim, x, y + 0.814, 0.323, 0.657, 0.041, 0.216, black)
    for (let i = -4; i <= 4; i++) {
      if (control) {
        box(g.fittings, x + i * 0.067, y + 0.841, 0.323, 0.011, 0.022, 0.191, steel)
        box(
          g.fittings,
          x + i * 0.067,
          y + 0.86,
          0.314 + 0.064 * sin(i * 2 + j),
          0.04,
          0.033,
          0.031,
          i % 4 === 0 ? rust : milk
        )
      } else box(g.fittings, x + i * 0.063, y + 0.84, 0.317, 0.051, 0.016, 0.131, 0x484c4a)
    }
  }
}
function video(g, f, y, p, picture) {
  const { box, pos } = f,
    b = g.joinery
  const news = p.kind === 'backdrop',
    small = p.kind === 'screen',
    w = p.w
  if (news) {
    box(b, 0, y + 1.939, 0.121, w, 3.832, 0.503, ink)
    for (let s of [-1, 1]) {
      for (let j = 0; j < 13; j++) {
        const u = s * (4.12 + 0.301 * j)
        box(g.trim, u, y + 1.975, 0.428, 0.195, 3.665, 0.314, j % 2 ? 0x255451 : 0x42817a)
        box(
          g.lamps,
          u,
          y + 1.856,
          0.589,
          0.03,
          2.874 + 0.61 * cos(j * 1.27),
          0.022,
          j % 2 ? 0x7bc5c6 : 0xffc078
        )
      }
      picture(s > 0 ? 0 : 1, ...pos(1.959 * s, y + 1.861, 0.388), 3.459, f.dir, false)
    }
    board(
      g,
      face(f.x, f.z, f.dir, 7.755),
      '东校园  ·  大学城',
      y + 3.522,
      0.407,
      7.413,
      0.528,
      null,
      0x87382e
    )
    return
  }
  if (small) {
    box(b, 0, y + 1.716, 0, w, 3.209, 0.26, ink)
    for (let i = 0; i < 3; i++)
      picture((p.detail + i) % 8, ...pos((i - 1) * 2.504, y + 1.817, 0.167), 1.996, f.dir, false)
    return
  }
  box(b, 0, y + 1.94, 0.121, w, 3.819, 0.384, black)
  for (let j = 0; j < 8; j++) {
    const x = ((j % 4) - 1.5) * 2.164
    picture(j, ...pos(x, y + (j < 4 ? 2.73 : 1.104), 0.339), 1.761, f.dir, false)
  }
}
function fit(g, y) {
  const picture = printmaker(g)
  for (const p of furniture) {
    const f = face(p.x, -p.v, p.angle)
    const { box, pos } = f,
      b = g.joinery
    switch (p.kind) {
      case 'cam':
      case 'camera':
      case 'light':
        tripod(g, f, y, p.kind)
        break
      case 'pod':
        pod(g, f, y)
        break
      case 'news':
        anchor(g, f, y)
        break
      case 'screen':
      case 'multiview':
      case 'backdrop':
        video(g, f, y, p, picture)
        break
      case 'editor':
      case 'panel':
        studioDesk(g, f, y, p, picture)
        break
      case 'sweep': {
        const cross = [
          [-0.803, 0],
          [-0.803, 0.18],
        ]
        for (let j = 0; j <= 12; j++) {
          const a = (j * PI) / 24
          cross.push([-0.08 + 0.752 * sin(a), 0.932 - 0.752 * cos(a)])
        }
        cross.push([0.672, 3.499], [0.774, 3.499], [0.774, 0.01])
        b.extrusion(
          p.x - 3.594,
          p.x + 3.594,
          cross.map(([v, h]) => [v - p.v, h + y]),
          0xe1dbcf
        )
        g.trim.beam(pos(-3.677, y + 3.55, 0.677), pos(3.677, y + 3.55, 0.677), 0.097, steel, 10)
        break
      }
      case 'observer':
        for (let j = -1.5; j <= 1.5; j++) chair(g, f, y, j * 0.632, 0, sea)
        break
      case 'bench':
      case 'sofa': {
        const w = p.kind === 'bench' ? p.w : p.d
        box(b, 0, y + 0.299, 0, w - 0.087, 0.51, 0.796, felt)
        box(b, 0, y + 0.631, -0.291, w, 0.749, 0.203, sea)
        for (let i = -1; i <= 1; i++)
          box(b, i * w * 0.311, y + 0.581, 0.097, w * 0.306, 0.155, 0.662, i ? 0xae8b5e : 0xad6547)
        break
      }
    }
  }
}

function partitions(g, y) {
  const { lobby, trim, lamps } = g
  for (const [x, v, w, d] of panes) {
    const t = w < d ? 0.018 : 0
    lobby.box(x, y + 2.179, -v, w, 4.363 - t, d, plaster)
    trim.box(x, y + 0.199, -v, w + 0.046, 0.242 + t, d + 0.047, wood)
    trim.box(x, y + 3.41, -v, w + 0.086, 0.113 + t, d + 0.092, 0x9a865f)
  }
  for (const [i, r] of booths.entries()) {
    const { x, d, s, half, a, b, name, sub, back } = r
    const f = face(x, -d, s === 1 ? 0 : PI, 2 * half)
    lobby.box(x, y + 3.435, -d, 2 * half + 0.042, 1.813, 0.176, plaster)
    openFrame(g, f, 2 * half, 2.654, 0.014, y)
    board(g, f, name, y + 3.049, 0.134, 3.457, 0.665, sub, i === 4 ? rust : felt)
    for (const side of [-1, 1]) {
      const p = side < 0 ? x - a : b - x
      if (p < 2.516) continue
      const u = side * (1.154 + p) * 0.5
      f.box(trim, u, y + 1.864, 0.105, 0.689, 1.169, 0.161, wood)
      f.box(lamps, u, y + 2.265, 0.183, 0.413, 0.051, 0.047, 0xffcf89)
      g.tag('0' + (i + 1), ...f.pos(u, y + 1.846, 0.188), 0.615, 0.503, f.dir, { color: '#ffe3b3' })
    }
    const columns = ceil((b - a) / 4.167)
    for (let j = 0; j < columns; j++) {
      const u = a + ((b - a) * (j + 0.5)) / columns,
        count = ceil(Math.abs(back - d) / 4.702)
      for (let l = 0; l < count; l++) {
        const v = d + ((back - d) * (l + 0.5)) / count
        trim.box(u, y + 4.213, -v, 1.713, 0.371, 0.502, steel)
        lamps.box(u, y + 4.041, -v, 1.673, 0.095, 0.421, milk)
      }
    }
  }
}
function hang(g, y) {
  const { trim, lamps, lobby } = g
  for (const x of [12.22, 18.627, 24.717]) trim.box(x, y + 3.941, -29.533, 0.116, 0.129, 15.13, black)
  for (const v of [23.556, 28.462, 32.518, 36.541]) {
    trim.box(18.532, y + 3.85, -v, 16.618, 0.118, 0.156, steel)
    for (const x of [12.231, 15.711, 21.277, 24.729]) {
      trim.box(x, y + 3.658, -v, 0.064, 0.436, 0.109, steel)
      trim.cyl(x, y + 3.262, -v, 0.142, 0.218, 0.33, dark, 12)
      lamps.cyl(x, y + 3.212, -v, 0.188, 0.173, 0.059, milk, 12)
    }
  }
  // Sound absorbing panel arrays and slatted rear wings, leaving
  // a full 2.37 m entry to the studio from the viewing gallery.
  for (const [x, s] of [
    [9.709, 1],
    [27.17, -1],
  ]) {
    for (let j = 0; j < 11; j++) {
      const v = 22.184 + j * 1.416
      lobby.box(x, y + 2.158, -v, 0.158, 3.833, 1.337, j % 2 ? ink : 0x273d46)
      trim.box(x + s * 0.089, y + 1.13, -v, 0.039, 0.074, 1.341, amber)
    }
  }
  for (let i = 0; i < 25; i++) {
    const u = 9.111 + 0.321 * i
    const v = -9.125
    trim.box(u, y + 1.927, v, 0.197, 3.317, 0.136, i % 2 ? sea : felt)
    trim.box(u, y + 1.984, v - 0.058, 0.092, 0.671 + 1.161 * Math.abs(sin(i * 0.612)), 0.085, oak)
  }
  board(
    g,
    face(13.044, -9.228, 0, 3.52),
    '谷河  ·  播客',
    y + 2.439,
    0.091,
    3.421,
    0.636,
    'STUDENT PODCAST',
    ink
  )
  for (const x of [27.316, 37.329]) {
    for (let j = 0; j < 7; j++) {
      const z = -9.679 - j * 1.032
      lobby.box(x, y + 2.053, z, 0.124, 2.999, 0.937, j % 3 === 0 ? 0x7a4d33 : 0x2a5756)
      trim.box(x, y + 1.359, z, 0.169, 0.041, 0.929, amber)
    }
  }
  for (let j = 0; j < 10; j++) {
    const u = -6.157 + j * 4.593
    trim.box(u, y + 4.2, -19.036, 2.194, 0.316, 0.458, dark)
    lamps.box(u, y + 4.047, -19.036, 2.131, 0.054, 0.361, milk)
  }
  const end = face(37.38, -19.056, -PI * 0.5, 3.463)
  board(g, end, '校园媒体实践廊', y + 2.032, 0.037, 3.17, 1.11, 'STUDENT MEDIA   /   4F', ink)
  board(
    g,
    face(-5.714, -0.699, PI, 3.619),
    '4F  ·  校园媒体',
    y + 2.004,
    0.039,
    4.323,
    0.943,
    'NEWSROOM   /   STUDIO',
    felt
  )
  board(
    g,
    face(-5.825, -20.942, 0, 3.467),
    '四楼   观摩廊  →',
    y + 1.898,
    0.071,
    4.195,
    0.917,
    'STUDENT MEDIA   /  4F',
    felt
  )
}
export function studioFloor(g, y) {
  const { lobby, tile, wood: plank } = g
  const q = {
    p: fourthOutline,
    holes: [
      [
        [-7.869, -6.298],
        [-4.853, -6.298],
        [-4.853, -16.869],
        [-7.869, -16.869],
      ],
    ],
  }
  lobby.prism(q, y - 0.286, y + 0.041, plaster)
  tile.poly(q, y + 0.059, 0xe4d5bc, 6.742)
  lobby.prism({ p: fourthOutline }, y + 4.322, y + 4.573, 0xe7e5de)
  for (const r of booths) {
    const darkRoom = ['STUDIO', 'PREVIEW'].includes(r.sub),
      z = -r.back,
      w = -(r.d + 0.096 * r.s)
    const a = r.a + 0.094,
      b = r.b - 0.094,
      c = z + r.s * 0.106
    const p =
      r.s > 0
        ? [
            [a, w],
            [b, w],
            [b, c],
            [a, c],
          ]
        : [
            [a, c],
            [b, c],
            [b, w],
            [a, w],
          ]
    ;(darkRoom ? g.joinery : plank).poly({ p }, y + 0.069, darkRoom ? 0x474d53 : 0xe6cb9d, 5.78)
  }
  partitions(g, y)
  hang(g, y)
  fit(g, y + 0.071)
}
