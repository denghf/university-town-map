// Exercise the real reflection pass, including the height of a seated
// viewer below ground level. Never force a mirror call from this test.
import { browse } from './browser.mjs'
import { quayFrame, h } from '../src/sysu/landingPlan.js'
import { level } from '../src/sysu/channels.js'
import assert from 'node:assert/strict'
const at = (u, y, v) => {
  const [x, z] = quayFrame.at(u, v)
  return [x, y, z]
}
const deck = at(12.359, -h + 1.025, -8.107),
  boat = at(14.988, -0.945, -9.736)
const cases = [
  ['west quay below grade', deck, boat, true],
  ['through town', [-766, 2.26, -3132], [-765, 2.4, -3106], false],
  ['upper sky', [-843, 287, -3616], deck, false],
  ['river bridge', [-843, 2.163, -3616], [-1057.08, 4.09, -3441], true],
  ['facing sky', [-843, 4.95, -3616], [-843, 156, -3614], false],
  ['below water', at(12.633, level - 0.216, -11.21), boat, false],
  ['night walk', at(12.152, 0.474, -7.82), at(25.4, -0.373, -7.137), true, 2],
  ['economy', deck, boat, false, 0, 'low'],
  ['under pressure', deck, boat, false, 0, 'high', 2],
  ['recovery', deck, boat, true, 1, 'high'],
]
for (const mobile of [false, true]) {
  await browse(
    {
      width: mobile ? 859 : 1232,
      height: mobile ? 393 : 736,
      mobile,
      mode: 'walk',
      quality: mobile ? 'auto' : 'high',
    },
    async ({ page }) => {
      const results = await page.evaluate((cases) => {
        const { world, runtime, game, s } = qa
        runtime.stop()
        const water = world.aerial.region.getObjectByName('珠江 · 沥滘水道')
        const record = water.userData.mirror
        return cases.map(([name, eye, target, expect, hour = 0, quality, pressure]) => {
          if (quality) world.quality(quality)
          if (pressure) world.adjust(pressure)
          Object.assign(s, { x: eye[0], z: eye[2], alt: 0, angle: 0, cam: 1 })
          world.inspect.afterCamera = (cam) => {
            cam.position.fromArray(eye)
            cam.lookAt(...target)
            cam.near = 0.187
            cam.far = 1129
            cam.fov = 51
            cam.updateProjectionMatrix()
            cam.updateMatrixWorld()
          }
          game.snap = true
          world.daylight(hour)
          const before = record.updates
          world.paint(s, 0.029, true)
          const changes = record.updates - before
          return {
            name,
            expect,
            changes,
            calls: changes ? record.calls : 0,
            triangles: changes ? record.triangles : 0,
          }
        })
      }, cases)
      for (const row of results) {
        const { name, expect, changes, calls, triangles } = row
        console.log(mobile ? 'touch' : 'desktop', name, changes, calls, triangles)
        assert.equal(changes, Number(expect), name)
        if (expect) assert(calls >= 6 && triangles > 15000 && calls < 480, name)
      }
    }
  )
}
