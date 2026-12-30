// Replace the coarse island proxy with the survey. Keep the fine surfaces in
// their own render pass so there is only one visible road or building per site.
import core from './sysu/originalRegion.js'
import { survey } from './sysu/geo.js'
function omit(key) {
  const removed = new Set(survey.remove[key])
  return core[key].filter((_, i) => !removed.has(i))
}
export default {
  ...core,
  water: omit('water').concat(survey.waterPatch),
  waterView: omit('water').concat(survey.waterView),
  buildings: omit('buildings'),
  infill: omit('infill'),
  plots: omit('plots'),
  roads: omit('roads').concat(survey.roadsPatch),
}
