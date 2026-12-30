// Count building footprints separately from shared floor selectors. The
// library has a basement. Multi-block courtyards can share one selector.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { survey } from '../src/sysu/geo.js'
import { rooms } from '../src/sysu/rooms.js'
import { storeysAt, liveFloor, onStorey } from '../src/town/levels.js'
import { places } from '../src/town/points.js'
const shown = new Set(places.filter((p) => p.area === 'sysu').map((p) => [p.name, p.x, p.z].join(' ')))
const stacks = new Map(),
  outdoors = [],
  named = [],
  wings = [],
  links = [],
  works = [],
  structure = []
for (const p of rooms) {
  assert.ok(shown.has([p.name, p.x, p.z].join(' ')), p.name + ' invisible')
  const s = storeysAt(p.x, p.z)
  if (!s || !s.match(p) || !p.floor) {
    assert.ok(p.outdoor || p.dock || p.court, p.name + ' requires a floor plan')
    outdoors.push(p.name)
    continue
  }
  const k = liveFloor(s, { ...p, walking: true })
  assert.equal(k, p.floor, p.name)
  assert.ok(k >= 1 && k <= s.num && onStorey(s, k, p.x, p.z, p.alt), p.name + ' inconsistent alt')
  if (!stacks.has(s)) stacks.set(s, new Map())
  const floors = stacks.get(s)
  if (!floors.has(k)) floors.set(k, [])
  floors.get(k).push(p)
}
for (const [s, floors] of stacks)
  for (let k = 1; k <= s.num; k++) {
    assert.ok(floors.has(k), s.title + ' lacks floor ' + k)
  }
for (const q of survey.buildings) {
  if (q.kind === 'link') {
    links.push(q.id)
    continue
  }
  if (q.kind === 'works') {
    works.push(q.id)
    continue
  }
  if (!q.name) {
    if (q.id === '1388144101') {
      assert.ok(q.bounds[2] - q.bounds[0] < 0.72)
      structure.push(q.id)
      continue
    }
    const s = storeysAt(...q.c)
    assert.ok(s && stacks.has(s) && q.floors <= s.num, 'unmapped wing ' + q.id)
    wings.push({ id: q.id, title: s.title, floors: q.floors })
    continue
  }
  const building = q.name === '东田径场看台' ? '东田径场' : q.name
  const indoor = rooms.filter((p) => p.building === building && p.floor && storeysAt(p.x, p.z)?.match(p))
  assert.ok(indoor.length, building + ' has no room')
  const levels = [...new Set(indoor.map((p) => p.floor))].sort((a, b) => a - b)
  assert.deepEqual(
    levels,
    Array.from({ length: q.floors + Number(q.name === '东校园图书馆') }, (_, i) => i + 1),
    building
  )
  named.push({ id: q.id, building: q.name, floors: q.floors, levels: levels.length, places: indoor.length })
}
const count = {
  outlines: survey.buildings.length,
  named: named.length,
  wings: wings.length,
  structure: structure.length,
  links: links.length,
  works: works.length,
  selectors: stacks.size,
  floorPlans: [...stacks.values()].reduce((s, m) => s + m.size, 0),
  points: rooms.length,
  outdoors: outdoors.length,
  sysu: places.filter((p) => p.area === 'sysu').length,
  total: places.length,
}
console.log(count)
assert.deepEqual([count.named, count.wings, count.structure, count.links, count.works], [71, 13, 1, 18, 4])
assert.equal(count.outlines, count.named + count.wings + count.structure + count.links + count.works)
assert.equal(count.floorPlans, 327)
assert.equal(count.selectors, 55)
assert.equal(count.outdoors, 15)
fs.mkdirSync('.cache', { recursive: true })
fs.writeFileSync(
  '.cache/storeys.json',
  JSON.stringify(
    {
      count,
      named,
      wings,
      structure,
      links,
      works,
      outdoors,
      selectors: Array.from(stacks, ([s, f]) => ({
        title: s.title,
        levels: s.num,
        rows: Array.from(f, ([k, r]) => [k, r.map((p) => p.name)]),
      })),
    },
    null,
    2
  )
)
