// One 1 m/texel atlas, with the original campus in rows 0..1535 and
// the East Campus in rows 1536..3583. Store roof height in 20 cm units
// in the second tile so a car on the upper road stays exposed to rain.
import { survey, cross, gateX, gateZ, arena, library, stand } from './geo.js'
import { aquatic } from './trainingPlan.js'
import { xiaoRoofs } from './xiaoPlan.js'
import { clamp } from '../shared/math.js'
export const coverWidth = 2048,
  coverHeight = 3584
const eastOffset = 5952
export function coverShader(pos, y = '0.') {
  const p = '(' + pos + ')'
  const sample = (dz) =>
    'texture2D(cover,(' + p + '+vec2(1380.,' + dz + '.))/vec2(' + coverWidth + '.,' + coverHeight + '.)).r'
  const high =
    '(step(.0001,' +
    sample(eastOffset) +
    ')*smoothstep(' +
    y +
    '+.21,' +
    y +
    '+.65,' +
    sample(eastOffset) +
    '*51.))'
  return '(' + p + '.y < -2400. ? (' + p + '.y < -4415. ? 0. : ' + high + ') : ' + sample(1380) + ')'
}
export function roofExposure(mask, x, z, h = 0) {
  if (!mask || (z >= -2400 && h > 4.9)) return 1
  const east = z < -2400
  if (z < -4415) return 1
  const a = x + 1379.5,
    b = z + (east ? eastOffset : 1380) - 0.5
  if (a < 0 || a >= coverWidth - 1 || b < 0 || b >= coverHeight - 1) return 1
  const i = Math.floor(a),
    j = Math.floor(b),
    n = j * coverWidth + i,
    u = a - i,
    v = b - j
  const top = mask[n] + u * (mask[n + 1] - mask[n])
  const bottom = mask[n + coverWidth] + u * (mask[n + coverWidth + 1] - mask[n + coverWidth])
  const value = top + v * (bottom - top)
  return value < 0.025 ? 1 : 1 - (east ? clamp((value * 0.2 - h - 0.21) / 0.44, 0, 1) : value / 255)
}
import { station } from './gpSite.js'
import { eastLinks, necks } from './studyWings.js'
import { levelHeight, floors } from './studyLayout.js'
import { geoWing } from './geoWingPlan.js'
import { lanPlans } from './lanPlan.js'
export function eastRoofs(g, trace) {
  g.save()
  g.setTransform(1, 0, 0, 1, 1380, eastOffset)
  const tone = (h) => 'rgb(' + Math.min(254, Math.round(h * 5)) + ',0,0)'
  const roof = (p, y, holes = []) => {
    g.fillStyle = tone(y)
    g.beginPath()
    trace(p)
    for (const r of holes) trace(r)
    g.fill('evenodd')
  }
  roof(cross.covered, 0.2)
  for (const { x, z, a, booth } of survey.portals)
    if (booth) {
      roof(
        [
          [-6.11, -1.58],
          [5.471, -1.58],
          [5.471, 1.59],
          [-6.11, 1.59],
        ].map(([i, j]) => [x + Math.cos(a) * i + Math.sin(a) * j, z - Math.sin(a) * i + Math.cos(a) * j]),
        5.473
      )
    }
  for (const [x, z, a, covered] of survey.racks)
    if (covered)
      roof(
        [
          [-2.91, -1.29],
          [2.91, -1.29],
          [2.91, 1.29],
          [-2.91, 1.29],
        ].map(([i, j]) => [x + Math.cos(a) * i + Math.sin(a) * j, z - Math.sin(a) * i + Math.cos(a) * j]),
        2.66
      )
  const [, [a, b], [u, v]] = survey.skywalk
  g.beginPath()
  g.moveTo(a, b)
  g.lineTo(u, v)
  g.lineWidth = 5.73
  g.strokeStyle = tone(6.2)
  g.stroke()
  g.fillStyle = tone(8.72)
  g.fillRect(gateX - 12.4, gateZ - 2.338, 24.8, 4.676)
  g.fillStyle = tone(8.92)
  g.fillRect(arena.x - 12.78, arena.z - 37.82, 25.56, 3.3)
  for (const p of xiaoRoofs) roof(p, 5.58)
  roof(
    [52.297, 56.846].flatMap((r, i) =>
      Array.from({ length: 18 }, (_, k) => station(r, 49.9 + 2.744 * (i ? 17 - k : k)))
    ),
    10.23
  )
  // The two narrow entrances behind the geography gallery are covered,
  // including the strip between the arc and the rectangular teaching wings.
  const plan = (v, k, y) => {
    const polygon = (p) => p.map(([x, z]) => v.point(x, z))
    for (const s of v.layout.levels[k].slabs) roof(polygon(s.p), y, (s.holes || []).map(polygon))
  }
  plan(geoWing, 1, geoWing.ground(2) - 0.37)
  // The garden and sundial are exposed on top of the podium. Its datum
  // is the upper slab, not the height of the former proxy building.
  const plaza = lanPlans.find((p) => p.stack.title === '科研广场')
  plan(plaza, 1, plaza.layout.h)
  for (const b of survey.buildings)
    if (b.kind !== 'stand' && b.id !== plaza.layout.id)
      roof(b.p, b.kind === 'pool' ? aquatic.high : b.height, b.holes)
  // The east gallery continues above the two-storey lecture halls.
  g.fillStyle = tone(levelHeight * floors + 0.061)
  for (const { x, w, start, end } of eastLinks) g.fillRect(x - w * 0.5, start, w, end - start)
  for (const [l, r, t, b] of necks) g.fillRect(l, t, r - l, b - t)
  // The side banks are exposed. Only the truss, the indoor straight and
  // its six service bays provide shelter. Respect both walking elevations.
  const { x: X, z: Z } = stand
  g.fillStyle = tone(4.52)
  g.fillRect(X - 23.08, Z - 57.2, 13.97, 114.4)
  g.fillStyle = tone(8.31)
  g.fillRect(X - 23.1, Z - 57.26, 6.26, 114.52)
  g.fillStyle = tone(6.65)
  for (const s of [-1, 1]) g.fillRect(X - 26.93, Z + s * 34.67 - 20.39, 4.38, 40.78)
  g.fillStyle = tone(14.74)
  g.fillRect(X - 21.83, Z - 29.14, 22.48, 58.28)
  const pool = aquatic
  for (const x of pool.stairsX)
    g.clearRect(pool.x + x - pool.half, pool.z - pool.start, 2 * pool.half, 2 * pool.start)
  g.fillStyle = tone(4.987)
  g.fillRect(pool.x - 10.51, pool.z - 34.15, 21.02, 3.956)
  g.fillRect(pool.x - 6.49, pool.z + 30.201, 12.98, 1.913)
  g.clearRect(arena.x - 18.1, arena.z + 38.363, 36.2, 18.48)
  g.fillStyle = tone(9.48)
  g.fillRect(arena.x - 17.65, arena.z + 35, 35.3, 5.41)
  g.fillStyle = tone(32.05)
  g.fillRect(library.x - 45.5, library.z, 91, 84.42)
  g.fillStyle = tone(4.48)
  g.fillRect(-680.08, -3551.63, 25.36, 4.05)
  g.restore()
}
