// The four smaller west blocks form ground portals and provide extra
// classes above the portals on 2F and 3F. East lecture halls occupy 1F/2F.
// This module also describes the turns and openings in the east corridor.
import { levelHeight as H, blocks, links, part, passage } from './studyLayout.js'
const { PI, abs, round, ceil } = Math
export const eastLinks = [
  [32, -325.674, -3948.302, -3917.124],
  [33, -325.743, -3908.701, -3875.762],
  [36, -333.907, -3861.202, -3834.493],
  [37, -343.248, -3819.512, -3788.46],
].map(([id, x, start, end], i) => ({ q: part(id), x, start, end, i, w: [3.872, 3.841, 3.672, 3.832][i] }))
// Grid of passages across the two doglegs at C and D. Inner corners are
// set back from classroom door axes so wide turns do not clip the jambs.
export const necks = [
  [-329.185, -323.694, -3956.982, -3947.91],
  [-332.077, -323.768, -3917.822, -3908.068],
  [-331.871, -323.843, -3875.772, -3872.216],
  [-332.171, -327.64, -3873.811, -3861.247],
  [-335.754, -328.013, -3868.042, -3860.671],
  [-339.911, -331.991, -3834.532, -3830.89],
  [-340.356, -335.696, -3832.375, -3819.539],
  [-345.218, -336.01, -3827.123, -3818.951],
  [-345.135, -341.316, -3789.013, -3778.378],
]
export const wingRooms = [],
  wingPaths = [],
  gates = [],
  sideRooms = [],
  aisleSteps = []
const link = (y, ...pts) => wingPaths.push(pts.map(([x, z]) => [x, z, y]))
const topMarks = ['A206 A306', 'B205 B304', 'C206 C305', 'D205 D304']
const westGate = (v) => [v.westRoom.bounds[0], v.westRoom.c[1]]
for (const l of links) {
  const i = l.i,
    [x, z] = westGate(l),
    name = '教学楼 ' + 'ABCD'[i] + '、' + 'BCDE'[i] + ' 座间门'
  gates.push({ x, z, name, i })
  const near = [-3942.56, -3899.97, -3856.57, -3813.44][i]
  link(0, [-438, z], [-423.138, z], [x, z], [x + 5.972, z], [passage, z], [passage, near])
  link(0, [-423.138, z], [-423.138, near])
  wingRooms.push({
    x: x + 5.972,
    z,
    alt: 0,
    floor: 1,
    schoolGate: true,
    angle: PI / 2,
    alias: '教学楼 西门 ' + ('ABCD'[i] + 'BCDE'[i]) + '间 过道',
    name,
    building: blocks[i].q.name,
    simulated: true,
  })
}
const configs = [
  [31, -323.804, -3921.615, 21.872, 15.284],
  [34, -323.691, -3878.016, 27.397, 18.034],
  [35, -332.032, -3836.72, 27.361, 18.041],
  [29, -341.218, -3793.106, 21.827, 15.289],
]
const types = ['选修', '设计', '研讨', '自习']
for (let i = 0; i < 4; i++) {
  const l = links[i],
    q = l.westRoom,
    [id, xe, ze, span, w] = configs[i],
    p = part(id)
  const [x1, z1, x2, z2] = q.bounds
  sideRooms.push({
    q,
    i,
    x: x2,
    z: l.cz,
    L: x2 - x1 - 0.031,
    w: z2 - z1 - 0.102,
    s: -1,
    flow: passage,
    codes: topMarks[i].split(' '),
    baseK: 1,
    label: types[i],
  })
  const c = 'BCDE'[i]
  sideRooms.push({
    q: p,
    i,
    x: xe,
    z: ze,
    L: span,
    w,
    s: 1,
    flow: eastLinks[i].x,
    codes: [c + '101', c + '201'],
    baseK: 0,
    label: '阶梯',
    curve: i === 0 || i === 3,
  })
}
export const rowHeight = 0.119
for (const a of sideRooms) {
  const east = a.s > 0
  const n = east ? (a.curve ? 9 : 11) : 7,
    side = east ? (a.curve ? 8 : 10) : 7
  const pitch = east ? (a.L - 9.611) / n : 1.039
  const first = east ? 4.743 : 2.694
  const last = first + n * pitch,
    edge = a.w / 2
  const block = east ? edge - 1.669 : edge - 1.381
  const exit = east ? last + 1.24 : a.L - 2.928
  const from = 1.16
  const aisle = edge - (east ? 0.996 : 0.887)
  const cross = east ? 1.129 : 0.875
  const top = east ? rowHeight * n : 0
  Object.assign(a, { n, side, pitch, first, last, edge, block, exit, from, aisle, cross, top })
  a.title = east ? '公共教学楼' + 'BCDE'[a.i] + '座东阶梯教室' : '公共教学楼' + 'ABCD'[a.i] + '座西侧教室'
  for (let j = 0; j < 2; j++) {
    const code = a.codes[j],
      k = a.baseK + j,
      h = k * H
    const path = (...p) => wingPaths.push(p.map(([u, v, y = 0]) => [a.x + a.s * u, a.z + v, h + y]))
    if (east) {
      for (const [start, length, sn] of [
        [from, first - from, -1],
        [last, last - first, 1],
      ]) {
        aisleSteps.push({
          x: a.x + start,
          z: a.z,
          sn,
          cs: 0,
          base: h,
          w: 1.868,
          d: length,
          h: top,
          dd: length / n,
          n,
          straight: true,
          rails: [-0.935, 0.935],
          crest: true,
        })
      }
    }
    const room = {
      name: code + ' 教室',
      alias:
        code +
        ' 公共教学楼 ' +
        code[0] +
        '座 课室 ' +
        a.label +
        (east ? ' 大课室 东翼' : ' 西翼') +
        ' ' +
        (k + 1) +
        '楼',
      building: blocks['ABCDE'.indexOf(code[0])].q.name,
      angle: (-a.s * PI) / 2,
      x: a.x + a.s * exit,
      z: a.z,
      alt: h,
      floor: k + 1,
      code,
    }
    wingRooms.push(room)
    path([(a.flow - a.x) * a.s, 0], [0, 0], [from, 0])
    for (const s of [-1, 1]) path([from, 0], [from, s * aisle], [exit, s * aisle], [exit, 0])
    if (east) path([from, 0], [first, 0, top], [last, 0], [exit, 0])
    else path([from, 0], [exit, 0])
  }
}
// Nodes on the centreline of each bridge keep upper and lower levels
// separate. The ground also intersects a pedestrian path between wings.
export const innerTurns = [null, null, [-330.141, -3874.001], [-338.093, -3832.718], null]
for (let k = 0; k < 5; k++) {
  for (const l of links) {
    const h = k * H
    if (k > 0 && k < 3) link(h, [passage, l.lower], [passage, l.cz], [passage, l.upper])
    const b = blocks[l.i],
      t = blocks[l.i + 1],
      end = innerTurns[l.i + 1]
    const { x } = eastLinks[l.i]
    const next = []
    if (b.index === 1) next.push([b.outgoing, b.walk])
    if (k < 2) next.push([x, configs[l.i][2]])
    if (end) next.push([x, end[1]], end, [end[0], t.walk])
    else next.push([x, t.walk])
    const route = [
      [b.outgoing, b.walk],
      ...next.filter(([u, v], i) => i !== 0 || v !== b.walk || u !== b.outgoing),
    ]
    if (l.i === 1) route[0] = [b.incoming, b.walk]
    link(h, ...route)
  }
}
function span(b, x, z) {
  return (
    abs(z - b.z) < b.edge + 0.334 &&
    (x - b.x) * b.s > (abs(z - b.z) < 1.184 ? -0.904 : -0.453) &&
    (x - b.x) * b.s < b.L + 1.756
  )
}
function terraceHeight(b, u) {
  const { n, first, from, pitch, last } = b
  if (u <= from || u >= last) return 0
  if (u < first) return rowHeight * ceil((n * (u - from)) / (first - from) - 0.00001)
  return rowHeight * ceil((last - u) / pitch - 0.00001)
}
function blocksRow(a, u, v, r, y = 0.21) {
  const { first, last, edge, block, L, s } = a,
    t = abs(v)
  if (u < 0.238 + r && t > 1.391 - r) return true
  if (t > edge - 0.162 - r || u > L - 0.188 - r) return true
  if (u > L - 2.13 - r && u < L - 1.12 + r && t < 1.812 + r && y < 1.584) return true
  if (u > L - 0.487 - r && t < edge * 0.786 && y < 3.136) return true
  if (u > first - r && u < last + r && t < block + r && t > a.cross - r && y < a.top + 1.208) return true
  if (s === 1 && u > 1.674 && u < first && abs(t - 0.951) < 0.081 + r && y < a.top + 1.107) return true
  return false
}
function openNeck(x, z, pad) {
  for (const [l, r, t, b] of necks) if (x > l + pad && x < r - pad && z > t + pad && z < b - pad) return true
  return false
}
export function corridorFloor(x, z, h) {
  if (x < -403.192) {
    for (const a of sideRooms) {
      if (a.s === 1 || !span(a, x, z)) continue
      const u = a.x - x,
        v = z - a.z
      if (h < 0.485) {
        if (u < -0.576 || u > a.L + 0.35) return
        return abs(v) < 2.211 ? 0 : null
      }
      const k = round(h / H)
      if (abs(v) < 1.031 && u < 0.051 && u > -0.643 && k > 0 && k <= 2 && abs(h - H * k) < 0.343) return k * H
      if (k < 1 || k > 2 || abs(h - k * H) > 0.335 || blocksRow(a, u, v, 0.254)) return null
      return k * H
    }
    return
  }
  if (x < -346.113) return
  const k = round(h / H),
    flat = k >= 0 && k < 5 && abs(h - H * k) < 0.368
  for (const a of sideRooms) {
    if (a.s < 0 || !span(a, x, z)) continue
    const u = x - a.x,
      v = z - a.z,
      t = abs(v)
    if (k > 1 && u < -0.327) break
    if (k < 0 || k > 1 || blocksRow(a, u, v, 0.25)) return null
    const y = k * H + (t < 0.94 ? terraceHeight(a, u) : 0)
    return abs(y - h) < 0.361 ? y : null
  }
  for (const q of eastLinks) {
    const near = abs(x - q.x)
    if (near > q.w / 2 + 0.027 || z < q.start - 0.212 || z > q.end + 0.233) continue
    if (!k && h < 0.416 && near < q.w / 2 - 0.226) return 0
    if (near > q.w / 2 - 0.432) return k > 0 ? null : undefined
    return flat ? k * H : null
  }
  if (openNeck(x, z, 0.213)) return flat ? k * H : null
}
export function wingWall(x, z, y) {
  for (const a of sideRooms) {
    if (!span(a, x, z)) continue
    const u = (x - a.x) * a.s,
      v = z - a.z,
      t = abs(v)
    if (u < -0.127) continue
    const k = Math.max(0, Math.floor((y + 0.162) / H)),
      h = y - k * H
    if (k === 0 && a.s === -1) return t > 2.431 || y > 3.561
    if (k > a.baseK + 1) return y < (a.baseK + 2) * H + 0.746
    if (t < 1.269 && u < 0.204) return h < 0.225 || h > 2.771
    const r = a.s === 1 && t < a.cross ? terraceHeight(a, u) : 0
    return h < r + 0.191 || h > 3.704 || blocksRow(a, u, v, 0.118, h)
  }
  if (x < -346.113 || y < 3.413) return false
  for (const q of eastLinks) {
    const near = abs(x - q.x)
    if (near > q.w / 2 + 0.116 || z < q.start - 0.065 || z > q.end + 0.061) continue
    const h = y - H * round(y / H)
    return (h < 0.178 && h > -0.446) || (near > q.w / 2 - 0.22 && h >= 0 && h < 1.247)
  }
  return false
}
export function wingName(x, z, h) {
  for (const a of sideRooms) {
    const i = round(h / H) - a.baseK
    if (i < 0 || i > 1 || !span(a, x, z)) continue
    if ((x - a.x) * a.s >= 0) return '公共教学楼 · ' + a.codes[i] + ' 教室'
  }
  if (h < 0.44) for (const t of gates) if (abs(z - t.z) < 2.57 && x > t.x && x < t.x + 14.1) return t.name
  if (h > 3 && openNeck(x, z, 0)) return '教学楼东廊 · ' + (1 + round(h / H)) + ' 层'
  for (const l of eastLinks)
    if (abs(x - l.x) < 1.955 && z > l.start && z < l.end) return '教学楼东廊 · ' + (1 + round(h / H)) + ' 层'
  return null
}
