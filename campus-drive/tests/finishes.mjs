// Test the same vertex buffers unpacked by the Blender assembler.
// The height-colour key of the geography model deliberately samples
// one horizontal line. Floor plan materials must have real 2D coverage.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir = '.cache/blend/'
const scene = JSON.parse(fs.readFileSync(dir + 'scene.json'))
const bytes = fs.readFileSync(dir + 'meshes.bin')
assert.equal(bytes.length, scene.start)
function unpack([start, count], Class = Float32Array) {
  return new Class(bytes.buffer, start + bytes.byteOffset, count)
}
const records = []
let sides = 0,
  badEdges = 0,
  palm = 0,
  reversed = 0
for (const mesh of scene.meshes) {
  const mat = scene.materials[mesh.mat]
  const leaves = mesh.name === '棕榈叶'
  if (!leaves && !mat.name?.startsWith('SYSU_interior_')) continue
  const pos = unpack(mesh.p),
    faces = unpack(mesh.faces, Int32Array),
    uv = unpack(mesh.uv)
  const row = { name: mesh.name, kind: mat.name, triangles: 0, flat: 0, edges: 0, wrong: 0 }
  for (let j = 0; j < faces.length; j += 3) {
    const a = faces[j],
      b = faces[j + 1],
      c = faces[j + 2]
    const diff = (p, m, n, o = 0, k = 3) => p[n * k + o] - p[m * k + o]
    const nx = diff(pos, a, b),
      ny = diff(pos, a, b, 1),
      nz = diff(pos, a, b, 2)
    const tx = diff(pos, a, c),
      ty = diff(pos, a, c, 1),
      tz = diff(pos, a, c, 2)
    const up = nx * ty - ny * tx
    row.triangles++
    if (leaves) {
      palm++
      // Left and right halves share a midrib and must face up together.
      if (up <= 0) {
        reversed++
        row.wrong++
      }
      continue
    }
    if (Math.abs(nz) + Math.abs(tz) < 0.001) {
      row.flat++
      continue
    }
    if (Math.hypot(ny * tz - nz * ty, nz * tx - nx * tz, up) < 0.000001) continue
    row.edges++
    sides++
    const S = diff(uv, a, b, 0, 2) * diff(uv, a, c, 1, 2) - diff(uv, a, b, 1, 2) * diff(uv, a, c, 0, 2)
    if (!Number.isFinite(S) || Math.abs(S) < 1e-12) {
      badEdges++
      row.wrong++
    }
  }
  records.push(row)
}
const summary = {
  materials: new Set(records.map((r) => r.kind)).size,
  meshes: records.length,
  palm,
  reversed,
  sides,
  badEdges,
}
console.log(summary)
fs.writeFileSync('.cache/finishes.json', JSON.stringify({ summary, records }, null, 2))
assert.ok(palm >= 1200 && sides > 10000 && summary.materials >= 8)
assert.equal(reversed, 0)
assert.equal(badEdges, 0)
