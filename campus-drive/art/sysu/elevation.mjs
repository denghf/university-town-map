// Conservative two-metre clearance cells, packed in quarter-metre units.
// This follows the finished game meshes (signs, overhangs, cable stays,
// railings, hoops and lights) in addition to the footprint and tree data.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const base = '.cache/blend/'
const src = JSON.parse(fs.readFileSync(base + 'scene.json'))
const raw = fs.readFileSync(base + 'meshes.bin')
assert.equal(src.start, raw.length)
const { min, max, floor, ceil, abs } = Math
const step = 2,
  left = -1328,
  top = -4330,
  width = 696,
  height = 886
const raster = new Uint8Array(width * height)
function paint(p, a, b, c) {
  const y = max(p[a + 2], p[b + 2], p[c + 2])
  if (y < 0.48) return
  const level = ceil((y + 0.4) * 4)
  if (level > 255) throw Error('East Campus raster height overflow ' + y)
  let ax = (p[a] - left) / step,
    az = (-p[a + 1] - top) / step
  let bx = (p[b] - left) / step,
    bz = (-p[b + 1] - top) / step
  let cx = (p[c] - left) / step,
    cz = (-p[c + 1] - top) / step
  const l = floor(min(ax, bx, cx)),
    r = floor(max(ax, bx, cx)),
    t = floor(min(az, bz, cz)),
    u = floor(max(az, bz, cz))
  if (l < 0 || t < 0 || r >= width || u >= height) throw Error('Off map ' + [l, r, t, u])
  if (l === r && t === u) {
    const k = l + t * width
    if (raster[k] < level) raster[k] = level
    return
  }
  // Triangle/cell separating axes. A 0.5-cell tolerance for a projected
  // normal covers thin rods, zero-area projected walls and diagonals.
  if ((bx - ax) * (cz - az) - (bz - az) * (cx - ax) < 0) {
    const x = bx,
      z = bz
    bx = cx
    bz = cz
    cx = x
    cz = z
  }
  const dx = bx - ax,
    dz = bz - az,
    ex = cx - bx,
    ez = cz - bz,
    fx = ax - cx,
    fz = az - cz
  const D = -0.5001 * (abs(dx) + abs(dz)),
    E = -0.5001 * (abs(ex) + abs(ez)),
    F = -0.5001 * (abs(fx) + abs(fz))
  for (let j = t; j <= u; j++) {
    const z = j + 0.5
    for (let i = l; i <= r; i++) {
      const k = i + j * width
      if (raster[k] >= level) continue
      const x = i + 0.5
      if (
        dx * (z - az) - dz * (x - ax) < D ||
        ex * (z - bz) - ez * (x - bx) < E ||
        fx * (z - cz) - fz * (x - cx) < F
      )
        continue
      raster[k] = level
    }
  }
}
let count = 0
for (const q of src.meshes) {
  if (q.tag !== 'east') continue
  const p = new Float32Array(raw.buffer, raw.byteOffset + q.p[0], q.p[1])
  const idx = new Uint32Array(raw.buffer, raw.byteOffset + q.faces[0], q.faces[1])
  for (let i = 0; i < idx.length; i += 3) {
    paint(p, idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3)
    count++
  }
}
const runs = []
for (let j = 0; j < raster.length;) {
  const start = j,
    tone = raster[j++]
  while (j - start < 255 && raster[j] === tone) j++
  runs.push(j - start, tone)
}
const data = { step, left, top, width, height, rle: Buffer.from(runs).toString('base64') }
fs.writeFileSync('data/east-heights.json', JSON.stringify(data))
console.log('Baked clearance from', count, 'triangles;', runs.length / 2, 'runs')
