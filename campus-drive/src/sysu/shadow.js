// Project 25 rays against wall segments in the car's neighbourhood. Each
// ray stores forward depth in metres, so a beam cannot light paving on
// the other side of the stone arch piers or through a residential block.
import { survey, north, gateX, gateZ, piers, rowsAtGate, statue } from './geo.js'
const cells = new Map()
const index = (a) => Math.floor(a / 64)
function edge([x, z], [a, b]) {
  const vx = a - x,
    vz = b - z
  if (vx * vx + vz * vz < 0.0001) return
  const e = { x, z, vx, vz }
  for (let u = index(Math.min(x, a) - 48); u <= index(Math.max(x, a) + 48); u++)
    for (let v = index(Math.min(z, b) - 48); v <= index(Math.max(z, b) + 48); v++) {
      const k = u * 10000 + v
      if (!cells.has(k)) cells.set(k, [])
      cells.get(k).push(e)
    }
}
function wall(r) {
  for (let j = 0; j < r.length; j++) edge(r[j], r[(j + 1) % r.length])
}
for (const q of survey.buildings)
  if (q.kind !== 'link') {
    wall(q.p)
    for (const p of q.holes) wall(p)
  }
for (const u of piers)
  for (const row of rowsAtGate) {
    const x = u + gateX,
      z = gateZ + row
    wall([
      [x - 0.64, z - 0.737],
      [x + 0.64, z - 0.737],
      [x + 0.64, z + 0.737],
      [x - 0.64, z + 0.737],
    ])
  }
const [X, Z] = statue
wall([
  [X - 1.1, Z - 0.92],
  [X + 1.1, Z - 0.92],
  [X + 1.1, Z + 0.92],
  [X - 1.1, Z + 0.92],
])
export function eastBeam(limits, { x, z, angle, alt }) {
  if (!north(x, z) || alt > 3.4) return
  const g = cells.get(index(x) * 10000 + index(z))
  if (!g) return
  const fx = Math.sin(angle),
    fz = -Math.cos(angle)
  for (const { x: a, z: b, vx, vz } of g) {
    const u = a - x,
      v = b - z
    if (
      Math.min(u, u + vx) > 48 ||
      Math.max(u, u + vx) < -48 ||
      Math.min(v, v + vz) > 48 ||
      Math.max(v, v + vz) < -48
    )
      continue
    const num = u * vz - v * vx
    for (let i = 0; i < limits.length; i++) {
      const slope = (i - 12) / 24
      const dx = fx - slope * fz,
        dz = fz + slope * fx
      const den = dx * vz - dz * vx
      if (Math.abs(den) < 0.00001) continue
      const t = num / den
      if (t < 1.03 || t >= limits[i]) continue
      const w = (u * dz - v * dx) / den
      if (w >= 0 && w <= 1) limits[i] = t + 0.41
    }
  }
}
