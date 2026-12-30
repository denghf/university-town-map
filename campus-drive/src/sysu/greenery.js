// Keep the GDUT foliage palette, including stray flowers on outer stems.
// Every spray extends down inside the soil so close shots and Blender
// renders do not have detached floating clusters.
import * as T from 'three'
import { mat } from '../geometry.js'
import { cluster, leafMap } from '../garden.js'
const { sin, cos } = Math

export function leaves(kit) {
  if (kit.materials.shrub) return kit.materials.shrub
  const texture = leafMap()
  const m = mat({ map: texture, roughness: 0.92, alphaTest: 0.39, side: T.DoubleSide })
  m.name = 'SYSU_shrub'
  m.alphaToCoverage = true
  m.emissiveMap = texture
  m.emissive.setHex(0xdefdda)
  m.emissiveIntensity = 0.147
  kit.luminous.push([m, 0.022, 0.126])
  return (kit.materials.shrub = m)
}
export function shrub(batch, rnd, x, y, z, r, flower = 0.15) {
  const offset = rnd() * 6.28
  for (let j = 0; j < 11; j++) {
    const yaw = offset + j * 2.39996
    const pitch = j < 7 ? 0.719 + rnd() * 0.402 : 1.257 + rnd() * 0.292
    const h = r * (0.871 + 0.378 * rnd())
    const d = h * 0.5 * cos(pitch)
    const base = r * (j < 7 ? 0.251 : 0.093)
    const pos = [x + cos(yaw) * (d + base), y + 0.5 * h * sin(pitch), z + sin(yaw) * (d + base)]
    const type = rnd() < flower ? 5 : 4
    cluster(batch, pos, yaw, r * (1.024 + rnd() * 0.49), h, pitch, type, 0.842 + rnd() * 0.414)
  }
}
export function grasses(batch, rnd, x, y, z, h) {
  for (let j = 0; j < 4; j++) {
    const yaw = j * 2.39996 + x * 0.391 + z * 0.79
    const d = 0.191 * h
    cluster(
      batch,
      [x + cos(yaw) * d, y + h * 0.447, z + sin(yaw) * d],
      yaw,
      h * 1.24,
      h,
      1.17,
      rnd() < 0.43 ? 7 : 6,
      0.8 + rnd() * 0.352
    )
  }
}
