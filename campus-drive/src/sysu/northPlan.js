// Two linked ensembles at the north college buildings. The actual rotunda
// chamfers and garden edges define the axes. Public rooms are illustrative.
// Positive u goes along the frontage. Positive depth faces the court.
import survey from '../../data/sysu.json' with { type: 'json' }
import { angle, c, s, sites } from './northSite.js'
const { abs, hypot, PI } = Math
function ensemble(X, Z, info, front, wing) {
  const rotunda = survey.buildings.find((b) => b.id === front)
  const other = survey.buildings.find((b) => b.id === wing)
  const at = (u, v) => [X + c * u - s * v, Z + s * u + c * v]
  const local = (x, z) => [c * (x - X) + s * (z - Z), s * (x - X) - c * (z - Z)]
  const dept = info ? '信息管理学院' : '政治与公共事务管理学院'
  const short = info ? '信息管理学院' : '政务学院'
  const notice = info ? '信息社会  数智时代  薪火相传' : '为公笃行  日新致远'
  const english = info ? 'SCHOOL OF INFORMATION MANAGEMENT' : 'SCHOOL OF GOVERNMENT'
  const room = info ? '信管文库' : '政务学院讲学厅'
  const door = local(...other.entry.center)[0]
  const depth = info ? 27.403 : 27.679
  const back = info ? 23.839 : 24.021
  const islands = [
    [9.046, 36.313, 2.334, 3.301],
    [21.738, 36.623, 6.308, 3.474],
    [31.817, 34.973, 3.887, 1.824],
    [14.146, 43.379, 2.017, 1.648],
  ]
  const seats = [
    [13.816, 29.111],
    [22.311, 29.028],
    [31.039, 31.752],
    [20.612, 41.38],
  ]
  const columns = []
  for (const side of [-1, 1]) for (const d of [5.142, 9.63, 14.116]) columns.push([8.592 * side, d])
  const aliases = info ? '北学院楼 樱园1号 信息管理学院 信管' : '北学院楼 樱园1号 政治与公共事务管理学院 政务'
  return {
    X,
    Z,
    c,
    s,
    angle,
    at,
    local,
    rotunda,
    other,
    info,
    dept,
    short,
    notice,
    english,
    room,
    door,
    depth,
    back,
    islands,
    seats,
    columns,
    aliases,
  }
}
export const faculties = sites.map((site) => ensemble(...site))
export const northRooms = [],
  northPaths = [],
  northBeds = []
for (const q of faculties) {
  const { at, rotunda, other, door, short, room } = q
  const world = (u, d) => [...at(u, -d), 0]
  const link = (...ps) => northPaths.push(ps.map(([x, z]) => world(x, z)))
  const place = (name, u, d, a, building = rotunda, court = false) => {
    const [x, z] = at(u, -d)
    northRooms.push({
      name,
      x,
      z,
      angle: a + angle,
      alt: 0,
      building: building.name,
      northCollege: !court,
      floor: 1,
      alias: q.aliases + (name === room && q.info ? ' B101' : '') + (court ? ' 内院 庭院' : ''),
      outdoor: court,
      court,
    })
  }
  northPaths.push([
    [...rotunda.entry.foot.slice(0, 2), 0],
    world(0, -2.431),
    world(0, 0),
    world(0, 3.421),
    world(0, 7.413),
    world(0, 10.641),
  ])
  link(
    [0, 7.413],
    [6.37, 7.413],
    [6.37, 16.07],
    [6.37, 20.82],
    [6.37, 25.221],
    [6.37, 31.67],
    [10.811, 31.67]
  )
  link([10.811, 31.67], [16.9, 31.22], [25.412, 31.93], [door, 31.14], [door, 29.293], [38.066, 29.057])
  link(
    [10.811, 31.67],
    [12.801, 36.489],
    [14.387, 38.692],
    [17.391, 41.639],
    [18.462, 44.774],
    [18.195, 48.789]
  )
  northPaths.push([
    [...other.entry.foot.slice(0, 2), 0],
    world(door, 16.323),
    world(door, 18.94),
    world(door, 22.334),
    world(door, q.depth),
    world(door, 31.14),
  ])
  link([door, 22.334], [30.844, 22.334])
  place(short + '大堂', 0, 7.413, 0)
  place(short + '庭院', 10.811, 31.67, PI * 0.249, rotunda, true)
  place(room, door, 22.334, -PI / 2, other)
  for (const side of [-1, 1]) {
    const x = 7.856 * side
    northBeds.push({
      p: [at(x - 4.542, 2.144), at(x + 4.542, 2.144), at(x + 4.542, 18.541), at(x - 4.542, 18.541)],
      holes: [],
    })
  }
}
function near(x, z) {
  if (x < -860 || x > -696 || z < -3892 || z > -3744) return null
  for (const q of faculties) {
    if (abs(x - q.X) > 48 || abs(z - q.Z) > 68) continue
    const [u, d] = q.local(x, z)
    if (u < -14.11 || u > 44.51 || d < -1.05 || d > 53.83) continue
    return { q, u, d }
  }
}
function roomSolid(q, u, d, r) {
  if (d < 17.72 + r || d > q.depth - 0.19 - r) return abs(u - q.door) > 1.582 - r
  if (u < 14.375 + r || u > 31.792 - r) return true
  if (q.info) return abs(u - 20.72) < 5.637 + r && abs(d - 22.312) < 2.336 + r
  return (
    (u < 15.852 + r && abs(d - 22.24) < 2.21 + r) ||
    (u > 17.831 - r && u < 25.99 + r && abs(d - 22.33) < 3.16 + r && abs(d - 22.33) > 0.731 - r)
  )
}
function lobbySolid(q, u, d, r) {
  if (d < 3.631 + r) return abs(u) > 3.293 - r
  if (d > 15.957 - r) return abs(u - 6.37) > 1.766 - r
  if (abs(u) > 9.18 - r || (d > 13.367 - r && abs(u) < 4.442 + r)) return true
  if (hypot(abs(u) - 5.173, d - 12.811) < 0.58 + r) return true
  return q.columns.some(([x, z]) => hypot(u - x, d - z) < 0.371 + r)
}
function gardenSolid(q, u, d, r) {
  if (q.islands.some(([a, b, w, h]) => ((u - a) / (w + r)) ** 2 + ((d - b) / (h + r)) ** 2 < 1)) return true
  if (q.seats.some(([a, b]) => abs(u - a) < 1.62 + r && abs(d - b) < 0.431 + r)) return true
  return false
}
function yard(q, u, d) {
  if (u < 4.015 || d < q.back - 0.25 || (d < q.depth - 0.25 && u > 8.91 && u < 32.83)) return false
  return d < (u < 16.74 ? 36.752 + (u - 4.066) * 1.263 : 52.769 - (u - 16.76) * 0.789)
}
function district({ q, u, d }) {
  if (u > 12.926 && u < 32.61 && d > 16.851 && d < q.depth + 0.582) return 1
  if (abs(u) < 10.12 && d < 16.275) return 2
  if (u > 4.21 && u < 8.932 && d >= 16.275 && d < q.back + 0.166) return 3
  if (yard(q, u, d)) return 4
  return 0
}
function blocked(p, area, r) {
  const { q, u, d } = p
  if (area === 1) return roomSolid(q, u, d, r)
  if (area === 2) return lobbySolid(q, u, d, r)
  if (area === 3) return abs(u - 6.37) > 1.931 - r
  if (area === 4) {
    if (u > 42.525 && u < 44.56 && abs(d - 28.648) < 1.422 - r) return false
    if (d < q.back + 0.49 + r && u < 9) return abs(u - 6.37) > 1.854 - r
    if (
      u < 4.346 + r ||
      u > 43.83 - r ||
      d < q.back + 0.428 + r ||
      (d < q.depth + 0.538 && u > 8.546 - r && u < 33.248 + r)
    )
      return true
    if (d > (u < 16.74 ? 36.321 + (u - 4.366) * 1.241 : 52.113 - (u - 16.76) * 0.79) - r) return true
    return gardenSolid(q, u, d, r)
  }
  return false
}
export function facultyFloor(x, z, alt) {
  const p = near(x, z)
  if (!p) return undefined
  const a = district(p)
  if (!a) return undefined
  if (blocked(p, a, 0.312)) {
    if ((a === 2 && p.d < 2.74 && abs(p.u) > 3.61) || (a === 1 && p.d < 17.22)) return undefined
    return null
  }
  return abs(alt) < 0.32 ? 0 : null
}
export function facultyName(x, z, y) {
  const p = near(x, z)
  if (!p || y > 3.891) return null
  const a = district(p)
  if (a === 1 && p.d > 17.52) return p.q.room
  if (a === 2 && p.d > 2.51) return p.q.short + '大堂'
  if (a === 3 || a === 4) return p.q.short + '庭院'
  return null
}
export function facultyObstruction(x, z, y) {
  if (y > 8.42) return false
  const p = near(x, z)
  if (!p) return false
  const a = district(p)
  if (y > 4.14 && a !== 2) return false
  if (a === 3 && p.d > 19.55 && p.d < 22.09 && p.u < 6.48 && y < 3.126) return false
  if (a === 1) {
    if (y > 3.76 || ((p.d < 17.811 || p.d > p.q.depth - 0.36) && y > 2.714)) return true
    if (p.u > 15 && p.u < 28 && p.d > 18 && p.d < p.q.depth - 0.69 && y > 1.26) return false
  }
  if (a === 2 && p.d < 3.491) return y > 3.52 || (p.d > 2.36 && abs(p.u) > 3.163)
  if (a === 3) return y > 3.67 || blocked(p, a, 0.14)
  if (a === 4 && y > 1.33) return !yard(p.q, p.u, p.d)
  return blocked(p, a, 0.17)
}
