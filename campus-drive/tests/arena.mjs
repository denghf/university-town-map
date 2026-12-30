import assert from 'node:assert/strict'
import fs from 'node:fs'
import { browse } from './browser.mjs'
import { simulate } from './journeys.mjs'
import { arena, arenaVenue, bowl } from '../src/sysu/arenaPlan.js'
import { seatingPlan } from '../src/sysu/arenaSeats.js'
import { lineBetween } from '../src/town/directions.js'
import { storeysAt, liveFloor } from '../src/town/levels.js'
const banks = seatingPlan()
const count = (i) => banks.filter((b) => b.i === i).reduce((n, b) => n + b.seats.length, 0)
assert.equal(count(0), 1728)
assert.equal(count(1), 3272)
for (const b of banks)
  for (const z of b.seats) for (const v of bowl.aisles) assert.ok(Math.abs(z - v) > bowl.width * 0.5 + 0.202)
const cases = [],
  results = []
const north = { x: -489, z: -3586, alt: 0 }
function southDoor(i) {
  const a = bowl.south.rail
  return { x: arena.x + (a[i] + a[i + 1]) * 0.5, z: arena.z + 65.71, alt: 0 }
}
for (const p of arenaVenue.rooms) {
  const level = storeysAt(p.x, p.z)
  assert.equal(level.title, '体育馆')
  assert.equal(liveFloor(level, { alt: p.alt, walking: true }), p.floor)
  for (const [name, start] of [
    ['北', north],
    ['南', southDoor(p.x > arena.x ? 3 : 1)],
  ]) {
    const points = lineBetween(start, p, true)
    const [x, z, h] = points.at(-1)
    assert.ok(Math.hypot(p.x - x, p.z - z, p.alt - h) < 0.17, p.name)
    cases.push([name + '→' + p.name, points], [p.name + '→' + name, points.toReversed()])
  }
}
for (let j = 0; j < 5; j++) {
  const points = lineBetween(north, southDoor(j), true)
  cases.push(['贯通-' + j, points], ['贯通-' + j + '-反向', points.toReversed()])
}
await browse({ mode: 'walk', width: 914, height: 620, quality: 'low' }, async ({ page }) => {
  await page.evaluate(() => qa.runtime.stop())
  for (const [id, points] of cases) {
    const r = await page.evaluate(simulate, { id, points, walk: true })
    if (!r.ok) console.log('×', id, r.progress, r.final, r.rem)
    results.push(r)
  }
})
const bad = results.filter((r) => !r.ok)
console.log({
  movable: count(0),
  fixed: count(1),
  tested: results.length,
  failed: bad.length,
  metres: results.reduce((n, r) => n + r.progress, 0),
})
fs.writeFileSync('.cache/arena.json', JSON.stringify(results))
assert.equal(bad.length, 0)
