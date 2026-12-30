// The parked car faces along the road. Turn each frontage slightly towards
// the approach. Width follows the road, local +Z faces out of the entrance.
import { cityPlaces } from './cityPlaces.js'
const { sin, cos, PI, abs, max } = Math

export const citySites = cityPlaces
  .filter((p) => p.id !== 'gdut' && p.id !== 'sysu')
  .map((place) => {
    const { x, z, angle, offset = 8, kind } = place
    const rotation = 0.12 - PI / 2 - angle
    return {
      place,
      rotation,
      c: cos(rotation),
      s: sin(rotation),
      x: x + 10 * sin(angle) + (offset + 3.5) * cos(angle),
      z: z - 10 * cos(angle) + (offset + 3.5) * sin(angle),
      height: kind === 'market' ? 10 : 9,
    }
  })

// Keep the covered central passage clear. The two side rooms and their
// planter boxes have separate footprints so the road and forecourt stay open.
export function cityWalls() {
  const walls = []
  for (const { place, x, z, c, s } of citySites) {
    function rect(l, b, r, f) {
      walls.push(
        [
          [l, b],
          [r, b],
          [r, f],
          [l, f],
        ].map(([u, v]) => [x + c * u + s * v, z - s * u + c * v])
      )
    }
    if (place.kind === 'market') rect(-9, -2.1, 9, 0.38)
    for (const side of [-1, 1]) {
      if (place.kind !== 'market') rect(side * 4.5, -1.76, side * 8.88, 1.02)
      rect(side * 6.3, 1.05, side * 8.85, 2.03)
    }
  }
  return walls
}

// Account for overhead beams even where pedestrians can pass underneath.
export function cityClearance(x, z, r = 6) {
  let height = 0
  for (const site of citySites) {
    const dx = x - site.x,
      dz = z - site.z
    if (abs(dx) > 11 + r || abs(dz) > 11 + r) continue
    if (abs(dx * site.c - dz * site.s) <= 9.5 + r && abs(dx * site.s + dz * site.c) <= 2.3 + r)
      height = max(height, site.height)
  }
  return height
}
