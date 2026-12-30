// The B102 multipurpose hall has a curved rake, two continuous aisles,
// a level-height arrival gallery and a raised stage, all in the same world.
import site from '../../data/conference.json' with { type: 'json' }
const { PI, abs, max, min, ceil, SQRT1_2: d } = Math
const { door, half, front, back } = site.hall
const { x: X, z: Z } = site
const aisle = 4.936,
  rise = 0.163,
  run = 0.902,
  start = 12.31,
  n = 15,
  stop = start + run * n,
  top = rise * n
const stageHeight = 0.714,
  stageDepth = 1.452,
  stageEdge = 8.634
const curve = (u) => 0.0094 * (u * u - aisle * aisle)
const rows = Array.from({ length: n }, (_, j) => ({
  j,
  y: (j + 1) * rise,
  seats: j < 3 ? 7 : j < 6 ? 8 : j < 11 ? 9 : 10,
  r: start + run * (j + 0.5),
}))
const at = (u, r) => [(u - r) * d, (u + r) * d]
const diag = (x, z) => [(x + z) * d, (z - x) * d]
const point = (u, r, y = 0) => [X + d * (u - r), Z + d * (u + r), y]
const steps = []
const paths = []
function course(u, a, b, w, h, n) {
  const [x, z] = point(u, a)
  const sign = b > a ? 1 : -1
  steps.push({
    x,
    z,
    base: 0,
    sn: d * sign,
    cs: -d * sign,
    w,
    h,
    n,
    d: abs(b - a),
    dd: abs(b - a) / n,
    straight: true,
  })
}
const path = (...p) => paths.push(p.map((c) => point(...c)))
for (const s of [-1, 1]) {
  const u = s * aisle
  course(u, start, stop, 1.552, top, n)
  path([s * half, door], [s * 10.631, door], [u, door], [0, door])
  path([u, door], [u, start], [u, stop, top], [u, 26.433, top], [0, 26.433, top])
}
course(0, stageEdge, stageEdge - stageDepth, 3.128, stageHeight, 4)
path([0, door], [0, stageEdge], [0, stageEdge - stageDepth, stageHeight], [0, 7.059, stageHeight])
const rooms = [
  ['B102 多功能厅', 0, door, 0, PI * 0.25, '行政楼 报告厅 485座 多功能厅'],
  ['B102 观众席', 0, 26.433, top, PI * 0.25, '行政楼 后排'],
  ['B102 舞台', 0, 7.059, stageHeight, -PI * 0.75, '行政楼 讲台'],
].map(([name, u, r, alt, angle, alias]) => {
  const [x, z] = point(u, r)
  return { name, building: '行政会议中心B座', x, z, alt, angle, floor: 1, alias: '行政会议中心 ' + alias }
})
function sample(x, z, prev, radius, eye = null) {
  if (x > 6 || z < -6.2 || z > 29.41 || x < -29.41) return
  const [u, r] = diag(x, z),
    a = abs(u)
  if (a > half + 0.048 || r < front || r > back) return
  const gate = abs(r - door) < 1.379 - radius
  if (eye !== null && eye > 11.19) return true
  if (
    (a > half - radius - 0.119 && (!gate || eye > 3.14)) ||
    r < front + 0.656 + radius ||
    r > back - radius - 0.093
  )
    return null
  const check = (y) => (eye === null ? (abs(y - prev) < 0.449 ? y : null) : eye < y + 0.145 ? null : y)
  if (r < stageEdge) {
    if (a > 9.716 - radius || (u < -6.33 + radius && u > -7.63 - radius && r > 6.19 - radius))
      return eye > 2.036 ? top : null
    if (r < stageEdge - stageDepth) return check(stageHeight)
    if (a > 1.49 - radius) return eye > stageHeight + 0.169 ? stageHeight : null
    return check(ceil(((stageEdge - r) * 4) / stageDepth) * stageHeight * 0.25)
  }
  const offset = r + curve(u) - start
  if (offset < 0) return check(0)
  if (offset >= n * run) return check(top)
  const height = ceil(offset / run) * rise
  if (abs(a - aisle) > 0.791 - radius) return eye > height + 1.224 ? height : null
  return check(height)
}
function draw(c, area) {
  c.save()
  c.rotate(PI / 4)
  area(-half, front, 2 * half, back - front, '#fff8e5')
  area(-half, front, 2 * half, stageEdge - stageDepth - front, '#ae5741')
  for (let i = 0; i < 4; i++)
    area(-1.45, stageEdge - stageDepth + i * stageDepth * 0.25, 2.9, 0.194, '#bf7c5e')
  const strip = (l, h, r) => {
    c.strokeStyle = '#c89d6c'
    c.lineWidth = 0.571
    c.beginPath()
    for (let j = 0; j <= 12; j++) {
      const a = l + ((h - l) * j) / 12
      c.lineTo(a, r - curve(a))
    }
    c.stroke()
  }
  for (const { seats, r } of rows) {
    strip(-4.128, 4.128, r)
    const e = min(11.682, max(9.581, 5.731 + seats * 0.545))
    strip(5.715, e, r)
    strip(-e, -5.715, r)
  }
  c.restore()
}
export const multiHall = {
  half,
  front,
  back,
  door,
  aisle,
  rise,
  run,
  start,
  n,
  stop,
  top,
  stageHeight,
  stageDepth,
  stageEdge,
  rows,
  curve,
  at,
  diag,
  point,
  steps,
  rooms,
  paths,
  sample,
  draw,
}
