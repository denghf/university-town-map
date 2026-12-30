import assert from 'node:assert/strict'
import { continuous } from './continuous.mjs'
import { southVenue as v } from '../src/sysu/southPlan.js'
assert.equal(v.stairs.length, 12)
assert.equal(v.stack.num, 5)
assert.equal(v.layout.rooms.length, 10)
assert.equal(v.windows.filter((w) => w.key === 'bank').length, 4)
const starts = ['南楼 B 座东厅', '南楼 A 座门厅', '南楼 C 座临水厅'].map((s) =>
  v.rooms.find((q) => q.name === s)
)
await continuous('southScience', '南实验楼', v.rooms, starts)
