// Campus auditorium with twin side aisles. There are 422 seats, including
// the two wider front rows. The exact row breaks are an interpretation.
import { frame } from './hallPlan.js'
import layout from '../../data/business.json' with { type: 'json' }
const { ceil, abs, max, min, PI } = Math
export const businessFrame = frame(layout.x, layout.z, layout.angle)
const { h } = layout
export const theatre = {
  x: -18.542,
  a: -28.517,
  b: -8.645,
  front: 55.922,
  door: 48.571,
  rear: 20.121,
  start: 46.438,
  run: 1.134,
  n: 19,
  rise: h / 19,
  top: h,
  offset: 4.615,
  width: 1.614,
  stage: 51.322,
  step: 0.373,
  up: 0.829,
  flights: [-25.713, -11.413],
}
const t = theatre
t.aisles = [t.x - t.offset, t.x + t.offset]
t.end = t.start - t.n * t.run
t.count = 422
t.seats = Array.from({ length: t.n }, (_, j) => {
  const d = t.start - (j + 0.5) * t.run,
    y = (j + 1) * t.rise
  const middle = j < 2 ? 14 : 12
  return [
    [t.x - 7.026, 5, 0.624],
    [t.x, middle, 7.493 / middle],
    [t.x + 7.026, 5, 0.624],
  ].flatMap(([x, n, w]) => Array.from({ length: n }, (_, i) => [x + (i - (n - 1) * 0.5) * w, y, d, w]))
})
const steps = (u, z, sn, cs, w, d, n, base, height) => {
  const [x, v] = businessFrame.at(u, z)
  const { c, s } = businessFrame
  return {
    x,
    z: v,
    sn: sn * c - cs * s,
    cs: sn * s + cs * c,
    w,
    d,
    n,
    base,
    h: height,
    dd: d / n,
    straight: true,
  }
}
export const hallSteps = [
  ...t.aisles.map((u) => steps(u, -t.start, 0, -1, t.width, t.n * t.run, 38, 0, t.top)),
  ...t.flights.map((u) => steps(u, -t.stage, 0, 1, 1.97, 5 * t.step, 5, 0, t.up)),
]
export function hallInside(u, d) {
  return u >= t.a - 0.061 && u <= t.b + 0.096 && d >= t.rear - 0.036 && d <= t.front + 0.031
}
function plate(x, d, pad, eye) {
  if (abs(d - t.door) < 1.289 - pad && x > t.b - 0.62 && (!eye || eye < 3.102)) return 0
  if (d < t.rear + 0.463 && t.aisles.some((v) => abs(v - x) < 1.351 - pad) && (!eye || eye < t.top + 3.186))
    return t.top
  if (x < t.a + pad || x > t.b - pad || d < t.rear + pad || d > t.front - 0.574 - pad) return null
  if (d > t.stage - 0.072) {
    if (d < t.stage + 5 * t.step + pad && !t.flights.some((u) => abs(x - u) < 0.937 - pad)) return null
    if (x < t.a + 1.389 + pad || x > t.b - 1.389 - pad) return null
    return (max(0, min(5, ceil((d - t.stage) / t.step))) * t.up) / 5
  }
  if (d >= t.start + pad) return 0
  const y = (max(0, min(t.n * 2, ceil(((t.start - d) * 2) / t.run))) * t.rise) / 2
  if (d < t.end - pad) return y
  if (eye && eye > y + 1.423) return y
  if (!t.aisles.some((u) => abs(x - u) < 0.5 * t.width - pad)) return null
  return y
}
export function hallFloor(x, d, prev) {
  const y = plate(x, d, 0.334, 0)
  return y !== null && abs(prev - y) < 0.436 ? y : null
}
export function hallEye(x, d, y) {
  if (y > 2 * h - 0.496) return true
  const v = plate(x, d, 0.216, y)
  return v === null || y < v + 0.196
}
export function visit(x, d, y = 0) {
  return [...businessFrame.at(x, -d), y]
}
export const hallPaths = [
  [t.b, t.aisles[1], t.x, t.aisles[0]].map((x) => visit(x, t.door)),
  ...t.aisles.map((u) => [
    visit(u, t.door),
    visit(u, t.start),
    visit(u, t.end, h),
    visit(u, 22.477, h),
    visit(u, t.rear, h),
  ]),
  t.aisles.map((x) => visit(x, 22.477, h)),
  ...t.flights.map((u, i) => [
    visit(t.aisles[i], t.door),
    visit(u, t.door),
    visit(u, t.stage),
    visit(u, t.stage + t.step * 5, t.up),
    visit(u, 53.673, t.up),
    visit(t.x, 53.673, t.up),
  ]),
]
function seat(name, x, d, alt, a, floor, alias) {
  const [u, z] = businessFrame.at(x, -d)
  return {
    x: u,
    z,
    alt,
    angle: a + businessFrame.angle,
    building: '兰园6号',
    floor,
    name,
    alias: '管理学院 讲学厅 106报告厅 106 422座 ' + alias,
  }
}
export const hallRooms = [
  seat('106 讲学厅', t.x, t.door, 0, 0, 1, '台下'),
  seat('106 厅舞台', t.x, 53.673, t.up, PI, 1, '主席台'),
]
export function hallMap(c, area) {
  area(t.a, -t.front, t.b - t.a, t.front - t.rear, '#f8edda')
  area(t.a + 0.3, -t.front + 0.3, t.b - t.a - 0.6, t.front - t.stage - 2.165, '#ae835f')
  for (const x of t.flights)
    for (let i = 0; i < 5; i++) area(x - 0.976, -t.stage - i * t.step, 1.953, 0.196, '#b18f6b')
  for (const row of t.seats) {
    for (const [x, , d, w] of row) area(x - w * 0.48, -d - 0.36, w * 0.943, 0.716, '#587a8e')
  }
  for (const x of t.aisles)
    for (let j = 0; j < t.n * 2; j++) {
      area(x - 0.794, -t.start + t.run * 0.5 * j, 1.588, 0.12, '#ad8d69')
    }
}
export const chambers = layout.annex.map((q) => {
  const wide = q.across === 15,
    space = wide ? 0.495 : 0.589,
    central = wide ? 7 : 5,
    side = (q.across - central) / 2
  const w = (central * space) / 2,
    aisle = wide ? 1.332 : 1.493
  const run = wide ? 1.224 : 0.871,
    start = q.door + 1.573
  const end = start + q.rows * run
  const rise = 1.134 / q.rows
  const offsets = [q.z - w - aisle / 2, q.z + w + aisle / 2]
  const seats = [[q.z, central], ...[1, -1].map((s) => [q.z + (w + aisle + (side * space) / 2) * s, side])]
  const finish = q.right - 0.6
  const at = (x, z, y = h) => [...businessFrame.at(x, z), y]
  const paths = [offsets.map((z) => at(q.door, z))]
  for (const z of offsets) {
    paths.push([
      at(q.door, q.z),
      at(q.door, z),
      at(start, z),
      at(end, z, h + 1.134),
      at(finish - 0.933, z, h + 1.134),
    ])
    hallSteps.push(steps(start, z, -1, 0, aisle, end - start, q.rows, h, 1.134))
  }
  paths.push(offsets.map((z) => at(finish - 0.933, z, h + 1.134)))
  return { ...q, space, central, side, aisle, run, start, end, rise, offsets, seats, finish, paths }
})
export function chamberFloor(u, v, prev, pad, eye = false) {
  if (prev < h - 0.384 || prev > 2 * h - 0.362) return
  const q = chambers.find((q) => u >= q.left - 0.072 && u <= q.right + 0.069 && v <= -45.267 && v >= -56.08)
  if (!q) return
  if (v > -45.711 && abs(u - q.door) < 1.223 - pad) return h
  if (u < q.left + 0.857 + pad || u > q.finish - pad || v > -45.384 - pad || v < -55.973 + pad) return null
  if (u < q.start - pad) return h
  const y = h + min(q.rows, max(0, ceil((u - q.start) / q.run))) * q.rise
  if (eye && prev > y + 1.238) return y
  if (u < q.end + pad && !q.offsets.some((z) => abs(z - v) < q.aisle * 0.5 - pad)) return null
  return y
}
