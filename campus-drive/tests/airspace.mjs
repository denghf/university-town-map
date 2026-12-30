// Check final exported vertices against the same clearance field used by
// flight. Scene axes in the Blender stream are X, -Z, height.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { eastClearance, structureHeight, survey } from '../src/sysu/geo.js'
const folder = '.cache/blend/'
const json = JSON.parse(fs.readFileSync(folder + 'scene.json'))
const bytes = fs.readFileSync(folder + 'meshes.bin')
const failures = new Map()
let checked = 0
assert.equal(bytes.length, json.start)
for (const m of json.meshes) {
  if (m.tag !== 'east') continue
  const pos = new Float32Array(bytes.buffer, bytes.byteOffset + m.p[0], m.p[1])
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i],
      z = -pos[i + 1],
      y = pos[i + 2]
    if (y < 0.9) continue
    checked++
    const c = Math.min(structureHeight(x, z, 0), eastClearance(x, z, 0))
    const diff = y + 0.19 - c
    if (diff > 0.01) {
      const key = m.group + ' / ' + m.name
      const v = failures.get(key) || { count: 0, delta: 0 }
      v.count++
      if (diff > v.delta) Object.assign(v, { delta: diff, x, y, z, c })
      failures.set(key, v)
    }
  }
}
const report = Array.from(failures).sort((a, b) => b[1].delta - a[1].delta)
console.log('Checked', checked, 'vertices above 0.9m. Insufficient clearance in', report.length, 'batches')
for (const [id, q] of report.slice(0, 14))
  console.log(id, ...[q.count, q.delta, q.x, q.y, q.z, q.c].map((n) => Math.round(n * 10) / 10))
fs.writeFileSync('.cache/heights.json', JSON.stringify(report, null, 2))
for (const q of survey.pads) assert.ok(eastClearance(q.x, q.z, 6) < 0.56, q.name)
assert.ok(!report.length, 'insufficient clearance in the exported model')
