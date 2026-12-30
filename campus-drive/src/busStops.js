// Fictional stops for the two game circulators. Distances are in metres.
// The point used for boarding is also the centre of the yellow foot marker.
import * as T from 'three'
import { Batch, canvasTex, mat, detail, staticExterior } from './geometry.js'
const { abs, atan2, cos, sin, PI, hypot } = Math
const TW = 1024,
  TH = 1536,
  W = 256,
  H = 420
const teal = 0x007771,
  blue = 0x2759a4,
  ink = 0x223036,
  silver = 0xb1bcb9,
  light = 0xf4f3e9
const count = (i) => String(i + 1).padStart(2, '0')
function information(rows) {
  const tex = canvasTex(TW, TH, (g) => {
    g.textBaseline = 'middle'
    function rect(x, y, w, h, c, r = 0) {
      g.fillStyle = c
      if (!r) g.fillRect(x, y, w, h)
      else {
        g.beginPath()
        g.roundRect(x, y, w, h, r)
        g.fill()
      }
    }
    function text(s, x, y, f, c, align = 'center', max = 225) {
      g.textAlign = align
      g.font = '700 ' + f + 'px "PingFang SC","Microsoft YaHei",sans-serif'
      g.fillStyle = c
      g.fillText(s, x, y, max)
    }
    function dot(x, y, r, c) {
      g.beginPath()
      g.arc(x, y, r, 0, PI * 2)
      g.fillStyle = c
      g.fill()
    }
    function arrow(x, y, c) {
      g.fillStyle = c
      g.beginPath()
      g.moveTo(x - 6, y - 4)
      g.lineTo(x + 6, y - 4)
      g.lineTo(x, y + 4)
      g.fill()
    }
    for (const [i, { name, line, index, west }] of rows.entries()) {
      const route = line.stops,
        theme = west ? '#2759a4' : '#007771'
      const dark = west ? '#102c59' : '#083d3b',
        white = '#fbfbf4',
        yellow = '#ffd355'
      g.save()
      g.translate((i % 4) * W, Math.floor(i / 4) * H)
      rect(0, 0, W, H, white)
      rect(0, 0, W, 60, theme)
      // Original front-view electric shuttle pictogram.
      rect(16, 11, 36, 35, white, 6)
      rect(20, 19, 28, 13, theme, 2)
      for (const x of [23, 45]) {
        dot(x, 38, 3, theme)
        rect(x - 4, 41, 8, 9, white, 2)
      }
      rect(27, 14, 14, 2, theme, 1)
      text(line.name, 63, 30, 26, white, 'left', 117)
      text((west ? 'W' : 'E') + count(index), 240, 30, 24, yellow, 'right', 56)
      text(name, W / 2, 98, 39, dark)
      rect(0, 136, W, 42, dark)
      text('下一站', 15, 157, 19, yellow, 'left')
      text(route[(index + 1) % route.length].name, 240, 157, 21, white, 'right', 146)
      const start = 199,
        step = 33
      for (let j = 0; j < route.length; j++) {
        const y = start + j * step,
          active = j === index
        if (active) rect(10, y - 15, 236, 30, theme, 4)
        if (j + 1 < route.length) {
          rect(30, y + 4, 3, step - 9, theme)
          arrow(31.5, y + step * 0.55, theme)
        }
        dot(31.5, y, active ? 9 : 7, active ? yellow : theme)
        dot(31.5, y, 3.5, active ? dark : white)
        text(route[j].name, 55, y + 1, 20, active ? white : '#17282e', 'left', 130)
        if (active) text('本站', 224, y + 1, 16, yellow, 'right')
        else text(count(j), 225, y + 1, 15, '#687877', 'right')
      }
      rect(0, 385, W, 35, theme)
      text('校内接驳   ·   单向循环', 128, 401, 16, white)
      g.restore()
    }
    // One inset enamel slab at the door. Shoe silhouettes face the bus.
    g.save()
    g.translate(0, 1280)
    rect(0, 0, 256, 256, '#485354')
    rect(5, 5, 246, 246, '#ffcc37', 22)
    rect(13, 13, 230, 230, '#283a3d', 17)
    for (const side of [-1, 1]) {
      g.save()
      g.translate(128 + side * 38, 123 + side * 13)
      g.rotate(side * 0.116)
      g.fillStyle = '#ffd33c'
      g.beginPath()
      g.moveTo(-18, 15)
      g.bezierCurveTo(-34, -8, -36, -60, -5, -63)
      g.bezierCurveTo(22, -69, 34, -28, 19, 15)
      g.closePath()
      g.fill()
      rect(-18, 21, 37, 36, '#ffd33c', 12)
      g.restore()
    }
    rect(105, 21, 46, 7, '#ffcb35', 3)
    g.restore()
  })
  tex.anisotropy = 4
  return new T.MeshBasicMaterial({ map: tex, toneMapped: false })
}

// Local u points to the right of the vehicle, v along the route. Check
// the entire walking strip and allow for tree pits wider than the trunk.
function layout(bus, index, d, solid, bays) {
  const { line, west } = bus,
    q = line.stops[index]
  const p = line.sample(q.s, 1, {}),
    { x, z, sn, cs } = p
  const at = (u, v) => [x + cs * u + sn * v, z + sn * u - cs * v]
  const near = ([X, Z]) => abs(X - x) < 11 && abs(Z - z) < 11
  const trees = (d.treeDetail?.sites || d.trees).filter(near),
    lights = d.lights.filter(near)
  const edges = []
  function add(points, width) {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        [c, e] = points[i],
        m = 8 + width
      if (
        (a - x > m && c - x > m) ||
        (x - a > m && x - c > m) ||
        (b - z > m && e - z > m) ||
        (z - b > m && z - e > m)
      )
        continue
      const len = (c - a) ** 2 + (e - b) ** 2
      if (len > 0) edges.push([a, b, c - a, e - b, len, width])
    }
  }
  for (const road of d.roads) if (road.main && !road.deck) add(road.p, road.w * 0.5)
  for (const curb of d.curbs) add(curb, 0.11)
  // Explicit parking strips and their already-generated apron geometry.
  const lots = []
  if (bays)
    for (let j = 0; j < bays.count; j += 4) {
      const a = bays.getX(j),
        b = bays.getZ(j)
      if (abs(a - x) > 35 || abs(b - z) > 35) continue
      const u = bays.getX(j + 1) - a,
        v = bays.getZ(j + 1) - b,
        w = hypot(bays.getX(j + 3) - a, bays.getZ(j + 3) - b)
      const l = hypot(u, v)
      if (l > 0.01) lots.push([a, b, u / l, v / l, l, w])
    }
  function free(u, v, r, relaxed = false) {
    const [X, Z] = at(u, v)
    if (solid.at(X, Z, r, 0) || solid.parked?.(X, Z, r, 0)) return false
    for (const [a, b, , , , , pit] of trees) {
      const h = pit ? pit * 0.5 + 0.1 : 0.4
      if (abs(a - X) < r + h && abs(b - Z) < r + h) return false
    }
    for (const [a, b] of lights) if ((a - X) ** 2 + (b - Z) ** 2 < (r + 0.34) ** 2) return false
    if (relaxed) return true
    for (const [a, b, dx, dz, size, w] of edges) {
      const t = Math.min(1, Math.max(0, ((X - a) * dx + (Z - b) * dz) / size))
      if ((X - a - t * dx) ** 2 + (Z - b - t * dz) ** 2 < (r + w) ** 2) return false
    }
    for (const [a, b, dx, dz, l, w] of lots) {
      const f = (X - a) * dx + (Z - b) * dz,
        t = (X - a) * dz - (Z - b) * dx
      if (f > -r && f < l + r && t > -r && t < w + r) return false
    }
    return true
  }
  let wait, post
  // Prefer a direct footpath from the sign to the pickup marker. Only the
  // ground decal can overlap an apron if no full-sized sidewalk is available.
  find: for (const offset of [0, 1])
    for (const u of [2.36, 2.14, 2.61, 2.89, 3.16, 2.05])
      for (const v of [
        0, -0.47, 0.47, -0.83, 0.83, -1.22, 1.22, -1.51, 1.51, 1.84, -1.84, 2.14, -2.14, 2.47, -2.47,
      ]) {
        if (!free(u, v, 0.53, offset > 0)) continue
        if (!free(1.48, v * 0.57, 0.38, true) || !free(1.06, v * 0.29, 0.28, true)) continue
        for (const r of [3.69, 3.24, 3.95, 2.91, 4.42, 4.9, 5.12, 2.53, 2.12]) {
          for (const f of [1.38, -1.38, 1.88, -1.88, 2.37, -2.37, 0.99, -0.99]) {
            if (
              hypot(r - u, f) < 1.35 ||
              hypot(r - u, f) > 2.85 ||
              !free(r, v + f, 0.72) ||
              !free((r + u) * 0.5, v + f * 0.5, 0.27, true)
            )
              continue
            post = [r, v + f]
            wait = [u, v]
            break find
          }
        }
      }
  if (!post) return null
  const [X, Z] = at(...wait),
    [signX, signZ] = at(...post)
  const station = { line, index, name: q.name, x: X, z: Z, angle: atan2(x - X, Z - z), signX, signZ }
  let bench = null
  const side = post[1] > wait[1] ? -1 : 1
  for (const u of [3.72, 3.24, 4.11]) {
    const v = wait[1] + side * 1.89
    if ([-0.77, 0, 0.77].every((t) => free(u, v + t, 0.57))) {
      bench = [u, v]
      break
    }
  }
  return { station, west, name: q.name, line, index, at, wait, post, p, bench }
}
function furnish(scene, solid, steel, signs, item, i) {
  const { station, west, at, wait, p, bench } = item
  const body = new Batch(),
    art = new Batch(),
    theme = west ? blue : teal
  const { x, z, signX: X, signZ: Z } = station
  const angle = PI * 0.5 - p.angle
  const yaw = atan2(x - X - p.cs * 0.47, z - Z - p.sn * 0.47),
    c = cos(yaw),
    s = sin(yaw)
  const P = (u, y, v) => [X + c * u + s * v, y, Z - s * u + c * v]
  function mount(u, y, v, w, h, d, col) {
    body.box(...P(u, y, v), w, h, d, col, yaw)
  }
  function block(x, z, theta, w, d) {
    const U = (abs(cos(theta)) * w) / 2 + (abs(sin(theta)) * d) / 2
    const V = (abs(sin(theta)) * w) / 2 + (abs(cos(theta)) * d) / 2
    solid.rect(x - U, z - V, x + U, z + V, '站牌')
  }
  function slab(u, v, y, w, h, d, col) {
    const [a, b] = at(u, v)
    body.box(a, y, b, w, h, d, col, angle)
  }
  // A small pad follows the threshold without reaching into the bus lane.
  slab(...wait, 0.033, 1.57, 0.092, 1.42, 0xb7b7ae)
  for (const k of [-1, 1]) {
    slab(wait[0], wait[1] + k * 0.68, 0.081, 0.083, 0.013, 1.26, 0xd2cab6)
    slab(wait[0] - 0.614, wait[1] + k * 0.349, 0.085, 0.625, 0.018, 0.087, 0xf6ba33)
  }
  const foot = (a, b) => {
    const [u, v] = at(wait[0] + a, wait[1] + b)
    return [u, staticExterior ? 0.0805 : 0.095, v]
  }
  art.quad(
    foot(0.454, -0.454),
    foot(0.454, 0.454),
    foot(-0.454, 0.454),
    foot(-0.454, -0.454),
    0xffffff,
    252 / TW,
    252 / TH,
    2 / TW,
    2 / TH
  )
  // Upright steel stanchion, two-sided route case and shallow rain cap.
  mount(0, 0.055, 0, 0.52, 0.156, 0.45, 0xa9aaa1)
  mount(0, 0.165, 0, 0.38, 0.071, 0.287, ink)
  mount(0, 0.63, 0, 0.128, 0.94, 0.116, silver)
  mount(0, 0.66, 0, 0.141, 0.42, 0.13, theme)
  for (const h of [0.459, 0.84]) mount(0, h, 0, 0.147, 0.028, 0.136, light)
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const [u, , v] = P(a * 0.135, 0, b * 0.088)
      body.cyl(u, 0.197, v, 0.014, 0.017, 0.022, silver, 6)
    }
  mount(0, 1.778, 0, 1.052, staticExterior ? 1.684 : 1.692, 0.133, ink)
  for (let a of [-1, 1]) {
    mount(0.515 * a, 1.775, 0, 0.043, 1.697, 0.18, silver)
    mount(0.514 * a, 2.43, 0, 0.049, 0.31, 0.192, theme)
    mount(0, 1.771, a * 0.071, 0.997, 1.644, 0.026, light)
    const uvX = ((i % 4) * W + 2) / TW,
      uvY = 1 - (Math.floor(i / 4) * H + H - 2) / TH
    art.quad(
      P(-0.489 * a, 0.969, 0.091 * a),
      P(0.489 * a, 0.969, 0.091 * a),
      P(0.489 * a, 2.573, 0.091 * a),
      P(-0.489 * a, 2.573, 0.091 * a),
      0xffffff,
      (W - 4) / TW,
      (H - 4) / TH,
      uvX,
      uvY
    )
  }
  mount(0, 0.94, 0, 1.061, 0.053, 0.207, theme)
  mount(0, 2.628, 0, 1.142, 0.056, 0.328, theme)
  mount(0, 2.668, 0, 1.149, 0.029, 0.34, silver)
  block(X, Z, yaw, 1.055, 0.193)
  if (bench) {
    const [u, v] = bench,
      [a, b] = at(u, v)
    slab(u, v, 0.021, 1.89, 0.094, 0.82, 0xafa99a)
    for (const k of [-1, 1]) {
      const V = v + k * 0.62
      slab(u, V, 0.117, 0.119, 0.086, 0.505, ink)
      slab(u, V, 0.277, 0.079, 0.324, 0.318, silver)
      slab(u, V, 0.435, 0.098, 0.063, 0.504, ink)
      slab(u + 0.217, V, 0.671, 0.061, 0.54, staticExterior ? 0.046 : 0.053, ink)
    }
    for (let j = -2; j <= 2; j++)
      slab(u + j * 0.099, v, 0.492, 1.68, 0.056, 0.089, j % 2 ? 0x936144 : 0xaa7451)
    for (let j = 0; j < 3; j++)
      slab(u + 0.179, v, 0.683 + j * 0.104, 1.683, 0.089, 0.05, j === 2 ? theme : 0x9b6342)
    block(a, b, angle, 1.68, 0.49)
  }
  const shell = detail(body.build(scene, steel, true, true, '校车站 · ' + station.name), 113)
  const board = detail(art.build(scene, signs, false, false, '接驳线路 · ' + station.name), 113)
  shell.layers.set(1)
  board.layers.set(1)
  shell.userData.seat = !!bench
}
export function busStops(scene, data, solid, buses) {
  const rows = [],
    seen = new Set()
  const bays = scene.getObjectByName('校园停车位')?.geometry.attributes.position
  for (const bus of buses) {
    if (seen.has(bus.line)) continue
    seen.add(bus.line)
    for (let index = 0; index < bus.line.stops.length; index++) {
      const row = layout(bus, index, data, solid, bays)
      if (row) rows.push(row)
    }
  }
  const steel = mat({ roughness: 0.58, metalness: 0.19 })
  const signs = information(rows)
  rows.forEach((row, i) => furnish(scene, solid, steel, signs, row, i))
  return rows.map((row) => row.station)
}
