// Visible geometry follows the actual walking plans. Consecutive stair
// runs may share a landing but never place a false ceiling across it.
import { face } from './pavilion.js'
import { contains } from './indoorPlan.js'

const { hypot, atan2, ceil, PI } = Math
const ivory = 0xeee9d8,
  oak = 0x8e5735,
  stone = 0xc0b39c,
  brass = 0xb7925a,
  iron = 0x4c5154
function stairs(g, t, X, Z) {
  const { x, z, base, h, d, dd, n, w } = t
  const f = face(x - X - t.sn * d * 0.5, z - Z - t.cs * d * 0.5, atan2(t.cs, -t.sn), d)
  const { box, pos } = f
  const { tile, trim, lobby, lamps } = g
  const a = h / n,
    upper = t.upper ?? h
  for (let j = 0; j < n; j++) {
    const y = base + (j + 1) * a,
      x = (j + 0.5) * dd - d * 0.5
    const top = j === n - 1,
      first = j === 0
    box(
      tile,
      x + (top ? 0.012 : first ? -0.012 : 0),
      y - 0.092,
      0,
      dd + (top || first ? 0.03 : 0.006),
      0.288,
      w + 0.073 + (j % 2) * 0.006,
      0xe2dbcb
    )
    box(trim, x - dd * 0.5 + 0.026, y + 0.059, 0, 0.041, 0.022, w - 0.229, 0x92775a)
    if (j % 3 === 1)
      for (const s of [-1, 1])
        box(lamps, x - dd * 0.5 - 0.006, y - 0.014, s * (w * 0.5 - 0.211), 0.019, 0.057, 0.267, 0xffce7d)
  }
  for (const s of [-1, 1]) {
    const v = (0.5 * w + 0.056) * s
    const u = (w * 0.5 - 0.154) * s
    if (t.exposed) {
      trim.beam(pos(-d * 0.5, base + 0.152, v), pos(d * 0.5, base + h + 0.152, v), 0.207, ivory)
      for (let j = 0; j < n; j++) {
        const t = (j + 0.5) * dd - d * 0.5
        box(lobby, t, base + 0.5 * a * (j + 1) + 0.041, v, dd - 0.014, a * (j + 1) + 0.123, 0.207, stone)
      }
    } else box(lobby, 0, base + (h + upper) * 0.5 - 0.238, v, d + 0.019, h + upper - 0.329, 0.155, ivory)
    trim.beam(pos(-d * 0.5, base + 0.497, u), pos(d * 0.5, base + h + 0.497, u), 0.03, iron)
    trim.beam(pos(-d * 0.5, base + 1.047, u), pos(d * 0.5, base + h + 1.047, u), 0.06, oak)
    for (let j = 1; j < n; j += 3) {
      const along = dd * (j + 0.5) - d * 0.5
      box(trim, along, base + a * (j + 1) + 0.5, u, 0.046, 1.017, 0.055, brass)
      box(trim, along, base + a * (j + 1) + 0.094, u, 0.088, 0.092, 0.091, iron)
    }
  }
  if (t.exposed) return
  box(lobby, 0, base + h + upper - 0.458, 0, d + 0.073, 0.243, w + 0.272, ivory)
  for (const u of [-d * 0.34, 0, d * 0.34]) {
    box(trim, u, base + h + upper - 0.579, 0, 0.391, 0.109, 1.77, iron)
    box(lamps, u, base + h + upper - 0.639, 0, 0.377, 0.07, 1.628, 0xffdfbb)
  }
}
export { stairs as flightMesh }
function lights(g, venue, k) {
  const { layout, flights: stairs } = venue
  const { paths, levels } = layout
  const y = layout.elevations?.[k] ?? layout.h * k,
    h = venue.pitch?.(k) ?? layout.h,
    cap = y + h - 0.544,
    points = []
  for (const s of paths) {
    if (Math.abs(s[0][2] - y) > 0.01 || Math.abs(s.at(-1)[2] - y) > 0.01) continue
    for (let i = 1; i < s.length; i++) {
      const [x, z] = s[i - 1],
        [u, v] = s[i],
        d = hypot(u - x, v - z)
      const n = ceil(d / 4.963),
        a = -atan2(v - z, u - x)
      if (d < 2.284) continue
      for (let j = 0; j < n; j++) {
        const t = (j + 0.5) / n,
          b = x + t * (u - x),
          c = z + t * (v - z)
        if (
          !levels[k].slabs.some(
            (q) => !q.open && contains(q.p, b, c) && !q.holes.some((s) => contains(s, b, c))
          )
        )
          continue
        if (stairs.some((s) => s.level === k && hypot(b - s.x, c - s.z) < 1.51)) continue
        if (points.some(([p, q]) => hypot(p - b, q - c) < 2.411)) continue
        points.push([b, c])
        g.trim.box(b, cap - 0.004, c, 1.642, 0.134, 0.553, iron, a)
        for (const sign of [-1, 1]) {
          const [U, , V] = face(b, c, a).pos(0, 0, sign * 0.118)
          g.lamps.box(U, cap - 0.076, V, 1.561, 0.053, 0.196, 0xffead0, a)
        }
      }
    }
  }
}
export function indoorMesh(g, venue, opts = {}) {
  const { levels } = venue.layout
  const { tile, lobby, trim } = g
  let index = 0
  for (const [k, floor] of levels.entries()) {
    const y = venue.layout.elevations?.[k] ?? k * venue.layout.h,
      h = venue.pitch?.(k) ?? venue.layout.h
    for (const s of floor.slabs) {
      const start = tile.p.length
      tile.prism(s, y - 0.252, y + 0.053, 0xb59873, opts.tone ?? 0xeadbc2)
      opts.floor?.stamp(tile, k, start, s)
      if (!s.open) lobby.prism(s, y + h - 0.537, y + h - 0.369, 0xece6d6)
    }
    for (const line of floor.walls) {
      for (let i = 1; i < line.length; i++) {
        const [x, z] = line[i - 1],
          [u, v] = line[i],
          d = hypot(u - x, v - z)
        if (d < 0.041) continue
        const f = face((x + u) * 0.5, (z + v) * 0.5, -atan2(v - z, u - x), d)
        const s = ++index % (opts.wallCycle ?? 11)
        const dy = 0.0024 * s
        const ht = h - 0.442
        f.box(
          lobby,
          0,
          y + ht * 0.5,
          -0.004,
          d + (d < 0.1 ? 0.032 : 0.066),
          ht + 0.047 + dy,
          0.139 + dy,
          opts.wall ?? ivory
        )
        if (d < 0.37) continue
        f.box(
          trim,
          0,
          y + 0.161 + (opts.baseLift || 0),
          0.001,
          d - 0.023,
          0.234 + dy,
          0.193 + dy,
          opts.base ?? 0x566251
        )
        f.box(
          trim,
          0,
          y + 1.119,
          0.002,
          d - 0.077,
          0.037 + dy,
          (opts.railDepth ?? 0.189) + dy,
          opts.rail ?? brass
        )
        f.box(lobby, 0, y + h - 0.599, -0.003, d - 0.035, 0.176 + dy, 0.253 + dy, stone)
        if (!opts.wallDetail || d < 1.11) continue
        const [a, , b] = f.pos(0, 0, 0.282)
        const inside = floor.slabs.some((w) => contains(w.p, a, b) && !w.holes.some((p) => contains(p, a, b)))
        opts.wallDetail(g, inside ? f : face(f.x, f.z, f.dir + PI, d), k, index)
      }
    }
    if (!opts.customLights) lights(g, venue, k)
  }
  for (const s of venue.flights) stairs(g, s, 0, 0)
}
