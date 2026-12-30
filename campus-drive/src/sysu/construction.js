// Construction is background scenery only. The site and road closure
// follow the campus works notice. Crane placement and progress are inferred.
import { survey } from './geo.js'
import { Stone } from './kit.js'
import { mat, random, canvasTex } from '../geometry.js'

const { cos, sin, hypot, ceil, round, atan2 } = Math
const yellow = 0xd9992c,
  iron = 0x444d4b,
  zinc = 0xa8b7b0,
  oxide = 0x8d4e3b,
  white = 0xeae7d7
function tower(kit, [x, z, h, a, d], index) {
  const steel = new Stone(),
    slim = new Stone(),
    paint = new Stone(),
    bulbs = new Stone()
  const name = '研究生公寓工地 · 塔吊 ' + (index + 1)
  kit.owner(name)
  const point = (u, y, v = 0) => [x + cos(a) * u + sin(a) * v, y, z - sin(a) * u + cos(a) * v]
  const box = (b, u, y, v, w, H, t, c) => b.box(...point(u, y, v), w, H, t, c, a)
  box(paint, 0, 0.512, 0, 5.043, 1.021, 5.052, 0xa39579)
  const base = 1.019,
    height = h - base - 0.815,
    bays = ceil(height / 2.77)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      box(steel, 0.942 * s, base + height / 2, 0.942 * t, 0.178, height, 0.162, yellow)
      box(steel, 0.942 * s, 1.196, 0.942 * t, 0.424, 0.385, 0.406, 0xbb792a)
    }
  for (let j = 0; j < bays; j++) {
    const A = base + (j * height) / bays,
      B = A + height / bays,
      t = j % 2 ? -1 : 1
    for (const s of [-1, 1]) {
      steel.beam(point(0.94 * s, A, 0.94 * t), point(0.94 * s, B, -0.94 * t), 0.064, yellow, 5)
      steel.beam(point(0.94 * t, A, 0.94 * s), point(-0.94 * t, B, 0.94 * s), 0.065, yellow, 5)
      box(steel, 0, B - 0.094, 0.94 * s, 1.87, 0.089, 0.107, yellow)
      box(steel, 0.94 * s, B - 0.071, 0, 0.108, 0.085, 1.895, yellow)
    }
    for (let k = 1; k <= 7; k++) box(slim, -0.656, A + ((B - A) * k) / 7, 0, 0.035, 0.031, 0.621, 0xb77d34)
  }
  for (const t of [-1, 1])
    box(slim, -0.652, base + height * 0.5, 0.306 * t, 0.053, height + 0.06, 0.054, yellow)
  box(steel, 0, h - 0.82, 0, 3.184, 0.302, 3.121, yellow)
  steel.cyl(x, h - 0.805, z, 1.276, 1.29, 0.649, 0x61584b, 24)
  box(steel, -0.041, h - 0.118, 0, 4.116, 0.478, 3.815, yellow)
  box(paint, 1.142, h + 1.31, 1.308, 1.924, 2.407, 1.304, white)
  box(slim, 1.246, h + 1.612, 1.339, 1.777, 1.523, 1.303, 0x264d5c)
  box(steel, 1.13, h + 2.529, 1.29, 2.176, 0.116, 1.525, yellow)
  // Triangular lattice jib, A-frame stays, counterweight, cable and block.
  for (const s of [-1, 1]) {
    box(steel, (d - 13.92) / 2, h + 0.196, s * 0.75, d + 13.92, 0.166, 0.139, yellow)
    steel.beam(point(-2.07, h, 0.8 * s), point(0, h + 8.419, 0.32 * s), 0.125, yellow, 6)
    steel.beam(point(2.019, h, 0.8 * s), point(0, h + 8.419, 0.32 * s), 0.119, yellow, 6)
    for (const l of [-12.589, d * 0.421, d - 0.273])
      slim.beam(
        point(l, h + (l > 0 ? 1.741 : 1.22), 0.06 * s),
        point(0, h + 8.296, 0.274 * s),
        0.044,
        iron,
        5
      )
  }
  box(steel, (d - 2.068) * 0.5, h + 1.718, 0, d + 2.068, 0.158, 0.176, yellow)
  const count = ceil((d + 2) / 2.919)
  for (let i = 0; i < count; i++) {
    const p = -2.07 + ((d + 2.07) * i) / count,
      q = p + (d + 2.07) / count
    for (const s of [-1, 1]) {
      const top = point((p + q) / 2, h + 1.729)
      steel.beam(point(p, h + 0.177, s * 0.739), top, 0.074, yellow, 5)
      steel.beam(point(q, h + 0.177, s * 0.739), top, 0.074, yellow, 5)
    }
    box(slim, p, h + 0.19, 0, 0.094, 0.097, 1.493, 0xd8a346)
  }
  box(steel, 0, h + 8.389, 0, 0.57, 0.207, 0.818, yellow)
  box(steel, -7.646, h + 0.252, 0, 12.565, 0.34, 2.571, yellow)
  for (let j = 0; j < 4; j++) box(paint, -12.988 + 0.752 * j, h + 0.397, 0, 0.702, 2.381, 2.452, 0x938873)
  box(paint, -6.227, h + 1.072, 0, 4.456, 1.372, 2.194, 0xeee4ca)
  for (const s of [-1, 1]) {
    box(slim, -6.357, h + 1.462, 1.24 * s, 9.052, 0.081, 0.068, 0x825a2b)
    for (let j = 0; j < 10; j++)
      box(slim, -10.334 + 0.93 * j, h + 0.967, 1.242 * s, 0.045, 1.042, 0.044, 0x825a2b)
  }
  const u = d * 0.627,
    y = h * 0.454
  box(steel, u, h + 0.101, 0, 1.217, 0.453, 1.62, 0xd58f38)
  for (const s of [-1, 1]) slim.beam(point(u, h - 0.076, s * 0.491), point(u, y, 0.16 * s), 0.029, iron, 5)
  box(steel, u, y, 0, 0.469, 0.737, 0.392, yellow)
  slim.tube(
    [
      point(u, y - 0.27),
      point(u, y - 0.577),
      point(u - 0.184, y - 0.806),
      point(u - 0.409, y - 0.669),
      point(u - 0.412, y - 0.52),
    ],
    0.083,
    iron,
    6
  )
  for (const [u, v] of [
    [0, h + 8.421],
    [d - 0.1, h + 1.787],
    [-13.341, h + 1.556],
  ]) {
    const p = point(u, v)
    bulbs.cyl(...p, 0.096, 0.113, 0.191, 0xff5034, 7)
    kit.glint(...p, 1.297)
  }
  for (const [b, key, r, label, cast] of [
    [steel, 'metal', 1581, '塔身与起重臂', true],
    [slim, 'metal', 477, '吊索与爬梯', false],
    [paint, 'masonry', 1184, '配重与司机室', true],
    [bulbs, 'lamp', 557, '示廓灯', false],
  ])
    kit.finish(b, name, key, r, cast, label)
}

function scaffolding(kit, q) {
  const title = '在建公寓 ' + q.phase + ' 号楼 · ' + q.id
  kit.owner(title)
  const deck = new Stone(),
    post = new Stone(),
    mesh = new Stone()
  const h = q.height
  deck.prism(q, 0.02, 0.722, 0x8e8170, 0xb1a496)
  deck.prism(q, h - 0.257, h, 0xb8a994, 0x8b857d)
  if (h > 5) deck.prism(q, 3.041, 3.241, 0xbeaa91, 0x9b8b7a)
  for (const p of [q.p, ...q.holes]) {
    for (let i = 0; i < p.length; i++) {
      const [x, z] = p[i],
        [X, Z] = p[(i + 1) % p.length]
      const a = atan2(Z - z, X - x),
        l = hypot(X - x, Z - z),
        span = ceil(l / 4.4)
      const point = (t, y, d = 0) => [x + cos(a) * t - sin(a) * d, y, z + sin(a) * t + cos(a) * d]
      for (let j = 0; j < span; j++) {
        const r = ((j + 0.193) * l) / span
        if (l > 1.52) {
          deck.box(...point(r, h / 2 + 0.713, -0.139), 0.374, h + 0.624, 0.395, 0xb6a789, -a)
          for (const s of [-1, 1])
            post.box(...point(r + s * 0.122, h + 1.107, -0.217), 0.045, 0.72, 0.054, oxide, -a)
        }
        if (l < 1.16) continue
        post.box(...point(r, (h + 1.346) * 0.5, 0.133), 0.076, h + 1.243, 0.089, 0x7c8882, -a)
        post.box(...point(r - 0.012, 0.527, 0.057), 0.113, 0.154, 0.263, 0x575e5b, -a)
        if (l > 4)
          post.beam(
            point(r + 0.025, 1.03, 0.172),
            point(r + (l / span) * 0.801, h + 0.911, 0.169),
            0.031,
            zinc,
            5
          )
      }
      if ((i + q.phase) % 5 === 1 || l < 2.43) continue
      const h1 = q.phase === 3 ? 1.35 : 0.896
      mesh.quad(
        point(0, h1, 0.077),
        point(l, h1, 0.077),
        point(l, h + 0.822, 0.077),
        point(0, h + 0.822, 0.077),
        i % 2 ? 0x427961 : 0x528875,
        l / 3,
        0.9
      )
      post.box(...point(l / 2, h + 0.794, 0.123), l - 0.135, 0.113, 0.104, 0xdec280, -a)
      post.box(...point(l / 2, h - 0.154, 0.127), l - 0.174, 0.191, 0.143, zinc, -a)
    }
  }
  kit.finish(deck, title, 'masonry', 926, true, '框架')
  kit.finish(post, title, 'metal', 326, false, '外架与竖筋')
  kit.finish(mesh, title, 'paint', 637, false, '绿色安全网')
}
export function construction(kit) {
  for (const q of survey.buildings) if (q.kind === 'works') scaffolding(kit, q)
  const name = '研究生公寓工地 · 围挡与周转场'
  kit.owner(name)
  const fabric = new Stone(),
    details = new Stone(),
    site = new Stone(),
    signs = new Stone(),
    glow = new Stone()
  for (const q of survey.works) {
    const from = site.uv.length
    site.poly(q, 0.086, 0xffffff, 1)
    for (let i = from; i < site.uv.length; i += 2) {
      site.uv[i] = (site.uv[i] + 840) / 243
      site.uv[i + 1] = 1 - (site.uv[i + 1] + 2981) / 224
    }
    fabric.border(q, 0.243, 0.406, 0.497, 0xb2a994)
    fabric.border(q, 1.651, 0.077, 2.327, 0x37584f)
    fabric.border(q, 2.833, 0.195, 0.119, 0xdaceac)
    for (let j = 0; j < q.p.length; j++) {
      const p = q.p[j],
        b = q.p[(j + 1) % q.p.length]
      const l = hypot(b[0] - p[0], b[1] - p[1]),
        a = -atan2(b[1] - p[1], b[0] - p[0])
      const point = (u, y, v = 0) => [p[0] + cos(a) * u + sin(a) * v, y, p[1] - sin(a) * u + cos(a) * v]
      const count = Math.max(1, round(l / 4.267))
      for (let i = 0; i < count; i++) {
        const u = (i * l) / count
        details.box(...point(u, 1.535), 0.135, 2.641, 0.188, 0x658375, a)
        details.box(
          ...point(u + (l / count) * 0.5, 0.906, 0.061),
          l / count - 0.128,
          0.039,
          0.061,
          0x7c8971,
          a
        )
        for (let k = 0; k < 6; k++)
          if (!((k === 0 && i === 0) || (k === 5 && i === count - 1)))
            details.box(
              ...point(u + ((k + 0.5) * l) / count / 6, 0.29, 0.211),
              l / count / 6 - 0.084,
              0.324,
              0.059,
              k % 2 ? yellow : 0x3e3831,
              a
            )
        if (i % 3 === 0) {
          glow.box(...point(u, 2.963), 0.334, 0.173, 0.282, 0xffebca, a)
          const [x, , z] = point(u, 0, 1.6)
          kit.wash(x, z, 5.3, 5.3, 0.529)
        }
        if (i % 6 === 2 && count >= 4) {
          const s = point(u + (l / count) * 0.5, 1.771, 0.097)
          signs.box(...s, 3.817, 1.261, 0.134, white, a)
          kit.text(
            i % 12 === 2 ? '研究生公寓　建设中' : '施工区域　请绕行',
            ...point(u + (l / count) * 0.5, 1.775, 0.166),
            3.726,
            1.158,
            a,
            {
              back: '#e7e6d2',
              color: '#245342',
              border: '#527456',
              sub: i % 12 === 2 ? 'GRADUATE RESIDENCE' : 'ROAD CLOSED',
            }
          )
        }
      }
    }
  }
  // Temporary offices and stacks of structural sections within the hoarding.
  for (let j = 0; j < 4; j++) {
    const x = -805.33 + 8.742 * j,
      z = -2887.2 - 8.78 * j,
      a = 0.77
    fabric.box(x, 1.753, z, 11.99, 3.413, 4.68, 0xd3d0be, a)
    details.box(x, 3.518, z, 12.23, 0.202, 5.014, 0x3a707f, a)
    for (const s of [-1, 1])
      for (let k = -1; k <= 1; k++) {
        const u = 3.72 * k,
          v = s * 2.364
        signs.box(
          x + u * cos(a) + v * sin(a),
          1.752,
          z - u * sin(a) + v * cos(a),
          2.713,
          1.372,
          0.096,
          0x456272,
          a
        )
      }
  }
  for (let n = 0; n < 16; n++) {
    const x = -736.024 + (n % 4) * 3.912,
      z = -2938.4 + Math.floor(n / 4) * 1.45
    details.box(x, 0.137 + (n % 3) * 0.168, z, 3.741, 0.146, 0.943, iron)
    fabric.box(x, 0.122, z, 3.803, 0.141 + 2 * (n % 3) * 0.157, 1.032, 0xa1784b)
  }
  materialsYard(fabric, details, signs)
  for (const [b, key, r, label] of [
    [site, earth(), 1478, '地块'],
    [fabric, 'masonry', 1306, '临时围挡'],
    [details, 'metal', 382, '踢脚与压顶'],
    [signs, 'masonry', 467, '门窗及标识'],
    [glow, 'lamp', 435, '围挡灯'],
  ])
    kit.finish(b, name, key, r, b === fabric, label)
  survey.cranes.forEach((row, i) => tower(kit, row, i))
  kit.owner(null)
}

function earth() {
  const rng = random(400173)
  const map = canvasTex(1280, 1180, (g, w, h) => {
    g.fillStyle = '#ab8060'
    g.fillRect(0, 0, w, h)
    g.scale(w / 243, h / 224)
    for (let j = 0; j < 4800; j++) {
      const x = rng() * 243,
        z = rng() * 224
      g.beginPath()
      g.ellipse(x, z, 1 + rng() * 9, 0.6 + 3 * rng(), rng() * 0.57 - 0.751, 0, 6.284)
      g.fillStyle = j % 2 ? '#65483418' : '#f9e5bb1a'
      g.fill()
    }
    g.translate(840, 2981)
    for (const b of survey.buildings.filter((q) => q.kind === 'works')) {
      g.beginPath()
      for (const [x, z] of b.p) g.lineTo(x, z)
      g.closePath()
      g.lineJoin = 'round'
      g.lineWidth = 6.68
      g.strokeStyle = '#9a8871'
      g.stroke()
      g.lineWidth = 2.87
      g.strokeStyle = '#6b5642'
      g.stroke()
      g.fillStyle = '#7e6852'
      g.fill()
    }
    const lanes = [
      [
        [-820, -2858],
        [-772, -2899],
        [-751, -2915],
        [-717, -2916],
        [-678, -2932],
      ],
      [
        [-763, -2906],
        [-733, -2873],
        [-717, -2844],
        [-698, -2814],
      ],
      [
        [-795, -2864],
        [-773, -2842],
        [-744, -2860],
        [-675, -2908],
      ],
      [
        [-703, -2926],
        [-748, -2932],
        [-767, -2919],
      ],
    ]
    for (const p of lanes) {
      g.beginPath()
      g.moveTo(...p[0])
      for (let i = 1; i < p.length - 1; i++) {
        const a = p[i],
          b = p[i + 1]
        g.quadraticCurveTo(...a, (a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5)
      }
      g.lineTo(...p.at(-1))
      g.setLineDash([])
      for (const [n, c] of [
        [8.76, '#af947c'],
        [7.41, '#c6b7a0'],
        [5.38, '#94816c'],
        [4.93, '#c2b199'],
        [2.38, '#9d8b77'],
        [1.78, '#c7b193'],
      ]) {
        g.lineWidth = n
        g.strokeStyle = c
        g.stroke()
      }
      g.lineWidth = 6.53
      g.setLineDash([0.075, 0.55])
      g.strokeStyle = '#62462e47'
      g.stroke()
    }
    g.setLineDash([])
    for (let i = 0; i < 26000; i++) {
      g.fillStyle = i % 2 ? '#eed9be35' : '#4c352345'
      g.fillRect(-840 + rng() * 243, -2981 + rng() * 224, 0.094 + rng() * 0.459, 0.08 + rng() * 0.25)
    }
  })
  const m = mat({ map, roughness: 0.99 })
  m.name = 'SYSU_earth'
  return m
}
function materialsYard(wall, frame, trim) {
  // Storage containers, tarped spoil, bundled stock, formwork and pipes
  // keep each portion of the fenced area legible from the helicopter.
  function container(x, z, a, w, color) {
    const at = (b, u, h, v, W, H, d, c) =>
      b.box(x + cos(a) * u + sin(a) * v, h, z - sin(a) * u + cos(a) * v, W, H, d, c, a)
    at(wall, 0, 1.357, 0, w, 2.554, 2.431, color)
    for (let j = 0; j < 7; j++) at(trim, 0, 2.651, (j - 3) * 0.326, w - 0.113, 0.054, 0.148, color)
    for (const s of [-1, 1]) {
      for (let j = 0; j < w * 3 - 1; j++)
        at(frame, -w / 2 + 0.29 + j * 0.334, 1.336, s * 1.22, 0.126, 2.326, 0.063, color)
      at(frame, w / 2 + 0.014, 1.379, 0.436 * s, 0.046, 2.557, 0.049, zinc)
      at(frame, w / 2 + 0.046, 1.079, 0.334 * s, 0.062, 0.052, 0.233, iron)
    }
  }
  for (let i = 0; i < 6; i++) {
    container(
      -752.94 + 1.962 * i,
      -2902.551 + 2.188 * i,
      0.731,
      11.992,
      [0x93402f, 0x56777b, 0x345765, 0xd4ccac][i % 4]
    )
  }
  for (let i = 0; i < 4; i++)
    container(-698.26 + 3.466 * i, -2918.621 - 1.331 * i, -1.217, 6.176, i % 2 ? 0xb47548 : 0x4a7d75)
  for (const [x, z, a] of [
    [-783, -2869, 0.663],
    [-737, -2884, 0.702],
    [-704, -2903, 0.273],
    [-724, -2811, 0.601],
  ]) {
    for (let k = 0; k < 4; k++) {
      const u = (k - 1.5) * 2.621
      const p = (t, h, v = 0) => [x + cos(a) * t + sin(a) * (u + v), h, z - sin(a) * t + cos(a) * (u + v)]
      for (const r of [-1, 1]) wall.box(...p(r * 3, 0.233), 0.572, 0.334, 2.145, 0x6d5038, a)
      for (let j = 0; j < 5; j++) {
        const t = 0.44 * j - 0.881,
          y = 1.99 - 0.146 * k
        frame.box(...p(0, y * 0.48 + 0.172, t), 9.39, y - 0.22, 0.348, 0xb4b3a3, a)
        trim.box(...p(0, y + 0.071, t), 9.419, 0.087, 0.389, 0x8f8e7f, a)
      }
      for (const r of [-1, 1])
        frame.box(...p(2.708 * r, 1.198 - 0.073 * k), 0.196, 1.94 - 0.146 * k, 2.393, 0x766145, a)
    }
  }
  for (const [x, z, r] of [
    [-688, -2837, 7.92],
    [-809, -2868, 5.82],
    [-757, -2938, 7.38],
    [-727, -2868, 5.985],
    [-660, -2853, 6.317],
    [-712, -2864, 5.533],
    [-743, -2956, 5.284],
    [-625, -2871, 4.655],
  ]) {
    wall.cyl(x, 0.032, z, r * 0.575, r, 0.245 * r, 0x4d8165, 11)
    wall.cyl(x, 0.038 + 0.245 * r, z, r * 0.167, r * 0.586, 0.109 * r, 0x577964, 11)
    for (let k = 0; k < 3; k++) {
      const a = k * 1.0472 + 0.281
      const side = (j, h, t) => [x + j * cos(a) * r * t, h, z + j * sin(a) * r * t]
      for (const s of [-1, 1]) trim.beam(side(s, 0.067, 1), side(s, 0.272 * r, 0.529), 0.062, 0x97a274, 5)
      trim.beam(side(-1, 0.274 * r, 0.535), [x, 0.382 * r, z], 0.057, 0x939966, 5)
      trim.beam(side(1, 0.271 * r, 0.531), [x, 0.382 * r, z], 0.057, 0x939966, 5)
    }
  }
}
