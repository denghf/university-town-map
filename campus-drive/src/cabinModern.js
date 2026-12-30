// Five interchangeable cabins in driver-eye coordinates. All labels, trim
// and displays are drawn locally. The map shares the campus street geometry.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import data from '../data/map.json'
const { sin, cos, PI, abs, max } = Math
const skins = [
  ['SEAL', 0x1b303e, 0x657e8b, 0x62e8f0, '#62e8f0'],
  ['MODEL Y', 0x22272a, 0xc8b794, 0xf4f4f2, '#4178cb'],
  ['325 Li', 0x191c23, 0x793c24, 0x498bfd, '#64bcff'],
  ['G 500', 0x242122, 0x824c36, 0xbe8bf7, '#d3acff'],
  ['COROLLA', 0x262a2b, 0x808a8f, 0xb7d2e9, '#90cdff'],
]
function panel(width, height) {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return { g: c.getContext('2d'), map }
}
const font = ' Arial,"PingFang SC","Microsoft YaHei",sans-serif'
function text(g, label, x, y, size, color, weight = 600) {
  g.fillStyle = color
  g.font = weight + ' ' + size + 'px' + font
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(label, x, y)
}
function rounded(g, x, y, w, h, r, c) {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
function arc(g, x, y, r, start, end, color, width) {
  g.strokeStyle = color
  g.lineWidth = width
  g.beginPath()
  g.arc(x, y, r, start, end)
  g.stroke()
}
function veneer() {
  const { g, map } = panel(512, 128)
  g.fillStyle = '#ddc298'
  g.fillRect(0, 0, 512, 128)
  let seed = 334
  for (let n = 0; n < 750; n++) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    g.fillStyle = n % 2 ? '#f2ddb431' : '#5526101d'
    g.fillRect(seed % 320, (seed >> 14) % 128, 190, 0.765)
  }
  return map
}
function instrument(type, v, texture, reverse = false) {
  const [name, , , , accent] = skins[type],
    electric = type < 2,
    ev = type === 0
  const { g, map } = texture ? { g: texture.image.getContext('2d'), map: texture } : panel(640, 248)
  const grad = g.createLinearGradient(0, 0, 0, 248)
  grad.addColorStop(0, ['#183447', '#292929', '#121825', '#262637', '#151d26'][type])
  grad.addColorStop(1, '#050a12')
  g.fillStyle = grad
  g.fillRect(0, 0, 640, 248)
  const sport = type === 2
  if (sport || ev) {
    for (let s of [-1, 1]) {
      for (let row = 0; row < 28; row++) {
        const d = abs(row - 13) / 13,
          x = 320 + s * (277 - d * (sport ? 88 : 38))
        g.fillStyle = row < 20 ? (row < 12 ? accent : '#aad2eb') : '#536979'
        g.fillRect(x - (s > 0 ? 11 : 0), 24 + row * 7.5, 11, 4.6)
      }
      const cx = 320 + s * 163
      text(g, s === -1 ? (electric ? 'EV' : 'ECO') : electric ? '电量' : '转速', cx, 92, 24, accent)
      text(
        g,
        s === -1 ? (electric ? '纯电' : '节能') : electric ? '82%' : (v * 0.058 + 0.84).toFixed(1),
        cx,
        132,
        28,
        '#f6f7f3'
      )
      text(g, s === -1 ? 'DRIVE' : electric ? 'BATTERY' : '×1000', cx, 165, 14, '#a5beca')
    }
  } else {
    for (let s of [-1, 1]) {
      const x = s === -1 ? 122 : 518,
        y = 125
      const start = PI * 0.73,
        end = PI * 2.27
      arc(g, x, y, 97, start, end, '#637381', 5)
      arc(
        g,
        x,
        y,
        99,
        start,
        start + (end - start) * (s < 0 ? v / 140 : 0.115 + v * 0.009),
        s === 1 ? '#fa854d' : accent,
        6
      )
      for (let i = 0; i <= 35; i++) {
        const a = start + ((end - start) * i) / 35
        arc(g, x, y, i % 5 ? 88 : 85, a - 0.012, a + 0.012, '#e1e9ef', i % 5 ? 9 : 16)
        if (i % 5 === 0)
          text(g, String(s < 0 ? i * 4 : i / 5), x + cos(a) * 62, y + sin(a) * 62, 17, '#f8fbff')
      }
      const a = start + (end - start) * (s === -1 ? v / 140 : 0.115 + v * 0.009)
      g.strokeStyle = '#ff5b48'
      g.lineWidth = 5
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + cos(a) * 76, y + sin(a) * 76)
      g.stroke()
      arc(g, x, y, 7, 0, PI * 2, '#899ba5', 8)
      text(g, s < 0 ? 'km/h' : 'rpm', x, y + 54, 17, '#abbeca')
    }
  }
  text(g, name, 320, 30, 19, accent)
  text(g, String(v), 320, 101, 96, '#fcffff', 500)
  text(g, 'km/h', 320, 157, 20, '#ced8e4')
  rounded(g, 291, 183, 58, 28, 9, '#204b4e')
  text(g, v ? (reverse ? 'R' : 'D') : 'READY', 320, 197, v ? 21 : 14, '#72ffcb')
  return map
}
function navigation(type) {
  const { g, map } = panel(864, 462),
    light = type === 1,
    accent = skins[type][4]
  const fg = light ? '#1a2430' : '#f4faff'
  g.fillStyle = light ? '#eef2f7' : '#101c2a'
  g.fillRect(0, 0, 864, 462)
  g.save()
  g.beginPath()
  g.rect(286, 0, 578, 395)
  g.clip()
  g.fillStyle = light ? '#dae4da' : '#182f39'
  g.fillRect(286, 0, 578, 462)
  g.translate(667, 361)
  g.scale(0.239, 0.239)
  g.lineCap = 'round'
  function contour(p) {
    g.beginPath()
    p.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z)))
  }
  for (let a of data.shore) {
    contour(a.p)
    g.fillStyle = light ? '#8fc8ee' : '#15537c'
    g.fill()
  }
  for (let r of data.roads) {
    contour(r.p)
    g.strokeStyle = light ? '#fff' : '#57737c'
    g.lineWidth = max(4, r.w)
    g.stroke()
  }
  g.restore()
  for (let [label, x, y] of [
    ['教学区', 748, 260],
    ['图书馆', 583, 245],
    ['生活区', 508, 113],
  ]) {
    text(g, label, x, y, 22, light ? '#5c6776' : '#acc4d4')
  }
  rounded(g, 331, 11, 353, 46, 14, light ? '#ffffff' : '#132637')
  text(g, '广东工业大学  ·  大学城校区', 507, 34, 22, light ? '#1c334b' : '#f6fcff')
  text(g, skins[type][0], 143, 48, 35, fg)
  if (!light) {
    text(g, type <= 1 ? 'EV   •   纯电' : 'COMFORT', 143, 117, 34, accent)
    text(g, '校园漫游', 143, 177, 31, '#b7cad7')
    for (let i = 0; i < 18; i++) rounded(g, 39 + i * 12, 278, 8, 23, 2, i < 14 ? accent : '#45556a')
    text(g, type <= 1 ? '电量    82%' : '续航    386 km', 143, 336, 25, '#e1eefa')
  }
  g.fillStyle = light ? '#f8f9fc' : '#0a131d'
  g.fillRect(0, 393, 864, 69)
  for (let k = 0; k < 6; k++)
    text(g, ['22.0°', 'AUTO', '导航', '车辆', '空调', '22.0°'][k], 68 + k * 145, 428, 25, fg)
  return map
}
function emblem(t) {
  const { g, map } = panel(256, 256)
  g.translate(128, 128)
  const e = (x, y, a, b, color = '#e4e9ef', width = 9, fill = false) => {
    g.beginPath()
    g.ellipse(x, y, a, b, 0, 0, PI * 2)
    g.lineWidth = width
    g.strokeStyle = color
    if (fill) {
      g.fillStyle = color
      g.fill()
    } else g.stroke()
  }
  if (t === 0) text(g, 'BYD', 0, 4, 91, '#d3dfeb', 800)
  if (t === 1) {
    g.fillStyle = '#d9e0e7'
    g.beginPath()
    g.moveTo(0, 101)
    g.lineTo(-19, -57)
    g.quadraticCurveTo(-59, -70, -73, -45)
    g.lineTo(-103, -71)
    g.quadraticCurveTo(-52, -91, -14, -88)
    g.lineTo(0, -69)
    g.lineTo(14, -88)
    g.quadraticCurveTo(52, -91, 103, -71)
    g.lineTo(73, -45)
    g.quadraticCurveTo(59, -70, 19, -57)
    g.closePath()
    g.fill()
    g.strokeStyle = '#e9eef2'
    g.lineWidth = 7
    g.beginPath()
    g.moveTo(-113, -84)
    g.quadraticCurveTo(0, -127, 113, -84)
    g.stroke()
  }
  if (t === 2) {
    e(0, 0, 114, 114, '#c2cdd6')
    e(0, 0, 77, 77, '#f1f2ef', 0, true)
    for (let i of [0, PI]) {
      g.fillStyle = '#2474af'
      g.beginPath()
      g.moveTo(0, 0)
      g.arc(0, 0, 76, i, i + PI / 2)
      g.fill()
    }
    text(g, 'B M W', 0, -93, 24, '#ffffff')
  }
  if (t === 3) {
    e(0, 0, 106, 106)
    for (let i = 0; i < 3; i++) {
      g.rotate((PI * 2) / 3)
      g.fillStyle = '#d6e0e4'
      g.beginPath()
      g.moveTo(0, -103)
      g.lineTo(16, 7)
      g.lineTo(-16, 7)
      g.fill()
    }
  }
  if (t === 4) {
    e(0, 0, 113, 72)
    e(0, 0, 30, 68)
    e(0, -30, 84, 34)
  }
  return map
}
export function makeModern(type, grain) {
  const root = new T.Group(),
    rim = new T.Group(),
    tilt = new T.Group()
  const [name, tone, trim, strip] = skins[type]
  const seal = type === 0,
    modelY = type === 1,
    german = type === 2,
    boxy = type === 3,
    simple = type === 4
  const paint = (color, roughness = 0.41, metalness = 0.16, map = null) =>
    new T.MeshStandardMaterial({ color, roughness, metalness, map })
  const screen = (map, color = 0xffffff) => new T.MeshBasicMaterial({ map, color, toneMapped: false })
  const upper = paint(tone, 0.62, 0.03, grain),
    leather = paint(0x252529, 0.54, 0.035, grain),
    soft = paint(trim, 0.46, 0.06, grain)
  const chrome = paint(0xc5ced4, 0.279, 0.74),
    alloy = paint(0x585e67, 0.36, 0.58),
    black = paint(0x080c11, 0.34, 0.11)
  const ambient = screen(null, strip),
    body = paint(0x6687a6, 0.265, 0.46),
    wood = modelY ? paint(0xffffff, 0.46, 0.052, veneer()) : soft
  const bucket = new Map()
  let parent = root
  function mesh(mat, geo, x, y, z, rx = 0, ry = 0, rz = 0) {
    geo.rotateX(rx)
    geo.rotateY(ry)
    geo.rotateZ(rz)
    geo.translate(x, y, z)
    let list = bucket.get(parent)
    if (!list) bucket.set(parent, (list = new Map()))
    if (!list.has(mat)) list.set(mat, [])
    list.get(mat).push(geo.index ? geo.toNonIndexed() : geo)
  }
  function box(m, x, y, z, w, h, d, r = 0, rx = 0, ry = 0, rz = 0) {
    mesh(m, r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d), x, y, z, rx, ry, rz)
  }
  const plate = (m, x, y, z, w, h, rx = 0, ry = 0) => mesh(m, new T.PlaneGeometry(w, h), x, y, z, rx, ry)
  const ring = (m, x, y, z, r, b, n = 44, k = 8) => mesh(m, new T.TorusGeometry(r, b, k, n), x, y, z)
  const disc = (m, x, y, z, r, l) => mesh(m, new T.CylinderGeometry(r, r, l, 40), x, y, z, PI / 2)
  const hoodY = boxy ? -0.411 : modelY ? -0.54 : -0.464
  box(body, 0.317, hoodY, -1.576, 1.719, 0.104, 1.271, 0.051, 0.072)
  for (let s of [-1, 1]) {
    const x = 0.317 + s * 0.669
    box(body, x, hoodY + 0.049, -1.562, 0.082, 0.046, 1.212, 0.021, 0.074, -s * 0.08)
    if (boxy) {
      box(black, x, hoodY + 0.089, -1.98, 0.14, 0.029, 0.149, 0.014)
      box(paint(0xe2d4b0, 0.23, 0.3), x, hoodY + 0.112, -1.98, 0.122, 0.05, 0.135, 0.021)
    }
    const ax = s < 0 ? -0.78 : 1.085
    box(upper, ax, -0.412, -0.66, 0.214, 0.241, 0.84, 0.046, 0, s * 0.04)
    box(soft, ax, -0.398, -0.641, 0.221, 0.133, 0.832, 0.029, 0, s * 0.04)
    box(black, ax, -0.306, -0.715, 0.196, 0.049, 0.682, 0.021)
    const lean = boxy ? 0.18 : 0.612
    box(black, ax, 0.037, -0.81, 0.089, 1.158, 0.094, 0.033, lean, -s * 0.103, s * 0.063)
    box(
      modelY ? soft : upper,
      ax - s * 0.022,
      0.021,
      -0.761,
      0.091,
      1.096,
      0.076,
      0.035,
      lean,
      -s * 0.113,
      s * 0.066
    )
  }
  // Dashboard, demister slots, wraparound trim and hidden ventilation louvre.
  box(upper, 0.197, -0.454, -0.808, 2.071, 0.198, 0.438, 0.049, 0.09)
  box(upper, 0.197, -0.368, -0.933, 2.076, 0.163, 0.239, 0.035)
  box(soft, 0.193, -0.457, -0.707, 2.08, 0.197, 0.223, 0.034)
  box(black, 0.187, -0.362, -0.685, 2.064, 0.083, 0.124, 0.023)
  box(upper, 0.192, -0.331, -0.692, 2.042, 0.029, 0.132, 0.013)
  for (let j = 0; j < 3; j++) box(alloy, 0.182, -0.334 - j * 0.009, -0.621, 2.004, 0.002, 0.021)
  for (let i = 0; i < 76; i++) box(soft, -0.74 + i * 0.024, -0.3161, -0.679, 0.014, 0.0017, 0.0014)
  for (let i = -1; i <= 2; i++)
    for (let j = 0; j < 4; j++) box(black, i * 0.411, -0.283, -0.941 + j * 0.013, 0.322, 0.004, 0.008)
  box(black, 0.186, -0.344, -0.614, 2.071, 0.049, 0.029, 0.009)
  box(wood, 0.211, -0.378, -0.61, 2.05, modelY ? 0.063 : 0.048, 0.029, 0.009)
  if (!seal) box(modelY || simple ? chrome : ambient, 0.207, -0.353, -0.592, 2.02, 0.0037, 0.004)
  if (seal)
    for (let side of [-1, 1]) {
      for (let i = 0; i < 32; i++) {
        const u = i / 32,
          x = 0.34 + side * (u + 0.03) * 0.883,
          y = -0.375 + 0.019 * sin(u * PI * 1.92)
        box(soft, x, y, -0.574, 0.032, 0.048, 0.032, 0, 0, 0, side * cos(u * PI * 1.92) * 0.13)
        box(ambient, x, y + 0.024, -0.554, 0.032, 0.003, 0.006, 0, 0, side * cos(u * PI * 1.92) * 0.13)
      }
    }
  if (boxy) {
    for (let x of [-0.396, 0.304, 0.465, 0.886]) {
      disc(black, x, -0.36, -0.589, 0.063, 0.058)
      ring(chrome, x, -0.36, -0.557, 0.061, 0.004)
      ring(alloy, x, -0.36, -0.554, 0.052, 0.0036)
      for (let i = 0; i < 10; i++) {
        let a = (PI * 2 * i) / 10
        box(
          chrome,
          x + cos(a) * 0.031,
          -0.36 + sin(a) * 0.031,
          -0.548,
          0.043,
          0.004,
          0.012,
          0.002,
          0,
          0,
          a + 0.21
        )
      }
      disc(alloy, x, -0.36, -0.538, 0.018, 0.015)
    }
    box(chrome, 0.759, -0.308, -0.579, 0.295, 0.021, 0.052, 0.009)
    box(leather, 0.761, -0.305, -0.558, 0.242, 0.024, 0.037, 0.011)
  } else if (!modelY) {
    for (let x of [-0.396, 0.827]) {
      box(alloy, x, -0.335, -0.597, 0.197, 0.084, 0.066, 0.021)
      box(black, x, -0.335, -0.558, 0.176, 0.066, 0.021, 0.01)
      for (let i = -2; i < 3; i++) box(upper, x, -0.335 + i * 0.011, -0.542, 0.157, 0.005, 0.013, 0.002, -0.2)
      box(chrome, x, -0.335, -0.529, 0.045, 0.009, 0.019, 0.003)
    }
  }
  // Standalone tablets, twin displays, or a continuous wide panel.
  const dual = boxy || german
  const sx = modelY ? 0.425 : dual ? 0.382 : 0.444,
    sy = modelY ? -0.232 : dual ? -0.242 : simple ? -0.242 : -0.231,
    sz = dual ? -0.754 : -0.682
  const sw = simple ? 0.282 : dual ? 0.354 : 0.341,
    sh = dual ? 0.148 : sw * 0.534
  const toe = modelY ? 0 : dual ? -0.068 : -0.17,
    tiltAngle = -0.094
  if (!modelY) {
    if (simple) box(upper, 0, -0.297, -0.871, 0.482, 0.263, 0.218, 0.053)
    if (!dual) box(black, 0, -0.237, -0.766, 0.359, 0.153, 0.044, 0.017, tiltAngle)
    else box(black, 0.178, -0.243, -0.786, 0.776, 0.174, 0.057, 0.022, tiltAngle)
    box(alloy, 0, -0.237, -0.737, 0.351, 0.147, 0.009, 0.004, tiltAngle)
  } else {
    box(upper, 0, -0.374, -0.786, 0.45, 0.133, 0.201, 0.056)
  }
  const lcd = screen(modelY ? panel(202, 158).map : instrument(type, 0))
  lcd.map.generateMipmaps = false
  lcd.map.minFilter = T.LinearFilter
  lcd.map.anisotropy = 1
  if (!modelY) plate(lcd, 0, -0.237, -0.728, 0.344, 0.138, tiltAngle)
  box(chrome, sx, sy, sz - 0.013, sw + 0.023, sh + 0.022, 0.025, 0.012, tiltAngle, toe)
  box(black, sx, sy, sz, sw + 0.021, sh + 0.021, 0.023, 0.011, tiltAngle, toe)
  plate(screen(navigation(type)), sx - 0.002, sy + 0.001, sz + 0.014, sw, sh, tiltAngle, toe)
  const frame = new T.Group(),
    pointer = new T.Group()
  frame.position.set(sx - 0.002, sy + 0.001, sz + 0.014)
  frame.rotation.set(tiltAngle, toe, 0, 'YXZ')
  root.add(frame)
  frame.add(pointer)
  for (let pass = 0; pass < 2; pass++) {
    const arrow = new T.Shape()
    arrow.moveTo(0, 0.0104)
    arrow.lineTo(-0.008, -0.008)
    arrow.lineTo(0, -0.005)
    arrow.lineTo(0.008, -0.008)
    arrow.closePath()
    const pin = new T.Mesh(new T.ShapeGeometry(arrow), screen(null, pass ? 0x1489db : 0xffffff))
    pin.scale.setScalar(pass ? 1 : 1.38)
    pin.position.z = 0.001 + pass * 0.00035
    pointer.add(pin)
  }
  if (modelY) plate(lcd, sx - 0.112, sy + 0.002, sz + 0.018, 0.102, 0.097, tiltAngle)
  if (!dual) {
    box(black, sx, sy - 0.11, sz - 0.065, 0.081, 0.108, 0.078, 0.02)
    box(black, sx, -0.405, -0.566, 0.283, 0.046, 0.066, 0.011)
    for (let d of [-1, 1]) {
      disc(alloy, sx + d * 0.146, -0.402, -0.532, 0.029, 0.045)
      ring(chrome, sx + d * 0.146, -0.402, -0.505, 0.022, 0.003)
    }
  }
  // Driver's wheel, off-centre grip contours and brushed control inserts.
  root.add(tilt)
  tilt.add(rim)
  parent = tilt
  if (!modelY)
    for (let s of [-1, 1]) {
      box(upper, s * 0.153, 0.01, -0.061, 0.194, 0.016, 0.027, 0.007, 0, 0, s * 0.069)
      box(black, s * 0.228, 0.017, -0.063, 0.072, 0.036, 0.037, 0.012, 0, 0, s * 0.069)
      for (let i = 0; i < 4; i++)
        box(i === 0 ? chrome : alloy, s * (0.216 + i * 0.009), 0.017, -0.045, 0.0025, 0.028, 0.002)
    }
  parent = rim
  tilt.position.set(0, boxy ? -0.295 : -0.288, -0.54)
  tilt.rotation.x = -0.235
  const radius = boxy ? 0.199 : modelY ? 0.182 : 0.19
  ring(leather, 0, 0, 0, radius, 0.018, 104, 14)
  ring(german ? soft : alloy, 0, 0, 0.012, radius - 0.012, 0.0015, 88, 6)
  for (let i = 0; i < 88; i++) {
    const a = (2 * PI * i) / 88
    box(
      german ? ambient : soft,
      (radius - 0.012) * cos(a),
      (radius - 0.012) * sin(a),
      0.014,
      0.0015,
      0.005,
      0.0015,
      0,
      0,
      0,
      a + 0.194
    )
  }
  for (let s of [-1, 1]) {
    const x = radius * s
    box(leather, x * 0.971, 0.022, 0.003, 0.037, 0.092, 0.038, 0.016, 0, 0, s * 0.22)
    box(alloy, x * 0.601, 0.009, -0.008, 0.161, 0.061, 0.024, 0.011, 0, 0, s * 0.084)
    box(chrome, x * 0.601, -0.017, 0.004, 0.146, 0.008, 0.019, 0.003, 0, 0, s * 0.061)
    box(black, x * 0.6, 0.012, 0.008, 0.116, 0.043, 0.015, 0.006, 0, 0, s * 0.091)
    if (modelY) {
      ring(chrome, x * 0.615, 0.011, 0.022, 0.012, 0.002, 24, 6)
      disc(upper, x * 0.615, 0.011, 0.022, 0.011, 0.008)
    } else
      for (let i = -1; i < 2; i++) {
        box(
          i ? alloy : chrome,
          x * 0.601 + i * 0.027,
          0.013 + i * s * 0.002,
          0.02,
          0.021,
          0.017,
          0.008,
          0.003
        )
        box(i ? ambient : black, x * 0.601 + i * 0.027, 0.013 + i * s * 0.002, 0.025, 0.01, 0.002, 0.001)
      }
  }
  if (!modelY) {
    for (let s of [-1, 1]) box(chrome, s * 0.031, -0.114, 0.002, 0.016, 0.146, 0.02, 0.006, 0, 0, -s * 0.317)
    box(upper, 0, -0.111, -0.006, 0.049, 0.126, 0.024, 0.011)
  }
  if (seal || modelY) {
    box(leather, 0, 0.003, 0.016, 0.157, 0.104, 0.049, 0.024)
  } else {
    disc(leather, 0, 0, 0.009, 0.066, 0.059)
    ring(black, 0, 0, 0.038, 0.058, 0.0038)
  }
  const logo = screen(emblem(type))
  logo.alphaTest = 0.5
  plate(logo, 0, 0.006, 0.043, 0.076, 0.076)
  if (german || boxy) box(german ? ambient : chrome, 0, radius, 0.004, 0.009, 0.041, 0.039, 0.004)
  for (const [host, materials] of bucket)
    for (const [mat, parts] of materials) {
      host.add(new T.Mesh(parts.length === 1 ? parts[0] : mergeGeometries(parts), mat))
    }
  root.name = 'Cabin · ' + name
  let lastSpeed = Infinity,
    lastPaint
  function update(speed, steer, record, state) {
    pointer.visible = !!state && Number.isFinite(state.x) && Number.isFinite(state.z)
    if (pointer.visible) {
      pointer.position.set(
        sw * ((667 + state.x * 0.239) / 864 - 0.5),
        sh * (0.5 - (361 + state.z * 0.239) / 462),
        0
      )
      pointer.rotation.z = -(state.angle || 0)
    }
    if (lastPaint !== record.paint) {
      body.color.set(record.paint)
      lastPaint = record.paint
    }
    rim.rotation.z = -T.MathUtils.clamp(steer, -1, 1) * (modelY ? 1.85 : 2.15)
    const v = Math.round(abs(speed))
    if (lastSpeed === Math.round(speed)) return
    lastSpeed = Math.round(speed)
    if (modelY) {
      const g = lcd.map.image.getContext('2d')
      g.fillStyle = '#eef2f7'
      g.fillRect(0, 0, 202, 158)
      text(g, String(v), 101, 52, 96, '#293138')
      text(g, 'km/h', 101, 113, 24, '#667384')
      text(g, v ? (speed < 0 ? 'R  ·  REVERSE' : 'D  ·  DRIVE') : 'READY', 101, 144, 17, '#194e85')
      lcd.map.needsUpdate = true
    } else {
      instrument(type, v, lcd.map, speed < 0)
      lcd.map.needsUpdate = true
    }
  }
  return { root, update }
}
