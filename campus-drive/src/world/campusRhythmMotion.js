// One short campus day uses the simulation clock. A photo, a pause or an
// extra camera cannot advance it. Dusk and night follow the lighting switch.
export function campusPeriod(time, light) {
  if (light > 0.5) return 'night'
  if (light > 0.01) return 'dusk'
  const t = time % 120
  return t < 30 ? 'arrival' : t < 60 ? 'class' : t < 90 ? 'dismissal' : 'lunch'
}

// Surveyed zebra stripes in terrain. Endpoints are on the two pavements,
// well short of the entrance doors. A pair travels together on each strip.
// Each tuple is [start x/z, end x/z, departure delay, destination].
export const crossings = [
  [107.48, -522, 107.34, -546, 0, 'school'],
  [221.53, -522, 221.79, -546, 3.4, 'school'],
  [86.4, -372.48, 109.4, -372.35, 1.6, 'school'],
  [241, -359.21, 218, -359.16, 4.9, 'school'],
  [216.9, -215.82, 241.9, -215.88, 0.8, 'school'],
  [106.55, -759, 106.42, -737.9, 2.3, 'school'],
  [-266.01, -759.6, -269.93, -739.4, 1.2, 'school'],
  [-218.6, -1193, -196.6, -1192.9, 0, 'canteen'],
  [-1267.14, -996.8, -1267.17, -1018.6, 2.5, 'canteen'],
]

// A crossing is a one-way trip. Reverse at dismissal, never in the road.
// Agents delayed by traffic can finish the trip after the bell.
export function crossingTime(a, time, period) {
  if (period === 'night' || period === 'dusk') return -1
  const t = time % 120
  const lunch = a.crossing === 'canteen'
  const depart = (lunch ? 90 : t < 60 ? 0 : 60) + a.delay
  if (t < depart) return -1
  const start = time - t + depart
  if (a.depart !== start) {
    a.depart = start
    a.last = -Infinity
    a.reverse = !lunch && t >= 60
    a.finished = false
  }
  return a.finished ? -1 : t - depart
}

// Track panel in sports.js, measured in metres from data/sports.json.
// The two straights run between the centres of the printed semicircles.
const x = -542.195,
  z = -687.115,
  half = 42.2
export function trackLane(index) {
  const radius = (489 - 13 * (index + 0.5)) * 0.09363
  return { x, z, radius, len: 4 * half + 2 * Math.PI * radius }
}
export function trackPose(actor) {
  const { radius, len } = actor
  const d = actor.route % len,
    bend = actor.straight ?? half,
    straight = 2 * bend,
    arc = Math.PI * radius
  let yaw, east, south
  if (d < straight) {
    east = -radius
    south = d - bend
    yaw = 0
  } else if (d < straight + arc) {
    yaw = (d - straight) / radius
    east = -radius * Math.cos(yaw)
    south = bend + radius * Math.sin(yaw)
  } else if (d < 2 * straight + arc) {
    east = radius
    south = bend - (d - straight - arc)
    yaw = Math.PI
  } else {
    yaw = Math.PI + (d - 2 * straight - arc) / radius
    east = -radius * Math.cos(yaw)
    south = -bend + radius * Math.sin(yaw)
  }
  actor.trackX = actor.x + east
  actor.trackZ = actor.z + south
  actor.theta = yaw
  actor.sn = Math.sin(yaw)
  actor.cs = Math.cos(yaw)
}

// Populate both sides of the stairs, leaving the aisle to the lobby open.
// Use the marked serving windows and retain each person's seed and seat.
export function onShift(a, kind, period) {
  if (kind === 'canteen') {
    if (a.role === 'queue' || a.role === 'cook') {
      if (period === 'night') return (a.i === 1 || a.i === 5) && !a.rank
      if (period === 'lunch') return true
      return a.i !== 2 && a.i !== 4 && (!a.rank || (a.rank === 1 && a.i !== 6 && period !== 'dusk'))
    }
    // Keep the first occupied table in each aisle. Fill alternate seats
    // towards the windows at lunch, leaving room for trays and the queues.
    if (a.role === 'meal') {
      if (a.row % 2) return false
      if (period === 'lunch') return true
      if (period === 'night') return a.j === 0 && a.i === 0
      return a.j === 0 || (a.j === 1 && period !== 'dusk')
    }
  }
  if (kind === 'dorm' && period === 'night') return a.seat && (a.role === 'apartment' || a.j === 0)
  if (kind === 'classroom') {
    if (period === 'night') return a.seat && a.row % 5 === 0
    if (period === 'dusk' || period === 'lunch') return a.role !== 'faculty' && a.row % 3 !== 1
  }
  return true
}

// If a vehicle has already entered a zebra crossing, wait outside its
// swept width until its rear clears. Vehicles approaching an occupied
// crossing still see live walkers in the normal traffic simulation.
export function crossingPace(vehicles, x, z, sn, cs, pace) {
  if (!vehicles) return pace
  for (const b of vehicles) {
    if (b.hidden || Math.abs(x - b.x) > 11 || Math.abs(z - b.z) > 11) continue
    const rate = sn * b.cs + cs * b.sn
    if (Math.abs(rate) < 0.7) continue
    const dx = x - b.x,
      dz = z - b.z
    const ahead = -(dx * b.cs + dz * b.sn) / rate
    if (ahead < 0 || ahead > 9) continue
    const front = (dx + sn * ahead) * b.sn - (dz + cs * ahead) * b.cs
    const half = b.halfLength || 2.08
    if (front < -half - 0.65 || front > half + 0.95) continue
    pace = Math.min(pace, Math.max(0, (ahead - 2.55 / Math.abs(rate)) * 1.75))
  }
  return pace
}
