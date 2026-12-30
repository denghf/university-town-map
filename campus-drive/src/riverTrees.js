// Ground-level data predates the mapped river. Reuse the dry placements
// chosen by art/export-campus.mjs without rasterizing the island on mobile.
// Packed LE 48 bits: original index, X/Z in 2 m steps,
// target canopy height, and a short coordinate check for stale map edits.
// Rebuild with node qa/river-trees-bake.mjs qa/export-static-v4.
const edits =
  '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'
export function plantBanks(data) {
  if (data.exteriorTrees) return // Blender already has its own relocation pass.
  const a = atob(edits),
    trees = data.trees.slice()
  for (let i = 0; i < a.length; i += 6) {
    const word = a.charCodeAt(i) + 256 * a.charCodeAt(i + 1)
    const n = word & 16383,
      old = trees[n]
    if (!old || old[4]) continue
    const [x, z, id, h] = old
    if (((Math.round(x * 100) * 13 + Math.round(z * 100) * 17) & 127) !== a.charCodeAt(i + 5) >> 1) continue
    const site =
      (word >> 14) +
      (a.charCodeAt(i + 2) << 2) +
      (a.charCodeAt(i + 3) << 10) +
      (a.charCodeAt(i + 4) << 18) +
      ((a.charCodeAt(i + 5) & 1) << 26)
    const u = (site & 2047) * 2 - 2048,
      v = ((site >> 11) & 2047) * 2 - 2048
    // Use the same envelope as the canopy in the offline flight grid.
    trees[n] = [u, v, id, Math.min(h, site >> 22), 0]
  }
  data.trees = trees
}
