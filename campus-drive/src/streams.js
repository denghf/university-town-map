import * as T from 'three'

// Linear RGB and unit normals fit in the same six signed, normalized shorts.
// Interleaving them keeps a 12-byte stride. World positions, UVs, joint
// weights, HDR tints and channels used as shader payloads keep full precision.
export function packStatic(scene) {
  const seen = new Set()
  const ready = (a) =>
    a &&
    a.itemSize === 3 &&
    a.usage === T.StaticDrawUsage &&
    !a.isInterleavedBufferAttribute &&
    !a.isInstancedBufferAttribute &&
    a.array instanceof Float32Array
  scene.traverse((o) => {
    const g = o.geometry
    if (!o.isMesh || o.isSkinnedMesh || !g || seen.has(g)) return
    seen.add(g)
    const { color, normal } = g.attributes
    if (!ready(color) || !ready(normal) || color.count !== normal.count || color.count < 128) return
    if (g.morphAttributes.normal || g.morphAttributes.color) return
    const C = color.array,
      N = normal.array
    for (let i = 0; i < C.length; i++) if (!(C[i] >= -1 && C[i] <= 1 && Math.abs(N[i]) <= 1.00001)) return
    const data = new Int16Array(C.length * 2)
    for (let i = 0, k = 0; i < C.length; i += 3, k += 6) {
      data[k] = Math.round(N[i] * 32767)
      data[k + 1] = Math.round(N[i + 1] * 32767)
      data[k + 2] = Math.round(N[i + 2] * 32767)
      data[k + 3] = Math.round(C[i] * 32767)
      data[k + 4] = Math.round(C[i + 1] * 32767)
      data[k + 5] = Math.round(C[i + 2] * 32767)
    }
    const stream = new T.InterleavedBuffer(data, 6)
    g.setAttribute('normal', new T.InterleavedBufferAttribute(stream, 3, 0, true))
    g.setAttribute('color', new T.InterleavedBufferAttribute(stream, 3, 3, true))
  })
}

// Upload the shared sports surfaces, hall glazing and gallery detail while
// the compact opening pass is active. Small per-building signs stay lazy.
// initTexture skips any texture whose current version was already drawn.
export function primeDistrictMaps(scene, renderer) {
  const maps = new Set()
  scene.traverse((o) => {
    const t = o.material?.map
    if (t?.isCanvasTexture && t.image.width * t.image.height >= 512 * 512) maps.add(t)
  })
  for (const t of maps) renderer.initTexture(t)
}
