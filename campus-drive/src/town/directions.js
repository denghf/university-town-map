import raw from '../../data/routes.json' with { type: 'json' }
import { delta } from '../navigation.js'
import { distance, meters } from './points.js'

// Static links were screened in the game against the same town, building and
// bridge geometry. Arc flags are driving, walking, skywalk and short connector.
const [coords, edges] = raw
const n = coords.length
const { sqrt, hypot, atan2, abs, min, max, PI } = Math
let starts,
  targets,
  types,
  weights,
  modes,
  seen,
  cost,
  prior,
  stamp = 0
function index() {
  if (starts) return
  starts = new Uint32Array(n + 1)
  modes = new Uint8Array(n)
  for (const [a, b, t] of edges) {
    starts[a + 1]++
    starts[b + 1]++
    modes[a] |= t
    modes[b] |= t
  }
  for (let i = 1; i <= n; i++) starts[i] += starts[i - 1]
  const ptr = starts.slice(),
    count = ptr[n]
  targets = new Uint32Array(count)
  types = new Uint8Array(count)
  weights = new Float32Array(count)
  seen = new Uint32Array(n)
  cost = new Float64Array(n)
  prior = new Int32Array(n)
  const add = (a, b, t, w) => {
    const j = ptr[a]++
    targets[j] = b
    types[j] = t
    weights[j] = w
  }
  for (const [a, b, t] of edges) {
    // Avoid taking a shortcut through the library and its closed stacks
    // when the actual destination is on the opposite side of the campus.
    const [x, z] = coords[a]
    const library = t & 16 && x > -5351 && x < -4444 && z > -37206 && z < -36360
    const w = metric(a, b) * (library ? 1.85 : t & 8 ? 1.23 : 1)
    add(a, b, t, w)
    add(b, a, t, w)
  }
}
const metric = (i, j) => {
  const p = coords[i],
    q = coords[j]
  return sqrt((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2) * 0.1
}
function nearest(point, mask) {
  const x = point.x * 10,
    z = point.z * 10,
    y = (point.alt || 0) * 10
  let best = Infinity,
    id = -1
  for (let i = 0; i < n; i++) {
    if (!(modes[i] & mask)) continue
    const p = coords[i],
      dx = x - p[0],
      dz = z - p[1],
      dy = y - p[2]
    const d = dx * dx + dz * dz + 16 * dy * dy
    if (d < best) {
      best = d
      id = i
    }
  }
  return id
}
// A* with a binary min-heap. Stale queue entries do not reopen a vertex.
export function lineBetween(start, end, onFoot = false) {
  index()
  const mask = onFoot ? 2 : 1
  const from = nearest(start, mask),
    to = nearest(end, mask)
  if (from < 0 || to < 0) return []
  stamp++
  const heap = []
  function push(item) {
    let i = heap.length
    while (i > 0) {
      const p = (i - 1) >> 1
      if (heap[p][1] <= item[1]) break
      heap[i] = heap[p]
      i = p
    }
    heap[i] = item
  }
  function pop() {
    const q = heap[0],
      last = heap.pop()
    if (heap.length) {
      let i = 0
      while (i * 2 + 1 < heap.length) {
        let j = 2 * i + 1
        if (j + 1 < heap.length && heap[j + 1][1] < heap[j][1]) j++
        if (heap[j][1] >= last[1]) break
        heap[i] = heap[j]
        i = j
      }
      heap[i] = last
    }
    return q
  }
  seen[from] = stamp
  prior[from] = -1
  cost[from] = 0
  push([from, metric(from, to), 0])
  while (heap.length) {
    const [a, , total] = pop()
    if (total !== cost[a]) continue
    if (a === to) break
    for (let k = starts[a]; k < starts[a + 1]; k++) {
      const t = types[k]
      if (!(t & mask)) continue
      const b = targets[k],
        d = total + weights[k] * (onFoot && t & 1 ? 1.16 : 1)
      if (seen[b] === stamp && d >= cost[b]) continue
      seen[b] = stamp
      cost[b] = d
      prior[b] = a
      push([b, d + metric(b, to), d])
    }
  }
  if (seen[to] !== stamp) return []
  const out = []
  for (let i = to; i !== -1; i = prior[i]) out.push(coords[i].map((u) => u * 0.1))
  return out.reverse()
}

const gap = (u, v) => hypot(u[0] - v[0], u[1] - v[1])
const bearing = (a, b) => atan2(b[0] - a[0], a[1] - b[1])
function along(line, d) {
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i],
      len = gap(a, b)
    if (d < len) return [a[0] + ((b[0] - a[0]) * d) / len, a[1] + ((b[1] - a[1]) * d) / len]
    d -= len
  }
  return line.at(-1)
}

export function guidance(s, resolve) {
  let line = [],
    last = -1e5,
    goal = null,
    mode,
    endpoint
  function stop() {
    line = []
    goal = null
    endpoint = null
  }
  function update(p, now) {
    if (!p) {
      stop()
      return null
    }
    const travel = s.flight ? 'air' : s.walking ? 'foot' : 'car'
    const changed = goal !== p || mode !== travel
    if (changed) {
      goal = p
      mode = travel
      line = []
      endpoint = mode === 'air' ? p : resolve(p, s.walking) || p
    }
    if (!s.flight && (changed || now - last > 340)) {
      last = now
      line = lineBetween(s, endpoint, s.walking)
    }
    const straight = distance(s, endpoint),
      here = [s.x, s.z, s.alt],
      end = line.at(-1)
    const nearby = end && gap(end, here) < (s.walking ? 6 : 14) && gap(end, [endpoint.x, endpoint.z]) < 45
    const indoor = s.walking && (p.inner || p.hill)
    const reached = indoor
      ? Math.abs((endpoint.alt || 0) - s.alt) < 0.32 &&
        straight < (p.discussion ? 1.38 : p.code ? 1.96 : 3.32)
      : straight < (s.flight ? 52 : s.walking ? 6 : 12) || nearby
    const path = s.flight ? [here, [p.x, p.z]] : line
    let detail = meters(straight),
      remaining = straight,
      turn = 0
    if (path.length > 1) {
      const next = along(path, s.walking ? (s.inBuilding ? 2.61 : 7) : max(14, min(47, abs(s.speed) * 1.67)))
      turn = delta(bearing(here, next), s.angle)
      remaining = gap(here, path[0])
      for (let i = 1; i < path.length; i++) remaining += gap(path[i - 1], path[i])
      const arrow = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][(Math.round((turn * 4) / PI) + 8) % 8]
      detail = arrow + '　' + meters(remaining)
    } else if (!reached) detail = '附近　' + meters(straight)
    if (s.walking && p.floor && !reached) {
      const dy = endpoint.alt - s.alt
      if (Math.abs(dy) > 0.62)
        detail += (dy > 0 ? '　上楼至 ' : '　下楼至 ') + (p.floorLabel || p.floor + ' 层')
    }
    if (reached && (p.inner || p.hill || p.outdoor) && travel === 'car')
      return { path, detail: '停车后下车步行', turn, reached: false, remaining, endpoint }
    return { path, detail, turn, reached, remaining, endpoint }
  }
  return { update, stop }
}
