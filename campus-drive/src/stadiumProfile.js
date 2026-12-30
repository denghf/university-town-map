// Guangzhou Higher Education Mega Center Stadium, OSM way 240895594.
// Pure metric profiles, shared by the flight mesh and offline obstacle bake.
// Longitude and latitude are already projected into the campus game plane.
export const stadiumX = -527,
  stadiumZ = -2421
export const westBays = 11,
  eastBays = 8,
  sectors = 40
const { abs, cos, sin, PI, sqrt, max } = Math
export function isStadiumBlock(p) {
  // Check two extrema of the survey outline, not a broad area test. Keep
  // the velodrome, nearby schools, roads, lake and recreation facilities.
  if (!p || p.length < 40) return false
  let north = false,
    east = false
  for (let i = 0; i < p.length; i += 2) {
    if (abs(p[i] + 553) < 3 && abs(p[i + 1] + 2581) < 3) north = true
    if (abs(p[i] + 400) < 3 && abs(p[i + 1] + 2432) < 3) east = true
  }
  return north && east
}
// s counts roof bays. u runs from the infield lip to the perimeter.
// West: a vaulted, white tensile membrane. East: a lightly pitched green
// canopy with a deep concave edge between cable-supported outriggers.
export function roofPoint(side, s, u) {
  const west = side < 0,
    t = (s / (west ? westBays : eastBays)) * 2 - 1
  const a = (west ? 1.24 : 1.11) * t,
    arc = 1 - t * t,
    rib = Math.sin((s - Math.floor(s)) * PI)
  let x, z, y
  if (west) {
    x = -(37 + 11 * arc) * (1 - u) - (134 * cos(a) + rib * 4) * u
    z = 134 * t * (1 - u) + (163 + rib * 3) * sin(a) * u
    y =
      (19 + 31 * arc) * (1 - u) +
      (13 + 6 * arc) * u +
      arc * 4 * sin(PI * u) +
      rib * (0.32 + 5.8 * u) * sqrt(arc)
  } else {
    const inset = 14 * Math.sqrt(rib) * u ** 3
    x = (43 + 4 * arc) * (1 - u) + (126 * u - inset) * cos(a)
    z = 108 * t * (1 - u) + (142 * u - inset * 0.72) * sin(a)
    y = (22 + 14 * arc) * (1 - u) + (15 + 6 * arc) * u + 3.7 * arc * sin(PI * u)
  }
  return [x, y, z]
}
export function mast(s) {
  const [x, y, z] = roofPoint(1, s, 0.64)
  return [x, y + 17, x * 0.015 + z]
}
export function stand(s) {
  const a = (s * 2 * PI) / sectors,
    c = cos(a),
    d = sin(a)
  // A full oval would cut the two outer running lanes at the bends.
  const x = c * (61 + 12 * d * d),
    z = d * (98 + 11 * c * c)
  const outer = cos(2 * s * PI) * -2.3,
    side = c ** 4
  const X = c * (99 + 16 * d * d + outer),
    Z = d * (133 + 8 * c * c + outer)
  const top = 15.1 + (c < 0 ? 12.3 : 10.3) * side + outer * 0.21
  return { x, z, X, Z, top, side }
}
export const plazaEdge = (k, r) => [
  cos((k * PI) / sectors) * ((cos((k * PI) / sectors) < 0 ? 139 : 117) + r),
  0.13,
  sin((k * PI) / sectors) * (147 + r),
]
// Cover each piece of the building separately. The pitch stays open, the
// seating faces are lower than the canopies and the cable masts are higher.
export function stadiumHeights(polygon) {
  function panel(points, margin = 1) {
    const p = points.flatMap(([x, , z]) => [x + stadiumX, z + stadiumZ])
    polygon(p, max(...points.map((a) => a[1])) + margin)
  }
  for (const side of [-1, 1]) {
    const count = side < 0 ? westBays : eastBays
    for (let i = 0; i < count * 6; i++)
      for (let j = 0; j < 4; j++) {
        const p = (a, b) => roofPoint(side, (i + a) / 6, (j + b) / 4)
        let corners = [p(0, 0), p(1, 0), p(1, 1), p(0, 1)]
        if (side > 0) {
          const m = max(mast(Math.floor(i / 6))[1], mast(Math.ceil((i + 1) / 6))[1])
          const lift = [4, 10, 15, 14][j]
          for (let v of corners) v[1] = Math.min(m + 1, v[1] + lift)
        }
        panel(corners, 2)
      }
  }
  for (let i = 0; i < sectors * 2; i++) {
    const a = stand(i * 0.5),
      b = stand((i + 1) * 0.5)
    const p = (a, t) => [a.x + (a.X - a.x) * t, a.top, a.z + (a.Z - a.z) * t]
    if (i % 2 === 0 && abs(a.X) > 24) {
      const [x, , z] = plazaEdge(i, -2)
      panel([
        [x - 1, 5, z - 1],
        [x + 1, 5, z - 1],
        [x + 1, 5, z + 1],
        [x - 1, 5, z + 1],
      ])
    }
    panel([p(a, -0.05), p(b, -0.05), p(b, 1.025), p(a, 1.025)], 2.5)
  }
  for (const sign of [-1, 1]) {
    const q = (x, z, y) => [x, y, sign * z]
    panel([q(-5, 51, 3), q(5, 51, 3), q(5, 55, 3), q(-5, 55, 3)])
    panel([q(-21, 124, 11), q(21, 124, 11), q(21, 159, 1), q(-21, 159, 1)])
  }
  for (const z of [-132, 132])
    panel([
      [-14, 25, z - 5],
      [-14, 25, z + 5],
      [14, 25, z + 5],
      [14, 25, z - 5],
    ])
}

// Only one tree from the older, sparsely seeded landscape was in the
// approach stairs. Preserve every other existing tree.
export const inStadiumSteps = (x, z) => abs(x - stadiumX) < 24 && abs(z - stadiumZ) < 160
// Reconstruct the wooded edges of the plaza without planting the streets,
// pitches or lake. Reuse island.js's existing instanced trees and shadows.
export function stadiumGarden(region) {
  let seed = 750
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const rows = [],
    roads = []
  for (const [w, , p] of region.roads)
    for (let i = 2; i < p.length; i += 2) {
      const x = p[i - 2] - stadiumX,
        z = p[i - 1] - stadiumZ,
        a = p[i] - stadiumX,
        b = p[i + 1] - stadiumZ
      if (Math.min(x, a) > 287 || max(x, a) < -277 || Math.min(z, b) > 222 || max(z, b) < -242) continue
      const u = a - x,
        v = b - z
      roads.push([x, z, u, v, 1 / (u * u + v * v || 1), (w / 2 + 5.5) ** 2])
    }
  function plant(x, z, h) {
    if (abs(x) < 30) return
    for (const [a, b, u, v, l, r] of roads) {
      const t = max(0, Math.min(1, ((x - a) * u + (z - b) * v) * l))
      if ((x - a - u * t) ** 2 + (z - b - v * t) ** 2 < r) return
    }
    rows.push([x + stadiumX, z + stadiumZ, h])
  }
  for (let i = 0; i < 98; i++) {
    const a = (i * PI) / 49
    plant((cos(a) < 0 ? 133 : 115) * cos(a), 148 * sin(a), 8 + 4 * rand())
  }
  // Forest clusters on the east and southwest shoulders, outside the bowl.
  for (const [x, z, u, v, n] of [
    [174, -88, 59, 79, 116],
    [166, 55, 45, 86, 91],
    [-156, 127, 56, 70, 92],
    [9, 161, 87, 19, 41],
    [-134, -93, 25, 35, 19],
  ]) {
    for (let i = 0; i < n; i++) {
      const a = rand() * PI * 2,
        r = sqrt(rand())
      const px = x + u * r * cos(a),
        pz = z + v * r * sin(a)
      if ((px / 137) ** 2 + (pz / 152) ** 2 > 1) plant(px, pz, 10 + rand() * 8)
    }
  }
  return rows
}

// On constrained devices the island draws only the first half of each
// vegetation cluster. Interleave the new trees instead of losing an entire
// grove and leaving a dark, empty area of baked ground shadows.
export function stadiumLandscape(region, trees) {
  const garden = stadiumGarden(region)
  const out = [],
    ratio = garden.length / trees.length
  let n = 0
  for (let i = 0; i < trees.length; i++) {
    const row = trees[i]
    if (!inStadiumSteps(row[0], row[1])) out.push(row)
    while (n < garden.length && n < i * ratio) out.push(garden[n++])
  }
  return out
}
