import * as T from 'three'
import { Batch, mat } from '../geometry.js'
import plaza from '../../data/gate-plaza.json' with { type: 'json' }
import portico from '../../data/gate-portico.json' with { type: 'json' }
import { detailStream } from './detailStream.js'

// Only additive fittings belong to the stream. The silhouette, lights, bed,
// steps, clearance and the supporting deck stay in the base campus at all tiers.
export const southCells = [
  {
    id: 'gdut/south/plaza',
    version: 1,
    source: plaza,
    box: [91, 97, -8.6, -4.2],
    material: 'hardware@1',
    budget: 96000,
    label: '南门 · 地灯五金',
  },
  {
    id: 'gdut/south/portico',
    version: 1,
    source: portico,
    box: [10, 120, -43, -26],
    material: 'hardware@1',
    budget: 480000,
    label: '南门 · 柱廊五金',
  },
]
function uplight(b, x, y, z) {
  for (const side of [-1, 1]) {
    const a = x + side * 0.203
    b.box(a, y - 0.088, z, 0.022, 0.266, 0.067, 0x4a4841)
    b.box(a, y, z, 0.039, 0.042, 0.046, 0xaeac9f)
    b.box(a, y + 0.012, z, 0.043, 0.012, 0.022, 0x564f42)
  }
  b.box(x, y - 0.217, z, 0.425, 0.031, 0.067, 0x56534e)
  for (let i = -5; i <= 5; i++) b.box(x + i * 0.03, y, z + 0.144, 0.014, 0.204, 0.025, 0x53524c)
  for (const s of [-1, 1]) {
    b.box(x, y + s * 0.095, z + 0.153, 0.357, 0.015, 0.042, 0x33322e)
    b.box(x, y + 0.124, z + s * 0.112, 0.379, 0.012, 0.021, 0x756c62)
  }
}
function flange(b, x, y, z, r) {
  b.cyl(x, y, z, r, r, 0.031, 0x787b75, 12)
  b.cyl(x, y + 0.031, z, r * 0.53, r * 0.7, 0.066, 0xbcbdb5, 12)
  for (let i = 0; i < 4; i++) {
    const a = ((i + 0.5) * Math.PI) / 2
    b.cyl(x + Math.cos(a) * r * 0.8, y + 0.031, z + Math.sin(a) * r * 0.8, 0.019, 0.021, 0.024, 0xd4d2c2, 6)
  }
}
// Flat slots in the stone at the head of each stair. No change to floor height.
function drain(b, x, y, z) {
  b.strip([x - 4.6, z], [x + 4.6, z], 0.078, y + 0.004, 0x746f61)
  for (let i = -23; i <= 22; i++) {
    b.strip([x + i * 0.2 + 0.011, z], [x + i * 0.2 + 0.189, z], 0.035, y + 0.006, 0x353839)
  }
}
export function* buildFittings(cell, data) {
  const b = new Batch()
  if (
    data?.id !== cell.id ||
    data.version !== cell.version ||
    !Array.isArray(data.fixtures) ||
    !data.fixtures.length ||
    data.fixtures.length > 32
  )
    throw Error('invalid detail chunk')
  const [left, right, back, front] = cell.box
  for (const f of data.fixtures) {
    const [kind, x, y, z] = f
    if (![x, y, z].every(Number.isFinite) || x < left || x > right || z < back || z > front || y < 0 || y > 7)
      throw Error('invalid fixture bounds')
    if (kind === 'uplight') uplight(b, x, y, z)
    else if (kind === 'mast' || kind === 'pole') flange(b, x, y, z, kind === 'mast' ? 0.36 : 0.21)
    else if (kind === 'drain') drain(b, x, y, z)
    else throw Error('unknown fixture')
    yield
  }
  const group = new T.Group()
  const mesh = b.build(group, null, false, true, cell.label)
  mesh.removeFromParent()
  mesh.userData.assetId = cell.id
  mesh.userData.revision = cell.version
  return mesh
}
export function hardware() {
  // 32 x 32 linear reflectance sample. The two cells share its GPU lifetime.
  const bytes = new Uint8Array(32 * 32 * 4)
  for (let i = 0; i < 1024; i++) {
    const value = 219 + Math.floor(31 * Math.abs(Math.cos(i * 1.771)))
    bytes.set([value, value, value, 255], i * 4)
  }
  const map = new T.DataTexture(bytes, 32, 32)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  const material = mat({ name: 'GDUT brushed stainless', map, metalness: 0.56, roughness: 0.48 })
  return {
    material,
    bytes: bytes.byteLength,
    dispose() {
      map.dispose()
      material.dispose()
    },
  }
}
export const streamGate = (scene, mobile) =>
  detailStream({ scene, mobile, cells: southCells, material: hardware, build: buildFittings })
