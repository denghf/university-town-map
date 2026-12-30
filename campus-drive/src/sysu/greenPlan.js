// Floors 1–6 of Yingyuan 2. Shared figures describe the escape routes,
// furniture silhouettes and indoor map. East is positive X, south positive Z.
import site from '../../data/environment.json' with { type: 'json' }
import { indoorPlan, contains } from './indoorPlan.js'
import { env } from './environmentPlan.js'
const { x: X, z: Z, rooms, galleries } = site
const { abs } = Math
export const ecoObjects = site.levels.map(() => [])
const sides = [-1, 1]
for (const q of rooms) {
  const { l, t, r, b, k, kind, s, door } = q
  const x = (l + r) / 2,
    z = (t + b) / 2
  Object.assign(q, { x, z })
  const item = (type, x, z, w, d, h = 1.334, result = '#9a805b', r = 0) => {
    ecoObjects[k].push({ type, x, z, w, d, h, result, q, r })
  }
  for (const [a, c] of [
    [l, door - 1.012],
    [door + 1.012, r],
  ])
    item('frame', (a + c) * 0.5, s > 0 ? b : t, c - a, 0.201, 4.176, '#af8965')
  if (kind === 'long') {
    item('table', x, z, 3.099, 7.709, 1.381, '#9d5842', Math.PI / 2)
  } else if (kind === 'forum') {
    for (const v of sides) {
      item('delegate', x + v * 2.874, z - 0.25, 1.729, 7.151, 1.383, '#855a42', v)
      item('guest', x + v * 6.517, z - 0.18, 0.923, 7.523, 1.224, '#5b6061', v)
    }
    item('delegate', x, z + 3.889, 7.496, 1.872, 1.371, '#81583e', 0)
  } else if (kind === 'study' || kind === 'map') {
    for (const v of sides) {
      for (const i of sides) item(kind, x + v * 2.222, z + i * 2.484, 2.535, 2.921, 1.349, '#867662', i)
    }
  } else if (kind === 'books') {
    for (const v of sides) item('shelf', x, z + v * 3.384, 10.51, 0.828, 2.185, '#77614f')
    item('table', x, z, 8.732, 2.818)
  } else if (kind === 'table') {
    item('table', x, z, 9.366, 3.267)
  } else {
    item('counter', x + 0.473, z + 0.347, 5.662, 2.182)
    for (const v of sides) item('shelf', r - 1.782, z + v * 1.724, 1.778, 0.692, 2.185)
  }
}
for (const { k } of galleries) {
  for (const x of [4.185, 14.819])
    ecoObjects[k].push({ type: 'display', x, z: -7.648, w: 6.712, d: 2.144, h: 1.971, result: '#729686' })
}
const near = (x, z) => x > X - 17 && x < X + 69 && z > Z - 58 && z < Z + 10
function inside(u, v) {
  return contains(env.building.p, u + X, v + Z)
}
function blocked(i, x, z, r, y) {
  if (!i && x < 23) return false
  return ecoObjects[i].some((q) => y < q.h && abs(x - q.x) < q.w * 0.5 + r && abs(z - q.z) < q.d * 0.5 + r)
}
function room(i, x, z) {
  const o = rooms.find((q) => q.k === i && x > q.l && x < q.r && z > q.t && z < q.b)
  if (o) return o.name
  if (x < 23.48 && i) return galleries[i - 1].name
  return '环境学院 · ' + (z < -16 ? 'A' : 'B') + ' 座 ' + (i + 1) + '楼'
}
const venue = indoorPlan(site, {
  title: '樱园2号',
  near,
  inside,
  room,
  blocked,
  match: (p) => p.floor && p.building === '樱园2号',
  drawFurniture: (k, c, area) => {
    for (const b of ecoObjects[k]) area(b.x - b.w / 2, b.z - b.d / 2, b.w, b.d, b.result)
  },
})
export const ecoVenue = venue
