// Test-only throttle and steering controller. Production has no autopilot.
import { browse } from './browser.mjs'
import { wings } from '../src/sysu/xiaoPlan.js'
import { poolVenue } from '../src/sysu/trainingPlan.js'
import { arenaVenue } from '../src/sysu/arenaPlan.js'
import { residencePaths } from '../src/sysu/residencePlan.js'
import { servicePaths } from '../src/sysu/servicePlan.js'
import { lanPaths } from '../src/sysu/lanPlan.js'
import { businessVenue } from '../src/sysu/businessPlan.js'
import { dockLinks } from '../src/sysu/landingPlan.js'
import { southVenue } from '../src/sysu/southPlan.js'
import { ecoVenue } from '../src/sysu/greenPlan.js'
import { westPaths } from '../src/sysu/westPlan.js'
import { envPaths } from '../src/sysu/environmentPlan.js'
import { geoWing } from '../src/sysu/geoWingPlan.js'
import { geoAPaths } from '../src/sysu/geoLecturePlan.js'
import { geoPaths } from '../src/sysu/gpPlan.js'
import { pressPaths } from '../src/sysu/mediaPlan.js'
import { lawPaths } from '../src/sysu/lawPlan.js'
import { northWing } from '../src/sysu/northWingPlan.js'
import { faculties } from '../src/sysu/northPlan.js'
import { superCourt } from '../src/sysu/researchPlan.js'
import { riverVenue } from '../src/sysu/riverPlan.js'
import { computingVenue } from '../src/sysu/computingPlan.js'
import { civicVenue } from '../src/sysu/civicPlan.js'
import { libraryPaths } from '../src/sysu/libraryLayout.js'
import { rooms } from '../src/sysu/rooms.js'
import { lineBetween } from '../src/town/directions.js'
import { hill } from '../src/sysu/relief.js'
import { survey, channel, across, cross, gateX, gateZ, piers } from '../src/sysu/geo.js'
import fs from 'node:fs'
const rides = []
function route(id, a, b, walk = false) {
  const points = lineBetween({ x: a[0], z: a[1] }, { x: b[0], z: b[1] }, walk)
  rides.push({ id, points, walk })
}
route('north-library', [-515, -4177], [-489, -3754])
route('library-north', [-489, -3754], [-515, -4177])
route('north-residence', [-515, -4177], [-551, -2845])
route('north-engineering', [-515, -4177], [-1105, -3406])
route('north-gdut', [-515, -4177], [88, 16])
route('gdut-north', [88, 16], [-515, -4177])
route('north-stadium', [-515, -4177], [-370, -3538])
for (const [id, start, end] of [
  ['west-ring', [-895, -3176], across(87, -7.3)],
  ['living-ring', [-826, -3095], across(-81, 7.6)],
  ['via-underpass', [-873.6, -3227], [-750, -3033]],
]) {
  route(id, start, end)
  route(id + '-return', end, start)
}
for (const sign of [-1, 1]) {
  for (const [side, x] of [
    ['west', -312.15],
    ['east', -292.35],
  ]) {
    const lane = [
      [x, -4162.61],
      [x, -4063.71],
    ]
    rides.push({ id: 'lan5-' + side + sign, points: sign > 0 ? lane : lane.reverse() })
  }
  const court = [superCourt.at(0, 12.42), superCourt.at(0, 2.25)]
  rides.push({ id: 'nscc' + sign, points: sign > 0 ? court : court.reverse(), walk: true })
  rides.push({
    id: 'ring' + sign,
    points: Array.from({ length: 35 }, (_, i) => across((i - 17) * 6 * sign, -7.9 * sign)),
  })
  const ramps = Array.from({ length: 41 }, (_, i) => channel(-sign * 2.55, cross.lo + i * 4))
  if (sign < 0) ramps.reverse()
  rides.push({ id: 'tunnel' + sign, points: ramps })
  rides.push({ id: 'foot-tunnel' + sign, points: ramps.map((p) => [...p]), walk: true })
  for (const [id, through, walk] of [
    [
      'under-environment',
      [
        [-1011.72, -3671.47],
        [-1002.18, -3671.29],
        [-992.41, -3667.87],
      ],
      false,
    ],
    [
      'under-AB',
      [
        [-1018.86, -3614.42],
        [-1007.35, -3615.36],
        [-1002.34, -3616.46],
        [-996.3, -3615.866],
      ],
      false,
    ],
    [
      'under-BC',
      [
        [-1075.08, -3579.19],
        [-1052.71, -3578.97],
        [-1046.44, -3578.79],
      ],
      false,
    ],
    [
      'living-gate',
      [
        [-858.8, -3126.63],
        [-845.94, -3113.03],
        [-830.34, -3096.49],
      ],
      false,
    ],
    [
      'west-gate',
      [
        [-894, -3175.3],
        [-880.65, -3161.38],
        [-871.51, -3151.85],
      ],
      false,
    ],
    [
      'beigang-gate',
      [
        [-558, -2976.82],
        [-548.1, -2979.82],
        [-537.54, -2978.74],
        [-533.02, -2980.91],
        [-526, -2990.23],
      ],
      false,
    ],
    [
      'mingde-gate',
      [
        [-620.19, -3276.35],
        [-622.36, -3300.52],
        [-624.21, -3306.39],
      ],
      true,
    ],
    [
      'gym-gate',
      [
        [-541.6, -3423.63],
        [-541.6, -3406.49],
        [-541.59, -3402],
        [-548, -3390],
      ],
      true,
    ],
  ])
    rides.push({ id: id + sign, points: sign === 1 ? through : through.reverse(), walk })
  const p = [[-575.9, -3399.24], ...survey.skywalk, [-612, -3305.45]]
  rides.push({ id: 'footbridge' + sign, points: sign === 1 ? p : p.reverse(), walk: true })
}
rides.push({
  id: 'library-lobby',
  points: [
    [-498, -3745],
    [-498, -3721.5],
    [-489.72, -3721.5],
    [-489.72, -3701.1],
  ],
  walk: true,
})
rides.push({
  id: 'library-exit',
  points: [
    [-489.72, -3701.1, 4.68],
    [-489.72, -3721.5],
    [-481.4, -3721.5],
    [-481.4, -3745],
  ],
  walk: true,
})
// Each of the five openings connects the plaza to the campus.
for (let i = 1; i < piers.length; i++) {
  const x = gateX + (piers[i - 1] + piers[i]) * 0.5
  const points = [
    [x, gateZ - 16, 0],
    [x, gateZ + 16, 0],
  ]
  rides.push(
    { id: 'paifang-' + i, points, walk: true },
    { id: 'paifang-exit-' + i, points: points.toReversed(), walk: true }
  )
}
for (const d of [-1, 1])
  rides.push({
    id: 'paifang-cross-' + d,
    points: [
      [gateX - 15 * d, gateZ, 0],
      [gateX + 15 * d, gateZ, 0],
    ],
    walk: true,
  })
const hall = [
  [-489.88, -3566],
  [-489.88, -3529],
  [-485, -3525],
  [-485, -3509],
  [-489.88, -3504.9, 5.04],
]
const pools = poolVenue.paths[0]
  .slice(0, 4)
  .concat(
    poolVenue.paths[9].slice(0, 1),
    poolVenue.paths[12].slice(1, 2),
    poolVenue.paths[14].slice(1),
    poolVenue.paths[16].slice(1)
  )
for (const [id, path] of [
  ['main-court', hall],
  ['poolside', pools],
]) {
  rides.push(
    { id, points: path, walk: true },
    { id: id + '-exit', points: path.slice().reverse(), walk: true }
  )
}
route('walk-north-library', [-490.7, -4184], [-498, -3745], true)
route('walk-gdut-north', [88, 16], [-490.7, -4184], true)
route('walk-north-residence', [-490.7, -4184], [-551, -2845], true)
const summits = survey.woods.map(({ name, x, z, h }) => ({ name, x, z, alt: h }))
for (const q of [...rooms, ...summits]) {
  const points = lineBetween({ x: -490.69, z: -4184 }, q, true)
  if (
    !points.length ||
    Math.hypot(points.at(-1)[0] - q.x, points.at(-1)[1] - q.z, points.at(-1)[2] - q.alt) > 0.15
  )
    throw Error(q.name + ' disconnected')
  rides.push(
    { id: 'walk-in-' + q.name, points, walk: true },
    { id: 'walk-out-' + q.name, points: points.slice().reverse(), walk: true }
  )
}
for (const [from, to] of [
  ['信管 B202 会议室', 'D座4楼弧窗'],
  ['信管 A104 讲学厅', '政务阅览厅'],
  ['D114 讲学厅', '北学院楼3楼空中连廊'],
  ['C401 研究生工作室', '东校园沙盘'],
  ['B204 会议室', 'A208 专业绘图室'],
  ['C202 研究生工作室', 'B210 会议室'],
  ['C305 报告厅', 'D509 室'],
  ['C305 报告厅', 'A101 模拟法庭'],
  ['法学院4楼东廊', '计算机南楼4楼东廊'],
  ['超算中心大堂', '兰园5号B座门厅'],
  ['光电展示厅', '超算二楼展廊'],
  ['兰园1号A座四层回廊', '兰园1号B座二层回廊'],
  ['兰园2号广场门厅', '兰园3号七层回廊'],
  ['兰园4号东翼窗廊', '兰园4号西翼窗廊'],
  ['兰园4号中庭', '兰园4号二楼回廊'],
  ['B103 讲学厅', '北楼 C 座楼梯口'],
  ['北楼 A 座空廊', '北楼 BC 连廊'],
  ['北楼 A 座门廊', '环科连廊'],
]) {
  const points = lineBetween(...[from, to].map((n) => rooms.find((p) => p.name === n)), true)
  if (!points.length || !points.some((p) => p[2] > 4.5)) throw Error('unreachable ' + from + ' → ' + to)
  rides.push(
    { id: 'bridge-' + from + '→' + to, points, walk: true },
    { id: 'bridge-return-' + from + '→' + to, points: points.slice().reverse(), walk: true }
  )
}
for (const q of faculties) {
  const [a, b] = rooms.filter((p) => p.name === q.short + '大堂' || p.name === q.room)
  const points = lineBetween(a, b, true)
  const len = points.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0)
  if (
    !points.length ||
    !points.some((p) => {
      const [a, b] = q.local(...p)
      return Math.abs(a - 6.37) < 0.3 && Math.abs(b - 20.82) < 0.3
    }) ||
    !points.some((p) => {
      const [a, b] = q.local(...p)
      return Math.abs(a - q.door) < 0.3 && Math.abs(b - q.depth) < 0.3
    })
  )
    throw Error('Courtyard shortcut is broken ' + q.short + ' ' + len)
  rides.push(
    { id: 'court-' + q.short, points, walk: true },
    { id: 'court-return-' + q.short, points: points.slice().reverse(), walk: true }
  )
}
for (const [id, points] of [
  ...survey.walks
    .filter((q) => q.hill != null)
    .map((q, i) => ['woods-' + i, q.p.map(([x, z]) => [x, z, hill(x, z)])]),
  ...northWing.paths.map((points, i) => ['north-hall-' + i, points]),
  ...survey.walks.filter((q) => q.stone).map((q) => ['grove-' + q.name, q.p]),
  ...dockLinks.map((points, i) => ['quay-' + i, points]),
  ...riverVenue.paths.map((points, i) => ['river-' + i, points]),
  ...computingVenue.paths.map((points, i) => ['computing-' + i, points]),
  ...civicVenue.paths.map((points, i) => ['admin-' + i, points]),
  ...libraryPaths.map((points, i) => ['library-floor-' + i, points]),
  ...wings.paths.map((points, i) => ['chemistry-' + i, points]),
  ...poolVenue.paths.map((points, i) => ['training-' + i, points]),
  ...arenaVenue.paths.map((points, i) => ['arena-' + i, points]),
  ...residencePaths.map((points, i) => ['residence-' + i, points]),
  ...servicePaths.map((points, i) => ['services-' + i, points]),
  ...lanPaths.map((points, i) => ['lan-' + i, points]),
  ...businessVenue.paths.map((points, i) => ['business-' + i, points]),
  ...southVenue.paths.map((points, i) => ['south-passage-' + i, points]),
  ...ecoVenue.paths.map((points, i) => ['environment-' + i, points]),
  ...westPaths.map((points, i) => ['covered-passage-' + i, points]),
  ...envPaths.map((points, i) => ['env-talk-' + i, points]),
  ...geoWing.paths.map((points, i) => ['geo-wing-' + i, points]),
  ...geoAPaths.map((points, i) => ['geo-talk-' + i, points]),
  ...geoPaths.map((points, i) => ['west-fan-' + i, points]),
  ['theatre-side', pressPaths[2]],
  ['theatre-stairs', pressPaths[3]],
  ['media-meeting', pressPaths[4]],
  ['media-forum', pressPaths[5]],
  ['law-side', lawPaths[1]],
]) {
  rides.push({ id, points, walk: true }, { id: id + '-return', points: points.slice().reverse(), walk: true })
}
export function simulate({ id, points: p, walk: foot }) {
  const { game, s, walk, ui } = window.qa
  const { hypot, abs, sin, cos, atan, atan2, max, min, sqrt } = Math
  const trim = (x, a, b) => max(a, min(b, x))
  const angle = (a, b) => atan2(b[0] - a[0], a[1] - b[1])
  const arc = (a) => atan2(sin(a), cos(a))
  const dist = (a, b) => hypot(b[0] - a[0], b[1] - a[1])
  const here = () => [s.x, s.z]
  // A landing may project directly over the ground floor. Require the
  // actual walkable height as well as the map position for route nodes.
  const sameStorey = () => !foot || p.at(-1)?.[2] == null || Math.abs(s.alt - p.at(-1)[2]) < 0.241
  if (!p.length) throw Error('empty path ' + id)
  const axis = s.driveInput
  ui.clear()
  if (foot && !s.walking) walk.park(true)
  else if (!foot && s.walking) walk.ride(s.base)
  walk.idle()
  // Each walking scenario starts with the SUV at its normal spawn, not
  // wherever an unrelated test just performed an emergency stop.
  if (foot) Object.assign(s.base, { x: -514.91, z: -4177.2, angle: Math.PI, alt: 0 })
  let i = 1,
    peak = 0,
    offset = 0,
    stuck = 0,
    last = 0,
    blocks = 0
  const d = [0]
  for (let k = 1; k < p.length; k++) d.push(d[k - 1] + dist(p[k - 1], p[k]))
  const len = d.at(-1)
  const pt = (k) => {
    let j = i
    while (j < p.length - 1 && d[j] < k) j++
    const u = p[j - 1],
      v = p[j],
      t = trim((k - d[j - 1]) / (d[j] - d[j - 1] || 1), 0, 1)
    return [u[0] + t * (v[0] - u[0]), u[1] + t * (v[1] - u[1])]
  }
  const a = angle(p[0], pt(5))
  Object.assign(s, { x: p[0][0], z: p[0][1], alt: p[0][2] || 0, angle: a, body: a })
  game.refresh()
  let t = 0,
    progress = 0,
    lowest = s.alt
  const trace = []
  for (; t < Math.max(1800, len * 100); t++) {
    const cur = here()
    let best = 1e7
    for (let j = i; j < p.length && d[j - 1] < progress + 14; j++) {
      const u = p[j - 1],
        v = p[j],
        dx = v[0] - u[0],
        dz = v[1] - u[1]
      const q = trim(((cur[0] - u[0]) * dx + (cur[1] - u[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1)
      const r = hypot(cur[0] - u[0] - q * dx, cur[1] - u[1] - q * dz)
      if (r < best) {
        best = r
        i = j
        progress = d[j - 1] + q * (d[j] - d[j - 1])
      }
    }
    offset = max(offset, best)
    peak = max(peak, s.alt)
    lowest = min(lowest, s.alt)
    if (progress > len - (foot ? 0.57 : 2.38) && sameStorey() && dist(cur, p.at(-1)) < (foot ? 0.27 : 2.13))
      break
    if (t % 30 === 0) trace.push([s.x, s.z, s.alt, s.speed, s.angle, i].map((v) => +v.toFixed(2)))
    if (best > 15 || stuck > 155) break
    if (progress > last + 0.25) {
      stuck = 0
      last = progress
    } else stuck++
    if (foot) {
      const v = pt(progress + (s.alt > 0.16 ? 0.37 : 0.8))
      s.angle = angle(cur, v)
      game.keys.add('KeyW')
      if (len > 180 && s.alt < 0.1) game.keys.add('ShiftLeft')
      else game.keys.delete('ShiftLeft')
      walk.tick(1 / 60)
    } else {
      const L = s.chassis.profile?.L || 2.62
      const V = abs(s.speed)
      const r = max(4.1, min(12.4, 3.4 + V * 0.75))
      const target = pt(progress + r)
      const steer = atan((2 * L * sin(arc(angle(cur, target) - s.angle))) / max(2, dist(cur, target)))
      const limit = min(
        s.chassis.profile?.lock || 0.52,
        atan((L * (8 + 0.012 * min(400, V * V))) / (V * V + 1.16))
      )
      axis.steer = trim((1.05 * steer) / limit, -1, 1)
      let speed = 12.2
      for (const ahead of [0, 3, 6, 11, 17, 25]) {
        const center = progress + ahead
        if (center + 4 >= len) continue
        const turn = abs(arc(angle(pt(center + 4), pt(center + 8)) - angle(pt(center), pt(center + 4))))
        speed = min(speed, sqrt(12 / (turn + 0.05) + max(0, ahead - 1) * 7))
      }
      speed = min(speed, sqrt(max(4, len - progress) * 3.7))
      axis.gas = trim((speed - V) * 0.65, 0, 1)
      axis.brake = trim((V - speed) * 0.52, 0, 1)
      game.tick(1 / 60)
      if (V > 0.4 && s.speed === 0) {
        blocks++
        if (blocks > 2) break
      }
    }
  }
  const rem = dist(here(), p.at(-1)),
    ok =
      progress > len - (foot ? 0.59 : 2.44) &&
      sameStorey() &&
      rem < (foot ? 0.29 : 2.2) &&
      (!id.includes('tunnel') || (lowest < -5.1 && Math.abs(s.alt) < 0.1))
  const at = game.free.at(s.x + 1.18 * sin(s.angle), s.z - 1.18 * cos(s.angle), 1, s.alt)
  ui.clear()
  return {
    id,
    ok,
    len: Math.round(len),
    progress: Math.round(progress),
    rem: +rem.toFixed(2),
    peak: +peak.toFixed(2),
    lowest: +lowest.toFixed(2),
    offset: +offset.toFixed(2),
    final: [s.x, s.z, s.alt].map((v) => +v.toFixed(3)),
    at,
    blocks,
    t,
    stuck,
    trace,
    next: p.slice(max(0, i - 2), i + 4),
  }
}
if (process.argv[1].endsWith('journeys.mjs')) {
  const filter = process.argv.slice(2),
    report = []
  await browse({ width: 1120, height: 685 }, async ({ page }) => {
    await page.evaluate(() => qa.runtime.stop())
    for (const q of rides) {
      if (
        filter.length &&
        !filter.some((s) => (s.endsWith('*') ? q.id.startsWith(s.slice(0, -1)) : s === q.id))
      )
        continue
      const r = await page.evaluate(simulate, q)
      report.push(r)
      console.log(
        r.ok ? '✓' : '×',
        r.id,
        r.progress + '/' + r.len,
        'peak',
        r.peak,
        'maxDeviation',
        r.offset,
        r.ok ? '' : [r.final, r.at, r.blocks]
      )
    }
  })
  if (!report.length) throw Error('No route matched ' + filter.join(', '))
  fs.writeFileSync('.cache/journeys.json', JSON.stringify(report))
  if (report.some((r) => !r.ok)) process.exitCode = 1
}
