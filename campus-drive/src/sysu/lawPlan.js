// The municipal plan wraps the two narrow wings of 筱园2号 and its
// separate east volume in one outline. Keep their common wall open at
// grade, with the simulated moot court in the wide, double-height bay.
import { tiers, wallFrame, mapSeats } from './hallPlan.js'
const { abs, PI } = Math
export const courtFrame = wallFrame(1388478341, 6)
export const lawFrame = wallFrame(1388478342)
const C = courtFrame,
  L = lawFrame
const mid = 10.078
export const moot = tiers(C, {
  start: -8.19,
  mid,
  run: 1.221,
  rise: 0.157,
  side: Array(14).fill(9),
  space: 0.686,
  aisle: 1.032,
  finish: 13.171,
  colour: '#376687',
})
const rear = moot.end + 1.866
const left = [...C.local(...L.at(0, -23.97))]
export const lawBend = left
const world = L.point,
  point = C.point
const centre = [0, 23.631]
const front = -10.34
export const lawPaths = [
  [
    [...L.building.entry.foot.slice(0, 2), 0],
    world(0, -0.876),
    world(0, 1.314),
    world(0, 5.173),
    world(0, 7.582),
    world(0, 10.797),
    world(0, 19.863),
    world(0, 23.97),
    point(63.047, 23.631),
    point(36.371, 23.631),
    point(25.441, 23.631),
    point(7.313, 23.631),
    point(...centre),
    point(0, 20.754),
    point(0, 18.989),
    point(front, 18.989),
    point(front, mid),
    point(moot.start, mid),
    point(moot.end, mid, moot.top),
    point(rear, mid, moot.top),
  ],
  [point(front, mid), point(front, 1.683), point(10.211, 1.683)],
]
const alias = '法学院 法学 南学院楼 筱园2号A座 '
function place(name, [x, z, alt], angle, note = '') {
  return { name, x, z, angle, alt, floor: 1, building: L.building.name, alias: alias + note }
}
export const lawRooms = [
  place('法学院门厅', world(0, 5.173), L.angle, '入口'),
  place('法学院长廊', point(36.371, 23.631), C.angle - PI / 2, '模拟法庭通道'),
  place('A101 模拟法庭', point(front, mid), moot.azimuth, 'A101模拟法庭 模拟庭审'),
  place('模拟法庭后排', point(rear, mid, moot.top), moot.azimuth, 'A101 阶梯教室 旁听席'),
]

function inGallery(u, d, r) {
  if (u < -1.901 + r || u > 69.085 - r || d < 20.997 + r || d > 26.32 - r) return false
  // The diagonal gallery overlaps this end of the passage.
  return u < 65.063 || d > 21.883 + r
}
function passage(x, z, r) {
  const [t, v] = L.local(x, z)
  if (t < -6.973 || t > 6.973 || v < -1.31 || v > 26.24) return 0
  if (v < 0.59 + r) return abs(t) <= 2.522 - r ? 1 : 0
  if (t > 2.801 && t < 6.019 && v > 6.819 + r && v < 8.929 - r) return 1
  if (v < 8.929 - r) {
    if (abs(t) > 5.519 - r) return -1
    if (abs(t) > 4.684 - r && v > 2.271 - r && v < 7.19 + r) return -1
    return 1
  }
  if (abs(t) < 2.302 - r && v < 25.526 - r) return 2
  return -1
}
function room(u, d, r, y) {
  if (d > 20.167 - r) {
    if (abs(u) < 1.858 - r && d < 24.231) return 0
    return null
  }
  if (u < -19.37 + r || u > 14.691 - r || d < 0.631 + r) return null
  if (u < -12.111 + r && abs(d - mid) < 7.372 + r) return null
  return moot.sample(u, d, r, y)
}
function interior(x, z, r, y) {
  if (x < -691 || x > -577 || z < -3705 || z > -3669) return
  const [u, d] = C.local(x, z)
  if (inGallery(u, d, r)) return 0
  if (u > -20.61 && u < 15.659 && d > -0.331 && d < 20.911) return room(u, d, r, y)
  if (abs(u) < 2.553 && d > 20.243 && d < 26.19) return room(u, d, r, y)
  const a = passage(x, z, r)
  if (a > 0) return 0
  if (a < 0 || (u >= 1.781 && u < 69.51 && d > 19.716 && d < 27.311)) return null
}
export function lawFloor(x, z, alt) {
  const h = interior(x, z, 0.296)
  return h == null ? h : abs(h - alt) < 0.31 ? h : null
}
export function lawObstruction(x, z, y) {
  if (y > 5.77 && x < -629 && z > -3682.164) return false
  if (y > 9.108 || x < -691 || x > -577 || z < -3705 || z > -3669) return false
  const n = interior(x, z, 0.146, y)
  if (n === undefined) return false
  if (n === null || n > y - 0.134) return true
  const [u, d] = C.local(x, z)
  const [t, v] = L.local(x, z)
  if (u < 15.275 && d < 20.119) return y > 8.183
  if (abs(u) < 2.28 && abs(d - 20.59) < 0.618 && y > 3.139) return true
  if (abs(t) < 5.823 && v < 8.43) return (v < 0.656 && y > 3.27) || (v >= 0.656 && y > 7.388)
  return y > 3.592
}
export function lawName(x, z, y) {
  if (x < -691 || x > -577 || z < -3705 || z > -3669 || y > 8.462) return
  const [u, d] = C.local(x, z)
  if (u < 15.251 && d > 0.16 && d < 20.492 && u > -20.098) return '法学院 · A101 模拟法庭'
  if (inGallery(u, d, -0.47)) return '法学院长廊'
  const a = passage(x, z, 0)
  if (a > 0) return a === 1 ? '法学院门厅' : '法学院长廊'
}
export function mapCourt(c, area) {
  c.save()
  c.translate(L.X, L.Z)
  c.rotate(L.angle)
  c.scale(1, -1)
  area(-5.596, 0.091, 11.192, 9.378)
  area(-2.544, -1.08, 5.088, 26.031)
  c.restore()
  c.save()
  c.translate(C.X, C.Z)
  c.rotate(C.angle)
  c.scale(1, -1)
  area(-1.979, 20.866, 70.347, 5.611)
  area(-1.86, 18.991, 3.718, 4.843)
  area(-19.37, 0.563, 34.189, 19.966)
  area(-19.37, mid - 7.345, 7.158, 14.69, '#bd9974')
  mapSeats(c, moot)
  c.restore()
}
