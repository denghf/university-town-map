// Use local contact shadows instead of full-screen AO. A 512-pixel tile is
// shared by each floor's triangles, including their matching Blender UVs.
import { canvasTex, random, mat } from '../geometry.js'
export function floorFinish(kit, id, levels, { left, top, size, draw, tile = 512, vertical = tile, across }) {
  const cols = across ?? (levels.length > 4 ? 4 : levels.length > 1 ? 2 : 1)
  const rows = Math.ceil(levels.length / cols)
  const tex = canvasTex(tile * cols, vertical * rows, (g, w, h) => {
    g.fillStyle = '#fcf9f2'
    g.fillRect(0, 0, w, h)
    for (const [i, q] of levels.entries()) {
      const rand = random(518872 + i)
      g.save()
      g.translate((i % cols) * tile, Math.floor(i / cols) * vertical)
      g.beginPath()
      g.rect(0, 0, tile, vertical)
      g.clip()
      g.scale(tile / size, tile / size)
      g.translate(-left, -top)
      const shade = (x, z, w, d, power = 0.25, s = 1) => {
        for (const [off, k] of [
          [1.16, 0.124],
          [0.74, 0.181],
          [0.436, 0.233],
          [0.196, 0.291],
          [0.044, 0.486],
        ]) {
          const a = off * s
          g.fillStyle = 'rgba(47,34,22,' + power * k + ')'
          g.fillRect(x - w * 0.5 - a, z - d * 0.5 - a, w + a * 2, d + a * 2)
        }
      }
      const joint = 1.37
      for (let i = 0; i < size; i += joint)
        for (let j = 0; j < (size * vertical) / tile; j += joint) {
          const x = left + i,
            z = top + j
          const p = rand()
          g.fillStyle = p > 0.54 ? 'rgba(255,255,255,' + p * 0.46 + ')' : 'rgba(82,58,47,' + p * 0.068 + ')'
          g.fillRect(x, z, joint, joint)
        }
      for (let i = 0; i < size; i += joint) {
        g.fillStyle = '#594c4818'
        g.fillRect(left + i, top, 0.046, size)
        g.fillRect(left, top + i, size, 0.046)
      }
      draw(g, shade, q, i)
      g.restore()
    }
  })
  const material = mat({
    map: tex,
    emissiveMap: tex,
    emissive: 0xffffff,
    roughness: 0.559,
    metalness: 0.086,
    emissiveIntensity: 0.105,
  })
  material.name = 'SYSU_interior_' + id
  kit.luminous.push([material, 0.304, 0.105])
  const stamp = (b, i, start, slab) => {
    for (let j = start; j < b.p.length; j += 3) {
      const u = (2 * j) / 3
      b.uv[u] = ((i % cols) + (b.p[j] - left) / size) / cols
      b.uv[u + 1] = 1 - (Math.floor(i / cols) + ((b.p[j + 2] - top) * tile) / (size * vertical)) / rows
    }
    if (!slab) return
    // Stone.prism lays out one vertical quad per ring edge first. Fold
    // the floor finish down at real scale rather than smearing one texel
    // over the entire slab thickness. Courtyard rings run in reverse.
    let j = start
    for (const ring of [slab.p, ...(slab.holes || [])])
      for (let k = 0; k < ring.length; k++, j += 12) {
        const dx = b.p[j + 3] - b.p[j],
          dz = b.p[j + 5] - b.p[j + 2]
        const span = Math.hypot(dx, dz)
        if (span < 1e-7) continue
        const ratio = (b.p[j + 7] - b.p[j + 1]) / (span * size)
        for (const u of [(2 * j) / 3, (2 * j) / 3 + 2]) {
          b.uv[u] += (dz * ratio) / cols
          b.uv[u + 1] += (dx * ratio * tile) / (vertical * rows)
        }
      }
  }
  return { material, stamp }
}
