// Terrain, crest arrival, road-to-foot handoff and side clearances.
import { browse } from './browser.mjs'
import { groves, hill } from '../src/sysu/relief.js'
import { survey } from '../src/sysu/geo.js'
import { lineBetween } from '../src/town/directions.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const paths = survey.walks.filter((w) => w.hill != null)
const samples = []
let length = 0
for (const { name, p, w } of paths) {
  assert(w > 1.62)
  for (let i = 1; i < p.length; i++) {
    const [x, z] = p[i - 1],
      [a, b] = p[i],
      d = Math.hypot(a - x, b - z)
    const n = Math.ceil(d / 0.142)
    length += d
    for (const side of [-0.302, 0, 0.302]) {
      const rows = []
      for (let j = 0; j <= n; j++) {
        const X = x + ((a - x) * j) / n + (side * (b - z)) / d,
          Z = z + ((b - z) * j) / n - (side * (a - x)) / d
        rows.push([X, Z, hill(X, Z)])
      }
      samples.push({ name, i, side, rows })
    }
  }
}
for (const q of groves) {
  assert(Math.abs(hill(q.x, q.z) - q.h) < 0.005)
  assert(q.contours.every((items) => items.length))
  assert(q.fittings.some((p) => p[0] === 'seat') && q.fittings.some((p) => p[0] === 'summit'))
}
for (const [width, height, mobile] of [
  [1334, 841, false],
  [390, 844, true],
]) {
  await browse({ width, height, mobile, mode: 'car' }, async ({ page, shot }) => {
    if (!mobile) {
      const result = await page.evaluate((samples) => {
        const { walk, solid, world, s, ui } = qa
        let max = 0,
          count = 0
        const errors = [],
          intrusion = []
        for (const { name, i, side, rows } of samples) {
          let prev = rows[0][2]
          for (let j = 0; j < rows.length; j++) {
            const [x, z, y] = rows[j],
              g = walk.ground(x, z, prev)
            count++
            if (g == null || Math.abs(g - y) > 0.068) {
              if (errors.length < 24)
                errors.push({ name, i, side, x, z, y, g, what: solid.at(x, z, 0.29, y) })
              break
            }
            max = Math.max(max, Math.abs(y - g))
            prev = g
            if (j % 13 === 0 && !side) {
              const [X, Z] = rows[Math.min(j + 1, rows.length - 1)]
              const a = Math.atan2(X - x, z - Z)
              Object.assign(s, { x, z, angle: a, body: a, alt: y, cam: 0, yaw: 0, pitch: 0 })
              world.inspect.foot(s, 0.016, true, world.inspect.data.flights)
              const [u, h, v] = world.camera.position.toArray()
              const base = walk.ground(u, v, h - 1.7)
              if (!Number.isFinite(u + h + v) || (base != null && base > h - 0.14))
                intrusion.push({ name, i, x, z, y, u, v, h })
            }
          }
        }
        const targets = ui.map.places
          .filter((p) => p.hill)
          .map((p) => ({ name: p.name, car: p.car, alt: p.alt, x: p.x, z: p.z }))
        ui.map.travel.move(ui.map.places.find((p) => p.name === '北门牌坊'))
        return { count, max, errors, intrusion, targets }
      }, samples)
      fs.writeFileSync('.cache/grove-pass.json', JSON.stringify(result))
      console.log(
        paths.length,
        'paths',
        Math.round(length),
        'm',
        result.count,
        'cross checks',
        result.errors.slice(0, 3),
        'camera',
        result.intrusion.length
      )
      assert.equal(result.errors.length + result.intrusion.length, 0)
      for (const p of result.targets) {
        const [x, z] = p.car
        const r = lineBetween({ x, z }, p, true)
        assert(r.length > 10)
        assert(Math.hypot(x - r[0][0], z - r[0][1]) < 2)
        assert(Math.hypot(...r.at(-1).map((q, i) => q - [p.x, p.z, p.alt][i])) < 0.14)
      }
    }
    const click = (id) => (mobile ? page.tap(id) : page.click(id))
    async function select(name) {
      await click('#radar')
      await page.fill('#find', name)
      await page.waitForFunction((n) => document.querySelector('#selected').textContent === n, name)
      await page.waitForTimeout(168)
    }
    const first = mobile ? '冕山' : '月影坡'
    await select(first)
    assert.equal(await page.textContent('#go'), '前往山脚')
    await shot('grove-map-' + width)
    await click('#go')
    await select(first)
    await click('#route')
    await page.waitForFunction(() => document.querySelector('#meters').textContent.includes('下车'))
    await page.keyboard.press('e')
    await page.waitForFunction(() => qa.s.walking && qa.ui.map.path?.length > 8)
    const last = await page.evaluate(() => qa.ui.map.path.at(-1))
    assert(Math.abs(last[2] - groves.find((q) => q.name === first).h) < 0.15)
    await shot('grove-route-' + width)
    for (const { name, x, z, h } of groves) {
      await select(name)
      assert.equal(await page.textContent('#go'), '前往山顶')
      await click('#go')
      await page.waitForTimeout(271)
      const state = await page.evaluate(() => [
        qa.s.x,
        qa.s.z,
        qa.s.alt,
        qa.s.walking,
        qa.world.hero.root.visible,
      ])
      assert(
        Math.hypot(x - state[0], z - state[1], h - state[2]) < 0.05 && state[3] && state[4],
        name + JSON.stringify(state)
      )
      await shot('grove-end-' + width + '-' + name)
    }
  })
}
