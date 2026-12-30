// Teaching plan based on the five published examination floor diagrams.
// Codes run east to west. The old room slots in the game were uniform,
// while the west side rooms and four east lecture halls vary with level.
import survey from '../../data/sysu.json' with { type: 'json' }
const { abs, ceil, round, min, max } = Math
export const levelHeight = 4.08,
  floors = 5,
  west = -396.27
export const stairX = -405.04,
  run = 6.24,
  steps = 24,
  stairEnd = stairX + run
export const passage = -406.29,
  landing = -397.67
export const turn = { start: 5.678, stop: 2.318, rest: 1.344, n: 12, width: 2.053, half: 1.081 }
const headers = [
  [42, -3960.45, -331.824, -325.674, -325.674],
  [43, -3920.59, -334.171, -325.674, -325.743],
  [44, -3875.77, -334.277, -325.743, -333.907],
  [24, -3834.493, -342.394, -333.907, -343.248],
  [45, -3788.411, -347.846, -343.248, -343.248],
]
const key = (n) => '13880557' + n
export const part = (n) => survey.buildings.find((q) => q.id === key(n))
const centerGap = 4.542
export const stairWidth = centerGap
const H = levelHeight
function classes(b, k) {
  const i = b.index,
    aux = i > 0 && k < 2,
    n = [5, 3, 4, 3, aux ? 4 : 5][i]
  const result = []
  for (let j = 0; j < n; j++) {
    const half = b.middle != null
    const s = half && j >= n - 2
    const L = s ? b.middle + centerGap / 2 : west,
      R = !half || s ? b.east : b.middle - centerGap / 2
    const w = (R - L) / (half ? (s ? 2 : n - 2) : n)
    const a = s ? L + (j + 2 - n) * w : L + j * w
    const count = 1 + max(3, round((w - 6.581) / 0.956)),
      pitch = (w - 6.581) / (count - 1)
    const desks = Array.from({ length: count }, (_, m) => 3.682 + pitch * m)
    const code = b.label + (k + 1) + '0' + (n - j + Number(aux))
    result.push({
      a,
      w,
      right: a + w,
      desks,
      count,
      pitch,
      code,
      j,
      k,
      front: 1.74,
      rear: w - 1.568,
      seat: w * 0.54,
    })
  }
  return result
}
export const blocks = headers.map(([id, z, tower, incoming, outgoing], i) => {
  const q = part(id)
  const [x, door] = q.entry.center
  const lo = q.bounds[1],
    hi = q.bounds[3],
    label = 'ABCDE'[i]
  const east = tower - centerGap / 2
  const middle = i > 0 && i < 4 ? (west + east) * 0.5 : null
  const turns = middle === null ? [tower] : [middle, tower]
  const b = {
    q,
    id: q.id,
    label,
    index: i,
    x,
    z,
    lo,
    hi,
    door,
    stair: door - 3.64,
    walk: z + 8.18,
    east,
    middle,
    turns,
    incoming,
    outgoing,
    tower,
    hub: [-325.674, -329.91, -330.141, -338.093, -343.248][i],
  }
  b.rows = Array.from({ length: floors }, (_, k) => classes(b, k))
  return b
})
export const links = blocks.slice(0, -1).map((b, i) => {
  const q = part(38 + i),
    westRoom = part(25 + i)
  return { q, id: q.id, lower: b.hi, upper: blocks[i + 1].lo, x: -405.35, westRoom, i, cz: westRoom.c[1] }
})
export const stepProfile = blocks.flatMap((b) =>
  Array.from({ length: floors - 1 }, (_, i) => ({
    x: stairX,
    z: b.stair,
    sn: -1,
    cs: 0,
    base: H * i,
    w: 2.311,
    d: run,
    h: H,
    dd: run / steps,
    n: steps,
    straight: true,
    rails: [-1.13, 1.13],
  }))
)
const { start, stop, rest, n, half, width } = turn
for (const b of blocks)
  for (const x of b.turns)
    for (let i = 0; i < floors - 1; i++)
      for (const j of [-1, 1]) {
        stepProfile.push({
          x: x + j * half,
          z: b.z + (j < 0 ? start : stop),
          sn: 0,
          cs: -j,
          base: H * (i + (j + 1) * 0.25),
          w: width,
          d: start - stop,
          h: H / 2,
          dd: (start - stop) / n,
          n,
          straight: true,
          rails: [-0.98, 0.98],
        })
      }
export function stairHeight(x, v, prev) {
  if (v < 0.544 || abs(x) > 2.057) return null
  if (v < stop) {
    const k = round(prev / H - 0.5)
    return k >= 0 && k < 4 && abs((k + 0.5) * H - prev) < 0.423 ? (k + 0.5) * H : null
  }
  if (v < start) {
    if (abs(abs(x) - half) > 0.722) return null
    const t = (x < 0 ? start - v : v - stop) / (start - stop)
    const h = ((Number(x > 0) + ceil(t * n - 0.000001) / n) * H) / 2
    const k = round((prev - h) / H)
    return k >= 0 && k < 4 && abs(prev - h - k * H) < 0.357 ? h + k * H : null
  }
  if (v < start + 0.344 && abs(abs(x) - half) > 0.743) return null
  const k = round(prev / H)
  if (k < 0 || k > 4 || abs(prev - k * H) > 0.325) return null
  if (v < start + 0.44 && ((x < 0 && k === 4) || (x > 0 && k === 0))) return null
  return k * H
}
export function stairCamera(x, v, y) {
  if (abs(x) > 2.11 || v < 0.335) return true
  if (v < stop) {
    const h = H * (round(y / H - 0.5) + 0.5)
    return y < 2.19 || y > 20.027 || (y - h < 0.147 && h - y < 0.395)
  }
  if (v < start + 0.109) {
    const t = max(0, min(1, (x < 0 ? start - v : v - stop) / (start - stop)))
    const h = ((Number(x > 0) + ceil(t * n - 0.000001) / n) * H) / 2
    const k = max(0, min(3, round((y - h) / H)))
    const a = y - h - k * H
    return y > 20.016 || (abs(abs(x) - half) > 0.799 && a < 1.351 && a > -0.472) || (a > -0.446 && a < 0.203)
  }
  return y > 20.016 || abs(y - H * round(y / H)) < 0.35
}
export function addTurns(b, paths) {
  for (const x of b.turns)
    for (let k = 0; k < 4; k++) {
      const u = x - half,
        w = x + half,
        z = b.z,
        y = k * H,
        m = y + H / 2,
        t = y + H
      paths.push([
        [u, b.walk, y],
        [u, z + start, y],
        [u, z + stop, m],
        [u, z + rest, m],
        [w, z + rest, m],
        [w, z + stop, m],
        [w, z + start, t],
        [w, b.walk, t],
      ])
    }
}
export function classroomSolid(q, u, v, r = 0.27) {
  if (u < 0.092 + r || u > q.w - 0.092 - r || v < 0.164 + r) return true
  const closest = min(abs(u - q.front), abs(u - q.rear))
  if (abs(v - 6.64) < 0.11 + r && closest > 1.03 - r) return true
  if (v > 6.68) return false
  if (u > 0.61 - r && u < 1.48 + r && v > 2.14 - r && v < 4.612 + r) return true
  if ((v > 1.087 - r && v < 2.892 + r) || (v > 3.982 - r && v < 5.827 + r)) {
    const k = round((u - q.desks[0]) / q.pitch)
    if (k >= 0 && k < q.count && abs(u - q.desks[k]) < 0.423 + r) return true
  }
  return false
}
