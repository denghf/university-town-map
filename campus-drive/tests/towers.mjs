import { towers, xiaoRooms, xiao } from '../src/sysu/xiaoPlan.js'
import { continuous } from './continuous.mjs'
import { lineBetween } from '../src/town/directions.js'
import assert from 'node:assert/strict'
const gate = (name) => xiaoRooms.find((r) => r.name === name)
const north = gate('北院十楼东连廊'),
  south = gate('南院十楼西连廊')
const line = lineBetween(north, south, true)
assert.ok(line.some(([x, z, y]) => y < 3 * xiao.h + 0.4 && Math.abs(towers.local(x, z)[1]) < 16.51))
for (const [x, z, y] of line) if (Math.abs(towers.local(x, z)[1]) < 16.51) assert.ok(y < 3 * xiao.h + 0.41)
await continuous('towers', '化材楼', towers.rooms, [gate('化材楼中庭'), north, south])
