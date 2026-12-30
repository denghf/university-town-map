import * as T from 'three'
const { floor } = Math
// A compact copy of the existing avatar's head. Merge close samples of
// skin, eyes and hair independently, preserving the source vertex colours.
export function studentFace(scene) {
  const result = []
  scene.getObjectByName('广工 · 步行')?.children[0].traverse((o) => {
    if (!o.isSkinnedMesh || !['skin', 'short02', 'low-poly'].includes(o.material.name)) return
    const { position: p, uv } = o.geometry.attributes,
      { index } = o.geometry
    const skin = o.material.name === 'skin',
      eyes = o.material.name === 'low-poly'
    const density = eyes ? 110 : skin ? 51 : 35
    const points = [],
      mean = [],
      indexMap = new Map(),
      remap = new Int32Array(p.count).fill(-1)
    const src = o.material.map?.image,
      canvas = document.createElement('canvas')
    canvas.width = canvas.height = 512
    const g = canvas.getContext('2d')
    if (src) g.drawImage(src, 0, 0, 512, 512)
    const rgba = src && g.getImageData(0, 0, 512, 512).data
    const c = new T.Color()
    for (let i = 0; i < p.count; i++) {
      const x = -p.getX(i),
        y = p.getY(i) - 1.62,
        z = 0.04 - p.getZ(i)
      if (y < -0.12) continue
      const k = (Math.round(x * density) * 127 + Math.round(y * density)) * 127 + Math.round(z * density)
      if (!indexMap.has(k)) {
        indexMap.set(k, mean.length)
        mean.push([0, 0, 0, 0, 0, 0, 0])
      }
      const slot = (remap[i] = indexMap.get(k)),
        s = mean[slot]
      s[0] += x
      s[1] += y
      s[2] += z
      s[6]++
      if (src && uv) {
        const j = ((floor(uv.getY(i) * 512) & 511) * 512 + (floor(uv.getX(i) * 512) & 511)) * 4
        c.setRGB(rgba[j] / 255, rgba[j + 1] / 255, rgba[j + 2] / 255, T.SRGBColorSpace)
      } else c.setHex(skin ? 0xecbb92 : eyes ? 0x352f2e : 0x231f1f)
      s[3] += c.r
      s[4] += c.g
      s[5] += c.b
    }
    const colors = [],
      tri = [],
      seen = new Set()
    for (const [x, y, z, r, g, b, n] of mean) {
      points.push(x / n, y / n, z / n)
      colors.push(r / n, g / n, b / n)
    }
    for (let i = 0; i < index.count; i += 3) {
      const a = remap[index.getX(i)],
        b = remap[index.getX(i + 1)],
        c = remap[index.getX(i + 2)]
      if (a < 0 || b < 0 || c < 0 || a === b || a === c || b === c) continue
      const k = (a * 4096 + b) * 4096 + c
      if (!seen.has(k)) {
        seen.add(k)
        tri.push(a, b, c)
      }
    }
    const face = new T.BufferGeometry()
    face.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    face.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    face.setIndex(tri)
    face.computeVertexNormals()
    result.push(face)
  })
  return result
}
