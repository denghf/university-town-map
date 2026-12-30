import { signBase, quayFloor, dockVehicle, quayEye, dockStairs } from './landingPlan.js'
import { residenceVenues } from './residencePlan.js'
import { carObstacle, venueSteps, venueFloor, venueEye, venueName } from './publicPlans.js'
import { geoVehicle } from './gpPlan.js'
import { mediaSteps, theatre, pressName, pressFloor, pressObstruction } from './mediaPlan.js'
import { moot, lawName, lawFloor, lawObstruction } from './lawPlan.js'
import { facultyFloor, facultyObstruction, facultyName, northBeds } from './northPlan.js'
import { xiao, wings, towers, xiaoPosts, xiaoFloor, xiaoName, xiaoObstruction } from './xiaoPlan.js'
import { colonnade } from './researchPlan.js'
import { tablesAt, diningName, diningFloor, diningObstruction } from './diningPlan.js'
import { stepProfile, aisleSteps, teachingFloor, teachingName, teachingObstruction } from './studyPlan.js'
import obstacles from '../../data/east-heights.json' with { type: 'json' }
import survey from '../../data/sysu.json' with { type: 'json' }
import { clamp } from '../shared/math.js'

import { hill } from './relief.js'
export { survey, hill }
export const north = (x, z) => x > -1310 && x < 40 && z < -2610 && z > -4320
import { library } from './libraryLayout.js'
export { library }
export { libraryFloor } from './libraryPlan.js'
import { arena } from './arenaPlan.js'
export { arena, arenaFloor } from './arenaPlan.js'
export { aquatic, poolFloor } from './trainingPlan.js'
export const gateX = -490.69,
  gateZ = -4147.63
export const rowsAtGate = [-1.728, 1.728]
export const piers = [-11.91, -8.05, -3.08, 3.08, 8.05, 11.91]
import { stand, standFloor, standName, standWall } from './standPlan.js'
export { stand, standFloor } from './standPlan.js'
export const statue = [-489.67, -3933.6]

export function inside(ring, x, z) {
  let v = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [u, w] = ring[i],
      [a, b] = ring[j]
    if (w > z !== b > z && x < ((a - u) * (z - w)) / (b - w) + u) v = !v
  }
  return v
}
export function belongs(x, z) {
  return north(x, z) && survey.outline.some((q) => inside(q.p, x, z))
}
export function segment(x, z, a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1]
  const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1)
  const X = a[0] + t * dx,
    Z = a[1] + t * dz
  return { x: X, z: Z, d: Math.hypot(x - X, z - Z), angle: Math.atan2(dx, -dz), t }
}
export function onLine(x, z, line) {
  let best = null
  for (let i = 1; i < line.length; i++) {
    const p = segment(x, z, line[i - 1], line[i])
    if (!best || p.d < best.d) best = { ...p, i }
  }
  return best
}
export function bridgeY(i, t) {
  return i === 1 ? Math.min(1, t * 1.18) * 6.2 : i === 3 ? Math.min(1, (1 - t) * 1.17) * 6.2 : 6.2
}
export const cross = survey.crossing
export function across(a, b) {
  return [cross.x + a * cross.dx - b * cross.dz, cross.z + a * cross.dz + b * cross.dx]
}
export function crossing(x, z) {
  const X = x - cross.x,
    Z = z - cross.z
  return [X * cross.dx + Z * cross.dz, Z * cross.dx - X * cross.dz]
}
// Sample the per-metre section shared by the game, route compiler and Blender.
// An upper-road vehicle keeps its ground datum while crossing the tunnel roof.
export function trench(b) {
  if (b < cross.lo || b > cross.hi) return null
  const i = Math.min(Math.floor(b) - cross.lo, cross.rows.length - 2),
    t = b - i - cross.lo
  const p = cross.rows[i],
    q = cross.rows[i + 1]
  return {
    mid: p[0] + (q[0] - p[0]) * t,
    half: p[1] + (q[1] - p[1]) * t,
    y: p[2] + (q[2] - p[2]) * t,
    covered: b >= cross.north && b <= cross.south,
  }
}
export function channel(a, b) {
  const row = trench(b)
  return [...across((row?.mid || 0) + a, b), row?.y || 0]
}
export function cutWall(x, z, alt, r = 0.25, eye = alt + 1.63) {
  if (alt >= -0.05 || x < -917 || x > -742 || z < -3267 || z > -3014) return false
  const [a, b] = crossing(x, z),
    t = trench(b)
  if (!t) return eye < r
  if (Math.abs(a - t.mid) > t.half - r - 0.164) return eye < 0.32 + r
  if (eye < t.y + r + 0.09) return true
  return t.covered && eye > -0.862 - r
}
export function roadY(x, z, prev = 0) {
  if (!north(x, z)) return 0
  const [a, b] = crossing(x, z)
  if (Math.abs(a) < 29) {
    const row = trench(b)
    if (row && Math.abs(a - row.mid) < row.half && (prev < -0.38 || (!row.covered && row.y > -0.89)))
      return row.y
  }
  return hill(x, z)
}
// Parameters shared with the foot planting and chase camera solvers.
export const eastStairs = [
  ...[-1, 1].map((s) => ({
    x: library.x + 8.66 * s,
    z: library.z - library.run - 3.3,
    w: 11.55,
    d: library.run,
    n: library.steps,
    h: library.top,
    rails: [-5.78, 5.78],
  })),
  {
    x: arena.x,
    z: arena.z + arena.landing - arena.run,
    w: 23.94,
    d: arena.run,
    n: arena.steps,
    h: arena.top,
    rails: arena.rails,
  },
].map((q) => ({ ...q, sn: 0, cs: -1, base: 0, dd: q.d / q.n, straight: true }))
eastStairs.push(
  ...dockStairs,
  ...venueSteps,
  ...mediaSteps,
  theatre.stair,
  moot.stair,
  xiao.stair,
  ...xiao.upper,
  ...wings.stairs,
  ...towers.stairs,
  ...stepProfile,
  ...aisleSteps,
  ...tablesAt.flatMap((b) => b.hub.stairs)
)
eastStairs.push(
  ...stand.aisles.map((delta) => ({
    ...stand,
    z: stand.z + delta,
    w: 2.47,
    base: 0,
    dd: stand.d / stand.n,
    rails: [-1.2, 1.2],
    sn: 1,
    cs: 0,
    straight: true,
  }))
)
export function eastRoom(x, z, alt) {
  if (!north(x, z)) return null
  if (alt < -0.05 && quayFloor(x, z, alt) != null) return '谷河龙舟码头'
  const academic =
    teachingName(x, z, alt) ||
    diningName(x, z, alt) ||
    xiaoName(x, z, alt) ||
    facultyName(x, z, alt) ||
    lawName(x, z, alt) ||
    pressName(x, z, alt) ||
    venueName(x, z, alt)
  if (academic) return academic
  return standName(x, z, alt) || null
}
export function cameraInsideWall(x, z, y) {
  if (!north(x, z)) return false
  return (
    quayEye(x, z, y) ||
    teachingObstruction(x, z, y) ||
    diningObstruction(x, z, y) ||
    xiaoObstruction(x, z, y) ||
    facultyObstruction(x, z, y) ||
    lawObstruction(x, z, y) ||
    pressObstruction(x, z, y) ||
    venueEye(x, z, y) ||
    standWall(x, z, y)
  )
}
export function raisedWalk(x, z, prev) {
  const dock = quayFloor(x, z, prev)
  if (dock !== undefined) return dock
  const visit = venueFloor(x, z, prev)
  if (visit !== undefined) return visit
  const media = pressFloor(x, z, prev)
  if (media !== undefined) return media
  const law = lawFloor(x, z, prev)
  if (law !== undefined) return law
  const faculty = facultyFloor(x, z, prev)
  if (faculty !== undefined) return faculty
  const atrium = xiaoFloor(x, z, prev)
  if (atrium !== undefined) return atrium
  const meal = diningFloor(x, z, prev)
  if (meal !== undefined) return meal
  const teaching = teachingFloor(x, z, prev)
  if (teaching !== undefined) return teaching
  if (x > -384 && x < -353 && z > -3605 && z < -3476) {
    const h = standFloor(x, z, prev)
    if (h !== undefined) return h
  }
  if (x > -622 && x < -566 && z < -3298 && z > -3412) {
    const near = onLine(x, z, survey.skywalk),
      y = bridgeY(near.i, near.t)
    // A nearest point on an end cap is outside the sloped deck. Leaving
    // either ramp must not hit the guardrails along its sides.
    if ((near.i === 1 && near.t === 0) || (near.i === 3 && near.t === 1)) return prev < 0.5 ? undefined : null
    if (near.d < 2.52 && Math.abs(prev - y) < 0.5) return y
    if (near.d < 2.93 && y < 2.18) return null
    if (prev > 0.47) return null
  }
  return undefined
}

const heights = new Map()
function high(x, z, u, v, h) {
  const o = { x, z, u, v, h }
  for (let i = Math.floor(x / 24); i <= Math.floor(u / 24); i++)
    for (let j = Math.floor(z / 24); j <= Math.floor(v / 24); j++) {
      const k = i * 10000 + j
      if (!heights.has(k)) heights.set(k, [])
      heights.get(k).push(o)
    }
}
for (const b of survey.buildings) high(...b.bounds, b.height + (b.kind === 'library' ? 2 : 3.9))
for (const [x, z, h, a, d] of survey.cranes) {
  high(x - 3, z - 3, x + 3, z + 3, h + 10)
  for (let t = -14; t <= d + 1; t += 3) {
    const u = x + Math.cos(a) * t,
      v = z - Math.sin(a) * t
    const r = t < 4 ? 3.7 : 2.7
    high(u - r, v - r, u + r, v + r, h + Math.max(2.8, 10 - Math.max(0, t) * 0.2))
  }
}
for (const [x, z, h, r] of survey.cypress.trees) high(x - r, z - r, x + r, z + r, h + 1.26)
for (const [x, z, , h] of survey.trees) high(x - 2.8, z - 2.8, x + 2.8, z + 2.8, h + hill(x, z) + 0.6)
for (const [x, z] of survey.lamps) high(x - 0.5, z - 0.5, x + 0.5, z + 0.5, 6.2)
for (const [x, z, w, d, h] of survey.hills) high(x - w, z - d, x + w, z + d, h + 1)
high(-620, -3955, -552, -3901, 26.2)
high(-621, -3878, -552, -3820, 25.1)
high(-504, -4151, -477, -4144, 12.7)
high(-493, -3937, -486, -3930, 7)
high(-615, -3402, -573, -3303, 8.2)
high(-906, -3225, -777, -3086, 2.42)
high(-383, -3603, -356, -3477, 17)
for (const [x, z] of [
  [-844, -3420],
  [-754, -3420],
  [-844, -3301],
  [-754, -3301],
  [-350, -3604],
  [-250, -3604],
  [-350, -3476],
  [-250, -3476],
])
  high(x - 2, z - 2, x + 2, z + 2, 19.7)
// Survey cells are conservative around forest crowns. The raster extends
// them to the actual surfaces of the finished editable East Campus model.
let overhead
export function structureHeight(x, z, r = 0) {
  const { left, top, width: w, height: h, step } = obstacles
  if (!overhead) {
    overhead = new Uint8Array(w * h)
    const runs = atob(obstacles.rle)
    let cursor = 0
    for (let i = 0; i < runs.length; i += 2) {
      const n = runs.charCodeAt(i)
      overhead.fill(runs.charCodeAt(i + 1), cursor, cursor + n)
      cursor += n
    }
    if (cursor !== overhead.length) throw Error('Incomplete East Campus height field')
  }
  const a = Math.max(0, Math.floor((x - r - left) / step))
  const b = Math.min(w - 1, Math.floor((x + r - left) / step))
  const d = Math.min(h - 1, Math.floor((z + r - top) / step))
  let result = 0
  for (let j = Math.max(0, Math.floor((z - r - top) / step)); j <= d; j++) {
    const end = b + j * w
    for (let i = a + j * w; i <= end; i++) if (overhead[i] > result) result = overhead[i]
  }
  return result * 0.25
}
export function eastClearance(x, z, r = 6) {
  if (!north(x, z)) return 0
  let top = structureHeight(x, z, r)
  for (let a = Math.floor((x - r) / 24); a <= Math.floor((x + r) / 24); a++)
    for (let b = Math.floor((z - r) / 24); b <= Math.floor((z + r) / 24); b++) {
      const list = heights.get(a * 10000 + b)
      if (list)
        for (const o of list)
          if (o.h > top && x + r >= o.x && x - r <= o.u && z + r >= o.z && z - r <= o.v) top = o.h
    }
  return top
}
export function addCampusSolids(solid) {
  solid.poly(signBase, '谷河码头路牌')
  for (const q of survey.woods)
    for (const [key, x, z, , a, w, d] of q.fittings) {
      const c = Math.cos(a),
        s = Math.sin(a),
        width = key === 'post' ? 0.244 : w
      const p = [
        [-0.5, -0.5],
        [-0.5, 0.5],
        [0.5, 0.5],
        [0.5, -0.5],
      ].map(([u, v]) => [x + c * u * width + s * v * d, z - s * u * width + c * v * d])
      solid.poly(
        { p, holes: [] },
        '林间' + { summit: '标石', motto: '校训石', seat: '座椅', post: '标识', lamp: '矮灯' }[key]
      )
    }
  for (const x of [-321.0252, -299.2392])
    for (const z of [-4219.941, -4206.63])
      solid.rect(x - 0.584, z - 0.584, x + 0.584, z + 0.584, '兰园1号连廊')
  for (const q of survey.plots) solid.poly(q, '樱园花坛')
  for (const q of northBeds) solid.poly(q, '学院花坛')
  for (const q of xiaoPosts) solid.poly(q, '筱园门廊石柱')
  for (const q of colonnade) solid.poly(q, '兰园门廊石柱')
  for (const s of [-1, 1])
    for (const j of [-1, 1]) {
      const x = -302.663 + s * 4.347,
        z = -4118.655 + j * 10.332
      solid.rect(x - 0.55, z - 0.567, x + 0.55, z + 0.567, '兰园连廊')
    }
  for (const q of survey.works) solid.poly(q, '施工围挡')
  for (const b of survey.buildings) {
    if (b.kind === 'link') continue
    if (b.kind === 'library') {
      const { x, z } = library
      solid.rect(x - 45.4, z, x - 11.12, z + 84.36, '图书馆')
      solid.rect(x + 11.12, z, x + 45.4, z + 84.36, '图书馆')
      solid.rect(x - 11.12, z + 34.02, x + 11.12, z + 84.36, '图书馆')
      solid.rect(x - 11.1, z, x + 11.1, z + 4, '基座')
      continue
    }
    solid.poly(b, '建筑')
  }
  // The porches stand outside the OSM footprint. Cars, ambient actors
  // and the route compiler must see the same pillars as the walking plan.
  for (const venue of residenceVenues) {
    for (const o of venue.structure.objects) {
      if (o.key !== 'gate') continue
      const p = [
        [-0.5, -0.5],
        [-0.5, 0.5],
        [0.5, 0.5],
        [0.5, -0.5],
      ].map(([u, v]) => venue.point(o.x + o.w * u, o.z + o.d * v).slice(0, 2))
      solid.poly({ p, holes: [] }, '宿舍门廊')
    }
  }
  for (const entry of survey.portals) {
    for (const pier of entry.piers) solid.poly(pier, entry.booth ? '门卫室' : '门柱')
    if (entry.booth) continue
    const { x, z, a, widths } = entry,
      c = Math.cos(a),
      s = Math.sin(a)
    for (let i = 0; i < 2; i++) {
      const mid = (widths[i] - 0.476) * (i ? 1 : -1)
      const p = [
        [-0.153, -0.54],
        [0.153, -0.54],
        [0.153, -3.169],
        [-0.153, -3.169],
      ].map(([u, v]) => [x + c * (mid + u) + s * v, z - s * (mid + u) + c * v])
      solid.poly({ p, holes: [] }, '校门门扇')
    }
  }
  function barrier(rail, r, name) {
    for (let j = 1; j < rail.length; j++) {
      const [x, z] = rail[j - 1],
        [u, v] = rail[j],
        d = Math.hypot(u - x, v - z)
      if (d < 0.01) continue
      const a = (r * (v - z)) / d,
        b = (r * (x - u)) / d
      solid.poly(
        {
          p: [
            [x + a, z + b],
            [u + a, v + b],
            [u - a, v - b],
            [x - a, z - b],
          ],
          holes: [],
        },
        name
      )
    }
  }
  for (const rail of survey.bankRails) barrier(rail, 0.155, '桥栏')
  for (const wall of survey.walls) barrier(wall, 0.207, '校园围墙')
  for (const s of [-1, 1])
    for (const z of [-4098, -4083, -4068]) {
      const x = -490.76 + s * 7.98
      solid.rect(x - 3.3, z - 5.25, x + 3.3, z + 5.25, '花坛')
    }
  for (const x of piers)
    for (const r of rowsAtGate) {
      const X = gateX + x,
        Z = gateZ + r,
        s = Math.sign(r)
      solid.rect(X - 0.733, Z - 0.774, X + 0.733, Z + 0.774, '牌坊石柱')
      solid.rect(X - 0.461, Z + s * 1.161 - 0.797, X + 0.461, Z + s * 1.161 + 0.797, '抱鼓石')
      solid.rect(X - 1.016, Z + s * 2.635 - 0.778, X + 1.016, Z + s * 2.635 + 0.778, '牌坊绿篱')
    }
  for (const s of [-1, 1]) {
    const u = gateX + s * 16.04
    solid.rect(u - 2.14, gateZ - 6.72, u + 2.14, gateZ - 6.28, '校名石')
  }
  solid.rect(statue[0] - 1.92, statue[1] - 1.92, statue[0] + 1.92, statue[1] + 1.92, '纪念像')
  for (const [x, z] of survey.lamps) solid.tree(x, z, 0.14)
  for (const [x, z, h] of survey.cypress.trees) solid.tree(x, z, 0.207 + 0.012 * h)
  for (const [i, [x, z, , , row]] of survey.trees.entries()) {
    if (survey.wells[i]) {
      const r = survey.wells[i] * 0.5 + 0.09
      solid.rect(x - r, z - r, x + r, z + r, '树池')
    } else solid.tree(x, z, row ? 0.32 : 0.25)
  }
  for (const [list, w, d, label] of [
    [survey.boards, 3.28, 0.54, '校园导览图'],
    [survey.bins, 1.209, 0.611, '分类垃圾箱'],
    [survey.racks, 5.458, 2.119, '单车架'],
    [survey.signs, 0.23, 0.24, '路牌'],
  ])
    for (const [x, z, a] of list) {
      const c = Math.cos(a),
        s = Math.sin(a)
      const p = [
        [-0.5, -0.5],
        [-0.5, 0.5],
        [0.5, 0.5],
        [0.5, -0.5],
      ].map(([u, v]) => [x + c * u * w + s * v * d, z - s * u * w + c * v * d])
      solid.poly({ p, holes: [] }, label)
    }
  for (const [x, z, a] of survey.benches) {
    const c = Math.cos(a),
      s = Math.sin(a)
    solid.poly(
      {
        p: [
          [-1, -0.29],
          [-1, 0.29],
          [1, 0.29],
          [1, -0.29],
        ].map(([u, v]) => [x + c * u + s * v, z - s * u + c * v]),
        holes: [],
      },
      '座椅'
    )
  }
  for (const [x, z] of [
    [-608.02, -3385.57],
    [-580.44, -3320.09],
  ])
    solid.tree(x, z, 0.58)
}
export function vehicleBarrier(x, z, r, alt) {
  if (!north(x, z)) return null
  if (dockVehicle(x, z, r)) return '码头步道'
  const publicEdge = carObstacle(x, z, r)
  if (publicEdge) return publicEdge
  if (geoVehicle(x, z, r)) return '地理学院台阶'
  if (x > stand.x - 18 - r && x < stand.x + r && Math.abs(z - stand.z) < 56.5 + r) return '东田径场看台'
  if (Math.abs(x - library.x) < 15 + r && z > library.z - library.run - 3.3 - r && z < library.z + 40)
    return '图书馆台阶'
  if (Math.abs(x - arena.x) < 12.4 + r && z > arena.z + arena.landing - arena.run - r && z < arena.z - 33)
    return '体育馆台阶'
  if (x > -625 && x < -566 && z < -3298 && z > -3412) {
    const p = onLine(x, z, survey.skywalk)
    if (p.d < 3 + r && bridgeY(p.i, p.t) < 3.26) return '人行天桥'
  }
  const [a, b] = crossing(x, z)
  if (Math.abs(a) < 32) {
    const t = trench(b)
    if (t) {
      const edge = Math.abs(a - t.mid) - t.half
      if (!t.covered || alt < -0.62) {
        if (Math.abs(edge) < r + 0.326) return '下穿挡墙'
        if (edge < 0 && t.y < alt - 1.092) return '护栏'
      }
      if (
        alt > -0.62 &&
        edge < r + 0.32 &&
        Math.min(Math.abs(b - cross.north), Math.abs(b - cross.south)) < r + 0.196
      )
        return '护栏'
    }
  }
  return null
}
