// Teaching rooms at the north lab. The reference shows grey paired
// computer desks and tall blue frames over green benches. All displays
// are static scenery. They do not reproduce instrument controls.
import { face } from './pavilion.js'
import { board } from './collegeShell.js'
import { canvasTex, mat } from '../geometry.js'
import { northBenches, westVenue as v } from './westPlan.js'
import { chair } from './conference.js'
const { PI, floor, sin } = Math
const sides = [-1, 1],
  teal = 0x168a7f,
  steel = 0x888f86,
  ivory = 0xece9d9,
  white = 0xf7f7ef,
  dark = 0x292e35,
  blue = 0x2c5c87,
  oak = 0xc78b58
function scope(g) {
  const tex = canvasTex(1024, 288, (c) => {
    ;['正弦波', '方波'].forEach((s, i) => {
      c.save()
      c.translate(i * 512, 0)
      c.fillStyle = '#122d32'
      c.fillRect(0, 0, 512, 288)
      c.strokeStyle = '#33565a'
      c.lineWidth = 1
      c.beginPath()
      for (let i = 0; i <= 16; i++) {
        c.moveTo(i * 32, 48)
        c.lineTo(i * 32, 263)
      }
      for (let i = 0; i <= 7; i++) {
        c.moveTo(0, 48 + i * 31)
        c.lineTo(512, 48 + i * 31)
      }
      c.stroke()
      c.fillStyle = '#ebeddd'
      c.font = 'bold 19px "PingFang SC",sans-serif'
      c.fillText('电子电路基础     /     ' + s, 16, 31)
      c.font = '16px "PingFang SC",sans-serif'
      c.fillStyle = '#91bdb6'
      c.fillText('课堂示意', 421, 31)
      for (const sign of sides) {
        c.lineWidth = 3
        c.strokeStyle = sign > 0 ? '#edce67' : '#81dfe9'
        c.beginPath()
        for (let j = 0; j < 512; j++) {
          const a = sin(j * 0.04 + 0.59 * sign),
            wave = i && sign > 0 ? Math.sign(a) : a
          c.lineTo(j, 151 + wave * (sign > 0 ? 74 : 48))
        }
        c.stroke()
      }
      c.restore()
    })
  })
  const material = mat({
    map: tex,
    emissiveMap: tex,
    emissive: 0xffffff,
    emissiveIntensity: 0.693,
    roughness: 0.488,
  })
  material.name = 'SYSU_课堂波形'
  g.kit.luminous.push([material, 0.973, 0.693])
  const band = g.layer('教学室 · 屏幕与投影', material, 106, false)
  return (f, v, y, z, w, i = 0) =>
    f.pane(
      band,
      v - w / 2,
      v + w / 2,
      y - (w * 9) / 32,
      y + (w * 9) / 32,
      z,
      0xffffff,
      0.5,
      1,
      0.5 * (i % 2),
      0
    )
}
function bench(g, b, y) {
  const { q, x, z, w, n, key } = b
  const lecture = key === 'discussion' || key === 'study'
  const pc = key === 'pc',
    mint = key === 'bench' || key === 'signal'
  const f = face(x, z, -q.a),
    { box, pos } = f
  const { joinery, wood, trim, fittings, lamps } = g
  const tint = pc ? ivory : mint ? teal : oak
  const top = y + 0.853
  box(joinery, 0, y + 0.807, 0.373, w, 0.092, 1.032, tint)
  box(trim, 0, y + 0.754, 0.372, w - 0.039, 0.038, 1.007, steel)
  if (!lecture) {
    box(joinery, 0, y + 0.357, 0.75, w - 0.043, 0.66, 0.089, 0xd2d5c8)
    box(trim, 0, y + 0.916, 0.833, w - 0.083, 0.193, 0.104, steel)
    if (mint) box(trim, 0, y + 1.632, 0.51, w - 0.041, 0.05, 0.622, ivory)
    else box(trim, 0, y + 1.132, 0.621, w - 0.114, 0.043, 0.37, 0xbabcb3)
  }
  for (let i = 0; i <= n; i++) {
    const u = (w - 0.151) * (i / n - 0.5)
    for (const s of sides)
      box(trim, u, y + 0.413, 0.375 + s * 0.391, 0.086, 0.761, 0.095, pc ? steel : mint ? blue : 0x534844)
    box(trim, u, y + 0.089, 0.381, 0.113, 0.079, 0.976, 0x595c59)
    if (mint) {
      box(trim, u, y + 1.29, 0.778, 0.054, 1.168, 0.066, blue)
      box(trim, u, y + 1.822, 0.561, 0.064, 0.082, 0.628, blue)
    }
  }
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5 - n * 0.5) * (w - 0.198)) / n
    const a = pos(u, y, -0.588)
    if (lecture) {
      chair(g, ...a, f.dir, 0x34655b)
      box(wood, u, top + 0.044, 0.345, 0.442, 0.083, 0.342, i % 2 ? 0x536f71 : 0xdc964d)
      box(fittings, u - 0.029, top + 0.088, 0.323, 0.264, 0.014, 0.111, ivory)
      continue
    }
    trim.cyl(...pos(u, y + 0.041, -0.573), 0.246, 0.194, 0.091, 0x606769, 10)
    trim.cyl(...pos(u, y + 0.121, -0.573), 0.051, 0.054, 0.401, steel, 8)
    joinery.cyl(...pos(u, y + 0.504, -0.573), 0.27, 0.276, 0.101, mint ? 0x416080 : 0x383b3b, 12)
    if (mint) {
      box(joinery, u, y + 1.117, 0.577, 0.75, 0.47, 0.535, 0xc8d1bf)
      box(fittings, u - 0.144, y + 1.15, 0.309, 0.378, 0.343, 0.081, 0x424850)
      if ((i + q.k) % 2 === 0) {
        const p = face(x, z, f.dir + PI)
        g.trace(p, -u + 0.144, y + 1.147, -0.267, 0.358, i % 2)
      }
      for (const side of sides)
        for (const h of [1.027, 1.179]) {
          trim.beam(
            pos(u + 0.163 + side * 0.091, y + h, 0.218),
            pos(u + 0.163 + side * 0.091, y + h, 0.322),
            0.045,
            h > 1.1 ? blue : ivory,
            8
          )
        }
      box(fittings, u, y + 1.463, 0.606, 0.476, 0.193, 0.431, ivory)
      box(fittings, u - 0.091, y + 1.468, 0.373, 0.171, 0.088, 0.039, 0x3d5454)
      box(fittings, u, top + 0.019, 0.04, 0.674, 0.038, 0.299, 0xddd5b9)
      for (const j of [-2, -1, 0, 1, 2])
        box(trim, u + j * 0.096, top + 0.047, 0.041, 0.026, 0.027, 0.198, bronze)
    } else {
      box(trim, u - 0.197, top + 0.022, 0.419, 0.324, 0.049, 0.229, dark)
      box(trim, u - 0.196, y + 1.066, 0.447, 0.087, 0.388, 0.078, dark)
      box(fittings, u - 0.198, y + 1.299, 0.411, 0.688, 0.428, 0.079, dark)
      box(fittings, u - 0.198, y + 1.311, 0.369, 0.639, 0.366, 0.038, i % 2 ? 0x26343b : 0x242a36)
      if (!(i % 3)) g.trace(face(x, z, f.dir + PI), -u + 0.198, y + 1.312, -0.348, 0.622, q.k)
      box(fittings, u - 0.145, top + 0.018, 0.092, 0.49, 0.034, 0.187, dark)
      box(fittings, u + 0.184, top + 0.031, 0.106, 0.092, 0.059, 0.141, dark)
      box(joinery, u + 0.449, y + 1.025, 0.482, 0.461, 0.341, 0.531, 0xc4c9c0)
      box(fittings, u + 0.369, y + 1.044, 0.222, 0.246, 0.204, 0.063, 0x364141)
      for (const j of [-1, 0, 1])
        box(lamps, u + 0.572, y + 1.013 + j * 0.069, 0.209, 0.087, 0.039, 0.037, j ? 0x93cebb : 0xf4cd88)
    }
  }
}
const bronze = 0x846946
function room(g, q) {
  const { k, x, z, a, w, d, entry, name, kind } = q,
    y = v.ground(k)
  const { lamps, lobby, joinery, trim } = g
  const f = face(x, z, -a),
    { box, pos } = f
  const entrance = face(x, z, PI - a)
  const v0 = d * 0.5
  for (const b of northBenches[k]) {
    if (b.q !== q) continue
    if (b.key !== 'frame') {
      bench(g, b, y)
      continue
    }
    box(lobby, b.u, y + 1.968, b.v, b.w + 0.075, 3.961, 0.366, ivory)
    box(joinery, b.u, y + 1.812, b.v - 0.103, b.w - 0.523, 0.952, 0.099, 0x614c42)
    box(trim, b.u, y + 1.811, b.v - 0.154, b.w - 0.661, 0.791, 0.046, 0x749a9e)
    box(joinery, b.u, y + 1.842, b.v + 0.104, b.w - 0.482, 0.926, 0.096, 0x895e3d)
    for (let i = -2; i <= 2; i++) {
      const u = b.u + b.w * 0.163 * i
      box(joinery, u, y + 1.853, b.v + 0.19, b.w * 0.141, 0.738, 0.093, 0xeee7d5)
      for (const a of [-1, 0, 1])
        box(trim, u, y + 1.866 + a * 0.129, b.v + 0.23, b.w * 0.115, 0.032, 0.053, steel)
    }
  }
  box(lobby, entry, y + 3.47, -v0, 2.284, 1.065, 0.218, ivory)
  for (const s of sides) {
    box(joinery, entry + 1.073 * s, y + 1.459, -v0, 0.141, 2.952, 0.339, 0x806049)
    box(trim, entry + 1.002 * s, y + 1.284, -v0 + 0.106, 0.077, 0.433, 0.094, bronze)
  }
  box(trim, entry, y + 2.898, -v0, 2.216, 0.161, 0.351, 0x493b32)
  board(
    g,
    entrance,
    name,
    y + 3.341,
    v0 + 0.154,
    3.413,
    0.679,
    'NORTH SCIENCE BUILDING   •   TEACHING ROOM',
    0x20554b
  )
  const screen = face(x, z, PI - a)
  const span = kind === 'pc' ? 5.143 : 4.429
  screen.box(lobby, 0, y + 2.03, -v0 + 0.155, span + 0.163, (span * 9) / 16 + 0.158, 0.153, 0x2d3c40)
  g.trace(screen, 0, y + 2.03, -v0 + 0.234, span, k)
  for (const s of sides) {
    screen.box(trim, s * 4.742, y + 2.103, -v0 + 0.149, 3.752, 1.834, 0.177, 0x8c8d81)
    screen.box(lobby, s * 4.738, y + 2.134, -v0 + 0.237, 3.563, 1.669, 0.064, 0x214b42)
    screen.box(trim, s * 4.739, y + 1.279, -v0 + 0.278, 3.449, 0.061, 0.114, white)
  }
  const cap = k ? 3.943 : 4.082
  const n = floor(w / 3.335)
  for (let i = 0; i < n; i++) {
    const u = (w * (i + 0.5 - n * 0.5)) / n
    for (const j of [-1, 0, 1]) {
      const v = j * d * 0.31
      box(trim, u, y + cap - 0.033, v, 0.827, 0.126, 1.416, steel)
      for (const r of [-1, 0, 1]) box(lamps, u + 0.239 * r, y + cap - 0.091, v, 0.179, 0.059, 1.311, 0xfff6e1)
    }
  }
  box(trim, 0, y + cap - 0.282, -1.502, 0.118, 0.641, 0.107, steel)
  box(joinery, 0, y + cap - 0.518, -1.528, 0.761, 0.192, 0.566, white)
  box(lamps, 0.172, y + cap - 0.53, -1.208, 0.148, 0.139, 0.12, 0xb6cde9)
  // Ceiling-mounted cable trays suspended over the blue bench frames.
  if (kind === 'bench' || kind === 'signal') {
    for (const s of sides) {
      const u = s * w * 0.291
      box(lobby, u, y + cap - 0.388, 0, 0.311, 0.211, d - 0.447, 0xbcbeb9)
      for (let i = -1; i <= 1; i++) {
        const v = i * d * 0.299
        box(trim, u, y + cap - 0.201, v, 0.072, 0.436, 0.081, steel)
      }
    }
    for (const b of northBenches[k])
      if (b.q === q && b.key !== 'frame') {
        const u = Math.sign(b.u) * w * 0.291
        box(trim, u, y + 2.512, b.v + 0.512, 0.065, 1.938, 0.057, steel)
      }
  }
  // Blinds and suspended front curtain. Opaque rooms are lit by the
  // ceiling fixtures; the three circulation links retain outdoor views.
  for (const s of sides) {
    const p = pos(s * (w * 0.5 - 0.136), 0, 0)
    const f = face(p[0], p[2], -a - (PI / 2) * s)
    f.box(trim, 0, y + 2.365, 0, d - 1.31, 2.488, 0.17, 0xb1b7a4)
    f.box(lamps, 0, y + 2.389, 0.091, d - 1.464, 2.303, 0.084, 0xd8eae6)
    for (let j = -2; j <= 2; j++) {
      f.box(lobby, (j * (d - 1.544)) / 5, y + 2.338, 0.165, 0.113, 2.597, 0.099, white)
    }
    f.box(lobby, 0, y + 3.214, 0.196, d - 1.582, 0.622, 0.063, 0xb7d2cb)
    f.box(trim, 0, y + 2.917, 0.229, d - 1.671, 0.053, 0.072, steel)
    f.box(lobby, 0, y + 1.132, 0.104, d - 1.658, 0.142, 0.347, 0xcfcfc1)
  }
}
export function practical(g) {
  g.trace = scope(g)
  for (const q of v.layout.rooms) room(g, q)
}
