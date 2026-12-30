import { browse } from './browser.mjs'
import { rooms } from '../src/sysu/rooms.js'
import { accessWays, withinSchool } from '../src/sysu/studyPlan.js'
import {
  cross,
  channel,
  across,
  survey,
  stand,
  arena,
  library,
  aquatic,
  gateX,
  gateZ,
} from '../src/sysu/geo.js'
import { campusAcoustics } from '../src/services/campusAcoustics.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const checks = [
  ['图书馆大堂', library.x, library.z + 15, 4.68, 0],
  ['图书馆台阶', library.x - 8.7, library.z - 10, 1.9, 1],
  ['体育馆主场', arena.x, arena.z, arena.top, 0],
  ['体育馆门外', arena.x, arena.z - 45, 2, 1],
  ['训练馆内', aquatic.x, aquatic.z, 0, 0],
  ['游泳馆池畔', aquatic.x, aquatic.z, aquatic.high, 1],
  ['体育馆南阶梯', arena.x, arena.z + 49, 2.52, 1],
  ['体育馆南前廊', arena.x, arena.z + 37, arena.top, 0],
  ['看台下风雨跑道', stand.x - 15.17, stand.z - 42, 0, 0],
  ['同一位置的露天看台', stand.x - 15.17, stand.z - 42, stand.h, 1],
  ['中央挑篷', stand.x - 15.17, stand.z, stand.h, 0],
  ['南侧露天台阶', stand.x - 6.27, stand.z + 42, 3.315, 1],
  ['风雨跑道教材中心', stand.x - 24.145, stand.z - 34.65, 0, 0],
  ['上层车道', ...across(-1, 1), 0, 1],
  ['下穿通道', ...across(-1, 1), -cross.depth, 0],
  ['北坡', ...channel(-1.15, -34), 1],
  ['南坡', ...channel(1.66, 56), 1],
  ['南门岗亭', -541.59, -3407.045, 0, 0],
  ['天桥', -594.23, -3352.83, 6.2, 1],
  ['桥下', -594.23, -3352.83, 0, 0],
  ['广工连廊外', 98, -296, 0, 1],
  ['广工连廊', 77, -296, 0, 0],
  ['广工上空', 77, -296, 14, 1],
  ['主轴草坪', -489.7, -3996, 0, 1],
  ['校门外', gateX, gateZ - 10, 0, 1],
  ['北门横梁', gateX, gateZ + 1.65, 0, 0],
]
await browse({ mode: 'walk', quality: 'high', width: 1280, height: 768 }, async ({ page, shot }) => {
  const coverCases = []
  const roofSeats = new Set([
    '东田径场观景台',
    '东场北1区看台',
    '东场北2区看台',
    '东场南1区看台',
    '东场南2区看台',
  ])
  for (const p of rooms) {
    const exposure = Number(!!(p.outdoor || p.court || p.dock) && !roofSeats.has(p.name))
    coverCases.push([p.name, p.x, p.z, p.alt, exposure])
  }
  for (const [j, line] of accessWays.entries())
    for (let k = 1; k < line.length; k++) {
      const a = line[k - 1],
        b = line[k],
        n = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.51))
      for (let i = 0; i <= n; i++) {
        const [x, z, h] = a.map((v, r) => v + ((b[r] - v) * i) / n)
        if (h > 1.22 && withinSchool(x, z)) coverCases.push(['教学楼连廊 ' + j, x, z, h, 0])
      }
    }
  const incorrect = await page.evaluate(
    (a) => a.filter(([, x, z, h, v]) => Math.abs(qa.world.weather.openAir(x, z, h) - v) > 0.04),
    coverCases
  )
  console.log('Rain mask', coverCases.length, 'samples,', incorrect.length, 'discrepancies')
  assert.equal(incorrect.length, 0, JSON.stringify(incorrect.slice(0, 3)))
  const values = await page.evaluate((rows) => {
    const { world, runtime, s } = window.qa
    runtime.stop()
    world.setWeather(1)
    const result = []
    for (const [id, x, z, alt, wanted] of rows) {
      Object.assign(s, { x, z, alt, angle: Math.PI, body: Math.PI, cam: 1 })
      world.paint(s, 0.1, true)
      result.push({ id, open: world.weather.openAir(x, z, alt), actual: s.exposureToRain, wanted })
    }
    return result
  }, checks)
  console.log('Exposure', values.map(({ id, actual }) => id + ' ' + actual.toFixed(2)).join(', '))
  for (const a of values)
    assert.ok(Math.abs(a.actual - a.wanted) < 0.04 && a.open === a.actual, JSON.stringify(a))
  for (const [name, x, z, alt] of checks.slice(0, 5)) {
    await page.evaluate(
      ([x, z, alt]) => {
        const { s, world } = window.qa
        Object.assign(s, { x, z, alt, cam: 0 })
        for (let i = 0; i < 4; i++) world.paint(s, 0.036, i === 0)
      },
      [x, z, alt]
    )
    await shot('weather-' + name)
  }
  fs.writeFileSync('.cache/weather.json', JSON.stringify(values, null, 2))
})
const test = (x, z, alt) => campusAcoustics({ x, z, alt, walking: true }, 1, 1)
const lower = test(...across(0, 0), -cross.depth),
  upper = test(...across(0, 0), 0)
assert.equal(lower.tunnel, 1)
assert.equal(upper.tunnel, 0)
assert.equal(test(arena.x, arena.z, arena.top).roof, 1)
assert.equal(test(aquatic.x, aquatic.z, 0).sky, 0)
assert.equal(test(aquatic.x, aquatic.z, aquatic.high).sky, 1)
assert.equal(test(arena.x, arena.z + 49, 2.52).sky, 1)
assert.ok(test(...survey.water[0].p[0], 0).water > 0.9)
console.log('Verified campus ambience, water, shelter and overpass height')
