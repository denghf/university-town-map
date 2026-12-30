// Local u runs along the entrance edge, positive d into the building.
// at(u,-d) is consistent with the rest of the custom architectural meshes.
import survey from '../../data/sysu.json' with { type: 'json' }
const { sin, cos, atan2, abs, ceil, min, max } = Math
export function wallFrame(id, edge) {
  const building = survey.buildings.find((b) => b.id === String(id))
  const p = building.p
  edge ??= building.entry.edge
  const [x, z] = p[edge],
    [a, b] = p[(edge + 1) % p.length]
  const X = (x + a) * 0.5,
    Z = (z + b) * 0.5,
    angle = atan2(b - z, a - x)
  return frame(X, Z, angle, building)
}
export function frame(X, Z, angle, building) {
  const c = cos(angle),
    s = sin(angle)
  const at = (u, v) => [X + u * c - v * s, Z + u * s + v * c]
  const local = (x, z) => [(x - X) * c + (z - Z) * s, (x - X) * s - (z - Z) * c]
  const point = (u, d, y = 0) => [...at(u, -d), y]
  return { X, Z, angle, c, s, building, at, local, point }
}
// An aisle across the front joins the side access to the centre staircase.
// Seat count per side may vary with row length in a circular auditorium.
export function tiers(group, settings) {
  const { start, mid, run, rise, side, space, aisle } = settings
  const n = side.length,
    end = start + n * run,
    top = n * rise
  const [x, z] = group.at(start, -mid)
  const stair = {
    x,
    z,
    sn: -group.c,
    cs: -group.s,
    d: n * run,
    w: aisle * 2,
    h: top,
    n,
    dd: run,
    base: 0,
    straight: true,
  }
  const rows = side.map((seats, i) => ({
    u: start + i * run,
    count: seats,
    y: rise * (i + 1),
    extent: aisle + seats * space,
  }))
  const weight = side.reduce((s, k) => s + k * 2, 0)
  const level = (u) => min(n, max(0, ceil((u - start) / run))) * rise
  const azimuth = group.angle - Math.PI / 2
  // A narrow rail protects the rear and outer edges of the steps. The
  // room ends are independently shaped; keep the adjacent passages flat.
  function sample(u, d, r, cameraHeight) {
    const slide = abs(d - mid)
    const camera = cameraHeight != null
    if (u < start - r) return 0
    if (u >= end) {
      if (u > settings.finish + r || slide > rows[n - 1].extent + r) return 0
      if (slide > rows[n - 1].extent - r || u > settings.finish - r)
        return camera && cameraHeight > top + 1.114 ? top : null
      if (u < end + r && slide > aisle - r && !camera) return null
      return top
    }
    const row = rows[max(0, ceil((u - start) / run) - 1)]
    const previous = rows[max(0, ceil((u - start - r) / run) - 1)]
    const next = rows[min(n - 1, max(0, ceil((u - start + r) / run) - 1))]
    if (slide > max(row.extent, previous.extent, next.extent) + r) return 0
    if (slide > aisle - r) {
      if (!camera || cameraHeight < row.y + 1.234) return null
    }
    return level(u)
  }
  return { ...settings, group, rows, stair, end, top, weight, level, sample, azimuth }
}
export function mapSeats(c, t) {
  const { rows, mid, space, run, start, aisle, finish, end } = t
  c.fillStyle = '#dfceae'
  c.fillRect(start, mid - aisle, finish - start, 2 * aisle)
  c.fillRect(end, mid - rows.at(-1).extent, finish - end, 2 * rows.at(-1).extent)
  for (const { u, count } of rows) {
    c.fillStyle = '#987856'
    c.fillRect(u, mid - aisle, 0.131, 2 * aisle)
    c.fillStyle = t.colour
    for (const s of [-1, 1]) {
      const d = mid + s * (aisle + count * space * 0.5)
      c.fillRect(u + 0.164, d - space * count * 0.5, run - 0.28, space * count)
    }
  }
}
