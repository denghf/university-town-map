// A pair of independent stair flights descends to the shaded forecourt.
// Treads, two landing strips and the planting all use one shared gradient.
import { dial, podiumPlots } from './lanPlan.js'
import { face } from './pavilion.js'
import { indoorMesh } from './indoorMesh.js'
import { garden } from './lanGarden.js'
import { random } from '../geometry.js'
import { shrub } from './greenery.js'
import { stripFace } from './lanOuter.js'
import { pinkBrick } from './collegeShell.js'
const { cos, sin, round } = Math
const cream = 0xede4ce,
  stone = 0xc2b3a1,
  ink = 0x343f49

function palm(g, x, y, z, rng) {
  const h = 2.41 + rng() * 1.537
  g.joinery.cyl(x, y, z, 0.147, 0.218, h, 0x786143, 10)
  const hub = [x, y + h - 0.083, z]
  const point = (a, r, v) => [x + r * sin(a), y + h + v, z + r * cos(a)]
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4
    const r = 1.77 + rng() * 0.782,
      b = i < 7 ? 0.156 : 0.822
    const spine = [
      hub,
      point(a, r * 0.382, 0.413 + b * 0.47),
      point(a, r * 0.716, 0.378 + b * 0.83),
      point(a, r, b - 0.262),
    ]
    g.steel.tube(spine, 0.024, 0x5b662c, 5)
    for (const s of [-1, 1])
      for (let k = 0; k < 10; k++) {
        const q = (k + 0.641) / 11,
          j = (q * 2) | 0,
          t = q * 2 - j
        const interp = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f)
        const u = interp(spine[j + 1], spine[j + 2], t),
          v = interp(spine[j + 1], spine[j + 2], t + 0.16)
        const pos = (p, dx) => [
          p[0] + s * dx * cos(a) + 0.213 * sin(a),
          p[1] - 0.237 - 0.012 * k - dx * 0.338,
          p[2] - s * dx * sin(a) + 0.213 * cos(a),
        ]
        const size = 0.573 - 0.318 * q
        // Both blades share a midrib. Reverse the left blade about the
        // same diagonal so that its upper surface also faces the sky.
        const tip = pos(v, size * 0.885),
          base = pos(u, size),
          tone = rng() > 0.42 ? 0x557536 : 0x6c8736
        if (s > 0) g.fronds.quad(u, v, tip, base, tone)
        else g.fronds.quad(u, base, tip, v, tone)
      }
  }
}
function entryGarden(g, h) {
  const rng = random(978148)
  const strip = (x, w, y, start, end, colour) => {
    const line = (d) => (h * d) / 12.07 + y
    const q = [
      [-start, line(start)],
      [-end, line(end)],
      [-end, -0.078 - y * 0.024],
      [-start, -0.074 - y * 0.056],
    ]
    g.brick.extrusion(x - w * 0.5, x + w * 0.5, q, colour)
  }
  // Recess the sloping soil behind a red retaining wall.
  strip(0, 12.916, 0.749, 0.087, 12.229, 0xa3725a)
  g.brick.box(0, 0.683, -0.316, 12.739, 1.417, 0.497, pinkBrick)
  g.plaster.box(0, 1.424, -0.326, 12.888, 0.167, 0.568, cream)
  g.plaster.box(0, h + 0.344, -12.152, 12.747, 0.766, 0.368, stone)
  for (const s of [-1, 1]) {
    for (const [x, y, w] of [
      [6.328, 0.57, 0.332],
      [11.356, 0.456, 0.476],
      [16.535, 1.048, 0.467],
    ]) {
      strip(x * s, w, y, 0.039, 12.139, pinkBrick)
      g.plaster.beam([x * s, y, -0.038], [x * s, h + y, -12.128], 0.151, cream, 6)
    }
    for (let j = 0; j < 26; j++) {
      const d = 0.243 + (11.638 * (j + 0.5)) / 26
      shrub(
        g.green,
        rng,
        (11.352 + 0.058 * (j % 2)) * s,
        (h * d) / 12.07 + 0.381,
        -d,
        0.628 + rng() * 0.211,
        0.126
      )
    }
  }
  for (let j = 0; j < 7; j++)
    for (let k = -4; k <= 4; k++) {
      const d = 1.368 + j * 1.547 + rng() * 0.276
      shrub(g.green, rng, k * 1.337, 0.683 + (h * d) / 12.07, -d, 1.017 + rng() * 1.491, 0.137)
    }
  for (const [x, d] of [
    [0, 3.373],
    [-3.827, 6.183],
    [3.761, 6.317],
    [-1.269, 9.132],
    [1.973, 9.575],
  ]) {
    palm(g, x, (h * d) / 12.07 + 0.57, -d, rng)
  }
}
function balcony(g, v) {
  const { h, levels } = v.layout
  const { plaster, steel } = g
  const q = levels[1].slabs[0]
  // The ground-level face of the plinth returns to the stair landings.
  g.brick.wall(q, -0.078, h - 0.213, pinkBrick)
  for (let j = 0; j < q.p.length; j++) {
    const a = q.p[j],
      b = q.p[(j + 1) % q.p.length]
    const f = stripFace(a, b)
    if (f.len < 0.446 || Math.abs(f.z + 12.07) < 0.113 || f.len > 50) continue
    const phase = j * 0.0029
    const { box, len } = f
    box(plaster, 0, h + 0.087 + phase, 0, len - 0.019, 0.238, 0.34, cream)
    box(steel, 0, h + 1.124 + phase, -0.003, len - 0.024, 0.079, 0.095, ink)
    box(steel, 0, h + 0.582 + phase, 0.009, len - 0.032, 0.071, 0.083, stone)
    const n = Math.max(1, round(len / 1.777))
    for (let k = 0; k < n; k++)
      box(steel, len * ((k + 0.5) / n - 0.5), h + 0.627, 0.014, 0.064, 1.146, 0.091, ink)
  }
  for (const x of [-13.833, -8.841, 8.841, 13.833]) {
    g.plaster.extrusion(
      x - 2.055,
      x + 2.055,
      [
        [0, -0.058],
        [-12.129, h - 0.12],
        [-12.129, -0.093],
        [0, -0.112],
      ],
      stone
    )
  }
}
export function lanPodium(g, v) {
  g.fronds = g.layer('棕榈叶', 'paint', 364, false)
  indoorMesh(g, v, { tone: 0xd8cdb7 })
  balcony(g, v)
  garden(g, v, true)
  entryGarden(g, v.layout.h)
  plazaFinish(g, v)
}

// The little sundial is a fictional plaza artwork. Its style is parallel
// to the polar axis, in the campus coordinate frame. Time presets are
// artistic, so the shadow is not a timekeeping feature.
function sundial(g, v) {
  const [x, z] = dial,
    y = v.layout.h + 0.053
  const { steel: m, plaster: b, trim, joinery: t } = g
  const yaw = v.layout.angle,
    phi = (23.05 * Math.PI) / 180
  const brass = 0xcfa451,
    verdigris = 0x27584e
  b.cyl(x, y - 0.012, z, 1.664, 1.751, 0.16, 0xb6a081, 38)
  b.cyl(x, y + 0.139, z, 1.193, 1.383, 0.203, cream, 36)
  t.cyl(x, y + 0.329, z, 0.76, 1.096, 0.471, verdigris, 36)
  m.cyl(x, y + 0.771, z, 1.298, 1.19, 0.104, brass, 48)
  b.cyl(x, y + 0.861, z, 1.251, 1.276, 0.077, 0xf1e0b9, 48)
  const Y = y + 0.94
  const p = (a, r, h) => [x + sin(a - yaw) * r, Y + h, z - cos(a - yaw) * r]
  for (let j = -29; j <= 29; j++) {
    const a = (j * Math.PI) / 48,
      angle = Math.atan2(sin(phi) * sin(a), cos(a))
    const main = j % 4 === 0
    trim.beam(
      p(angle, main ? 0.381 : 0.973, 0.001),
      p(angle, 1.17, 0.004),
      main ? 0.014 : 0.01,
      main ? verdigris : brass,
      6
    )
    if (main) m.cyl(...p(angle, 1.173, -0.012), 0.041, 0.041, 0.033, brass, 8)
  }
  m.cyl(x, Y - 0.031, z, 0.16, 0.188, 0.129, brass, 24)
  const tip = p(0, 1.286, 1.286 * Math.tan(phi) + 0.047)
  m.beam([x, Y + 0.043, z], tip, 0.059, brass, 9, 0.027)
  m.beam(p(0, 1.284, 0.006), tip, 0.035, verdigris, 7)
  m.sphere(...tip, 0.114, 0.114, 0.114, brass)
  const f = face(x, z, 0)
  f.box(t, 0, y + 0.523, 1.078, 1.683, 0.423, 0.326, verdigris)
  g.tag('日　晷', x, y + 0.529, z + 1.243, 1.506, 0.359, 0, { color: '#ffe5a2', sub: 'SUNDIAL' })
}
function crescent(g, h, u, v, w, d, i) {
  const b = g.joinery,
    m = g.steel
  const a0 = u < 0 ? Math.PI * 0.5 : -Math.PI * 0.5
  const center = a0 + (i % 2 ? -0.517 : 0.517)
  const band = (a, r, dy) => [u + (w + r) * sin(a), h + dy, v + (d + r) * cos(a)]
  const a = (j) => center + (j - 6) * 0.144
  for (let j = 0; j < 12; j++) {
    const A = a(j + 0.031),
      B = a(j + 0.973)
    for (let k = 0; k < 4; k++) {
      const r = k * 0.151 - 0.039
      const p = band(A, r, 0.527),
        q = band(B, r, 0.527)
      const L = Math.hypot(p[0] - q[0], p[2] - q[2])
      b.box(
        (p[0] + q[0]) * 0.5,
        h + 0.526,
        (p[2] + q[2]) * 0.5,
        L - 0.006,
        0.102,
        0.138,
        k % 2 ? 0xb47334 : 0xbf8c59,
        Math.atan2(p[2] - q[2], q[0] - p[0])
      )
    }
    const p = band(a(j), 0.274, 0.445),
      q = band(a(j + 1), 0.274, 0.445)
    m.beam(p, q, 0.063, ink, 6)
    {
      const r = a(j + 0.501)
      if (j % 2 === 1) m.beam(band(r, 0.225, 0.018), band(r, 0.206, 0.462), 0.073, ink, 7)
      m.beam(band(r, -0.126, 0.424), band(r, 0.438, 0.428), 0.071, ink, 8)
    }
  }
}
function plazaFinish(g, v) {
  const { h } = v.layout,
    { trim, steel, lamps } = g
  sundial(g, v)
  for (const [i, q] of podiumPlots.entries()) crescent(g, h, ...q, i)
  const green = 0x1c524c
  const plaque = face(0, -0.074, 0)
  plaque.box(trim, 0, 0.779, 0.011, 7.112, 1.131, 0.129, green)
  plaque.box(steel, 0, 1.325, 0.053, 7.179, 0.071, 0.16, 0xc9a062)
  g.tag('微纳楼　←　　 科研广场 　　→　生命楼', 0, 0.747, 0.004, 6.919, 0.897, 0, {
    color: '#fff2c9',
    sub: 'SCIENCE PLAZA   /   LAN GARDEN',
  })
  for (const a of v.flights) {
    for (let i = 1; i < 31; i += 3) {
      const y = 0.052 + (i * h) / 31,
        z = -(i - 0.076) * a.dd
      for (const j of [-1, 1]) {
        const x = a.x + j * 1.912
        steel.box(x, y - 0.009, z, 0.309, 0.081, 0.137, ink)
        lamps.box(x, y + 0.009, z + 0.048, 0.258, 0.047, 0.071, 0xffe6bb)
      }
    }
  }
  // A narrow brass line crosses the two doorway axes on the raised court.
  for (const s of [-1, 1]) {
    trim.box(1.003, h + 0.054, -38.677 + s * 1.681, 46.391, 0.02, 0.088, 0xa97837)
    trim.box(0, h + 0.056, -16.717 + s * 1.376, 31.313, 0.022, 0.075, 0xa97837)
  }
}
