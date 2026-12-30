import assert from 'node:assert/strict'
import fs from 'node:fs'
import { browse } from './browser.mjs'
import { simulate } from './journeys.mjs'
import { residenceVenues } from '../src/sysu/residencePlan.js'
import { lineBetween } from '../src/town/directions.js'
import { rooms } from '../src/sysu/rooms.js'
import { storeysAt, liveFloor } from '../src/town/levels.js'

const results = []
let locations = 0,
  climbs = 0
const selected = process.argv.slice(2)
await browse({ mode: 'walk', quality: 'low', width: 920, height: 636 }, async ({ page }) => {
  await page.evaluate(() => qa.runtime.stop())
  for (const v of residenceVenues) {
    const { q, levels } = v.structure
    if (selected.length && !selected.includes(q.name)) continue
    const [x, z] = q.entry.foot
    const ground = { x, z, alt: 0 }
    const routes = []
    const targets = rooms.filter((p) => p.building === q.name)
    assert.equal(targets.length, v.rooms.length)
    for (const p of targets) {
      const plan = storeysAt(p.x, p.z)
      assert.equal(plan?.title, q.name, p.name)
      assert.equal(liveFloor(plan, { alt: p.alt, walking: true }), p.floor, p.name)
      const points = lineBetween(ground, p, true)
      assert.ok(points.length > 1, p.name)
      const [a, b, h] = points.at(-1)
      assert.ok(Math.hypot(a - p.x, b - p.z, h - p.alt) < 0.131, p.name)
      locations++
      if (p.floor === levels.length) {
        routes.push([p.name + ' ↑', points], [p.name + ' ↓', points.toReversed()])
        climbs++
      } else if (p.floor === 1) routes.push([p.name, points])
    }
    for (const [id, points] of routes) {
      const r = await page.evaluate(simulate, { id, points, walk: true })
      if (!r.ok) console.log('×', id, r.final, r.progress, r.rem, r.offset, r.stuck)
      results.push(r)
    }
  }
})
const bad = results.filter((q) => !q.ok)
console.log({
  locations,
  climbs,
  journeys: results.length,
  failed: bad.length,
  metres: results.reduce((n, t) => n + t.progress, 0),
})
fs.writeFileSync('.cache/residences.json', JSON.stringify(results))
assert.ok(results.length > 0)
assert.equal(bad.length, 0, 'incomplete route from a street entrance')
