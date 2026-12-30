import { lanPlans } from '../src/sysu/lanPlan.js'
import { continuous } from './continuous.mjs'
const plaza = lanPlans.find((v) => v.layout?.key === 'annex')
const start = plaza.rooms.find((q) => q.name === '科研广场阶前')
await continuous('plaza', '科研广场', plaza.rooms, [start, plaza.rooms.at(-1)])
