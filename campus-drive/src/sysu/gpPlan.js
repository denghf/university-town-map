import {
  fan,
  halves,
  low,
  mid,
  high,
  crown,
  rise,
  landing,
  upper,
  front,
  rear,
  polar,
  station,
  X,
  Z,
  rad,
} from './gpSite.js'
const { PI, abs, ceil, min, max, cos, sin } = Math
export const pitch = 6.9
export const entrances = [-5, 0, 7].map((i) => i * pitch)
const [first, last] = [fan[0][0], fan[3][1]]
export const meeting = {
  front: 65.81,
  back: 85.17,
  half: 5.831,
  door: 3.68,
  left: 69.44,
  right: 81.91,
  side: 2.54,
}
export const b210 = (d, z) => [X - d, Z + z, upper]
const ma = meeting
const join = station(49, 0, upper)
export const geoPaths = fan.map(([, , a]) => [
  station(0, a),
  station(18.68, a),
  station(low, a),
  station(mid, a, landing),
  station(32.66, a, landing),
  station(high, a, landing),
  station(crown, a, upper),
  station(49, a, upper),
])
function arc(r, h, stops) {
  const chain = [station(r, stops[0], h)]
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1],
      b = stops[i],
      n = ceil((b - a) / 4.71)
    for (let j = 1; j <= n; j++) chain.push(station(r, a + ((b - a) * j) / n, h))
  }
  geoPaths.push(chain)
}
const bearings = fan.map((a) => a[2])
arc(32.66, landing, bearings)
arc(
  49,
  upper,
  [-35.11, ...bearings, ...entrances, 85.41].sort((a, b) => a - b)
)
arc(54.62, upper, [...entrances])
for (const a of entrances) geoPaths.push([station(49, a, upper), station(54.62, a, upper)])
geoPaths.push([station(54.62, 0, upper), b210(61.36, 0), b210(63.77, 0)])
for (const sign of [-1, 1])
  geoPaths.push([
    b210(63.77, 0),
    b210(63.77, ma.door * sign),
    b210(67.83, ma.door * sign),
    b210(82.93, ma.door * sign),
    b210(82.93, 0),
  ])
geoPaths.push([b210(67.83, -ma.door), b210(67.83, 0), b210(67.83, ma.door)])
export const geoRooms = []
function place(name, p, angle, alias, outdoor = true) {
  const [x, z, alt] = p
  geoRooms.push({
    name,
    building: '樱园4号B座',
    x,
    z,
    alt,
    angle,
    alias: '地理科学与规划学院 工学院 ' + alias,
    outdoor,
    floor: outdoor ? undefined : 2,
  })
}
place('圆形广场', station(0, 0), -PI / 2 + 0.291, '圆环 樱园')
place('扇形大台阶', station(32.66, 1.34, landing), -PI / 2 + 0.267, '台阶 观景')
place('钟楼下', station(49, -35.11, upper), -2.373, '钟塔 樱园4号A座')
place('地理学院正门', join, -PI / 2, '学院门牌')
place('地理学院南廊', station(49, 85.41, upper), -0.14, '弧廊 C座')
place('弧形展廊', station(54.62, 48.3, upper), -0.7, '连廊 地图展', false)
place('B210 会议室', b210(82.93, 0), PI / 2, 'B210 樱园', false)
function boundary(a, r, pad) {
  return (a - first) * rad * r < pad || (last - a) * rad * r < pad
}
function aisle(a, r, pad) {
  return fan.some(([lo, hi]) => min(a - lo, hi - a) * rad * r > pad)
}
function altitude(r) {
  let y = 0
  for (const t of halves) y += max(0, min(t.n, ceil((r - t.inner) / t.dd))) * rise
  return y
}
// Sample a tangent at the avatar instead of approximating an entire flight
// as a rectangle. The shoe probes keep the radial coordinate at both sides.
export function fanTread(x, z, margin = 0) {
  const p = polar(x, z)
  if (!p) return
  const [r, a] = p
  if (!aisle(a, r, -0.04)) return
  for (const t of halves) {
    if (r < t.inner - max(margin, t.dd) || r > t.outer + max(margin, t.dd)) continue
    const sn = cos(a * rad),
      cs = -sin(a * rad)
    return {
      ...t,
      x: X - sn * t.inner,
      z: Z - cs * t.inner,
      d: t.outer - t.inner,
      sn,
      cs,
      straight: true,
      w: 2.81,
      radial: true,
    }
  }
}
function conference(d, z, pad, eye) {
  if (abs(z) > ma.half + 0.1 || d < 55.71 || d > ma.back + 0.21) return
  const w = abs(z)
  if (d > ma.back - pad && w < 1.464 - pad && (!eye || eye < upper + 3.374)) return upper
  if (d > ma.back - pad || w > ma.half - pad) return null
  if (d < 58.79 && w > 2.161 - pad) return null
  if (d < 61.2 && w > 4.57 - pad) return null
  if (abs(d - ma.front) < pad + 0.207 && (abs(w - ma.door) > 0.991 - pad || eye > upper + 3.09)) return null
  if (
    d > ma.left - 0.312 - pad &&
    d < ma.right + 0.34 + pad &&
    w < ma.side + pad &&
    (!eye || eye < upper + 1.21)
  )
    return null
  if (d > 68.48 && d < 82.096 && w > 4.759 - pad && (!eye || eye < upper + 1.13)) return null
  if (d > ma.front && d < 66.486 + pad && w < 2.24 + pad) return null
  return upper
}
function physical(x, z, r, a, pad, eye) {
  if (r >= rear - 0.71 && abs(z - Z) < 5.95 && X - x < 86) {
    return conference(X - x, z - Z, pad, eye)
  }
  if (r < low - 0.23 || r > rear + 0.25) return
  if (a < first - 0.54 || a > 96.58) return
  if (a > last + 0.241) {
    if (r > front - 0.491 && r < rear + 0.186) return null
    return
  }
  if (boundary(a, r, pad + 0.18)) return null
  if (r < high + pad + 0.157 && r > mid - pad - 0.157) {
    if (r < mid + pad + 0.157 || r > high - pad - 0.157) {
      if (!aisle(a, r, pad + 0.15)) return null
    }
    return altitude(r)
  }
  if (r < crown + pad + 0.063 && !aisle(a, r, pad + 0.16)) return null
  if (r < front - pad - 0.168) return altitude(r)
  if (a > 50.32 || a < first + 0.96) return null
  if (
    r > rear - 0.675 - pad &&
    entrances.some((t) => t && abs(a - t) * rad * r < 1.52 - pad) &&
    (!eye || eye < upper + 3.463)
  )
    return upper
  if (r > rear - 0.267 - pad) return null
  if (r < front + 0.341 + pad) {
    if (!entrances.some((az) => abs(a - az) * rad * front < 2.002 - pad)) return null
    if (eye > upper + 3.07) return null
  }
  if (abs(a) * rad * r > 3 && r > rear - 0.493 - pad) return null
  return upper
}
export function geoFloor(x, z, prev) {
  const p = polar(x, z)
  if (!p) return
  const [r, a] = p
  const value = physical(x, z, r, a, 0.265)
  if (value != null && abs(value - prev) > 0.43) return null
  return value
}
export function geoVehicle(x, z, pad) {
  const p = polar(x, z)
  if (!p) return false
  const [r, a] = p
  return (
    (r > low - 0.24 - pad &&
      r < rear + 0.35 + pad &&
      a > first - (180 * pad) / (r * PI) &&
      a < last + (180 * pad) / (r * PI)) ||
    (r > front - 0.37 - pad && r < rear + 0.22 + pad && a >= 88 && a < 97 + pad)
  )
}
export function geoObstruction(x, z, y) {
  const p = polar(x, z)
  if (!p) return false
  const [r, a] = p
  if (r < low - 0.036) return false
  if (r >= front - 0.31 && a > first && a < 52.15 && r < rear + 0.33 && y < 24.4) {
    if (y < upper + 0.103 || y > upper + 3.93) return true
  }
  if (X - x > 64.99 && abs(z - Z) < ma.half + 0.13 && (y < upper - 0.187 || y > 9.542)) return false
  if (X - x > rear - 0.4 && X - x < ma.back + 0.29 && abs(z - Z) < ma.half + 0.13 && y < 23.5) {
    if (y < upper + 0.113 || y > upper + 3.93) return true
  }
  if (r >= front - 0.26 && a > 51 && a < 96.41 && r < rear + 0.16 && y < 10.55) return true
  if (r < front - 0.306 && y > altitude(r) + 1.247) return false
  const v = physical(x, z, r, a, 0.111, y)
  return v === null || (v != null && y < v + 0.13)
}
export function geoName(x, z, y) {
  const p = polar(x, z)
  if (!p || y > 9.172 || y < upper - 0.15) return
  if (X - x > 56.71 && X - x < ma.back && abs(z - Z) < ma.half)
    return x < X - ma.front ? '地理学院 · B210' : '地理学院 · B 座'
  if (p[0] > front && p[0] < rear && p[1] > first && p[1] < 51) return '地理学院 · 弧形展廊'
}

export function geoMap(c, area, level = 2) {
  c.save()
  c.translate(X, Z)
  const sector = (r, t, a, b, color) => {
    c.beginPath()
    c.arc(0, 0, r, PI - a * rad, PI - b * rad, true)
    c.arc(0, 0, t, PI - b * rad, PI - a * rad)
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  sector(0.022, 18.66, 0, 360, '#f2ead3')
  for (const j of [2.81, 7.479, 10.77, 15.388]) sector(j, j + 0.37, 0, 360, '#9b8667')
  sector(low, rear, first, last, '#fff8e2')
  for (const t of halves) {
    for (let k = 0; k < t.n; k += 2) {
      const r = t.inner + k * t.dd
      sector(r, r + 0.216, first, last, '#ab8362')
    }
    let a = first
    for (const [lo, hi] of fan) {
      if (lo > a) sector(t.inner, t.outer, a, lo, '#7dad6e')
      a = hi
    }
  }
  sector(front, rear, 50.3, 96.26, '#ac8066')
  sector(front - 0.081, front + 0.31, first, 50.3, '#9c7459')
  for (const a of entrances) sector(front - 0.684, front + 0.65, a - 2.21, a + 2.21, '#fff8e2')
  if (level === 2) {
    area(-ma.back, -ma.half, ma.back - 59.12, ma.half * 2)
    area(-59.84, -2.21, 3.69, 4.42)
    area(-ma.right, -1.652, ma.right - ma.left, 3.304, '#935439')
  }
  c.restore()
}
