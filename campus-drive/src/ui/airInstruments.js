import { channelMap } from '../regionMap.js'
import { survey } from '../sysu/geo.js'
// LH-07 moving map. The campus chart is rasterised once on the CPU.
// Only a small screen texture is uploaded, at a lower rate than the PFD.
import * as T from 'three'
import campus from '../../data/map.json'
import { pads } from '../flight/routes.js'
import { clamp } from '../shared/math.js'

const { PI, sin, cos, atan2, hypot, abs, min, max, round } = Math
const W = 320,
  H = 216,
  X = W / 2,
  Y = 120,
  TAU = 2 * PI
const white = '#f3fcff',
  cyan = '#7bddfb',
  mint = '#70ffc6',
  amber = '#ffd562',
  plum = '#ff77ec',
  black = '#08161e'
const modes = {
  land: '进近',
  manual: '停机坪',
  depart: '起飞',
  park: '停机',
}
function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
function polygon(g, p) {
  g.moveTo(...p[0])
  for (let i = 1; i < p.length; i++) g.lineTo(...p[i])
}
function ring(g, x, y, r, line, width, fill) {
  g.beginPath()
  g.arc(x, y, r, 0, TAU)
  if (fill) {
    g.fillStyle = fill
    g.fill()
  }
  g.strokeStyle = line
  g.lineWidth = width
  g.stroke()
}
function caption(g, label, x, y, size, color, align = 'center', width = 150) {
  g.font = 'bold ' + size + 'px Arial,"PingFang SC","Microsoft YaHei",sans-serif'
  g.textBaseline = 'middle'
  g.textAlign = align
  g.fillStyle = color
  g.fillText(label, x, y, width)
}
function track(g, x, y, u, v, color, width) {
  g.strokeStyle = color
  g.lineWidth = width
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(u, v)
  g.stroke()
}
function chart() {
  const c = canvas(2464, 2520),
    g = c.getContext('2d', { alpha: false })
  g.fillStyle = '#25453f'
  g.fillRect(0, 0, c.width, c.height)
  // Campus coordinates are metres east and south. One chart pixel is 2.5 m.
  g.scale(0.4, 0.4)
  g.translate(3760, 4890)
  channelMap(g, true)
  const area = (b, col) => {
    g.fillStyle = col
    g.beginPath()
    polygon(g, b.p)
    g.closePath()
    for (const hole of b.holes || []) {
      polygon(g, hole)
      g.closePath()
    }
    g.fill('evenodd')
  }
  for (const q of survey.tracks) area(q, '#9a5c47')
  for (const q of survey.courts) area(q, '#447e78')
  for (const q of survey.walks) {
    g.beginPath()
    polygon(g, q.p)
    g.lineWidth = 2.8
    g.strokeStyle = '#4d766b'
    g.stroke()
  }
  for (const q of survey.asphalt) area(q, '#8a9fa8')
  for (const b of survey.buildings)
    area(b, b.kind === 'link' ? '#547679' : b.floors > 6 ? '#b89d76' : '#77858a')
  for (const lake of campus.shore) area(lake, '#0e7098')
  for (const r of campus.roads) {
    g.beginPath()
    polygon(g, r.p)
    g.lineWidth = r.main ? 10 : 4
    g.strokeStyle = r.main ? '#97abb3' : '#577974'
    g.stroke()
  }
  for (const b of campus.buildings)
    for (const p of b.base) area(p, b.levels >= 9 ? '#b79c76' : b.levels >= 6 ? '#83868a' : '#607077')
  return c
}
function aircraft(g, x, y) {
  // Fixed nose-up aircraft symbol. Separate track vector includes drift.
  g.save()
  g.translate(x, y)
  g.beginPath()
  polygon(g, [
    [0, -18],
    [4, -6],
    [21, 2],
    [21, 7],
    [3, 4],
    [2, 14],
    [8, 18],
    [8, 20],
    [-8, 20],
    [-8, 18],
    [-2, 14],
    [-3, 4],
    [-21, 7],
    [-21, 2],
    [-4, -6],
  ])
  g.closePath()
  g.strokeStyle = black
  g.lineWidth = 6
  g.stroke()
  g.fillStyle = amber
  g.fill()
  g.restore()
}
function north(g, angle) {
  g.save()
  g.translate(28, 66)
  g.rotate(-angle)
  ring(g, 0, 0, 19, '#a2c6ca', 2, '#0a202aa6')
  g.fillStyle = white
  g.beginPath()
  polygon(g, [
    [0, -20],
    [9, 7],
    [0, 2],
    [-9, 7],
  ])
  g.fill()
  g.restore()
  caption(g, 'N', 28, 100, 23, white)
}
function terrain(g, tile, st, point, range) {
  const { x, z, angle, flight: f } = st,
    C = cos(angle),
    S = sin(angle)
  const scale = clamp(0.71 - st.alt * 0.0029 - st.speed * 0.004, 0.22, 0.66)
  g.fillStyle = '#25453f'
  g.fillRect(0, 0, W, H)
  g.save()
  g.translate(X, Y)
  g.rotate(-angle)
  g.scale(scale, scale)
  g.translate(-x, -z)
  g.drawImage(tile, -3760, -4890, 6160, 6300)
  g.restore()
  // Show the live goal, or the nearest helipad when flying manually.
  const px = (u, v) => X + scale * ((u - x) * C + (v - z) * S)
  const py = (u, v) => Y + scale * ((v - z) * C - (u - x) * S)
  const dx = px(point.x, point.z) - X,
    dy = py(point.x, point.z) - Y
  const color = f.goal ? plum : mint
  if (range > 12) {
    if (!f.goal) g.setLineDash([7, 7])
    track(g, X, Y, X + dx, Y + dy, black, 9)
    track(g, X, Y, X + dx, Y + dy, color, 5)
    g.setLineDash([])
  }
  for (const pad of pads) {
    const u = px(pad.x, pad.z),
      v = py(pad.x, pad.z)
    if (u < 0 || u > W || v < 25 || v > 192 || hypot(u - X, v - Y) < 29) continue
    ring(g, u, v, 14, mint, 3, black)
    caption(g, 'H', u, v + 1, 22, mint)
  }
  if ((f.goal || st.destination) && f.mode !== 'land' && range * scale > 24) {
    const u = X + dx,
      v = Y + dy
    g.beginPath()
    polygon(g, [
      [u, v - 12],
      [u + 12, v],
      [u, v + 12],
      [u - 12, v],
    ])
    g.closePath()
    g.strokeStyle = plum
    g.lineWidth = 5
    g.stroke()
  }
  if (range > 5) {
    // The edge cue remains in view even for a destination behind the tail.
    const t = min(143 / max(1, abs(dx)), (dy < 0 ? 67 : 44) / max(1, abs(dy)))
    if (t < 1) {
      g.save()
      g.translate(X + dx * t, Y + dy * t)
      g.rotate(atan2(dx, -dy))
      g.beginPath()
      polygon(g, [
        [0, -12],
        [13, 11],
        [0, 5],
        [-13, 11],
      ])
      g.closePath()
      g.strokeStyle = black
      g.lineWidth = 4
      g.stroke()
      g.fillStyle = color
      g.fill()
      g.restore()
    }
  }
  if (st.speed > 2.5)
    track(g, X, Y, X + 2.1 * scale * (f.vx * C + f.vz * S), Y + 2.1 * scale * (f.vz * C - f.vx * S), cyan, 4)
  aircraft(g, X, Y)
  north(g, angle)
  const length = scale * 100
  track(g, 307 - length, 166, 307, 166, white, 3)
  for (const u of [307 - length, 307]) track(g, u, 161, u, 170, white, 3)
  caption(g, '100 m', 310, 147, 21, white, 'right')
}
function approach(g, st, pad, d) {
  const f = st.flight,
    a = st.angle,
    dx = pad.x - st.x,
    dz = pad.z - st.z
  const k = clamp(46 / max(0.1, d), 2, 15)
  const x = X + k * (cos(a) * dx + sin(a) * dz),
    y = 108 + k * (cos(a) * dz - sin(a) * dx)
  g.fillStyle = '#102935'
  g.fillRect(0, 0, W, H)
  for (let i = -4; i <= 4; i++) {
    track(g, X + i * 34, 0, X + i * 34, H, '#24505b', 2)
    track(g, 0, 108 + i * 34, W, 108 + i * 34, '#24505b', 2)
  }
  const color = d < 0.65 ? mint : amber
  g.save()
  g.translate(x, y)
  g.rotate(pad.angle - a)
  ring(g, 0, 0, 47, color, 4, '#152933cf')
  for (const s of [-1, 1]) track(g, s * 22, -32, s * 22, 32, color, 7)
  track(g, -22, 0, 22, 0, color, 6)
  g.beginPath()
  polygon(g, [
    [0, -60],
    [10, -47],
    [-10, -47],
  ])
  g.fillStyle = color
  g.fill()
  g.restore()
  track(g, X - 73, 108, X + 73, 108, '#f4faff78', 2)
  track(g, X, 42, X, 175, '#f4faff78', 2)
  aircraft(g, X, 108)
  // Local height and vertical speed are more useful than bearing on final.
  caption(g, st.alt.toFixed(st.alt < 10 ? 1 : 0) + ' m', 8, 95, 28, white, 'left', 89)
  caption(g, '高度', 8, 127, 21, cyan, 'left')
  caption(
    g,
    (f.vy > 0.05 ? '+' : '') + f.vy.toFixed(1),
    312,
    95,
    28,
    f.vy < -3 && st.alt < 5 ? amber : white,
    'right',
    80
  )
  caption(g, 'm/s', 312, 127, 23, cyan, 'right')
}
function draw(g, tile, st) {
  const f = st.flight,
    point = (f.mode === 'land' && f.pad) || f.goal || st.destination || f.near || pads[0]
  const d = hypot(point.x - st.x, point.z - st.z)
  const landing = (f.mode === 'land' && d < 18) || f.mode === 'park'
  if (landing) approach(g, st, point, d)
  else terrain(g, tile, st, point, d)
  const bearing = ((round((atan2(point.x - st.x, st.z - point.z) * 180) / PI) % 360) + 360) % 360
  const distance = d < 10 ? d.toFixed(1) + ' m' : d >= 1000 ? (d / 1000).toFixed(2) + ' km' : round(d) + ' m'
  g.fillStyle = black
  g.fillRect(0, 0, W, 39)
  g.fillRect(0, 177, W, 39)
  caption(g, point.name?.split(' ·')[0] || '航点', 9, 21, 29, white, 'left', 184)
  caption(g, distance, 311, 21, 29, f.goal ? plum : mint, 'right', 114)
  if (landing) {
    const yaw = (point.angle ?? st.angle) - st.angle
    const error = (atan2(sin(yaw), cos(yaw)) * 180) / PI
    caption(
      g,
      f.mode === 'park' ? '已着陆' : d < 0.65 ? '对准' : '落点',
      9,
      198,
      25,
      d < 0.65 ? mint : amber,
      'left'
    )
    caption(g, 'Δ ' + (d < 0.1 ? '0.0' : d.toFixed(1)) + ' m', 165, 198, 25, white)
    caption(
      g,
      (abs(error) < 1 ? '' : error > 0 ? '→ ' : '← ') + round(abs(error)) + '°',
      311,
      198,
      26,
      cyan,
      'right'
    )
  } else {
    const avoid = !f.ground && f.future > f.altTarget + 1
    const target = round(max(f.altTarget || 0, f.ground ? 0 : f.future || 0))
    caption(
      g,
      avoid ? '避障' : st.destination && !f.goal ? '目的地' : modes[f.mode] || '手动',
      8,
      198,
      24,
      avoid ? amber : mint,
      'left',
      83
    )
    if (d > 1) caption(g, String(bearing).padStart(3, '0') + '°', 146, 198, 27, f.goal ? plum : mint)
    caption(g, '↕ ' + target + ' m', 311, 198, 25, cyan, 'right', 112)
  }
}
export function airInstruments(parent) {
  const small = matchMedia('(pointer:coarse)').matches
  const c = canvas(small ? W : 400, small ? H : 270),
    g = c.getContext('2d', { alpha: false })
  const map = new T.CanvasTexture(c)
  map.minFilter = map.magFilter = T.LinearFilter
  map.generateMipmaps = false
  map.colorSpace = T.SRGBColorSpace
  g.scale(c.width / W, c.height / H)
  g.lineJoin = 'round'
  const body = new T.Mesh(
    new T.PlaneGeometry(0.274, 0.185),
    new T.MeshBasicMaterial({ map, toneMapped: false })
  )
  body.name = '航图与着陆引导'
  body.position.set(0.486, 0.02, 0.068)
  parent.add(body)
  let tile,
    last = -1,
    phase,
    goal,
    frame = null
  return (st, night) => {
    const f = st.flight
    body.material.color.setScalar(night ? 0.82 : 1)
    if (
      f === frame &&
      phase === f.mode &&
      goal === (f.goal || st.destination) &&
      f.t >= last &&
      f.t - last < (small ? 0.112 : 0.079)
    )
      return
    tile ??= chart()
    phase = f.mode
    goal = f.goal || st.destination
    frame = f
    last = f.t
    draw(g, tile, st)
    map.needsUpdate = true
  }
}
