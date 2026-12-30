// Collection labels are real. Positions, furniture and study bay IDs are
// model choices. Validate the counts and the routes independently of rendering.
import assert from 'node:assert/strict'
import { browse } from './browser.mjs'
import {
  library,
  pages,
  decks,
  labels,
  libraryRooms,
  libraryPaths,
  flights,
} from '../src/sysu/libraryLayout.js'
import { libraryVenue } from '../src/sysu/libraryPlan.js'
import { eastRoom, raisedWalk } from '../src/sysu/geo.js'
import { liveFloor, storeysAt } from '../src/town/levels.js'
import { lineBetween } from '../src/town/directions.js'
const seats = pages.flatMap((q) => q.desks)
// A navigable route alone would not catch a rack sunk into a pillar,
for (const { i, rects } of pages) {
  for (const a of rects.filter((t) => t.color === '#92856f' || t.color === '#d1a16e' || t.high <= 1.22)) {
    for (const b of rects) {
      if (a === b) continue
      const w = (a.w + b.w) * 0.5 - Math.abs(a.x - b.x)
      const d = (a.d + b.d) * 0.5 - Math.abs(a.z - b.z)
      if (w > 0.012 && d > 0.012) assert.fail('overlapping furniture ' + JSON.stringify([i, a, b]))
    }
  }
}
const rooms = pages.flatMap((q) => q.rooms)
assert.equal(
  seats.reduce((p, t) => p + t.n, 0),
  3106
)
assert.equal(
  seats.reduce((p, t) => p + t.pc, 0),
  65
)
assert.deepEqual(
  [0, 1, 2, 3].map((j) => rooms.filter((r) => r.j === j).length),
  [31, 10, 3, 1]
)
assert.equal(flights.length, 12)
assert.equal(libraryRooms.length, 70)
assert.equal(new Set(libraryRooms.map((r) => r.name)).size, 70)
const place = (name) => libraryRooms.find((p) => p.name === name)
const feet = (p) => [p.x, p.z, p.alt]
const endDist = (line, p) => Math.hypot(...line.at(-1).map((v, i) => v - feet(p)[i]))
for (const p of libraryRooms) {
  const { x, z, alt } = p
  const stack = storeysAt(x, z)
  assert.equal(stack, libraryVenue.stack)
  assert.equal(liveFloor(stack, { walking: true, alt }), p.floor)
  assert.equal(decks[p.floor - 1], alt)
  assert.equal(raisedWalk(x, z, alt), alt)
  assert.ok(eastRoom(x, z, alt), p.name)
  if (p.discussion) assert.equal(eastRoom(x, z, alt), p.name)
  for (const start of ['旧外文过刊', '图书馆大堂', '港澳台文献']) {
    const line = lineBetween(place(start), p, true)
    assert.ok(line.length && endDist(line, p) < 0.161, p.name)
  }
}
const outdoor = lineBetween({ x: -490.69, z: -4184 }, { x: -489.88, z: -3566 }, true)
assert(!outdoor.some(([x, z]) => Math.abs(x - library.x) < 44.5 && z > library.z + 4 && z < library.z + 83))
let steps = 0
for (const line of libraryPaths)
  for (const path of [line, [...line].reverse()]) {
    let h = path[0][2]
    for (let j = 1; j < path.length; j++) {
      const [x, z, a] = path[j - 1],
        [u, v, b] = path[j],
        dist = Math.hypot(x - u, z - v)
      const n = Math.ceil(dist / 0.079)
      if (!n) continue
      for (let m = 0; m <= n; m++) {
        const t = m / n
        const level = raisedWalk(x + t * (u - x), z + t * (v - z), h)
        assert(
          level !== null && Math.abs((level ?? 0) - (a + t * (b - a))) < 0.283,
          'stuck at ' + [x, z, h, u, v, b]
        )
        h = level ?? 0
        steps++
      }
    }
  }
console.log({
  seats: 3106,
  pc: 65,
  rooms: rooms.length,
  spots: libraryRooms.length,
  steps,
  connections: libraryPaths.length,
})
for (const [width, height, mobile] of [
  [1378, 806, false],
  [390, 844, true],
  [844, 390, true],
]) {
  await browse({ mode: 'walk', mobile, width, height }, async ({ page, shot }) => {
    const click = (s) => (mobile ? page.tap(s) : page.click(s))
    for (const name of [
      '图书馆大堂',
      '研讨室 · 3F 东01',
      '会议室 · 3F 东12',
      '港澳台文献',
      '复本图书',
      '小组研讨室 · 4F 西11',
    ]) {
      await click('#radar')
      await page.fill('#find', name)
      await page.waitForSelector('#levels button[aria-pressed=true]')
      assert.equal(await page.textContent('#levels span'), '图书馆')
      assert.deepEqual(await page.locator('#levels button:visible').allTextContents(), labels)
      const dest = await page.textContent('#selected')
      const selected = place(dest)
      assert.ok(selected, dest)
      if (name.startsWith('研讨室')) assert.equal(dest, '小研讨室 · 3F 东01')
      else assert.equal(dest, name)
      assert.equal(await page.textContent('#levels button[aria-pressed=true]'), selected.floorLabel)
      assert.match(await page.textContent('#distance'), /模拟布局/)
      await page.waitForTimeout(162)
      if (name === '会议室 · 3F 东12' || name === '复本图书')
        await shot('lib-map-' + width + '-' + selected.floor)
      await click('#go')
      await page.waitForTimeout(158)
      const [x, z, alt] = await page.evaluate(() => [qa.s.x, qa.s.z, qa.s.alt])
      assert.ok(endDist([[x, z, alt]], selected) < 0.12, dest)
      if (name === '图书馆大堂') await shot('lib-arrival-' + width)
      await click('#radar')
      await click('#locate')
      assert.equal(await page.textContent('#levels button[aria-pressed=true]'), selected.floorLabel)
      for (const i of [7, 1, 3, 4, 2]) {
        await click('[data-floor="' + i + '"]')
        const current = place(await page.textContent('#selected'))
        assert.ok(current?.floor === i)
        assert.equal(await page.textContent('#levels button[aria-pressed=true]'), labels[i - 1])
      }
      await page.fill('#find', 'E503 教室')
      assert.equal(await page.textContent('#levels button[aria-pressed=true]'), '5F')
      await click('#atlas .close')
      await page.waitForSelector('#atlas', { state: 'hidden', timeout: 4200 })
    }
    console.log(width, 'B1 to 6F searches, touch, locate and teaching labels passed')
  })
}
