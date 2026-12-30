import {
  library,
  decks,
  rise,
  labels,
  court,
  pages,
  flights,
  stairLo,
  stairHi,
  core,
  libraryRooms,
  libraryPaths,
  titles,
} from './libraryLayout.js'
const { abs, hypot, min, max, round, ceil, floor: down, PI } = Math
const { x: X, z: Z, top, run, steps } = library
const local = (x, z) => [x - X, z - Z]
const nearby = (x, z) => abs(x - X) < 46.5 && z > Z - 15.1 && z < Z + 85.2
const layer = (y) => (y < top / 2 ? 0 : 1 + round((y - top) / rise))
// Include one shoulder radius in the tile index. Runtime collision then
// checks only a few tables, even near the 65 terminal stations.
const hash = (u, v) => down(u / 4) * 64 + down(v / 4)
const indices = pages.map((q) => {
  const map = new Map()
  for (const r of q.rects) {
    const x = r.w * 0.5 + 0.5,
      z = r.d * 0.5 + 0.5
    for (let i = down((r.x - x) / 4); i <= down((r.x + x) / 4); i++) {
      for (let j = down((r.z - z) / 4); j <= down((r.z + z) / 4); j++) {
        const k = i * 64 + j
        if (!map.has(k)) map.set(k, [])
        map.get(k).push(r)
      }
    }
  }
  return map
})
function nearOpening(u, v, pad) {
  const a = abs(u)
  return (
    v > 35.04 - pad &&
    v < 63.01 + pad &&
    a < 9.44 + pad &&
    a - v < -29.04 + pad * 1.415 &&
    a + v < 69.34 + pad * 1.415
  )
}
function busy(i, u, v, pad, eye) {
  if ((v < 4.139 && i && abs(u) > 10.44) || (v > 84.468 && i) || abs(u) > 44.846 - pad) return true
  if (i === 1 && hypot(u, v - 25) < 3.907 + pad && eye < 1.734) return true
  if (i >= 2 && nearOpening(u, v, pad + 0.14)) return true
  const list = indices[i]?.get(hash(u, v))
  return (
    list?.some(
      (r) =>
        abs(u - r.x) < r.w * 0.5 + pad &&
        abs(v - r.z) < r.d * 0.5 + pad &&
        r.high > eye - pad &&
        r.bottom < eye + pad
    ) || false
  )
}
function stepsInside(u, v, prev, pad, camera = false) {
  const a = abs(u)
  if (v < stairLo - 0.001 || v > stairHi + 0.001 || a < 13.218 - pad || a > 19.26 + pad) return
  for (const f of flights) {
    if (abs(u - (f.x - X)) > f.w * 0.5 - 0.182 - pad) continue
    const t = ((v - (f.z - Z)) * -f.cs) / f.dd
    const level = f.base + min(1, max(0, ceil(t) / f.n)) * f.h
    if (camera) {
      if (prev > level + 0.118 && prev < f.base + 2 * f.h - 0.51) return level
    } else if (abs(prev - level) < 0.446) return level
  }
  return null
}
export function libraryFloor(x, z, prev = 0) {
  if (!nearby(x, z)) return
  const u = x - X,
    v = z - Z,
    r = abs(u)
  if (v < -run - 3.3) return prev < 0.48 ? undefined : null
  if (v < -3.3) {
    if (r > 14.956) return prev < 0.5 ? undefined : null
    if (r < 2.75 || r > 14.29) return null
    const y = (top * ceil(((v + 3.3 + run) * steps) / run)) / steps
    return abs(y - prev) < 0.443 ? y : null
  }
  if (v < 4.11 && r < 15.25) {
    if (
      abs(prev - top) > 0.426 ||
      hypot(r - 10.44, v - 1.31) < 1.14 ||
      (v > 0.35 && r > 10.87) ||
      (v > 3.04 && r > 10.38)
    )
      return null
    return top
  }
  if (v > 84.34 && r < 1.72 && prev < 0.427) return 0
  if (v < 0 || r > 45.55 || v > 84.52) return prev < 0.41 ? undefined : null
  const stair = stepsInside(u, v, prev, 0.283)
  if (stair !== undefined) return stair
  const i = layer(prev)
  if (i < 0 || i > 6 || abs(prev - decks[i]) > 0.448) return null
  if (
    (v < 8.937 && i !== 1 && r < 11.06) ||
    (i === 1 && v < 8.967 && r >= 2.682 && r < 10.819) ||
    (!i && v < 11.78)
  )
    return null
  if (i === 1 && v > 4.109 && v < 9.016 && r < 2.682) return top
  if (busy(i, u, v, 0.28, 0.123)) return null
  return decks[i]
}
export function libraryObstruction(x, z, y) {
  if (!nearby(x, z) || y > 32.54) return false
  const u = x - X,
    v = z - Z,
    r = abs(u)
  if (v < -3.3) return r < 15.09 && y < ((v + 3.3 + run) * top) / run + 0.21
  if (v > 84.459 || r > 45.54) return false
  if (r < 11.14 && v < 8.7) {
    if (y < top + 0.109 || hypot(r - 10.44, v - 1.31) < 1.047 || (v > 3.75 && r > 10.69)) return true
    return v > 8.457 && (r > 2.652 || y > 7.046)
  }
  if (v < 0.116) return false
  if (y < 0.13 || y > 30.97 || r > 44.96) return true
  const stair = stepsInside(u, v, y, 0.117, true)
  if (stair !== undefined) return stair === null
  const i = y < top ? 0 : min(6, 1 + down((y - top) / rise))
  const h = y - decks[i]
  if (i && nearOpening(u, v, -0.144)) return i === 1 && busy(i, u, v, 0.102, h)
  if (i > 0 && r < 10.52 && v < 28.947 && v > 9.16) return i === 1 && busy(i, u, v, 0.11, h)
  if (h < 0.166 || h > decks[i + 1] - decks[i] - 0.492) return true
  if (!i && r < 1.834 && v > 83.89) return h > 3.09
  return busy(i, u, v, 0.13, h)
}
function bookRoom(x, z, y) {
  if (!nearby(x, z) || y > 30.98 || y < -0.17) return
  const u = x - X,
    v = z - Z,
    r = abs(u)
  if (v < (r < 11.07 ? 8.71 : 4.173) || v > 84.34 || r > 44.98) return
  if (v > stairLo && v < stairHi && r > 13.203 && r < 19.235) return '图书馆 · 楼梯'
  const i = layer(y)
  if (i > 6) return
  if (!i) return '图书馆 · 负一层书库'
  const title = '图书馆 ' + labels[i] + ' · '
  if (i === 1 && r < 11 && v < 33.86) return '图书馆 · 大堂'
  if (v > 34 && v < 64 && r < 10.111) return title + (i === 1 ? '内庭' : '采光廊')
  if (r > 35.44) {
    const room = pages[i].rooms.find((q) => q.s * u > 0 && abs(q.z - v) < q.w * 0.5)
    if (room) return room.title + ' · ' + room.tag
  }
  if (r < 12 && v > 65) return title + (i === 2 ? '南面圆台' : '阅览廊')
  if (v > 65 && u > 32 && [2, 5, 6].includes(i)) return title + titles[i][2]
  if (i === 1 && u > 20 && v < 18.719) return title + '112 室'
  if (i === 1 && u > 0) return title + '新书区'
  if (i === 4 && v > 65 && u < 0) return title + '过报阅览'
  if (i === 6 && v > 48 && v < 64) return title + (u > 0 ? '东南亚研究' : '旧日文图书')
  return title + titles[i][Number(u > 0)].split(' · ')[0]
}
export const libraryStack = {
  title: '图书馆',
  num: 7,
  h: rise,
  labels,
  default: 2,
  level: (y) => 1 + layer(y),
  base: (level) => decks[level - 1],
  match: (p) => p.reading,
  inside: (x, z) => abs(x - X) < 45.88 && z > Z - 3.42 && z < Z + 84.782,
}
function drawReadingPlan(c, area, level) {
  const i = level - 1,
    q = pages[i]
  c.save()
  c.translate(X, Z)
  area(-45, 3.77, 90, 80.64)
  if (i === 1) {
    area(-10.78, 0, 21.56, 9.56)
    c.fillStyle = '#36756e'
    c.beginPath()
    c.arc(0, 25, 3.94, 0, 2 * PI)
    c.fill()
  } else if (i > 1) {
    c.fillStyle = '#c8d4c8'
    c.beginPath()
    c.moveTo(...court[0])
    for (const p of court.slice(1)) c.lineTo(...p)
    c.closePath()
    c.fill()
    c.strokeStyle = '#867154'
    c.lineWidth = 0.26
    c.stroke()
  }
  for (const q1 of q.rects) {
    const { x, z, w, d, color } = q1
    area(x - w * 0.5, z - d * 0.5, w, d, color)
  }
  for (const s of [-1, 1]) {
    for (const k of [0, 1]) {
      const x = s * core[k]
      const open = i < 6 && k === i % 2
      area(x - 1.37, stairLo, 2.74, stairHi - stairLo, open ? '#edbe77' : '#ddd2bc')
      if (!open && (!i || (i === 6 && k === 0))) continue
      for (let j = 1; j < 14; j++)
        area(x - 1.275, stairLo + ((stairHi - stairLo) * j) / 14, 2.55, 0.14, '#927453')
    }
  }
  c.restore()
}
export const libraryVenue = {
  stack: libraryStack,
  stairs: flights,
  rooms: libraryRooms,
  paths: libraryPaths,
  floor: libraryFloor,
  eye: libraryObstruction,
  name: bookRoom,
  map: drawReadingPlan,
  local,
}
