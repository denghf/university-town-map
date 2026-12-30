import { civicVenue, cafeCounters, cafeTables } from './civicPlan.js'
import { face } from './pavilion.js'
import { board } from './collegeShell.js'
const { PI, cos, sin } = Math
const { h, cafe } = civicVenue.layout
const tan = 0xd8b584,
  white = 0xf3ecdc,
  steel = 0x878985,
  cream = 0xe3cfae,
  teal = 0x215142
const sides = [-1, 1]
function tables(g, y) {
  for (const [i, [x, z, a]] of cafeTables.entries()) {
    const f = face(x, z, a)
    f.box(g.wood, 0, y + 0.778, 0, 1.32, 0.082, 0.792, i % 3 ? 0xebe5da : tan)
    f.box(g.trim, 0, y + 0.397, 0, 0.107, 0.732, 0.106, steel)
    f.box(g.trim, 0, y + 0.099, 0, 0.624, 0.099, 0.516, steel)
    const c = i % 4 === 0 ? 0x987156 : 0xc88f71
    for (const d of sides)
      for (const s of sides) {
        const u = s * 0.329
        f.box(g.joinery, u, y + 0.471, d * 0.728, 0.468, 0.104, 0.427, c)
        f.box(g.joinery, u, y + 0.731, d * 0.926, 0.473, 0.446, 0.078, cream)
        f.box(g.joinery, u, y + 0.974, d * 0.937, 0.482, 0.107, 0.075, c)
        for (const k of sides) f.box(g.trim, u + 0.183 * k, y + 0.256, d * 0.74, 0.042, 0.436, 0.376, steel)
        if (i % 3 === 2 && d < 0 && s < 0) {
          const pos = (dx, H, r) => f.pos(u + dx, y + H, r)
          g.fittings.cyl(...pos(0, 0.81, -0.18), 0.14, 0.139, 0.026, white, 14)
          g.fittings.cyl(...pos(0, 0.827, -0.18), 0.105, 0.081, 0.119, 0xcc9b54, 10)
          g.fittings.cyl(...pos(0, 0.941, -0.18), 0.091, 0.095, 0.017, 0x763c14, 10)
        }
      }
    f.box(g.trim, 0, y + h - 0.523, 0, 0.286, 0.186, 0.267, steel)
    f.box(g.lamps, 0, y + h - 0.621, 0, 0.221, 0.045, 0.223, 0xffe8bf)
  }
}
function serving(g, k) {
  const y = k * h
  const { lobby, trim, lamps, fittings } = g
  for (const [i, [x, z, a]] of cafeCounters.entries()) {
    const f = face(x, z, a)
    const names = k
      ? ['点心', '炖汤', '煲仔饭', '小炒', '粤式茶点', '例汤', '茶饮', '凉拌', '甜品']
      : ['早餐', '肠粉', '炒粉', '汤粉', '广式烧腊', '粥面', '小碟', '杂粮', '蒸品']
    lobby.box(x, y + 0.47, z, 3.55, 0.848, 1.397, 0xb18c67, a)
    f.box(trim, 0, y + 0.94, 0, 3.671, 0.121, 1.519, 0x81786b)
    for (let j = -2; j <= 2; j++) {
      f.box(trim, j * 0.656, y + 1.026, -0.124, 0.568, 0.062, 0.791, 0xb4b4a9)
      f.box(
        fittings,
        j * 0.656,
        y + 1.079,
        -0.124,
        0.521,
        0.061,
        0.732,
        [0xb97743, 0xd1af4a, 0x52863d, 0xd19d73, 0x934223][(i + j + 5) % 5]
      )
    }
    for (const s of sides) f.box(trim, s * 1.631, y + 2.367, 0.526, 0.058, 2.832, 0.092, steel)
    f.pane(g.panes, -1.625, 1.625, y + 0.991, y + 1.646, 0.534, 0x9dc8bd)
    f.box(trim, 0, y + 1.662, 0.535, 3.424, 0.062, 0.094, steel)
    f.box(lobby, 0, y + 2.776, 0.211, 3.509, 0.815, 1.187, teal)
    f.box(lamps, 0, y + 2.361, 0.498, 3.128, 0.049, 0.422, 0xffeac0)
    board(
      g,
      f,
      names[i],
      y + 2.79,
      0.833,
      3.204,
      0.61,
      (k ? '2F' : '1F') + '    |    ' + String(i + 1).padStart(2, '0'),
      0x275546
    )
    f.box(fittings, 0, y + 0.212, 0.722, 3.461, 0.199, 0.071, 0x80624a)
  }
}
export function civicDining(g) {
  for (const k of [0, 1]) {
    const y = h * k
    tables(g, y)
    serving(g, k)
    for (let i = 0; i < 40; i++) {
      const a = (i + 0.5) * cafe.step
      const f = face(-38.742 * cos(a), 38.742 * sin(a), a - PI / 2)
      const dy = (i % 2) * 0.008
      f.box(g.lobby, 0, y + 3.627, 0.051, 1.554, 0.278 + dy, 0.223, white)
      if (i % 3 === 2) {
        f.box(g.trim, 0.261, y + 3.573, -3.532, 1.651, 0.222, 0.559, 0x7b7469)
        f.box(g.lamps, 0.261, y + 3.465, -3.532, 1.574, 0.087, 0.494, 0xffecd0)
      }
      if (!k && i >= 17 && i < 21) continue
      f.box(g.trim, -0.742, y + 0.618, 0, 0.072, 1.191, 0.069, 0x888682)
      f.box(g.trim, 0.012, y + 1.162, -0.024, 1.543, 0.097 + dy, 0.093, 0x826041)
      f.box(g.lobby, 0, y + 0.172, 0, 1.548, 0.258 + dy, 0.164, white)
    }
    for (const m of [11, 25, 35]) {
      const a = cafe.step * m,
        window = face(-35.231 * cos(a), 35.231 * sin(a), a)
      for (const s of sides) window.box(g.trim, s * 1.072, y + 3.443, 0, 0.044, 0.709, 0.044, steel)
      board(g, window, '行政楼餐厅  ' + (k + 1) + 'F', y + 3.047, 0.026, 2.682, 0.497)
    }
  }
}
