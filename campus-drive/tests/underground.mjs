import { browse, dir } from './browser.mjs'
import { cross, trench, crossing, channel, cutWall, roadY, vehicleBarrier } from '../src/sysu/geo.js'
import { lineBetween } from '../src/town/directions.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const { atan2, PI } = Math
const views = []
let samples = 0
for (const sign of [-1, 1]) {
  const stops = [
    [-873.6, -3227],
    [-750, -3033],
  ].map(([x, z]) => ({ x, z, alt: 0 }))
  if (sign < 0) stops.reverse()
  for (const walking of [false, true]) {
    const path = lineBetween(...stops, walking)
    assert(path.length > 48 && Math.min(...path.map((q) => q[2])) <= -5.1)
  }
  const side = -sign * 2.72
  let prev = 0
  for (let i = 0; i <= (cross.hi - cross.lo) * 10; i++) {
    const b = sign > 0 ? cross.lo + i / 10 : cross.hi - i / 10
    const row = trench(b)
    const [x, z, y] = channel(side, b)
    const floor = roadY(x, z, prev)
    assert(Math.abs(floor - y) < 0.0001 && Math.abs(y - prev) < 0.028)
    prev = floor
    assert(!vehicleBarrier(x, z, 1.08, y))
    if (row.covered) assert.equal(roadY(x, z, 0), 0)
    if (b > cross.lo + 0.1 && b < cross.hi - 0.1)
      for (const r of [-row.half, row.half]) {
        const [u, v] = channel(r, b)
        assert(vehicleBarrier(u, v, 0.26, y))
        assert(vehicleBarrier(u, v, 0.96, y))
      }
    samples++
  }
  for (const b of [-40, -18, 2, 36, 51, 69]) {
    const [x, z, y] = channel(side, b),
      [u, v] = channel(side, b + sign * 0.15)
    const angle = atan2(u - x, z - v)
    for (const walking of [false, true])
      for (const yaw of [-1.47, 0, PI * 0.957]) {
        for (const cam of walking ? [0] : [0, 2, ...(yaw === 0 ? [3] : [])]) {
          if (cam === 3 && y > -0.33) continue
          views.push({ x, z, alt: y, cam, angle, body: angle, yaw, pitch: 0, walking, b, sign })
        }
      }
  }
}
views.sort((a, b) => a.walking - b.walking)
console.log('Cross-section and wall samples', samples)
await browse({ width: 902, height: 556, quality: 'high' }, async ({ page }) => {
  await page.evaluate(() => qa.runtime.stop())
  const errors = []
  for (const st of views) {
    const r = await page.evaluate(({ b, walking, sign, ...view }) => {
      const { s, game, world, walk } = qa
      if (walking && !s.walking) {
        walk.park(true)
        // The walking pass samples exactly the same spots. Put the SUV back
        // at its spawn so it cannot occupy the pedestrian's body or camera.
        Object.assign(s.base, { x: -514.91, z: -4177.2, angle: Math.PI, alt: 0 })
      }
      Object.assign(s, view)
      game.snap = true
      game.refresh()
      world.paint(s, 0.036, true)
      qa.ui.status(performance.now())
      const eye = world.camera.position.toArray()
      const img =
        ((b === 2 && view.yaw === 0 && view.cam === 0) ||
          (b === -18 && view.yaw === -1.47 && view.cam === 0)) &&
        sign === 1
          ? world.renderer.domElement.toDataURL('image/jpeg', 0.924).split(',')[1]
          : null
      return { eye, img }
    }, st)
    const [x, h, z] = r.eye,
      [a, b] = crossing(x, z),
      row = trench(b)
    const d = Math.hypot(st.x - x, st.z - z)
    if (r.img)
      fs.writeFileSync(
        dir + '/channel-' + st.b + '-' + (st.walking ? 'walk' : 'car') + '.jpg',
        Buffer.from(r.img, 'base64')
      )
    if (!row || !Number.isFinite(d) || d < 1 || cutWall(x, z, st.alt, 0.04, h))
      errors.push({
        cam: st.cam,
        walk: st.walking,
        sign: st.sign,
        b: st.b,
        yaw: st.yaw,
        eye: r.eye.map((q) => +q.toFixed(3)),
        at: [a, b],
        d,
      })
  }
  console.log(views.length, 'live camera views', errors.length, 'failures', errors.slice(0, 3))
  fs.writeFileSync('.cache/channel-errors.json', JSON.stringify(errors))
  assert.equal(errors.length, 0)
})
