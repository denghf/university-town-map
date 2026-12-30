// Terrain, walking, vehicle suspension, trees and the map arrows use one
// triangular elevation field. The exported Blender mesh uses the same split.
import survey from '../../data/sysu.json' with { type: 'json' }
const { floor, sin, cos, atan, abs } = Math
export const groves = survey.woods.map((wood) => {
  const { nx, nz, pitch, x0, z0, rows } = wood
  const height = new Uint16Array(nx * nz)
  for (let j = 0; j < nz; j++) if (rows[j].length) height.set(rows[j].slice(1), j * nx + rows[j][0])
  return { ...wood, height, x1: x0 + (nx - 1) * pitch, z1: z0 + (nz - 1) * pitch }
})
export function groveAt(x, z) {
  if (x < -1150 || x > -625 || z < -4080 || z > -2990) return
  for (const q of groves) if (x >= q.x0 && z >= q.z0 && x < q.x1 && z < q.z1) return q
}
export function hill(x, z) {
  const q = groveAt(x, z)
  if (!q) return 0
  const { x0, z0, pitch, nx, height: h } = q
  const X = (x - x0) / pitch,
    Z = (z - z0) / pitch
  const i = floor(X),
    j = floor(Z),
    p = j * nx + i
  const u = X - i,
    v = Z - j
  return (
    0.001 *
    (u + v <= 1
      ? (1 - u - v) * h[p] + u * h[p + 1] + v * h[p + nx]
      : (u + v - 1) * h[p + nx + 1] + (1 - u) * h[p + nx] + (1 - v) * h[p + 1])
  )
}
export function woodlandGrade(x, z, angle, span) {
  const dx = sin(angle) * span * 0.5,
    dz = -cos(angle) * span * 0.5
  return atan((hill(x + dx, z + dz) - hill(x - dx, z - dz)) / span)
}
export function terrainProfile(x, z, alt, body) {
  if (alt < 0.001 || !groveAt(x, z) || abs(hill(x, z) - alt) > 0.064) return null
  const s = sin(body),
    c = cos(body)
  const pitch = woodlandGrade(x, z, body, 0.59)
  return {
    y: alt,
    place: () => 0,
    grade: Math.min(1, abs(pitch) * 1.7),
    down: Math.max(0, -pitch * 1.57),
    tread: (across, forward) => hill(x + across * c + forward * s, z + across * s - forward * c) - alt,
  }
}
