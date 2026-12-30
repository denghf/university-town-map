import { indoorPlan, contains } from './indoorPlan.js'
import layout from '../../data/business.json' with { type: 'json' }
import {
  hallInside,
  hallFloor,
  hallEye,
  hallPaths,
  hallRooms,
  hallSteps,
  hallMap,
  chambers,
  chamberFloor,
  theatre as t,
} from './businessRoom.js'
const { h, deck, meetings } = layout
const { abs, min, hypot, max, sin, cos } = Math
const phi = 0.936,
  R = 40.94
export const deckLength = R * phi,
  deckGate = 0.472 * R
export function arc(t, out = 0) {
  const a = max(0, min(phi, t / R)),
    q = t - a * R
  return [58.63 + (R + out) * sin(a) + q * cos(a), -41.99 + (R + out) * cos(a) - q * sin(a)]
}
export function pierAt(a, i) {
  if (i % 4 === 2 && abs(a - deckGate) > 3.92) return arc(a, 4.522)
}
const piers = deck.line
  .slice(0, -1)
  .map((a, j) => pierAt(a, j + 1))
  .filter(Boolean)
const balustrades = [deck.line[0], deck.line.at(-1)].map((t) => [arc(t, -0.037), arc(t, 1.756)])
const pier = (u, v, pad) =>
  u > 32 && v > -26 && v < 9 && piers.some(([x, z]) => hypot(x - u, z - v) < 0.443 + pad)
function rail([x, z], [a, b], u, v, r) {
  const t = max(0, min(1, ((u - x) * (a - x) + (v - z) * (b - z)) / ((a - x) ** 2 + (b - z) ** 2)))
  return hypot(x + (a - x) * t - u, z + (b - z) * t - v) < 0.151 + r
}
const near = (x, z) => x > -707 && x < -542 && z > -4152 && z < -3981
const onDeck = (u, v) => contains(deck.edge, u, v)
export const meeting = meetings.map((q) => {
  const small = q.n === 8
  const places = q.n / 2
  const length = small ? 4.763 : min(q.right - q.left - 6.516, places * 1.076)
  const width = small ? 1.233 : 2.316
  return {
    ...q,
    places,
    small,
    length,
    width,
    gap: length / places,
    w: small ? width + 1.489 : length + 0.126,
    d: small ? length + 0.254 : width + 1.657,
  }
})
export const activity = [-13.714, -20.977].flatMap((x) =>
  [-6.103, -11.872].map((z) => ({ x, z, w: 5.117, d: 3.804 }))
)
export const courts = [
  [-4.339, -23.571, 1.746],
  [-4.452, -32.603, 1.721],
  [6.576, -23.867, 2.616],
  [15.94, -23.997, 2.773],
  [6.338, -34.632, 2.664],
  [21.283, -33.881, 3.614],
  [65.371, -28.881, 2.069],
  [73.115, -36.204, 2.339],
  [59.765, -35.945, 1.573],
]
const inBeds = (x, z, r) => z < -18 && z > -40.32 && courts.some(([a, b, d]) => hypot(a - x, b - z) < d + r)
const withDeck = {
  ...layout,
  levels: layout.levels.map((s, k) =>
    k === 1 ? { ...s, slabs: [...s.slabs, { p: deck.edge, holes: [], open: true }] } : s
  ),
}
function drawFurniture(i, c, area) {
  if (i < 2) hallMap(c, area)
  for (const { x, z, w, d, level } of meeting) {
    if (level === i) area(x - w / 2, z - d / 2, w, d, '#a97951')
  }
  if (i === 0) for (const { x, z, w, d } of activity) area(x - w * 0.5, z - d * 0.5, w, d, '#6d8c91')
  if (i === 1)
    for (const q of chambers) {
      area(q.left + 0.307, -55.557, 0.591, 9.819, '#936349')
      for (let i = 0; i < q.rows; i++) {
        const x = q.start + i * q.run
        area(x, -55.53, 0.126, 9.64, '#c09b7a')
        for (const [z, n] of q.seats)
          area(
            x + 0.141,
            z - (n * q.space) / 2,
            q.run - 0.222,
            n * q.space,
            q.code === '229' ? '#848568' : '#8a625b'
          )
      }
    }
}
const inBox = (u, v, p, r) => abs(u - p.x) < p.w * 0.5 + r && abs(v - p.z) < p.d * 0.5 + r
function blocked(i, u, v, pad, y) {
  if (i === 1 && y < 1.398 && onDeck(u, v)) {
    if (balustrades.some(([a, b]) => rail(a, b, u, v, pad))) return true
    const n = deck.edge.length / 2
    for (let j = n + 1; j < n * 2; j++) {
      if (rail(deck.edge[j - 1], deck.edge[j], u, v, pad)) return true
    }
  }
  if (y > 1.931) return false
  if (!i && u < -7.7 && v > -16.65) {
    if (u < -25.839 + pad && v < -6.54 + pad && v > -11.844 - pad) return true
    if (activity.some((a) => inBox(u, v, a, pad + 0.08))) return true
  }
  if (v < -45.31 && meeting.some((m) => m.level === i && inBox(u, v, m, pad))) return true
  return false
}
const base = indoorPlan(withDeck, {
  title: '兰园6号',
  match: (p) => p.floor && p.building === '兰园6号',
  near,
  inside: (u, v) => u > -32.7 && u < 124 && v < 6.2 && v > -58,
  blocked,
  drawFurniture,
  room: (i, u, v) => {
    const prefix = '兰园6号 · '
    if (i === 0 && u < -7.7 && v > -16.65) return prefix + '119 学生活动室'
    if (i === 1 && u < -8.92 && v < -12.735) return prefix + '106 后厅'
    if (i === 1 && onDeck(u, v)) return prefix + '二楼露台'
    if (v < -45.441) {
      const q = meeting.find((m) => m.level === i && u > m.left && u < m.right)
      if (q) return prefix + q.code + (q.n > 10 ? ' 会议室' : ' 讨论室')
    }
    const name = u > 109 ? '圆厅' : u > 34 && v > -32 ? '弧窗廊' : u < 8 && v > -17 ? '大堂' : '走廊'
    return prefix + name + ' ' + (i + 1) + 'F'
  },
})
function floor(x, z, prev = 0) {
  if (!near(x, z)) return
  const [u, v] = base.local(x, z)
  if (prev < 0.442 && pier(u, v, 0.287)) return null
  if (prev <= h + 0.55 && hallInside(u, -v)) return hallFloor(u, -v, prev)
  const r = chamberFloor(u, v, prev, 0.312)
  if (r !== undefined) return r
  const y = base.floor(x, z, prev)
  if (y === undefined && prev < 0.46 && inBeds(u, v, 0.307)) return null
  if (y === undefined && prev < 0.46 && u > 113.603 && hypot(u - 113.603, v + 48.885) < 8.23) return null
  return y
}
function eye(x, z, y) {
  if (!near(x, z)) return false
  const [u, v] = base.local(x, z)
  if (y < h - 0.198 && pier(u, v, 0.145)) return true
  if (y < 1.04 && inBeds(u, v, 0.141)) return true
  if (y < 2 * h && hallInside(u, -v)) return hallEye(u, -v, y)
  const k = chamberFloor(u, v, y, 0.157, true)
  if (k !== undefined) return k === null || y < k + 0.137
  return base.eye(x, z, y)
}
function name(x, z, y) {
  if (!near(x, z)) return
  const [u, v] = base.local(x, z)
  if (y <= h + 0.55 && hallInside(u, -v))
    return '106 讲学厅 · ' + (-v > t.stage ? '舞台' : -v > t.start ? '前厅' : '观众席')
  if (y > h - 0.3 && y < h + 1.5 && v < -45.267) {
    const q = chambers.find((q) => u > q.left && u < q.right && v > -56.08)
    if (q) return q.code + (q.code === '229' ? ' 报告厅' : ' 阶梯课室')
  }
  return base.name(x, z, y)
}
export function deckPier(x, z, r) {
  return near(x, z) && pier(...base.local(x, z), r)
}
export const businessVenue = {
  ...base,
  floor,
  eye,
  name,
  rooms: [...base.rooms, ...hallRooms],
  paths: [...base.paths, ...hallPaths, ...chambers.flatMap((q) => q.paths)],
  stairs: [...base.stairs, ...hallSteps],
}
