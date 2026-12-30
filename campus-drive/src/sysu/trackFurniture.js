// Original display objects. Dimensions are small enough to keep both
// side walkways clear beyond the marked lanes.
import { random } from '../geometry.js'
const { PI, sin, cos } = Math
const ivory = 0xf1e9d7,
  steel = 0x97a19f,
  ink = 0x263438,
  oak = 0xbb8650
const dark = 0x794836,
  jade = 0x1b5d50,
  red = 0xba4331,
  cobalt = 0x23628b,
  gold = 0xe5b556
const signs = [-1, 1]
function design(g, f) {
  const { u, v } = f
  const p = (x, y, z) => g.P(x + u, y, z + v)
  const box = (x, y, z, w, h, d, c, a = 0, layer = 'props') => g[layer].box(...p(x, y, z), w, h, d, c, a)
  const cyl = (x, y, z, r, t, h, c, n = 12) => g.small.cyl(...p(x, y, z), r, t, h, c, n)
  const beam = (a, b, r, c, n = 7) => g.metal.beam(p(...a), p(...b), r, c, n)
  const tag = (name, x, y, z, ...args) => g.tag(name, x + u, y, z + v, ...args)
  const ball = (x, y, z, d, c = red) => g.small.sphere(...p(x, y, z), d, d, d, c, 12, 8)
  return { box, cyl, beam, tag, ball, p }
}
function honours(g, h, f) {
  const { box, cyl, tag, p } = h
  box(0.304, 1.484, 0, 0.091, 2.859, 6.082, 0x21564b)
  for (const s of signs) box(0.001, 1.467, s * 3.003, 0.651, 2.836, 0.097, dark)
  for (const y of [0.21, 0.517, 1.519, 2.539, 2.872]) box(0.009, y, 0.003, 0.661, 0.092, 5.96, oak)
  for (const y of [1.483, 2.488]) box(-0.171, y, 0, 0.166, 0.041, 5.821, 0xffe0ad, 0, 'lamp')
  box(-0.321, 2.688, 0.003, 0.051, 0.297, 5.986, jade)
  tag(f.index < 0 ? '田径 · 校园接力' : '田径 · 短跑与跨栏', -0.349, 2.691, 0, 4.03, 0.293, PI / 2)
  for (let j = 0; j < 2; j++)
    for (let k = -3; k <= 3; k++) {
      const z = 0.814 * k,
        y = j === 0 ? 0.557 : 1.56
      const tall = (j + k) % 2 === 0
      const metal = tall ? gold : k % 3 ? steel : 0xca7950
      box(0.018, y + 0.059, z, 0.411, 0.151, 0.429, ink)
      box(-0.198, y + 0.06, z, 0.037, 0.096, 0.267, metal)
      cyl(0.018, y + 0.119, z, 0.091, 0.157, 0.124, metal)
      const a = tall ? 0.217 : 0.121
      cyl(0.018, y + 0.217, z, 0.037, 0.045, a, metal, 10)
      cyl(0.018, y + 0.184 + a, z, 0.112, 0.05, 0.094, metal, 10)
      cyl(0.018, y + 0.259 + a, z, 0.201, 0.093, 0.297, metal, 14)
      cyl(0.018, y + 0.541 + a, z, 0.212, 0.208, 0.043, metal, 14)
      cyl(0.018, y + 0.572 + a, z, 0.17, 0.17, 0.015, 0x96622a, 14)
      for (const s of signs)
        g.metal.tube(
          [
            [0.16, 0.49],
            [0.281, 0.523],
            [0.308, 0.492],
            [0.273, 0.389],
            [0.113, 0.317],
          ].map(([r, v]) => p(0.017, y + v + a, z + s * r)),
          0.018,
          metal,
          6
        )
    }
}
function seats(h, l, tint) {
  const { box } = h
  const N = Math.round(l / 0.634),
    L = (l - 0.04) / N
  for (const s of signs) {
    box(0.067, 0.273, s * l * 0.374, 0.452, 0.416, 0.077, ink)
    box(0.048, 0.097, s * l * 0.374, 0.638, 0.091, 0.097, steel)
  }
  box(-0.021, 0.402, 0, 0.454, 0.091, l - 0.109, steel)
  for (let i = 0; i < N; i++) {
    const z = (i - (N - 1) / 2) * L
    box(0.021, 0.511, z, 0.532, 0.138, L - 0.036, tint)
    box(-0.243, 0.731, z, 0.106, 0.499, L - 0.049, tint)
    box(-0.259, 0.973, z, 0.14, 0.076, L - 0.06, oak)
  }
}
const colors = [jade, 0x477699, red, ivory, 0x5b865a, 0xd3aa61, 0x4d4d52, 0xba6746]
function textbooks(g, h, f) {
  const { kind, l } = f,
    { box, tag } = h
  const rng = random(Math.abs(Math.round(f.v * 497)))
  if (kind === 'book-desk') {
    box(0, 0.48, 0, 2.537, 0.812, 0.751, 0x965c35)
    box(0, 0.904, 0.041, 2.816, 0.092, 0.937, oak)
    for (let j = -2; j <= 2; j++)
      for (const s of signs) {
        const n = 3 + ((rng() * 4) | 0),
          tint = colors[Math.floor(rng() * colors.length)]
        for (let i = 0; i < n; i++) {
          const x = j * 0.49 + rng() * 0.017,
            y = 0.945 + i * 0.048,
            z = 0.028 + s * 0.227 + rng() * 0.023
          box(x, y + 0.021, z, 0.317, 0.043, 0.248, ivory, 0, 'small')
          box(x, y + 0.044, z, 0.329, 0.009, 0.264, tint, 0, 'small')
          box(x, y + 0.024, z - s * 0.118, 0.321, 0.041, 0.019, tint, 0, 'small')
        }
      }
    return
  }
  const rack = kind === 'book-rack'
  const t = rack ? -1 : 1,
    n = rack ? 2 : 5,
    L = l - 0.133,
    H = n * 0.394
  box(-t * 0.253, H * 0.5 + 0.229, 0.01, 0.082, H + 0.339, L + 0.019, dark)
  for (const s of signs) box(0, H * 0.5 + 0.237, s * (l / 2 - 0.045), 0.569, H + 0.417, 0.088, oak)
  for (let k = 0; k <= n; k++) box(0, 0.21 + 0.394 * k, 0, 0.541, 0.066, L + 0.031, oak)
  box(0, H + 0.325, 0, 0.544, 0.165, L + 0.048, jade)
  const label = rack ? '专业教材' : f.index < 0 ? '自然科学' : '人文社科'
  tag(label, 0.274 * t, H + 0.319, 0, 1.926, 0.164, (-t * PI) / 2)
  for (let k = 0; k < n; k++) {
    const y = 0.235 + k * 0.394
    let a = -L * 0.5 + 0.042
    while (a < L * 0.5 - 0.269) {
      const size = 0.083 + rng() * 0.079,
        H = 0.254 + rng() * 0.073,
        d = 0.31 + rng() * 0.116
      const tint = colors[Math.floor(rng() * colors.length)]
      const m = rng() > 0.5 ? 2 : 1
      const count = Math.min(m, Math.floor((L * 0.5 - a) / size))
      for (let i = 0; i < count; i++) {
        const z = a + size * 0.5
        box(0.018 * t, y + H * 0.5, z, d, H, size - 0.011, tint, 0, 'small')
        if (tint !== ivory)
          box((d * 0.5 + 0.021) * t, y + H * 0.715, z, 0.026, 0.053, size - 0.025, ivory, 0, 'small')
        a += size
      }
    }
  }
}
function table(h, w, d, H = 0.847) {
  const { box } = h
  box(0, H - 0.041, 0, w, 0.08, d, oak)
  for (const i of signs)
    for (const j of signs)
      box(i * (w * 0.5 - 0.101), H / 2, j * (d * 0.5 - 0.087), 0.086, H - 0.108, 0.069, ink)
}
function office(h, f) {
  const { box, tag } = h
  if (f.kind === 'office-screen') {
    box(0, 2.171, 1.296, 3.863, 4.31, 0.223, jade)
    box(0, 1.391, 1.412, 3.851, 0.641, 0.038, oak)
    for (let k = -6; k <= 6; k++) box(k * 0.274, 2.118, 1.443, 0.063, 4.14, 0.062, 0xb88854)
    box(0, 2.392, 1.5, 2.636, 1.104, 0.114, jade)
    tag('体 育 部', 0, 2.412, 1.565, 2.3, 0.864, 0, { sub: 'PHYSICAL EDUCATION' })
  } else if (f.kind === 'office-seats') {
    for (let i = -1; i <= 1; i++) {
      box(0.871 * i, 0.466, 0, 0.768, 0.196, 0.61, cobalt)
      box(0.871 * i, 0.767, 0.253, 0.75, 0.546, 0.088, cobalt)
      for (const s of signs) box(0.871 * i + s * 0.265, 0.228, 0, 0.122, 0.366, 0.452, steel)
    }
  } else {
    box(0, 0.554, 0, 3.653, 1.014, 0.911, oak)
    box(-0.018, 1.069, 0.034, 3.832, 0.113, 1.134, 0xe8d8b9)
    box(0, 0.459, 0.461, 3.572, 0.557, 0.072, jade)
    box(0.896, 1.241, 0.373, 0.852, 0.269, 0.122, ink)
    tag('101　体育咨询', 0.896, 1.236, 0.439, 0.811, 0.218, 0)
    box(-0.71, 1.149, -0.136, 0.46, 0.076, 0.316, steel)
    box(-0.71, 1.316, -0.139, 0.12, 0.321, 0.079, ink)
    box(-0.71, 1.54, -0.146, 0.787, 0.466, 0.076, 0x373f46)
    box(0.096, 1.181, 0.126, 0.264, 0.137, 0.36, ivory)
  }
}

function fitness(g, h, f) {
  const { box, cyl, beam, tag } = h
  if (f.kind === 'test-bar') {
    for (const s of signs) {
      box(1.304 * s, 0.117, 0, 0.398, 0.142, 0.788, ink)
      cyl(1.302 * s, 0.16, 0, 0.05, 0.051, 2.27, steel)
      cyl(1.302 * s, 0.134, 0, 0.091, 0.091, 1.014, cobalt)
      box(1.302 * s, 2.419, 0, 0.146, 0.196, 0.152, red)
    }
    beam([-1.428, 2.434, 0], [1.428, 2.434, 0], 0.032, steel, 10)
    box(0, 0.094, 0, 2.111, 0.073, 1.186, 0x317993)
    for (let j = 0; j <= 23; j++)
      box(0.02, 0.081, 0.649 + 0.125 * j, j % 4 ? 0.153 : 0.59, 0.026, 0.023, ivory)
    box(0, 0.076, 2.108, 0.981, 0.026, 2.981, 0x347776)
    tag('体能测试站', 0, 2.988, -0.735, 2.617, 0.679, 0, { back: '#21574b', sub: 'FITNESS TEST' })
    box(0, 2.985, -0.831, 2.704, 0.747, 0.187, dark)
  } else if (f.kind === 'test-table') {
    table(h, 1.192, 0.752)
    box(0.074, 0.973, 0, 0.459, 0.244, 0.287, ivory)
    box(0.05, 1.009, -0.149, 0.334, 0.124, 0.017, jade)
    box(-0.419, 0.926, 0.031, 0.172, 0.173, 0.224, 0x537574)
  } else {
    box(0.049, 0.164, 0, 1.069, 0.207, 0.784, 0xd2d5c5)
    for (const s of signs) box(-0.02 + s * 0.143, 0.265, 0, 0.163, 0.029, 0.477, ink)
    box(0.452, 1.236, 0, 0.107, 2.386, 0.124, steel)
    box(0.143, 2.362, 0, 0.748, 0.104, 0.177, ivory)
    for (let j = 0; j < 20; j++)
      box(0.449, 0.346 + 0.0993 * j, -0.062, j % 5 ? 0.063 : 0.099, 0.016, 0.014, ink)
    box(0.4, 1.549, -0.091, 0.296, 0.251, 0.124, ivory)
    box(0.4, 1.549, -0.153, 0.216, 0.161, 0.02, jade)
  }
}
function dojohall(h, f) {
  const { box, cyl, tag } = h
  if (f.kind === 'dojo-pad') {
    const tint = f.index > 0 ? red : cobalt
    cyl(0, 0.039, 0, 0.328, 0.422, 0.347, ink, 18)
    cyl(0, 0.331, 0, 0.122, 0.133, 0.594, 0x464646)
    cyl(0, 0.778, 0, 0.296, 0.311, 1.26, tint, 18)
    for (const y of [0.803, 1.327, 1.943]) cyl(0, y, 0, 0.319, 0.324, 0.062, ink, 18)
    box(-0.83, 0.079, 0.014, 2.517, 0.049, 4.183, 0x386992)
    return
  }
  for (let j = 0; j < 11; j++)
    for (let k = -2; k <= 2; k++) {
      const edge = k === 2 || k === -2 || j === 0 || j === 10
      box(
        0.835 * k,
        0.074,
        -12.177 + j * 1.039,
        0.83,
        0.034,
        1.033,
        edge ? 0xbb5347 : (j + k) % 2 ? 0x39749c : 0x4075a3
      )
    }
  for (const s of signs) box(s * 1.518, 1.064, 0, 0.109, 2.071, 0.648, oak)
  for (let j = 0; j < 5; j++) {
    const y = 0.161 + j * 0.467
    box(0, y, -0.007, 3.012, 0.061, 0.617, dark)
    if (j === 4) break
    for (let i = -3; i <= 3; i++) {
      const x = 0.398 * i,
        c = (i + j) % 2 ? red : cobalt
      if (j === 0 || j === 1) cyl(x, y + 0.03, -0.021, 0.136, 0.168, 0.337, c, 10)
      else {
        box(x, y + 0.214, 0.008, 0.282, 0.338, 0.378, c, 0, 'small')
        box(x, y + 0.211, -0.191, 0.168, 0.193, 0.043, ivory, 0, 'small')
      }
    }
  }
  tag('跆 拳 道', 0, 2.703, -0.04, 2.674, 0.718, PI, { sub: 'TAEKWONDO' })
  box(0, 2.709, 0.268, 3.169, 0.889, 0.612, ink)
}
function locker(g, h, f) {
  const { box, cyl, p, ball } = h
  if (f.kind === 'kit-hurdles') {
    for (let i = -2; i <= 2; i++) {
      const z = i * 0.298
      for (const s of signs) {
        box(s * 0.583, 0.11, z + 0.086, 0.056, 0.089, 0.253, ink)
        box(s * 0.583, 0.517, z, 0.051, 0.859, 0.04, steel)
      }
      box(0, 0.98, z, 1.297, 0.089, 0.069, ivory)
      for (const j of [-2, 0, 2]) box(j * 0.207, 0.98, z, 0.192, 0.096, 0.074, red)
    }
  } else if (f.kind === 'kit-shelf') {
    for (const s of signs) box(s * 1.593, 1.221, 0, 0.083, 2.403, 0.819, 0x636864)
    for (let j = 0; j < 5; j++) {
      const y = 0.143 + j * 0.534
      box(0.008, y, 0.003, 3.211, 0.06, 0.747, steel)
      if (j === 4) break
      for (let k = -4; k <= 4; k++) {
        const x = 0.327 * k,
          tint = j % 2 === 0 ? 0xef712a : gold
        if (j < 2) {
          box(x, y + 0.047, 0.049, 0.281, 0.048, 0.275, tint)
          cyl(x, y + 0.068, 0.045, 0.022, 0.121, 0.375, tint, 9)
          cyl(x, y + 0.235, 0.045, 0.06, 0.084, 0.072, ivory, 9)
        } else {
          for (let l = 0; l < 4; l++)
            box(x, y + 0.075 + l * 0.093, 0.006, 0.294, 0.094, 0.461, l % 2 ? cobalt : 0x679060)
        }
      }
    }
  } else {
    for (const s of signs)
      for (const t of signs) {
        box(0.421 * s, 0.823, t * 1.478, 0.046, 1.546, 0.049, steel)
        cyl(0.421 * s, 0.069, t * 1.478, 0.076, 0.076, 0.11, ink, 7)
      }
    for (let j = 0; j < 4; j++) {
      const y = 0.238 + j * 0.378
      for (const s of signs) box(s * 0.42, y, 0, 0.062, 0.081, 2.979, steel)
      for (let i = -4; i <= 4; i++) {
        const z = 0.317 * i
        const c = f.index < 0 ? 0xd37139 : [0xeca941, ivory, cobalt][(i + j + 6) % 3]
        box(0.001, y + 0.007, z, 0.847, 0.047, 0.043, 0x636d71)
        ball(0.005, y + 0.147, z, 0.255, c)
        const points = Array.from({ length: 15 }, (_, k) =>
          p(0.006 + 0.129 * cos((k * PI) / 7), y + 0.146 + 0.129 * sin((k * PI) / 7), z)
        )
        g.small.tube(points, 0.006, f.index < 0 ? ink : 0x2a586c, 4)
      }
    }
  }
}
function breakArea(h, f) {
  const { box, cyl, tag } = h
  if (f.kind === 'rest-stool') {
    cyl(0.002, 0.049, 0, 0.113, 0.231, 0.103, steel)
    cyl(0, 0.131, 0, 0.056, 0.057, 0.582, steel)
    cyl(0, 0.662, 0, 0.225, 0.201, 0.102, 0xb3693b)
  } else if (f.kind === 'rest-cooler') {
    box(0, 0.561, 0, 0.94, 1.076, 0.708, 0xd4d6c8)
    box(0.014, 1.348, 0.232, 0.893, 0.633, 0.241, steel)
    box(0.017, 1.639, 0.01, 0.948, 0.194, 0.721, ivory)
    for (const s of signs) cyl(0.201 * s, 1.374, -0.121, 0.059, 0.047, 0.215, s > 0 ? cobalt : red, 9)
    box(0, 1.921, 0.017, 1.013, 0.388, 0.176, jade)
    tag('饮用水', 0, 1.925, -0.073, 0.908, 0.32, PI, { sub: 'WATER' })
  } else if (f.kind === 'rest-table') {
    table(h, 0.727, 8.572, 1.041)
    for (const z of [-2.346, 0.235, 2.017]) {
      cyl(0.025, 1.048, z, 0.071, 0.076, 0.267, z > 0 ? jade : ivory)
      cyl(0.025, 1.303, z, 0.053, 0.078, 0.048, ink)
    }
  } else seats(h, f.l, 0x438078)
}
export function trackFurniture(g, f) {
  const h = design(g, f),
    { kind, index } = f
  const { box } = h
  if (kind === 'column') {
    box(0.011, 2.189, 0, 0.617, 4.414, 0.521, ivory)
    box(0.016, 0.926, 0, 0.663, 1.89, 0.545, jade)
    box(0.022, 1.886, 0, 0.654, 0.053, 0.556, oak)
    if (index === 0) {
      box(0.394, 3.182, 0, 0.129, 1.864, 6.918, jade)
      h.tag('风 雨 跑 道', 0.461, 3.162, 0, 5.971, 1.628, -PI / 2, { sub: 'EAST ATHLETICS FIELD  /  100 m' })
    }
  } else if (kind === 'bench') seats(h, f.l, index % 4 ? jade : 0xb25b37)
  else if (kind === 'pier') box(0, 2.19, 0, 0.633, 4.494, 0.477, 0xbb714e)
  else if (kind === 'trophy') honours(g, h, f)
  else if (kind.startsWith('book-')) textbooks(g, h, f)
  else if (kind.startsWith('office-')) office(h, f)
  else if (kind.startsWith('test-')) fitness(g, h, f)
  else if (kind.startsWith('dojo-')) dojohall(h, f)
  else if (kind.startsWith('kit-')) locker(g, h, f)
  else breakArea(h, f)
}
