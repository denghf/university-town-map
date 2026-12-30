import { survey } from '../sysu/geo.js'
const { hypot } = Math
export const pads = [
  ...survey.pads,
  { x: 116, z: 5, angle: -0.27, name: '南门广场' },
  { x: 41, z: -452, angle: -1.57, name: '勤奋广场' },
  { x: -565, z: -695, angle: -0.48, name: '田径场' },
  { x: -925, z: -575, angle: 1.25, name: '板球场' },
]
export const distance = (a, b) => hypot(a.x - b.x, a.z - b.z)
// While driving, the fleet entry still points at the last parking spot.
// Takeoff parks that vehicle at the driver's current position.
export function padOccupied(s, pad) {
  return (
    s.cars?.some((car) => {
      const pose = car === s.vehicle ? s : car
      return pose.alt < 2.8 && distance(pad, pose) < 6.2
    }) ?? false
  )
}
// Spawn and land only at a registered, complete pad. An absent or stale
// destination must leave the current vehicle (or hover position) intact.
export function padReady(pad) {
  return Boolean(
    pad &&
    Number.isFinite(pad.angle) &&
    Number.isFinite(pad.x) &&
    Number.isFinite(pad.z) &&
    pads.some((p) => p && p.x === pad.x && p.z === pad.z && p.name === pad.name)
  )
}
export function takeoffError(s, pad) {
  if (!padReady(pad)) return '停机坪信息不完整，请重试'
  return padOccupied(s, pad) ? pad.name + '停机坪被占用，请先移走车辆' : null
}
export const nearest = (s) => pads.reduce((a, b) => (distance(a, s) < distance(b, s) ? a : b))
