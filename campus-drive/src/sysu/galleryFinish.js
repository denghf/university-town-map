// Timber doors and a series of campus photographs along the existing
// public route. Keep the wall casings inside the collision setback.
import { face } from './pavilion.js'
import { board } from './collegeShell.js'
import { printmaker } from './exhibition.js'
import { layout } from './westPlan.js'
const { PI, round } = Math
const { h } = layout
const oak = 0x915138,
  teak = 0x784430,
  brass = 0xb39665,
  pine = 0x23564c,
  walnut = 0x582f26
const dark = 0x444144,
  ivory = 0xf0e5c8,
  steel = 0xb3b7af
function timberDoor(g, f, x, y, tint) {
  const { wood, trim, fittings, lobby } = g
  const { box } = f
  box(trim, x, y + 1.399, 0.104, 2.111, 2.756, 0.112, walnut)
  for (const k of [-1, 1]) {
    const q = x + 0.491 * k
    box(wood, q, y + 1.189, 0.166, 0.944, 2.278, 0.069, tint)
    box(trim, q, y + 1.604, 0.198, 0.516, 0.993, 0.064, brass)
    box(fittings, q, y + 1.599, 0.233, 0.469, 0.929, 0.028, 0x637a7c)
    box(trim, q, y + 0.283, 0.198, 0.929, 0.24, 0.031, brass)
    box(trim, q - 0.385 * k, y + 1.035, 0.254, 0.043, 0.467, 0.054, steel)
    for (const off of [-1, 1])
      box(trim, q - 0.385 * k, y + 1.032 + off * 0.176, 0.219, 0.031, 0.042, 0.079, dark)
    box(wood, x + 1.029 * k, y + 1.432, 0.198, 0.126, 2.826, 0.131, teak)
  }
  box(wood, x, y + 2.361, 0.171, 2.091, 0.103, 0.106, teak)
  box(wood, x, y + 2.813, 0.172, 2.269, 0.123, 0.187, tint)
  for (let i = 0; i < 3; i++) box(lobby, x + (i - 1) * 0.653, y + 2.594, 0.197, 0.619, 0.324, 0.041, 0x809898)
  for (const s of [-1, 1]) box(trim, x + s * 0.727, y + 2.894, 0.207, 0.157, 0.096, 0.199, brass)
}
function feature(g, f, label, sub, y) {
  const { wood, trim } = g
  const brick = label.startsWith('A') ? 0x93412f : label.startsWith('B') ? 0x37534a : 0x365269
  for (let j = -8; j <= 8; j++) {
    f.box(wood, j * 0.269, y + 2.093, 0.124, 0.252, 3.811, 0.103, j % 2 ? teak : oak)
  }
  f.box(trim, 0, y + 2.204, 0.194, 4.047, 1.387, 0.096, brass)
  board(g, f, label, y + 2.204, 0.244, 3.946, 1.325, sub, brick)
  for (let j = -1; j < 2; j++) {
    f.box(trim, j * 1.021, y + 3.619, 0.243, 0.574, 0.134, 0.217, walnut)
    f.box(g.lamps, j * 1.021, y + 3.544, 0.269, 0.513, 0.05, 0.141, 0xffdfad)
  }
}

export function exhibitionWalls(g) {
  const display = printmaker(g)
  let item = 0
  function decorate(f, y, interior) {
    const { x, z, len } = f
    const level = Math.round(y / h)
    if (layout.rooms.some((q) => q.k === level && Math.abs(q.x - x) < 17 && Math.abs(q.z - z) < 15)) return
    if (layout.displays.some((q) => q.k === level && Math.hypot(q.x - x, q.z - z) < 10.327)) return
    if (layout.doors.some((q) => q.k === level && Math.hypot(q.x - x, q.z - z) < 6.31)) return
    const a = interior ? f.dir : f.dir + PI
    const inside = face(x, z, a, len)
    const upper = y > 0
    if (!upper && len > 9.39) {
      const group = x > 0 ? 'A' : x > -53 ? 'B' : 'C'
      feature(
        g,
        inside,
        group + ' 座　基础实验大楼',
        'NORTH SCIENCE BUILDING    /    ' + group + '    •    1F',
        y
      )
      for (const s of [-1, 1]) timberDoor(g, inside, s * len * 0.351, y, s < 0 ? oak : teak)
      return
    }
    if (len < 4.171) return
    // Leave an unobstructed field around wall-mounted direction signs.
    if (
      upper &&
      directions.some(
        ([u, v]) =>
          Math.abs((u - x) * f.s + (v - z) * f.c) < 0.58 &&
          Math.abs((u - x) * f.c - (v - z) * f.s) < len * 0.5 + 1.747
      )
    )
      return
    const n = round(len / (upper ? 4.662 : 4.312))
    const w = len / n
    for (let j = 0; j < n; j++) {
      const u = (j - (n - 1) * 0.5) * w
      const i = item++
      if (upper && (i % 4 === 1 || i % 5 === 0)) {
        timberDoor(g, inside, u, y, i % 2 ? oak : teak)
      } else if (upper && i % 4 === 2) {
        const { box } = inside
        box(g.wood, u, y + 1.936, 0.103, 2.263, 1.936, 0.086, teak)
        for (let k = 0; k < 3; k++) {
          box(
            g.fittings,
            u + (k - 1) * 0.697,
            y + 1.952,
            0.172,
            0.647,
            1.786,
            0.068,
            k === 1 ? 0x9b663a : pine
          )
          for (let v = -3; v < 4; v++)
            box(
              g.trim,
              u + (k - 1) * 0.697,
              y + 1.415 + v * 0.078,
              0.219,
              v === 3 ? 0.324 : 0.509,
              0.022,
              0.027,
              brass
            )
          box(g.trim, u + (k - 1) * 0.697, y + 2.278, 0.221, 0.496, 0.685, 0.026, ivory)
          for (let r = -2; r < 3; r++)
            box(
              g.fittings,
              u + (k - 1) * 0.696 + r * 0.073,
              y + 2.235,
              0.234,
              0.058,
              0.073 * (3 + ((r + vseed(i, k)) % 4)),
              0.023,
              r % 2 ? pine : brass
            )
        }
      } else {
        const size = upper ? 1.746 : 2.371
        const [cx, cy, cz] = inside.pos(u, y + 2.19, 0.169)
        const tint = upper ? dark : brass
        inside.box(g.trim, u, y + 2.205, 0.118, size + 0.481, size * 0.6 + 0.51, 0.062, tint)
        display(i % 8, cx, cy, cz, size, a, false)
        inside.box(g.trim, u, y + 3.376, 0.172, size * 0.944, 0.119, 0.22, walnut)
        inside.box(g.lamps, u, y + 3.316, 0.201, size * 0.91, 0.053, 0.127, 0xffe7b1)
      }
    }
  }
  return decorate
}
const vseed = (i, k) => i + 3 * k + 4
const directions = [
  [-4.231, -37.371, PI / 2, '← B、C 座　 环境学院 →', 'B  •  C      /      ENVIRONMENT', 3.633, h],
  [-0.831, -3.726, -PI / 2, '← A 座　环境学院', 'BLOCK A    /    ENVIRONMENT', 2.211, h],
  [-53.599, -3.678, PI / 2, 'C 座　→', 'BLOCK C', 1.763, h],
  [-44.516, 4.511, PI, 'B 座　← 下楼', 'LOBBY    /    GROUND FLOOR', 2.936, h],
  [-52.121, 42.822, PI, 'C 座　→ 下楼', 'LOBBY    /    GROUND FLOOR', 2.771, h],
  [-49.831, 40.551, -PI / 2, '← B 座　 A 座', 'BLOCKS   B    /    A', 2.861, h],
]
export function gallerySigns(g) {
  for (const [x, z, a, label, sub, w, y] of directions) {
    const f = face(x, z, a, w)
    f.box(g.trim, 0, y + 3.343, 0.154, w + 0.151, 0.87, 0.087, brass)
    for (const s of [-1, 1]) f.box(g.trim, s * w * 0.287, y + 3.86, 0.158, 0.054, 0.376, 0.061, walnut)
    board(g, f, label, y + 3.343, 0.209, w, 0.798, sub, pine)
  }
}
