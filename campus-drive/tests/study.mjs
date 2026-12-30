import fs from 'node:fs'
import assert from 'node:assert/strict'
import { browse } from './browser.mjs'
import { levelHeight, blocks, lessons, links, teachingFloor, stairX, run } from '../src/sysu/studyPlan.js'
import { lineBetween } from '../src/town/directions.js'
import { simulate } from './journeys.mjs'
const cases = []
const point = ([x, z]) => ({ x, z })
const go = (id, a, b) => cases.push({ id, walk: true, points: lineBetween(a, b, true) })
for (const b of blocks) {
  const origin = point(b.q.entry.foot)
  const rows = lessons.filter((q) => q.building === b.q.name)
  for (const r of rows) {
    go(r.code, origin, r)
    if (r.code.endsWith('04')) go('out-' + r.code, r, origin)
  }
  for (let k = 0; k < 4; k++) {
    for (const dir of [1, -1]) {
      let h = (dir === 1 ? k : k + 1) * levelHeight
      for (let j = 0; j <= 200; j++) {
        const d = run * (dir === 1 ? j / 200 : 1 - j / 200)
        const v = teachingFloor(stairX + d, b.stair, h)
        assert.notEqual(v, null)
        assert.ok(Math.abs(v - h) < 0.18)
        h = v
      }
    }
  }
}
for (let floor = 2; floor <= 5; floor++) {
  const a = lessons.find((q) => q.code === 'A' + floor + '04')
  const b = lessons.find((q) => q.code === 'E' + floor + '03')
  go('south-' + floor, a, b)
  go('north-' + floor, b, a)
}
for (const q of links) {
  assert.equal(teachingFloor(q.x, (q.upper + q.lower) / 2, 0), undefined)
  assert.equal(teachingFloor(q.x, (q.upper + q.lower) / 2, levelHeight * 2), levelHeight * 2)
}
const filter = process.argv.slice(2)
const report = []
await browse({ mode: 'walk', width: 937, height: 616, quality: 'high' }, async ({ page }) => {
  await page.evaluate(() => qa.runtime.stop())
  for (const q of cases) {
    if (filter.length && !filter.includes(q.id)) continue
    const { trace, ...r } = await page.evaluate(simulate, q)
    const sameFloor =
      (!q.id.includes('orth-') && !q.id.includes('outh-')) || Math.abs(r.peak - q.points[0][2]) < 0.12
    if (!sameFloor || Math.abs(r.final[2] - q.points.at(-1)[2]) > 0.13) r.ok = false
    report.push(r)
    if (!r.ok && report.filter((t) => !t.ok).length < 6)
      console.log(q.id, r.final, r.next.slice(0, 3), r.rem, r.peak)
  }
})
fs.writeFileSync('.cache/classroom-check.json', JSON.stringify(report))
const failed = report.filter((r) => !r.ok)
console.log(
  'Classrooms and galleries',
  report.length - failed.length,
  'of',
  report.length,
  'peak',
  Math.max(...report.map((r) => r.peak))
)
assert.equal(failed.length, 0)
