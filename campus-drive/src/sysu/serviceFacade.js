// The shops share an uninterrupted, covered public front. The clinic
// wraps a smaller three-sided garden and has a glazed waiting gallery.
import { face } from './pavilion.js'
import { board, openFrame, elevations, rooftop, pinkBrick, paleBrick } from './collegeShell.js'
const { round, max, PI } = Math
const light = 0xffe5bf,
  cream = 0xeee4d3,
  stone = 0xc2b8a2,
  brass = 0xaf8551
const frame = 0x34484c,
  green = 0x174f42,
  iron = 0x4a5153,
  blue = 0x196361
const identities = {
  post: [0x255945, 'CAMPUS POST', 8.416],
  lobby: [0x923f32, 'STUDENT CENTRE', 7.881],
  copy: [0x324b64, 'PRINT', 5.017],
  card: [green, 'CAMPUS CARD', 6.784],
  books: [0x633925, 'BOOKS', 7.916],
  optical: [0x365964, 'OPTICAL', 5.553],
  coffee: [0x694334, 'COFFEE', 7.46],
  clinic: [blue, 'CAMPUS CLINIC', 8.211],
}
function glazing(g, p, k, market, h) {
  const { box, pane } = face(p.x, p.z, -p.a, p.width)
  const W = p.width,
    n = max(1, round(W / (k ? 2.332 : 1.849)))
  const shelf = k ? 1.049 : 0.174
  const bottom = k * h,
    top = bottom + h
  const cap = k ? top - 0.816 : market ? 3.295 : 2.882
  const y = bottom + shelf
  if (k) {
    box(
      market ? g.brick : g.plaster,
      0,
      bottom + 0.442,
      0.062,
      W - 0.016,
      0.899,
      0.475,
      market ? pinkBrick : cream
    )
    box(g.plaster, 0, bottom + 0.969, 0.072, W + 0.019, 0.18, 0.773, cream)
  }
  pane(g.panes, -W / 2, W / 2, y, cap, 0.027, k ? 0x749394 : 0x97b1a1)
  box(g.steel, 0, y - 0.035, 0.042, W, 0.166, 0.269, frame)
  if (!k) box(g.plaster, 0, 0.092, 0.038, W - 0.01, 0.196, 0.228, stone)
  box(g.plaster, 0, top * 0.5 + cap * 0.5, 0.096, W - 0.017, top - cap + 0.02, 0.368, k ? cream : stone)
  box(g.steel, 0, cap - 0.029, 0.081, W - 0.024, 0.189, 0.349, iron)
  box(g.trim, 0, cap - 0.585, 0.047, W + 0.017, 0.069, 0.097, frame)
  box(g.trim, 0, y + (k ? 0.483 : 0.976), 0.059, W - 0.043, 0.044, 0.152, k ? frame : brass)
  for (let j = 0; j <= n; j++) {
    const u = W * (j / n - 0.5) + (j === 0 ? 0.053 : j === n ? -0.053 : 0)
    const odd = k && j % 3 === 1
    box(g.steel, u, (cap + y) * 0.5, 0.018, odd ? 0.145 : 0.078, cap - y + 0.026, 0.246, frame)
    if (k && !odd)
      box(g.trim, u + (W * 0.23) / n, y + (cap - y - 0.619) * 0.5, 0.055, 0.049, cap - y - 0.574, 0.077, iron)
  }
}
function canopy(g, v) {
  const { market, supports } = v
  const { brick, plaster, steel, lamps } = g
  const y = market ? 3.618 : 3.052
  const w = market ? 87.419 : 11.479
  for (const [x, z, r] of supports) {
    const width = r * 1.452
    plaster.box(x, y * 0.499, z, width, y + 0.019, width, cream)
    steel.box(x, 0.287, z, width + 0.094, 0.568, width + 0.089, frame)
    plaster.box(x, y - 0.188, z, width + 0.399, 0.392, width + 0.431, stone)
    for (const s of [-1, 1]) {
      steel.box(x + s * (width * 0.5 - 0.108), y * 0.483, z + width * 0.5, 0.048, y * 0.756, 0.052, brass)
    }
    lamps.box(x, y * 0.611, z + width / 2 + 0.022, 0.131, 0.672, 0.094, light)
  }
  plaster.box(0, y + 0.034, 1.976, w, 0.324, 4.397, cream)
  steel.box(0, y - 0.098, 4.129, w + 0.021, 0.116, 0.183, frame)
  steel.box(0, y + 0.264, 1.923, w + 0.042, 0.208, 4.363, market ? 0x63584b : blue)
  const n = round(w / 2.015)
  for (let j = 0; j < n; j++) {
    const x = ((j + 0.5) * w) / n - w / 2
    steel.box(x, y - 0.141, 1.959, 0.055, 0.088, 4.029, iron)
    if (j % 3 !== 1) lamps.box(x + 0.368, y - 0.154, 1.856, 0.248, 0.11, 1.518, light)
  }
  if (market) {
    brick.box(0, y + 0.688, 0.109, w - 0.732, 0.883, 0.572, pinkBrick)
    plaster.box(0, y + 1.211, 0.148, w - 0.618, 0.221, 0.843, cream)
    plaster.box(0, y + 0.093, 4.179, w + 0.147, 0.167, 0.085, stone)
  }
}
function openShop(g, gate, v, h) {
  const { x, width: w, kind = 'clinic', label } = gate
  const market = v.market
  const f = face(x, 0, 0)
  const { box } = f
  const high = market ? 3.141 : 2.871
  const [paint, sub, size] = identities[kind]
  openFrame(g, f, w, high, -0.121)
  box(g.lobby, 0, (h + high) * 0.5, -0.083, w + 0.068, h - high + 0.044, 0.376, cream)
  for (const sign of [-1, 1]) {
    box(g.trim, (w * 0.5 + 0.106) * sign, high * 0.51, 0.006, 0.138, high + 0.025, 0.299, frame)
    box(g.lobby, (w * 0.5 + 0.099) * sign, 1.582, 0.172, 0.085, 0.439, 0.061, brass)
  }
  const portal = market ? 3.618 : 3.052
  const title = kind === 'lobby' ? '明德园 6 号' : kind === 'clinic' ? '校医院门诊部' : label
  box(g.steel, 0, portal + 0.469, 4.202, size + 0.218, 1.221, 0.217, iron)
  board(g, face(x, 0, 0), title, portal + 0.483, 4.337, size, 1.103, sub, paint)
  for (const s of [-1, 1])
    box(g.lamps, s * size * 0.482, portal + 0.525, 4.399, 0.058, 0.887, 0.049, 0xffdd90)
  box(g.trim, 0, high + 0.152, -0.341, w + 0.128, 0.375, 0.169, paint)
  g.tag(label, x, high + 0.168, -0.428, w - 0.212, 0.338, PI, { color: '#feecc6' })
  if (kind === 'clinic') {
    const x = 6.931
    box(g.lobby, x, portal + 0.618, 0.656, 2.35, 2.365, 0.196, blue)
    for (const w of [0.396, 1.653]) box(g.plaster, x, portal + 0.614, 0.749, w, 2.049 - w, 0.132, cream)
    box(g.trim, x, portal + 0.592, 0.209, 0.569, 1.189, 0.892, iron)
  }
}
function marketFront(g, v, h) {
  const { brick, plaster, steel } = g
  for (const [i, p] of v.layout.shops.entries()) {
    const left = p.left,
      right = p.right,
      x = (left + right) * 0.5,
      width = right - left
    const n = round(width / 3.072)
    brick.box(left + 0.051, g.top * 0.5, 0.089, 0.518, g.top + 0.044, 0.679, pinkBrick)
    plaster.box(left + 0.082, 0.45, 0.078, 0.584, 0.918, 0.861, stone)
    // Deep piers throw alternating shadows over the study lounge.
    for (let j = 0; j < n; j++) {
      const x = left + (width * j) / n
      brick.box(x, 2 * h, 0.416, 0.451, h * 2 - 0.039, 0.862, pinkBrick)
      plaster.box(x - 0.027, 2 * h + 0.033, 0.861, 0.325, h * 2 - 0.204, 0.097, cream)
      for (let k = 1; k <= 2; k++) {
        steel.box(x + (width / n) * 0.5, h * (k + 0.843), 0.554, width / n + 0.013, 0.118, 1.159, iron)
      }
    }
    if (i === 1) {
      brick.box(x, 2 * h + 0.359, 0.812, width - 0.153, 2.244, 0.483, pinkBrick)
      board(
        g,
        face(x, 0, 0),
        '学生活动中心',
        2 * h + 0.311,
        1.101,
        width - 0.374,
        1.667,
        'MINGDE   /   06',
        green
      )
    }
  }
  const x = v.layout.shops.at(-1).right
  brick.box(x - 0.204, g.top * 0.498, 0.477, 0.669, g.top - 0.069, 0.928, pinkBrick)
  for (let i = 1; i <= 2; i++) {
    const y = h * i + 0.04
    plaster.box(0, y, 0.372, 87.334, 0.293, 1.131, cream)
    steel.box(0, y + 0.109, 0.985, 87.369, 0.081, 0.121, brass)
  }
}
export function serviceFacade(g, v) {
  const { layout: p, market } = v
  const { h } = p
  elevations(g, {
    omit: market ? [p.edge] : [p.edge, 3],
    curtainWall: market ? [1] : [0],
    terraces: market ? [0] : [],
    tone: market ? pinkBrick : paleBrick,
  })
  if (market) {
    rooftop(g, -11.44, -19.567, 16.301, 6.31, 1.635)
    rooftop(g, 25.881, -13.378, 11.534, 5.808, 1.236)
  } else rooftop(g, 8.694, -15.886, 6.611, 10.161, 1.228)
  for (const q of v.windows) {
    if (q.key === 'divide') {
      const x = q.x
      g.lobby.box(x, h / 2, q.z, 0.151, h - 0.086, q.width + 0.145, cream)
      g.wood.box(x, 1.031, q.z, 0.216, 2.031, q.width - 0.026, 0xbf905c)
      g.steel.box(x, 2.034, q.z, 0.235, 0.083, q.width - 0.085, brass)
      g.trim.box(x, h * 0.314, 0.058, 0.273, 3.212, 0.368, iron)
      continue
    }
    glazing(g, q, q.level, market, h)
  }
  canopy(g, v)
  if (market) marketFront(g, v, h)
  for (const q of v.gates) openShop(g, q, v, h)
  if (!market) {
    for (const x of [-15.725, -9.624, -4.736, 4.712, 9.557, 15.712]) {
      g.plaster.box(x, g.top * 0.498, 0.193, 0.564, g.top + 0.074, 0.866, cream)
      g.plaster.box(x, 0.503, 0.223, 0.692, 1.022, 0.922, 0x849292)
    }
    for (let j = 1; j < 3; j++) {
      g.steel.box(0, j * h + 0.523, 0.342, 32.227, 0.312, 0.387, blue)
      g.plaster.box(0, j * h + 0.057, 0.197, 32.188, 0.321, 0.887, stone)
    }
    board(g, face(0, 0, 0), '明德园 4 号', g.top - 1.247, 0.834, 6.635, 1.299, null, blue)
    for (const x of [-1.985, 1.985]) g.plaster.box(x, g.top - 1.247, 0.441, 0.166, 0.194, 0.868, stone)
  }
}
