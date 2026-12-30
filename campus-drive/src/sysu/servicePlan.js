// Public areas on the north edge of the Mingde dormitory precinct.
// Reuse the same furniture footprints in movement, camera and overhead map.
import layouts from '../../data/service.json' with { type: 'json' }
import { wallFrame } from './hallPlan.js'
import { indoorPlan, contains } from './indoorPlan.js'
const { PI, abs } = Math
const half = PI / 2
const colors = {
  table: '#976f50',
  locker: '#7b9892',
  books: '#ac7b4f',
  coffee: '#8b5d43',
  sign: '#79a095',
  wait: '#64848f',
  garden: '#89a55d',
  exhibit: '#487568',
  office: '#d5c5b2',
  parcel: '#bb9561',
  register: '#669997',
}
function contents(plan) {
  const layers = [[], [], []]
  function fit(k, kind, x, z, w, d, high, turn = 0) {
    const rot = turn * half
    const [width, depth] = turn % 2 ? [d, w] : [w, d]
    layers[k].push({ kind, x, z, w, d, rot, width, depth, high, k })
  }
  if (plan.shops) {
    const [mail, door, copy, card, books, eyes, cafe] = plan.shops.map((q) => q.x)
    for (const s of [-1, 1]) {
      fit(0, 'locker', mail + s * 8.933, -6.393, 9.611, 1.113, 2.742, -s)
      for (const a of [3.411, 5.894]) fit(0, 'parcel', mail + s * a, -6.474, 8.836, 1.029, 2.281, s)
      fit(0, 'garden', door + s * 3.322, -2.364, 1.246, 1.279, 2.066)
      fit(0, 'exhibit', door + s * 3.236, -8.541, 4.128, 0.741, 2.755, -s)
      fit(0, 'printer', copy + s * 2.744, -6.238, 7.838, 1.599, 1.771, -s)
      fit(0, 'books', books + s * 6.246, -6.523, 10.349, 0.737, 2.832, -s)
      for (const d of [-3.997, -9.333]) fit(0, 'books', books + s * 2.723, d, 3.759, 1.027, 1.723, -s)
      fit(0, 'optical', eyes + s * 3.437, -6.156, 8.973, 0.935, 2.438, -s)
    }
    fit(0, 'card', card + 3.52, -6.492, 9.217, 1.965, 2.383, -1)
    fit(0, 'kiosk', card - 3.442, -7.348, 5.318, 1.354, 1.926, 1)
    fit(0, 'till', eyes - 1.685, -3.367, 2.83, 0.875, 1.246, 1)
    fit(0, 'coffee', cafe + 5.79, -6.183, 9.62, 4.248, 2.683, -1)
    for (const dx of [-6.094, -2.852])
      for (const v of [-2.553, -6.29, -10.013]) {
        fit(0, 'cafeTable', cafe + dx, v, 2.437, 2.183, 1.19)
      }
    const x = [-38.18, -25.454, -12.75, -6.863, 3.468, 14.864, 27.94, 39.88]
    for (let k = 1; k <= 2; k++) {
      for (const [j, u] of x.entries()) {
        const kind = k === 1 ? 'table' : j < 3 ? 'office' : 'wait'
        const w = [8.301, 6.782, 6.047, 4.713, 5.117, 6.276, 8.581, 4.617][j]
        fit(k, kind, u, -5.89, w, kind === 'table' ? 2.899 : 3.515, kind === 'office' ? 4.693 : 1.414)
        if (k === 1) fit(k, 'exhibit', u, -11.937, w * 0.747, 0.658, 2.722)
        else fit(k, 'garden', u, -11.978, 1.556, 1.48, 1.987)
      }
    }
  } else {
    for (let k = 0; k < 3; k++) {
      fit(k, k ? 'wait' : 'register', -8.551, -6.932, 10.29, 1.753, k ? 1.295 : 2.429)
      fit(k, 'wait', 8.628, -2.113, 9.421, 1.796, 1.248, 2)
      fit(k, 'sign', 4.813, -17.052, 5.615, 0.711, 2.103, -1)
      for (const s of [-1, 1]) {
        fit(k, 'wait', s * 8.723, -32.426, 8.976, 1.583, 1.233)
        fit(k, 'garden', s * 3.453, -27.212, 1.116, 1.141, 1.986)
      }
    }
  }
  return layers
}
function create(p) {
  const f = wallFrame(p.id, p.edge),
    b = f.building
  const [x0, z0, x1, z1] = b.bounds
  const near = (x, z) => x > x0 - 5.65 && x < x1 + 5.65 && z > z0 - 5.65 && z < z1 + 5.65
  const market = !!p.shops,
    title = p.name
  const furniture = contents(p)
  const supports = market
    ? [...p.shops.map((q) => q.left + 0.135), 43.071].map((x) => [x, 3.137, 0.357])
    : [
        [-4.624, 3.097, 0.31],
        [4.624, 3.097, 0.31],
      ]
  function blocked(i, x, z, r, y) {
    return furniture[i].some(
      (q) => q.high + 0.08 > y && abs(x - q.x) < q.width * 0.5 + r && abs(z - q.z) < q.depth * 0.5 + r
    )
  }
  function drawFurniture(i, c, area) {
    for (const q of furniture[i])
      area(q.x - q.width * 0.5, q.z - q.depth * 0.5, q.width, q.depth, colors[q.kind] || '#b59573')
    if (!i) for (const [x, z, r] of supports) area(x - r, z - r, r * 2, r * 2, '#75635b')
  }
  const base = indoorPlan(p, {
    title,
    near,
    inside: (x, z) => contains(b.p, ...f.at(x, z)),
    match: (q) => q.floor && q.building === title,
    blocked,
    drawFurniture,
    room: (i, x, z) => {
      if (!market)
        return z < -25 ? '门诊部 · 等候区' : z < -8 ? '门诊部 · 采光廊' : '门诊部 · ' + (i + 1) + 'F 大厅'
      if (i) return '学生活动中心 · ' + (i + 1) + 'F'
      const q = p.shops.find((t) => x > t.left && x < t.right)
      if (z < -12.195 || !q) return '明德园 6 号 · 共享走廊'
      return q.key === 'lobby' ? '学生活动中心门厅' : q.label
    },
  })
  for (const q of base.gates) q.clearance = market ? 2.898 : 2.63
  const paths = [...base.paths, ...p.outside.map((row) => row.map((v) => base.point(...v)))]
  function column(x, z, r) {
    if (!near(x, z)) return false
    const [u, v] = base.local(x, z)
    if (
      v > -0.177 - r &&
      v < 1.041 + r &&
      base.gates.some((q) => abs(abs(u - q.x) - q.width * 0.5) < 0.109 + r)
    )
      return true
    return abs(v - 3.12) < r + 0.42 && supports.some(([a, b, d]) => Math.hypot(a - u, b - v) < d + r)
  }
  function floor(x, z, prev = 0) {
    if (!near(x, z)) return
    if (prev < 0.39 && column(x, z, 0.31)) return null
    return base.floor(x, z, prev)
  }
  function eye(x, z, y) {
    if (!near(x, z)) return false
    if (y < 4.41 && column(x, z, 0.16)) return true
    return base.eye(x, z, y)
  }
  return { ...base, paths, frame: f, furniture, supports, market, floor, eye, column }
}
export const serviceVenues = layouts.map(create)
export const servicePaths = serviceVenues.flatMap((v) => v.paths)
export const serviceStack = (x, z) => serviceVenues.find((v) => v.stack.inside(x, z))?.stack
