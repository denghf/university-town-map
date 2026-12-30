// Registration in one place keeps the on-foot height, camera, location
// names, route graph and inset maps in sync. A null floor is a barrier;
// undefined means this plan does not handle this point.
import { ecoVenue } from './greenPlan.js'
import { northWing } from './northWingPlan.js'
import { residenceVenues } from './residencePlan.js'
import { poolVenue } from './trainingPlan.js'
import { arenaVenue } from './arenaPlan.js'
import { geoWing } from './geoWingPlan.js'
import { riverVenue } from './riverPlan.js'
import { computingVenue } from './computingPlan.js'
import { civicVenue } from './civicPlan.js'
import { libraryVenue } from './libraryPlan.js'
import { geoFloor, geoObstruction, geoName, geoRooms, geoPaths, geoMap } from './gpPlan.js'
import {
  lectureFloor,
  lectureEye,
  lectureName,
  geoARooms,
  geoAPaths,
  lectureMap,
  geoASteps,
} from './geoLecturePlan.js'
import { serviceVenues } from './servicePlan.js'
import { lanPlans } from './lanPlan.js'
import { businessVenue, deckPier } from './businessPlan.js'
import { southVenue } from './southPlan.js'
import { westVenue, schoolBridge } from './westPlan.js'
import { envFloor, envEye, envName, envRooms, envPaths, envMap } from './environmentPlan.js'
export const venues = [
  ecoVenue,
  northWing,
  poolVenue,
  arenaVenue,
  geoWing,
  riverVenue,
  computingVenue,
  civicVenue,
  libraryVenue,
  { ...westVenue, secondStack: ecoVenue.stack },
  southVenue,
  businessVenue,
  ...lanPlans,
  ...serviceVenues,
  ...residenceVenues,
  {
    floor: geoFloor,
    eye: geoObstruction,
    name: geoName,
    rooms: geoRooms,
    paths: geoPaths,
    map: geoMap,
    stack: geoWing.stack,
  },
  {
    floor: lectureFloor,
    eye: lectureEye,
    name: lectureName,
    rooms: geoARooms,
    paths: geoAPaths,
    map: (c, a, i) => {
      if (i === 1) lectureMap(c, a)
    },
    stack: geoWing.stack,
    stairs: geoASteps,
  },
  {
    floor: envFloor,
    eye: envEye,
    name: envName,
    rooms: envRooms,
    paths: envPaths,
    map: envMap,
    stack: ecoVenue.stack,
    secondStack: schoolBridge,
  },
]
export const venueSteps = venues.flatMap((v) => v.stairs || [])
const exteriorFlights = venueSteps.filter((t) => t.exposed)
export function carObstacle(x, z, r) {
  if (serviceVenues.some((v) => v.column(x, z, r))) return '门廊立柱'
  if (deckPier(x, z, r)) return '露台立柱'
  for (const s of exteriorFlights) {
    const u = x - s.x,
      v = z - s.z
    const t = -u * s.sn - v * s.cs
    if (t > -0.119 - r && t < s.d + 0.102 + r && Math.abs(u * s.cs - v * s.sn) < s.w * 0.5 + 0.202 + r)
      return '室外台阶'
  }
}
export function venueFloor(x, z, h) {
  for (const v of venues) {
    const y = v.floor(x, z, h)
    if (y !== undefined) return y
  }
}
export function venueEye(x, z, h) {
  for (const v of venues) if (v.eye(x, z, h)) return true
  return false
}
export function venueName(x, z, h) {
  for (const v of venues) {
    const name = v.name(x, z, h)
    if (name) return name
  }
}
