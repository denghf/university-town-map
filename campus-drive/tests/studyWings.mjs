// Independent room counts from the five historical examination diagrams.
// Traverse both directions with the production controller, not a teleport.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { browse } from './browser.mjs'
import { simulate } from './journeys.mjs'
import { eastRoom, raisedWalk } from '../src/sysu/geo.js'
import { accessWays, lessons, studyGates, aisleSteps, stepProfile } from '../src/sysu/studyPlan.js'
import { eastLinks, sideRooms } from '../src/sysu/studyWings.js'

const counts = {
  A: [5, 6, 6, 5, 5],
  B: [4, 5, 4, 3, 3],
  C: [5, 6, 5, 4, 4],
  D: [4, 5, 4, 3, 3],
  E: [5, 5, 5, 5, 5],
}
assert.equal(lessons.length, 114)
assert.equal(studyGates.length, 4)
assert.equal(eastLinks.length, 4)
assert.equal(aisleSteps.length, 16)
assert.equal(stepProfile.length, 84)
for (const [block, n] of Object.entries(counts))
  for (let i = 0; i < n.length; i++) {
    const floor = i + 1
    const row = lessons.filter((p) => p.code[0] === block && p.floor === floor).sort((a, b) => b.x - a.x)
    assert.deepEqual(
      row.map((p) => p.code),
      Array.from({ length: n[i] }, (_, j) => block + floor + '0' + (j + 1))
    )
    for (const p of row) assert.ok(eastRoom(p.x, p.z, p.alt)?.includes(p.code), p.name)
  }
for (const q of studyGates) assert.equal(eastRoom(q.x, q.z, q.alt), q.name)
for (const a of sideRooms)
  for (const code of a.codes) {
    const q = lessons.find((p) => p.code === code)
    assert.ok(q && q.floor === a.baseK + 1 + a.codes.indexOf(code))
    assert.ok(Math.abs(q.z - a.z) < 0.001)
  }
const probes = []
for (const f of aisleSteps)
  for (const dir of [-1, 1]) {
    let h = f.base + (dir > 0 ? 0 : f.h)
    for (let k = 0; k <= f.n * 12; k++) {
      const d = (dir === 1 ? k : f.n * 12 - k) / 12
      const x = f.x - f.sn * f.dd * d,
        z = f.z
      const next = raisedWalk(x, z, h)
      assert.ok(next != null && Math.abs(next - h) <= 0.12, [x, z, h, next].join(' '))
      const expected = f.base + (f.h * Math.ceil(d - 0.00001)) / f.n
      assert.ok(Math.abs(next - expected) < 0.001, [x, z, h, next, expected].join(' '))
      h = next
      probes.push({ x, z, alt: h, angle: (-dir * f.sn * Math.PI) / 2 })
    }
  }
const results = []
await browse({ width: 981, height: 627, mode: 'walk', quality: 'high' }, async ({ page }) => {
  await page.evaluate(() => qa.runtime.stop())
  for (const [i, points] of accessWays.entries()) {
    assert.ok(points.length >= 2)
    for (const [id, path] of [
      ['in' + i, points],
      ['back' + i, points.toReversed()],
    ]) {
      const r = await page.evaluate(simulate, { id, points: path, walk: true })
      const final = path.at(-1)
      if (Math.abs(r.final[2] - final[2]) > 0.185) r.ok = false
      if (!r.ok) console.error(id, r.final, r.rem, r.next)
      results.push(r)
    }
  }
  const profile = await page.evaluate((samples) => {
    const { world, s } = qa
    let maxGap = 0,
      near,
      amps = 0
    for (const { x, z, alt, angle } of samples) {
      Object.assign(s, { x, z, alt, angle, body: angle, cam: 0, yaw: 0, pitch: 0 })
      world.inspect.foot(s, 0.016, true, world.inspect.data.flights)
      const d = world.hero.root.position.y - 0.077 - alt
      if (Math.abs(d) > 0.002) amps++
      if (Math.abs(d) > maxGap) {
        maxGap = Math.abs(d)
        near = [x, z, alt, angle]
      }
      if (!Number.isFinite(d + world.camera.position.y)) throw Error('Invalid pose at ' + [x, z])
    }
    return { maxGap, near, amps }
  }, probes)
  console.log('Aisle height samples', probes.length, profile)
  assert.ok(profile.maxGap < 0.123 && profile.amps > probes.length * 0.76)
})
const failures = results.filter((p) => !p.ok)
console.log(
  'Teaching blocks',
  lessons.length,
  'codes,',
  accessWays.length,
  'paths,',
  results.length,
  'traversals,',
  failures.length,
  'failed'
)
fs.writeFileSync('.cache/study-wings.json', JSON.stringify(results))
assert.equal(failures.length, 0)
