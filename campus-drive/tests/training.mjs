import assert from 'node:assert/strict'
import fs from 'node:fs'
import { browse } from './browser.mjs'
import { simulate } from './journeys.mjs'
import { aquatic, poolVenue, poolFloor } from '../src/sysu/trainingPlan.js'
import { lineBetween } from '../src/town/directions.js'
import { storeysAt, liveFloor } from '../src/town/levels.js'
const { slabs, x: X, z: Z, high, start, half, stairsX, blocks } = aquatic
assert.equal(slabs.length, 2)
let count = 0
for (const p of slabs) {
  assert.equal(p.b - p.a, 25)
  assert.equal(p.far - p.near, 50)
  assert.equal(p.count, 10)
  for (let a = p.a - 0.24; a < p.b + 0.25; a += 0.25)
    for (let b = p.near - 0.93; b < p.far + 0.92; b += 0.25) {
      assert.equal(poolFloor(X + a, Z + b, high), null)
      count++
    }
}
for (const b of blocks) assert.equal(poolFloor(X + b.x, Z + b.z, 0), null)
const routes = []
for (const x of stairsX)
  for (const t of [-1, 1]) {
    for (let u = -half + 0.51; u < half - 0.51; u += 0.29) {
      let h = 0
      for (let d = start + 0.98; d > -0.02; d -= 0.031) {
        const y = poolFloor(X + x + u, Z + t * d, h)
        assert.ok(y !== null && y >= h && y - h <= 0.182)
        h = y
        count++
      }
      assert.equal(h, high)
    }
  }
for (const p of poolVenue.rooms) {
  const s = storeysAt(p.x, p.z)
  assert.equal(s.title, '综合训练馆')
  assert.equal(liveFloor(s, { walking: true, alt: p.alt }), p.floor)
  for (const [label, v] of [
    ['南', 35.89],
    ['北', -45.4],
  ]) {
    const a = { x: X, z: Z + v, alt: 0 }
    const points = lineBetween(a, p, true)
    const [x, z, h] = points.at(-1)
    assert.ok(Math.hypot(p.x - x, p.z - z, p.alt - h) < 0.11, p.name)
    routes.push([label + '→' + p.name, points], [p.name + '→' + label, points.toReversed()])
  }
}
const results = []
await browse({ mode: 'walk', quality: 'low', width: 910, height: 658 }, async ({ page }) => {
  await page.evaluate(() => qa.runtime.stop())
  for (const [id, points] of routes) {
    const r = await page.evaluate(simulate, { id, points, walk: true })
    if (!r.ok) console.log('×', id, r.progress, r.rem, r.final)
    results.push(r)
  }
})
const failed = results.filter((r) => !r.ok)
console.log({
  samples: count,
  tests: results.length,
  failed: failed.length,
  metres: results.reduce((c, r) => c + r.progress, 0),
})
fs.writeFileSync('.cache/training.json', JSON.stringify(results))
assert.equal(failed.length, 0)
