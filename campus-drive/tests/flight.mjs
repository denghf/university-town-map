import { browse } from './browser.mjs'
import { pads } from '../src/flight/routes.js'
import assert from 'node:assert/strict'
await browse({ mode: 'flight', width: 1350, height: 820 }, async ({ page, shot }) => {
  const results = await page.evaluate((pads) => {
    const { runtime, s, game, air, walk, world, ui } = qa
    runtime.stop()
    const report = []
    const step = (n, until) => {
      for (let j = 0; j < n * 120; j++) {
        air.tick(1 / 120)
        if (until?.()) break
      }
    }
    step(22)
    report.push({ action: 'climb', x: s.x, z: s.z, alt: s.alt, mode: s.flight.mode })
    world.paint(s, 0, true)
    ui.status(30000)
    for (const q of pads) {
      const f = () => s.flight
      air.place([q.x + 27, q.z - 45, 82, q.name, 3.14])
      air.interact()
      step(48, () => f().mode === 'park')
      const data = {
        name: q.name,
        position: Math.hypot(s.x - q.x, s.z - q.z),
        alt: s.alt,
        mode: f().mode,
        landing: f().landingSpeed,
      }
      if (data.mode === 'park') {
        air.interact()
        data.walk = !!s.walking && !!air.atDock() && walk.ground(s.x, s.z, s.alt) !== null
        data.onboard = air.start()
        step(16)
        data.lift = s.alt
      }
      report.push(data)
    }
    return report
  }, pads)
  console.log(results)
  await shot('flight-alt')
  assert.equal(results[0].mode, 'manual')
  assert.ok(results[0].alt > 54)
  for (const q of results.slice(1)) {
    assert.equal(q.mode, 'park')
    assert.ok(
      q.position < 0.01 && q.alt === 0 && q.landing < 1.45 && q.onboard && q.walk && q.lift > 50,
      JSON.stringify(q)
    )
  }
  const ground = await page.evaluate(() => {
    const { s, game, air, ui } = qa
    ui.change('car')
    const first = s.x
    ui.change('air')
    game.keys.add('KeyW')
    for (let i = 0; i < 120 * 15; i++) air.tick(1 / 120)
    game.keys.clear()
    const passed = s.flight.travel
    air.leave()
    return { first, passed, back: s.x, occupied: !!s.vehicle, mode: !!s.flight }
  })
  console.log(ground)
  assert.ok(ground.passed > 140 && ground.occupied && !ground.mode && ground.first === ground.back)
})
