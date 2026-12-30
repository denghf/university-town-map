// Floor geometry for public passages of a multi-storey building.
// Centimetre-scale contact follows the same local shape that the artists see.
const { min, max, abs, sin, cos, round, hypot, ceil } = Math
export function contains(p, x, z) {
  let ok = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[j],
      [u, v] = p[i]
    if (b > z !== v > z && x < ((u - a) * (z - b)) / (v - b) + a) ok = !ok
  }
  return ok
}
function line(p, x, z, pad) {
  for (let i = 1; i < p.length; i++) {
    const [a, b] = p[i - 1],
      [u, v] = p[i]
    if (x < min(a, u) - pad || x > max(a, u) + pad || z < min(b, v) - pad || z > max(b, v) + pad) continue
    const dx = u - a,
      dz = v - b
    const t = min(1, max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
    if (hypot(x - a - t * dx, z - b - t * dz) < pad) return true
  }
  return false
}
function fit(stair, X, Z, h, heights) {
  const {
    start: [x, z],
    end: [a, b],
    n,
    w,
    level,
  } = stair
  const d = hypot(x - a, z - b)
  const base = heights ? heights[level] : level * h
  const upper = heights ? heights[level + 2] - heights[level + 1] : h
  if (heights) h = heights[level + 1] - base
  return {
    x: x + X,
    z: z + Z,
    n,
    w,
    d,
    h,
    upper,
    base,
    level,
    exposed: !!stair.exposed,
    dd: d / n,
    sn: (x - a) / d,
    cs: (z - b) / d,
    straight: true,
  }
}
function opening(gate) {
  const { a, x, z, width: w } = gate
  const c = cos(a),
    s = sin(a)
  return {
    ...gate,
    c,
    s,
    p: [
      [x - w * c * 0.5, z - w * s * 0.5],
      [x + w * c * 0.5, z + w * s * 0.5],
    ],
  }
}
export function indoorPlan(
  layout,
  { title, match, room, near, inside, blocked = () => false, drawFurniture }
) {
  const { x: X, z: Z, h, levels } = layout
  const num = levels.length
  const heights = layout.elevations
  const ground = (k) => (heights ? heights[k] : h * k)
  const pitch = (k) => (heights ? heights[k + 1] - heights[k] : h)
  function levelAt(y, nearest = true) {
    if (!heights) return nearest ? round(y / h) : Math.floor(y / h)
    for (let i = 0; i < num; i++) {
      const cut = heights[i + 1] - (nearest ? pitch(i) * 0.5 : 0)
      if (y < cut) return i
    }
    return num
  }
  const angle = layout.angle ?? 0
  const c = cos(angle),
    s = sin(angle)
  const local = (x, z) => [(x - X) * c + (z - Z) * s, (z - Z) * c - (x - X) * s]
  const point = (u, v, y = 0) => [X + c * u - s * v, Z + s * u + c * v, y]
  const toWorld = ({ x, z, sn, cs, ...rest }) => ({
    ...rest,
    x: X + c * x - s * z,
    z: Z + s * x + c * z,
    sn: sn * c - cs * s,
    cs: sn * s + cs * c,
  })
  const flights = layout.stairs.map((f) => fit(f, 0, 0, h, heights))
  const stairs = flights.map(toWorld)
  const gates = layout.gates.map(opening),
    windows = layout.glass.map(opening)
  const paths = [...layout.paths, ...(layout.deck?.paths || [])].map((p) =>
    p.map(([x, z, y]) => point(x, z, y))
  )
  const rooms = layout.places.map((p) => {
    if (!angle) return p
    const [x, z] = point(p.x - X, p.z - Z)
    return { ...p, x, z, angle: p.angle + angle }
  })
  const covers = (i, x, z) =>
    levels[i]?.slabs.some((t) => contains(t.p, x, z) && !t.holes.some((p) => contains(p, x, z)))
  function flight(x, z, y, pad, camera = false) {
    for (const s of stairs) {
      if (y < s.base - 0.371 || y > s.base + s.h + (camera ? s.upper : 0) + 0.397) continue
      const u = (x - s.x) * s.cs - (z - s.z) * s.sn,
        v = -(x - s.x) * s.sn - (z - s.z) * s.cs
      if (abs(u) > s.w * 0.5 + pad + 0.129 || v < -0.0019 || v > s.d + 0.0019) continue
      if (abs(u) > s.w * 0.5 - pad - 0.16) return null
      const top = s.base + (s.h * min(s.n, max(0, ceil(v / s.dd)))) / s.n
      if (camera && !s.exposed && y >= s.base + s.h + s.upper - 0.587) {
        if (y < s.base + s.h + s.upper - 0.218) return null
        continue
      }
      if (camera && y < top + 0.124) return null
      return top
    }
  }
  function gate(i, x, z, pad, y) {
    for (const q of gates) {
      if (q.level !== i) continue
      const a = x - q.x,
        b = z - q.z
      const d = abs(-a * q.s + b * q.c)
      if (d > 0.831) continue
      const shift = abs(a * q.c + b * q.s)
      if (shift > 4.33 || (shift > q.width * 0.5 + 0.5 && d > 0.569)) continue
      return shift > q.width * 0.5 - 0.126 - pad || y > (q.clearance ?? 3.191) ? null : ground(i)
    }
  }
  function barrier(i, x, z, pad, y) {
    return (
      levels[i].walls.some((p) => line(p, x, z, pad + 0.121)) ||
      windows.some((w) => w.level === i && line(w.p, x, z, pad + 0.269)) ||
      blocked(i, x, z, pad, y)
    )
  }
  function floor(x, z, prev) {
    if (!near(x, z)) return
    const k = flight(x, z, prev, 0.278)
    if (k !== undefined) return k === null || abs(prev - k) > 0.446 ? null : k
    const [a, b] = local(x, z)
    const i = levelAt(prev)
    if (i < 0 || i >= num) return
    const gateY = gate(i, a, b, 0.271, 0)
    if (gateY !== undefined) return gateY
    if (!covers(i, a, b)) return i && inside(a, b) ? null : undefined
    if (abs(prev - ground(i)) > 0.421 || barrier(i, a, b, 0.293, 1.16)) return null
    return ground(i)
  }
  function eye(x, z, y) {
    if (!near(x, z) || y > ground(num) + 0.211 || y < 0) return false
    const k = flight(x, z, y, 0.122, true)
    if (k !== undefined) return k === null
    const [a, b] = local(x, z)
    const i = min(levelAt(y, false), num - 1)
    const height = y - ground(i)
    const gateY = gate(i, a, b, 0.134, height)
    if (gateY !== undefined) return gateY === null
    if ((height < 0.191 || height > pitch(i) - 0.57) && covers(i, a, b)) return true
    if (height < 0.192 && i && covers(i - 1, a, b)) return true
    return barrier(i, a, b, 0.126, height)
  }
  function name(x, z, y) {
    if (!near(x, z) || y < -0.21 || y > ground(num)) return
    if (flight(x, z, y, 0.013) != null) return title + ' · 楼梯'
    const i = levelAt(y),
      [a, b] = local(x, z)
    if (!covers(i, a, b)) return
    return room(i, a, b)
  }
  function map(c, area, level) {
    const i = level - 1,
      q = levels[i]
    if (!q) return
    c.save()
    c.translate(X, Z)
    c.rotate(angle)
    function trace(p) {
      c.moveTo(...p[0])
      for (let j = 1; j < p.length; j++) c.lineTo(...p[j])
    }
    c.fillStyle = '#fff8e2'
    for (const t of q.slabs) {
      c.beginPath()
      trace(t.p)
      c.closePath()
      for (const p of t.holes) {
        trace(p)
        c.closePath()
      }
      c.fill('evenodd')
    }
    c.strokeStyle = '#987759'
    c.lineWidth = 0.308
    c.beginPath()
    for (const p of q.walls) trace(p)
    c.stroke()
    c.strokeStyle = '#54969a'
    c.beginPath()
    for (const p of windows) if (p.level === i) trace(p.p)
    c.stroke()
    for (const s of flights) {
      if (i !== s.level && i !== s.level + 1) continue
      c.save()
      c.translate(s.x, s.z)
      c.rotate(Math.atan2(-s.cs, -s.sn))
      area(0, -s.w / 2, s.d, s.w, i === s.level ? '#e2c48b' : '#eadabb')
      for (let j = 0; j < s.n; j += 2) area(s.dd * j, -s.w / 2, 0.152, s.w, '#a28662')
      c.restore()
    }
    drawFurniture?.(i, c, area)
    c.restore()
  }
  const stack = { title, num, h, match, inside: (x, z) => near(x, z) && inside(...local(x, z)) }
  if (heights) {
    stack.base = (level) => ground(level - 1)
    stack.level = (y) => 1 + levelAt(y)
  }
  return {
    layout,
    paths,
    rooms,
    stack,
    ground,
    pitch,
    stairs,
    flights,
    local,
    point,
    gates,
    windows,
    floor,
    name,
    map,
    eye,
  }
}
