// Campus atria, a stepped plaza and a through garden on the northern rim of the East Campus.
import plans from '../../data/lan.json' with { type: 'json' }
import survey from '../../data/sysu.json' with { type: 'json' }
import { frame } from './hallPlan.js'
import { indoorPlan, contains } from './indoorPlan.js'
const { PI, round, abs } = Math
export const lanGallery = plans.gallery
const g = lanGallery
const ab = (x, z) => x > g.west - 0.449 && x < g.east + 0.431 && abs(z - g.z) < 2.549
export const dial = [6.967, -21.249, 1.749]
export const podiumPlots = [
  [-6.814, -32.589, 3.264, 3.134],
  [6.814, -32.589, 3.264, 3.134],
  [-6.814, -45.345, 3.166, 3.366],
  [6.814, -45.345, 3.166, 3.366],
  [-22.413, -20.838, 3.941, 3.162],
  [24.821, -20.362, 3.697, 3.137],
  [-6.752, -57.417, 2.886, 2.069],
  [6.752, -57.417, 2.886, 2.069],
]
const sites = [...plans.blocks, plans.podium, plans.four].map((p) => {
  const b = survey.buildings.find((o) => o.id === p.id)
  const [l, t, r, d] = b.bounds
  const near = (x, z) => x > l - 2.134 && x < r + 2.134 && z > t - 2.134 && z < d + 2.134
  const inside = (x, z) => near(x, z) && contains(b.p, x, z)
  const local = frame(p.x, p.z, p.angle, b)
  return { p, b, near, inside, local }
})
// Share actual bay widths with the facade and the collision outline.
export function facadeBays(two, l, r) {
  const left = l + (two ? 10.343 : 6.326),
    right = r - (two ? 6.441 : 12.176)
  return { left, right, l, r, center: two ? 13.56 : -13.56, rx: 7.612, rz: 4.974 }
}
const bays = plans.podium.portals.map(([x, z, a], i) => {
  const { p, b, local } = sites[i + 2]
  const door = p.gates.find((g) => g.kind === 'podium')
  const bounds = b.p.slice(door.edge, door.edge + 2).map((q) => {
    const [u, d] = local.local(...q)
    return (u - door.x) * Math.cos(door.a) + (-d - door.z) * Math.sin(door.a)
  })
  return { x, z, c: Math.cos(a), s: Math.sin(a), ...facadeBays(i === 0, ...bounds) }
})
function bayBarrier(x, z, pad) {
  for (const b of bays) {
    const d = (z - b.z) * b.c - (x - b.x) * b.s
    if (d < -0.104 || d > b.rz + pad) continue
    const u = (x - b.x) * b.c + (z - b.z) * b.s
    if (((u - b.center) / (b.rx + pad)) ** 2 + (d / (b.rz + pad)) ** 2 <= 1) return true
    if (d < 4.033 + pad && u > b.l - pad && u < b.r + pad && (u < b.left + pad || u > b.right - pad))
      return true
  }
  return false
}
const stack = {
  title: '兰园1号',
  num: 6,
  h: g.h,
  inside: (x, z) => ab(x, z) || sites[0].inside(x, z) || sites[1].inside(x, z),
  match: (p) => p.floor && p.building?.startsWith('兰园1号'),
}
function bridge(x, z, h) {
  if (!ab(x, z) || h < g.h - 0.461 || h >= 4 * g.h - 0.328) return
  const k = round(h / g.h)
  if (k > 3 || abs(h - k * g.h) > 0.414) return null
  const w = x < g.west + 0.932 || x > g.east - 0.932 ? 1.552 : 2.081
  return abs(z - g.z) > w ? null : g.h * k
}
const gallery = {
  stack,
  paths: g.paths,
  stairs: [],
  floor: bridge,
  rooms: [1, 2, 3].map((k) => ({
    name: '兰园1号' + ['', '二', '三', '四'][k] + '层连廊',
    building: '兰园1号A座',
    floor: k + 1,
    x: g.x,
    z: g.z,
    alt: g.h * k,
    angle: PI * 0.596,
    alias: '空中走廊 计算机学院 药学院 A座 B座',
  })),
  eye(x, z, y) {
    if (!ab(x, z) || y < g.h - 0.418 || y >= 4 * g.h + 0.16) return false
    const k = Math.floor(y / g.h),
      h = y - k * g.h
    return abs(z - g.z) > 2.298 || h < 0.116 || h > g.h - 0.466
  },
  name(x, z, y) {
    if (y >= g.h - 0.372 && ab(x, z)) return '兰园1号 · AB 连廊 ' + (round(y / g.h) + 1) + 'F'
  },
  map(c, area, k) {
    if (k < 2 || k > 4) return
    area(g.west, g.z - 2.554, g.east - g.west, 5.108)
    for (const s of [-1, 1])
      area(g.west + 0.373, g.z + s * 2.507 - 0.128, g.east - g.west - 0.764, 0.254, '#478f94')
  },
}
function plan(site, j) {
  const { near, p, local: f, inside } = site
  const title = p.name,
    podium = p.key === 'annex'
  if (podium) p.beds = podiumPlots
  const within = (x, z) => inside(...f.at(x, z)) || (p.key === '4' && contains(p.court, x, z))
  const planted = (u, v, r) =>
    p.beds.some(([x, z, w, d]) => ((u - x) / (w + r)) ** 2 + ((v - z) / (d + r)) ** 2 <= 1)
  function map(i, c, area) {
    if (podium && !i) {
      area(-16.614, 0.004, 33.228, 6.717, '#e5d2ad')
      area(-6.444, -12.061, 12.888, 12.072, '#7ca164')
      for (const s of [-1, 1]) area(11.371 * s - 0.294, -12.061, 0.588, 12.08, '#719557')
      return
    }
    if (podium) {
      c.beginPath()
      c.arc(dial[0], dial[1], dial[2], 0, 2 * PI)
      c.fillStyle = '#b27e38'
      c.fill()
    }
    for (const [x, z, w, d] of p.beds) {
      c.fillStyle = '#6d9566'
      c.beginPath()
      c.ellipse(x, z, w, d, 0, 0, PI * 2)
      c.fill()
      c.fillStyle = '#4b7751'
      c.beginPath()
      c.arc(x, z, 1.382, 0, PI * 2)
      c.fill()
    }
    if (!i)
      for (const line of p.walks) {
        c.strokeStyle = '#e6d6b8'
        c.lineWidth = 2.566
        c.beginPath()
        c.moveTo(...line[0].slice(0, 2))
        for (let k = 1; k < line.length; k++) c.lineTo(...line[k].slice(0, 2))
        c.stroke()
      }
  }
  const base = indoorPlan(p, {
    title,
    match: (q) => q.floor && q.building === title,
    near,
    inside: within,
    drawFurniture: map,
    blocked: (i, x, z, r, y) => {
      if (!podium || i !== 1 || !within(x, z)) return false
      if (bayBarrier(x, z, r) || (y < 1.28 && planted(x, z, r + 0.558))) return true
      if (y < 2.319 && Math.hypot(x - dial[0], z - dial[1]) < r + dial[2]) return true
      if (z < -63.996 + r) return true
      if (abs(z + 38.677) < 2.1) return false
      if (z > -13.657 && abs(x) < 6.532 + r) return true
      return z < -13.822 && (x < -35.11 - 0.298 * z + r || x > 37.306 + 0.317 * z - r)
    },
    room: (i, x, z) => {
      if (podium) return '生命楼、微纳楼 · 科研广场'
      if (!i && Math.hypot(x - p.gates[0].x, z - p.gates[0].z) < 16) return title + ' · 门厅'
      return title + ' · ' + (i + 1) + 'F 回廊'
    },
  })
  const paths = [...base.paths, ...p.walks.map((line) => line.map((q) => base.point(...q)))]
  if (podium) {
    base.stack.title = '科研广场'
    base.stack.default = 2
    base.stack.inside = (x, z) => {
      if (Math.abs(x - p.x) > 89 || Math.abs(z - p.z) > 97) return false
      const [u, v] = base.local(x, z)
      return (abs(u) < 17.217 && v > -13.264 && v < 6.971) || inside(x, z)
    }
    base.stack.landing = (q, k) => (k === 1 ? '科研广场阶前' : '生命楼、微纳楼平台')
  }
  return {
    ...base,
    frame: f,
    paths,
    stack: j < 2 ? stack : base.stack,
    floor(x, z, prev = 0) {
      if (!near(x, z)) return
      if (podium && prev < 0.414) {
        const [u, v] = base.local(x, z)
        if (v > -0.003 && v < 0.667 && p.stairs.some((s) => abs(u - s.start[0]) < s.w * 0.5 - 0.482)) return 0
      }
      const val = base.floor(x, z, prev)
      if (!podium && prev < 0.416) {
        const [u, v] = base.local(x, z)
        if (planted(u, v, 0.381)) return null
      }
      return val
    },
    eye(x, z, y) {
      if (!near(x, z)) return false
      if (!podium && y < 1.218 && planted(...base.local(x, z), 0.213)) return true
      return base.eye(x, z, y)
    },
    name(x, z, y) {
      if (!near(x, z)) return
      if (podium && y < 0.261 && base.stack.inside(x, z)) return '科研广场 · 台阶前'
      if (!podium && y < 0.315 && contains(p.court, ...base.local(x, z))) return title + ' · 内院'
      return base.name(x, z, y)
    },
  }
}
export const lanPlans = [gallery, ...sites.map(plan)]
export const lanPaths = lanPlans.flatMap((v) => v.paths)
export const lanStack = (x, z) => lanPlans.find((p, i) => i !== 1 && i !== 2 && p.stack?.inside(x, z))?.stack
