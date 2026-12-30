// Quadrants of the west fan, measured from the public land-use sheet.
// Bearings increase from west towards south. Radii follow the centre of
// the OSM turning circle. The two platforms are continuous across bays.
const { sin, cos, PI, hypot, atan2 } = Math
export const X = -1057.08,
  Z = -3399.13,
  rad = PI / 180
export const fan = [
  [-38, -21, -29],
  [-11.9, 15.35, 1.34],
  [33.04, 60.92, 46.91],
  [69.41, 88.38, 78.41],
]
export const low = 19.91,
  mid = 31.44,
  high = 33.88,
  crown = 46.09,
  front = 52.41,
  rear = 56.77
export const rise = 0.144,
  landing = 17 * rise,
  upper = 35 * rise
export const halves = [
  { n: 17, inner: low, outer: mid, base: 0 },
  { n: 18, inner: high, outer: crown, base: landing },
].map((a) => ({ ...a, dd: (a.outer - a.inner) / a.n, h: a.n * rise }))
export const gardens = fan.slice(1).map(([b], i) => [fan[i][1], b])
export const local = (r, a) => [-r * cos(a * rad), r * sin(a * rad)]
export function station(r, a, h = 0) {
  const [x, z] = local(r, a)
  return [X + x, Z + z, h]
}
export function polar(x, z) {
  if (x < X - 91 || x > X + 9 || z < Z - 58 || z > Z + 60) return
  return [hypot(x - X, z - Z), atan2(z - Z, X - x) / rad]
}
export const geoTrees = gardens.flatMap(([a, b], k) => {
  const n = k === 1 ? 2 : 1
  // Keep roots at grade. The radial retaining walls contain open gardens.
  return [
    [22.06, 26.21, 29.63],
    [35.77, 39.511, 43.53],
  ].flatMap((radii, j) =>
    radii.flatMap((r, i) =>
      Array.from({ length: n }, (_, l) => {
        const a0 = a + (b - a) * ((l + 0.5) / n + sin(i * 7.113 + k * 0.74) * 0.097)
        const p = station(r, a0)
        return [
          +p[0].toFixed(2),
          +p[1].toFixed(2),
          3,
          +(7.83 + j * 4 + sin((k + j + i * 3.74) * 2.1 + l * 6.34) * 1.61).toFixed(2),
          1,
        ]
      })
    )
  )
})
