import { load, save } from './storage.js'

// A background tab must never roll the odometer back. Add only distance
// driven since this tab last flushed to the latest compatible save.
const flushed = new WeakMap()
const mileage = (n) => (Number.isFinite(n) && n > 0 ? n : 0)
export function restoreMileage(s) {
  s.km = mileage(load('km', 0))
  flushed.set(s, s.km)
}
export function flushMileage(s) {
  const base = flushed.get(s) ?? s.km
  const current = mileage(load('km', 0))
  if (current > base) s.km = current + Math.max(0, s.km - base)
  if (mileage(s.km) > current) save('km', s.km)
  flushed.set(s, s.km)
}
