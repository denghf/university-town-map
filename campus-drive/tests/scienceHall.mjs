import { computingVenue as v } from '../src/sysu/computingPlan.js'
import { continuous } from './continuous.mjs'
import { lineBetween } from '../src/town/directions.js'
import assert from 'node:assert/strict'
const room = (n) => v.rooms.find((p) => p.name === n)
const A = room('星空讲堂'),
  B = room('电子设计沙龙')
const link = lineBetween(A, B, true)
const over = link.filter(([x]) => x > -313 && x < -293)
assert.ok(over.length > 0)
for (const [x, z, y] of over)
  assert.ok(Math.abs(y - 5.606) < 0.135 && Math.abs(z + 4118.676) < 0.73, 'cross at 2F')
await continuous('scienceHall', '兰园5号', v.rooms, [room('超算中心大堂'), room('兰园5号B座门厅'), A, B])
