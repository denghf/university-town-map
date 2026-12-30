// A-wing meeting rooms and the fourth-floor conference centre. Room
// layouts are built around the usable aisle or perimeter at every table.
import { wings, xiao } from './xiaoPlan.js'
import { venueKit } from './chemHalls.js'
import { face } from './pavilion.js'
import { publicDoor } from './chemDoor.js'
import { chair, deskKit } from './conference.js'
import { printmaker } from './exhibition.js'
import { projector } from './auditorium.js'
const { PI, ceil } = Math
const H = xiao.h,
  half = PI / 2
const bright = 0xffedca,
  walnut = 0x794033,
  oak = 0x9d6848,
  green = 0x265b50
const red = 0x762f2a,
  iron = 0x564f4a,
  bronze = 0xbc9960,
  linen = 0xdad1bd,
  ink = 0x343536
function passage(kit, b, a) {
  const { base: y, side: s, inner, near, last } = a
  const g = venueKit(kit, b, a.halls[0].code + ' 走廊', 0, 0, 0)
  const { lobby, wood, lamps, trim, tag } = g
  const L = last - xiao.depth,
    z = -(xiao.depth + last) * 0.5
  const x = s * (inner + near) * 0.5,
    w = inner - near
  g.carpet.box(x, y - 0.084, z, w + 0.029, 0.264, L + 0.062, 0xe3d7bc)
  lobby.box(x, y + H - 0.251, z, w - 0.016, 0.229, L + 0.031, 0xf4edde)
  lobby.box(s * near, y + H * 0.5, z, 0.193, H - 0.074, L + 0.192, 0xdecaa8)
  wood.box(s * (near + 0.139), y + 0.541, z, 0.128, 0.987, L - 0.041, 0xab7b5d)
  trim.box(x - s * (w * 0.5 - 0.226), y + 1.084, z, 0.048, 0.092, L - 0.13, bronze)
  lobby.box(x, y + H * 0.5, -last, w + 0.038, H - 0.068, 0.207, 0xc2bba7)
  const display = printmaker(g)
  const n = ceil(L / 3.866)
  for (let i = 0; i < n; i++) {
    const t = z + L * ((i + 0.5) / n - 0.5)
    const u = s * (near + 0.156)
    if (i % 2 === 0) display((i + kOffset(a)) % 8, u, y + 2.417, t, 2.416, half * s, false)
    else {
      const f = face(u, t, half * s)
      f.box(g.joinery, 0, y + 2.432, -0.014, 2.416, 1.072, 0.138, green)
      tag(a.side < 0 ? '化 学 学 院' : '新芙兰学术中心', ...f.pos(0, y + 2.435, 0.057), 2.216, 0.538, f.dir, {
        color: '#ffefd7',
      })
    }
    for (const d of [-1, 1]) {
      const r = x + d * 0.947
      trim.box(r, y + H - 0.379, t, 0.248, 0.084, 1.956, 0xb09777)
      lamps.box(r, y + H - 0.426, t, 0.166, 0.067, 1.87, bright)
    }
  }
  display((a.k + 3) % 8, x, y + 2.21, -last + 0.153, w - 0.879, 0, false)
  g.commit()
}
function kOffset(a) {
  return a.side < 0 ? a.k : 5
}
function fitOut(g, q) {
  const { base: y, span: w, len: L, door } = q
  const { lobby, carpet, wood, trim, lamps, tag } = g
  const centre = L * 0.5,
    z = -w + 0.085
  const forum = q.side > 0
  carpet.box(centre, y - 0.094, 0, L - 0.017, 0.283, w * 2 - 0.034, forum ? 0x8a8074 : 0xb4ae9e)
  lobby.box(centre, y + H - 0.235, 0, L + 0.012, 0.212, w * 2 - 0.047, 0xf0e9dc)
  for (const s of [-1, 1]) {
    // The paired walls have independent skirtings on their room side.
    lobby.box(centre, y + H * 0.5, -z * s, L + 0.017, H - 0.068, 0.149, 0xe5dac3)
    wood.box(centre, y + 0.681, (w - 0.211) * s, L - 0.048, 1.298, 0.152, q.vip ? 0xa57752 : 0x955c40)
    trim.box(centre, y + 1.348, (w - 0.243) * s, L - 0.061, 0.076, 0.129, bronze)
    for (let j = 0; j < 6; j++) {
      const x = 1.101 + 2.141 * j
      wood.box(x, y + 2.741, s * (w - 0.236), 0.231, 2.771, 0.13, forum ? 0x764632 : 0xb08164)
      if (j % 2) lamps.box(x, y + 2.711, s * (w - 0.313), 0.09, 1.107, 0.069, bright)
    }
  }
  for (const [l, r] of [
    [-w, door - 1.227],
    [door + 1.227, w],
  ]) {
    if (r - l < 0.021) continue
    lobby.box(0, y + H * 0.5, (r + l) * 0.5, 0.194, H - 0.053, r - l - 0.024, 0xe9dfc9)
    wood.box(-0.116, y + 0.539, (r + l) * 0.5, 0.134, 0.961, r - l - 0.055, 0x996747)
    if (r - l > 2.817) {
      const u = (r + l) * 0.5
      lobby.box(-0.14, y + 2.111, u, 0.104, 0.88, 1.568, forum ? red : green)
      tag(q.code, -0.194, y + 2.249, u, 1.374, 0.506, -half, { color: '#fce6bd' })
      tag(q.kind, -0.194, y + 1.844, u, 1.361, 0.241, -half, { color: '#fff8dc' })
    }
  }
  publicDoor(
    { ...g, liner: lobby, brass: trim, trim: lamps },
    face(0, door, -half),
    y,
    2.328,
    H,
    q.code + '  ' + q.kind,
    q.n + ' 席',
    forum ? red : green
  )
  wood.box(L - 0.087, y + H * 0.5, 0, 0.216, H - 0.071, 2 * w - 0.019, forum ? 0xa86b4d : 0xc99768)
  for (let k = -2; k <= 2; k++) {
    const z = w * 0.344 * k
    lobby.box(centre, y + H - 0.381, z, L - 0.482, 0.176, 0.182, 0xcbb894)
    lamps.box(centre, y + H - 0.475, z, L - 0.619, 0.046, 0.105, bright)
    for (let i = 0; i < 5; i++) {
      const x = 1.231 + 2.609 * i
      trim.cyl(x, y + H - 0.404, z + 0.37, 0.161, 0.141, 0.109, 0xb19978, 10)
      lamps.cyl(x, y + H - 0.436, z + 0.37, 0.117, 0.107, 0.054, 0xfff5dc, 10)
    }
  }
  if (q.vip) return
  // Recessed projection wall and speakers.
  const w0 = q.lect ? 5.56 : 4.294,
    hh = q.lect ? 2.494 : 2.158,
    f = face(L, 0, -half)
  f.box(lobby, 0, y + 2.357, -0.007, w0 + 1.081, hh + 0.671, 0.589, 0xe6decd)
  f.box(trim, 0, y + 2.357, 0.347, w0 + 0.136, hh + 0.126, 0.196, ink)
  f.box(lamps, 0, y + 2.357, 0.462, w0, hh, 0.057, forum ? 0x2f4765 : 0x225049)
  tag(q.code + '   ' + q.kind, ...f.pos(0, y + 2.526, 0.493), w0 - 0.432, 0.648, f.dir, { color: '#f8eac6' })
  tag(forum ? '新芙兰学术中心' : '中山大学化学学院', ...f.pos(0, y + 1.786, 0.493), w0 - 0.356, 0.46, f.dir, {
    color: '#e0eef4',
  })
  for (const s of [-1, 1]) f.box(trim, s * (w0 / 2 + 0.786), y + 2.863, 0.218, 0.471, 0.815, 0.528, iron)
  projector(g, centre, y + H - 0.259, 0, 0.558)
}
function conference(g, q) {
  const { base: y, mid: x, halfTable: L, halfWidth: w, n } = q
  const f = face(x, 0, 0)
  const { trim, joinery } = g
  const colour = q.side > 0 ? walnut : oak
  joinery.box(x, y + 0.511, 0, L * 1.526, 0.82, w * 1.406, colour)
  trim.box(x, y + 0.131, 0, L * 1.639, 0.097, w * 1.554, ink)
  g.wood.box(x, y + 0.911, 0, L * 2, 0.124, w * 2, colour)
  joinery.box(x, y + 0.978, 0, L * 1.83, 0.017, w * 1.726, 0xb48257)
  trim.box(x, y + 1.013, 0, L * 1.457, 0.073, 0.456, bronze)
  trim.box(x, y + 1.053, 0, L * 1.426, 0.061, 0.351, ink)
  const m = n === 36 ? 14 : n / 2
  const pitch = (2 * L - 0.146) / m
  for (const s of [-1, 1]) {
    for (let i = 0; i < m; i++) {
      const u = pitch * (i - (m - 1) * 0.5)
      chair(g, x + u, y, s * (w + 0.436), s === 1 ? PI : 0, 0x463934)
      deskKit(g, f, s, u, y + 0.986, s * (w - 0.393), i)
    }
    if (n === 36)
      for (let i = 0; i < 4; i++) {
        const v = (i - 1.5) * 0.694
        chair(g, x + s * (L + 0.392), y, v, -s * half, 0x493934)
        trim.box(x + s * (L - 0.236), y + 0.999, v, 0.217, 0.049, 0.269, 0x553d34)
      }
  }
}
function lecture(g, q) {
  const { base: y } = q
  const { joinery, wood, trim } = g
  for (const a of q.rows)
    for (const s of [-1, 1]) {
      const W = a.places * a.pitch,
        v = s * (0.927 + W / 2),
        t = a.x + 0.308
      const tint = q.side > 0 ? red : oak
      wood.box(t, y + 0.852, v, 0.567, 0.096, W - 0.026, tint)
      joinery.box(t + 0.213, y + 0.56, v, 0.073, 0.548, W - 0.105, tint)
      for (const i of [-1, 1]) trim.box(t, y + 0.467, v + (W / 2 - 0.156) * i, 0.476, 0.811, 0.057, iron)
      for (let j = 0; j < a.places; j++) {
        const z = v + s * a.pitch * (j - (a.places - 1) / 2)
        chair(g, a.x - 0.281, y, z, half, q.side > 0 ? 0x563334 : 0x2d5257)
        if (j % 2 === 1) g.fittings.box(t - 0.04, y + 0.908, z, 0.242, 0.027, 0.359, linen)
      }
    }
  // Lectern faces the audience, with standing room beside the centre aisle.
  const loc = q.len - 1.082
  wood.box(loc, y + 0.624, -2.015, 0.566, 1.164, 0.891, walnut)
  joinery.box(loc, y + 1.188, -2.015, 0.783, 0.126, 1.12, walnut)
  joinery.box(loc, y + 0.14, -2.015, 0.761, 0.141, 1.019, walnut)
  g.tag('中山大学', loc - 0.286, y + 0.698, -2.015, 0.783, 0.267, -half, { color: '#ffebc4' })
  trim.beam([loc - 0.177, y + 1.214, -2.204], [loc + 0.171, y + 1.483, -2.13], 0.021, ink, 7)
}
function reception(g, q) {
  const { base: y } = q
  const { joinery, trim, wood } = g
  const display = printmaker(g)
  display(0, q.len - 0.25, y + 2.346, 0, 4.827, -half, false)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const t = 2.747 + 2.603 * j,
        v = s * 2.514
      joinery.box(t, y + 0.343, v, 1.51, 0.552, 1.107, 0xa08c76)
      joinery.box(t, y + 0.551, v - s * 0.109, 1.337, 0.271, 0.876, 0xe6d6be)
      joinery.box(t, y + 0.888, v + s * 0.413, 1.497, 0.927, 0.333, 0xdac8ad)
      for (const a of [-1, 1]) {
        joinery.box(t + a * 0.662, y + 0.622, v, 0.222, 0.514, 1.027, 0xddcbae)
        trim.box(t + a * 0.658, y + 0.899, v, 0.226, 0.052, 1.091, walnut)
      }
      if (j === 3) continue
      const x = t + 1.312
      wood.box(x, y + 0.406, v, 0.717, 0.698, 0.81, walnut)
      trim.box(x, y + 0.772, v, 0.748, 0.067, 0.853, bronze)
      for (const r of [-1, 1]) {
        joinery.cyl(x + 0.176 * r, y + 0.801, v + s * 0.077, 0.075, 0.067, 0.164, 0xffedda, 10)
        trim.cyl(x + 0.176 * r, y + 0.957, v + s * 0.077, 0.064, 0.081, 0.035, linen, 10)
      }
    }
  }
}
export function chemistryRooms(kit, b) {
  for (const a of wings.departments) {
    passage(kit, b, a)
    for (const q of a.halls) {
      const g = venueKit(kit, b, q.code, q.origin, q.z, q.side > 0 ? 0 : PI)
      fitOut(g, q)
      if (q.lect) lecture(g, q)
      else if (q.vip) reception(g, q)
      else conference(g, q)
      g.commit()
    }
  }
}
