import { storeysAt, liveFloor, onStorey, atrium, media, teaching } from './levels.js'
import { floorPlans } from '../sysu/rooms.js'
import { survey } from '../sysu/geo.js'
import { quayFrame, piers, left, right, edge, run, half } from '../sysu/landingPlan.js'
import { pads } from '../flight/routes.js'
import { channelMap } from '../regionMap.js'
import { places } from './points.js'

const { PI, cos, sin, round } = Math
const brown = '#ab6740',
  green = '#18594a'
function trace(c, p) {
  c.moveTo(...p[0])
  for (let i = 1; i < p.length; i++) c.lineTo(...p[i])
}
function area(c, list, color, edge = null) {
  c.fillStyle = color
  for (const q of list) {
    c.beginPath()
    trace(c, q.p)
    c.closePath()
    for (const h of q.holes || []) {
      trace(c, h)
      c.closePath()
    }
    c.fill('evenodd')
    if (edge) {
      c.strokeStyle = edge
      c.lineWidth = 0.9
      c.stroke()
    }
  }
}
function stripe(c, list, color) {
  c.strokeStyle = color
  for (const q of list) {
    c.beginPath()
    trace(c, q.p)
    c.lineWidth = q.w
    c.stroke()
  }
}
function plan(c, data) {
  c.lineJoin = c.lineCap = 'round'
  channelMap(c)
  area(c, data.outline, '#c1d9b9')
  area(c, data.walk, '#e8e4ce')
  area(c, data.pond, '#88c8d6')
  area(c, data.asphalt, '#fffefa')
  stripe(c, data.roads, '#fffefa')
  area(c, data.buildings, '#c1b292', '#978870')
  area(c, survey.outline, '#c6dfbc')
  area(c, survey.lawns, '#a1ca90')
  area(c, survey.water, '#86c7d6', '#70b3c4')
  area(c, survey.pavement, '#f0e9d8')
  area(c, survey.plots, '#8cb477')
  for (const q of survey.woods) {
    const colors = ['#accc91', '#96bf7e', '#88ae6d', '#759e65']
    q.contours.forEach((shapes, i) => area(c, shapes, colors[i]))
    area(c, q.surface, '#fff3cc')
  }
  stripe(c, survey.walks, '#ede5ce')
  c.save()
  c.translate(quayFrame.X, quayFrame.Z)
  c.rotate(quayFrame.angle)
  c.fillStyle = '#f0e9d8'
  c.fillRect(left, 0.97, right - left, 2.111)
  c.fillStyle = '#c19968'
  for (const u of piers) c.fillRect(u - half, -run, 2 * half, run + 5.621)
  c.fillRect(left, edge, right - left, -run - edge)
  for (const [u, ink] of [
    [21.88, '#0f765a'],
    [45.36, '#db5e23'],
  ]) {
    c.beginPath()
    c.ellipse(u, edge - 1.18, 8.11, 0.764, 0, 0, 2 * PI)
    c.fillStyle = ink
    c.fill()
  }
  c.restore()
  area(c, survey.asphalt, '#fffefa')
  for (const p of survey.crossing.mouths) area(c, [{ p }], '#fffdf4', '#a2a79b')
  c.save()
  const tunnel = survey.streets.filter((q) => q.tunnel)
  c.setLineDash([4.2, 3.2])
  stripe(
    c,
    tunnel.map((q) => ({ ...q, w: 1.37 })),
    '#927553'
  )
  c.restore()
  stripe(
    c,
    survey.walls.map((p) => ({ p, w: 0.83 })),
    '#728c70'
  )
  for (const g of survey.portals) area(c, g.piers, '#a46a45', '#815537')
  area(c, survey.courts, '#85b893', '#fbf6e6')
  for (const q of survey.tracks) {
    area(c, [q], '#79b384')
    c.strokeStyle = '#c88367'
    c.lineWidth = 8
    c.stroke()
  }
  area(c, survey.works, '#dfc5a3', '#c59a65')
  area(
    c,
    survey.buildings.filter((b) => b.kind !== 'link'),
    '#d8c1a0',
    '#ae9373'
  )
  area(
    c,
    survey.buildings.filter((b) => b.kind === 'link'),
    '#ead9be'
  )
  stripe(c, [{ w: 5, p: survey.skywalk }], '#e0ae60')
  for (const p of pads) {
    c.fillStyle = '#147965'
    c.beginPath()
    c.arc(p.x, p.z, 8, 0, 2 * PI)
    c.fill()
    c.font = '700 12px system-ui'
    c.fillStyle = 'white'
    c.textAlign = 'center'
    c.fillText('H', p.x, p.z + 4.5)
  }
}
function underlay(canvas, x, z, k, data, stack, level) {
  const c = canvas.getContext('2d'),
    { width: w, height: h } = canvas
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.fillStyle = '#d8ddcd'
  c.fillRect(0, 0, w, h)
  c.setTransform(k, 0, 0, k, w * 0.5 - x * k, h * 0.5 - z * k)
  plan(c, data)
  if (k > 1.48) floorPlans(c, stack === atrium ? level : 1, stack === media ? level : 1, stack, level)
  c.resetTransform()
}
function pin(c, x, z, color, r) {
  c.beginPath()
  c.arc(x, z, r, 0, 2 * PI)
  c.fillStyle = color
  c.strokeStyle = '#fff'
  c.lineWidth = 2
  c.fill()
  c.stroke()
}
function cursor(c, x, z, a, r) {
  c.save()
  c.translate(x, z)
  c.rotate(a)
  c.scale(r, r)
  c.fillStyle = '#1178d8'
  c.lineWidth = 0.17
  c.strokeStyle = 'white'
  c.lineJoin = 'round'
  c.beginPath()
  c.moveTo(0, -1.3)
  c.lineTo(-0.86, 0.8)
  c.lineTo(0, 0.5)
  c.lineTo(0.86, 0.8)
  c.closePath()
  c.fill()
  c.stroke()
  c.restore()
}
function label(c, t, x, z, col, size = 13) {
  c.font = '650 ' + size + 'px "PingFang SC",sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = col
  c.strokeStyle = '#fffef6'
  c.lineWidth = 3.5
  c.lineJoin = 'round'
  c.strokeText(t, x, z)
  c.fillText(t, x, z)
}
function compass(c, x, z) {
  c.save()
  c.translate(x, z)
  label(c, 'N', 0, -9, '#123832', 12)
  c.beginPath()
  c.moveTo(0, -2)
  c.lineTo(-5.4, 14)
  c.lineTo(0, 11)
  c.lineTo(5.4, 14)
  c.closePath()
  c.fillStyle = '#17372f'
  c.fill()
  c.restore()
}
function route(c, points, X, Z, stack, pick = 1) {
  if (!points?.length) return
  c.beginPath()
  let previous = false
  for (const [x, z, y] of points) {
    const show = onStorey(stack, pick, x, z, y)
    if (!show || !previous) c.moveTo(X(x), Z(z))
    else c.lineTo(X(x), Z(z))
    previous = show
  }
  c.strokeStyle = '#fff'
  c.lineCap = c.lineJoin = 'round'
  c.lineWidth = 7
  c.stroke()
  c.strokeStyle = '#078967'
  c.lineWidth = 4
  c.stroke()
}
export function chart(data, s) {
  const sheet = document.createElement('canvas'),
    tile = document.createElement('canvas')
  let anchor = null,
    base = null
  tile.width = tile.height = 840
  function draw(canvas, v, selected, path, lastCar) {
    const c = canvas.getContext('2d'),
      w = canvas.clientWidth,
      h = canvas.clientHeight
    const k = v.k,
      r = Math.min(devicePixelRatio, 2)
    const X = (x) => (x - v.x) * k + w / 2,
      Z = (z) => (z - v.z) * k + h / 2
    const u = round(w * r),
      a = round(h * r)
    if (u !== canvas.width || a !== canvas.height) {
      canvas.width = u
      canvas.height = a
    }
    if (
      !base ||
      base.stack !== v.stack ||
      base.floor !== v.floor ||
      base.k !== k ||
      Math.abs(base.x - v.x) * k > 188 ||
      Math.abs(base.z - v.z) * k > 188 ||
      base.w !== u ||
      base.h !== a
    ) {
      base = { ...v, w: u, h: a }
      sheet.width = u + round(380 * r)
      sheet.height = a + round(380 * r)
      underlay(sheet, v.x, v.z, k * r, data, v.stack, v.floor)
    }
    c.resetTransform()
    c.drawImage(sheet, round(X(base.x) * r - sheet.width / 2), round(Z(base.z) * r - sheet.height / 2))
    c.setTransform(r, 0, 0, r, 0, 0)
    route(c, path, X, Z, v.stack, v.floor)
    const seen = [],
      hits = []
    const rooms = places.filter(
      (p) => p.code && p !== selected && v.stack === teaching && p.floor === v.floor
    )
    const candidates = rooms.concat(
      places.filter(
        (p) =>
          !p.code &&
          p !== selected &&
          (!p.reading || v.stack?.match(p)) &&
          (!v.stack?.match(p) || p.floor === v.floor) &&
          !(k > 2.69 && p.name.startsWith('公共教学楼')) &&
          (k < 0.28
            ? p.area === 'town'
            : (p.area !== 'town' || !['gdut', 'sysu'].includes(p.id)) && (k > 1.08 || p.major))
      )
    )
    if (selected) candidates.unshift(selected)
    for (const p of candidates) {
      const x = X(p.x),
        z = Z(p.z),
        focus = p === selected
      if (x < -20 || x > w + 20 || z < -20 || z > h + 20) continue
      const text = p.code
        ? p.code
        : p.reading && p.short && !focus
          ? p.short
          : k < 0.28 && !focus
            ? p.short || p.name
            : p.name
      const len = text.length * 6.6 + 7
      const skip =
        !focus &&
        (x < len ||
          x > w - len ||
          z < 25 ||
          seen.some(([u, v, l]) => Math.abs(u - x) < len + l && Math.abs(v - z) < 29))
      if (!skip) {
        seen.push([x, z, len])
        label(c, text, x, z - 16, focus ? '#95422a' : green, focus ? 15 : 13)
      }
      const radius = focus ? 7 : skip ? 2.5 : 4.5
      pin(c, x, z, focus ? '#da5b2f' : skip ? '#688b73' : green, radius)
      hits.unshift({ p, x, z, len: skip ? 0 : len })
    }
    if (lastCar) label(c, '车', X(lastCar.x), Z(lastCar.z), brown)
    cursor(c, X(s.x), Z(s.z), s.angle, 12)
    compass(c, 25, 30)
    const dist = [10, 20, 50, 100, 200, 500, 1000, 2000].find((d) => d * k >= 47) || 2000
    c.fillStyle = '#143e37'
    c.fillRect(w - 22 - dist * k, h - 31, dist * k, 2)
    label(c, dist + ' m', w - 22 - dist * k * 0.5, h - 42, green, 11)
    return hits
  }
  function mini(canvas, objective, path, lastCar) {
    const stack = (s.inBuilding && storeysAt(s.x, s.z)) || null
    const floor = liveFloor(stack, s)
    const c = canvas.getContext('2d'),
      k = s.flight
        ? 0.31
        : s.walking
          ? s.inBuilding
            ? stack === teaching
              ? 10.94
              : stack
                ? 7.114
                : 4.2
            : 1.94
          : 0.98
    const r = canvas.width / 2
    const X = (x) => (x - s.x) * k + r,
      Z = (z) => (z - s.z) * k + r
    if (
      !anchor ||
      anchor.stack !== stack ||
      anchor.floor !== floor ||
      anchor.k !== k ||
      Math.abs(anchor.x - s.x) * k > 208 ||
      Math.abs(anchor.z - s.z) * k > 208
    ) {
      underlay(tile, s.x, s.z, k, data, stack, floor)
      anchor = { k, x: s.x, z: s.z, stack, floor }
    }
    c.resetTransform()
    c.drawImage(tile, X(anchor.x) - 420, Z(anchor.z) - 420)
    c.scale(2, 2)
    route(
      c,
      path,
      (x) => X(x) / 2,
      (z) => Z(z) / 2,
      stack,
      floor
    )
    if (objective) {
      const a = Math.atan2(objective.z - s.z, objective.x - s.x)
      const d = Math.min(88, (Math.hypot(objective.x - s.x, objective.z - s.z) * k) / 2)
      pin(c, r / 2 + cos(a) * d, r / 2 + sin(a) * d, '#eb5f2f', 6.3)
    }
    if (lastCar) label(c, '车', X(lastCar.x) / 2, Z(lastCar.z) / 2, brown)
    cursor(c, r / 2, r / 2, s.angle, 14)
    compass(c, r / 2, 21)
    c.resetTransform()
  }
  return { draw, mini }
}
