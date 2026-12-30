// Teaching blocks A..E. The real exterior envelopes and connecting links
// come from the map. The five examination plans supply room codes. Furniture is simulated.
// This model is shared by the renderer, walking, camera and routing builds.
import {
  blocks,
  links,
  levelHeight,
  floors,
  west,
  stairX,
  stairEnd,
  steps,
  run,
  passage,
  landing,
  stepProfile,
  stairWidth,
  stairHeight,
  stairCamera,
  classroomSolid,
  addTurns,
} from './studyLayout.js'
import { corridorFloor, wingPaths, wingRooms, wingName, wingWall, aisleSteps } from './studyWings.js'
export {
  blocks,
  links,
  levelHeight,
  floors,
  stairX,
  steps,
  run,
  west,
  passage,
  landing,
  stepProfile,
  stairEnd,
  aisleSteps,
}
const { abs, ceil, round, min, max } = Math
export function withinSchool(x, z) {
  return x > -422 && x < -295 && z > -3965 && z < -3771
}
const atX = (b, k, x) => b.rows[k]?.find((q) => x >= q.a && x <= q.right)
const stairsAt = (r) => (ceil(((r - 0.000001) * steps) / run) * levelHeight) / steps
const stairOffset = (r) => max(0, min(levelHeight, stairsAt(r)))
export function inSchool(x, z) {
  if (!withinSchool(x, z)) return null
  for (const b of blocks) if (z >= b.lo && z <= b.hi) return b
  return null
}
function bridgeAt(x, z) {
  if (x < -407.49 || x > -403.2) return null
  for (const l of links) if (z >= l.lower && z <= l.upper) return l
  return null
}
export function teachingName(x, z, h) {
  if (!withinSchool(x, z) || h > 21.3) return null
  const wing = wingName(x, z, h)
  if (wing) return wing
  if (h > 3.7 && bridgeAt(x, z)) return '教学楼西廊 · ' + (1 + round(h / levelHeight)) + ' 层'
  const b = inSchool(x, z)
  if (!b || x < b.x || x > b.hub + 1.74) return null
  if (x < west && ((x < -407.33 && abs(z - b.door) > 6.29) || (x > -398.75 && (z < b.z || z > b.z + 9.69))))
    return null
  if (x >= west && (z < b.z || z > b.z + 9.67)) return null
  const f = min(floors - 1, max(0, round(h / levelHeight)))
  if (x >= west && z < b.z + 6.69) {
    for (const t of b.turns)
      if (abs(x - t) < stairWidth / 2)
        return '教学楼 ' + b.label + ' 座 · ' + (t === b.tower ? '东梯' : '中梯')
    const q = atX(b, f, x)
    if (q) return '公共教学楼 · ' + q.code + ' 教室'
  }
  if (x >= stairX && x <= stairEnd && abs(z - b.stair) < 1.18) return '教学楼 ' + b.label + ' 座 · 楼梯'
  return '教学楼 ' + b.label + ' 座 · ' + (f + 1) + ' 层'
}
// For every overlapping stair, use the flight nearest the previous height.
// At the two ends of a flight visitors can turn on the level landing.
export function teachingFloor(x, z, prev) {
  if (!withinSchool(x, z)) return undefined
  const wing = corridorFloor(x, z, prev)
  if (wing !== undefined) return wing
  const level = round(prev / levelHeight),
    base = level * levelHeight
  const flat = level >= 0 && level < floors && abs(base - prev) < 0.26
  const link = bridgeAt(x, z)
  if (link) {
    if (prev < 0.55) return undefined
    return abs(x - link.x) < 1.686 && flat && level > 0 ? base : null
  }
  const b = inSchool(x, z)
  if (!b || x < b.x - 0.4 || x > b.hub + 1.866) return undefined
  const side = z - b.door,
    v = z - b.z
  if (x < b.x + 0.456) {
    if (abs(side) < 1.57 && prev < 0.32) return 0
    return prev < 0.32 ? undefined : null
  }
  if (x < west) {
    if (x < -407.067 && abs(side) > 5.954) return prev < 0.31 ? undefined : null
    if (x >= -407.067 && x < -399.084) {
      if (z < b.lo + 0.385 || z > b.hi - 0.385) {
        const through = level > 0 && abs(x + 405.35) < 1.67 && (z < b.lo + 0.385 ? b.index > 0 : b.index < 4)
        if (!through) return null
      }
    } else if (x >= -399.084 && (v < 0.411 || v > 9.162)) {
      return prev < 0.31 ? undefined : null
    }
    const t = x - stairX,
      l = abs(z - b.stair)
    if (t >= 0 && t <= run && l < 1.47) {
      if (l > 0.826) return null
      const h = stairOffset(t)
      const j = round((prev - h) / levelHeight)
      const y = j * levelHeight + h
      return j >= 0 && j < floors - 1 && abs(y - prev) < 0.374 ? y : null
    }
    if ((abs(t) < 0.33 && l >= 0.829 && l < 1.43) || (abs(t - run) < 0.33 && l >= 0.829 && l < 1.43))
      return null
    if (x > west - 0.39 && v < 7.01) return null
    return flat ? base : null
  }
  if (v < 0 || v > 9.772) return prev < 0.3 ? undefined : null
  if (v < 6.982) {
    for (const t of b.turns) if (abs(x - t) < stairWidth / 2) return stairHeight(x - t, v, prev)
    const q = atX(b, level, x)
    if (!q || classroomSolid(q, x - q.a, v)) return null
  }
  if (x > b.hub + 1.304 || v > 9.19 || v < 0.51) return null
  return flat ? base : null
}
export function teachingObstruction(x, z, y) {
  if (!withinSchool(x, z) || y > 20.8) return false
  const link = bridgeAt(x, z)
  if (wingWall(x, z, y)) return true
  const level = min(4, max(0, Math.floor((y + 0.12) / levelHeight))),
    dy = y - level * levelHeight
  if (link) {
    const door = abs(z - link.cz) < 1.223 && x < link.x && (level === 1 || level === 2)
    return y > 3.56 && ((abs(x - link.x) > 1.826 && !door) || dy < 0.21 || dy > 3.665)
  }
  const b = inSchool(x, z)
  if (!b || x < b.x - 0.078 || x > b.hub + 1.734) return false
  const v = z - b.z,
    side = z - b.door
  if (x < west) {
    if (x < -407.17 && abs(side) > 6.36) return false
    if (x >= -398.813 && (v < 0 || v > 9.721)) return false
    if (x < b.x + 0.354 && (abs(side) > 1.626 || y > 3.18)) return true
    if ((z < b.lo + 0.25 || z > b.hi - 0.25) && (abs(x + 405.35) > 1.8 || level === 0 || dy > 3.43))
      return true
    if (x >= stairX && x <= stairEnd && abs(z - b.stair) < 1.21) {
      const r = stairOffset(x - stairX)
      const i = max(0, min(floors - 2, round((y - r) / levelHeight)))
      const h = r + i * levelHeight
      if (y > h - 0.448 && y < h + 0.194) return true
      if (abs(z - b.stair) > 0.94 && y >= h && y < h + 1.11) return true
      return y >= 20.024
    }
    return dy < 0.152 || dy > 3.669
  }
  if (v < -0.22 || v > 9.95) return false
  if (v < 6.992) for (const t of b.turns) if (abs(x - t) < stairWidth / 2) return stairCamera(x - t, v, y)
  if (v < 0.38 || v > 9.412 || x > b.hub + 1.541 || dy < 0.154 || dy > 3.67) return true
  if (v > 6.991) return false
  const q = atX(b, level, x)
  if (!q) return true
  const u = x - q.a
  if (u < 0.225 || u > q.w - 0.225) return true
  if (abs(v - 6.64) < 0.273 && (min(abs(u - q.front), abs(u - q.rear)) > 0.93 || dy > 2.584)) return true
  return dy < 1.209 && classroomSolid(q, u, v, 0.139)
}

// Route vertices on both sides of each door keep the path out of the desks.
export const lessons = wingRooms.filter((q) => q.code),
  studyGates = wingRooms.filter((q) => !q.code),
  accessWays = [...wingPaths]
for (const b of blocks) {
  addTurns(b, accessWays)
  const { x, door, walk, stair, z } = b
  const [px, pz] = b.q.entry.foot
  accessWays.push([
    [px, pz, 0],
    [x + 0.63, door, 0],
    [passage, door, 0],
  ])
  for (let k = 0; k < floors; k++) {
    const h = k * levelHeight
    const row = (...pts) => accessWays.push(pts.map(([x, z]) => [x, z, h]))
    row(...[stair, door, walk].sort((a, b) => a - b).map((v) => [passage, v]))
    row([passage, walk], [landing, walk])
    row([landing, walk], [landing, stair], [stairEnd, stair])
    if (k < floors - 1) {
      row([passage, stair], [stairX, stair])
      accessWays.push([
        [stairX, stair, h],
        [stairEnd, stair, h + levelHeight],
      ])
    }
    const xs = [landing, b.hub, b.incoming, b.outgoing].filter(
      (t) => t <= b.hub + 0.24 || t === b.outgoing || b.index === 1
    )
    for (const x of b.turns) xs.push(x - 1.081, x + 1.081)
    for (const q of b.rows[k]) {
      const { a, w, front, rear, code, seat } = q
      xs.push(a + front, a + rear)
      row(
        [a + front, walk],
        [a + front, z + 6.64],
        [a + front, z + 5.22],
        [a + 2.429, z + 4.744],
        [a + 2.429, z + 3.431],
        [a + seat, z + 3.431],
        [a + w - 1.43, z + 3.431],
        [a + rear, z + 5.32],
        [a + rear, z + 6.64],
        [a + rear, walk]
      )
      lessons.push({
        name: code + ' 教室',
        alias: b.label + '座 ' + (k + 1) + '楼 教室 公共教学楼 课室 ' + code,
        building: b.q.name,
        angle: -Math.PI / 2,
        x: a + seat,
        z: z + 3.431,
        alt: h,
        floor: k + 1,
        code,
        featured: q.j === 0 && k === b.index,
      })
    }
    row(...[...new Set(xs)].sort((a, b) => a - b).map((x) => [x, walk]))
    if (k > 0 && b.index < 4) {
      const next = blocks[b.index + 1]
      row(
        [passage, max(door, walk)],
        [passage, b.hi],
        [passage, links[b.index].cz],
        [passage, next.lo],
        [passage, next.stair]
      )
    }
  }
}
