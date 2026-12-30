import { clamp, lerp, deckY } from './shared/math.js'
const hypot = Math.hypot,
  sin = Math.sin,
  cos = Math.cos
export const stops = [
  ['南门 · 工大广场', 88, 16, '南门校名石、阶梯绿坡和高架台廊', -0.43],
  ['行政楼', 0, -72, '创新大道西侧，连廊与庭院交织', 0],
  ['团结湖', 1, -288, '向西看水面与图书馆，继续向北到勤奋广场', -0.12],
  ['勤奋广场', 2, -452, '创新大道东侧的圆纹广场', 0],
  ['图书馆', -141, -534, '馆藏与校史馆所在的深色方形建筑', -1.571],
  ['教学一号楼', 165, -534, '从知行大道北望教学一号楼', 1.57],
  ['工学一号馆', 98, -131, '工学馆沿求是路排列，注意上方连廊', 0],
  ['实验二号楼', 344, -365, '实验楼与研学二路', 1.57],
  ['东门', 462, -537, '沿环教东路进入教学科研区', -1.57],
  ['文化活动中心', -259.36, -689.2, '在挑战路向西看草坡和文化活动中心入口', -1.57],
  ['中心田径场', -530.05, -794.49, '沿环教北路看田径场和看台', -1.57],
  ['体育馆', -735.51, -808.05, '中心田径场西侧的运动建筑群', -1.57],
  ['板球场', -954, -617, '绕圆形场地行驶可见弧形看台', 0],
  ['东区生活区', -287, -861, '十一栋北面是小山坡，沿东苑二路向北可到东一食堂', -1.57],
  ['东一食堂', -120, -1148, '东苑宿舍北侧的学生食堂', -0.78],
  ['西区生活区', -1039, -1008, '西苑横路串起宿舍与西三、西四食堂', -1.57],
  ['西四食堂', -1295, -1008, '西区西门附近的食堂', -1.57],
  ['教学六号楼', -203, -753, '教学组团西北侧，环教北路南侧', 1.57],
  ['创新科技楼', 24, -749, '教学区北侧，临近大学城中环西路', 1.57],
]
export const delta = (a, b) => Math.atan2(sin(a - b), cos(a - b))
export const dist = (a, b) => hypot(a[0] - b[0], a[1] - b[1])
function inside(p, x, z) {
  let yes = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    let a = p[i],
      b = p[j]
    if (a[1] > z != b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) yes = !yes
  }
  return yes
}
function project(x, z, a, b) {
  let u = b[0] - a[0],
    v = b[1] - a[1]
  let t = clamp(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1), 0, 1)
  let X = a[0] + u * t,
    Z = a[1] + v * t
  return [X, Z, hypot(X - x, Z - z), t]
}
const key = (x, z) => Math.floor(x / 24) * 10000 + Math.floor(z / 24)
export class Solid {
  cells = new Map()
  add(x, z, u, v, o) {
    for (let i = Math.floor((x - 2) / 24); i <= Math.floor((u + 2) / 24); i++)
      for (let j = Math.floor((z - 2) / 24); j <= Math.floor((v + 2) / 24); j++) {
        const k = i * 10000 + j
        if (!this.cells.has(k)) this.cells.set(k, [])
        this.cells.get(k).push(o)
      }
  }
  rect(x, z, u, v, n) {
    this.add(x, z, u, v, { x, z, u, v, n })
  }
  tree(x, z, r) {
    this.add(x - r, z - r, x + r, z + r, { x, z, r, n: '树木' })
  }
  poly(sh, n) {
    let xs = sh.p.map((p) => p[0]),
      zs = sh.p.map((p) => p[1])
    const x = Math.min(...xs),
      z = Math.min(...zs),
      u = Math.max(...xs),
      v = Math.max(...zs)
    this.add(x, z, u, v, { x, z, u, v, sh, n })
  }
  at(x, z, r = 0.96, alt = 0) {
    // The covered part of the SYSU tunnel passes under ground-level
    // perimeter fencing and its cross-street. Its retaining walls are
    // height-aware and handled separately in vehicleBarrier.
    if (alt < -2.4 && z < -3000 && z > -3265 && x < -735 && x > -918) return null
    for (let o of this.cells.get(key(x, z)) || []) {
      if (o.r) {
        if ((o.x - x) ** 2 + (o.z - z) ** 2 < (r + o.r) ** 2) return o.n
        continue
      }
      if (o.x > x + r || o.z > z + r || o.u < x - r || o.v < z - r) continue
      if (!o.sh) return o.n
      if (o.n === '水岸' && alt > 0.2) continue
      const { p, holes } = o.sh
      if (inside(p, x, z) && !holes.some((h) => inside(h, x, z))) return o.n
      if (r > 0)
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i],
            b = p[j]
          if (
            (a[0] < x - r && b[0] < x - r) ||
            (a[0] > x + r && b[0] > x + r) ||
            (a[1] < z - r && b[1] < z - r) ||
            (a[1] > z + r && b[1] > z + r)
          )
            continue
          const u = b[0] - a[0],
            v = b[1] - a[1]
          const t = clamp(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1), 0, 1)
          if ((x - a[0] - t * u) ** 2 + (z - a[1] - t * v) ** 2 < r * r) return o.n
        }
    }
    return null
  }
  car(x, z, angle, alt = 0, occupied) {
    for (let s of [1.05, 0, -1.04]) {
      const X = x + sin(angle) * s,
        Z = z - cos(angle) * s
      let hit = this.at(X, Z, 0.94, alt) || (this.parked?.(X, Z, 0.94, alt, occupied) ? '停放车辆' : null)
      if (hit) return hit
    }
    return null
  }
}
export class Navigator {
  constructor(data) {
    this.nodes = []
    this.segs = []
    this.neighbors = new Map()
    const dict = new Map()
    const node = (p) => {
      const k = p.join()
      if (!dict.has(k)) {
        dict.set(k, this.nodes.length)
        this.nodes.push({ p, to: [] })
      }
      return dict.get(k)
    }
    const link = (a, b, r) => {
      let u = node(a),
        v = node(b),
        l = dist(a, b)
      if (l < 0.03) return
      let cost = l * (r.kind === 'service' ? 1 : r.kind === 'plaza' ? 1.01 : 1.36)
      this.nodes[u].to.push([v, cost])
      this.nodes[v].to.push([u, cost])
      let edge = { a, b, u, v, l, r }
      this.segs.push(edge)
      for (
        let x = Math.floor((Math.min(a[0], b[0]) - 14) / 24);
        x <= Math.floor((Math.max(a[0], b[0]) + 14) / 24);
        x++
      )
        for (
          let z = Math.floor((Math.min(a[1], b[1]) - 14) / 24);
          z <= Math.floor((Math.max(a[1], b[1]) + 14) / 24);
          z++
        ) {
          const k = x * 10000 + z
          if (!this.neighbors.has(k)) this.neighbors.set(k, [])
          this.neighbors.get(k).push(edge)
        }
    }
    for (let r of data.roads) {
      if (!r.main) continue
      for (let i = 1; i < r.p.length; i++) link(r.p[i - 1], r.p[i], r)
    }
    // A playable apron across the car-free plaza connects the opening camera to the mapped gate.
    let gate = { n: '工大广场', kind: 'plaza', w: 9, main: true }
    let start = [
      [0, 0],
      [0.04, 12],
      [8, 17],
      [45, 14],
      [73, 11.5],
      [81.6, 11.4],
      [84.36, 11.92],
      [86.45, 13.32],
      [87.65, 15.05],
      [88, 16],
      [90, 22],
    ]
    for (let i = 1; i < start.length; i++) link(start[i - 1], start[i], gate)
    this.targets = stops.map(([, x, z]) => this.near(x, z, 0, true))
  }
  near(x, z, alt = 0, wide = false) {
    let best = Infinity,
      e,
      point
    const nearby = this.neighbors.get(key(x, z))
    for (const seg of !wide && nearby ? nearby : this.segs) {
      let p = project(x, z, seg.a, seg.b),
        dh = Math.abs(alt - (seg.r.deck ? deckY(p[0]) : 0))
      const d = p[2] + dh * 2.5
      if (d < best) {
        best = d
        e = seg
        point = p
      }
    }
    return {
      point,
      edge: e,
      d: point[2],
      deck: e.r.deck,
      angle: Math.atan2(e.b[0] - e.a[0], e.a[1] - e.b[1]),
    }
  }
  find(start, end) {
    if (start !== this.lastStart) {
      this.lastStart = start
      const n = this.nodes.length,
        prev = new Int32Array(n).fill(-1),
        g = new Float64Array(n).fill(Infinity),
        q = new Set()
      for (let k of [start.edge.u, start.edge.v]) {
        g[k] = dist(this.nodes[k].p, start.point)
        q.add(k)
      }
      while (q.size) {
        let i = -1,
          score = Infinity
        for (let k of q) {
          if (g[k] < score) {
            score = g[k]
            i = k
          }
        }
        q.delete(i)
        for (let [k, len] of this.nodes[i].to)
          if (score + len < g[k]) {
            g[k] = score + len
            prev[k] = i
            q.add(k)
          }
      }
      this.search = { prev, g }
    }
    const { prev, g } = this.search
    const { u, v } = end.edge
    let k = g[u] + dist(this.nodes[u].p, end.point) < g[v] + dist(this.nodes[v].p, end.point) ? u : v
    if (!isFinite(g[k])) return null
    let points = [end.point.slice(0, 2)]
    if (start.edge !== end.edge)
      while (k !== -1) {
        points.push(this.nodes[k].p)
        k = prev[k]
      }
    points.push(start.point.slice(0, 2))
    let arr = points.reverse().filter((p, i, a) => !i || dist(p, a[i - 1]) > 0.02)
    return arr
  }
}
export function smoothRoute(input) {
  // Trim corners and sample quadratic steering arcs while keeping within a lane.
  let arr = [input[0]]
  for (let i = 1; i < input.length - 1; i++) {
    let a = input[i - 1],
      b = input[i],
      c = input[i + 1],
      n = dist(a, b),
      m = dist(b, c)
    if (n < 0.02 || m < 0.02) continue
    let radius = Math.min(5.5, 0.46 * n, 0.46 * m)
    let v = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]
    const l = v(b, a, radius / n),
      r = v(b, c, radius / m)
    for (let j = 0; j <= 6; j++) {
      let t = j / 6
      arr.push(v(v(l, b, t), v(b, r, t), t))
    }
  }
  if (input.length > 1) arr.push(input.at(-1))
  return arr
}
export class Route {
  constructor(arr, curve = true) {
    this.p = curve ? smoothRoute(arr) : arr
    this.s = [0]
    for (let i = 1; i < this.p.length; i++) this.s.push(this.s.at(-1) + dist(this.p[i], this.p[i - 1]))
    this.length = this.s.at(-1)
  }
  at(s) {
    let i = 1
    if (this.p.length === 1) return this.p[0]
    let j = this.p.length - 1
    while (i < j) {
      let mid = (i + j) >> 1
      if (this.s[mid] < s) i = mid + 1
      else j = mid
    }
    let a = this.p[i - 1],
      b = this.p[i],
      t = clamp((s - this.s[i - 1]) / (this.s[i] - this.s[i - 1] || 0.001), 0, 1)
    return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]
  }
  angle(s) {
    let a = this.at(s - 0.84),
      b = this.at(s + 0.84)
    return Math.atan2(b[0] - a[0], a[1] - b[1])
  }
  nearest(x, z) {
    let best = Infinity,
      s = 0
    for (let i = 1; i < this.p.length; i++) {
      let p = project(x, z, this.p[i - 1], this.p[i])
      if (p[2] < best) {
        s = lerp(this.s[i - 1], this.s[i], p[3])
        best = p[2]
      }
    }
    return [s, best]
  }
}

// Move from the centreline to the right-hand lane on wide, straight stretches.
// Ease toward the centre on narrow access roads, tight turns, and station stops.
export function laneRoute(path, solid) {
  const L = path.length
  if (L < 21) return path
  const n = Math.ceil(L / 2.2),
    p = []
  for (let i = 0; i <= n; i++) {
    const s = (L * i) / n,
      [x, z] = path.at(s),
      a = path.at(s - 8),
      b = path.at(s + 8)
    const [u, v] = [b[0] - a[0], b[1] - a[1]],
      mag = hypot(u, v)
    const curve = Math.min(1, Math.max(0, (mag - 12) / 3.9))
    const dist = Math.min(1, s / 15, (L - s) / 15)
    const factor = dist * dist * (3 - 2 * dist) * curve * curve * (3 - 2 * curve)
    const width =
      z > 0 && x > 3
        ? 0
        : (x > -11 && x < 11 && z > -520) || (Math.abs(z + 534) < 5 && x > -235)
          ? 2.35
          : 1.56
    const off = (width * factor) / Math.max(mag, 0.1)
    p.push([x - v * off, z + u * off])
  }
  const result = new Route(p, false)
  // Validate against actual curbs, buildings, trees and water before following it.
  for (let i = 0; i <= result.length; i += 0.92) {
    const [x, z] = result.at(i)
    if (solid.car(x, z, result.angle(i), Math.abs(z + 815) < 20 ? deckY(x) : 0)) return path
  }
  return result
}
