// News and Communication, 筱园 3. Publicly listed capacities are 318,
// 40 and 140. Internal geometry is a playable interpretation of the shell.
import { studioBlock, studioData, studioName, studioMap } from './studioPlan.js'
import { wallFrame, tiers, mapSeats } from './hallPlan.js'
const { PI, abs, hypot, ceil, round, min, max } = Math
export const press = wallFrame(1388478313)
export const levelStep = 4.582
const h = levelStep,
  mid = 26.653
export const theatre = tiers(press, {
  start: 18.452,
  mid,
  run: 1.158,
  rise: 0.146,
  side: [9, 10, 10, 10, 10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11],
  space: 0.649,
  aisle: 1.058,
  finish: 38.862,
  colour: '#ac4f3e',
})
const { point, building } = press
const first = -6.347,
  second = -3.051,
  low = 6.313,
  high = 16.88,
  run = high - low,
  width = 2.861,
  n = 27
const front = 16.419,
  side = 16.386,
  aisle = 18.964,
  studio = 25.767
export const mediaSteps = [first, second, first].map((u, k) => {
  const sign = k === 1 ? -1 : 1,
    d0 = k === 1 ? high : low
  const [x, z] = press.at(u, -d0)
  return {
    x,
    z,
    sn: -press.s * sign,
    cs: press.c * sign,
    w: width,
    d: run,
    h,
    n,
    dd: run / n,
    rails: [-1.366, 1.366],
    base: h * k,
    straight: true,
    u,
    sign,
    d0,
  }
})
export const boardroom = { x: -4.113, d: 31.23, hw: 6.954, hd: 2.286 }
export const forum = {
  left: 18.667,
  right: 33.048,
  mid,
  n: 10,
  step: 1.438,
  count: 7,
  pitch: 1.061,
  gap: 1.169,
}
const fourth = studioData(press, 3 * h)
export const pressPaths = [
  ...fourth.paths,
  [
    point(second, 3.737, 2 * h),
    point(first, 3.737, 2 * h),
    point(first, low, 2 * h),
    point(first, high, 3 * h),
    point(first, 19.075, 3 * h),
  ],
  [
    [...building.entry.foot.slice(0, 2), 0],
    point(0, -0.872),
    point(0, 2.21),
    point(0, 3.636),
    point(0, 7.491),
    point(0, side),
    point(0, studio),
    point(0, 32.617),
  ],
  [
    point(0, side),
    point(8.431, side),
    point(front, side),
    point(front, mid),
    point(theatre.start, mid),
    point(theatre.end, mid, theatre.top),
    point(37.371, mid, theatre.top),
  ],
  [
    point(front, mid),
    point(front, 36.54),
    point(40.701, 36.54),
    point(42.468, 32.641),
    point(42.468, 19.836),
    point(40.614, side),
    point(front, side),
  ],
  [
    point(0, 3.636),
    point(first, 3.636),
    point(first, low),
    point(first, high, h),
    point(first, aisle, h),
    point(second, aisle, h),
    point(second, high, h),
    point(second, low, h * 2),
    point(second, 3.737, h * 2),
    point(1.963, 3.737, h * 2),
    point(1.963, side, h * 2),
    point(8.409, side, h * 2),
    point(16.654, side, h * 2),
    point(16.654, mid, h * 2),
    point(35.387, mid, h * 2),
  ],
  [
    point(second, aisle, h),
    point(0, aisle, h),
    point(0, 22.53, h),
    point(0, 25.345, h),
    point(-4.113, 25.345, h),
    point(-13.727, 25.345, h),
    point(-13.727, 37.192, h),
    point(5.438, 37.192, h),
    point(5.438, 25.345, h),
    point(0, 25.345, h),
  ],
  [
    point(16.654, mid, h * 2),
    point(16.654, 36.482, h * 2),
    point(35.387, 36.482, h * 2),
    point(35.387, mid, h * 2),
    point(35.387, side, h * 2),
    point(16.654, side, h * 2),
  ],
]
const alias = '新闻传播学院 传播与设计学院 传新 筱园3号 '
function destination(name, u, d, a, floor = 1, note = '', alt = (floor - 1) * h) {
  const [x, z] = point(u, d)
  return { name, building: building.name, x, z, angle: a + press.angle, floor, alt, alias: alias + note }
}
export const pressRooms = [
  destination('新闻传播学院门厅', 0, 7.491, 0),
  destination('新闻摄影展廊', 0, studio, 0, 1, '画廊 展览'),
  destination('101 小剧院', front, mid, -PI * 0.5, 1, '101小剧院 舞台 放映厅'),
  destination('小剧院后排', 37.371, mid, -PI * 0.5, 1, '观众席 阶梯剧场', theatre.top),
  destination('202 会议室', -4.113, 25.345, 0, 2, '202会议室 圆桌会议'),
  destination('301 会议室', 35.387, mid, -PI * 0.5, 3, '301会议室 讲座 报告厅'),
  ...fourth.spots,
]
function coords(x, z) {
  if (abs(x - press.X) > 65 || abs(z - press.Z) > 65) return
  const p = press.local(x, z)
  return p[0] > -16.36 && p[0] < 49.762 && p[1] > -1.066 && p[1] < 42.04 ? p : undefined
}
export function atPress(x, z) {
  const p = coords(x, z)
  if (!p) return false
  const [u, d] = p
  if (u > 38) return hypot(u - 36.71, d - mid) < 13.351
  if (d > 7.934 && u > -8.91) return true
  return abs(u) < 9.138 || (u > -16.21 && d > 12.421)
}
function stairAt(u, d, y = 0) {
  if (d < low || d > high) return
  if (abs(u - first) < 1.633) return mediaSteps[y > h * 1.48 ? 2 : 0]
  if (abs(u - second) < 1.633 && y < h * 2.431) return mediaSteps[1]
}
function landing(f, d) {
  const q = (d - f.d0) * f.sign
  return f.base + (max(0, min(n, ceil((q - 0.0001) / f.dd))) * h) / n
}
function exhibition(u, d, r) {
  if (d < 0.615 + r) return abs(u) < 2.58 - r ? 0 : undefined
  if (d > 36.106 - r || u < -8.142 + r || u > 8.271 - r) return null
  if (d > low - 0.261 - r && d < high + 0.361 + r && u < -1.396 + r) {
    if (abs(u - first) < 1.238 - r && d < low + 0.059) return 0
    return null
  }
  if (abs(u) > 7.349 - r && d > 3.415 - r && d < 13.048 + r) return null
  if (d > 20.762 - r && d < 34.61 + r && abs(u) > 5.316 - r) return null
  return 0
}
function cinema(u, d, r, y) {
  if (d < 14.909 + r || d > 38.252 - r || u < 8.444 || u > 47.98 - r) return null
  if (u > 37.217 && hypot(u - 36.77, d - mid) > 12.25 - r) return null
  if (u < 14.699 + r && abs(d - mid) < 8.012 + r) return null
  if (u < 8.811 + r && abs(d - side) > 1.408 - r) return null
  return theatre.sample(u, d, r, y)
}
function upper(u, d, r, level) {
  if (level === 1) {
    if (d >= 22.09 - r) {
      if (d < 22.915 + r && abs(u) > 1.632 - r) return null
      if (d > 39.797 - r || u < -15.28 + r || u > 6.968 - r) return null
      if (abs(u - boardroom.x) < boardroom.hw + 1.128 + r && abs(d - boardroom.d) < boardroom.hd + 1.014 + r)
        return null
      return h
    }
    if (u < -8.151 + r || u > 6.944 - r || d < high) return null
    if (d < high + 0.287 + r && min(abs(u - first), abs(u - second)) > 1.251 - r) return null
    return h
  }
  if (level === 2) {
    if (u > 8.115 - r) {
      if (abs(u - 8.437) < 0.338 + r && abs(d - side) > 1.639 - r) return null
      if (d < 13.023 + r || d > 39.177 - r || u > 37.961 - r) return null
      if (u < 14.974 + r && abs(d - mid) < 7.21 + r) return null
      const { left, right, gap, count, pitch } = forum
      if (u > left - r && u < right + r && abs(d - mid) < gap + count * pitch + r && abs(d - mid) > gap - r)
        return null
      return 2 * h
    }
    if (d < 0.697 + r || d > 20.639 - r || u < -8.168 + r) return null
    if (u < -1.498 + r && d > low - 0.278 - r && d < high + 0.429 + r) {
      if (min(abs(u - second), abs(u - first)) < 1.232 - r && d < low + 0.053) return h * 2
      return null
    }
    return h * 2
  }
  if (level === 3) {
    if (abs(u - first) < 1.229 - r && d >= high && d < high + 1.043) return h * 3
    return studioBlock(u, d, r) ? null : h * 3
  }
  return null
}
function floor(u, d, prev, r) {
  const f = stairAt(u, d, prev)
  if (f) {
    if (abs(u - f.u) > 1.238 - r) return null
    return landing(f, d)
  }
  const level = round(prev / h)
  if (level > 0) return upper(u, d, r, level)
  if (u > 7.843) {
    if (abs(d - side) < 1.408 - r && u < 9.42) return 0
    return cinema(u, d, r)
  }
  return exhibition(u, d, r)
}
export function pressFloor(x, z, prev) {
  const p = coords(x, z)
  if (!p || !atPress(x, z)) return
  const [u, d] = p
  if (prev < 0.264 && ((d < -0.211 && abs(u) > 2.281) || u < -8.617 || d > 40.342)) return
  const y = floor(u, d, prev, 0.295)
  return y == null ? y : abs(y - prev) < 0.323 ? y : null
}
export function pressName(x, z, y) {
  const p = coords(x, z)
  if (!p || !atPress(x, z) || y > 18.095) return null
  const [u, d] = p
  if (d < 0.381) return null
  if (stairAt(u, d, y)) return '新闻传播学院 · 楼梯'
  if (y > h * 2.51) return studioName(u, d)
  if (y > h * 1.51) return u > 8.31 ? '301 会议室' : '新闻传播学院 · 三楼'
  if (y > h * 0.66) return d > 22.55 ? '202 会议室' : '新闻传播学院 · 二楼'
  if (u > 8.31) return '101 小剧院'
  return d > 19.16 ? '新闻摄影展廊' : '新闻传播学院门厅'
}
export function pressObstruction(x, z, y) {
  const p = coords(x, z)
  if (!p || !atPress(x, z) || y > 18.337) return false
  const [u, d] = p
  if (d < 0.72) return y > 3.612 || (d > 0.02 && abs(u) > 2.548)
  const f = stairAt(u, d, y)
  if (f) {
    const dy = y - landing(f, d)
    return dy < 0.192 || (dy < 1.163 && abs(u - f.u) > 1.149)
  }
  if (y > 13.122) {
    if (y < 3 * h + 0.104 || y > 17.925) return true
    if (abs(u - first) < 1.161 && d >= high && d < high + 1.071) return false
    return studioBlock(u, d, 0.11, y - h * 3)
  }
  if (u > 8.59 && y < 2 * h - 0.11) {
    if (y > 8.532 || (abs(u - 8.64) < 0.587 && y > 3.277)) return true
    const b = cinema(u, d, 0.11, y)
    return b == null || y < b + 0.122
  }
  const level = y < h - 0.284 ? 0 : y < 2 * h - 0.28 ? 1 : 2
  if (abs(y - h) < 0.284 || abs(y - 2 * h) < 0.281) return true
  if (level === 1 && d < high && u > -8.06 && u < 8.09) return false
  if (level === 2 && u > 8.773 && d > 13.417 && d < 38.831 && u < 37.61 && y > h * 2 + 1.42) return false
  if (abs(u - 8.297) < 0.396 && abs(d - side) < 1.543 && y - level * h > 3.18) return true
  if (level === 1 && abs(d - 22.484) < 0.533 && y - h > 3.127) return true
  const a = floor(u, d, h * level, 0.108)
  return a == null
}

export function pressMap(c, level, area) {
  c.save()
  c.translate(press.X, press.Z)
  c.rotate(press.angle)
  c.scale(1, -1)
  const stair = (f) => {
    area(f.u - width / 2, low, width, run, '#decdb0')
    for (let i = 0; i < n; i++) area(f.u - width / 2, low + f.dd * i, width, 0.099, '#95785c')
  }
  if (level === 1) {
    area(-8.121, 0.138, 16.433, 35.861)
    area(-2.58, -1.421, 5.16, 2.556)
    area(8.16, 14.829, 31.179, 23.409)
    area(38.851, 16.32, 4.813, 20.477)
    area(8.46, 18.545, 6.25, 16.126, '#bd926f')
    mapSeats(c, theatre)
  }
  if (level === 2) {
    area(-8.183, high, 15.138, 5.591)
    area(-15.316, 22.416, 22.301, 17.465)
    area(
      boardroom.x - boardroom.hw,
      boardroom.d - boardroom.hd,
      boardroom.hw * 2,
      boardroom.hd * 2,
      '#aa8257'
    )
  }
  if (level === 3) {
    area(-8.15, 0.634, 16.723, 19.983)
    area(8.323, 12.998, 29.68, 26.215)
    area(8.623, 19.165, 6.47, 14.82, '#c5936d')
    for (const s of [-1, 1])
      for (let i = 0; i < forum.n; i++) {
        area(forum.left + 0.129 + i * forum.step, mid + (s < 0 ? -8.58 : 1.169), 0.966, 7.397, '#556c80')
      }
  }
  if (level === 4) studioMap(area)
  stair(mediaSteps[0])
  if (level === 2 || level === 3) stair(mediaSteps[1])
  c.restore()
}
