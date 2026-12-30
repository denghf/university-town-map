import assert from 'node:assert/strict'
import { stand, standRooms, standFloor, standWall, laneMid } from '../src/sysu/standPlan.js'
import { lineBetween } from '../src/town/directions.js'
import { continuous } from './continuous.mjs'
const { x, z, h, aisles } = stand
for (const v of aisles) {
  const a = standRooms.find((p) => Math.abs(p.z - z - v) < 0.01 && p.floor === 1 && p.outdoor)
  const b = standRooms.find((p) => Math.abs(p.z - z - v) < 0.01 && p.floor === 2)
  const path = lineBetween(a, b, true)
  assert.ok(path.length < 17 && path.at(-1)[2] > 6.9 && path[0][2] < 0.1)
  assert.ok(path.every(([, w]) => Math.abs(w - z - v) < 0.08))
  for (let u = 9.69; u < 16.59; u += 0.211) {
    const y = standFloor(x - u, z + v, Math.min(h, (u * h) / stand.d))
    assert.ok(y > 4.81 && y < h + 0.01)
    assert.ok(standFloor(x - u, z + v, 0) !== y)
  }
}
for (let k = 0; k < 6; k++) {
  const u = laneMid + (k - 2.5) * 1.22
  for (let i = -570; i <= 570; i++) {
    assert.equal(standFloor(x - u, z + i * 0.1, 0), 0)
    assert.equal(standWall(x - u, z + i * 0.1, 1.638), false)
  }
}
const start = ['风雨跑道西门', '东场北3区看台', '东田径场中央阶前', '风雨跑道南门'].map((name) =>
  standRooms.find((p) => p.name === name)
)
await continuous('stand', '东田径场看台', standRooms, start)
