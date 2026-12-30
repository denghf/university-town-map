// Sweep every hand-authored connector in its original and reversed order.
// This catches side entrances and secondary stairs that A* might never pick.
import { indoorLinks } from '../src/sysu/rooms.js'
import { eastRoom } from '../src/sysu/geo.js'
import { browse } from './browser.mjs'
import { simulate } from './journeys.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const ids = new Set(process.argv.slice(2).map(Number))
const failed = [],
  results = []
let distance = 0
await browse({ width: 980, height: 620, quality: 'low', mode: 'walk' }, async ({ page }) => {
  await page.evaluate(() => qa.runtime.stop())
  for (const [i, path] of indoorLinks.entries()) {
    if (ids.size && !ids.has(i)) continue
    assert.ok(path.length >= 2 && path.every((p) => p.length >= 3 && Number.isFinite(p[0] + p[1] + p[2])))
    for (const points of [path, path.toReversed()]) {
      const id = i + (points === path ? '+' : '-')
      const r = await page.evaluate(simulate, { id, points, walk: true })
      const target = points.at(-1)
      const gap = Math.abs(r.final[2] - target[2])
      if (!r.ok || gap > 0.22) {
        failed.push({ ...r, points })
        if (failed.length <= 15) console.error(id, eastRoom(...points[0]), r.final, '→', target, r.rem)
      }
      results.push([id, r.ok, r.rem, r.final, gap, r.offset, r.t])
      distance += r.len
    }
  }
})
fs.writeFileSync('.cache/passages.json', JSON.stringify({ results, failed }))
console.log({
  paths: indoorLinks.length,
  traversals: results.length,
  metres: distance,
  failed: failed.length,
})
assert.equal(results.length, 2 * (ids.size || indoorLinks.length))
assert.equal(failed.length, 0)
