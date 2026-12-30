import data from '../../data/geography.json' with { type: 'json' }
import { indoorPlan, contains } from './indoorPlan.js'
import { geoName } from './gpPlan.js'
import { lectureName } from './geoLecturePlan.js'
const { x: X, z: Z, studios } = data
const { abs, min } = Math
const study = data.levels.map(() => [])
const plans = data.levels.map(() => [])
const sides = [-1, 1]
export const geoStudios = studios
const near = (x, z) => x >= X - 142 && x < X - 32 && z > Z - 72 && z < Z + 71
function inside(x, z) {
  if (x <= -138.95 || x >= -37.03) return false
  return data.levels.some((q) => q.slabs.some((t) => contains(t.p, x, z)))
}
for (const q of studios) {
  const { k, x, z, w, d, kind, s } = q
  plans[k].push(q)
  const add = (name, a, b, width, depth, height, n = 0) => {
    study[k].push({ x: x + a, z: z + b, w: width, d: depth, h: height, name, n, q })
  }
  const half = min(w * 0.5 - 1.261, 9.542)
  const draw = kind === 'drawing',
    desk = kind === 'studio' || draw
  const rows = draw && d < 11 ? 2 : draw ? 3 : 2
  for (const side of sides) {
    if (desk) {
      const n = draw ? 4 : q.seats / 4 === 9 && side < 0 ? 4 : 5
      const span = min(half - 1.223, (draw ? 1.734 : 1.5) * n)
      const gap = draw ? 2.668 : 4.597
      for (let j = 0; j < rows; j++) {
        add(
          kind,
          side * (1.236 + span * 0.5),
          (j - (rows - 1) * 0.5) * gap,
          span,
          draw ? 1.787 : 2.953,
          draw ? 1.177 : 1.492,
          n
        )
      }
    } else if (kind === 'meeting') {
      if (side === 1) {
        add('meeting', 0, 0, 14.342, 4.298, 1.341, 28)
        add('visitors', 0, -4.992, 13.842, 0.881, 1.232, 16)
      }
    } else if (kind === 'books') {
      for (let j = 0; j < 5; j++) add('books', side * (1.932 + j * 1.841), 0, 0.826, d - 3.367, 2.068)
    } else {
      for (const b of sides) add(kind, side * 4.531, 2.739 * b, 5.539, 3.153, 1.679)
    }
    const span = (w - 3.113) * 0.5
    add('frame', side * (1.551 + span * 0.5), -s * d * 0.5, span, 0.316, 3.172)
  }
}
export const studioBlocks = study
function room(i, x, z) {
  const match = plans[i]?.find((q) => abs(x - q.x) < q.w * 0.5 && abs(z - q.z) < q.d * 0.5)
  if (match) return '地理学院 · ' + match.name
  if (x < -114.77 && z > 42 && i === 3)
    return '地理学院 · ' + (z < 49 ? 'C405 室' : z > 53 ? 'C406 室' : 'C座西厅')
  const v = z < -19 ? 'A' : z > 22 ? 'C' : 'B'
  return '地理学院 · ' + v + '座 ' + (i + 1) + 'F'
}
function blocked(i, x, z, pad, y) {
  for (const q of study[i]) {
    if (y > q.h + pad || abs(x - q.x) > q.w * 0.5 + pad || abs(z - q.z) > q.d * 0.5 + pad) continue
    if (q.name === 'studio' && y > 1.029 + pad && abs(z - q.z) > 0.483 + pad) continue
    return true
  }
  return false
}
function drawFurniture(i, c, area) {
  for (const t of study[i]) {
    const x = t.x - t.w * 0.5,
      z = t.z - t.d * 0.5
    const w = t.w,
      d = t.d
    if (t.name === 'studio' || t.name === 'drawing') {
      for (let j = 0; j < t.n; j++) {
        area(x + (w * j) / t.n, z, w / t.n - 0.111, d, t.name === 'studio' ? '#a7bfce' : '#e1bd91')
        area(x + (w * j) / t.n, t.z - 0.101, w / t.n, 0.222, '#66808b')
      }
    } else
      area(
        x,
        z,
        w,
        d,
        { meeting: '#975941', terrain: '#7b985d', books: '#a4845a', atlas: '#648ba7', frame: '#785542' }[
          t.name
        ]
      )
  }
}
export const geoWing = indoorPlan(data, {
  near,
  inside,
  blocked,
  room,
  drawFurniture,
  title: '樱园4号',
  match: (p) => p.floor && p.building?.startsWith('樱园4号'),
})
for (const t of geoWing.rooms) if (t.building === '樱园4号B座') t.car = [-1209.512, -3416.251, 3.287]
const { stack } = geoWing
const base = geoWing.floor
// The raised curved colonnade and A104 surround two different voids.
// A valid point there must not be mistaken for the floor above.
geoWing.floor = (x, z, h) => {
  if (!near(x, z)) return
  if (h < 1.9 && lectureName(x, z, h) && x < X - 67.78) return
  if (h > 4.63 && h < 5.44 && geoName(x, z, h) && x > X - 85.04) {
    return
  }
  return base(x, z, h)
}
stack.inside = (x, z) => {
  if (!near(x, z)) return false
  return inside(x - X, z - Z) || !!geoName(x, z, 5.04) || !!lectureName(x, z, 0)
}
