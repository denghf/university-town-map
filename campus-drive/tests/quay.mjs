import { browse } from './browser.mjs'
import assert from 'node:assert/strict'
import {
  quayFrame,
  piers,
  h,
  edge,
  run,
  mid,
  parking,
  left,
  right,
  half,
  step,
  apron,
  quayFloor,
} from '../src/sysu/landingPlan.js'
import { vehicleBarrier } from '../src/sysu/geo.js'
const { at } = quayFrame
let hazard = 0,
  riser = 0
for (let x = left + 0.315; x < right; x += 0.143) {
  for (let y = edge + 0.333; y <= 0; y += 0.231) {
    assert.equal(vehicleBarrier(...at(x, y), 0.813, 0), '码头步道')
    hazard++
  }
  assert.equal(quayFloor(...at(x, edge + 0.25), -h), null)
}
for (const u of piers) {
  for (let i = 0; i < 8; i++)
    for (const j of [-0.98, 0, 0.98]) {
      const v = -run + ((i + 0.5) * (run - apron)) / 8
      const alt = -h + (i + 1) * step
      assert.equal(quayFloor(...at(u + j, v), alt - step), alt)
      for (const d of [-1, 1]) assert.equal(quayFloor(...at(u + half * d, v), alt), null)
      riser++
    }
}
console.log({ hazard, riser })
const [a, b] = piers
const loop = [
  [a, 8.78],
  [a, 2.027],
  [a, mid],
  [left + 0.99, mid],
  [a, mid],
  [(a + b) * 0.5, mid],
  [right - 0.96, mid],
  [b, mid],
  [b, 2.027],
  [a, 2.027],
  [a, 8.35],
].map(([x, z]) => at(x, z))
await browse({ width: 990, height: 635, quality: 'high' }, async ({ page }) => {
  const results = await page.evaluate(
    ({ parking: [x, z, angle], loop }) => {
      const { game, s, walk, runtime } = qa
      runtime.stop()
      game.stop()
      Object.assign(s, { x, z, alt: 0, angle, cam: 0 })
      game.refresh()
      const car = s.vehicle
      if (!walk.park() || !s.walking) throw Error('cannot leave car')
      const stats = { distance: 0, falls: 0, climbs: 0, lowest: 0 }
      game.keys.add('KeyW')
      game.keys.add('ShiftLeft')
      for (const [u, v] of loop) {
        let j = 0
        for (; j < 660; j++) {
          if (Math.hypot(s.x - u, s.z - v) < 0.125) break
          s.angle = Math.atan2(u - s.x, s.z - v)
          const x = s.x,
            z = s.z,
            a = s.alt
          walk.tick(1 / 60)
          stats.distance += Math.hypot(s.x - x, s.z - z)
          if (s.alt < a - 0.01) stats.falls++
          if (s.alt > a + 0.01) stats.climbs++
          stats.lowest = Math.min(stats.lowest, s.alt)
        }
        if (j === 660) throw Error('Stopped ' + [s.x, s.z, s.alt] + ' heading to ' + [u, v])
      }
      walk.idle()
      const available = walk.prompt()
      if (available?.q !== car) throw Error('Vehicle lost')
      walk.ride(available.q)
      stats.inVehicle = !s.walking && s.vehicle === car && Math.hypot(s.x - x, s.z - z) < 0.01
      return stats
    },
    { parking, loop }
  )
  console.log(results)
  assert.equal(results.lowest, -h)
  assert.equal(results.falls, 8)
  assert.equal(results.climbs, 8)
  assert.ok(results.inVehicle && results.distance > 93)
})
