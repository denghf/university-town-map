// Static racing shells inspired by the public photographs of the East
// Campus dragon boat festival. Hull, hand-painted scales, drum and prow
// all use metres in the same frame as the playable stairs and timber quay.
import { RepeatWrapping } from 'three'
import { canvasTex, mat } from '../geometry.js'
import { level } from './channels.js'
import { edge } from './landingPlan.js'
const { cos, sin, abs, PI } = Math
const gold = 0xeeb843,
  red = 0xa91e15,
  cream = 0xf5e8cd,
  umber = 0x683520
const line = 0x38201b,
  orange = 0xec6022,
  white = 0xfff9e7
const half = 7.584
function enamel(green) {
  const tex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = green ? '#f6f0e8' : '#b42e10'
    g.fillRect(0, 0, w, h)
    // Elliptical, slanted fish scales taper into the painted gunwales.
    for (let j = -1; j < 5; j++)
      for (let i = -2; i < 10; i++) {
        const x = 64 * i + (j % 2) * 32,
          z = 64 * j + 7
        g.beginPath()
        g.moveTo(x + 36, z + 31)
        g.bezierCurveTo(x + 19, z + 24, x + 22, z + 4, x - 4, z + 4)
        g.bezierCurveTo(x - 39, z + 4, x - 33, z + 57, x - 4, z + 57)
        g.bezierCurveTo(x + 12, z + 57, x + 19, z + 44, x + 36, z + 31)
        const shade = g.createLinearGradient(x - 22, z + 2, x + 18, z + 54)
        shade.addColorStop(0, green ? '#0d553e' : '#e46a16')
        shade.addColorStop(0.57, green ? '#0b8855' : '#f69a20')
        shade.addColorStop(1, green ? '#177345' : '#f57718')
        g.fillStyle = shade
        g.fill()
        g.strokeStyle = green ? '#f7f3e7' : '#fcc045'
        g.lineWidth = 2
        g.stroke()
        g.beginPath()
        g.arc(x - 4, z + 30, 20, PI * 0.62, PI * 1.47)
        g.strokeStyle = green ? '#a0c99d' : '#ffe084'
        g.stroke()
      }
  })
  tex.wrapS = tex.wrapT = RepeatWrapping
  const m = mat({ map: tex, roughness: 0.38, metalness: 0.046 })
  m.name = 'SYSU_dragon_' + (green ? 'jade' : 'coral')
  return m
}
function boat(g, x, d, colour, v) {
  const jade = colour !== orange
  const at = (t, h, z = 0) => [x + d * t, level + h, v + z]
  const hull = g.paint,
    seat = g.joinery,
    edgeColour = jade ? 0xaa1917 : 0x842513
  const skin = g.layer(jade ? '龙舟 · 碧绿漆鳞' : '龙舟 · 橙红漆鳞', enamel(jade), 241)
  const ring = (t) => {
    const a = abs(t / half),
      r = 0.612 - 0.516 * a ** 3.62
    const b = -0.242 + 0.397 * a ** 3.91,
      top = 0.456 + 0.169 * a ** 3.15 + (0.037 * t) / half
    const base = 0.053 + 0.208 * a ** 4
    const stop = (s, radius, height) => at(t, height, s * radius)
    const side = (s) => [
      stop(s, r * 0.598, b),
      stop(s, r * 0.89, Math.min(top - 0.391, b + (top - b) * 0.305)),
      stop(s, r * 0.962, top - 0.368),
      stop(s, r, top - 0.066),
      stop(s, r + 0.009, top - 0.06),
      stop(s, r + 0.009, top),
      stop(s, r - 0.046, top - 0.001),
      stop(s, r - 0.048, top - 0.069),
      stop(s, r * 0.809, base),
    ]
    return { t, r, b, top, base, p: side(1), n: side(-1) }
  }
  const bands = 72
  const pairs = Array.from({ length: bands + 1 }, (_, j) => ring(((2 * j) / bands - 1) * half * d))
  for (let j = 0; j < bands; j++) {
    const a = pairs[j],
      b = pairs[j + 1]
    const u0 = (j * 2 * half) / bands
    for (const side of [1, -1]) {
      const p = side > 0 ? a.p : b.n,
        q = side > 0 ? b.p : a.n
      for (let k = 0; k < p.length - 1; k++) {
        const colours = [colour, colour, white, 0xf7c65a, edgeColour, edgeColour, 0x7c3524, cream]
        if (k === 2)
          skin.quad(
            p[k],
            q[k],
            q[k + 1],
            p[k + 1],
            white,
            (side * 2 * half) / bands / 0.878,
            1,
            (u0 + (side < 0 ? (2 * half) / bands : 0)) / 0.878
          )
        else hull.quad(p[k], q[k], q[k + 1], p[k + 1], colours[k])
      }
    }
    hull.quad(a.n[0], b.n[0], b.p[0], a.p[0], colour)
    hull.quad(a.p[8], b.p[8], b.n[8], a.n[8], 0x935f42)
  }
  for (const [i, sign] of [
    [0, -1],
    [bands, 1],
  ]) {
    const q = pairs[i],
      order = [...q.p.slice(0, 6), ...q.n.slice(0, 6).reverse()]
    if (sign > 0) order.reverse()
    for (let k = 0; k < order.length; k++)
      hull.tri(order[k], order[(k + 1) % order.length], at(q.t, 0.42), colour)
    hull.box(...at(q.t - sign * d * 0.171, 0.489), 0.36, 0.289, 0.153, edgeColour)
  }
  // Interior ribs and eleven paired benches. The floor is just above the
  // visual waterline to prevent the transparent lake entering the cockpit.
  for (let i = 0; i < 11; i++) {
    const t = -4.721 + i * 0.94,
      q = ring(t)
    seat.box(...at(t, q.top - 0.096), 0.209, 0.063, q.r * 1.902, 0xae7244)
    for (const z of [-1, 1]) {
      seat.box(
        ...at(t, (q.top + q.base - 0.12) * 0.5, z * q.r * 0.67),
        0.148,
        q.top - q.base - 0.093,
        0.049,
        umber
      )
      seat.cyl(...at(t, q.top - 0.076, z * q.r * 0.748), 0.014, 0.016, 0.018, gold, 7)
    }
  }
  seat.box(...at(5.17, 0.356), 0.241, 0.074, 0.82, 0xba7648)
  for (const t of [-6.84, -6.511, -6.182, -5.853, -5.524, 5.455, 5.784, 6.113, 6.442, 6.771]) {
    seat.box(...at(t, ring(t).top - 0.108), 0.325, 0.063, ring(t).r * 1.89, 0xae7244)
  }
  drum(g, at)
  for (const s of [-1, 1]) {
    blade(g, at, s, 0.119 * s)
  }
  dragon(g, at, colour)
  tail(g, at, colour)
  const index = jade ? '5' : '3'
  const [tx, ty, tz] = at(6.94, 0.747)
  seat.box(...at(6.94, 0.43), 0.082, 0.338, 0.095, umber)
  seat.box(tx, ty, tz, 0.422, 0.359, 0.035, white)
  for (const side of [-1, 1])
    g.tag(index, tx, ty, tz + side * 0.02, 0.3, 0.334, side > 0 ? 0 : PI, { color: '#ac2423' })
  // Straight mooring rope ends are spliced into a loop at each bitt.
  for (const s of [-1, 1]) {
    const u = jade ? (s < 0 ? 14.132 : 29.184) : s < 0 ? 37.923 : 53.27
    const b = at(d * s * 6.716, 0.554, ring(6.716).r * 0.87),
      z = edge + 0.216
    g.line.tube(
      [
        b,
        [(u + b[0]) * 0.5, level + 0.528, (z + b[2]) * 0.5],
        [u - 0.012, level + 0.681, z - 0.059],
        [u + 0.062, level + 0.699, z],
        [u, level + 0.72, z + 0.064],
        [u - 0.069, level + 0.706, z],
        [u - 0.033, level + 0.679, z - 0.052],
      ],
      0.017,
      0xc7ac72,
      6
    )
  }
}

function drum(g, at) {
  const b = g.joinery,
    t = 5.965,
    base = 0.459
  b.cyl(...at(t, 0.352), 0.214, 0.239, 0.158, line, 16)
  b.cyl(...at(t, base), 0.271, 0.237, 0.221, 0xd99625, 24)
  b.cyl(...at(t, base + 0.205), 0.248, 0.27, 0.221, 0xe5a22f, 24)
  b.cyl(...at(t, base + 0.406), 0.261, 0.264, 0.034, 0xffe6a1, 24)
  for (const y of [0.013, 0.377]) {
    b.cyl(...at(t, base + y), 0.261, 0.263, 0.026, red, 24)
    for (let i = 0; i < 20; i++) {
      const a = (PI * i) / 10
      b.sphere(...at(t + 0.263 * cos(a), base + y + 0.012, 0.263 * sin(a)), 0.031, 0.032, 0.031, gold, 6, 3)
    }
  }
  // A pair of drumsticks with turned handles under the hoop.
  for (const side of [-1, 1]) {
    const z = 0.051 * side
    b.beam(at(t - 0.183, base + 0.448, z * 1.7), at(t + 0.223, base + 0.456, z), 0.016, umber, 7, 0.011)
    b.sphere(...at(t + 0.218, base + 0.454, z), 0.041, 0.042, 0.041, red, 8, 4)
  }
}
function blade(g, at, s, a) {
  const b = g.joinery,
    z = 0.333 * s
  for (const k of [-3.482, 1.271]) {
    const t = k + a
    b.beam(at(t - 0.174, 0.412, z), at(t + 1.236, 0.426, z), 0.022, 0xdfbd84, 9, 0.018)
    b.beam(at(t + 1.211, 0.424, z - 0.08), at(t + 1.211, 0.424, z + 0.08), 0.023, 0xd3ac70, 8)
    const p = [
      [-0.094, -0.044],
      [-0.451, -0.087],
      [-0.789, -0.085],
      [-0.832, -0.044],
      [-0.831, 0.054],
      [-0.792, 0.089],
      [-0.451, 0.088],
      [-0.094, 0.044],
    ]
    const loop = p.map(([u, v]) => at(t + u, 0.407, z + v))
    const q = loop.map(([x, , z]) => [x, z])
    b.prism({ p: q }, level + 0.395, level + 0.421, 0xc19156, 0xd7b174)
  }
}

function dragon(g, at, tone) {
  const b = g.carving
  const ball = (t, y, z, w, h, d, col, n = 11, m = 6) => b.sphere(...at(t, y, z), w, h, d, col, n, m)
  const strand = (coords, r, col, n = 7) =>
    b.tube(
      coords.map((j) => at(...j)),
      r,
      col,
      n
    )
  const tip = (a, q, r, col) => b.beam(at(...a), at(...q), r, col, 8, 0.005)
  // Bow to neck with a continuous golden throat, ruby mane and plumage.
  strand(
    [
      [7.378, 0.452],
      [7.607, 0.498],
      [7.816, 0.617],
      [7.963, 0.846],
      [8.059, 0.973],
    ],
    0.138,
    tone,
    12
  )
  strand(
    [
      [7.555, 0.368],
      [7.821, 0.476],
      [7.965, 0.64],
      [8.09, 0.867],
    ],
    0.074,
    gold,
    9
  )
  ball(8.064, 1.049, 0, 0.523, 0.456, 0.421, tone, 15, 10)
  ball(8.218, 1.005, 0, 0.48, 0.315, 0.362, gold, 14, 7)
  ball(8.39, 1.048, 0, 0.351, 0.199, 0.409, tone, 14, 7)
  ball(8.322, 0.895, 0, 0.388, 0.105, 0.268, red)
  ball(8.317, 0.821, 0, 0.421, 0.096, 0.321, gold)
  ball(8.484, 0.829, 0, 0.128, 0.118, 0.348, tone)
  strand(
    [
      [8.141, 1.17],
      [8.302, 1.122],
      [8.531, 1.067],
    ],
    0.029,
    gold
  )
  // Crown tassels.
  for (const [t, y, r] of [
    [7.699, 0.638, 0.08],
    [7.762, 0.794, 0.082],
    [7.856, 0.953, 0.103],
    [7.921, 1.097, 0.098],
    [8.031, 1.198, 0.088],
  ]) {
    tip([t, y, 0], [t - 0.286, y + 0.196, 0], r, red)
    strand(
      [
        [t + 0.043, y - 0.046, 0],
        [t - 0.142, y + 0.066, 0],
        [t - 0.263, y + 0.175, 0],
      ],
      0.017,
      gold
    )
  }
  for (const s of [-1, 1]) {
    const p = (t, y, z) => [t, y, s * z]
    const arc = (a, r, col, n) =>
      strand(
        a.map((q) => p(...q)),
        r,
        col,
        n
      )
    // Antlers branch just above the temple. Both sides share the profile.
    arc(
      [
        [8.007, 1.192, 0.116],
        [7.973, 1.334, 0.163],
        [7.824, 1.408, 0.195],
        [7.768, 1.486, 0.235],
      ],
      0.026,
      gold
    )
    tip(p(7.774, 1.474, 0.228), p(7.697, 1.538, 0.246), 0.03, cream)
    tip(p(7.852, 1.394, 0.195), p(7.841, 1.541, 0.174), 0.021, gold)
    tip(p(7.988, 1.245, 0.134), p(8.015, 1.401, 0.166), 0.023, gold)
    // Eye rim, sclera, pupil, catchlight and a flared painted eyebrow.
    ball(8.121, 1.136, 0.176 * s, 0.208, 0.197, 0.109, red)
    ball(8.131, 1.131, 0.198 * s, 0.165, 0.162, 0.11, cream)
    ball(8.155, 1.126, 0.24 * s, 0.105, 0.109, 0.057, line)
    ball(8.182, 1.15, 0.259 * s, 0.034, 0.037, 0.029, white, 7, 4)
    arc(
      [
        [8.204, 1.173, 0.195],
        [8.11, 1.245, 0.213],
        [7.971, 1.263, 0.236],
        [7.903, 1.344, 0.261],
      ],
      0.023,
      gold
    )
    ball(8.483, 1.111, 0.105 * s, 0.108, 0.101, 0.116, gold)
    ball(8.519, 1.146, 0.108 * s, 0.069, 0.048, 0.078, line)
    for (let i = 0; i < 3; i++) {
      const y = 0.899 + i * 0.106
      tip(p(8.009, y, 0.136), p(7.717, y + 0.166, 0.353), 0.068, i % 2 ? tone : red)
      arc(
        [
          [8.044, y, 0.156],
          [7.886, y + 0.055, 0.249],
          [7.734, y + 0.144, 0.342],
        ],
        0.014,
        gold,
        5
      )
    }
    for (const u of [8.272, 8.339, 8.408, 8.479]) {
      tip(p(u, 0.993, 0.136), p(u + 0.018, u === 8.479 ? 0.856 : 0.909, 0.129), 0.021, white)
    }
    arc(
      [
        [8.499, 0.986, 0.116],
        [8.56, 1.02, 0.246],
        [8.552, 1.108, 0.354],
        [8.411, 1.123, 0.439],
        [8.275, 1.039, 0.453],
        [8.183, 1.082, 0.421],
      ],
      0.012,
      cream
    )
    arc(
      [
        [8.481, 0.806, 0.126],
        [8.523, 0.738, 0.165],
        [8.443, 0.636, 0.19],
        [8.351, 0.631, 0.191],
      ],
      0.013,
      gold
    )
    for (let i = 0; i < 4; i++) {
      const t = 7.517 + 0.094 * i,
        y = 0.473 + 0.049 * i + 0.009 * i * i
      arc(
        [
          [t - 0.083, y + 0.049, 0.095],
          [t, y - 0.033, 0.144],
          [t + 0.086, y + 0.068, 0.104],
        ],
        0.011,
        gold,
        6
      )
    }
  }
  ball(8.397, 0.717, 0, 0.119, 0.144, 0.129, red)
  tip([8.399, 0.703, 0], [8.322, 0.512, 0], 0.042, red)
}
function tail(g, at, tone) {
  const b = g.carving
  b.tube(
    [
      [-7.349, 0.401],
      [-7.639, 0.444],
      [-7.932, 0.541],
      [-8.111, 0.766],
    ].map((q) => at(...q)),
    0.102,
    tone,
    10
  )
  for (let k = -2; k <= 2; k++) {
    const y = 0.626 + 0.189 * (k + 2),
      z = 0.096 * Math.sin(k)
    const a = at(-7.87 - 0.035 * k, 0.567 + 0.021 * k, 0.024 * k),
      u = at(-8.101 - 0.064 * k, y * 0.816, z * 0.25),
      v = at(-8.47 + 0.043 * k, y, z)
    b.beam(a, u, 0.064, k % 2 ? tone : red, 9, 0.087)
    b.beam(u, v, 0.089, k % 2 ? tone : red, 9, 0.007)
    for (const s of [-1, 1]) b.tube([a, [u[0], u[1] + 0.026, u[2] + 0.065 * s], v], 0.013, gold, 6)
  }
}
export function mooredBoats(g) {
  const lacquer = mat({ roughness: 0.398, metalness: 0.113 })
  lacquer.name = 'SYSU_lacquer'
  Object.assign(g, {
    paint: g.layer('龙舟 · 船底船舷', lacquer, 357),
    joinery: g.layer('龙舟 · 鼓板木桨', 'masonry', 166),
    carving: g.layer('龙舟 · 龙首与尾饰', lacquer, 156),
    line: g.layer('龙舟 · 缆绳', 'masonry', 113, false),
  })
  boat(g, 21.88, -1, 0x147553, edge - 1.047)
  boat(g, 45.36, 1, orange, edge - 1.096)
}
