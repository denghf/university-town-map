// LH-07 virtual cockpit. All dimensions are relative to the pilot's eye.
// The primary gauges share one immutable atlas, with animated UVs.
// A separate small texture carries the moving map and landing aid.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { canvasTex, clamp, lerp } from './geometry.js'
import { flightTopKmh } from './flight.js'
import { airInstruments } from './ui/airInstruments.js'
const { sin, cos, PI, round, abs } = Math,
  TAU = PI * 2
const V = (...v) => new T.Vector3(...v)
const white = '#f4fff8',
  pale = '#a7c4c9',
  green = '#74f7b4',
  yellow = '#ffc332',
  cyan = '#67e0f7'
const lines = ['PARK', 'CLB', 'MAN', 'TOUR', 'NAV', 'LAND']
function instruments() {
  return canvasTex(2048, 1024, (c) => {
    function box(x, y, w, h, col, r = 0) {
      c.fillStyle = col
      if (!r) c.fillRect(x, y, w, h)
      else {
        c.beginPath()
        c.roundRect(x, y, w, h, r)
        c.fill()
      }
    }
    function text(str, x, y, size, col = white, weight = 650, max = 9999) {
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = col
      c.font = weight + ' ' + size + 'px Arial, sans-serif'
      c.fillText(str, x, y, max)
    }
    function path(pts, col, w = 3, fill = false) {
      c.beginPath()
      for (const [x, y] of pts) c.lineTo(x, y)
      if (fill) {
        c.closePath()
        c.fillStyle = col
        c.fill()
      } else {
        c.lineWidth = w
        c.strokeStyle = col
        c.stroke()
      }
    }
    function circle(x, y, r, col, w = 0, a = 0, b = TAU) {
      c.beginPath()
      c.arc(x, y, r, a, b)
      if (w) {
        c.lineWidth = w
        c.strokeStyle = col
        c.stroke()
      } else {
        c.fillStyle = col
        c.fill()
      }
    }
    // A moving blue/ochre sphere behind a fixed flight-director reticle.
    const band = c.createLinearGradient(0, 506, 0, 1012)
    ;[
      [0, '#104375'],
      [0.499, '#48a9e5'],
      [0.5, '#a56336'],
      [1, '#482819'],
    ].forEach(([t, v]) => band.addColorStop(t, v))
    box(0, 506, 754, 506, band)
    box(0, 757, 754, 4, white)
    for (let i = -10; i <= 10; i++) {
      if (!i) continue
      const w = i % 2 ? 21 : 51,
        y = 759 + i * 22
      box(377 - w, y - 1.6, w * 2, 3.2, white)
      if (i % 2 === 0) for (const d of [-1, 1]) text(abs(i * 5), 377 + d * 68, y, 17)
    }
    // Instrument face with transparent aperture and luminous engraved indices.
    box(0, 0, 980, 480, '#071720')
    box(0, 0, 980, 70, '#162b37')
    box(0, 399, 980, 81, '#0e2128')
    box(0, 69, 980, 2, '#578291')
    box(0, 398, 980, 2, '#426570')
    for (const d of [-1, 1]) {
      const left = d < 0,
        x = 490 + d * 339,
        v = 490 + d * 197
      box(x - 104, 98, 208, 270, '#1b303e', 8)
      for (let i = -5; i <= 5; i++) {
        const y = 230 + i * 25
        box(x + d * 77, y, d * (i % 2 === 0 ? 25 : 16), 3, pale)
      }
      box(x - 103, 171, 206, 118, white, 9)
      box(x - 99, 175, 198, 110, '#071018', 6)
      text(left ? 'GS' : 'ALT', x, 37, 43, left ? cyan : green)
      text(left ? 'KM/H' : 'M', x, 333, 32, pale)
      box(v - 10, 102, 20, 260, '#395565', 3)
    }
    circle(490, 234, 174, '#020608')
    c.save()
    c.globalCompositeOperation = 'destination-out'
    circle(490, 234, 162, '#fff')
    c.restore()
    circle(490, 234, 165, '#708692', 4)
    for (let i = -6; i <= 6; i++) {
      c.save()
      c.translate(490, 234)
      c.rotate((i * PI) / 18)
      box(-2, -160, 4, i % 3 ? 11 : 21, white)
      c.restore()
    }
    for (const s of [-1, 1]) {
      const p = [
        [490 + 132 * s, 234],
        [490 + 57 * s, 234],
        [490 + 42 * s, 252],
        [490 + 16 * s, 232],
      ]
      path(p, '#30280e', 16)
      path(p, yellow, 9)
    }
    circle(490, 234, 7, '#1d1711')
    circle(490, 234, 4, yellow)
    text('HDG', 384, 35, 35, pale)
    circle(582, 22, 6, green, 3)
    text('V/S', 105, 440, 30, pale)
    text('m/s', 263, 441, 23, pale)
    text('NR', 719, 440, 30, pale)
    text('%', 882, 440, 30, pale)
    circle(37, 36, 8, green)
    // Standby rotor tachometer and vertical speed dials.
    for (const [k, name] of ['NR', 'V/S'].entries()) {
      const x = 1242 + 510 * k,
        y = 247
      const bg = c.createRadialGradient(x, y - 120, 10, x, y, 252)
      bg.addColorStop(0, '#2b383e')
      bg.addColorStop(0.8, '#141e25')
      bg.addColorStop(1, '#020507')
      circle(x, y, 239, bg)
      circle(x, y, 229, '#5c6668', 3)
      if (!k) {
        // Scale is 0–120% from -2.42 to +2.42 rad relative to 12 o'clock.
        circle(x, y, 196, green, 14, 1.46 - PI / 2, 1.69 - PI / 2)
        circle(x, y, 197, '#f2552d', 11, 1.83 - PI / 2, 2.42 - PI / 2)
      }
      for (let i = 0; i <= 40; i++) {
        const a = lerp(-2.42, 2.42, i / 40)
        c.save()
        c.translate(x, y)
        c.rotate(a)
        box(-3, -218, 6, i % 5 ? 18 : 34, white)
        c.restore()
        if (i % 5 === 0) text(k ? (i / 5) * 4 - 16 : (i / 5) * 15, x + sin(a) * 153, y - cos(a) * 153, 34)
      }
      text(name, x, y - 60, 45, white)
      text(k ? 'm/s' : '%', x, y + 78, 34, cyan)
      text('LH  •  07', x, y + 151, 23, pale)
      const glaze = c.createLinearGradient(x, y - 230, x, y)
      glaze.addColorStop(0, 'rgba(237,251,255,.16)')
      glaze.addColorStop(1, 'rgba(200,236,255,0)')
      circle(x, y, 234, glaze)
    }
    Array.from('0123456789+−').forEach((d, i) => text(d, 811 + i * 63, 577, 91, white, 700, 59))
    lines.forEach((d, i) => text(d, 839 + i * 118, 677, 47, green, 700, 112))
    path(
      [
        [1170, 900],
        [1190, 920],
        [1170, 940],
        [1150, 920],
      ],
      '#ff77ec',
      0,
      true
    )
    circle(1230, 917, 10, white)
    path(
      [
        [1282, 936],
        [1300, 902],
        [1318, 936],
      ],
      yellow,
      0,
      true
    )
    box(780, 714, 690, 62, '#162028')
    text('岭航 07   /   校园航拍', 1125, 745, 42, white, 700)
    ;['BAT', 'GEN', 'NAV', 'BCN', 'CAM', 'AUX'].forEach((d, i) => text(d, 1540 + 85 * i, 550, 29))
    text('118.250', 1739, 634, 86, '#ffc271')
    text('COM  1     /     MON', 1739, 719, 40, pale)
    text('LH-07', 1852, 838, 57, white, 800)
    text('PUSH', 1852, 926, 38, '#ffd899')
    // A 360 degree repeating compass strip with half-screen margins at wrap.
    for (let j = -8; j <= 80; j++) {
      const x = 887 + j * 10.6,
        v = (j + 72) % 72
      box(x - 1, 798, 2, j % 2 ? 8 : 17, white)
      if (j % 6 === 0)
        text(
          ['N', 'E', 'S', 'W'][v / 18] || String(v * 5).padStart(3, '0'),
          x,
          835,
          25,
          v % 18 ? white : cyan
        )
    }
    box(786, 890, 22, 22, white)
    box(830, 887, 18, 103, white)
    path(
      [
        [824, 891],
        [839, 876],
        [854, 891],
      ],
      white,
      3,
      true
    )
    box(881, 890, 56, 56, cyan)
    box(955, 890, 56, 56, green)
    box(1023, 890, 56, 56, yellow)
    const glint = c.createLinearGradient(0, 0, 0, 479)
    glint.addColorStop(0, 'rgba(204,233,246,.13)')
    glint.addColorStop(0.5, 'rgba(214,238,249,0)')
    box(0, 0, 980, 480, glint)
  })
}

// Compose the glowing dial faces in one draw. The UV buffer is small and
// independent of the static mesh. Coordinates on the PFD are in atlas pixels.
function faces(parent) {
  const xyz = [],
    idx = [],
    tex = [],
    rods = []
  const scale = 0.000444
  const sx = (x) => (x - 490) * scale - 0.002,
    sy = (y) => (240 - y) * scale + 0.017
  function card(x, y, w, h, z, u, v, a, b) {
    const k = xyz.length / 3
    xyz.push(
      x - w / 2,
      y + h / 2,
      z,
      x - w / 2,
      y - h / 2,
      z,
      x + w / 2,
      y - h / 2,
      z,
      x + w / 2,
      y + h / 2,
      z
    )
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3)
    const move = (x, y, w, h) => {
      const j = k * 2,
        L = x / 2048,
        R = (x + w) / 2048,
        A = 1 - y / 1024,
        B = 1 - (y + h) / 1024
      tex[j] = L
      tex[j + 1] = A
      tex[j + 2] = L
      tex[j + 3] = B
      tex[j + 4] = R
      tex[j + 5] = B
      tex[j + 6] = R
      tex[j + 7] = A
    }
    move(u, v, a, b)
    return { k, move }
  }
  const overlay = (x, y, w, h, ...src) => card(sx(x), sy(y), w * scale, h * scale, 0.052, ...src)
  const { k: adi } = overlay(490, 234, 332, 332, 0, 0, 332, 332)
  overlay(490, 240, 980, 480, 1, 1, 978, 478)
  const course = overlay(490, 440, 286, 64, 0, 794, 140, 58)
  overlay(490, 411, 5, 24, 1027, 897, 10, 10)
  const mode = overlay(657, 35, 110, 49, 0, 644, 116, 58)
  const bearing = overlay(490, 411, 32, 32, 1148, 898, 44, 44)
  const bank = overlay(490, 99, 29, 28, 1280, 900, 40, 38)
  const speed = overlay(293, 229, 16, 6, 886, 896, 24, 24)
  const height = overlay(687, 229, 16, 6, 960, 896, 24, 24)
  function digits(x, y, h, n, leading = false, plus = false) {
    const spacing = h * 0.586
    const fields = []
    for (let i = 0; i < n; i++)
      fields.push(overlay(x + (i - (n - 1) * 0.5) * spacing, y, spacing, h, 0, 0, 0, 0))
    return (val) => {
      const num = abs(round(val))
      for (let i = 0; i < n; i++) {
        const place = 10 ** (n - i - 1),
          sign = plus && !i
        const d = sign
          ? val < 0
            ? 11
            : 10
          : num < place && i < n - 1 && !leading
            ? -1
            : Math.floor(num / place) % 10
        const { move } = fields[i]
        if (d < 0) move(1445, 890, 8, 8)
        else move(781 + d * 63, 527, 61, 100)
      }
    }
  }
  const showSpeed = digits(151, 231, 98, 3, true),
    showAlt = digits(829, 231, 98, 3, true)
  const heading = digits(505, 34, 64, 3, true),
    climb = digits(176, 439, 51, 3, true, true),
    rpm = digits(804, 439, 56, 3, true)
  const point = overlay(191, 454, 12, 12, 1218, 905, 24, 24)
  card(-0.439, -0.09, 0.166, 0.015, 0.045, 782, 715, 684, 60)
  card(-0.438, -0.154, 0.221, 0.021, 0.046, 1499, 525, 507, 50)
  card(-0.438, 0.103, 0.107, 0.028, 0.049, 1510, 581, 457, 98)
  card(-0.439, 0.071, 0.077, 0.013, 0.049, 1510, 691, 457, 57)
  card(0.286, 0.111, 0.061, 0.022, 0.046, 1711, 788, 304, 95)
  for (let i = 0; i < 2; i++) {
    const cx = -0.515 + i * 0.154,
      cy = -0.009
    card(cx, cy, 0.124, 0.124, 0.045, 1002 + i * 510, 7, 480, 480)
    const { k } = card(cx, cy, 0.005, 0.056, 0.047, 828, 878, 22, 107)
    rods.push((t) => {
      const a = clamp(t, 0, 1) * 4.84 - 2.42
      for (let j = 0; j < 4; j++) {
        const x = j < 2 ? -0.0021 : 0.0021,
          y = j === 1 || j === 2 ? -0.008 : 0.051
        const q = 3 * (k + j)
        xyz[q] = cx + x * cos(a) + y * sin(a)
        xyz[q + 1] = cy - x * sin(a) + y * cos(a)
      }
    })
  }
  const geo = new T.BufferGeometry(),
    pos = new T.Float32BufferAttribute(xyz, 3),
    uv = new T.Float32BufferAttribute(tex, 2)
  pos.setUsage(T.DynamicDrawUsage)
  uv.setUsage(T.DynamicDrawUsage)
  geo.setIndex(idx)
  geo.setAttribute('position', pos)
  geo.setAttribute('uv', uv)
  const surface = new T.MeshBasicMaterial({
    map: instruments(),
    toneMapped: false,
    transparent: true,
    depthWrite: false,
  })
  const face = new T.Mesh(geo, surface)
  face.renderOrder = 2
  face.name = '主飞行显示器与备用表'
  parent.add(face)
  return (st, night) => {
    const f = st.flight,
      V = st.speed * 3.6,
      H = st.alt
    const dir = ((((st.angle * 180) / PI) % 360) + 360) % 360
    const rate = round(f.vy * 10) / 10,
      decimal = abs(rate) < 10
    heading(round(dir) % 360)
    showSpeed(V)
    showAlt(H)
    rpm(f.rpm * 100)
    climb(decimal ? rate * 10 : rate)
    point.move(decimal ? 1218 : 1445, 905, 24, 24)
    const d = f.goal ? Math.atan2(f.goal.x - st.x, st.z - f.goal.z) - st.angle : 0
    const offset = (Math.atan2(sin(d), cos(d)) * 180) / PI
    bearing.move(f.goal && f.dist > 2 ? 1148 : 1445, 898, 44, 44)
    const x = sx(490 + clamp(offset * 4.33, -131, 131))
    for (let i = 0; i < 4; i++) xyz[3 * (bearing.k + i)] = x + (i < 2 ? -0.007 : 0.007)
    course.move(817 + dir * 2.12, 794, 140, 62)
    mode.move(
      781 + 118 * ({ park: 0, depart: 1, manual: 2, tour: 3, goto: 4, land: 5 }[f.mode] ?? 2),
      646,
      116,
      62
    )
    rods[0](f.rpm / 1.2)
    rods[1](0.5 + f.vy / 32)
    for (const [k, t] of [
      [speed.k, V / flightTopKmh],
      [height.k, H / 240],
    ]) {
      const v = sy(359 - 255 * clamp(t, 0, 1))
      xyz[k * 3 + 1] = xyz[(k + 3) * 3 + 1] = v + 0.0013
      xyz[(k + 1) * 3 + 1] = xyz[(k + 2) * 3 + 1] = v - 0.0013
    }
    const S = sin(f.roll),
      C = cos(f.roll)
    for (let i = 0; i < 4; i++) {
      const k = (adi + i) * 2,
        x = i < 2 ? -156 : 156,
        y = i === 0 || i === 3 ? -156 : 156
      // Five degrees span 22 atlas pixels. The pitch scale and pitch
      // translation must use the same angular calibration at any bank.
      tex[k] = (377 + x * C + y * S) / 2048
      tex[k + 1] = 1 - (759 + y * C - x * S - f.pitch * ((22 * 36) / PI)) / 1024
      const dx = i < 2 ? -15 : 15,
        dy = i === 0 || i === 3 ? -147 : -119,
        j = 3 * (bank.k + i)
      xyz[j] = sx(490 + C * dx + S * dy)
      xyz[j + 1] = sy(234 - S * dx + C * dy)
    }
    pos.array.set(xyz)
    uv.array.set(tex)
    pos.needsUpdate = uv.needsUpdate = true
    surface.color.setScalar(night ? 0.88 : 1)
  }
}
const ink = 0x12191f,
  liner = 0x29343d,
  carbon = 0x354048,
  slate = 0x485762,
  chrome = 0xb0b9ba
const satin = 0x7d8e98,
  ivory = 0xc2c5bd,
  safety = 0xe63923,
  ochre = 0xe7b250
// Each rigid part shares a single vertex-colour batch, including its screws,
// trim and switches. The fine embossed finish is reused on all metalwork.
class Parts {
  p = []
  n = []
  i = []
  c = []
  uv = []
  add(g, col, x = 0, y = 0, z = 0) {
    const { position: p, normal: n } = g.attributes,
      k = this.p.length / 3,
      t = new T.Color(col)
    for (let j = 0; j < p.count; j++) {
      const X = x + p.getX(j),
        Y = y + p.getY(j),
        Z = z + p.getZ(j)
      this.p.push(X, Y, Z)
      this.n.push(n.getX(j), n.getY(j), n.getZ(j))
      this.c.push(t.r, t.g, t.b)
      this.uv.push(6 * X + 2 * Z, 6 * Y + 4.1 * Z)
    }
    if (g.index) for (let j = 0; j < g.index.count; j++) this.i.push(k + g.index.array[j])
    else for (let j = 0; j < p.count; j++) this.i.push(k + j)
  }
  box(x, y, z, w, h, d, c, r = 0, a = 0) {
    const g = r > 0.006 ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d)
    if (a) g.rotateZ(a)
    this.add(g, c, x, y, z)
  }
  disk(x, y, z, r, d, c, n = 16) {
    // The reverse end of a dial or a knob is recessed into its housing.
    const g = new T.CylinderGeometry(r, r, d, n).rotateX(PI / 2)
    if (g.groups.length === 3) g.index.count = g.groups[2].start
    this.add(g, c, x, y, z)
  }
  torus(x, y, z, r, t, c, n = 30) {
    this.add(new T.TorusGeometry(r, t, 5, n), c, x, y, z)
  }
  rod(a, b, r, c, n = 8, R = r) {
    const p = V(...a),
      q = V(...b),
      dir = q.clone().sub(p)
    const g = new T.CylinderGeometry(R, r, dir.length(), n, 1, true)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.normalize()))
    this.add(g, c, ...p.lerp(q, 0.5))
  }
  tube(points, r, c, n = 6) {
    this.add(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((p) => V(...p))),
        points.length * (r < 0.016 ? 2 : 3),
        r,
        n
      ),
      c
    )
  }
  screw(x, y, z, r = 0.0044) {
    this.disk(x, y, z, r, 0.0036, satin, 8)
    this.box(x, y, z + 0.002, r * 1.5, 0.0016, 0.001, ink, 0, 96 * x + 17 * y)
  }
  mesh(parent, mat, name) {
    const g = new T.BufferGeometry()
    for (const [attr, data, n] of [
      ['position', this.p, 3],
      ['normal', this.n, 3],
      ['uv', this.uv, 2],
      ['color', this.c, 3],
    ]) {
      g.setAttribute(attr, new T.Float32BufferAttribute(data, n))
    }
    g.setIndex(this.i)
    const o = new T.Mesh(g, mat)
    o.name = name
    parent.add(o)
    return o
  }
}
function gpsCase(b) {
  // Articulated flight display, mounted to the right edge of the console.
  b.rod([0.331, -0.004, -0.152], [0.418, 0.015, 0.012], 0.016, ink, 10)
  b.rod([0.353, -0.002, -0.111], [0.371, 0.002, -0.076], 0.022, satin, 10)
  b.box(0.397, 0.019, 0.015, 0.075, 0.113, 0.035, ink, 0.009)
  b.box(0.486, 0.02, 0.03, 0.313, 0.236, 0.059, carbon, 0.012)
  b.box(0.486, 0.02, 0.059, 0.297, 0.217, 0.012, ink, 0.007)
  b.box(0.486, 0.02, 0.065, 0.281, 0.191, 0.004, slate)
  b.box(0.486, 0.135, 0.044, 0.31, 0.009, 0.067, liner)
  for (const s of [-1, 1]) {
    b.screw(0.486 + s * 0.143, 0.119, 0.066, 0.0036)
    b.screw(0.486 + s * 0.143, -0.079, 0.066, 0.0036)
  }
  for (let i = -2; i <= 2; i++) {
    b.box(0.486 + i * 0.041, -0.083, 0.067, 0.028, 0.008, 0.006, liner, 0.002)
    b.box(0.486 + i * 0.041, -0.082, 0.071, 0.012, 0.002, 0.002, i === 0 ? 0x65ffc1 : ivory)
  }
}
function dashboard(b) {
  // Glare shield, brow, screen recess and tactile corner buttons.
  b.box(-0.149, -0.021, -0.078, 0.969, 0.389, 0.198, liner, 0.054)
  b.box(-0.149, -0.011, 0.015, 0.94, 0.357, 0.041, carbon, 0.032)
  b.box(-0.149, 0.171, -0.057, 0.997, 0.037, 0.281, ink, 0.018)
  b.box(-0.149, 0.182, -0.069, 0.984, 0.03, 0.285, slate, 0.014)
  b.box(-0.149, 0.167, 0.081, 0.931, 0.006, 0.008, satin)
  for (let i = 0; i < 18; i++) b.box(0.28 - i * 0.049, 0.193, -0.047, 0.027, 0.004, 0.079, ink)
  b.box(-0.002, 0.015, 0.038, 0.493, 0.291, 0.013, ink, 0.006)
  b.box(-0.002, 0.015, 0.043, 0.483, 0.281, 0.012, slate, 0.006)
  b.box(-0.002, 0.017, 0.047, 0.449, 0.228, 0.008, ink, 0.004)
  for (const s of [-1, 1]) {
    for (let j = -3; j <= 3; j++) {
      const x = s * 0.231 - 0.002,
        y = 0.017 + j * 0.031
      b.box(x, y, 0.052, 0.013, 0.022, 0.012, liner, 0.003)
      b.box(x, y, 0.058, 0.006, 0.002, 0.002, ivory)
    }
    for (const u of [-1, 1]) {
      b.screw(0.237 * s - 0.002, 0.017 + u * 0.131, 0.05, 0.0037)
      b.screw(-0.15 + s * 0.436, 0.004 + u * 0.141, 0.037)
      const x = s * 0.209 - 0.002,
        y = 0.017 + u * 0.127
      b.disk(x, y, 0.053, 0.012, 0.008, satin)
      b.disk(x, y, 0.061, 0.01, 0.018, ink, 12)
      b.box(x, y + 0.006, 0.071, 0.0019, 0.005, 0.001, ivory)
    }
  }
  // Control-panel annunciators and circuit breakers.
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.049
    b.box(x, 0.143, 0.051, 0.042, 0.012, 0.007, ink)
    b.box(x, 0.143, 0.055, 0.033, 0.006, 0.002, i === 0 ? 0x4ee39d : i === 1 ? ochre : slate)
    b.box(x, -0.108, 0.054, 0.034, 0.014, 0.011, liner, 0.002)
    b.box(x, -0.109, 0.06, 0.015, 0.002, 0.002, ivory)
  }
  // Left nav/com stack, backup gauges, switch guards and toggles.
  b.box(-0.438, 0.097, 0.04, 0.303, 0.081, 0.014, ink, 0.005)
  b.box(-0.438, 0.097, 0.044, 0.154, 0.065, 0.006, 0x190f09)
  for (const s of [-1, 1]) {
    const x = -0.438 + 0.111 * s
    b.disk(x, 0.098, 0.053, 0.026, 0.013, satin, 24)
    b.disk(x, 0.098, 0.067, 0.023, 0.023, liner, 18)
    b.disk(x, 0.098, 0.084, 0.015, 0.034, ink, 18)
    b.box(x, 0.108, 0.101, 0.003, 0.006, 0.001, ivory)
    const u = -0.438 + 0.077 * s
    b.disk(u, -0.009, 0.038, 0.071, 0.008, ink, 30)
    b.torus(u, -0.009, 0.045, 0.064, 0.0054, satin)
    b.torus(u, -0.009, 0.05, 0.061, 0.003, ink)
    b.disk(u, -0.009, 0.051, 0.007, 0.008, chrome, 14)
    for (const d of [-1, 1]) b.screw(u + 0.049 * d, 0.04, 0.041, 0.0032)
  }
  for (let i = 0; i < 6; i++) {
    const x = -0.438 + (i - 2.5) * 0.037
    b.disk(x, -0.12, 0.043, 0.012, 0.008, ink)
    b.disk(x, -0.12, 0.05, 0.009, 0.007, chrome, 6)
    const dest = [x, -0.12 + (i === 5 ? -0.013 : 0.013), 0.077]
    b.rod([x, -0.12, 0.05], dest, 0.0045, chrome)
    b.disk(...dest, 0.006, 0.009, i === 0 ? safety : ivory, 8)
  }
  for (const x of [-0.55, -0.51, -0.329]) {
    b.tube(
      [
        [x, -0.137, 0.042],
        [x, -0.134, 0.08],
        [x, -0.105, 0.08],
        [x, -0.103, 0.042],
      ],
      0.0031,
      x === -0.55 ? safety : satin
    )
  }
  // Pilot-side guarded fuel shutoff and ribbed trim controls.
  b.box(0.285, -0.019, 0.037, 0.063, 0.231, 0.011, liner, 0.006)
  for (let i = 0; i < 3; i++) {
    const y = -0.106 + i * 0.06
    b.disk(0.285, y, 0.047, 0.021, 0.011, satin, 20)
    b.disk(0.285, y, 0.068, 0.018, 0.034, ink)
    b.box(0.285, y + 0.01, 0.086, 0.003, 0.009, 0.002, ivory)
  }
  b.disk(0.285, 0.071, 0.055, 0.019, 0.024, safety, 20)
  b.tube(
    [
      [0.26, 0.063, 0.046],
      [0.26, 0.092, 0.08],
      [0.309, 0.092, 0.08],
      [0.309, 0.063, 0.046],
    ],
    0.0044,
    safety
  )
  // Under-panel wiring riser and adjustable air vents.
  b.box(-0.331, -0.423, 0.064, 0.235, 0.511, 0.203, carbon, 0.019)
  for (const x of [-0.4, -0.263]) {
    b.disk(x, -0.292, 0.173, 0.048, 0.03, ink)
    b.torus(x, -0.292, 0.189, 0.044, 0.005, satin, 23)
    for (let j = -2; j <= 2; j++)
      b.box(x, -0.292 + j * 0.013, 0.189, 0.073 - abs(j) * 0.008, 0.004, 0.006, slate)
  }
}
function canopy(b) {
  const bar = [
    [-0.334, -0.425, -1.246],
    [-0.337, -0.145, -1.264],
    [-0.339, 0.151, -1.166],
    [-0.346, 0.431, -0.838],
  ]
  b.tube(bar, 0.023, ink, 8)
  b.tube(
    bar.map(([x, y, z]) => [x + 0.004, y, z + 0.013]),
    0.013,
    slate
  )
  b.tube(
    bar.map(([x, y, z]) => [x + 0.012, y, z + 0.016]),
    0.002,
    chrome,
    4
  )
  for (const [x, y, z] of bar) b.screw(x, y, z + 0.025, 0.0046)
  b.tube(
    [
      [-1.054, -0.427, -0.581],
      [-0.843, -0.4, -1.039],
      [-0.326, -0.411, -1.24],
      [0.208, -0.406, -1.049],
      [0.455, -0.431, -0.59],
    ],
    0.049,
    liner,
    9
  )
  b.tube(
    [
      [-1, 0.335, -0.595],
      [-0.79, 0.437, -0.682],
      [-0.34, 0.465, -0.832],
      [0.109, 0.432, -0.711],
      [0.428, 0.343, -0.596],
    ],
    0.044,
    carbon,
    9
  )
  b.box(-0.32, 0.504, -0.115, 1.586, 0.129, 1.451, slate, 0.035)
  for (const s of [-1, 1]) {
    b.box(-0.327 + s * 0.677, 0.429, -0.568, 0.234, 0.109, 0.247, slate, 0.039)
    b.box(-0.327 + s * 0.677, 0.366, -0.569, 0.145, 0.023, 0.073, liner, 0.01)
  }
  b.box(-0.34, 0.458, -0.681, 0.264, 0.051, 0.297, carbon, 0.022)
  for (const x of [-0.391, -0.336, -0.281]) {
    b.box(x, 0.423, -0.693, 0.029, 0.023, 0.072, liner, 0.009)
    b.box(x, 0.408, -0.69, 0.021, 0.006, 0.024, x === -0.336 ? safety : satin)
  }
  // The lower footwell rolls down from beneath the windshield seal.
  b.box(-0.32, -0.879, -0.301, 1.582, 0.224, 1.882, liner, 0.075)
  const well = new T.CatmullRomCurve3([
    V(-1.054, -0.427, -0.581),
    V(-0.843, -0.4, -1.039),
    V(-0.326, -0.411, -1.24),
    V(0.208, -0.406, -1.049),
    V(0.455, -0.431, -0.59),
  ])
  const skirt = new T.PlaneGeometry(1, 1, 24, 3)
  const pos = skirt.attributes.position
  for (let j = 0; j <= 3; j++)
    for (let i = 0; i <= 24; i++) {
      const p = well.getPoint(i / 24)
      pos.setXYZ(i + 25 * j, lerp(p.x, -0.326, 0.009 * j * j), p.y - j * 0.14, p.z + 0.011 * j * j)
    }
  skirt.computeVertexNormals()
  b.add(skirt, carbon)
  for (const x of [-0.876, -0.682, -0.083, 0.117]) {
    b.rod([x, -0.758, -0.708], [x, -0.632, -0.644], 0.016, satin)
    b.box(x, -0.603, -0.629, 0.119, 0.057, 0.038, ink, 0.008)
    for (let j = -1; j <= 1; j++) b.box(x, -0.603 + j * 0.012, -0.608, 0.109, 0.004, 0.006, satin)
  }
  for (const x of [-0.773, 0.027]) {
    b.box(x, -0.75, -0.41, 0.399, 0.021, 0.476, ink, 0.01)
    for (let i = 0; i < 8; i++) b.box(x + i * 0.039 - 0.134, -0.739, -0.426, 0.009, 0.005, 0.434, carbon)
  }
  // Left seat, shoulder restraints and the rear cabin bulkhead are visible
  // on a full left glance. Keep the right-hand camera clear of the headrest.
  b.box(-0.33, -0.124, 0.479, 1.57, 1.26, 0.088, liner, 0.04)
  b.box(-0.669, -0.668, 0.121, 0.478, 0.123, 0.503, slate, 0.043)
  b.box(-0.669, -0.374, 0.317, 0.438, 0.573, 0.125, liner, 0.051)
  b.box(-0.669, -0.078, 0.341, 0.312, 0.205, 0.147, slate, 0.049)
  for (const x of [-0.789, -0.549]) {
    b.box(x, -0.348, 0.238, 0.047, 0.521, 0.016, ink, 0.007)
    b.box(x, -0.358, 0.224, 0.058, 0.061, 0.012, satin, 0.005)
    b.box(x, -0.358, 0.216, 0.032, 0.031, 0.009, liner)
  }
  for (const s of [-1, 1]) {
    const x = -0.332 + s * 0.794
    b.box(x, 0.002, 0.355, 0.147, 0.963, 0.246, carbon, 0.034)
    b.box(x - 0.068 * s, 0.082, 0.315, 0.047, 0.572, 0.059, liner, 0.019)
    const post = [
      [x, -0.452, -0.578],
      [x + 0.032 * s, -0.236, -0.636],
      [x + 0.031 * s, 0.081, -0.639],
      [x - 0.012 * s, 0.301, -0.603],
      [x - 0.176 * s, 0.437, -0.577],
    ]
    b.tube(post, 0.029, ink, 9)
    b.tube(
      post.map(([a, y, z]) => [a - 0.019 * s, y, z + 0.009]),
      0.0175,
      slate,
      8
    )
    b.tube(
      post.map(([a, y, z]) => [a - 0.027 * s, y, z + 0.02]),
      0.0056,
      satin
    )
    for (const [a, y, z] of post.slice(1, 4)) b.screw(a - 0.02 * s, y, z + 0.025, 0.0048)
    b.tube(
      [
        [x - 0.015 * s, 0.308, -0.595],
        [x - 0.024 * s, 0.427, -0.371],
        [x - 0.018 * s, 0.428, 0.285],
      ],
      0.041,
      carbon
    )
    b.tube(
      [
        [x - 0.004 * s, -0.43, -0.601],
        [x + 0.01 * s, -0.415, -0.312],
        [x + 0.011 * s, -0.41, 0.344],
      ],
      0.036,
      ink
    )
    b.box(x, -0.644, -0.091, 0.095, 0.452, 1.175, slate, 0.027)
    b.box(x - 0.044 * s, -0.609, -0.079, 0.064, 0.227, 0.785, liner, 0.025)
    b.tube(
      [
        [x, -0.519, -0.406],
        [x - 0.071 * s, -0.569, -0.39],
        [x - 0.091 * s, -0.56, -0.17],
        [x, -0.519, -0.122],
      ],
      0.017,
      ink
    )
    b.rod([x, -0.433, -0.088], [x - 0.08 * s, -0.343, -0.078], 0.013, safety)
    b.box(x - 0.065 * s, -0.334, -0.14, 0.032, 0.027, 0.144, liner, 0.01)
  }
}
function cyclic(b) {
  b.rod([0, -0.395, 0.011], [0.002, -0.132, 0], 0.017, satin)
  for (let i = 0; i < 6; i++) b.disk(0, -0.152 + i * 0.019, 0, 0.025, 0.019, ink, 9)
  b.rod([0, -0.168, 0], [0, -0.02, 0], 0.03, liner, 14)
  b.box(0, 0, 0, 0.084, 0.069, 0.078, carbon, 0.021)
  b.disk(-0.018, 0.006, 0.037, 0.012, 0.018, safety)
  b.disk(0.015, 0.008, 0.039, 0.012, 0.025, ink)
  b.rod([0.058, 0.007, -0.012], [0.037, 0.006, -0.012], 0.012, ochre)
}
// The canopy keeps the centre optically clear. A graded sun strip and
// tapering internal reflections at the edge describe the curved glazing
// without compositing a full-screen transparent quad over the view.
function lamination(scene) {
  const p = [],
    idx = [],
    c = []
  function ribbon(points, dir, color, alpha) {
    const base = p.length / 3,
      t = new T.Color(color)
    for (let i = 0; i < points.length; i++) {
      const v = points[i],
        a = alpha * (i === 0 || i === points.length - 1 ? 0.34 : 1)
      p.push(...v, ...v.map((k, j) => k + dir[j]))
      c.push(t.r, t.g, t.b, a, t.r, t.g, t.b, 0)
      if (i) {
        const j = base + i * 2
        idx.push(j - 2, j - 1, j, j - 1, j + 1, j)
      }
    }
  }
  const top = [
    [-1, 0.32, -0.595],
    [-0.79, 0.426, -0.682],
    [-0.34, 0.459, -0.832],
    [0.109, 0.42, -0.711],
    [0.428, 0.328, -0.596],
  ]
  ribbon(top, [0, -0.182, -0.126], 0x125565, 0.41)
  for (const s of [-1, 1]) {
    const x = -0.332 + s * 0.794
    ribbon(
      [
        [x, -0.41, -0.589],
        [x + 0.034 * s, -0.232, -0.634],
        [x + 0.032 * s, 0.083, -0.643],
        [x - 0.011 * s, 0.322, -0.607],
      ],
      [-0.052 * s, 0, -0.035],
      0xbde7ee,
      0.12
    )
    ribbon(
      [
        [x - 0.096 * s, -0.33, -0.83],
        [x - 0.135 * s, 0.02, -0.83],
        [x - 0.185 * s, 0.35, -0.735],
      ],
      [-0.028 * s, 0, -0.021],
      0xd1e8ed,
      0.042
    )
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(c, 4))
  g.setIndex(idx)
  const glass = new T.MeshBasicMaterial({
    transparent: true,
    vertexColors: true,
    side: T.DoubleSide,
    depthWrite: false,
    toneMapped: false,
  })
  glass.forceSinglePass = true
  const o = new T.Mesh(g, glass)
  o.name = '风挡渐变遮阳带'
  o.renderOrder = 1
  scene.add(o)
  return glass
}
function lining() {
  const tx = canvasTex(128, 128, (c, w, h) => {
    const p = c.createImageData(w, h)
    let k = 27
    for (let i = 0; i < p.data.length; i += 4) {
      k = (Math.imul(k, 1664525) + 1013904223) >>> 0
      p.data[i] = p.data[i + 1] = p.data[i + 2] = 211 + (k >>> 27) * 1.37
      p.data[i + 3] = 255
    }
    c.putImageData(p, 0, 0)
  })
  tx.wrapS = tx.wrapT = T.RepeatWrapping
  return new T.MeshPhongMaterial({ vertexColors: true, map: tx, specular: 0x191919, shininess: 25 })
}

export function airCabin() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(68, 1, 0.023, 4)
  const fill = new T.HemisphereLight(0xe1efff, 0xb09a8c, 1.7)
  const sun = new T.DirectionalLight(0xfff1dc, 2.8)
  scene.add(sun, fill)
  const panel = new T.Group(),
    metal = lining()
  panel.name = '仪表台'
  panel.position.set(0, -0.401, -0.761)
  panel.rotation.x = -0.285
  scene.add(panel)
  const cover = new Parts(),
    hardware = new Parts(),
    stick = new Parts()
  canopy(cover)
  dashboard(hardware)
  cyclic(stick)
  cover.mesh(scene, metal, '风挡框与侧窗')
  hardware.mesh(panel, metal, '遮光罩与仪表外框')
  const control = stick.mesh(scene, metal, '周期变距操纵杆')
  control.position.set(0.051, -0.498, -0.378)
  const gps = new T.Group(),
    mount = new Parts(),
    shell = new T.Group()
  gps.name = '铰接航图支架'
  panel.add(gps)
  gps.add(shell)
  shell.position.set(-0.486, -0.02, -0.068)
  gpsCase(mount)
  mount.mesh(shell, metal, '航图表壳')
  const draw = faces(panel),
    nav = airInstruments(shell),
    glass = lamination(scene)
  let elapsed = 0
  function update(st, dt, aspect, night) {
    const f = st.flight
    if (!f) return
    if (camera.aspect !== aspect || camera.fov !== (aspect < 1.2 ? 79 : 68)) {
      camera.aspect = aspect
      camera.fov = aspect < 1.2 ? 79 : 68
      camera.updateProjectionMatrix()
    }
    // Leave the bottom action bar clear even on 320 px landscape screens.
    const height = globalThis.innerHeight || 720
    const portrait = aspect < 1.2,
      k = portrait ? clamp(aspect * 1.24, 0.37, 1) : 1
    // Fold the display inside the starboard windshield pillar. The narrow
    // view uses a flush console to keep the two displays side by side.
    const folded = k > 0.84
    const short = height < 365 && !portrait
    gps.position.set(folded ? 0.34 : 0.486, folded ? (short ? 0.058 : 0.038) : 0.02, folded ? 0.226 : 0.068)
    gps.rotation.y = folded ? -0.47 : 0
    gps.scale.setScalar(folded ? 0.774 : 1)
    panel.scale.setScalar(k)
    panel.position.x = portrait ? -0.174 * k : clamp((aspect - 1.91) * 0.24, -0.161, 0)
    panel.position.y = portrait ? -0.315 : height <= 380 ? -0.322 : height <= 520 ? -0.352 : -0.388
    elapsed += dt
    const vibration = 0.00057 * f.rpm
    camera.position.set(vibration * sin(elapsed * 36), vibration * cos(elapsed * 43), 0)
    camera.rotation.set(st.pitch - 0.12, -st.yaw, 0, 'YXZ')
    const az = st.angle + (night ? 3.62 : 1.22)
    sun.position.set(sin(az), night ? 0.4 : 1.41, cos(az))
    sun.intensity = night ? 2.3 : 2.72
    sun.color.setHex(night ? 0xffbc72 : 0xfff1dc)
    fill.intensity = night ? 1.53 : 2.56
    control.rotation.set(f.pitch * 0.6, 0, f.roll * 0.39)
    glass.opacity = night ? 0.52 : 0.86
    draw(st, night)
    nav(st, night)
  }
  return { scene, camera, update }
}
