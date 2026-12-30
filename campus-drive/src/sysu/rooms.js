// On-foot locations and continuous approaches. Room nodes are part of
// the same world and never enable a second control mode/scene.
import { dockRooms, dockLinks } from './landingPlan.js'
import { arena, library } from './geo.js'
import { standRooms, standPaths, standStack, standMap } from './standPlan.js'
import { venues } from './publicPlans.js'
import { pressPaths, pressRooms, pressMap } from './mediaPlan.js'
import { lawRooms, lawPaths, mapCourt } from './lawPlan.js'
import { northRooms, northPaths, faculties } from './northPlan.js'
import { chemMap, towerMap } from './chemMap.js'
import { xiao, xiaoRooms, xiaoRoutes } from './xiaoPlan.js'
import { hubMap } from './hubPlan.js'
import { tablesAt, diningRooms, diningRoutes } from './diningPlan.js'
import { lessons, accessWays, studyGates } from './studyPlan.js'
import { campusClassMap } from './studyMap.js'
const { PI } = Math
export const rooms = [...standRooms]
rooms.push(
  ...dockRooms,
  ...lessons,
  ...studyGates,
  ...diningRooms,
  ...xiaoRooms,
  ...northRooms,
  ...lawRooms,
  ...pressRooms,
  ...venues.flatMap((v) => v.rooms)
)
export const indoorLinks = [
  ...standPaths,
  ...dockLinks,
  ...accessWays,
  ...diningRoutes,
  ...xiaoRoutes,
  ...northPaths,
  ...lawPaths,
  ...pressPaths,
  ...venues.flatMap((v) => v.paths),
]
const { x: X, z: Z } = arena
export function floorPlans(c, level = 1, mediaLevel = 1, stack, pick = 1) {
  const room = '#fff9e9',
    border = '#a28464'
  c.save()
  function area(x, z, w, d, tint = room) {
    c.fillStyle = tint
    c.fillRect(x, z, w, d)
  }
  function stairs(x, z, w, d, steps) {
    area(x, z, w, d)
    for (let i = 0; i < steps; i++) area(x, z + (d * i) / steps, w, 0.28, border)
  }
  function disc(x, z, r, tint) {
    c.fillStyle = tint
    c.beginPath()
    c.arc(x, z, r, 0, PI * 2)
    c.fill()
  }
  area(library.x - 11.12, library.z, 22.24, 34.1)
  area(library.x - 15.06, library.z - 3.3, 30.12, 3.38)
  for (const s of [-1, 1]) {
    stairs(library.x + s * 8.66 - 5.75, -3735.61, 11.5, 11.76, 14)
    disc(library.x + 10.44 * s, library.z + 1.31, 0.89, border)
    disc(library.x + 6.44 * s, library.z + 16.4, 0.56, border)
  }
  area(library.x - 2.5, -3735.61, 5, 11.76, '#82a675')
  area(X - 12.24, Z - 39.32, 24.48, 4.32)
  stairs(X - 11.98, Z + arena.landing - arena.run, 23.96, arena.run, 14)
  standMap(c, area, stack !== standStack || pick === 2)
  for (const q of tablesAt) {
    c.save()
    c.translate(q.x, q.z)
    c.rotate(q.a)
    c.scale(1, -1)
    const k = stack?.hallId === q.id ? pick : 1
    if (k > 2) hubMap(c, q, k - 1)
    else {
      area(-q.width, q.start, 2 * q.width, q.depth - q.start)
      for (const [x, z] of q.tables) area(x - 0.94, z - 0.478, 1.88, 0.956, '#dba373')
      for (const [x, z] of q.columns) disc(x, z, 0.32, border)
      area(-q.width, q.depth - 2.17, q.width * 2, 2.17, '#90b8ab')
    }
    stairs(q.x0 - 1.21, q.entry, 2.42, q.run, 12)
    if (k === 2 || k === 3) stairs(q.hub.x1 - 1.21, q.entry, 2.42, q.run, 12)
    c.restore()
  }
  c.save()
  c.translate(xiao.X, xiao.Z)
  c.rotate(xiao.angle)
  if (level <= 4) {
    area(xiao.left, -xiao.depth, xiao.right - xiao.left, 2 * xiao.depth)
    for (const [u, v] of xiao.cols) disc(u, v, 0.466, border)
    if (level >= 2) {
      const a = level === 2 ? xiao.end : -13.93
      area(a, -8.93, 16.83 - a, 17.86, '#cabfa9')
      area(a + 0.19, -8.74, 16.45 - a, 17.48, '#ebdfce')
      if (level >= 3) area(-13.93, level === 3 ? -8.93 : xiao.turn, 7.38, 8.93 - xiao.turn)
      for (const f of xiao.upper) {
        const k = 1 + Math.round(f.base / xiao.h)
        if (level === k || level === k + 1) stairs(f.a - f.w / 2, -xiao.turn, f.w, f.d, 14)
      }
    }
    if (level < 3)
      for (let i = 0; i < xiao.n; i++)
        area(xiao.end + (xiao.run * i) / xiao.n, -xiao.w / 2, 0.17, xiao.w, border)
    for (const d of [-1, 1]) {
      area(-5.55, d > 0 ? 16.48 : -29.48, 11.1, 13.04)
      area(-14.43, d > 0 ? 29.44 : -96.19, 28.86, 66.8)
    }
    chemMap(c, area, level)
  }
  towerMap(c, area, stairs, level)
  for (const [u, v] of xiao.gardens) area(u - 3.34, v - 5.48, 6.68, 10.96, '#80ab7f')
  c.restore()
  pressMap(c, mediaLevel, area)
  for (const v of venues)
    v.map(c, area, v.stack && (v.stack === stack || v.secondStack === stack) ? pick : v.stack?.default || 1)
  if (stack?.title !== '筱园2号' || pick === 1) mapCourt(c, area)
  if (stack?.title !== '樱园1号' || pick === 1)
    for (const q of faculties) {
      c.save()
      c.translate(q.X, q.Z)
      c.rotate(q.angle)
      c.scale(1, -1)
      area(-9.18, 3.631, 18.36, 12.326)
      area(-3.29, -1.11, 6.58, 4.75)
      area(4.51, 15.213, 3.72, 10.013)
      area(-4.45, 13.41, 8.9, 2.55, border)
      for (const [x, z] of q.columns) disc(x, z, 0.387, border)
      area(13.86, 17.49, 18.12, q.depth - 17.49)
      if (q.info) area(15.51, 21.117, 10.42, 2.38, '#2b7a5c')
      else
        for (let i = 0; i < 7; i++)
          for (const a of [19.16, 23.07]) area(17.88 + i * 1.25, a, 0.812, 2.52, '#b16b49')
      for (const [u, d, w, h] of q.islands) {
        c.fillStyle = '#84b988'
        c.beginPath()
        c.ellipse(u, d, w, h, 0, 0, 2 * PI)
        c.fill()
      }
      for (const s of [-1, 1]) area(7.856 * s - 4.542, -18.54, 9.084, 16.4, '#87b580')
      c.restore()
    }
  campusClassMap(c, area, stack?.title === '教学楼' ? pick : 1)
  c.restore()
}
