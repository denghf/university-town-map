import assert from 'node:assert/strict'
import { continuous } from './continuous.mjs'
import { ecoVenue as v, ecoObjects } from '../src/sysu/greenPlan.js'
import { envRooms as lower } from '../src/sysu/environmentPlan.js'
import { westVenue } from '../src/sysu/westPlan.js'
assert.equal(v.stairs.length, 11)
assert.equal(v.windows.length, 11)
assert.equal(ecoObjects.flat().filter((q) => q.type === 'display').length, 10)
assert.equal(v.stack.num, 6)
await continuous(
  'environment',
  '樱园2号',
  [...lower, ...v.rooms],
  [lower[0], westVenue.rooms.find((p) => p.name === '北楼 C 座门廊')]
)
