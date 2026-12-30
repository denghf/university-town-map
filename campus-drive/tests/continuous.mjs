// Route a moving player to every public floor from one or more entry
// points. Click-to-move is deliberately not used, including for stairs.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { browse } from './browser.mjs'
import { simulate } from './journeys.mjs'
import { lineBetween } from '../src/town/directions.js'
import { liveFloor, storeysAt } from '../src/town/levels.js'

export async function continuous(id, title, all, starts) {
  const results = [],
    rides = []
  for (const q of all) {
    const stack = storeysAt(q.x, q.z)
    assert.equal(stack?.title, title, q.name)
    assert.equal(liveFloor(stack, { alt: q.alt, walking: true }), q.floor, q.name)
    assert.ok(Number.isFinite(q.x + q.z + q.angle + q.alt))
    for (const p of starts)
      if (p !== q) {
        assert.ok(p)
        const route = lineBetween(p, q, true)
        const [x, z, h] = route.at(-1)
        assert.ok(Math.hypot(q.x - x, q.z - z, q.alt - h) < 0.145, q.name)
        const [a, b, c] = route[0]
        assert.ok(Math.hypot(p.x - a, p.z - b, p.alt - c) < 0.31, p.name)
        rides.push(
          { id: p.name + '→' + q.name, points: route },
          { id: q.name + '→' + p.name, points: route.toReversed() }
        )
      }
  }
  await browse({ mode: 'walk', width: 908, height: 632, quality: 'low' }, async ({ page }) => {
    await page.evaluate(() => qa.runtime.stop())
    for (const q of rides) {
      const r = await page.evaluate(simulate, { ...q, walk: true })
      if (!r.ok) console.log('×', q.id, r.progress, r.final, r.rem)
      results.push(r)
    }
  })
  const failed = results.filter((r) => !r.ok).length
  const stats = {
    rooms: all.length,
    routes: rides.length,
    failed,
    metres: results.reduce((n, r) => n + r.progress, 0),
  }
  console.log(stats)
  fs.writeFileSync('.cache/' + id + '.json', JSON.stringify({ stats, results }))
  assert.equal(failed, 0)
  return stats
}
