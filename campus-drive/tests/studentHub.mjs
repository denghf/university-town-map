import { tablesAt, diningRooms } from '../src/sysu/diningPlan.js'
import { continuous } from './continuous.mjs'
for (const [i, m] of tablesAt.entries()) {
  const all = diningRooms.filter((q) => q.building === m.q.name)
  await continuous('hub-' + i, i ? '至善园食堂' : '明德园食堂', all, [all[0], all.at(-1)])
}
