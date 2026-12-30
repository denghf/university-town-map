import { dashboard } from './ui/dashboard.js'
import { makeModern } from './cabinModern.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Cabin overlay. The camera is the driver's eye at (0,0,0), looking down -Z,
// with a 66° vertical field of view. All cabin measurements are in metres.
// Static parts are batched by finish. Only the wheel and dial needles move.
const tau = Math.PI * 2
const lightDial = '#fff0c7'
const amber = '#ffad45'
const ember = '#fb6436'
function sheet(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
function dial(type) {
  const main = type === 'speed',
    rpm = type === 'rpm'
  const dialRadius = main ? 512 : 256
  return sheet(2 * dialRadius, 2 * dialRadius, (ctx, w, h) => {
    ctx.translate(w / 2, h / 2)
    ctx.scale(dialRadius / 500, dialRadius / 500)
    const gl = ctx.createRadialGradient(0, -55, 10, 0, 0, 480)
    ;[
      [0, '#293337'],
      [0.6, '#1c2325'],
      [0.85, '#101719'],
      [1, '#030708'],
    ].forEach(([p, c]) => gl.addColorStop(p, c))
    ctx.fillStyle = gl
    ctx.fillRect(-500, -500, 1000, 1000)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#89918d'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(0, 0, 446, 0, tau)
    ctx.stroke()
    const steps = main ? 70 : rpm ? 40 : 16
    const a = main ? 2.31 : rpm ? 2.15 : 1.48
    for (let i = 0; i <= steps; i++) {
      const t = ((i / steps) * 2 - 1) * a
      const big = i % (main ? 5 : rpm ? 5 : 4) === 0
      const hot = (rpm && i >= 31) || (!main && !rpm && i <= 3)
      ctx.save()
      ctx.rotate(t)
      ctx.lineWidth = big ? 10 : 4.2
      ctx.strokeStyle = hot ? ember : big ? lightDial : '#d7dfd9'
      ctx.beginPath()
      ctx.moveTo(0, -414)
      ctx.lineTo(0, -(big ? 348 : 383))
      ctx.stroke()
      ctx.restore()
      if ((main && i % 10 === 0) || (rpm && i % 5 === 0) || (!rpm && !main && i % 8 === 0)) {
        const value = main ? i * 2 : rpm ? i / 5 : ['E', '½', 'F'][i / 8]
        ctx.fillStyle = hot ? ember : lightDial
        ctx.font = 'bold ' + (main ? '65' : rpm ? '76' : '82') + 'px Arial'
        ctx.fillText(value, Math.sin(t) * 278, -Math.cos(t) * 278)
      }
    }
    ctx.fillStyle = amber
    ctx.font = main ? 'bold 46px Arial' : 'bold 55px Arial'
    ctx.fillText(main ? 'km/h' : rpm ? '×1000' : 'FUEL', 0, main ? -117 : 128)
    if (main) {
      // Small mechanical range index and four-wheel-drive badge.
      ctx.fillStyle = '#070b0d'
      ctx.strokeStyle = '#5d6261'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.roundRect(-119, 113, 238, 76, 10)
      ctx.fill()
      ctx.stroke()
      ctx.font = '600 46px monospace'
      ctx.fillStyle = lightDial
      ctx.fillText('4 × 4', 0, 154)
      ctx.fillStyle = '#b1b6a6'
      ctx.font = 'bold 34px Arial'
      ctx.fillText('1958', 0, 270)
    } else if (rpm) {
      ctx.fillStyle = '#c4cbbd'
      ctx.font = 'bold 45px Arial'
      ctx.fillText('r/min', 0, 201)
    } else {
      ctx.fillStyle = '#b5bba8'
      ctx.fillRect(-28, 220, 51, 70)
      ctx.fillRect(-37, 288, 69, 10)
      ctx.fillStyle = '#283034'
      ctx.fillRect(-17, 229, 28, 26)
      ctx.strokeStyle = '#b5bba8'
      ctx.lineWidth = 8
      ctx.beginPath()
      ctx.moveTo(18, 257)
      ctx.quadraticCurveTo(60, 297, 46, 236)
      ctx.lineTo(34, 225)
      ctx.stroke()
    }
    const shine = ctx.createLinearGradient(-40, -480, 30, 50)
    shine.addColorStop(0, 'rgba(224,242,255,.155)')
    shine.addColorStop(1, 'rgba(224,242,255,0)')
    ctx.fillStyle = shine
    ctx.fillRect(-500, -500, 1000, 550)
  })
}
function radioScale() {
  return sheet(768, 192, (ctx, w, h) => {
    const gr = ctx.createLinearGradient(0, 0, 0, h)
    gr.addColorStop(0, '#0b1010')
    gr.addColorStop(0.5, '#333330')
    gr.addColorStop(1, '#101516')
    ctx.fillStyle = gr
    ctx.fillRect(0, 0, w, h)
    ctx.font = 'bold 26px Arial'
    ctx.textAlign = 'center'
    for (let i = 0; i <= 50; i++) {
      const x = 46 + i * 13.5
      ctx.fillStyle = lightDial
      ctx.fillRect(x, 106, 3, i % 5 === 0 ? 32 : 15)
      if (i % 5 === 0) ctx.fillText(String(88 + i * 0.4), x, 87)
    }
    ctx.fillStyle = '#f9793e'
    ctx.fillRect(346, 39, 6, 110)
    ctx.fillStyle = '#c1b598'
    ctx.font = '16px Arial'
    ctx.fillText('FM    •    MHz', 624, 166)
  })
}
function vinyl() {
  const tex = sheet(256, 256, (ctx, w, h) => {
    let s = 4683
    const an = ctx.createImageData(w, h)
    for (let i = 0; i < an.data.length; i += 4) {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0
      const v = 202 + (s >>> 26) * 0.8
      an.data[i] = an.data[i + 1] = an.data[i + 2] = v
      an.data[i + 3] = 255
    }
    ctx.putImageData(an, 0, 0)
  })
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.repeat.set(5, 2)
  return tex
}

export function makeCockpit() {
  const host = new T.Group(),
    root = new T.Group(),
    dash = dashboard()
  host.add(root)
  root.name = 'DriverCabin'
  const rim = new T.Group()
  rim.name = 'SteeringWheel'
  const tilt = new T.Group()
  tilt.position.set(0, -0.373, -0.543)
  tilt.rotation.x = -0.26
  root.add(tilt)
  tilt.add(rim)
  rim.scale.set(1.229, 1.229, 1.08)

  const paint = (color, roughness = 0.48, metalness = 0.04, map = null) =>
    new T.MeshStandardMaterial({ color, roughness, metalness, map })
  const basic = (color, map = null) => new T.MeshBasicMaterial({ color, map, toneMapped: false })
  const grain = vinyl()
  const hoodTexture = sheet(512, 256, (ctx, w, h) => {
    const glow = ctx.createLinearGradient(0, 0, 0, h)
    for (const [offset, color] of [
      [0, '#ffecbb'],
      [0.12, '#fd9f16'],
      [0.44, '#ed9c13'],
      [0.83, '#c48012'],
      [1, '#986016'],
    ]) {
      glow.addColorStop(offset, color)
    }
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, w, h)
    const stripe = ctx.createLinearGradient(0, 0, w, 0)
    ;[0, 0.03, 0.045, 0.51, 0.94, 0.965, 1].forEach((s, i) =>
      stripe.addColorStop(s, ['#703001', '#fff1ad', '#9e5d01', '#fae3aa', '#9e5d01', '#ffe1af', '#763a02'][i])
    )
    ctx.globalAlpha = 0.15
    ctx.fillStyle = stripe
    ctx.fillRect(0, 0, w, h)
  })
  const nickel = paint(0xb2a994, 0.33, 0.38, grain),
    steel = paint(0x6e6c63, 0.33, 0.35, grain)
  const honey = paint(0xe99b19, 0.31, 0.14),
    golden = paint(0xffc253, 0.33, 0.12)
  const ivory = paint(0xd1bd9d, 0.47, 0, grain),
    brown = paint(0x4a392e, 0.67, 0.04, grain)
  const vinylTop = paint(0x3c4146, 0.61, 0.02, grain)
  const leather = paint(0x382c28, 0.49, 0.05, grain)
  const rubber = paint(0x17191d, 0.68),
    black = basic(0x0c1013)
  const red = basic(0xff673c),
    warm = basic(0xf7c069)
  const sun = new T.DirectionalLight(0xffefdb, 2.48)
  sun.position.set(-2, 4, 1.25)
  host.add(new T.HemisphereLight(0xffffff, 0xa4b0c2, 1.95), sun)

  let group = root
  const batches = new Map()
  function put(geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    geo.rotateX(rx)
    geo.rotateY(ry)
    geo.rotateZ(rz)
    geo.translate(x, y, z)
    if (!batches.has(group)) batches.set(group, new Map())
    const materials = batches.get(group)
    if (!materials.has(mat)) materials.set(mat, [])
    materials.get(mat).push(geo.index ? geo.toNonIndexed() : geo)
  }
  function box(m, x, y, z, w, h, d, round = 0, rx = 0, ry = 0, rz = 0) {
    put(
      round ? new RoundedBoxGeometry(w, h, d, 1, round) : new T.BoxGeometry(w, h, d),
      m,
      x,
      y,
      z,
      rx,
      ry,
      rz
    )
  }
  function disk(m, x, y, z, r, h = 0, steps = 40) {
    if (h) put(new T.CylinderGeometry(r, r, h, steps), m, x, y, z, Math.PI / 2)
    else put(new T.CircleGeometry(r, steps), m, x, y, z)
  }
  function torus(m, x, y, z, r, b, s = 56, sides = 8) {
    put(new T.TorusGeometry(r, b, sides, s), m, x, y, z)
  }
  function rod(m, a, b, r, n = 8) {
    const v = new T.Vector3(...a),
      target = new T.Vector3(...b)
    const dir = target.clone().sub(v)
    const axis = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize())
    const mid = v.add(target).multiplyScalar(0.5)
    put(new T.CylinderGeometry(r, r, dir.length(), n).applyQuaternion(axis), m, mid.x, mid.y, mid.z)
  }

  // The raised bonnet, two fold-down catches, black windshield gasket and parked wipers.
  box(paint(0xffffff, 0.24, 0.086, hoodTexture), 0.347, -0.582, -1.485, 1.516, 0.144, 1.278, 0.043)
  for (const x of [-0.375, 1.068]) {
    box(golden, x, -0.513, -1.506, 0.028, 0.023, 1.1, 0.011)
    box(rubber, x, -0.49, -1.817, 0.082, 0.028, 0.057, 0.009)
  }
  const wipers = []
  for (const x of [-0.529, 0.113]) {
    const pivot = new T.Group(),
      blade = new T.Group()
    pivot.position.set(x, -0.315, -1.018)
    pivot.rotation.x = 0.315
    pivot.add(blade)
    host.add(pivot)
    wipers.push({ pivot, blade })
    group = blade
    box(rubber, 0, 0, 0, 0.045, 0.033, 0.043, 0.009)
    rod(black, [0.35, 0.01, -0.027], [0.35, 0.023, -0.049], 0.01)
    rod(black, [0, 0, 0], [0.41, 0.01, -0.028], 0.007)
    rod(steel, [0.038, -0.002, -0.006], [0.32, 0.009, -0.026], 0.005)
    rod(rubber, [0.095, 0.011, -0.044], [0.683, 0.024, -0.049], 0.008)
  }
  group = root
  // Rounded corners roll over from the windshield onto the inner doors.
  for (const [x, sgn] of [
    [-0.788, -1],
    [1.128, 1],
  ]) {
    box(vinylTop, x, -0.494, -0.435, 0.178, 0.396, 0.98, 0.047)
    box(black, x, -0.309, -0.452, 0.138, 0.046, 0.979, 0.023)
    box(steel, x, -0.291, -0.468, 0.028, 0.011, 0.959, 0.005)
    box(black, x, -0.322, -0.794, 0.162, 0.117, 0.211, 0.046, 0, -sgn * 0.19)
  }
  // Frame, gasket and corner pillars, narrow enough to preserve both apexes.
  for (const [x, s] of [
    [-0.766, -1],
    [1.094, 1],
  ]) {
    const p = (k, y) => [x - s * (k + 0.04 * (y + 0.36)), y, -0.87 + 0.33 * (y + 0.36)]
    rod(ivory, p(0, -0.466), p(0, 0.529), 0.042, 18)
    for (const y of [-0.218, 0.19]) {
      const [a, b, c] = p(0.023, y)
      disk(steel, a, b, c + 0.036, 0.0071, 0.009, 12)
      box(black, a, b, c + 0.041, 0.008, 0.0016, 0.0018, 0, 0, 0, 0.35)
    }
    rod(
      steel,
      p(0.01, -0.318).map((n, i) => (i === 2 ? n + 0.041 : n)),
      p(0.01, 0.5).map((n, i) => (i === 2 ? n + 0.041 : n)),
      0.0016
    )
    rod(rubber, p(0.044, -0.466), p(0.044, 0.529), 0.014)
    rod(nickel, p(0.029, -0.466), p(0.029, 0.529), 0.005)
    rod(black, p(-0.046, -0.466), p(-0.046, 0.529), 0.012)
  }

  // Painted metal dashboard with padded cap and knurled vent bezels.
  box(rubber, 0.221, -0.453, -0.849, 2.314, 0.229, 0.276, 0.036)
  box(honey, 0.227, -0.499, -0.763, 2.35, 0.344, 0.148, 0.022)
  box(vinylTop, 0.212, -0.348, -0.828, 2.22, 0.095, 0.29, 0.031)
  for (const x of [-0.39, 0.471, 0.867]) {
    // Defroster slots on upper dash surface.
    for (let i = 0; i < 4; i++) {
      box(black, x, -0.301, -0.922 + i * 0.017, 0.271, 0.005, 0.011, 0.001)
      box(steel, x, -0.299, -0.92 + i * 0.017, 0.265, 0.001, 0.0016)
    }
    for (let j = -1; j < 2; j++) box(vinylTop, x + j * 0.079, -0.298, -0.896, 0.005, 0.004, 0.066)
  }
  for (const x of [-0.38, 0.307, 0.882]) {
    disk(black, x, -0.362, -0.674, 0.076, 0.026)
    torus(vinylTop, x, -0.362, -0.653, 0.072, 0.0051, 40, 6)
  }
  box(black, 0.206, -0.315, -0.965, 1.98, 0.034, 0.083, 0.015)
  box(steel, 0.211, -0.388, -0.684, 2.25, 0.008, 0.012, 0.003)
  box(black, 0.219, -0.395, -0.685, 2.27, 0.006, 0.009, 0.002)
  for (const x of [-0.38, 0.306, 0.882]) {
    disk(rubber, x, -0.362, -0.646, 0.067, 0.092)
    disk(black, x, -0.362, -0.595, 0.059)
    torus(nickel, x, -0.362, -0.594, 0.061, 0.0036)
    torus(black, x, -0.362, -0.588, 0.052, 0.004)
    for (let i = -3; i <= 3; i++) {
      box(
        vinylTop,
        x,
        -0.362 + i * 0.012,
        -0.589,
        Math.sqrt(0.049 ** 2 - (i * 0.012) ** 2) * 2,
        0.005,
        0.011,
        0.002,
        -0.27
      )
    }
    box(steel, x, -0.361, -0.577, 0.026, 0.007, 0.012, 0.003)
  }
  // Vent-mounted trail navigator. Leave the original push-button set
  // in place below, and the mechanical dials in front of the driver.
  box(rubber, 0.484, -0.315, -0.774, 0.078, 0.11, 0.128, 0.008)
  box(black, 0.448, -0.215, -0.677, 0.315, 0.172, 0.029, 0.014, -0.076, -0.159)
  put(new T.PlaneGeometry(0.292, 0.149), basic(0xffffff, dash.media), 0.445, -0.214, -0.658, -0.076, -0.159)
  const telltales = basic(0xffffff, dash.meters)
  for (const side of [-1, 1]) {
    const pane = new T.PlaneGeometry(0.098, 0.04),
      uv = pane.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setX(i, 0.5 * uv.getX(i) + (side > 0 ? 0.5 : 0))
    box(rubber, 0.122 * side, -0.351, -0.642, 0.105, 0.051, 0.012, 0.004)
    put(pane, telltales, 0.122 * side, -0.351, -0.635)
  }
  // Vintage push-button radio. The scale is baked once, no per-frame canvas uploads.
  const radio = new T.Group()
  radio.position.set(-0.004, 0.056, -0.014)
  root.add(radio)
  group = radio
  box(rubber, 0.575, -0.416, -0.657, 0.359, 0.146, 0.094, 0.017)
  box(nickel, 0.575, -0.403, -0.607, 0.263, 0.075, 0.009, 0.004)
  put(new T.PlaneGeometry(0.244, 0.061), basic(0xffffff, radioScale()), 0.575, -0.403, -0.601)
  for (const x of [0.43, 0.723]) {
    disk(nickel, x, -0.415, -0.595, 0.023, 0.034)
    disk(rubber, x, -0.415, -0.573, 0.02, 0.019)
    torus(steel, x, -0.415, -0.562, 0.017, 0.0023, 20)
  }
  for (let i = -2; i <= 2; i++) {
    box(ivory, 0.575 + i * 0.045, -0.46, -0.599, 0.039, 0.022, 0.033, 0.004)
  }
  // Recessed instrument binnacle, interior darkened against glare.
  const cluster = new T.Group()
  cluster.position.set(0, 0.075, 0.003)
  root.add(cluster)
  group = cluster
  box(vinylTop, 0, -0.387, -0.788, 0.481, 0.237, 0.215, 0.052)
  box(black, 0, -0.38, -0.706, 0.452, 0.214, 0.064, 0.03)
  box(steel, 0, -0.37, -0.673, 0.422, 0.202, 0.018, 0.009)
  box(rubber, 0, -0.37, -0.666, 0.412, 0.192, 0.011, 0.005)
  const needles = []
  function gauge(type, x, y, r) {
    const z = -0.651
    disk(black, x, y, z - 0.004, r + 0.009, 0.023)
    torus(steel, x, y, z + 0.004, r + 0.005, 0.0048)
    torus(nickel, x, y, z + 0.009, r + 0.002, 0.0038)
    torus(rubber, x, y, z + 0.009, r - 0.003, 0.003)
    disk(basic(0xffffff, dial(type)), x, y, z + 0.008, r - 0.004)
    const needle = new T.Group()
    needle.name = type + 'Needle'
    needle.position.set(x, y, z + 0.011)
    cluster.add(needle)
    group = needle
    box(type === 'fuel' ? warm : red, 0, 0.288 * r, 0, r * 0.055, r * 0.982, 0.001)
    needles.push(needle)
    group = cluster
    disk(steel, x, y, z + 0.014, r * 0.124, 0.003, 18)
    disk(black, x, y, z + 0.016, r * 0.086, 0.004, 14)
  }
  for (const x of [-0.191, 0.191]) {
    for (const y of [-0.298, -0.433]) {
      disk(steel, x, y, -0.659, 0.0048, 0.005, 10)
      box(black, x, y, -0.656, 0.006, 0.001, 0.001, 0, 0, 0, 0.68)
    }
  }
  for (const s of [-1, 1]) {
    for (const d of [0.081, 0.102, 0.123]) {
      disk(steel, s * d, -0.423, -0.659, 0.0064, 0.005, 14)
      disk(d === 0.123 ? black : rubber, s * d, -0.423, -0.655, 0.0048)
    }
  }
  gauge('rpm', -0.125, -0.351, 0.049)
  gauge('speed', 0, -0.336, 0.069)
  gauge('fuel', 0.124, -0.351, 0.046)
  // Decorative fuel dial. No fuel economy simulation is required by the drive mode.
  needles[2].rotation.z = -0.85

  // Three-spoke wheel, stitched leather grip, ivory horn pad and brushed hardware.
  group = rim
  torus(leather, 0, 0, 0, 0.184, 0.0167, 112, 12)
  torus(brown, 0, 0, 0.011, 0.1726, 0.0019, 112, 5)
  const thread = paint(0x9a7353, 0.78)
  for (let i = 0; i < 136; i++) {
    const a = (i * tau) / 136
    box(
      thread,
      0.1741 * Math.cos(a),
      0.1741 * Math.sin(a),
      0.01387,
      0.00127,
      0.0049,
      0.0011,
      0,
      0,
      0,
      a + 0.24
    )
  }
  for (const a of [0, Math.PI]) {
    const s = Math.cos(a)
    box(steel, s * 0.107, 0.008, -0.009, 0.152, 0.036, 0.017, 0.007, 0, 0, s * 0.106)
    box(nickel, s * 0.111, 0.009, 0.001, 0.144, 0.028, 0.006, 0.002, 0, 0, s * 0.106)
    for (const d of [0.078, 0.108, 0.139]) {
      disk(black, s * d, 0.009 + (d - 0.106) * 0.105, 0.005, 0.008, 0, 14)
      torus(steel, s * d, 0.009 + (d - 0.106) * 0.105, 0.005, 0.008, 0.0009, 14, 5)
    }
    box(leather, s * 0.171, 0.016, 0, 0.037, 0.064, 0.034, 0.013, 0, 0, s * 0.106)
  }
  box(nickel, 0, -0.111, 0, 0.037, 0.14, 0.013, 0.006)
  for (const y of [-0.079, -0.112, -0.143]) disk(black, 0, y, 0.007, 0.008, 0, 14)
  disk(steel, 0, 0, 0.003, 0.065, 0.039)
  torus(nickel, 0, 0, 0.023, 0.056, 0.0047)
  disk(leather, 0, 0, 0.025, 0.052, 0.018)
  disk(ivory, 0, 0, 0.033, 0.035, 0.01)
  torus(steel, 0, 0, 0.039, 0.031, 0.0016, 40)
  for (const i of [-1, 1]) box(steel, 0.008 * i, 0, 0.04, 0.006, 0.025, 0.002, 0, 0, i * 0.58)
  put(new T.TorusGeometry(0.184, 0.0178, 16, 8, 0.08), honey, 0, 0, 0, 0, 0, Math.PI / 2 - 0.04)

  for (const [parent, materials] of batches) {
    for (const [mat, parts] of materials) {
      const geom = parts.length > 1 ? mergeGeometries(parts) : parts[0]
      parent.add(new T.Mesh(geom, mat))
    }
  }
  const cabins = new Map()
  let active = null,
    phase = 0,
    last = performance.now()
  host.name = 'Cockpit'
  host.userData.drive = (speedKph = 0, steerSigned = 0, record, rain = false, state = record) => {
    const type = record && !record.base && Number.isInteger(record.type) ? record.type : -1
    const now = performance.now()
    if (rain || phase > 0) {
      phase += Math.min(0.08, (now - last) * 0.001) * 0.86
      if (phase >= 1) phase = rain ? phase % 1 : 0
    }
    last = now
    host.userData.phase = phase
    host.userData.rake = type < 0 || type === 3 ? 0.315 : 0.585
    const wipe = 0.735 * (1 - Math.cos(tau * phase))
    for (const { pivot, blade } of wipers) {
      pivot.rotation.x = type < 0 || type === 3 ? 0.315 : 0.585
      blade.rotation.z = wipe
    }
    if (type >= 0 && type < 5) {
      if (!cabins.has(type)) {
        const cab = makeModern(type, grain)
        dash.bind(cab, type, record)
        host.add(cab.root)
        cabins.set(type, cab)
      }
      const next = cabins.get(type)
      if (next !== active) {
        if (active) active.root.visible = false
        active = next
        active.root.visible = true
      }
      root.visible = false
      active.update(steerSigned, record)
      dash.update(type, speedKph, state, now, active)
      return
    }
    if (active) {
      active.root.visible = false
      active = null
    }
    root.visible = true
    dash.update(type, speedKph, state, now)
    const v = Math.abs(speedKph)
    rim.rotation.z = -T.MathUtils.clamp(steerSigned, -1, 1) * 2.15
    needles[0].rotation.z = 2.15 - 4.3 * Math.min(0.985, (state?.chassis?.rpm ?? 810) / 8000)
    needles[1].rotation.z = 2.31 - 4.62 * Math.min(1, v / 140)
  }
  host.userData.drive(0, 0)
  return host
}
