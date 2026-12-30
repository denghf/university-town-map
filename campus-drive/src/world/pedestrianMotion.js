import {
  campusPeriod,
  crossingPace,
  crossings,
  crossingTime,
  trackLane,
  trackPose,
} from './campusRhythmMotion.js'
import { random, clamp, smooth, tau as TAU } from '../shared/math.js'
// Path coordinates follow unobstructed paving in data/map.json. The
// optional final column selects a cyclist (1) or a pair of friends (2).
import { eastActors, guidePerson } from '../sysu/campusLife.js'
import paths from '../../data/pedestrian-paths.json' with { type: 'json' }

const { cos, sin, atan2, hypot, abs, min, max } = Math
const tops = [
  0xf6eedc, 0xdfe6e5, 0x385579, 0xd28157, 0x436a61, 0x252931, 0x9caec7, 0xe6b7b5, 0xfffefa, 0x9c3340,
  0x494749,
]
const jeans = [0x394765, 0x526f88, 0x262b35, 0x33383c, 0x83765f, 0x263953, 0x868d99]
const packs = [0x262931, 0x252930, 0x44403b, 0x43382e, 0x516680, 0x9a7860, 0x813d2a]
const faces = [0xe2ac85, 0xd59978, 0xe6b391, 0xc88661, 0xeebc97]
const hair = [0x231e1f, 0x221f20, 0x292327, 0x3b2c29, 0x202125]

// Keep movement independent of the camera frustum. Distance along the
// pavement is integrated only while nearby, and resumes deterministically
// when a player returns from another district.
function advance(a, x, z, time, walking, st, solid, period) {
  const { len, cruise, riding, runner } = a
  const elapsed = a.crossing ? crossingTime(a, time, period) : time
  if (elapsed < 0) return false
  let dt = time - a.last
  if (!(dt >= 0 && dt < 0.36)) {
    if (a.crossing && elapsed * cruise >= len) return false
    a.route = a.crossing
      ? (a.reverse ? len : 0) + elapsed * cruise
      : (a.start * len + time * cruise) % (len * 2)
    a.phase = a.offset + time * cruise * (riding ? 1.23 : TAU / 1.405)
    a.lane = 0
    a.side = 0
    a.speed = cruise
    a.dodge = 0
    a.nextCheck = 0
    dt = 0
  }
  a.last = time
  if (a.guide) guidePerson(a)
  if (runner) trackPose(a)
  const { sn, cs } = a
  const pos = len - abs(a.route - len),
    dir = runner || a.guide?.loop || a.route < len ? 1 : -1
  const X = runner || a.guide ? a.trackX : a.x + sn * pos,
    Z = runner || a.guide ? a.trackZ : a.z + cs * pos,
    dx = x - X,
    dz = z - Z,
    d2 = dx * dx + dz * dz
  if (d2 > 144 * 144) {
    if (runner || a.guide || a.crossing) a.last = -Infinity
    return false
  }
  let target = 0,
    pace = min(cruise, a.bendLimit ?? cruise)
  const radius = riding ? 0.397 : 0.254
  const blocked = (u, v) => solid?.at?.(u, v, radius) || solid?.parked?.(u, v, radius, 0)
  const avoid = (!st || (!st.flight && st.alt < 1.93 && st.alt > -1.65)) && d2 < 30 * 30
  if (avoid) {
    // Project the vehicle footprint onto this path, including its overhang
    // when turning. Crossing traffic gets priority, oncoming traffic room.
    const yaw = walking ? st?.body : st?.angle
    const vx = sin(yaw || 0),
      vz = -cos(yaw || 0)
    const alignment = vx * sn + vz * cs,
      cross = vx * cs - vz * sn
    const speed = st?.speed || 0,
      alongV = speed * alignment * dir,
      acrossV = speed * cross
    const width = st?.vehicle?.halfWidth || 1.02,
      length = st?.vehicle?.halfLength || 2.11
    const widthAcross = walking ? 0.271 : st ? abs(alignment) * width + abs(cross) * length : 1.27
    const ahead = walking ? 0.29 : st ? abs(cross) * width + abs(alignment) * length : 2.17
    const along = (dx * sn + dz * cs) * dir,
      lat = dx * cs - dz * sn
    // If both friends need to move in the same direction, leave one more
    // shoulder width for the outer walker rather than stacking the pair.
    const extra = a.bias * lat < -1.018 ? 0.636 : 0
    const gap = widthAcross + radius + (walking ? 0.245 : 0.352) + extra
    const nose = ahead + (riding ? 1.06 : 0.46)
    const crossing = abs(acrossV) > 0.85 && abs(cross) > 0.53
    if (crossing) {
      const eta = clamp(-(lat - a.lane) / acrossV, 0, 1.68)
      const meet = along + alongV * eta
      if (abs(lat - a.lane + eta * acrossV) < gap && meet > 0 && meet < nose + cruise * (eta + 0.67)) {
        pace = min(cruise, max(0, (meet - nose - 0.21) * 1.26))
      }
    }
    const warn = nose + min(23, 1.3 * max(0, cruise - alongV) + (walking ? 1.28 : 2.2))
    const rear = nose + min(23, 1.35 + 1.32 * max(0, alongV - cruise))
    if (along < warn && along > -rear && abs(lat) < gap + 0.24 && (!crossing || along < 0.2)) {
      const side = a.side || (abs(lat) < 0.017 ? a.bias || 1 : lat > 0 ? -1 : 1)
      const weight = 1 - smooth(nose, along > 0 ? warn : rear, abs(along))
      let move = max(0, gap + side * lat) * weight
      if (move > 0.001) {
        if (blocked(X + cs * move * side, Z - sn * move * side)) {
          const alt = max(0, gap - side * lat) * weight
          if (abs(a.lane) < 0.1 && alt > 0 && !blocked(X - cs * alt * side, Z + sn * alt * side)) {
            a.side = -side
            target = -side * alt
          } else if (along > 0) pace = min(pace, max(0, (along - nose) * 1.34))
        } else {
          target = side * move
          a.side = side
        }
      }
    }
  }
  if (a.crossing && st) {
    pace = crossingPace(st.shuttles, X, Z, sn * dir, cs * dir, pace)
    pace = crossingPace(st.commuters, X, Z, sn * dir, cs * dir, pace)
  }
  // Parked cars may have been moved by the player. Probe on a staggered
  // schedule, first braking and then passing on the unobstructed side.
  if (solid?.parked && d2 < 58 * 58 && time >= a.nextCheck) {
    const ahead = (riding ? 2.57 : 1.26) * dir,
      px = X + sn * ahead,
      pz = Z + cs * ahead
    a.nextCheck = time + 0.121 + 0.015 * cos(a.offset)
    if (solid.parked(px, pz, radius + 0.125, 0) || solid.parked(X, Z, radius + 0.125, 0)) {
      let turn = 0
      for (const side of [a.detour < 0 ? -1 : 1, a.detour < 0 ? 1 : -1]) {
        if (!blocked(px + cs * side * 2.46, pz - sn * side * 2.46)) {
          turn = side
          break
        }
      }
      a.detour = turn * 2.46
      a.wait = !turn
      a.until = time + (riding ? 0.67 : 1.22)
    } else if (time > a.until) {
      a.detour = 0
      a.wait = false
    }
  }
  if (!target && a.detour && time < a.until) target = a.detour
  if (a.wait && time < a.until) pace = 0
  const rate = abs(target) > abs(a.lane) ? (riding ? 2.91 : 2.37) : 1.325
  let delta = clamp((target - a.lane) * (1 - Math.exp(-dt * 7.2)), -dt * rate, dt * rate)
  const lane = a.lane + delta
  if (abs(lane) > 0.012 && blocked(X + cs * lane, Z - sn * lane)) {
    delta = 0
    pace = 0
  }
  a.lane += delta
  if (abs(a.lane) < 0.01 && !target) {
    a.lane = 0
    a.side = 0
  }
  a.dodge += (atan2(dir * delta, dt * max(0.4, a.speed) + 0.0001) - a.dodge) * (1 - Math.exp(-dt * 8))
  a.speed += clamp(pace - a.speed, -dt * (riding ? 7.2 : 5.1), dt * (riding ? 3.42 : 2.21))
  const ds = dt * a.speed
  if (a.crossing && a.route + ds >= (a.reverse ? 2 * len : len)) {
    a.finished = true
    return false
  }
  a.route = (a.route + ds) % (len * 2)
  a.phase =
    (a.phase + (riding ? ds * 1.23 : (hypot(ds, delta) * TAU) / ((runner ? 2.15 : 1.404) * a.size))) % TAU
  const d = len - abs(a.route - len)
  a.px = (runner || a.guide ? X + dir * sn * ds : a.x + sn * d) + cs * a.lane
  a.pz = (runner || a.guide ? Z + dir * cs * ds : a.z + cs * d) - sn * a.lane
  a.t = runner || a.guide?.loop ? 0.5 : a.route / len
  a.d2 = (x - a.px) ** 2 + (z - a.pz) ** 2
  return a.d2 <= 142 * 142
}

// The simulation owns positions and the complete list of nearby pedestrians.
// Drawing a different camera, photographing the campus or warming shaders
// must never move a walker or change who has priority in the road.
export function createPedestrianMotion(solid, life, weather) {
  const rand = random(48183),
    pick = (items) => items[Math.floor(rand() * items.length)]
  const actors = []
  // Append scheduled actors after the original seeded paths to preserve
  // clothing, rider identities and phase on all existing routes.
  function path(x, z, u, v, mode, delay, crossing) {
    const len = hypot(u - x, v - z),
      sn = (u - x) / len,
      cs = (v - z) / len,
      theta = atan2(sn, cs)
    const riding = mode === 1
    const speed = riding ? 3.4 + rand() * 1.4 : 1.14 + rand() * 0.38,
      start = rand() * 2
    for (const side of mode === 2 ? [-0.51, 0.51] : [0]) {
      const a = x + cs * side,
        b = z - sn * side
      let blocked = false
      for (let t = 0; t <= len; t += 0.55)
        if (solid?.at?.(a + t * sn, b + t * cs, 0.36)) {
          blocked = true
          break
        }
      if (blocked) continue
      actors.push({
        x: a,
        z: b,
        // Friends share the same timetable. Only hide complete trajectories,
        // so the traffic solver never reacts to an invisible pedestrian.
        crossing,
        y: crossing ? 0.081 : undefined,
        delay,
        district: crossing
          ? ''
          : z < -846
            ? 'residence'
            : x < -350 && z < -398
              ? 'sports'
              : x > 72 && z < -125
                ? 'teaching'
                : '',
        cohort: start * 0.5,
        len,
        sn,
        cs,
        theta,
        riding,
        speed,
        start,
        bias: Math.sign(side),
        cruise: speed,
        offset: rand() * TAU,
        size: 0.946 + rand() * 0.103,
        top: pick(tops),
        pants: pick(jeans),
        face: pick(faces),
        bag: rand() < 0.73 ? pick(packs) : 0,
        hair: pick(hair),
        long: rand() < 0.38,
        shoes: pick([0xe6e0d5, 0x313237, 0xf9f8f0, 0x242d40]),
      })
    }
  }

  for (const record of paths) path(...record)
  for (const [x, z, u, v, delay, kind] of crossings) path(x, z, u, v, 2, delay, kind)
  // A different lane per athlete keeps overtaking predictable. These
  // share the existing walkers' skin, shadow and foreground slot budgets.
  for (let i = 0; i < 8; i++) {
    const lane = trackLane(i)
    const speed = 3.12 + rand() * 0.51
    actors.push({
      ...lane,
      runner: true,
      y: 0.072,
      riding: false,
      start: [0.91, 0.89, 0.29, 0.55, 0.925, 0.32, 0.13, 0.62][i],
      speed,
      cruise: speed,
      bias: 0,
      offset: rand() * TAU,
      size: 0.95 + rand() * 0.09,
      top: pick(tops),
      pants: pick(jeans),
      face: pick(faces),
      bag: 0,
      hair: pick(hair),
      long: i % 2 === 1,
      shoes: 0xf7f5ed,
      cohort: i,
    })
  }
  if (life) actors.push(...life.guests)
  const campusCounts = eastActors(actors, solid, rand, () => ({
    offset: rand() * TAU,
    size: 0.94 + rand() * 0.117,
    top: pick(tops),
    pants: pick(jeans),
    face: pick(faces),
    bag: rand() < 0.63 ? pick(packs) : 0,
    hair: pick(hair),
    long: rand() < 0.427,
    shoes: pick([0xfdfcfa, 0x2b302d, 0x857469]),
  }))
  const active = []
  let time = 0,
    originX,
    originZ,
    conditions
  const climate = () =>
    (weather?.rain?.value || 0) + 2 * (weather?.snow?.value || 0) + 4 * (weather?.midnight?.value || 0)
  function collect(destination, x, z, walking, st, preview) {
    destination.length = 0
    const light = weather?.midnight?.value || 0
    const period = campusPeriod(time, light)
    for (const actor of actors) {
      const reach = actor.runner ? 235 : (actor.guide?.reach ?? actor.len + 142)
      if (abs(actor.x - x) > reach || abs(actor.z - z) > reach) continue
      if (
        actor.runner &&
        (period === 'night' ||
          weather?.rain?.value ||
          weather?.snow?.value ||
          (period !== 'dusk' && actor.cohort >= 2))
      )
        continue
      if (actor.district) {
        const sports = actor.district === 'sports',
          dorm = actor.district === 'residence'
        const demand =
          light > 0.5
            ? dorm
              ? 0.32
              : 0.49
            : light > 0.01
              ? sports
                ? 1
                : dorm
                  ? 0.94
                  : 0.71
              : sports
                ? 0.69
                : 1
        if (actor.cohort > demand) continue
      }
      // A teleport or prewarm may draw a new district before its first tick.
      // Sample copies for that one draw, keeping the live coordinates intact.
      const a = preview ? { ...actor } : actor
      const nearby = a.activity
        ? life.advance(a, x, z, time, weather, walking)
        : advance(a, x, z, time, walking, st, solid, period)
      if (nearby) destination.push(a)
    }
    return destination
  }
  function sample(x, z, now, walking, st) {
    time = now
    originX = x
    originZ = z
    conditions = climate()
    return collect(active, x, z, walking, st, false)
  }
  function step(st, dt) {
    st.campusPeriod = campusPeriod(time + dt, weather?.midnight?.value || 0)
    return sample(st.x, st.z, time + dt, st.walking, st)
  }
  function view(x, z, walking, st) {
    if (x === originX && z === originZ && conditions === climate()) return active
    return collect([], x, z, walking, st, true)
  }
  return {
    actors,
    campusCounts,
    sample,
    step,
    view,
    get time() {
      return time
    },
  }
}
