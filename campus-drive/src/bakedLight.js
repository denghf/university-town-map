// Indirect skylight from the neighbouring buildings. Written once to existing
// linear vertex colours before the first GPU upload. Cars, people, emissive
// lamps and the round-the-clock directional shadow remain entirely dynamic.
import field from '../data/bakedLight.json' with { type: 'json' }

export function receiver(o) {
  return (
    o.isMesh &&
    o.geometry.attributes.color &&
    (o.name === '外墙' ||
      o.name === '挑廊' ||
      o.material.name === 'GDUT window' ||
      /^(Library|行政楼|综合楼|连廊|南门) \/ (cladding|paint|metal|glass)$/.test(o.name))
  )
}

// Batch identity is independent of insertion order and extra scenery.
// Hash snapped samples so changes in architecture fail open, not as a
// misaligned colour stream. Rebuild via node bake-light.mjs after edits.
export function batchId(o) {
  const pos = o.geometry.attributes.position.array
  let h = pos.length
  for (let i = 0; i < 32; i++) {
    const x = pos[Math.floor(((pos.length - 1) * i) / 31)]
    h = Math.imul(h ^ Math.round(64 * x), 16777619)
  }
  return (h >>> 0).toString(36)
}
export function bakeArchitecture(scene) {
  let count = 0
  scene.traverse((o) => {
    if (!receiver(o)) return
    const row = field[batchId(o)]
    if (!row) return
    const g = o.geometry,
      color = g.attributes.color
    if (g.userData.skyBaked || color.itemSize !== 3 || !color.array) return
    const stream = atob(row),
      c = color.array
    let i = 0
    for (let j = 0; j < stream.length; j++) {
      const code = stream.charCodeAt(j)
      const k = (code & 15) / 15,
        end = i + 3 * (1 + (code >> 4))
      // A little cool sky fill remains in sheltered arcades. Night emission
      // and headlights are added separately by illumination.js afterwards.
      const red = 1 - 0.205 * k,
        green = 1 - 0.183 * k,
        blue = 1 - 0.148 * k
      for (; i < end; i += 3) {
        c[i] *= red
        c[i + 1] *= green
        c[i + 2] *= blue
      }
    }
    color.needsUpdate = true
    g.userData.skyBaked = true
    count += color.count
  })
  return count
}
