// Share the map objects populated by buildWorld. No mesh queries or GPU reads.
import map from '../../data/map.json' with { type: 'json' }
import sports from '../../data/sports.json' with { type: 'json' }
import { aquatic, arena, survey, crossing, cross, eastRoom } from '../sysu/geo.js'
import { roofExposure } from '../sysu/cover.js'
import { gateShelter } from '../gateClimate.js'

const { abs, cos, floor, hypot, max, min, sin } = Math
const clamp = (v) => max(0, min(1, v))
function fade(value) {
  const v = clamp(value)
  return v * v * (3 - 2 * v)
}
const cell = (v) => floor(v / 40)
const key = (x, z) => x * 65536 + z
let local

// Index the final tree positions on first use, after the lake banks are planted.
// A shoreline segment can span more than one cell, including the island banks.
function index() {
  const bins = new Map()
  function bin(i, j) {
    const k = key(i, j)
    if (!bins.has(k)) bins.set(k, { trees: [], banks: [] })
    return bins.get(k)
  }
  for (const tree of map.treeDetail?.sites || map.trees) bin(cell(tree[0]), cell(tree[1])).trees.push(tree)
  for (const water of [...map.shore, ...survey.water]) {
    for (const loop of [water.p, ...water.holes]) {
      let [x, z] = loop.at(-1)
      for (const [u, v] of loop) {
        const dx = u - x,
          dz = v - z,
          size = dx * dx + dz * dz
        if (size) {
          const edge = { x, z, dx, dz, size }
          for (let i = cell(min(x, u)); i <= cell(max(x, u)); i++)
            for (let j = cell(min(z, v)); j <= cell(max(z, v)); j++) bin(i, j).banks.push(edge)
        }
        x = u
        z = v
      }
    }
  }
  const places = []
  function place(p, kind, reach) {
    const xs = p.map((a) => a[0]),
      zs = p.map((a) => a[1])
    const x0 = min(...xs),
      x1 = max(...xs),
      z0 = min(...zs),
      z1 = max(...zs)
    places.push({ kind, reach, x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: (x1 - x0) / 2, d: (z1 - z0) / 2 })
  }
  for (const b of map.buildings) {
    if (/食堂|饭堂/.test(b.name)) place(b.p, 'canteen', 40)
    else if (b.type === 'dormitory') place(b.p, 'dorm', 25)
    else if (/教学|大教室/.test(b.name)) place(b.p, 'classroom', 36)
  }
  for (const q of survey.buildings) {
    if (q.kind === 'dorm') place(q.p, 'dorm', 25)
    else if (q.kind === 'dining') place(q.p, 'canteen', 39)
    else if (q.kind === 'class' && q.name) place(q.p, 'classroom', 31)
  }
  for (const q of survey.tracks) place(q.p, 'field', 38)
  for (const b of [...sports, ...survey.courts]) {
    if (b.sport === 'basketball') place(b.p, 'court', 36)
    else if (/soccer|athletics|tennis/.test(b.sport) || /体育馆/.test(b.name)) place(b.p, 'field', 40)
  }
  return { bins, places }
}

// Same single-channel mask as weather.openAir. On dry days the windscreen
// exposure alone is always 1. Keep the deck separate from the underpass.
function cover(s) {
  const mask = map.weather?.cover?.value?.image?.data
  return 1 - roofExposure(mask, s.x, s.z, s.alt)
}

// Follow the pedestrian simulation, including the period held on entering a
// room. Like indoorLife, let an explicit lighting change override that period.
// These are mix weights, not a second clock or a count of rendered people.
const arrival = { canteen: 0.5, dorm: 0.47, classroom: 0.54, court: 0.38, field: 0.38 }
const lesson = { canteen: 0.32, dorm: 0.33, classroom: 0.14, court: 0.23, field: 0.22 }
const dismissal = { canteen: 0.58, dorm: 0.5, classroom: 0.88, court: 0.62, field: 0.56 }
const lunch = { canteen: 1, dorm: 0.56, classroom: 0.28, court: 0.48, field: 0.45 }
const dusk = { canteen: 0.76, dorm: 0.83, classroom: 0.26, court: 1, field: 0.95 }
const night = { canteen: 0.14, dorm: 0.25, classroom: 0.06, court: 0.04, field: 0.04 }
function schedule(s) {
  if (s.hour === 2) return night
  if (s.hour === 1) return dusk
  if (s.campusPeriod === 'lunch') return lunch
  if (s.campusPeriod === 'dismissal') return dismissal
  if (s.campusPeriod === 'class') return lesson
  return arrival
}

// One mixer per audio graph. Crossfade only the timetable, before applying
// distance and occlusion. Short effects and continuous layers share the mix.
// Do not catch up in a single tick on returning from a suspended page.
export function createCampusListener() {
  const levels = { ...arrival }
  let previous
  return (t, s, speed, weather) => {
    const target = schedule(s)
    const dt = previous === undefined ? 0 : min(0.1, max(0, t - previous))
    const amount = previous === undefined ? 1 : -Math.expm1(-dt / 0.5)
    previous = t
    for (const kind in levels) levels[kind] += amount * (target[kind] - levels[kind])
    return campusAcoustics(s, speed, weather, levels)
  }
}

export function campusAcoustics(s, speed, weather, levels = schedule(s)) {
  const bearing = (s.angle || 0) + (s.yaw || 0)
  const a = cos(bearing),
    b = sin(bearing)
  const scene = {
    roof: 0,
    tunnel: 0,
    sky: 1,
    outside: 0,
    shade: 0,
    water: 0,
    waterPan: 0,
    treePan: 0,
    kind: '',
    activity: 0,
    pan: 0,
  }
  if (s.flight) return scene
  const inner = eastRoom(s.x, s.z, s.alt)
  const deck = inner?.startsWith('综合训练馆') && s.alt > 0.09
  const terrace = inner?.includes('体育馆 · 南阶梯') && s.z > arena.z + 40.411
  if (s.room || (inner && !deck && !terrace)) {
    scene.roof = 1
    scene.kind =
      s.room?.kind ||
      (/体育馆|综合训练馆/.test(inner) ? 'court' : /餐厅|食堂/.test(inner) ? 'canteen' : 'classroom')
    scene.sky = 0
    scene.activity = (levels[scene.kind] || 0) * (/图书馆/.test(inner) ? 0.17 : 0.67)
    scene.pan = 0.32 * b
    return scene
  }
  const { x, z } = s
  const pan = (dx, dz) => (0.84 * (dx * a + dz * b)) / max(2, hypot(dx, dz))
  scene.tunnel = (s.alt || 0) < 0.8 ? fade(min((12.5 - abs(z + 815)) / 5, (12 - abs(x + 259)) / 4)) : 0
  if (z < -2600 && s.alt < -1.6) {
    const [u, v] = crossing(x, z)
    scene.tunnel = fade(min((8 - abs(u)) / 2, (v - cross.north + 4) / 8, (cross.south - v + 4) / 8))
  }
  scene.roof = max(scene.tunnel, gateShelter(s), cover(s), 1 - (s.exposureToRain ?? 1))
  scene.sky = 1 - scene.roof
  const open = s.walking || s.cam !== 1
  scene.outside = clamp((21 - speed) / 15) * (open ? 1 : 0.21)
  if (!scene.outside) return scene
  local ||= index()
  let bank = deck && s.alt > aquatic.high - 0.15 ? 14 * 14 : 32 * 32,
    canopy = 0,
    lean = 0
  for (let i = cell(x) - 1; i <= cell(x) + 1; i++) {
    for (let j = cell(z) - 1; j <= cell(z) + 1; j++) {
      const bin = local.bins.get(key(i, j))
      if (!bin) continue
      for (const [u, v] of bin.trees) {
        const dx = u - x,
          dz = v - z,
          d = dx * dx + dz * dz
        if (d >= 16 * 16) continue
        const w = (1 - d / 256) ** 3
        canopy += w
        lean += w * pan(dx, dz)
      }
      for (const edge of bin.banks) {
        const u = edge.x - x,
          v = edge.z - z
        const f = clamp(-(u * edge.dx + v * edge.dz) / edge.size)
        const dx = u + f * edge.dx,
          dz = v + f * edge.dz,
          d = dx * dx + dz * dz
        if (d >= bank) continue
        bank = d
        scene.waterPan = pan(dx, dz)
      }
    }
  }
  scene.water = fade((32 - Math.sqrt(bank)) / 29)
  scene.shade = 1 - Math.exp(-0.76 * canopy)
  scene.treePan = lean / max(1, canopy)
  const crowd = scene.outside * (1 - 0.84 * scene.roof)
  const wet = weather === 1 || weather === 2
  let total = 0
  for (const p of local.places) {
    const dx = p.x - x,
      dz = p.z - z
    if (abs(dx) > p.w + p.reach || abs(dz) > p.d + p.reach) continue
    const d = hypot(max(0, abs(dx) - p.w), max(0, abs(dz) - p.d))
    const sports = p.kind === 'court' || p.kind === 'field'
    const level = crowd * fade(1 - d / p.reach) * levels[p.kind] * (wet ? (sports ? 0.06 : 0.58) : 1)
    scene.pan += level * pan(dx, dz)
    total += level
    if (level > scene.activity) {
      scene.activity = level
      scene.kind = p.kind
    }
  }
  scene.pan /= max(0.05, total)
  return scene
}
