// The hill is a continuous shared-vertex mesh. Clip each paving face to
// the same triangle grid so a turn never cuts through the slope below it.
import { ShapeUtils, Vector2 } from 'three'
import survey from '../../data/sysu.json' with { type: 'json' }
import { woodlandFurniture } from './groveFittings.js'
import { Stone } from './kit.js'
import { groves, hill } from './relief.js'
const { abs, floor, min, max, sin, cos } = Math

function mound(q) {
  const b = new Stone()
  const { height: x, nx, nz, x0, z0, pitch } = q
  const index = new Int32Array(x.length).fill(-1)
  function at(i) {
    if (index[i] >= 0) return index[i]
    const u = x0 + (i % nx) * pitch,
      v = z0 + floor(i / nx) * pitch,
      h = x[i] / 1000
    const k = b.p.length / 3
    b.p.push(u, h + 0.024, v)
    const tint =
      1 + 0.074 * sin(0.213 * u + 0.037 * v) * cos(0.214 * v) + 0.053 * sin(0.463 * u) * cos(0.345 * v)
    b.c.push(0.711 * tint, 1.222 * tint, 0.458 * tint)
    b.uv.push((u - x0) / 8.33, (v - z0) / 8.33)
    return (index[i] = k)
  }
  for (let j = 0; j < nz - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i,
        c = a + nx
      if (!(x[a] + x[a + 1] + x[c] + x[c + 1])) continue
      b.ii.push(at(a), at(c), at(a + 1), at(a + 1), at(c), at(c + 1))
    }
  return b
}
function split(p, axis, k) {
  const left = [],
    right = []
  let a = p.at(-1),
    da = a[axis] - k
  for (const b of p) {
    const db = b[axis] - k
    if (da * db < -1e-12) {
      const t = da / (da - db),
        x = a[0] + (b[0] - a[0]) * t,
        z = a[1] + (b[1] - a[1]) * t
      const v = [x, z, x + z]
      v[axis] = k
      left.push(v)
      right.push(v)
    }
    if (db <= 1e-9) left.push(b)
    if (db >= -1e-9) right.push(b)
    a = b
    da = db
  }
  return [left, right]
}
// Local grid coordinates. Clip only at the integer lines crossed by a
// particular triangle, never by spraying rectangles over the path.
function sections(p, a, emit) {
  if (p.length < 3) return
  if (a === 3) return emit(p)
  let lo = Infinity,
    hi = -Infinity
  for (const q of p) {
    lo = min(lo, q[a])
    hi = max(hi, q[a])
  }
  for (let k = floor(lo + 1e-8) + 1; k < hi - 1e-8; k++) {
    const [part, rem] = split(p, a, k)
    sections(part, a + 1, emit)
    if (rem.length < 3) return
    p = rem
  }
  sections(p, a + 1, emit)
}
function drape(b, q, paths, y, c) {
  const { x0, z0, pitch } = q
  const vertices = new Map()
  function put([a, d]) {
    const key = Math.round(a * 50000) * 16777216 + Math.round(d * 50000)
    if (vertices.has(key)) return vertices.get(key)
    const i = b.p.length / 3,
      x = x0 + a * pitch,
      z = z0 + d * pitch
    vertices.set(key, i)
    b.p.push(x, hill(x, z) + y, z)
    b.c.push(...c)
    b.uv.push((x - x0) / 2.47, (z - z0) / 2.47)
    return i
  }
  const emit = (poly) => {
    const a = poly[0]
    for (let k = 2; k < poly.length; k++) {
      const u = poly[k - 1],
        v = poly[k]
      const area = (u[0] - a[0]) * (v[1] - a[1]) - (u[1] - a[1]) * (v[0] - a[0])
      if (abs(area) < 1e-8) continue
      b.ii.push(put(a), put(area > 0 ? v : u), put(area > 0 ? u : v))
    }
  }
  for (const shape of paths) {
    const ring = (p) => p.map(([x, z]) => new Vector2((x - x0) / pitch, (z - z0) / pitch))
    const outline = ring(shape.p),
      holes = shape.holes.map(ring)
    const faces = ShapeUtils.triangulateShape(outline, holes)
    const points = outline.concat(...holes).map(({ x, y }) => [x, y, x + y])
    for (const t of faces)
      sections(
        t.map((k) => points[k]),
        0,
        emit
      )
  }
}
export function relief(kit) {
  for (const [i, q] of groves.entries()) {
    const label = '林丘 · ' + q.name
    kit.owner(label)
    kit.finish(mound(q), label, 'field', 2110, true, q.name + ' · 起伏草地')
    const trail = new Stone()
    drape(trail, q, q.outer, 0.068, [0.944, 1.028, 0.93])
    drape(trail, q, q.surface, 0.079, [1.42, 1.196, 0.916])
    kit.finish(trail, label, 'tiles', 1012, false, q.name + ' · 林下步道')
    woodlandFurniture(kit, q, i, label, survey.trees)
  }
  kit.owner(null)
}
