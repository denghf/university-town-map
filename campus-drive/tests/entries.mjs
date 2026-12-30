// Exercise the actual walk controller on every public building approach.
// A dropped node inside a tree or a decorative map pin would fail this test.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { browse } from './browser.mjs'
import { survey } from '../src/sysu/geo.js'
import { lineBetween } from '../src/town/directions.js'
import { simulate } from './journeys.mjs'
const targets = survey.buildings.filter((q) => q.entry)
const report = []
const filter = process.argv.slice(2)
const origin = { x: -490.69, z: -4184 }
await browse({ mode: 'walk', width: 869, height: 534, quality: 'low' }, async ({ page }) => {
  const locations = await page.evaluate(() => {
    qa.runtime.stop()
    return qa.ui.map.places.filter((p) => p.b?.entry).map((p) => [p.name, qa.ui.map.travel.resolve(p, true)])
  })
  assert.equal(locations.length, targets.length)
  for (const q of targets) {
    const name = q.name
    if (filter.length && !filter.includes(name)) continue
    const destination = locations.find(([n]) => n === name)?.[1]
    const [x, z] = q.entry.foot
    const points = lineBetween(origin, { x, z }, true)
    const pt = points.at(-1) || [0, 0]
    const ending = Math.hypot(pt[0] - x, pt[1] - z)
    const drift = destination ? Math.hypot(destination.x - x, destination.z - z) : Infinity
    const result =
      points.length > 1 ? await page.evaluate(simulate, { id: name, walk: true, points }) : { ok: false }
    const { trace, ...info } = result
    const ok = result.ok && drift < 0.15 && ending < 0.31
    report.push({ ...info, ok, name, drift, ending, foot: [x, z], tail: points.slice(-4) })
    if (!ok)
      console.log(
        '×',
        name,
        'node',
        ending.toFixed(2),
        'drift',
        drift.toFixed(2),
        'stop',
        result.final,
        'remain',
        result.rem
      )
  }
})
const failed = report.filter((q) => !q.ok)
console.log(
  'Walked to',
  report.length - failed.length,
  'of',
  report.length,
  'doors, total metres',
  report.reduce((p, q) => p + q.progress, 0)
)
fs.writeFileSync('.cache/doorways.json', JSON.stringify(report, null, 2))
assert.ok(failed.length === 0, 'Unreachable doorway')
