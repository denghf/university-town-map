// B103 is a ground-floor lecture room in the Environment building.
// Room dimensions and the two connected circulation loops are illustrative.
import { wallFrame } from './hallPlan.js'
const { PI, abs } = Math
export const env = wallFrame(1388507280, 25)
const { point, building, angle } = env
export const panel = { entry: 4.482, door: 10.937, mid: 4.46, low: -3.244, high: 12.763, back: 23.248 }
const b = panel
export const seats = { n: 9, left: 10.979, step: 1.154, side: 7, seat: 0.694, aisle: 1.163 }
const front = 9.486,
  far = 22.047,
  aisle = 11.028,
  near = -2.164
export const envPaths = [
  [
    [...building.entry.foot.slice(0, 2), 0],
    point(0, -0.759),
    point(0, 2.073),
    point(0, 6.942),
    point(0, b.door),
  ],
  [
    point(0, b.door),
    point(b.entry, b.door),
    point(front, b.door),
    point(front, b.mid),
    point(18.112, b.mid),
    point(far, b.mid),
  ],
  [
    point(front, b.mid),
    point(front, near),
    point(far, near),
    point(far, b.mid),
    point(far, aisle),
    point(front, b.door),
  ],
]
function place(name, u, d, a, alias) {
  const [x, z] = point(u, d)
  return {
    x,
    z,
    alt: 0,
    floor: 1,
    angle: angle + a,
    name,
    building: building.name,
    alias: '樱园2号 环境科学与工程学院 环科 环境大楼 ' + alias,
  }
}
export const envRooms = [
  place('环境学院门厅', 0, 6.942, 0.769, '环境学院'),
  place('B103 讲学厅', 18.112, b.mid, -PI / 2, '报告厅 学术报告 B103报告厅'),
]
function coordinates(x, z) {
  if (abs(x - env.X) > 24 || abs(z - env.Z) > 14) return
  const [u, d] = env.local(x, z)
  if (u > -5.069 && u < 23.69 && d > -3.871 && d < 13.42) return [u, d]
}
function sample(u, d, pad, eye) {
  if (u > 22.741 && abs(d - 11.028) < 1.129 - pad && (!eye || eye < 3.114)) return 0
  if (u < b.entry - 0.36) {
    if (d < -0.41) return abs(u) < 2.581 ? 0 : undefined
    if (d < 0.412) return abs(u) <= 2.157 - pad && (!eye || eye < 3.041) ? 0 : null
    if (u < -4.227 + pad || d > b.high - pad) return null
    if (d > 8.331 - pad && u < -3.383 + pad && (!eye || eye < 2.71)) return null
    return 0
  }
  if (d < b.low + pad || d > b.high - pad || u > b.back - pad) return null
  if (abs(u - b.entry) < 0.246 + pad) {
    if (abs(d - b.door) > 1.151 - pad || eye > 3.192) return null
  }
  if (u < 5.306 + pad && abs(d - b.door) > 1.165 - pad) return null
  if (u < 7.972 + pad && abs(d - b.mid) < 4.376 + pad && (!eye || eye < 1.833)) return null
  if (u >= seats.left - 0.272 - pad && u < seats.left + seats.step * (seats.n - 1) + 0.561 + pad) {
    const k = abs(d - b.mid)
    if (
      k > seats.aisle - pad &&
      k < seats.aisle + seats.side * seats.seat + pad + 0.13 &&
      (!eye || eye < 1.307)
    )
      return null
  }
  return 0
}
export function envFloor(x, z, h) {
  const q = coordinates(x, z)
  if (!q) return
  const v = sample(...q, 0.267)
  return v === 0 && abs(h) > 0.446 ? null : v
}
export function envName(x, z, h) {
  const p = coordinates(x, z)
  if (!p || h > 4.294 || (p[0] < b.entry && p[1] < 0.113)) return
  return p[0] > b.entry ? '环境学院 · B103' : '环境学院 · 门厅'
}
export function envEye(x, z, h) {
  const p = coordinates(x, z)
  if (!p || h > 5) return false
  if (p[1] > 0.107 && h > 4.132) return true
  return sample(...p, 0.098, h) === null
}
export function envMap(c, area, level) {
  if (level !== 1) return
  c.save()
  c.translate(env.X, env.Z)
  c.rotate(env.angle)
  c.scale(1, -1)
  area(-4.372, 0.13, 8.86, 12.703)
  area(-2.12, -0.47, 4.24, 1.941)
  area(5.166, b.low, b.back - 5.166, b.high - b.low)
  area(4.134, b.door - 1.123, 1.249, 2.246)
  area(5.167, b.mid - 4.237, 2.626, 8.474, '#b16b43')
  for (let i = 0; i < seats.n; i++) {
    const x = seats.left + seats.step * i
    for (const s of [-1, 1]) {
      const d = b.mid + s * seats.aisle
      const w = seats.side * seats.seat
      area(x - 0.173, d + (s < 0 ? -w : 0), 0.722, w, '#887464')
    }
  }
  c.restore()
}
