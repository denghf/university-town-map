import assert from 'node:assert/strict'
import { continuous } from './continuous.mjs'
import { westVenue as v, northBenches, casework } from '../src/sysu/westPlan.js'
import { envRooms } from '../src/sysu/environmentPlan.js'
const n = northBenches[0].reduce((total, b) => total + (b.n || 0), 0)
assert.equal(n, 66)
assert.equal(v.stairs.length, 12)
assert.equal(casework.length, 20)
assert.equal(v.windows.length, 4)
assert.equal(v.stack.num, 5)
const all = v.rooms.filter((q) => !q.outdoor)
const starts = [
  envRooms[0],
  all.find((q) => q.name === '北楼 C 座门廊'),
  all.find((q) => q.name === '北楼 B 座门廊'),
]
await continuous('westScience', '北实验楼', all, starts)
