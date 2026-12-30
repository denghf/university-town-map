// shared/material/flamed-granite, revision 2. Each block is 25 x 50 cm.
// The 4 x 4 m repeat is registered to the walking surface, not the camera.
import * as T from 'three'
import { Batch, canvasTex, random, staticExterior } from './geometry.js'
import { roadSurface } from './weather.js'

function granite(material) {
  const rnd = random(714930)
  const n = 512
  const map = canvasTex(n, n, (g) => {
    const pixels = g.createImageData(n, n),
      rgba = pixels.data
    const linear = staticExterior ? null : new Uint8ClampedArray(n * n * 2)
    const slabs = Float32Array.from({ length: 128 }, () => rnd() - 0.5)
    const stains = Float32Array.from({ length: 128 }, () => rnd() - 0.5)
    for (let j = 0, p = 0; j < n; j++) {
      for (let i = 0; i < n; i++, p++) {
        const a = i % 32,
          b = j % 64,
          k = (i >> 5) + 16 * (j >> 6)
        const joint = Math.min(a, b, 32 - a, 64 - b)
        const grit = rnd() - 0.5
        const chip = rnd() < 0.032 ? grit * 134 : 0
        const mortar = joint === 0 ? 74 : joint === 1 ? 12 : 0
        const wear = joint < 4 ? 9 * grit : 0
        const value = 187 + slabs[k] * 20 + grit * 38 + chip + wear - mortar
        const warm = stains[k] * 11
        rgba[4 * p] = value + warm
        rgba[4 * p + 1] = value - 1
        rgba[4 * p + 2] = value - 5 - warm * 0.62
        rgba[4 * p + 3] = 255
        if (linear) {
          linear[2 * p] = 159 + grit * 25 + chip * 0.39 - mortar * 1.4
          linear[2 * p + 1] = 202 + stains[k] * 39 + wear + mortar * 0.4
        }
      }
    }
    // Preserve the neutral texel sampled by the distant square sharing this batch.
    for (let i = 23; i < 25; i++)
      for (let j = 23; j < 25; j++) {
        const p = j * n + i
        rgba.fill(255, p * 4, p * 4 + 4)
        if (linear) {
          linear[2 * p] = 159
          linear[2 * p + 1] = 214
        }
      }
    g.putImageData(pixels, 0, 0)
    if (!linear) return
    const relief = new T.DataTexture(new Uint8Array(linear.buffer), n, n, T.RGFormat)
    relief.wrapS = relief.wrapT = T.RepeatWrapping
    relief.generateMipmaps = relief.flipY = relief.needsUpdate = true
    relief.minFilter = T.LinearMipmapLinearFilter
    relief.magFilter = T.LinearFilter
    relief.anisotropy = 4
    material.roughness = 1
    material.roughnessMap = material.bumpMap = relief
    material.bumpScale = 0.006
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  material.map = map
  material.needsUpdate = true
}

// Fill the gaps between the original 28 granite strips at exactly their
// existing elevation. Adjacent panels share vertices spatially, not indices,
// so a course change can never introduce a sliver or extra road collider.
export function forecourt(scene, d) {
  const square = scene.getObjectByName('工大广场')
  if (!square) return
  const geo = square.geometry
  const { position, color } = geo.attributes
  const batch = new Batch()
  for (let i = 0; i < position.count; i += 4) {
    // Qinfeng Square is part of the same batch. Leave its geometry and tint intact.
    if (position.getZ(i) > -50) continue
    const offset = batch.p.length / 3
    for (let j = i; j < i + 4; j++) {
      batch.p.push(position.getX(j), position.getY(j), position.getZ(j))
      batch.c.push(color.getX(j), color.getY(j), color.getZ(j))
      batch.uv.push(24 / 512, 1 - 24 / 512)
    }
    batch.ii.push(offset, offset + 1, offset + 2, offset, offset + 2, offset + 3)
  }
  const limits = [
    [7, -2],
    [23.45, -2],
    [39.9, -4.3],
    [56.1, -4.3],
    [72.52, -8],
    [88.68, -8],
    [105.92, -15.9],
    [122.68, -15.9],
    [132.62, -21.9],
    [145.1, -21.9],
  ]
  const at = (x, t) => {
    const i = limits.findIndex(([right]) => x <= right)
    const [left, a] = limits[i - 1],
      [right, b] = limits[i]
    const north = a + ((b - a) * (x - left)) / (right - left) - 0.085
    const south = 46 - (x - 8) * 0.254
    return [x, 0.049, north + (south - north) * t]
  }
  const tint = new T.Color()
  const marks = limits.slice(1, -1).map(([x]) => x)
  for (let i = 0; i < 28; i++) marks.push(7.5 + i * 5, 8.5 + i * 5)
  marks.sort((a, b) => a - b)
  for (let j = 1; j < marks.length; j++) {
    const l = marks[j - 1],
      r = marks[j]
    const band = ((l + r) / 2 - 7.5) % 5 < 1
    for (let i = 0; i < 8; i++) {
      const a = i / 8,
        b = (i + 1) / 8
      const points = [at(l, b), at(r, b), at(r, a), at(l, a)]
      batch.quad(...points, tint.setHex(band ? 0xdad8d2 : 0xc3c4c1))
      const v = batch.c.length - 12,
        u = batch.uv.length - 8
      for (let k = 0; k < 4; k++) {
        const [x, , z] = points[k]
        const factor =
          0.98 +
          0.086 * Math.sin(x * 0.69 + z * 0.34) * Math.sin(z * 0.68 - x * 0.38) -
          (i === 0 && k >= 2 ? 0.24 : 0)
        for (let c = 0; c < 3; c++) batch.c[v + 3 * k + c] *= factor
        batch.uv[u + 2 * k] = x / 4
        batch.uv[u + 2 * k + 1] = z / 4
      }
    }
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(batch.p, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(batch.c, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(batch.uv, 2))
  geo.deleteAttribute('normal')
  geo.setIndex(batch.ii)
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  granite(square.material)
  if (d?.weather && d?.tex?.smooth) roadSurface(square.material, d, false)
}
