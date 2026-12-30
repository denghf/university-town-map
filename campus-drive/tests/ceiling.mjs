import assert from 'node:assert/strict'
import { browse, dir } from './browser.mjs'
import { across, gateX, gateZ, survey, cross } from '../src/sysu/geo.js'
import { eastBoom } from '../src/sysu/cameraRoof.js'
import fs from 'node:fs'
const paths = [
  ['north', [gateX, gateZ - 29], [gateX, gateZ + 27], 4.52],
  ['underpass', across(2.6, cross.north), across(2.6, cross.south), cross.depth - 0.844, -cross.depth],
  ['gate-south', [-541.6, -3420], [-541.6, -3398], 3.18],
  ['lan-west', [-312.15, -4168], [-312.15, -4067], 5.236],
  ['lan-1', [-313.61, -4236.65], [-313.61, -4181.47], 3.731],
  ['lan-east', [-292.35, -4168], [-292.35, -4067], 5.236],
  ['foot-overpass', [-631, -3337.78], [-549.31, -3372.19], 5.73],
  ['north-skywalk', [-788.11, -3840.15], [-758.55, -3802.43], 3.838],
  ['faculty', [-547, -3884.52], [-594, -3884.52], 3.72],
  ['class-link', [-435, -3942.6], [-375, -3942.6], 3.62],
]
for (const q of survey.buildings.filter((q) => q.kind === 'link')) {
  for (let i = 0; i < q.p.length; i++) {
    const a = q.p[i],
      b = q.p[(i + 1) % q.p.length]
    for (const t of [0, 0.25, 0.5, 0.75]) {
      const x = a[0] + (b[0] - a[0]) * t,
        z = a[1] + (b[1] - a[1]) * t
      const r = eastBoom(x, z, x, z)
      assert(r.height < 5 && r.sky === 0, 'Uncovered bridge ' + q.id)
    }
  }
}
assert(eastBoom(...across(0, 2), ...across(0, 5), 0).height > 10)
const subjects = []
for (const [label, a, b, h, alt = 0] of paths) {
  const start = Math.atan2(b[0] - a[0], a[1] - b[1])
  for (const sign of [-1, 1]) {
    const angle = sign === 1 ? start : start + Math.PI
    const out = [1e3, 0]
    const length = Math.hypot(b[0] - a[0], b[1] - a[1])
    let earlier,
      index = 0
    for (let t = 0; t < length; t += 0.19) {
      const x = a[0] + ((b[0] - a[0]) * t) / length,
        z = a[1] + ((b[1] - a[1]) * t) / length
      const q = eastBoom(x, z, x - 12.7 * Math.sin(angle), z + 12.7 * Math.cos(angle), alt)
      const y = Math.min(q.height, 4.27 + q.sky * 3.01)
      if (y < out[0]) out[0] = y
      if (earlier) out[1] = Math.max(out[1], Math.abs(earlier - y))
      earlier = y
      index++
    }
    assert(out[0] < h - 0.43 && out[1] < 0.225, label + ' ' + out)
    subjects.push({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, angle, sign, label, h, index, alt })
  }
}
console.log(
  'Sampled',
  subjects.reduce((sum, q) => sum + q.index, 0),
  'boom positions'
)
await browse({ mode: 'car', width: 1176, height: 699, quality: 'high' }, async ({ page }) => {
  await page.evaluate(() => qa.runtime.stop())
  for (const subject of subjects) {
    const stats = await page.evaluate(({ x, z, angle, sign, label, h, alt }) => {
      const { s, world, game } = qa
      Object.assign(s, { x, z, angle, yaw: 0, pitch: 0, speed: 0, cam: 2, alt })
      game.refresh()
      for (let i = 0; i < 3; i++) world.paint(s, 0.031, true)
      const pos = world.camera.position
      return {
        name: label,
        sign,
        roof: h,
        eye: pos.y - alt,
        still: world.renderer.domElement.toDataURL('image/jpeg', 0.947).split(',')[1],
      }
    }, subject)
    fs.writeFileSync(
      dir + '/roof-' + stats.name + '-' + stats.sign + '.jpg',
      Buffer.from(stats.still, 'base64')
    )
    console.log(stats.name, stats.sign, stats.eye.toFixed(2), 'under', stats.roof)
    assert(stats.eye < stats.roof - 0.3, stats.name)
  }
})
