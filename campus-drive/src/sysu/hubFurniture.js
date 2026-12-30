import { face } from './pavilion.js'

const { PI, sin, cos, round, max, min } = Math
const ash = 0xc88e57,
  cork = 0xd7ab67,
  walnut = 0x834c2c,
  deep = 0x393934,
  frame = 0x684633,
  linen = 0xefe3cc,
  teal = 0x355e59,
  rust = 0xa44730,
  blue = 0x39556c,
  porcelain = 0xfff7e4,
  gilt = 0xd5aa50
const palette = [teal, linen, blue, 0x839777, rust, gilt, 0x463c3b, 0x9a664b]
function chair(g, { box }, y, cloth, wide = 0.488) {
  const { joinery: b, metal: m } = g
  box(b, 0, y + 0.436, 0, wide, 0.111, 0.453, cloth)
  box(b, 0, y + 0.731, 0.211, wide + 0.018, 0.39, 0.073, cloth)
  box(m, 0, y + 0.314, 0.093, 0.112, 0.205, 0.123, deep)
  box(m, 0, y + 0.139, 0.045, 0.081, 0.277, 0.267, deep)
  box(m, 0, y + 0.038, 0.042, wide - 0.101, 0.069, 0.33, frame)
  box(m, 0, y + 0.51, 0.174, wide - 0.168, 0.253, 0.052, deep)
}
function tea(g, { pos }, y, u, v, n) {
  const b = g.fittings
  b.cyl(...pos(u, y - 0.006, v), 0.103, 0.072, 0.026, porcelain, 10)
  b.cyl(...pos(u, y + 0.018, v), 0.061, 0.046, 0.079, n % 2 ? teal : porcelain, 10)
  b.cyl(...pos(u, y + 0.096, v), 0.049, 0.046, 0.006, walnut, 10)
}
function basket(g, { pos }, y, u, v, n) {
  const b = g.fittings
  b.cyl(...pos(u, y - 0.01, v), 0.206, 0.197, 0.1, cork, 14)
  b.cyl(...pos(u, y + 0.068, v), 0.21, 0.21, 0.024, walnut, 14)
  b.cyl(...pos(u, y + 0.088, v), 0.185, 0.182, 0.021, ash, 14)
  for (let j = 0; j < 3; j++) {
    const a = (j * PI * 2) / 3
    b.sphere(
      ...pos(u + sin(a) * 0.094, y + 0.142, v + cos(a) * 0.094),
      0.131,
      0.118,
      0.126,
      n % 2 ? 0xffba5b : porcelain,
      7,
      4
    )
  }
}
function cafe(g, f, y, p) {
  const { pos } = f,
    b = g.joinery
  b.cyl(...pos(0, y, 0), 0.269, 0.38, 0.082, deep, 12)
  b.cyl(...pos(0, y + 0.072, 0), 0.113, 0.194, 0.673, teal, 12)
  b.cyl(...pos(0, y + 0.688, 0), 0.67, 0.632, 0.065, frame, 18)
  b.cyl(...pos(0, y + 0.746, 0), 0.694, 0.694, 0.047, ash, 24)
  basket(g, f, y + 0.792, 0, 0, 3)
  for (let i = 0; i < 5; i++) {
    const a = i * PI * 0.4 + PI,
      x = sin(a),
      v = cos(a)
    const [u, , z] = pos(x * 0.934, 0, v * 0.863)
    chair(g, face(u, z, a + f.dir), y, i === 0 ? rust : teal, 0.454)
    tea(g, f, y + 0.793, x * 0.464, v * 0.452, i)
  }
}
function table(g, f, y, p) {
  const { a: w, style } = p,
    { box, pos } = f,
    b = g.joinery,
    m = g.fittings
  const read = style === 'read' || style === 'study',
    work = style === 'craft',
    meet = style === 'table'
  const d = meet ? 1.51 : 0.984
  const n = max(1, round((w - 0.16) / (read ? 1.144 : 1.019)))
  for (const s of [-1, 1]) {
    box(b, s * (w / 2 - 0.258), y + 0.357, 0, 0.127, 0.722, d - 0.216, frame)
    box(b, s * (w / 2 - 0.258), y + 0.048, 0, 0.171, 0.092, d - 0.059, walnut)
  }
  box(b, 0, y + 0.462, 0, w - 0.274, 0.274, 0.136, teal)
  box(b, 0, y + 0.735, 0, w, 0.091, d, meet ? walnut : work ? ash : 0xddb382)
  if (read) {
    box(b, 0, y + 0.93, 0, w - 0.188, 0.312, 0.059, teal)
    box(g.glow, 0, y + 1.093, 0, w - 0.211, 0.045, 0.143, porcelain)
  }
  if (meet) box(m, 0, y + 0.789, 0, w - 0.293, 0.032, 0.243, deep)
  for (const side of [-1, 1])
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5 - n / 2) * (w - 0.178)) / n
      const [u, , v] = pos(x, y, side * (d / 2 + 0.259))
      chair(
        g,
        face(u, v, f.dir + (side < 0 ? PI : 0)),
        y,
        work ? blue : meet ? deep : side === 1 ? teal : 0x8d5645
      )
      const z = side * (d * 0.5 - 0.244)
      if (read || work || meet) {
        box(m, x, y + 0.791, z, 0.351, 0.028, 0.238, work ? linen : palette[(n + j + side + 5) % 8])
        if ((j + side) % 3 === 0) box(m, x + 0.041, y + 0.816, z - 0.022, 0.28, 0.026, 0.203, porcelain)
        if (work) m.cyl(...pos(x + 0.282, y + 0.775, z), 0.078, 0.066, 0.157, j % 2 ? teal : rust, 7)
      } else tea(g, f, y + 0.779, x, z, n + j)
    }
}
function row(g, f, y, p) {
  const n = max(1, round(p.a / 0.639))
  for (let i = 0; i < n; i++) {
    const [u, , v] = f.pos(((i + 0.5 - n / 2) * p.a) / n, 0, 0)
    chair(g, face(u, v, f.dir + PI), y, i % 4 === 2 ? 0x8e4536 : 0x753a31, 0.519)
  }
}
function shelf(g, f, y, p) {
  const w = p.b,
    { box, pos } = f,
    b = g.joinery,
    t = g.fittings
  const n = max(1, round(w / 1.46)),
    a = w / n
  const display = p.style === 'photoCase',
    food = p.style === 'foodCase',
    mag = p.style === 'rack'
  box(b, 0, y + 1.12, -0.207, w, 2.057, 0.071, display ? teal : frame)
  box(b, 0, y + 0.091, 0, w - 0.041, 0.179, 0.454, walnut)
  box(b, 0, y + 2.119, 0, w + 0.029, 0.092, 0.516, ash)
  for (let j = 0; j <= n; j++) {
    box(b, w * (j / n - 0.5), y + 1.128, -0.01, 0.053, 1.994, 0.476, walnut)
    if (j === n) continue
    const u = (j + 0.5) * a - w / 2
    const k = display ? 1 : food ? 3 : 4
    for (let i = 0; i < k; i++) {
      const h = y + 0.216 + (i * 1.867) / k
      box(b, u, h - 0.036, 0.021, a - 0.021, 0.072, 0.452, ash)
      if (display) {
        // Layered collages of gables, water and trees in the campus palette.
        const d = min(a - 0.19, 1.1)
        box(t, u, h + 0.93, -0.149, d, 1.412, 0.088, gilt)
        box(t, u, h + 0.927, -0.105, d - 0.035, 1.352, 0.05, linen)
        box(t, u, h + 0.929, -0.078, d - 0.123, 1.209, 0.036, j % 2 ? 0x7eabb2 : 0x759388)
        t.beam(
          pos(u - 0.203, h + 1.298, -0.068),
          pos(u - 0.203, h + 1.298, -0.019),
          0.14,
          j % 3 ? 0xffd886 : rust,
          12
        )
        for (let l = 0; l < 3; l++) {
          const x = u + (l - 1) * d * 0.247,
            height = 0.179 + 0.094 * ((j + l) % 4)
          box(
            t,
            x,
            h + 0.442 + height / 2,
            -0.048 + l * 0.016,
            d * 0.224,
            height,
            0.04,
            (j + l) % 2 ? linen : walnut
          )
          box(t, x, h + 0.468 + height, -0.039 + l * 0.016, d * 0.23, 0.081, 0.049, deep)
        }
        box(t, u, h + 0.392, -0.014, d - 0.113, 0.167, 0.103, teal)
        box(t, u, h + 0.239, -0.135, d * 0.522, 0.116, 0.092, porcelain)
      } else if (food) {
        for (let s of [-1, 1]) {
          const x = u + s * a * 0.242
          if ((i + j + s * 3) % 3 === 0) basket(g, f, h, x, 0.017, j + i)
          else {
            t.cyl(...pos(x, h - 0.006, 0.033), 0.146, 0.129, 0.264, j % 2 ? teal : linen, 9)
            t.cyl(...pos(x, h + 0.251, 0.033), 0.078, 0.15, 0.057, gilt, 9)
            t.cyl(...pos(x, h + 0.3, 0.033), 0.092, 0.092, 0.059, frame, 9)
          }
        }
      } else {
        const count = mag ? 4 : 8
        for (let l = 0; l < count; l++) {
          const x = u + ((l + 0.5 - count / 2) * (a - 0.138)) / count
          const ht = 0.307 + 0.023 * ((i * 7 + j * 2 + l * 11) % 5)
          const spine = (a - 0.153) / count - 0.012
          box(t, x, h + ht / 2 - 0.006, 0.046, spine, ht, 0.284, palette[(j * 5 + i * 3 + l * 2) % 8])
          if (mag || l % 3 === 0)
            box(t, x, h + ht * 0.729, 0.189, spine * 0.741, 0.043, 0.024, mag ? porcelain : gilt)
        }
      }
    }
  }
}
function settee(g, { box }, y, p) {
  const b = g.joinery,
    w = p.b
  box(b, 0, y + 0.301, 0.016, w, 0.442, 0.718, teal)
  box(b, 0, y + 0.631, -0.307, w + 0.065, 0.669, 0.212, 0x244741)
  for (const s of [-1, 1]) box(b, s * (w / 2 - 0.052), y + 0.38, 0.017, 0.174, 0.754, 0.767, 0x44675c)
  const n = round(w / 0.812)
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5 - n / 2) * (w - 0.227)) / n
    box(b, x, y + 0.526, 0.054, (w - 0.26) / n, 0.143, 0.604, 0x7f9478)
    box(b, x, y + 0.758, -0.174, (w - 0.31) / n, 0.313, 0.158, i % 2 ? cork : linen)
  }
}
function display(g, f, y, p, index) {
  const { pos, box } = f,
    b = g.joinery,
    t = g.fittings,
    w = p.a,
    d = p.b
  box(b, 0, y + 0.072, 0, w - 0.217, 0.142, d - 0.188, deep)
  box(b, 0, y + 0.532, 0, w - 0.11, 0.831, d - 0.102, linen)
  box(b, 0, y + 0.927, 0, w, 0.088, d, walnut)
  box(t, 0, y + 0.987, 0, w - 0.09, 0.046, d - 0.085, p.style === 'model' ? 0x9fbc7e : cork)
  if (p.style === 'foodTable') {
    for (let u of [-0.461, 0.282])
      for (let v of [-0.631, 0.037, 0.701]) basket(g, f, y + 1.011, u, v, index + round(8 * v))
  } else if (p.style === 'sculpt') {
    t.cyl(...pos(0, y + 1.005, 0), 0.221, 0.33, 0.163, deep, 12)
    t.sphere(...pos(0, y + 1.335, 0), 0.561, 0.431, 0.364, linen)
    t.sphere(...pos(-0.061, y + 1.566, -0.028), 0.313, 0.401, 0.364, porcelain)
    t.sphere(...pos(-0.08, y + 1.662, 0.027), 0.353, 0.251, 0.338, cork)
  } else {
    box(t, 0, y + 1.019, 0, 0.227, 0.027, d - 0.103, linen)
    box(t, 0, y + 1.018, 0.232, w - 0.117, 0.031, 0.199, 0x6e999d)
    box(t, 0, y + 1.037, 0.238, 0.168, 0.026, 0.518, cork)
    for (const u of [-0.42, 0.42]) {
      for (const v of [-0.874, -0.403, 0.536, 0.842]) {
        const h = 0.134 + 0.053 * (round((v + u) * 10 + 20) % 4)
        box(t, u, y + 0.997 + h / 2, v, 0.449, h, 0.206, linen)
        box(t, u, y + 0.996 + h, v, 0.485, 0.043, 0.247, rust)
        for (const s of [-1, 1]) box(t, u, y + 0.975 + h * 0.73, v + s * 0.106, 0.417, 0.04, 0.018, teal)
      }
      for (let j = 0; j < 4; j++) {
        const x = u + (j - 1.5) * 0.152
        t.sphere(...pos(x, y + 1.067, -0.069), 0.154, 0.208, 0.159, j % 2 ? teal : 0x597644, 7, 4)
      }
    }
  }
}
function platform(g, f, y, p) {
  const { box, pos } = f,
    w = p.a,
    { joinery: b, fittings: t, metal } = g
  if (p.style === 'counter' || p.style === 'kitchen') {
    box(b, 0, y + 0.444, 0, w - 0.142, 0.873, 0.638, teal)
    box(b, 0, y + 0.926, 0, w, 0.125, 0.779, porcelain)
    const n = round(w / 1.16)
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5 - n / 2) * w) / n
      box(t, x, y + 0.491, -0.329, w / n - 0.067, 0.676, 0.047, ash)
      box(t, x, y + 0.703, -0.365, 0.256, 0.033, 0.071, gilt)
      if (i % 3 === 1) {
        t.cyl(...pos(x, y + 0.977, 0), 0.235, 0.169, 0.192, linen, 9)
      } else basket(g, f, y + 0.988, x, 0, i)
    }
    return
  }
  box(b, 0, y + 0.129, 0, w, 0.254, p.b, frame)
  box(b, 0, y + 0.258, 0, w - 0.023, 0.066, p.b - 0.051, ash)
  const u = p.style === 'podium' ? 0 : -w * 0.267
  box(metal, u, y + 0.33, -0.153, 0.59, 0.089, 0.574, deep)
  box(metal, u, y + 0.777, -0.18, 0.141, 0.884, 0.21, teal)
  box(b, u, y + 1.22, -0.174, 0.758, 0.11, 0.438, frame)
  box(t, u, y + 1.274, -0.17, 0.481, 0.023, 0.292, linen)
  if (p.style === 'podium') return
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.304)
    box(b, x, y + 0.902, 0.471, 0.474, 1.238, 0.652, deep)
    for (let j = 0; j < 2; j++)
      metal.beam(
        pos(x, y + 0.615 + 0.511 * j, 0.185),
        pos(x, y + 0.615 + 0.511 * j, 0.124),
        j ? 0.128 : 0.198,
        0x131b1e,
        12
      )
  }
}
export function commonsFurniture(g, r, y) {
  for (const [i, p] of r.items.entries()) {
    const f = face(p.x, -p.z, r.s === 1 ? 0 : PI)
    const side = () => face(p.x, -p.z, f.dir - ((p.dir || -1) * PI) / 2)
    switch (p.style) {
      case 'study':
      case 'dining':
      case 'craft':
      case 'read':
      case 'table':
        table(g, f, y, p)
        break
      case 'round':
        cafe(g, f, y, p)
        break
      case 'audience':
        row(g, f, y, p)
        break
      case 'shelf':
      case 'rack':
      case 'foodCase':
      case 'photoCase':
        shelf(g, side(), y, p)
        break
      case 'bench':
      case 'settee':
        settee(g, side(), y, p)
        break
      case 'model':
      case 'sculpt':
      case 'foodTable':
        display(g, f, y, p, i)
        break
      case 'podium':
      case 'counter':
      case 'kitchen':
      case 'dais':
        platform(g, f, y, p)
        break
    }
  }
}
