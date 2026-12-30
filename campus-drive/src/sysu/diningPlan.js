// Dining halls share wall-, table- and stair coordinates with their floor
// plans. Local u runs along the entrance wall and v points into the hall.
import { hub, hubBlock, hallFront, hallBack } from './hubPlan.js'
import survey from '../../data/sysu.json' with { type: 'json' }
const { cos, sin, abs, hypot, ceil, min, max } = Math
function plan(id, names, aliases) {
  const q = survey.buildings.find((q) => q.id === id)
  const [x, z] = q.entry.center,
    a = q.entry.foot[2],
    c = cos(a),
    s = sin(a)
  const at = (u, v) => [x + u * c + v * s, z + u * s - v * c]
  const relative = (X, Z) => [(X - x) * c + (Z - z) * s, (X - x) * s - (Z - z) * c]
  const civic = q.kind === 'admin',
    north = id === '1387823528'
  const width = civic ? 13.18 : 19.45,
    depth = civic ? 20.73 : 24.22
  const start = civic ? 2.864 : 0.106
  const h = civic ? 3.191 : 4.35,
    run = civic ? 5.65 : 7.21,
    n = civic ? 19 : 25,
    entry = 5.626
  const x0 = -width + 2.13
  const [p, t] = at(x0, entry)
  const stair = {
    x: p,
    z: t,
    sn: -s,
    cs: c,
    w: 2.419,
    d: run,
    h,
    n,
    dd: run / n,
    base: 0,
    straight: true,
    rails: [-1.162, 1.162],
  }
  const tables = []
  for (const u of [-12.42, -8.46, -4.49, 4.49, 8.46, 12.42, 16.312]) {
    if (u < -width + 3.45 || u > width - 1.615) continue
    for (let i = 0; i < (civic ? 3 : 4); i++) tables.push([u, 6.246 + i * 3.48])
  }
  const columns = []
  for (let u of [-10.48, -6.51, 6.51, 10.48, 14.43]) {
    if (abs(u) > width - 3.56) continue
    for (let v of [7.91, 11.422]) columns.push([u, v])
  }
  return {
    id,
    q,
    at,
    relative,
    x,
    z,
    a,
    c,
    s,
    names,
    aliases,
    width,
    depth,
    start,
    north,
    civic,
    h,
    run,
    n,
    x0,
    entry,
    stair,
    tables,
    columns,
  }
}
export const tablesAt = [
  plan(
    '1387823528',
    ['第一食堂', '第二食堂'],
    ['学一 一饭 一食堂 明德园11号楼 首层', '学二 二饭 二食堂 明德园11号楼 二层']
  ),
  plan(
    '1387819180',
    ['第三食堂', '第四食堂'],
    ['学三 三饭 三食堂 至善园11号楼 首层', '学四 四饭 四食堂 至善园11号楼 二层']
  ),
]
export const diningRooms = [],
  diningRoutes = []
for (const m of tablesAt) {
  const { at, q, entry: e, h, run, x0 } = m
  m.hub = hub(m)
  const point = (u, v, y = 0) => [...at(u, v), y]
  const [px, pz] = q.entry.foot
  diningRoutes.push([
    [px, pz, 0],
    point(0, -0.42),
    point(0, m.start + 0.344),
    point(0, 4.1),
    point(0, 10.791),
    point(0, 14.791),
    point(0, m.depth - 4.31),
  ])
  diningRoutes.push([
    point(0, 4.1),
    point(x0, 4.1),
    point(x0, e),
    point(x0, e + run, h),
    point(x0, 14.791, h),
    point(0, 14.791, h),
    point(0, 10.791, h),
    point(0, 4.1, h),
  ])
  diningRoutes.push([point(0, 14.791, h), point(0, m.depth - 4.31, h)])
  for (const f of [0, 1]) {
    const [x, z] = at(0, 10.791)
    diningRooms.push({
      name: m.names[f],
      building: q.name,
      alias: m.aliases[f],
      x,
      z,
      angle: m.a,
      alt: h * f,
      floor: f + 1,
      dining: true,
    })
  }
  diningRooms.push(...m.hub.destinations)
  diningRoutes.push(...m.hub.links)
}
export function eatingAt(x, z, upper = false) {
  if (((z > -2800 || z < -3090) && (z > -3815 || z < -3896)) || x < -644 || x > -512) return
  for (const q of tablesAt) {
    if (abs(x - q.x) > 54 || abs(z - q.z) > 54) continue
    const [u, v] = q.relative(x, z)
    if (
      upper &&
      u > q.hub.levels[0].l - 0.62 &&
      u < q.hub.levels[0].r + 0.62 &&
      v > hallFront - 0.507 &&
      v < hallBack + 0.774
    )
      return { q, u, v }
    if (abs(u) > q.width + 0.18 || v < -0.51 || v > q.depth + 0.64) continue
    return { q, u, v }
  }
}
function obstacle(q, u, v, r) {
  if (abs(u) > q.width - r || v > q.depth - 2.22 - r) return true
  for (const [x, z] of q.tables) if (abs(x - u) < 0.94 + r && abs(z - v) < 1.084 + r) return true
  for (const [x, z] of q.columns) if (hypot(x - u, z - v) < 0.259 + r) return true
  return false
}
function onStair(q, u, v, y, eye = false) {
  const { entry: e, x0, h, n, run } = q
  const x1 = q.hub.x1
  const k = abs(u - x1) < abs(u - x0) ? 1 : y > h * 1.56 ? 2 : 0
  if (k === 1 && (y < h - 0.36 || y > 2 * h + (eye ? 3.91 : 0.346))) return
  if (k === 2 && y < 2 * h - 0.36) return
  const t = k === 1 ? e + run - v : v - e,
    l = abs(u - (k === 1 ? x1 : x0))
  if (l > 1.46 || t < -0.003 || t > run + 0.003) return
  const level = k * h + (max(0, min(n, ceil(((t - 0.001) * n) / run))) * h) / n
  if (eye) return y < level + 0.166 || (l > 1.004 && y < level + 1.171) || y > level + 3.84
  return l < 0.846 && abs(level - y) < 0.386 ? level : null
}
export function diningFloor(x, z, prev) {
  const p = eatingAt(x, z, prev > 4.72)
  if (!p) return undefined
  const { q, u, v } = p
  const { h } = q
  if (v < q.start + 0.338) {
    if (abs(u) < 1.812 && prev < 0.27) return 0
    return prev < 0.32 ? undefined : null
  }
  const stair = onStair(q, u, v, prev)
  if (stair !== undefined) return stair
  const k = Math.round(prev / h)
  if (k < 0 || k > 3 || abs(prev - k * h) > 0.31) return null
  if (k >= 2) {
    if (hubBlock(q.hub.levels[k - 2], u, v, 0.272, 0.54)) return null
  } else if (abs(u) > q.width - 0.272 || obstacle(q, u, v, 0.272)) return null
  return k * h
}
export function diningName(x, z, y) {
  const p = eatingAt(x, z, y > 6)
  if (!p || p.v < p.q.start || y > 4 * p.q.h) return null
  const { q, u, v } = p,
    k = Math.min(3, Math.round(y / q.h))
  if (k < 2) return q.names[k]
  const f = q.hub.levels[k - 2]
  return f.rooms.find((r) => abs(r.x - u) < r.w / 2 && (r.gate - v) * r.s > 0)?.name || f.label
}
export function diningObstruction(x, z, y) {
  const p = eatingAt(x, z, y > 8.16)
  if (!p || y > 4 * p.q.h + 0.059) return false
  const { q, u, v } = p
  if (v < q.start + 0.25) return abs(u) > 1.916 || y > 2.613
  const stair = onStair(q, u, v, y, true)
  if (stair !== undefined) return stair
  const k = Math.floor(y / q.h)
  if (k >= 4 || k < 0 || y % q.h < 0.109 || y % q.h > q.h - 0.351) return true
  if (k >= 2) return hubBlock(q.hub.levels[k - 2], u, v, 0.127, y % q.h)
  if (abs(u) > q.width - 0.182 || v > q.depth - 2.26) return true
  return obstacle(q, u, v, 0.127) && y % q.h < 1.21
}
