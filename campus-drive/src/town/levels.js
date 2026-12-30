// The map and the radar select the floor of the building under the
// viewport. The two restaurants in a canteen share one footprint.
import { ecoVenue } from '../sysu/greenPlan.js'
import { northWing } from '../sysu/northWingPlan.js'
import { withinSchool, levelHeight, floors } from '../sysu/studyPlan.js'
import { tablesAt } from '../sysu/diningPlan.js'
import { residenceVenues } from '../sysu/residencePlan.js'
import { poolStack } from '../sysu/trainingPlan.js'
import { standStack } from '../sysu/standPlan.js'
import { arenaStack } from '../sysu/arenaPlan.js'
import { geoWing } from '../sysu/geoWingPlan.js'
import { riverVenue } from '../sysu/riverPlan.js'
import { computingVenue } from '../sysu/computingPlan.js'
import { civicStack } from '../sysu/civicPlan.js'
import { libraryStack } from '../sysu/libraryPlan.js'
import { serviceStack } from '../sysu/servicePlan.js'
import { lanStack } from '../sysu/lanPlan.js'
import { businessVenue } from '../sysu/businessPlan.js'
import { southVenue } from '../sysu/southPlan.js'
import { schoolBridge } from '../sysu/westPlan.js'
import { atPress, levelStep } from '../sysu/mediaPlan.js'
import { xiao, wings, towers } from '../sysu/xiaoPlan.js'
import { clamp } from '../shared/math.js'
const { round, abs } = Math
export const media = {
  title: '筱园3号',
  num: 4,
  h: levelStep,
  landing: (p, k) => (k === 4 ? '校园媒体实践廊' : null),
  inside: atPress,
  match: (p) => p.building === '筱园3号',
}
export const teaching = {
  title: '教学楼',
  num: floors,
  h: levelHeight,
  inside: withinSchool,
  match: (p) => !!(p.code || p.schoolGate),
}
export const atrium = {
  title: '化材楼',
  num: 10,
  h: xiao.h,
  landing: (p, k) => {
    const north = p.tower ? p.tower < 0 : towers.local(p.x, p.z)[1] <= 0
    if (k >= 5) return (north ? '北院' : '南院') + '一二三四五六七八九十'[k - 1] + '楼展廊'
    if (k === 4 && /^化材楼.*回廊$/.test(p.name)) return '化材楼四层回廊'
    return p.tower && k === 4 ? (north ? '化材楼北梯厅' : '化材楼南梯厅') : null
  },
  match: (p) => p.building === '化学材料综合楼' && !p.court,
  inside: (x, z) => {
    const a = x - xiao.X,
      b = z - xiao.Z
    if (wings.near(x, z) || towers.inside(x, z)) return true
    if (abs(a) > 44 || abs(b) > 36) return false
    return abs(xiao.c * a + xiao.s * b) < 34.6 && abs(xiao.c * b - xiao.s * a) < 19.1
  },
}
const food = tablesAt.map((q, i) => ({
  title: ['明德园食堂', '至善园食堂'][i],
  h: q.h,
  num: 4,
  hallId: q.id,
  inside: (x, z) => {
    if (abs(x - q.x) > 54 || abs(z - q.z) > 54) return false
    const [a, b] = q.relative(x, z),
      { l, r } = q.hub.levels[0]
    return a > l - 0.51 && a < r + 0.51 && b > q.start - 1.7 && b < q.depth + 1
  },
  match: (p) => p.dining && p.building === q.q.name,
  landing: (p, k) => (k <= 2 ? q.names[k - 1] : q.hub.levels[k - 3].label),
}))
export function storeysAt(x, z) {
  if (ecoVenue.stack.inside(x, z)) return ecoVenue.stack
  if (northWing.stack.inside(x, z)) return northWing.stack
  if (standStack.inside(x, z)) return standStack
  if (poolStack.inside(x, z)) return poolStack
  if (arenaStack.inside(x, z)) return arenaStack
  if (geoWing.stack.inside(x, z)) return geoWing.stack
  if (riverVenue.stack.inside(x, z)) return riverVenue.stack
  if (computingVenue.stack.inside(x, z))
    return x < computingVenue.layout.x - 15.521 ? computingVenue.secondStack : computingVenue.stack
  const admin = civicStack(x, z)
  if (admin) return admin
  if (libraryStack.inside(x, z)) return libraryStack
  if (withinSchool(x, z)) return teaching
  if (atrium.inside(x, z)) return atrium
  if (atPress(x, z)) return media
  for (const v of residenceVenues) if (v.stack.inside(x, z)) return v.stack
  const service = serviceStack(x, z)
  if (service) return service
  const lan = lanStack(x, z)
  if (lan) return lan
  if (businessVenue.stack.inside(x, z)) return businessVenue.stack
  if (schoolBridge.inside(x, z)) return schoolBridge
  if (southVenue.stack.inside(x, z)) return southVenue.stack
  return food.find((e) => e.inside(x, z))
}
export const liveFloor = (stack, s) =>
  stack && s.walking
    ? clamp(stack.level?.(s.alt, s) ?? 1 + round(s.alt / stack.h), 1, stack.num)
    : stack?.default || 1
export function onStorey(stack, level, x, z, y = 0) {
  if (!stack || !stack.inside(x, z)) return true
  const special = stack.routeLevel?.(x, z, y)
  if (special != null) return special === level
  return abs(y - (stack.base?.(level) ?? (level - 1) * stack.h)) < stack.h * 0.61
}
