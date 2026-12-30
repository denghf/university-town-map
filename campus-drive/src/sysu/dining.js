// A restaurant is built from its actual wall frame in diningPlan. Author
// it in a right-handed coordinate system (u, height, -v) then rotate once.
import { interiorFloor, shopGlass } from './materials.js'
import { tablesAt } from './diningPlan.js'
import { commons } from './hubMesh.js'

const { PI } = Math
const eggshell = 0xf0eee4,
  silver = 0xb8c3bb,
  oxide = 0x984932,
  aluminium = 0x78817d,
  oak = 0xc89961,
  pine = 0xd9b178
const green = 0x274f46,
  slate = 0x293436
const menus = [
  ['蒸品', '广式烧腊', '大众自选', '汤粉面', '肠粉', '靓汤', '鲜果'],
  ['糖水', '云吞面', '烧味饭', '小碗菜', '蒸饭', '鲜粥', '茶点'],
  ['砂锅', '小炒', '竹筒饭', '煲仔饭', '木桶饭', '热卤', '小食'],
  ['点心', '水饺', '炖汤', '客家菜', '凉拌', '粤菜', '面食'],
  ['小碟', '清蒸', '时蔬', '炖汤', '茶点'],
  ['茗茶', '小炒', '粤点', '例汤', '主食'],
]

function batches(kit, m) {
  const { q, x, z, c, s, a } = m
  const name = q.name + ' · ' + q.id
  kit.owner(name)
  const sets = []
  function add(label, key, r, cast = true) {
    const b = kit.batch(key)
    sets.push([b, label, key, r, cast])
    return b
  }
  const screen = shopGlass(kit)
  const shell = add('门楼与外廊', 'masonry', 1245),
    blind = add('高窗', 'reading', 720),
    clear = add('橱窗玻璃', screen, 535, false)
  const tile = interiorFloor(
    kit,
    'dining_' + m.id,
    !m.civic && !m.north ? 'parquet' : 'porcelain',
    m.width * 2,
    m.depth - m.start,
    ({ occlusion: ao, rim }) => {
      const X = m.width,
        Z = m.depth - m.start
      for (const [u, v] of m.tables) {
        const x = X + u,
          z = v - m.start
        ao(x, z, 1.713, 1.924, 0.211, 0.688)
        ao(x, z, 1.453, 0.627, 0.168, 0.238)
        for (const s of [-1, 1]) {
          ao(x + 0.543 * s, z, 0.29, 0.623, 0.493, 0.127)
          for (const j of [-1, 1]) ao(x + 0.442 * j, z + 0.733 * s, 0.486, 0.459, 0.27, 0.155)
        }
      }
      for (const [u, v] of m.columns) {
        ao(u + X, v - m.start, 0.522, 0.54, 0.376, 0.165)
        ao(u + X, v - m.start, 0.58, 0.589, 0.281, 0.919)
      }
      ao(m.x0 + X, m.entry - m.start + m.run / 2, 2.412, m.run, 0.373, 0.437)
      ao(X, Z - 0.894, X * 2, 2.751, 0.343, 0.838)
      ao(X, Z - 2.1, X * 2, 0.257, 0.412, 0.174)
      for (const x of [0, X * 2]) ao(x, Z / 2, 0.164, Z, 0.426, 0.638)
      ao(X, 0.049, X * 2, 0.067, 0.225, 0.411)
      if (!m.civic) rim(0, 0, X * 2, 5.112, 'z', 'rgba(255,239,172,.33)')
    },
    1280
  )
  const inner = add('内墙及楼面', 'hall', 380),
    floor = add('餐厅地砖', tile, 216, false)
  const stairs = add('首层楼梯', 'hall', 331),
    glow = add('店招与照明', 'lamp', 355, false),
    light = add('灯具和导向线', 'metal', 204, false)
  const wood = add('桌椅', 'hall', 160),
    iron = add('桌脚和扶手', 'metal', 103, false),
    small = add('餐盘与档口', 'litStone', 112, false)
  function tag(t, u, y, v, w, h, opt = {}, turn = 0) {
    const [X, Z] = m.at(u, v)
    kit.text(t, X, y, Z, w, h, turn - a, opt)
  }
  function commit() {
    for (const [b, label, key, r, cast] of sets) {
      b.place(x, z, c, s, a)
      kit.finish(b, name, key, r, cast, label)
    }
  }
  return { kit, shell, blind, clear, inner, floor, stairs, glow, light, wood, iron, small, tag, commit, add }
}

// Cut the opening in the surveyed street edge. The sides stay in the same
// mesh and the remaining storeys continue above the two open dining rooms.
export function frontage(q, e, bays) {
  const m = tablesAt.find((b) => b.id === q.id)
  if (!m || e.index !== q.entry.edge || !e.outer) return false
  const { h, width } = m
  const panel = (i, j, y, v) => {
    const [x, z] = e.pos(i),
      [X, Z] = e.pos(j)
    bays.quad(
      [x, y, z],
      [X, y, Z],
      [X, v, Z],
      [x, v, z],
      0xffffff,
      Math.max(1, Math.round((j - i) / 4.32)) / 4,
      (v - y) / (4 * h)
    )
  }
  panel(0, q.entry.t - width, 0.062, 2 * h)
  panel(q.entry.t + width, e.length, 0.062, 2 * h)
  // Leave actual glass in the two public galleries above the dining hall.
  const { l, r } = m.hub.levels[0]
  panel(0, q.entry.t + (m.north ? -26.814 : l), 2 * h, 4 * h)
  panel(q.entry.t + r, e.length, 2 * h, 4 * h)
  panel(0, e.length, 4 * h, q.height)
  return true
}
function entrance(m, { kit, shell, blind, inner, light, glow, clear, tag }) {
  const { north, at, civic, width: w, start: d } = m
  const fascia = civic ? green : north ? 0xb47744 : 0x2d4741
  const name = civic ? '行政楼餐厅' : north ? '明德园 · 第一、第二食堂' : '至善园 · 第三、第四食堂'
  // Continue the exterior paving through the vestibule up to the floor.
  inner.box(0, 0.026, 0.421 - d * 0.5, 4.367, 0.063, d + 1.038, 0xc6bca6)
  const r = 2.127,
    H = civic ? 2.635 : 2.764
  if (civic) {
    // Recess on the tangent of the curved base. A small splayed wall
    // screens each side of the vestibule from the room behind the arc.
    for (const s of [-1, 1]) {
      shell.box(s * 2.197, 1.497, -1.465, 0.164, 2.986, 3.174, eggshell)
      inner.box(s * (w + r) * 0.5, 3.071, -d, w - r, 6.144, 0.136, 0xe1d5bc)
      light.box(s * 2.116, 1.057, -1.426, 0.039, 0.101, 2.832, green)
      for (const v of [0.12, 1.42, 2.73]) light.box(s * 2.084, 1.411, -v, 0.054, 2.688, 0.063, silver)
    }
    shell.box(0, 2.917, -d, 4.442, 0.591, 0.218, eggshell)
    shell.box(0, 4.684, -d, 4.37, 3.011, 0.219, eggshell)
    shell.box(0, 2.931, -1.257, 4.589, 0.397, 3.355, eggshell)
    glow.box(0, 2.725, -1.535, 0.127, 0.043, 2.339, 0xffe6b6)
  } else {
    for (const s of [-1, 1]) {
      for (let j = 0; j < 8; j++) {
        const delta = (w - r) / 8,
          x = s * (r + (j + 0.5) * delta)
        clear.box(x, 1.454, -d, delta - 0.048, 2.659, 0.061, 0x93d0c7)
        blind.box(x, 6.377, -d, delta - 0.058, 3.04, 0.089, 0x52706f)
        light.box(x, 1.025, -d + 0.046, delta - 0.052, 0.051, 0.022, oxide)
        light.box(x, 1.12, -d + 0.045, delta - 0.052, 0.024, 0.021, oxide)
        if (j % 3 === 1) light.box(x, 1.12, -d + 0.068, 0.33, 0.23, 0.018, 0xf2eee6)
        const p = s * (r + delta * j)
        if (j % 2 === 0) shell.cyl(p, 0.028, -d, 0.226, 0.228, 8.132, 0xe1d9c6, 16)
        else light.box(p, 4, -d, 0.078, 7.965, 0.127, silver)
        light.box(x, 6.841, -d + 0.072, delta - 0.064, 0.05, 0.051, aluminium)
      }
      shell.box(s * (w + r) * 0.5, 0.093, -d, w - r + 0.042, 0.162, 0.257, 0x756454)
    }
    blind.box(0, 6.369, -d, 4.22, 3.016, 0.096, 0x355956)
    light.box(0, 6.423, -d + 0.07, 0.094, 3.22, 0.07, silver)
    shell.box(0, 3.925, -d, w * 2 + 0.02, 1.24, 0.291, eggshell)
    shell.box(0, 3.138, -d, w * 2, 0.717, 0.229, 0xa48c6f)
    shell.box(0, 4.57, -d, w * 2 + 0.23, 0.418, 0.623, 0xd4c9ac)
    shell.box(0, 8.29, -d, w * 2 + 0.38, 0.825, 0.736, eggshell)
    for (let j = -2; j <= 2; j++) {
      const x = 7.994 * j
      shell.box(x, 3.731, 1.092, 8.007, 0.25, 2.784, 0xf1ede6)
      glow.cyl(x, 3.577, 1.567, 0.283, 0.273, 0.043, 0xffdfac, 16)
      kit.wash(...at(x, -1.09), 6.6, 7.17, 0.537, 1)
    }
    for (let j = -3; j <= 3; j++) {
      light.box(j * 5.95, 5.32, 0.171, 0.057, 1.377, 0.084, silver)
      shell.box(j * 5.95, 6.174, 0.97, 0.32, 3.542, 0.274, eggshell)
    }
    shell.box(0, 8.679, 0.426, 41.273, 0.189, 1.686, oxide)
    shell.box(0, 4.301, 0.492, 41.084, 0.25, 1.621, oxide)
    for (const s of [-1, 1]) shell.box(s * w, 4.361, -0.026, 0.372, 8.636, 0.627, eggshell)
  }
  for (const s of [-1, 1]) {
    light.box(s * 2.097, H * 0.512, 0.066, 0.137, H - 0.017, 0.244, aluminium)
    shell.box(s * 2.742, H * 0.486, 0.142, 1.187, H - 0.081, 0.197, civic ? green : 0xc7bfaa)
    for (const k of [-1, 1]) light.box(s * 2.293, H * 0.443, 0.288 + k * 0.104, 0.038, 0.709, 0.043, 0xc5c9c5)
    for (const y of [H * 0.331, H * 0.551]) light.box(s * 2.294, y, 0.291, 0.054, 0.047, 0.241, silver)
  }
  const y = civic ? 3.237 : 3.28,
    out = civic ? 1.394 : 2.462,
    sign = civic ? 7.84 : 14.13
  shell.box(0, y, out, sign, civic ? 1.142 : 1.009, 0.273, fascia)
  tag(name, 0, y, -out - 0.139, sign - 0.17, 0.97, {
    color: '#fff2ce',
    sub: civic ? 'CONFERENCE CENTRE  /  B' : 'SUN YAT-SEN UNIVERSITY   ·   DINING HALL',
  })
  if (civic) {
    shell.box(0, 2.784, 0.508, 7.757, 0.2, 1.756, 0x6f6b5a)
    glow.box(0, 2.678, 0.631, 4.208, 0.027, 0.126, 0xffeabc)
  }
  kit.wash(...at(0, -1.88), 10, 9, 0.981)
  const [x, z] = at(0, -out - 0.3)
  kit.glint(x, y, z, 1.114)
}

function levels(m, { stairs, inner, floor, light, iron, glow, tag }) {
  const { h, entry: e, run, n, width: w, depth: d, start, x0, civic } = m
  const hole = [
    [x0 - 1.197, -e],
    [x0 + 1.197, -e],
    [x0 + 1.197, -e - run - 0.013],
    [x0 - 1.197, -e - run - 0.013],
  ]
  const p = [
    [-w, -start],
    [w, -start],
    [w, -d],
    [-w, -d],
  ]
  for (let k = 0; k < 2; k++) {
    const y = k * h
    const shape = { p, holes: k ? [hole] : [] }
    inner.prism(shape, y - 0.164, y + 0.047, 0xe3dbc9, 0xbcb39d)
    const tail = floor.uv.length
    floor.poly(shape, y + 0.059, 0xfffbf3, 1)
    for (let j = tail; j < floor.uv.length; j += 2) {
      floor.uv[j] = 0.5 + floor.uv[j] / (w * 2)
      floor.uv[j + 1] = 1 + (floor.uv[j + 1] + start) / (d - start)
    }
    for (const s of [-1, 1]) {
      inner.box(s * w, y + h * 0.473, -(start + d) / 2, 0.214, h - 0.167, d - start, 0xe7dfcc)
      inner.box(s * (w - 0.124), y + 0.447, -(start + d) / 2, 0.09, 0.776, d - start - 0.119, 0xa78a60)
      inner.box(s * (w - 0.142), y + 0.86, -(start + d) / 2, 0.119, 0.047, d - start - 0.124, 0x604837)
    }
    inner.prism(
      {
        p: [
          [-w + 0.04, -start - 0.037],
          [w - 0.04, -start - 0.037],
          [w - 0.04, -d + 0.045],
          [-w + 0.04, -d + 0.045],
        ],
        holes: k ? [hole.map(([x, z]) => [x + m.hub.x1 - x0, z])] : [hole],
      },
      y + h - 0.31,
      y + h - 0.166,
      (k === 1 && !civic) || (!m.north && !civic) ? slate : 0xe4d8b9
    )
    inner.box(0, y + h * 0.47, -d, 0.088 + 2 * w, h - 0.157, 0.318, 0x908a7d)
  }
  // The soffit and risers follow the same inclination as the player's feet.
  const dd = run / n,
    dh = h / n
  for (let j = 1; j <= n; j++) {
    const y = 0.061 + j * dh,
      t = e + j * dd
    const q = (i, k, s) => [x0 + s * 1.185, y + dh * k, -t - i * dd]
    stairs.quad(q(-1, 0, -1), q(-1, 0, 1), q(0, 0, 1), q(0, 0, -1), 0xd7cabb)
    stairs.quad(q(-1, -1, -1), q(-1, -1, 1), q(-1, 0, 1), q(-1, 0, -1), 0xbda68c)
    stairs.quad(q(-1, -2.29, -1), q(0, -1.29, -1), q(0, -1.29, 1), q(-1, -2.29, 1), 0xe7e3d6)
    for (const s of [-1, 1]) {
      const p = [q(-1, -2.29, s), q(0, -1.29, s), q(0, 0, s), q(-1, 0, s)]
      stairs.quad(...(s === 1 ? p : p.reverse()), 0xe2dcc5)
    }
    if (j === 1) stairs.quad(q(-1, -2.29, -1), q(-1, -2.29, 1), q(-1, -1, 1), q(-1, -1, -1), eggshell)
    if (j === n) stairs.quad(q(0, -1.29, 1), q(0, -1.29, -1), q(0, 0, -1), q(0, 0, 1), eggshell)
    light.box(x0, y + 0.007, -t + dd - 0.026, 2.281, 0.021, 0.043, 0xb89b63)
    if (j % 5 === 1)
      for (const s of [-1, 1])
        glow.box(x0 + s * 0.937, y - 0.087, -t + dd + 0.003, 0.187, 0.059, 0.027, 0xffdf99)
  }
  for (const s of [-1, 1]) {
    const u = x0 + 1.155 * s
    for (let j = 0; j <= 9; j++) {
      const t = e + 0.095 + ((run - 0.137) * j) / 9,
        y = ((t - e) / run) * h
      iron.box(u, y + 0.597, -t, 0.057, 1.051, 0.073, aluminium)
    }
    for (const [y, r] of [
      [1.121, 0.053],
      [0.721, 0.024],
      [0.441, 0.017],
    ])
      iron.beam([u, y, -e], [u, y + h, -e - run], r, y > 1 ? 0x6c4735 : silver, 8)
    inner.box(x0 + 1.199 * s, h + 0.296, -e - run / 2, 0.134, 0.519, run + 0.032, 0xdad7c9)
    light.box(x0 + 1.19 * s, h + 1.084, -e - run / 2, 0.127, 0.087, run + 0.098, 0x6c4a32)
    for (let j = 0; j <= 14; j++)
      light.box(x0 + 1.19 * s, h + 0.818, -e - 0.05 - (j * (run - 0.1)) / 14, 0.047, 0.545, 0.052, 0x959585)
    const x = x0 + 1.191 * s
    const t = [
      [x, 0.076, -e],
      [x, 0.078, -e - run],
      [x, h + 0.031, -e - run],
    ]
    stairs.tri(...(s === 1 ? t : t.reverse()), 0xb8a889)
  }
  stairs.box(x0, h * 0.491, -e - run - 0.06, 2.376, h - 0.09, 0.168, 0xdfd5bf)
  inner.box(x0, h + 0.549, -e + 0.018, 2.402, 1.113, 0.149, eggshell)
  light.box(x0, h + 1.129, -e + 0.023, 2.448, 0.078, 0.191, aluminium)
  // Sign at the foot of the stair and a return sign at the landing.
  inner.box(x0, h - 0.727, -e + 0.126, 2.603, 0.572, 0.111, green)
  tag('上二楼  ↑', x0, h - 0.731, e - 0.183, 2.448, 0.526)
  const sy = civic ? 2.404 : 2.686
  inner.box(x0 + 0.94, h + sy, -e - run + 0.071, 2.336, 0.573, 0.114, green)
  tag('下楼  ↘', x0 + 0.94, h + sy, e + run - 0.012, 2.207, 0.52, {}, PI)
  for (const s of [-1, 1]) {
    light.box(
      x0 + 0.94 + 0.935 * s,
      h + (h + sy - 0.054) / 2,
      -e - run + 0.071,
      0.038,
      h - sy - 0.493,
      0.043,
      aluminium
    )
    light.box(x0 + 0.937 * s, h - 0.324, -e + 0.126, 0.042, 0.413, 0.047, aluminium)
  }
}

function diningRoom(m, b, k) {
  const { iron, wood, inner, light, glow, small, tag, kit } = b
  const { north, h, civic, width: w, at, columns, tables } = m
  const y = 0.061 + h * k
  const dark = !civic && (!north || k === 1)
  const table = civic ? 0xe7d3ad : north ? 0xe1aa64 : 0xca9154
  const seats = civic ? [0x9a6348, 0xb0896c] : dark ? [0xb7683d, 0xa97741] : [0x99b948, 0xe98235]
  // Individual chairs, steel pedestals, laminate tops and wall banquettes.
  for (let i = 0; i < tables.length; i++) {
    const [u, v] = tables[i]
    wood.box(u, y + 0.736, -v, 1.754, 0.063, 0.833, table)
    for (const s of [-1, 1]) {
      const U = u + 0.543 * s
      iron.box(U, y + 0.392, -v, 0.098, 0.682, 0.126, slate)
      iron.box(U, y + 0.033, -v, 0.307, 0.058, 0.636, slate)
      if (dark && i % 5 === 1) {
        wood.box(u, y + 0.288, -v + s * 0.751, 1.751, 0.407, 0.588, 0x965030)
        iron.box(u, y + 0.079, -v + s * 0.754, 1.563, 0.143, 0.486, slate)
        wood.box(u, y + 0.686, -v + s * 1.022, 1.77, 0.749, 0.099, 0xf0ebd7)
        wood.box(u, y + 0.74, -v + s * 0.947, 1.724, 0.472, 0.081, 0xaf693f)
      } else
        for (const j of [-1, 1]) {
          const x = u + 0.442 * j,
            z = -v + s * 0.733
          wood.box(x, y + 0.437, z, 0.491, 0.072, 0.482, seats[(i + (s === j ? 1 : 0)) % 2])
          wood.box(x, y + 0.829, z + 0.226 * s, 0.495, civic ? 0.247 : 0.127, 0.063, civic ? seats[0] : pine)
          for (const r of [-1, 1]) {
            iron.box(x + 0.205 * r, y + 0.217, z - 0.205 * s, 0.038, 0.441, 0.036, oak)
            iron.box(x + 0.205 * r, y + 0.423, z + 0.204 * s, 0.039, 0.843, 0.04, pine)
          }
        }
    }
    if ((i + k) % 3 === 1) {
      small.box(u + 0.527, y + 0.783, -v, 0.417, 0.022, 0.344, 0x759991)
      small.cyl(u + 0.565, y + 0.788, -v, 0.117, 0.054, 0.086, 0xf8f4e8, 12)
      small.cyl(u + 0.565, y + 0.868, -v, 0.097, 0.096, 0.013, 0xd5b989, 12)
      for (const j of [-1, 1])
        small.box(u + 0.361 + j * 0.024, y + 0.803, -v, 0.014, 0.013, 0.291, 0x7f5133, 0.24)
    } else if (i % 11 === 3) {
      small.box(u + 0.212, y + 0.812, -v, 0.228, 0.091, 0.116, 0xe0ebc8)
      small.box(u + 0.212, y + 0.87, -v, 0.149, 0.051, 0.009, 0xffffff)
    }
  }
  for (let j = 0; j < columns.length; j++) {
    const [u, v] = columns[j]
    inner.box(u, y + h * 0.471, -v, 0.472, h - 0.311, 0.483, civic ? 0xf1e4cd : 0xe2e1d6)
    inner.box(u, y + 0.216, -v, 0.507, 0.437, 0.518, 0x454642)
    inner.box(u, y + h - 0.509, -v, 0.617, 0.33, 0.624, 0xb6aa91)
    light.box(u, y + 1.281, -v, 0.497, 0.079, 0.507, 0xa97954)
    if (j % 2 === 0) {
      inner.box(u, y + 1.846, -v + 0.271, 0.383, 0.612, 0.067, green)
      tag(k ? '2F' : '1F', u, y + 1.843, v - 0.306, 0.34, 0.271)
      for (let j = 0; j < 3; j++)
        glow.box(u, y + 1.607 + j * 0.034, -v + 0.312, 0.29 - j * 0.08, 0.013, 0.02, 0xa1b292)
    }
  }
  // Five bays of daylight, or exposed beams with pendant lighting.
  for (let r = 0; r < (civic ? 3 : 4); r++) {
    const v = 6.246 + 3.48 * r
    const edge = civic ? -8.93 : k ? -13.385 : -15.339
    const span = w - edge
    inner.box(w - span / 2, y + h - 0.485, -v - 1.628, span, 0.334, 0.384, dark ? 0x404645 : 0xb8ae97)
    if (!dark && !civic) {
      for (let i = 0; i < 12; i++)
        inner.box(w - span / 2, y + h - 0.387, -v - 1.363 + i * 0.262, span, 0.048, 0.054, 0xb8ab8b)
    } else if (!civic) {
      for (const s of [-1, 1])
        light.box(1.34 * s, y + h - 0.683, -v, 0.073, 0.078, 3.5, s > 0 ? 0x953424 : 0x316474)
    }
    for (const u of civic ? [-6.468, 0, 7.134] : [-12.42, -6.51, 0, 6.51, 12.42, 16.312]) {
      if (dark || civic) {
        const H = civic ? 2.536 : 3.201
        const height = h - 0.369 - H
        light.cyl(u, y + H - 0.01, -v, 0.023, 0.024, height + 0.025, slate, 6)
        light.cyl(u, y + H - 0.207, -v, 0.069, 0.267, 0.231, civic ? 0x805739 : slate, 10)
        glow.cyl(u, y + H - 0.222, -v, 0.242, 0.221, 0.043, 0xffeabc, 10)
      } else {
        light.box(u, y + h - 0.472, -v, 1.48, 0.191, 0.277, 0x8c8e87)
        glow.box(u, y + h - 0.563, -v, 1.389, 0.039, 0.19, 0xfff6e1)
      }
      if (!k) kit.wash(...at(u, v), 7.74, 6.41, 0.491, dark ? 0 : 1)
    }
  }
}

function counters(m, { inner, light, glow, clear, small, tag, blind }, k) {
  const { h, depth: d, width: w, civic, north } = m
  const y = 0.062 + k * h,
    v = d - 2.22
  const menu = menus[(civic ? 4 : north ? 0 : 2) + k]
  const step = (w * 2 - 0.39) / menu.length
  const ceil = civic ? 2.197 : 2.693
  const c = north ? 0x264542 : civic ? 0x92503a : 0x202a2d
  inner.box(
    0,
    y + ceil + (h - ceil - 0.361) * 0.5,
    -v - 0.23,
    2 * w - 0.376,
    h - ceil - 0.361,
    0.533,
    civic ? eggshell : north ? 0xd5d9d3 : 0x5c655c
  )
  inner.box(0, y + 0.481, -v - 0.39, w * 2 - 0.338, 0.974, 0.638, c)
  inner.box(0, y + 0.975, -v - 0.388, 2 * w - 0.259, 0.1, 0.921, eggshell)
  light.box(0, y + 0.172, -v - 0.046, w * 2 - 0.39, 0.112, 0.07, aluminium)
  light.box(0, y + 1.53, -v - 0.151, 2 * w - 0.21, 0.067, 0.123, silver)
  clear.box(0, y + 1.31, -v - 0.147, w * 2 - 0.35, 0.587, 0.038, 0x76ece4)
  light.box(0, y + 2.119, -d + 0.873, w * 2 - 0.129, 0.173, 0.732, aluminium)
  for (let j = 0; j < menu.length; j++) {
    const x = (j - menu.length / 2 + 0.5) * step
    const signColor = civic
      ? '#ffe0aa'
      : north
        ? '#ffcf64'
        : ['#e8e5b4', '#ef7958', '#81dbba', '#fce7aa', '#a7d2ff'][j % 5]
    inner.box(x, y + ceil + 0.239, -v + 0.121, step - 0.117, 0.685, 0.236, c)
    tag(menu[j], x, y + ceil + 0.232, v - 0.241, step * 0.773, 0.641, { color: signColor })
    inner.box(x + step * 0.5 - 0.213, y + 1.412, -v - 0.233, 0.299, 2.811, 0.405, eggshell)
    glow.box(x, y + ceil - 0.046, -v - 0.358, step - 0.53, 0.076, 0.325, 0xffefc9)
    for (let i = 0; i < 5; i++) {
      const u = x + step * (i - 2) * 0.159
      small.box(u, y + 1.047, -v - 0.536, step * 0.151, 0.108, 0.449, silver)
      small.box(
        u,
        y + 1.102,
        -v - 0.544,
        step * 0.138,
        0.026,
        0.388,
        [0xb7783c, 0x66913b, 0xeaa543, 0xefdfc2, 0x8d4832][(j + i) % 5]
      )
    }
    small.box(x - 0.346 * step, y + 1.191, -v + 0.031, 0.342, 0.302, 0.088, slate)
    glow.box(x - 0.346 * step, y + 1.193, -v + 0.083, 0.282, 0.18, 0.025, 0x93f6d2)
    blind.box(x, y + 1.762, -d + 0.289, step - 0.64, 1.636, 0.326, 0x5f736d)
    for (const s of [-1, 1]) {
      light.box(x + step * 0.272 * s, y + 1.341, -v - 0.15, 0.046, 0.656, 0.059, aluminium)
      small.cyl(x + s * 0.596, y + 1.011, -v - 1.114, 0.334, 0.279, 0.33, 0x818482, 12)
    }
  }
  const z = d - 4.06
  inner.box(0, y + ceil + 0.112, -z, 5.189, 0.719, 0.181, green)
  tag(m.names[k], 0, y + ceil + 0.112, z - 0.093, 4.89, 0.641, {
    sub: k ? '2F   /   DINING' : '1F   /   DINING',
  })
  for (const s of [-1, 1]) {
    const ht = h - ceil - 0.73
    light.box(2.106 * s, y + ceil + 0.471 + ht * 0.5, -z, 0.041, ht + 0.049, 0.052, aluminium)
    const u = s * (w - 0.16),
      p = d * 0.444
    inner.box(u, y + 1.886, -p, 0.134, 1.386, 4.398, 0x957751)
    tag(
      s > 0 ? '文明用餐' : '珍惜粮食',
      u - s * 0.069,
      y + 1.889,
      p,
      4.17,
      1.24,
      { back: '#ebe4c9', color: '#314942', border: '#a58756' },
      (-s * PI) / 2
    )
  }
}

export function dining(kit, q) {
  const m = tablesAt.find((b) => b.q.id === q.id)
  if (!m) return
  const b = batches(kit, m)
  entrance(m, b)
  levels(m, b)
  for (let k = 0; k < 2; k++) {
    diningRoom(m, b, k)
    counters(m, b, k)
  }
  commons(kit, m, b)
  b.commit()
}
