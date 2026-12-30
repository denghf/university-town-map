import { sides } from './libraryLayout.js'
import { face } from './pavilion.js'
import { chair } from './books.js'
const { PI } = Math
const wood = 0xb1794d,
  trim = 0x5f4531,
  white = 0xf8efdc,
  teal = 0x1c4e47
function meeting(g, y, { s, j, z }) {
  const { desk, light } = g
  const a = s * 41.214
  const w = [1.072, 1.262, 2.096, 2.39][j]
  const d = [1.334, 1.798, 3.506, 5.232][j]
  const row = [1, 2, 4, 7][j],
    ends = [1, 1, 2, 3][j]
  desk.box(a, y + 0.778, z, w, 0.097, d, wood)
  desk.box(a, y + 0.828, z, w - 0.039, 0.037, d - 0.053, 0xe8c48c)
  for (const side of sides) {
    desk.box(a, y + 0.392, z + side * (d * 0.5 - 0.342), w - 0.28, 0.718, 0.119, trim)
    for (let k = 0; k < row; k++) {
      const span = (k - (row - 1) / 2) * (j === 3 ? 0.779 : 0.802)
      chair(desk, a + side * (w * 0.5 + 0.353), y, z + span, side * PI * 0.5, teal)
      if (j > 1) desk.box(a + side * (w * 0.5 - 0.346), y + 0.853, z + span, 0.342, 0.026, 0.267, 0xf2eddb)
    }
    if (j < 2 && side < 0) continue
    for (let k = 0; k < ends; k++)
      chair(
        desk,
        a + (k - (ends - 1) * 0.5) * 0.693,
        y,
        z + side * (d * 0.5 + 0.368),
        side < 0 ? PI : 0,
        0x926543
      )
  }
  if (j > 1) {
    desk.box(a, y + 0.852, z, 0.191, 0.026, d - 0.438, ink)
    for (const side of sides) desk.box(a, y + 0.872, z + side * d * 0.27, 0.121, 0.017, 0.369, 0x80795e)
  }
  const board = face(s * 44.613, z, (-s * PI) / 2)
  const b = (...a) => board.box(desk, ...a)
  const len = [2.28, 2.71, 3.098, 3.79][j]
  for (const v of sides) b(v * len * 0.43, y + 1.573, -0.105, 0.074, 2.188, 0.327, 0x636660)
  b(0, y + 1.773, 0, len, 1.373, 0.146, j > 1 ? 0x252829 : 0x917e58)
  if (j > 1) {
    board.box(light, 0, y + 1.774, 0.083, len - 0.151, 1.204, 0.042, 0x154844)
    const [x, b, z] = board.pos(0, y + 1.793, 0.106)
    g.tag('小组研讨', x, b, z, len - 0.222, 0.511, board.dir, { sub: 'DISCUSSION   /   SYSU' })
  } else {
    b(0, y + 1.774, 0.08, len - 0.12, 1.268, 0.056, white)
    b(0, y + 1.081, 0.131, len - 0.11, 0.06, 0.224, 0x75706c)
    b(0.51, y + 1.133, 0.164, 0.315, 0.061, 0.069, 0x1c5047)
  }
}
const ink = 0x302f2a
export function discussion(g, q) {
  const { frame, stone, light, clear } = g
  const { i, y, h, rooms } = q
  const thickness = h - 0.265
  for (const t of rooms) {
    const { s, j, w, z, title, tag } = t
    const a = s * 40.144
    const bg = j === 0 ? 0x6d5944 : j === 1 ? 0x744329 : 0x2a6459
    const side = rooms.filter((p) => p.s === s)
    for (const k of t === side.at(-1) ? sides : [-1]) {
      const v = z + k * w * 0.5
      frame.box(a, y + h * 0.499, v, 9.451, thickness, 0.163, 0xf2ebdb)
      stone.box(a, y + 0.151, v, 9.515, 0.255, 0.219, 0x715940)
      stone.box(a, y + 2.834, v, 9.49, 0.067, 0.207, bg)
    }
    const f = face(35.53 * s, z, (-s * PI) / 2)
    const b = (...a) => f.box(stone, ...a)
    const top = y + h - 0.368
    for (const sign of sides) {
      const u = sign * (w + 1.884) * 0.25
      const span = (w - 1.884) * 0.5
      b(u, y + 0.289, 0, span - 0.045, 0.529, 0.153, bg)
      b(u, y + 2.661, 0, span - 0.051, 0.081, 0.185, bg)
      f.pane(clear, u - span / 2 + 0.012, u + span / 2 - 0.012, y + 0.492, top - 0.04, 0.014, 0x72bdb9)
      b(u, y + 1.299, 0.033, span - 0.097, 0.085, 0.123, 0x9fbbb4)
      b(u, y + 1.143, 0.012, span - 0.091, 0.031, 0.117, 0x739a8d)
      b(sign * 0.964, y + h * 0.482, 0.016, 0.122, h - 0.296, 0.242, bg)
      b(sign * (w * 0.5 - 0.075), y + h * 0.491, -0.01, 0.122, h - 0.269, 0.239, bg)
    }
    b(0, top - 0.455, 0, w - 0.122, 1.022, 0.236, bg)
    b(0, top - 0.579, 0.124, 2.393, 0.621, 0.093, teal)
    const [x, B, Z] = f.pos(0, top - 0.584, 0.173)
    g.tag(title, x, B, Z, 2.26, 0.526, f.dir, { sub: tag })
    b(1.081, y + 1.41, 0.142, 0.236, 0.379, 0.068, ink)
    f.box(light, 1.081, y + 1.445, 0.18, 0.161, 0.108, 0.017, 0x89d9b1)
    // Acoustic wall panels, glazing, a whiteboard or an integrated display.
    for (const m of sides)
      for (let k = 0; k < 3; k++) {
        const x = s * (37.192 + 1.524 * k)
        const v = z + m * (w * 0.5 - 0.104)
        frame.box(x, y + 1.938, v, 1.223, 1.111, 0.093, (i + j + k) % 2 ? 0x95aa98 : 0xdbb17c)
        stone.box(x, y + 1.937, v - m * 0.049, 0.083, 1.092, 0.034, 0xb7956d)
      }
    for (const v of j === 3 ? [z - 1.9, z + 1.9] : [z]) {
      stone.box(a + 0.714 * s, top - 0.251, v, 2.829, 0.111, 0.546, 0x5c5447)
      light.box(a + 0.714 * s, top - 0.317, v, 2.759, 0.035, 0.472, 0xffead1)
      for (const e of sides) stone.box(a + 0.714 * s + e * 1.134, top - 0.124, v, 0.028, 0.3, 0.033, trim)
    }
    meeting(g, y, t)
  }
}
