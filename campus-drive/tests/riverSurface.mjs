// Orthographic vertical ray test of the actual exported meshes. Trace
// each stream separately so even an invisible sheet below a bridge fails.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import s from '../data/sysu.json' with { type: 'json' }
import { inside } from '../src/sysu/geo.js'
const { floor, ceil, max, min, abs } = Math
const folder = '.cache/blend/'
const meshes = JSON.parse(fs.readFileSync(folder + 'scene.json'))
const buffer = fs.readFileSync(folder + 'meshes.bin')
assert.equal(buffer.length, meshes.start)
const ox = -1077.983,
  oz = -4106.492,
  dx = 0.537,
  n = 1854
const masks = { surface: 1, grass: 2, region: 4, turf: 8, external: 16, deck: 32, underside: 64 }
const cells = new Uint8Array(n * n)
function cast(m, mask) {
  const p = new Float32Array(buffer.buffer, buffer.byteOffset + m.p[0], m.p[1])
  const indices = new Uint32Array(buffer.buffer, buffer.byteOffset + m.faces[0], m.faces[1])
  for (let j = 0; j < indices.length; j += 3) {
    const a = indices[j] * 3,
      b = indices[j + 1] * 3,
      c = indices[j + 2] * 3
    const x = (p[a] - ox) / dx,
      z = (-p[a + 1] - oz) / dx
    const ux = (p[b] - ox) / dx,
      vx = (p[c] - ox) / dx
    const uz = (-p[b + 1] - oz) / dx,
      vz = (-p[c + 1] - oz) / dx
    const u = ux - x,
      v = uz - z,
      w = vx - x,
      t = vz - z
    const det = u * t - v * w
    if (abs(det) < 1e-8) continue
    const l = max(0, ceil(min(x, ux, vx))),
      r = min(n - 1, floor(max(x, ux, vx)))
    const lo = max(0, ceil(min(z, uz, vz))),
      hi = min(n - 1, floor(max(z, uz, vz)))
    const h = p[a + 2]
    const flag =
      mask === 'water' ? (abs(h - s.section.level) < 0.001 ? masks.surface : masks.external) : masks[mask]
    if ((mask === 'deck' && abs(h - 0.052) > 0.001) || (mask === 'underside' && abs(h + 0.389) > 0.001))
      continue
    for (let k = lo; k <= hi; k++)
      for (let i = l; i <= r; i++) {
        const a = ((i - x) * t - (k - z) * w) / det,
          b = (u * (k - z) - v * (i - x)) / det
        if (a >= -1e-7 && b >= -1e-7 && a + b <= 1.0000001) cells[k * n + i] |= flag
      }
  }
}
const byName = {
  草地: 'grass',
  '小谷围岛 · 城市肌理': 'region',
  校园草地: 'turf',
  '珠江 · 沥滘水道': 'water',
  广场与人行道: 'deck',
  '谷河 · 桥墩与水上承台': 'underside',
}
const seen = new Set()
for (const m of meshes.meshes)
  if (Object.hasOwn(byName, m.name)) {
    cast(m, byName[m.name])
    seen.add(m.name)
  }
assert.equal(seen.size, Object.keys(byName).length)
function submerged(q, x, z) {
  return inside(q.p, x, z) && !q.holes.some((p) => inside(p, x, z))
}
let wet = 0,
  under = 0,
  missing = 0,
  leaks = 0,
  traces = [],
  islet = 0
for (let k = 0; k < n; k++)
  for (let i = 0; i < n; i++) {
    const x = ox + i * dx,
      z = oz + k * dx,
      layer = cells[k * n + i]
    if (!(layer & masks.surface)) {
      // Check missing water at every second metre as well.
      if (i % 4 || k % 4) continue
      if (s.water.some((q) => submerged(q, x, z))) missing++
      if (s.water[0].holes.some((p) => inside(p, x, z)) && (layer & 14) === 14) islet++
      continue
    }
    wet++
    let bad = layer & 30
    const q = s.bridges.find((v) => submerged(v, x, z))
    if (q) {
      under++
      if ((layer & 96) !== 96) bad |= 256
    }
    if (bad) {
      leaks++
      if (traces.length < 8) traces.push([+x.toFixed(2), +z.toFixed(2), bad])
    }
  }
console.log({ wet, under, islet, leaks, missing, traces })
assert(wet > 200000 && under > 21000 && islet > 53)
// Float32 roundoff where a contour is exactly on the grid can flip a
// boundary sample. If present evaluate with a finer point-in-polygon test.
assert(leaks === 0 && missing === 0)
