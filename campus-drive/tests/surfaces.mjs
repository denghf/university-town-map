// Check the actual ear-clipped geometry against the surveyed surface,
// including all voids. A missed hole in a 180 mm kerb can hide an entire
// block of planting, so small outlines matter as much as large ones here.
import assert from 'node:assert/strict'
import { Batch } from '../src/geometry.js'
import s from '../data/sysu.json' with { type: 'json' }
function area(p) {
  return Math.abs(p.reduce((a, [x, z], j) => a + (p.at(j - 1)[0] - x) * (p.at(j - 1)[1] + z), 0)) * 0.5
}
let count = 0
for (const k of [
  'turf',
  'plots',
  'asphalt',
  'kerbs',
  'pavement',
  'water',
  'waterView',
  'lawns',
  'bridges',
  'courts',
  'buildings',
  'works',
]) {
  let error = 0,
    net = 0
  const points = (ring) => Array.from({ length: ring.length / 2 }, (_, i) => ring.slice(i * 2, i * 2 + 2))
  const set =
    k === 'waterView' ? s[k].map(([p, ...holes]) => ({ p: points(p), holes: holes.map(points) })) : s[k]
  for (const [j, q] of set.entries()) {
    const b = new Batch()
    const S = area(q.p) - (q.holes || []).reduce((a, p) => a + area(p), 0)
    b.poly(q, 0.01, 0xffffff)
    const pts = b.p
    let B = 0
    for (let i = 0; i < b.ii.length; i += 3) {
      const u = b.ii[i] * 3,
        v = b.ii[i + 1] * 3,
        w = b.ii[i + 2] * 3
      const t =
        ((pts[v] - pts[u]) * (pts[w + 2] - pts[u + 2]) - (pts[w] - pts[u]) * (pts[v + 2] - pts[u + 2])) * 0.5
      assert(t < 0.00001, 'Reversed surface ' + k + ' ' + j)
      B -= t
    }
    assert(
      Number.isFinite(B) && S > 0 && Math.abs(B - S) < 0.05,
      JSON.stringify({ layer: k, j, area: S, mesh: B })
    )
    error += Math.abs(B - S)
    net += B
    count++
  }
  console.log(k, s[k].length, 'polygons', net.toFixed(1) + ' m²', 'error', error.toFixed(4))
}
console.log(count + ' triangulations verified')
