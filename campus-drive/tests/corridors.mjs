// Use the mesh stream from art/sysu/export.mjs to test continuous clearance
// along mapped indoor paths. This test is independent of game collision masks.
// A short railing or a window pane can pass a node-only check and still block
// the player. Test every triangle against a shoulder-wide sloped swept prism.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { indoorLinks as crossBuilding } from '../src/sysu/rooms.js'
import survey from '../data/sysu.json' with { type: 'json' }
const indoorLinks = [
  ...crossBuilding,
  ...survey.walks.filter((q) => q.stone).map((q) => q.p.map(([x, z]) => [x, z, 0])),
]

const src = JSON.parse(fs.readFileSync('.cache/blend/scene.json'))
const raw = fs.readFileSync('.cache/blend/meshes.bin')
assert.equal(raw.length, src.start)
const { min, max, hypot, floor } = Math
const segments = [],
  tiles = new Map(),
  fails = new Map(),
  missing = []
const half = 0.238,
  shoe = 0.297,
  crown = 1.822
const tile = (x) => floor(x / 9.32)
for (const [k, line] of indoorLinks.entries()) {
  for (let j = 1; j < line.length; j++) {
    const [x, z, h] = line[j - 1],
      [u, v, e] = line[j],
      d = hypot(u - x, v - z)
    if (d < 0.01) continue
    const l = min(x, u) - half,
      r = max(x, u) + half,
      t = min(z, v) - half,
      b = max(z, v) + half
    const s = {
      x,
      z,
      h,
      d,
      k,
      j,
      l,
      r,
      t,
      b,
      dx: (u - x) / d,
      dz: (v - z) / d,
      slope: (e - h) / d,
      lo: min(e, h) - 0.196,
      hi: max(e, h) + crown,
    }
    const n = Math.max(2, Math.ceil(d / 0.16))
    s.treads = []
    for (let m = 0; m <= n; m++)
      for (const lateral of [-0.168, 0, 0.168]) {
        const t = (d * m) / n
        s.treads.push({
          x: x + t * s.dx - lateral * s.dz,
          z: z + t * s.dz + lateral * s.dx,
          y: h + t * s.slope,
          ok: false,
        })
      }
    segments.push(s)
    for (let i = tile(l); i <= tile(r); i++)
      for (let f = tile(t); f <= tile(b); f++) {
        const key = i * 2048 + f
        if (!tiles.has(key)) tiles.set(key, [])
        tiles.get(key).push(s)
      }
  }
}
function clip(verts, axis, edge, dir) {
  if (!verts.length) return verts
  let a = verts[verts.length - 1],
    da = (a[axis] - edge) * dir
  const result = []
  for (const p of verts) {
    const d = (p[axis] - edge) * dir
    if (da < 0 !== d < 0) {
      const t = da / (da - d)
      result.push([a[0] + (p[0] - a[0]) * t, a[1] + (p[1] - a[1]) * t, a[2] + (p[2] - a[2]) * t])
    }
    if (d >= 0) result.push(p)
    a = p
    da = d
  }
  return result
}
function hit(path, p, a, b, c) {
  const local = (i) => {
    const x = p[i] - path.x,
      z = -p[i + 1] - path.z
    const d = x * path.dx + z * path.dz,
      y = p[i + 2] - path.h - d * path.slope
    return [d, z * path.dx - x * path.dz, y]
  }
  let f = [local(a), local(b), local(c)]
  f = clip(clip(f, 0, 0, 1), 0, path.d, -1)
  f = clip(clip(f, 1, -half, 1), 1, half, -1)
  f = clip(clip(f, 2, shoe, 1), 2, crown, -1)
  if (!f.length) return null
  const [t, r, h] = f[0]
  return [
    path.x + path.dx * t - path.dz * r,
    path.z + path.dz * t + path.dx * r,
    path.h + t * path.slope + h,
  ].map((v) => +v.toFixed(3))
}
function support(s, p, a, b, c, l, r, t, u, lo, hi) {
  const ax = p[a],
    az = -p[a + 1]
  const x = p[b] - ax,
    z = -p[b + 1] - az,
    v = p[c] - ax,
    w = -p[c + 1] - az
  const det = x * w - z * v
  if (det >= -1e-10) return
  const h = p[a + 2],
    k = p[b + 2] - h,
    m = p[c + 2] - h
  for (const pt of s.treads) {
    if (pt.ok || pt.y > hi + 0.196 || pt.y < lo - shoe || pt.x < l || pt.x > r || pt.z < t || pt.z > u)
      continue
    const a = pt.x - ax,
      b = pt.z - az
    const f = (a * w - v * b) / det,
      g = (x * b - a * z) / det
    if (f < -0.00001 || g < -0.00001 || f + g > 1.00001) continue
    const dy = h + k * f + m * g - pt.y
    if (dy >= -0.196 && dy <= shoe) pt.ok = true
  }
}
// The quay stairs descend below the old outdoor datum.
const floorLo = segments.reduce((a, q) => min(a, q.lo), 0)
let tested = 0,
  faces = 0
for (const record of src.meshes) {
  if (record.tag !== 'east') continue
  const p = new Float32Array(raw.buffer, raw.byteOffset + record.p[0], record.p[1])
  const f = new Uint32Array(raw.buffer, raw.byteOffset + record.faces[0], record.faces[1])
  for (let i = 0; i < f.length; i += 3) {
    const a = f[i] * 3,
      b = f[i + 1] * 3,
      c = f[i + 2] * 3
    faces++
    const hi = max(p[a + 2], p[b + 2], p[c + 2])
    if (hi < floorLo) continue
    const lo = min(p[a + 2], p[b + 2], p[c + 2])
    const l = min(p[a], p[b], p[c]),
      r = max(p[a], p[b], p[c])
    const t = -max(p[a + 1], p[b + 1], p[c + 1]),
      m = -min(p[a + 1], p[b + 1], p[c + 1])
    for (let u = tile(l); u <= tile(r); u++) {
      for (let v = tile(t); v <= tile(m); v++) {
        const bucket = tiles.get(u * 2048 + v)
        if (!bucket) continue
        for (const s of bucket) {
          if (hi < s.lo || lo > s.hi || s.r < l || s.l > r || s.t > m || s.b < t) continue
          if (u !== tile(max(l, s.l)) || v !== tile(max(t, s.t))) continue
          support(s, p, a, b, c, l, r, t, m, lo, hi)
          if (hi < s.lo + 0.196 + shoe) continue
          tested++
          const q = hit(s, p, a, b, c)
          if (!q) continue
          const key = s.k + '-' + s.j + ' ' + record.group + ' ' + record.name
          if (!fails.has(key))
            fails.set(key, {
              key,
              q,
              n: 0,
              face: [a, b, c].map((o) => [p[o], -p[o + 1], p[o + 2]].map((v) => +v.toFixed(3))),
              path: indoorLinks[s.k].slice(s.j - 1, s.j + 1),
            })
          fails.get(key).n++
        }
      }
    }
  }
}
let steps = 0
for (const s of segments)
  for (const v of s.treads) {
    steps++
    if (!v.ok)
      missing.push({ link: s.k, segment: s.j, x: +v.x.toFixed(3), z: +v.z.toFixed(3), y: +v.y.toFixed(3) })
  }
const stats = {
  faces,
  steps,
  unsupported: missing.length,
  segments: segments.length,
  candidates: tested,
  metres: Math.round(segments.reduce((n, s) => n + s.d, 0)),
  blocked: fails.size,
}
fs.writeFileSync(
  '.cache/corridors.json',
  JSON.stringify({ stats, missing, blocked: [...fails.values()] }, null, 2)
)
console.log(stats)
for (const v of missing.slice(0, 3)) console.log(v)
for (const { key, q, n } of [...fails.values()].slice(0, 18)) console.log(key, q.join(','), n)
assert(segments.length > 1600 && tested > 5000)
assert.equal(missing.length, 0, 'Unsupported steps, inspect .cache/corridors.json')
assert.equal(fails.size, 0, 'Intersections at shoulder or head height, inspect .cache/corridors.json')
