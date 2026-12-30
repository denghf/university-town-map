import assert from 'node:assert/strict'
import fs from 'node:fs'
import { browse } from './browser.mjs'
import { simulate } from './journeys.mjs'
import { lineBetween } from '../src/town/directions.js'
import { liveFloor, storeysAt } from '../src/town/levels.js'
import {
  northWing as v,
  amphitheatre as hall,
  seminarLayouts,
  northFixtures,
} from '../src/sysu/northWingPlan.js'
import { northRooms } from '../src/sysu/northPlan.js'
const seats = {}
for (const q of seminarLayouts) {
  const bits = northFixtures[q.k].filter((b) => b.q === q && b.key === q.kind)
  seats[q.name] = bits.reduce((n, b) => n + (b.n ?? 0), 0)
  if (q.kind === 'lecture') assert.equal(seats[q.name], q.seats)
  if (q.kind === 'table') assert.equal(bits.length, 1)
}
assert.equal(seats['信管 A104 讲学厅'], 55)
assert.equal(seats['信管 A105 教室'], 58)
assert.equal(v.stairs.length, 12)
assert.equal(v.windows.filter((p) => p.key === 'sky').length, 6)
assert.equal(v.windows.filter((p) => p.key === 'study').length, 22)
for (const r of hall.rows) assert.ok(Number.isInteger(r.count) && r.count >= 5 && r.end > r.start)
const all = [...northRooms, ...v.rooms]
const starts = [northRooms[0], northRooms[3]]
const results = [],
  rides = []
for (const q of all) {
  const stack = storeysAt(q.x, q.z)
  assert.equal(stack?.title, '樱园1号', q.name)
  assert.equal(liveFloor(stack, { alt: q.alt, walking: true }), q.floor, q.name)
  for (const p of starts)
    if (p !== q) {
      const route = lineBetween(p, q, true)
      const [x, z, h] = route.at(-1)
      assert.ok(Math.hypot(q.x - x, q.z - z, q.alt - h) < 0.145, q.name)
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
  D114: hall.rows.reduce((n, r) => n + 2 * r.count, 0),
}
assert.equal(stats.D114, 66)
console.log(stats)
fs.writeFileSync('.cache/northCollege.json', JSON.stringify({ stats, results, seats }))
assert.equal(failed, 0)
