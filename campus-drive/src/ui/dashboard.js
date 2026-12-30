// Live dashboard screens. One shared pair of small, non-mipmapped textures
// serves every car. The scenery tile is a CPU canvas and never reaches WebGL.
import * as T from 'three'
import { CAR_MAX_KMH } from '../chassis.js'
import data from '../../data/map.json'
import { delta } from '../navigation.js'
import { places } from '../town/points.js'
import { survey } from '../sysu/geo.js'
import region from '../regionData.js'
import { clamp } from '../shared/math.js'
const { PI, sin, cos, abs, max, round, hypot, atan2 } = Math
const tau = 2 * PI
const models = ['4×4', 'SEAL', 'MODEL Y', '325 Li', 'G 500', 'COROLLA']
const accent = ['#ffc062', '#4fe3fd', '#278aff', '#64bbff', '#d5adff', '#75beff']
const ink = '#f7fcff',
  muted = '#b4c8d4',
  green = '#4efba6'
const fonts = 'Arial,"PingFang SC","Microsoft YaHei",sans-serif'
function surface(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
function display(width, height) {
  const canvas = surface(width, height),
    map = new T.CanvasTexture(canvas)
  map.generateMipmaps = false
  map.colorSpace = T.SRGBColorSpace
  map.minFilter = map.magFilter = T.LinearFilter
  return { map, g: canvas.getContext('2d', { alpha: false }) }
}
function text(g, label, x, y, size, c = ink, weight = 600, align = 'center', w = 400) {
  g.font = weight + ' ' + size + 'px ' + fonts
  g.fillStyle = c
  g.textAlign = align
  g.textBaseline = 'middle'
  g.fillText(label, x, y, w)
}
function rect(g, x, y, w, h, c, r = 0) {
  g.fillStyle = c
  if (!r) {
    g.fillRect(x, y, w, h)
    return
  }
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
function line(g, x, y, u, v, c, w) {
  g.strokeStyle = c
  g.lineWidth = w
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(u, v)
  g.stroke()
}
function arc(g, x, y, r, a, b, c, w) {
  g.strokeStyle = c
  g.lineWidth = w
  g.beginPath()
  g.arc(x, y, r, a, b)
  g.stroke()
}
function distance(m) {
  return m > 999 ? (m / 1000).toFixed(1) + ' km' : round(max(0, m)) + ' m'
}
function lamps(g, x, y, size, status, on) {
  g.save()
  g.translate(x, y)
  g.scale(size, size)
  for (const s of [-1, 1]) {
    g.save()
    g.scale(s, 1)
    g.fillStyle = status === 2 || status === s ? green : '#384b55'
    g.beginPath()
    g.moveTo(24, -3.5)
    g.lineTo(34, -3.5)
    g.lineTo(34, -9)
    g.lineTo(46, 0)
    g.lineTo(34, 9)
    g.lineTo(34, 3.5)
    g.lineTo(24, 3.5)
    g.fill()
    g.restore()
  }
  if (on) {
    g.strokeStyle = '#62eda9'
    g.lineWidth = 2.3
    g.beginPath()
    g.moveTo(-2, -7)
    g.bezierCurveTo(16, -9, 16, 9, -2, 7)
    g.closePath()
    g.stroke()
    for (const j of [-1, 0, 1]) line(g, -13, 4.6 * j + 2, -5, 4.6 * j, '#62eda9', 2.2)
  }
  g.restore()
}
function turn(g, x, y, s, k, tint) {
  g.save()
  g.translate(x, y)
  g.scale((s < 0 ? -1 : 1) * k, k)
  g.lineWidth = 7
  g.strokeStyle = g.fillStyle = tint
  g.lineJoin = 'round'
  if (s) {
    g.beginPath()
    g.moveTo(-12, 20)
    g.lineTo(-12, 0)
    g.quadraticCurveTo(-12, -10, -2, -10)
    g.lineTo(10, -10)
    g.stroke()
    g.beginPath()
    g.moveTo(6, -23)
    g.lineTo(23, -10)
    g.lineTo(6, 3)
    g.fill()
  } else {
    line(g, 0, 20, 0, -9, tint, 7)
    g.beginPath()
    g.moveTo(-12, -5)
    g.lineTo(0, -23)
    g.lineTo(12, -5)
    g.fill()
  }
  g.restore()
}
function nextTurn(st) {
  if (!st.destination || !st.guidePath?.length) return null
  let x = st.x,
    z = st.z,
    travel = 0
  const remaining = max(0, st.guideDistance || 0)
  const name = st.destination.name
  for (let i = 1; i < st.guidePath.length && travel < 330; i++) {
    const [X, Z] = st.guidePath[i],
      dx = X - x,
      dz = Z - z,
      L = hypot(dx, dz)
    x = X
    z = Z
    if (L < 0.24) continue
    const turn = delta(atan2(dx, -dz), st.angle)
    if (abs(turn) > 0.54 && remaining - travel > 6 && travel > 1.5)
      return { name, remaining, d: travel, side: Math.sign(turn) }
    travel += L
  }
  return { name, remaining, d: remaining, side: 0 }
}
function strokePath(p, points, close = false) {
  if (!points?.length) return
  p.moveTo(points[0][0], points[0][1])
  for (let i = 1; i < points.length; i++) p.lineTo(points[i][0], points[i][1])
  if (close) p.closePath()
}
function chart() {
  // Reuse the exact campus building outlines, roads and lakes. The local
  // 640 m square is refreshed only when the car approaches its boundary.
  const canvas = surface(640, 640),
    g = canvas.getContext('2d', { alpha: false })
  const lakes = new Path2D(),
    blocks = new Path2D(),
    lanes = new Path2D(),
    streets = new Path2D(),
    trails = new Path2D()
  for (const water of region.water)
    for (const ring of water) {
      lakes.moveTo(ring[0], ring[1])
      for (let i = 2; i < ring.length; i += 2) lakes.lineTo(ring[i], ring[i + 1])
      lakes.closePath()
    }
  for (const b of survey.buildings) {
    if (b.kind === 'link') continue
    strokePath(blocks, b.p, true)
    for (const ring of b.holes) strokePath(blocks, ring, true)
  }
  for (const q of survey.walks) strokePath(trails, q.p)
  for (const q of survey.streets) strokePath(q.w > 6 ? streets : lanes, q.p)
  for (const [w, , ring] of region.roads) {
    const layer = w > 6 ? streets : lanes
    layer.moveTo(ring[0], ring[1])
    for (let i = 2; i < ring.length; i += 2) layer.lineTo(ring[i], ring[i + 1])
  }
  for (const shape of data.shore) {
    strokePath(lakes, shape.p, true)
    for (const hole of shape.holes || []) strokePath(lakes, hole, true)
  }
  for (const b of data.buildings)
    for (const shape of b.base) {
      strokePath(blocks, shape.p, true)
      for (const hole of shape.holes || []) strokePath(blocks, hole, true)
    }
  for (const r of data.roads) strokePath(r.main ? streets : lanes, r.p)
  for (const p of data.paths) strokePath(trails, p)
  let centerX = Infinity,
    centerZ = Infinity,
    last
  return (target, x, z, light) => {
    if (abs(x - centerX) > 78 || abs(z - centerZ) > 78 || last !== light) {
      last = light
      centerX = round(x)
      centerZ = round(z)
      g.setTransform(1, 0, 0, 1, 0, 0)
      rect(g, 0, 0, 640, 640, light ? '#d8e7db' : '#172e37')
      g.translate(320 - centerX, 320 - centerZ)
      g.lineCap = g.lineJoin = 'round'
      g.fillStyle = light ? '#8ac7e6' : '#134f75'
      g.fill(lakes, 'evenodd')
      g.fillStyle = light ? '#becfcb' : '#2a424e'
      g.fill(blocks, 'evenodd')
      for (const [path, w, c] of [
        [trails, 1.3, light ? '#f3f5e9' : '#345058'],
        [lanes, 4.8, light ? '#fff' : '#45606a'],
        [streets, 10.8, light ? '#c5cfc8' : '#0e232e'],
        [streets, 8.6, light ? '#fff' : '#6b8188'],
      ]) {
        g.strokeStyle = c
        g.lineWidth = w
        g.stroke(path)
      }
    }
    target.drawImage(canvas, centerX - 320, centerZ - 320)
  }
}
function map(g, base, st, nav, theme, left, H, light) {
  const x = st.x || 0,
    z = st.z || 0,
    a = st.angle || 0
  const width = 448 - left,
    X = left + width * 0.5,
    Y = H * 0.617
  const scale = clamp((H < 200 ? 1.16 : 1.38) - abs(st.speed || 0) * 0.024, 0.96, 1.38)
  g.save()
  g.beginPath()
  g.rect(left, 0, width, H)
  g.clip()
  g.save()
  g.translate(X, Y)
  g.rotate(-a)
  g.scale(scale, scale)
  g.translate(-x, -z)
  base(g, x, z, light)
  if (nav) {
    g.lineCap = 'round'
    g.lineJoin = 'round'
    g.beginPath()
    g.moveTo(x, z)
    for (let i = 1; i < st.guidePath.length; i++) {
      const [u, v] = st.guidePath[i]
      g.lineTo(u, v)
      if ((u - x) ** 2 + (v - z) ** 2 > 250 ** 2) break
    }
    g.strokeStyle = light ? '#fff' : '#072339'
    g.lineWidth = 13 / scale
    g.stroke()
    g.strokeStyle = light ? '#2172f4' : '#269fff'
    g.lineWidth = 8 / scale
    g.stroke()
    const [u, v] = st.guidePath.at(-1)
    arc(g, u, v, 5, 0, tau, '#ff7359', 8)
    arc(g, u, v, 8.5, 0, tau, '#fff', 2)
  }
  g.restore()
  // The street rotates while landmark names and the destination remain upright.
  let chosen = null,
    best = Infinity
  for (const { name: label, x: u, z: v } of places) {
    if (nav && label.startsWith(nav.name)) continue
    const dx = (u - x) * scale,
      dz = (v - z) * scale
    const px = X + cos(a) * dx + sin(a) * dz,
      py = Y - sin(a) * dx + cos(a) * dz
    if (px < left + 47 || px > 400 || py < 61 || py > H - 43 || hypot(dx, dz) < 43) continue
    const score = abs(dx) + abs(dz)
    if (score < best) {
      best = score
      chosen = [label.split(' ·')[0], px, py]
    }
  }
  if (chosen) {
    const [name, x, z] = chosen
    rect(g, x - 47, z - 14, 94, 28, light ? '#ffffffd9' : '#0c1828cc', 6)
    text(g, name, x, z, 17, light ? '#223b51' : '#c4dce0', 600, 'center', 86)
  }
  g.save()
  g.translate(X, Y)
  g.beginPath()
  g.moveTo(0, -24)
  g.lineTo(17, 15)
  g.lineTo(0, 8)
  g.lineTo(-17, 15)
  g.closePath()
  g.strokeStyle = light ? '#fff' : '#eefaff'
  g.lineWidth = 5
  g.stroke()
  g.fillStyle = light ? '#1057cf' : '#0082e9'
  g.fill()
  g.restore()
  const color = light ? '#192635' : ink
  rect(g, left, 0, width, 39, light ? '#fcffffed' : '#0b1725ea')
  text(g, nav?.name || st.street || '大学城校区', left + 13, 20, 22, color, 650, 'left', width - 116)
  const heading = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'][
    ((round((a * 4) / PI) % 8) + 8) % 8
  ]
  text(g, nav ? distance(nav.remaining) : heading, 436, 20, 21, light ? '#185dbb' : theme, 650, 'right', 100)
  g.save()
  g.translate(423, H - 26)
  arc(g, 0, 0, 16, 0, tau, light ? '#ffffffdd' : '#091c2ee5', 15)
  g.rotate(-a)
  for (const c of ['#ff6957', light ? '#66768a' : '#d8e3f1']) {
    g.fillStyle = c
    g.beginPath()
    g.moveTo(0, -16)
    g.lineTo(-7, 0)
    g.lineTo(7, 0)
    g.fill()
    g.rotate(PI)
  }
  g.restore()
  if (nav && (left === 147 || left === 61)) {
    if (left === 61) left += 76
    g.fillStyle = light ? '#154ab0' : '#0f4a76'
    g.beginPath()
    g.roundRect(left + 8, H - 47, 129, 38, 7)
    g.fill()
    turn(g, left + 29, H - 28, nav.side, 0.58, ink)
    text(g, distance(nav.d), left + 84, H - 27, 21, ink, 600, 'center', 90)
  }
  g.restore()
}
function dial(g, cx, value, maxValue, label, tint, plain) {
  const start = PI * 0.76,
    span = PI * 1.48,
    end = start + span,
    t = start + span * clamp(value / maxValue, 0, 1)
  const step = 14
  arc(g, cx, 80, 65, start, end, '#375264', 4)
  arc(g, cx, 80, 65, start, t, tint, 5)
  for (let i = 0; i <= step; i++) {
    const a = start + (span * i) / step,
      r = i % 2 ? 8 : 12
    line(
      g,
      cx + cos(a) * 59,
      80 + sin(a) * 59,
      cx + cos(a) * (59 - r),
      80 + sin(a) * (59 - r),
      ink,
      i % 2 ? 1 : 2
    )
    if (i % 4 === 0 && !plain)
      text(g, String(round((maxValue * i) / step)), cx + cos(a) * 36, 80 + sin(a) * 36, 12, muted)
  }
  line(g, cx - 6 * cos(t), 80 - 6 * sin(t), cx + cos(t) * 55, 80 + sin(t) * 55, '#ff704c', 4.2)
  arc(g, cx, 80, 5, 0, tau, muted, 5)
  text(g, label, cx, 126, 15, ink)
}
function cluster(g, t, v, gear, rpm, st, nav, on, narrow) {
  const color = accent[t + 1]
  if (t < 0) {
    rect(g, 0, 0, 400, 160, '#110e0a')
    text(g, gear, 39, 82, 69, color, 600, 'center', 67)
    rect(g, 78, 23, 3, 114, '#79552c')
    text(g, v, 141, 82, 103, '#ffdb91', 650, 'center', 107)
    if (narrow && nav) {
      turn(g, 233, 84, nav.side, 1.39, st.indicator ? green : ink)
      text(g, distance(nav.d), 332, 84, 54, ink, 600, 'center', 128)
    } else {
      g.save()
      g.translate(300, 75)
      g.scale(1.55, 3.3)
      lamps(g, 0, 0, 1, st.indicator, on)
      g.restore()
    }
    return
  }
  const gradient = g.createLinearGradient(0, 0, 0, 160)
  gradient.addColorStop(0, ['#153850', '#2b343b', '#0f1926', '#27243a', '#172135'][t])
  gradient.addColorStop(1, '#03090e')
  rect(g, 0, 0, 400, 160, gradient)
  if (t < 3) {
    const rpmFactor = t < 2 ? 15000 : 7000
    for (const s of [-1, 1]) {
      const value = s < 0 ? v / CAR_MAX_KMH : rpm / rpmFactor
      for (let j = 0; j < 19; j++) {
        const y = 16 + j * 7,
          bend = abs(j - 9) / 9,
          x = 199 + s * (170 - bend * (t === 2 ? 43 : 16))
        rect(
          g,
          x - 6,
          y,
          12,
          4,
          j >= 19 - round(19 * value) ? (j < 3 && s > 0 ? '#ff6648' : color) : '#405a6b'
        )
      }
    }
    text(g, t < 2 ? 'EV' : 'BMW', 90, 60, 18, color)
    text(g, gear, 90, 92, 34)
    text(g, t < 2 ? 'r/min' : '×1000', 308, 60, 16, color)
    text(g, t < 2 ? round(rpm / 10) * 10 : (rpm / 1000).toFixed(1), 308, 92, 25)
  } else {
    dial(g, 75, v, CAR_MAX_KMH, 'km/h', color, t === 4)
    dial(g, 325, rpm / 1000, 7, '×1000', t === 3 ? '#faba71' : '#9cdcff', t === 4)
  }
  text(g, v, 200, 72, 73, ink, 600)
  const paired = narrow && nav && t >= 3
  text(g, 'km/h', paired ? 179 : 200, 107, 16, muted)
  lamps(g, 200, 23, 1.08, st.indicator, on)
  if (narrow && nav) {
    turn(g, 165, 130, nav.side, 0.57, color)
    text(g, distance(nav.d), 215, 131, 21, ink, 600, 'center', 68)
    if (t >= 3) text(g, gear, 230, 108, 18, green)
  } else if (t < 3) text(g, models[t + 1], 200, 139, 17, color, 650)
  else text(g, gear, 200, 132, 24, green)
}
function navigator(g, base, t, v, gear, st, nav, on, dark) {
  const strip = t === 2 || t === 3,
    H = strip ? 188 : 236
  const color = accent[t + 1],
    speed = t <= -1 || t === 1
  const light = t === 1 && !dark
  const left = speed ? 147 : strip ? 61 : 127
  const foreground = light ? '#11273c' : ink
  g.save()
  g.scale(g.canvas.width / 448, g.canvas.height / H)
  rect(g, 0, 0, 448, H, light ? '#f7fafb' : t < 0 ? '#110e0a' : '#091420')
  if (speed) {
    text(g, v, 74, 77, 82, t < 0 ? color : foreground, 600, 'center', 130)
    text(g, 'km/h', 74, 127, 21, light ? '#495e6a' : muted)
    text(g, gear, 74, 165, 40, light ? '#1455aa' : t < 0 ? color : green)
    lamps(g, 74, 20, 1.08, st.indicator, on)
    text(g, models[t + 1], 74, 212, 20, light ? '#506377' : muted)
  } else if (!strip) {
    const x = left * 0.5
    text(g, models[t + 1], x, H * 0.145, 20, color)
    if (nav) {
      turn(g, x, H * 0.424, nav.side, H / 161, ink)
      text(g, distance(nav.d), x, H * 0.706, 28, color, 600, 'center', 116)
      text(g, '导航中', x, H * 0.885, 18, muted)
    } else {
      const bearing = round(((((st.angle * 180) / PI) % 360) + 360) % 360) % 360
      g.save()
      g.translate(x, H * 0.424)
      arc(g, 0, 0, H * 0.16, 0, tau, '#425260', 3)
      g.rotate(-st.angle)
      turn(g, 0, 0, 0, 0.905, color)
      g.restore()
      text(g, bearing + '°', x, H * 0.714, 28, ink)
      text(g, (st.km || 0).toFixed(1) + ' km', x, H * 0.894, 16, muted, 500, 'center', 112)
    }
  }
  map(g, base, st, nav, color, left, H, light)
  g.restore()
}
// Modern cabins already have the in-dash geometry. Retain it along with
// the steering, trim and finishes, replacing only the legacy static artwork.
function bind(cab, type, record, media, meters) {
  const legacy = cab.update
  legacy(0, 0, record, null)
  let found = false
  for (const mesh of cab.root.children) {
    const old = mesh.material?.map,
      image = old?.image
    if (!mesh.material?.isMeshBasicMaterial || !image) continue
    const id = image.width + 'x' + image.height
    if (id === '864x462') {
      mesh.material.map = media.map
      found = true
    } else if (id === '640x248') mesh.material.map = meters.map
    else if (id === '202x158') mesh.visible = false
    else continue
    old.dispose()
  }
  if (!found) return
  // A single speed/steering call leaves the old instrument texture unchanged
  // and disables its fixed-map pointer, now baked into the live chart.
  cab.update = (steer, vehicle) => legacy(0, steer, vehicle, null)
  if (type === 1) {
    const frame = new T.Mesh(
      new T.BoxGeometry(0.294, 0.128, 0.017),
      new T.MeshBasicMaterial({ color: 0x10171c })
    )
    frame.position.set(0, -0.236, -0.739)
    frame.rotation.x = -0.09
    const lcd = new T.Mesh(
      new T.PlaneGeometry(0.279, 0.113),
      new T.MeshBasicMaterial({ map: meters.map, toneMapped: false })
    )
    lcd.position.z = 0.009
    frame.add(lcd)
    cab.root.add(frame)
    cab.compact = frame
  }
}
export function dashboard() {
  const mobile = matchMedia('(pointer:coarse)').matches
  const media = display(mobile ? 352 : 448, mobile ? 186 : 236),
    meters = display(400, 160)
  let base = null,
    nextMap = 0,
    nextMeter = 0,
    vehicle = -99,
    lastV = -1,
    lastGear = '',
    lastSign,
    lastLight,
    lastTurn
  let x = Infinity,
    z = Infinity,
    a = Infinity,
    target = -2,
    dark = false,
    rpm0 = -1,
    oldWidth = 0
  function update(type, speed, st, now, cab) {
    if (!st || !Number.isFinite(st.x)) return
    const narrow = innerWidth / innerHeight < 1.33
    if (cab?.compact) cab.compact.visible = narrow
    const night = (data.weather?.midnight?.value || 0) > 0.1
    const on = st.lamps === 1 || (st.lamps !== 2 && (night || st.weather === 1 || st.weather === 2))
    const v = round(abs(speed)),
      gear = st.chassis?.gear || 0,
      rpm = st.chassis?.rpm || 0
    const range =
      speed < -0.08 || gear < 0
        ? 'R'
        : abs(speed) < 0.08 && !gear
          ? 'N'
          : type === 0 || type === 1
            ? 'D'
            : 'D' + max(1, gear)
    const change = vehicle !== type || oldWidth !== innerWidth || target !== st.destination || dark !== night
    const alert = lastSign !== st.indicator || lastGear !== range || lastLight !== on
    const moving = hypot(st.x - x, st.z - z) > 0.74 || abs(delta(st.angle, a)) > 0.022
    const refresh =
      change || alert || (now >= nextMeter && (v !== lastV || abs(rpm - rpm0) > 61 || (narrow && moving)))
    const showMap =
      innerWidth / innerHeight > 0.72 &&
      (change ||
        (now >= nextMap && moving) ||
        ((type < 0 || type === 1) && (alert || (now >= nextMap && lastTurn !== v))))
    if (refresh || showMap) {
      const nav = nextTurn(st)
      if (refresh) {
        if (type !== 1 || narrow) {
          cluster(meters.g, type, v, range, rpm, st, nav, on, narrow)
          meters.map.needsUpdate = true
        }
        nextMeter = now + (mobile ? 92 : 61)
        lastV = v
        lastGear = range
        lastSign = st.indicator
        lastLight = on
        rpm0 = rpm
      }
      if (showMap) {
        base ??= chart()
        navigator(media.g, base, type, v, range, st, nav, on, night)
        media.map.needsUpdate = true
        nextMap = now + (mobile ? 166 : 107)
        x = st.x
        z = st.z
        a = st.angle
        lastTurn = v
      }
      if (innerWidth / innerHeight <= 0.72) {
        x = st.x
        z = st.z
        a = st.angle
      }
      target = st.destination
      dark = night
      vehicle = type
      oldWidth = innerWidth
    }
  }
  return {
    update,
    media: media.map,
    meters: meters.map,
    bind: (cab, type, record) => bind(cab, type, record, media, meters),
  }
}
