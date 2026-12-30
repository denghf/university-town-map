// Parametric car coachwork. Swept body shell, open wheel arches, flush glazing,
// model-specific fascias and wheels. The source proportions are in art/fleet.md.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { canvasTex, clamp, lerp } from './geometry.js'
import { specs } from './shared/vehicleSpecs.js'
export { specs }
const { abs, sin, cos, PI, pow, sqrt } = Math,
  TAU = 2 * PI
// Single local atlas, no third-party logos, bitmaps or fonts.
function decals(cars) {
  return canvasTex(2048, 2048, (g) => {
    g.fillStyle = '#fff'
    g.fillRect(0, 0, 2048, 2048)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    for (const v of cars) {
      let n = v.serial,
        ev = v.type < 2,
        base = ev ? '#37b66c' : '#0742a5',
        fg = ev ? '#0b241c' : '#fff'
      g.save()
      g.translate(256 * (n % 8), 64 * Math.floor(n / 8))
      if (ev) {
        let gradient = g.createLinearGradient(0, 0, 0, 64)
        gradient.addColorStop(0, '#edfff6')
        gradient.addColorStop(1, base)
        g.fillStyle = gradient
      } else g.fillStyle = base
      g.fillRect(0, 0, 256, 64)
      g.lineWidth = 2
      g.strokeStyle = g.fillStyle = fg
      g.beginPath()
      g.roundRect(7, 5, 242, 54, 5)
      g.stroke()
      g.font = 'bold 44px "PingFang SC","Microsoft YaHei",sans-serif'
      g.fillText('粤A·' + (ev ? 'D' : '') + 'G' + String(2001 + n * 29).padStart(4, '0'), 128, 36, 227)
      g.restore()
    }
    for (const { id, model } of specs) {
      g.save()
      g.translate(id * 256, 1792)
      g.fillStyle = '#192129'
      g.fillRect(0, 0, 256, 184)
      g.fillStyle = g.strokeStyle = '#f0f3f4'
      g.lineWidth = 9
      g.lineJoin = 'round'
      const ellipse = (x, y, r, h, fill = false) => {
        g.beginPath()
        g.ellipse(x, y, r, h, 0, 0, TAU)
        fill ? g.fill() : g.stroke()
      }
      if (id === 0) {
        g.font = 'italic bold 95px Arial'
        g.fillText('BYD', 128, 92, 235)
      }
      if (id === 1) {
        g.beginPath()
        g.moveTo(128, 169)
        g.lineTo(107, 54)
        g.quadraticCurveTo(87, 48, 63, 64)
        g.lineTo(40, 40)
        g.quadraticCurveTo(80, 21, 118, 26)
        g.lineTo(128, 39)
        g.lineTo(138, 26)
        g.quadraticCurveTo(176, 21, 216, 40)
        g.lineTo(193, 64)
        g.quadraticCurveTo(169, 48, 149, 54)
        g.fill()
        g.beginPath()
        g.moveTo(33, 28)
        g.quadraticCurveTo(128, -9, 223, 28)
        g.stroke()
      }
      if (id === 2) {
        ellipse(128, 92, 112, 85)
        ellipse(128, 99, 74, 56, true)
        g.fillStyle = '#318dcc'
        for (const a of [PI / 2, PI * 1.5]) {
          g.beginPath()
          g.moveTo(128, 99)
          g.ellipse(128, 99, 74, 56, 0, a, a + PI / 2)
          g.fill()
        }
        g.fillStyle = '#fff'
        g.font = 'bold 30px Arial'
        g.fillText('B M W', 128, 28)
      }
      if (id === 3) {
        ellipse(128, 92, 116, 85)
        for (let j = 0; j < 3; j++) {
          const a = (j * TAU) / 3
          g.beginPath()
          g.moveTo(128 + 114 * sin(a), 92 - 84 * cos(a))
          g.lineTo(128 - 17 * cos(a), 92 - 12 * sin(a))
          g.lineTo(128 + 17 * cos(a), 92 + 12 * sin(a))
          g.fill()
        }
      }
      if (id === 4) {
        ellipse(128, 92, 118, 76)
        ellipse(128, 94, 30, 68)
        ellipse(128, 57, 87, 35)
      }
      g.fillStyle = '#131b21'
      g.fillRect(0, 188, 256, 66)
      g.fillStyle = '#e5e7ea'
      g.font = 'italic bold 50px Arial'
      g.fillText(model, 128, 225, 221)
      g.restore()
    }
  })
}
// RGB is linear on the GPU. A single packed attribute selects the local
// roughness/metalness and which areas receive the per-instance paint colour.
const paint = [0xffffff, 0.187, 0.46, 1],
  glass = [0x263d4b, 0.082, 0.57],
  gasket = [0x12191e, 0.43, 0.1],
  matte = [0x282c2e, 0.76, 0]
const lens = [0x142332, 0.128, 0.58]
const chrome = [0xc9d1d2, 0.222, 0.81],
  alloy = [0x889296, 0.28, 0.74],
  rubber = [0x212224, 0.75, 0.04]
const red = [0xc01326, 0.2, 0.27],
  led = [0xff4c3b, 0.16, 0.15],
  head = [0xebf8ff, 0.19, 0.35],
  fog = [0xdbe5e4, 0.18, 0.55]
const plates = [0xffffff, 0.45, 0.05, 2],
  badge = [0xffffff, 0.22, 0.27]
const colors = new Map()
class Shell {
  constructor() {
    this.p = []
    this.color = []
    this.uv = []
    this.fin = []
    this.index = []
  }
  vertex([x, y, z], [h, r, m, t = 0], u = 0.936, v = 0.042) {
    const color = colors.get(h) || new T.Color(h)
    colors.set(h, color)
    this.p.push(x, y, z)
    this.color.push(color.r, color.g, color.b)
    this.fin.push(r, m, t)
    this.uv.push(u, v)
  }
  quad(a, b, c, d, col, rect) {
    const k = this.p.length / 3
    if (rect) {
      const [x, y, w, h] = rect,
        U = (i) => (x + i * w) / 2048,
        V = (j) => 1 - (y + (1 - j) * h) / 2048
      this.vertex(a, col, U(0), V(0))
      this.vertex(b, col, U(1), V(0))
      this.vertex(c, col, U(1), V(1))
      this.vertex(d, col, U(0), V(1))
    } else for (const p of [a, b, c, d]) this.vertex(p, col)
    this.index.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  // Vertices shared within parametric patches for smooth normals. Seams stay hard.
  grid(n, m, point, tone) {
    let k = this.p.length / 3
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        this.vertex(point(i / n, j / m, i, j), tone)
        let a = k + j * (n + 1) + i
        if (i * j) this.index.push(a - n - 2, a - n - 1, a, a - n - 2, a, a - 1)
      }
  }
  box(x, y, z, w, h, d, col) {
    const a = x - w * 0.5,
      b = x + w * 0.5,
      c = y - h * 0.5,
      e = y + h * 0.5,
      f = z - d * 0.5,
      g = z + d * 0.5
    this.quad([a, c, g], [b, c, g], [b, e, g], [a, e, g], col)
    this.quad([b, c, f], [a, c, f], [a, e, f], [b, e, f], col)
    for (let u of [a, b]) this.quad([u, c, f], [u, c, g], [u, e, g], [u, e, f], col)
    for (let v of [e, c]) this.quad([a, v, f], [a, v, g], [b, v, g], [b, v, f], col)
  }
  disc(x, y, z, r, h, col, n = 24, axis = 0, inner = 0) {
    const p = (a, d) =>
      axis ? [x, y + sin(a) * d * h, z + cos(a) * d * r] : [x + cos(a) * d * r, y + sin(a) * d * h, z]
    this.grid(n, 1, (s, t) => p(s * TAU, lerp(inner, 1, t)), col)
  }
  build() {
    const g = new T.BufferGeometry()
    for (const [key, a, n] of [
      ['position', this.p, 3],
      ['color', this.color, 3],
      ['finish', this.fin, 3],
      ['uv', this.uv, 2],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(a, n))
    g.setIndex(this.index)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    return g
  }
}
function wheel(spec, sign, lod) {
  const { r, id } = spec,
    g = new Shell(),
    N = [30, 10, 8][lod],
    h = id === 3 ? 0.135 : id === 4 ? 0.095 : 0.113
  // Revolved sidewall, shoulder, bead, machined rim, rotor and swept spokes.
  const lathe = (profile, tone) => {
    g.grid(
      N,
      profile.length - 1,
      (s, t, i, j) => {
        const [x, d] = profile[j]
        return [sign * x * h, sin(s * TAU) * d * r, cos(s * TAU) * d * r]
      },
      tone
    )
  }
  lathe(
    lod === 0
      ? [
          [-1, 0.68],
          [-1, 0.86],
          [-0.85, 0.98],
          [-0.65, 1],
          [0.65, 1],
          [0.91, 0.975],
          [1, 0.92],
          [1, 0.8],
          [0.93, 0.69],
        ]
      : [
          [-1, 0.9],
          [-0.8, 1],
          [0.8, 1],
          [1, 0.79],
          [1, 0.66],
        ],
    rubber
  )
  g.disc(-sign * h, 0, 0, r * 0.89, r * 0.89, matte, N, 1)
  g.disc(sign * h * 0.83, 0, 0, r * 0.7, r * 0.7, lod === 2 ? alloy : gasket, N, 1)
  if (lod === 2) return g.build()
  if (lod) {
    g.disc(sign * h, 0, 0, 0.062, 0.062, alloy, 6, 1)
    g.disc(sign * h * 0.977, 0, 0, r * 0.69, r * 0.69, chrome, N, 1, 0.93)
    for (let i = 0; i < 7; i++) {
      const p = (a, d) => [sign * h * 0.982, r * sin(a) * d, r * cos(a) * d],
        a = (i * TAU) / 7
      g.quad(
        p(a - 0.139, 0.16),
        p(a + 0.139, 0.16),
        p(a + 0.225, 0.681),
        p(a + 0.072, 0.681),
        id === 1 ? matte : chrome
      )
    }
    return g.build()
  }
  const rim = id === 1 ? matte : id === 3 ? alloy : chrome,
    spokes = [10, 7, 5, 5, 7][id]
  lathe(
    [
      [0.955, 0.72],
      [1, 0.694],
      [0.965, 0.665],
      [0.78, 0.654],
    ],
    rim
  )
  if (!lod) {
    lathe(
      [
        [1.005, 0.83],
        [1.01, 0.84],
        [1, 0.85],
      ],
      matte
    )
    g.disc(sign * h * 0.87, 0, 0, r * 0.545, r * 0.545, [0x555759, 0.58, 0.5], N, 1)
    g.box(sign * h * 0.885, -0.013, -r * 0.47, 0.009, r * 0.43, r * 0.155, id === 2 ? red : alloy)
  }
  const spoke = (angle, dx, width) => {
    const p = (a, d, x) => [sign * h * x, r * sin(a) * d, r * cos(a) * d]
    g.quad(
      p(angle - 0.16, 0.13, 1.06),
      p(angle + 0.16, 0.13, 1.06),
      p(angle + dx + width, 0.679, 0.97),
      p(angle + dx - width, 0.679, 0.97),
      rim
    )
  }
  for (let i = 0; i < spokes; i++) {
    const a = (i * TAU) / spokes
    if (id === 2 || id === 3) {
      spoke(a, 0.134, 0.048)
      spoke(a, -0.134, 0.048)
    } else spoke(a, 0.11, id === 1 ? 0.224 : 0.078)
  }
  g.disc(sign * h * 1.057, 0, 0, 0.054, 0.054, alloy, 14, 1)
  g.disc(sign * h * 1.069, 0, 0, 0.031, 0.031, gasket, 12, 1)
  if (!lod)
    for (let i = 0; i < 5; i++)
      g.disc(
        sign * h * 1.08,
        0.041 * cos((i * TAU) / 5),
        0.041 * sin((i * TAU) / 5),
        0.006,
        0.006,
        chrome,
        5,
        1
      )
  return g.build()
}
function coachwork(spec, lod) {
  const { id, l, w, h, r, wb, hood, belt, A, D, R, S, B } = spec
  const suv = id === 3,
    ev = id < 2,
    detail = !lod,
    near = lod !== 2
  const g = new Shell(),
    lamps = new Shell(),
    brakes = new Shell(),
    W = w * 0.5,
    F = -l * 0.5 + (suv ? 0.125 : 0),
    E = l * 0.5 - (suv ? 0.24 : 0)
  const bottom = suv ? 0.285 : id === 1 ? 0.19 : 0.148,
    rv = r + 0.048
  const tail = [0.943, 1.09, 0.918, 1.23, 0.921][id]
  const taper = (z) => pow(Math.max(0, abs((z - (E + F) / 2) / ((E - F) / 2)) - 0.77) / 0.23, 3.75)
  const side = (z) => W - (suv ? 0.034 : 0.121) * taper(z)
  const lift = (z) => clamp((z - F) / (A - F), 0, 1)
  const top = (z) =>
    z < A
      ? hood + (belt - hood) * pow(lift(z), 0.67)
      : z < D
        ? belt + ((suv ? 0 : 0.065) * (z - A)) / (D - A)
        : lerp(belt + (suv ? 0 : 0.065), tail, (z - D) / (E - D))
  const shoulder = (z) => top(z) - (suv ? 0.034 : 0.056)
  const edge = (z) => Math.min(W, side(z)) - 0.023
  const lower = (z) => {
    const d = abs(abs(z) - wb / 2)
    return d > rv + 0.001 ? bottom : r + sqrt(Math.max(0, rv * rv - d * d))
  }
  // Longitudinal sampling concentrates vertices around each wheel cut-out.
  const points = [F, F + 0.042, A, D, E - 0.045, E]
  if (detail) points.push(F + 0.105, F + 0.194, E - 0.184, E - 0.084)
  for (let axis of [-wb / 2, wb / 2]) {
    points.push(axis - rv - 0.018, axis + rv + 0.018)
    const n = [16, 5, 4][lod]
    for (let i = 0; i <= n; i++) points.push(axis + cos((PI * i) / n) * rv)
  }
  const count = [20, 3, 3][lod]
  for (let i = 1; i < count; i++) points.push(lerp(F, E, i / count))
  const zs = points.sort((a, b) => a - b).filter((z, i, q) => i === 0 || z - q[i - 1] > 0.001)
  const N = zs.length - 1
  // The hood and trunk roll over the shoulder. The cabin seats into their centre.
  const bonnet = (z, t) => [
    t * edge(z),
    top(z) -
      (suv ? 0.022 : 0.054) * pow(abs(t), 4) +
      (suv ? 0 : 0.024) * Math.exp(-(((abs(t) - 0.801) / 0.125) ** 2)) * Math.max(0, 1 - lift(z)),
    z,
  ]
  g.grid(detail ? 12 : 5, N, (u, v, i, j) => bonnet(zs[j], u * 2 - 1), paint)
  g.box(0, bottom - 0.005, (F + E) * 0.5, w - 0.55, 0.054, E - F - 0.2, matte)
  for (let s of [-1, 1]) {
    const seam = (z, t) => [s * (side(z) - 0.023 * pow(2 * t - 1, 2)), lerp(lower(z), shoulder(z), t), z]
    g.grid(N, detail ? 6 : 2, (u, v, i) => seam(zs[i], v), paint)
    g.grid(N, 1, (u, v, i) => (v ? bonnet(zs[i], s) : seam(zs[i], 1)), paint)
    g.grid(
      N,
      1,
      (u, v, i) => {
        let p = seam(zs[i], 0)
        p[0] -= s * v * 0.28
        return p
      },
      matte
    )
    const sill = wb - 2 * rv - 0.044
    g.box(s * (W - 0.078), bottom, 0.001, 0.126, 0.082, sill, gasket)
    if (near) {
      g.box(s * (W - 0.054), bottom + 0.052, 0.001, 0.117, 0.063, sill, suv ? alloy : paint)
      if (!suv) {
        g.box(s * (W + 0.012), bottom + 0.046, 0.001, 0.009, 0.014, sill * 0.94, id === 4 ? alloy : gasket)
        g.grid(
          18,
          1,
          (u, v) => {
            const z = lerp(-wb / 2 + rv + 0.029, wb / 2 - rv - 0.029, u)
            return [s * (side(z) - 0.003), bottom + 0.082 + (v * 0.026 + 0.081 * u * u) * sin(u * PI), z]
          },
          paint
        )
      }
      for (let axis of [-wb / 2, wb / 2]) {
        g.disc(s * (W - 0.211), r, axis, rv + 0.022, rv + 0.022, gasket, detail ? 23 : 11, 1)
        const p = (u, t) => {
          const a = u * PI,
            z = axis + cos(a) * (rv + 0.029 * t),
            y = r + sin(a) * (rv + 0.029 * t)
          return [s * (side(z) + 0.014 * t + 0.007), y, z]
        }
        g.grid(detail ? 22 : 10, 1, p, suv ? gasket : paint)
        g.grid(
          detail ? 22 : 10,
          1,
          (u, t) => {
            let q = p(u, 0)
            q[0] -= s * t * 0.115
            return q
          },
          gasket
        )
        if (suv) {
          const lip = (j, k) => {
            const a = [-0.491, -0.403, 0.403, 0.491][j],
              b = [0.202, 0.377, 0.377, 0.202][j]
            return [
              s * (W + [0, 0.051, 0.081, 0.081, 0.05][k]),
              r + b + [0.032, 0.024, 0, -0.115, -0.139][k],
              axis + a,
            ]
          }
          g.grid(3, 3, (u, v, i, j) => lip(i, j), paint)
          g.grid(3, 1, (u, v, i, j) => lip(i, j + 3), gasket)
          if (detail)
            g.grid(
              3,
              1,
              (u, v, i) => {
                const p = lip(i, 3)
                p[1] += 0.021 + 0.011 * v
                p[0] += 0.002 * s
                return p
              },
              chrome
            )
        }
      }
      // Shut lines, belt crease, rub strip and handles.
      for (const z of [A + 0.069, B, Math.min(D - 0.165, wb / 2 + 0.04)]) {
        g.grid(
          1,
          detail ? 10 : 2,
          (u, t) => {
            const Z = z + 0.009 * (u - 0.5) + 0.053 * (1 - t),
              y = Math.max(lower(Z), bottom + 0.072)
            return [s * (side(Z) + 0.003 - 0.021 * (2 * t - 1) ** 2), lerp(y, shoulder(Z), t), Z]
          },
          gasket
        )
      }
      for (const z of [B - 0.201, Math.min(D - 0.37, wb / 2 - 0.29)]) {
        const y = shoulder(z) - 0.089
        g.box(s * (side(z) - 0.003), y, z, 0.025, 0.041, 0.204, gasket)
        g.box(s * (side(z) + 0.011), y + 0.009, z, 0.025, 0.027, 0.185, suv ? gasket : ev ? alloy : chrome)
      }
      if (suv) g.box(s * W, 0.824, 0, 0.045, 0.08, E - F - 0.4, gasket)
      if (detail) {
        g.grid(
          17,
          1,
          (u, v) => {
            const z = lerp(F + 0.29, E - 0.28, u)
            return [s * (side(z) + 0.004), shoulder(z) - 0.084 + v * 0.013, z]
          },
          paint
        )
        g.grid(
          12,
          1,
          (u, v) => {
            const z = lerp(F + 0.17, A - 0.06, u)
            const q = bonnet(z, s * (0.695 - 0.12 * u + 0.008 * v))
            q[1] += 0.004
            return q
          },
          gasket
        )
      }
    }
  }
  // Greenhouse. The side and front glass share their boundary curves.
  const glassWidth = suv ? 0.113 : ev ? 0.212 : 0.201,
    roof = (t) => h - (suv ? 0.04 : 0.058) - (suv ? 0.01 : ev ? 0.068 : 0.043) * (2 * t - 1) ** 2
  const pane = (sign, u, t, off = 0) => {
    const z = lerp(A, D, u),
      Z = lerp(R, S, u),
      y = top(z) - 0.067
    const round = suv ? 0.01 : ev ? 0.112 : 0.072
    const curve = sin(t * PI)
    return [
      sign * (W - 0.078 - glassWidth * pow(t, 1.48) + off - (suv ? 0.0 : 0.028) * (2 * u - 1) ** 4),
      lerp(y, roof(u), t) + round * 0.56 * curve,
      lerp(z, Z, t) + (2 * u - 1) * (suv ? 0.001 : ev ? 0.087 : 0.058) * curve,
    ]
  }
  const cap = (u, t) => {
    const p = pane(1, t, 1)
    return [u * p[0], p[1] + (1 - u ** 4) * (suv ? 0.04 : 0.058), p[2]]
  }
  g.grid(detail ? 10 : 4, detail ? 7 : 2, (u, t) => cap(2 * u - 1, t), ev ? glass : paint)
  for (const s of [-1, 1]) {
    const glassPt = (u, t) => pane(s, u, t)
    g.grid(detail ? 8 : 3, detail ? 6 : 2, glassPt, glass)
    const bar = (v0, v1, col, offset = 0.009) => {
      g.grid(1, detail ? 6 : 2, (u, t) => pane(s, lerp(v0, v1, u), t, offset), col)
    }
    const cross = (v0, v1, col) => {
      g.grid(detail ? 8 : 3, 1, (u, t) => pane(s, u, lerp(v0, v1, t), 0.012), col)
    }
    const b = (B - A) / (D - A)
    bar(0, suv ? 0.058 : 0.042, paint)
    bar(b - 0.016, b + 0.026, gasket)
    bar(suv ? 0.937 : ev ? 0.919 : 0.875, 1, paint)
    if (suv && near) bar(0.721, 0.755, paint)
    else if (near) bar(0.805, 0.814, gasket)
    cross(0, 0.087, gasket)
    cross(0.918, 1, paint)
    if (near) {
      cross(0.08, 0.112, suv ? gasket : ev ? alloy : chrome)
      cross(0.907, 0.938, suv ? gasket : chrome)
      g.grid(
        12,
        1,
        (u, t) => {
          const p = cap(s * (0.9 + t * 0.1), u)
          p[1] += 0.0028
          return p
        },
        paint
      )
      // Mirror stalk, coloured shell, rear silver surface and lens.
      const y = belt + 0.088,
        z = A + 0.294,
        X = W + 0.034
      g.box(s * (W - 0.06), y - 0.035, z, 0.233, 0.055, 0.078, gasket)
      const oval = (u, v) => [
        s * (X + 0.119 * sin(u * TAU) * sin(v * PI)),
        y + 0.068 * cos(v * PI),
        z + 0.081 * cos(u * TAU) * sin(v * PI),
      ]
      g.grid(detail ? 14 : 8, detail ? 7 : 4, oval, suv ? gasket : paint)
      g.disc(s * X, y + 0.003, z + 0.053, 0.106, 0.056, glass, 14)
      if (detail) g.box(s * (X + 0.035), y - 0.016, z - 0.078, 0.139, 0.014, 0.009, fog)
    }
    const front = s < 0,
      sideT = front ? 0 : 1
    const windowP = (u, t, off = 0) => {
      const p = pane(1, sideT, t)
      return [
        p[0] * u,
        p[1] + (1 - u ** 4) * lerp(0.03, suv ? 0.04 : 0.058, t),
        p[2] + s * ((suv ? 0.01 : 0.098) * (1 - u * u) * (1 - t) + off),
      ]
    }
    g.grid(detail ? 12 : 4, detail ? 5 : 2, (u, t) => windowP(u * 2 - 1, t), glass)
    if (near) {
      g.grid(12, 1, (u, t) => windowP(u * 2 - 1, t * 0.121, 0.006), gasket)
      g.grid(12, 1, (u, t) => windowP(u * 2 - 1, 0.94 + t * 0.06, 0.005), suv ? paint : gasket)
      if (detail && !front && !suv) {
        for (let i = 1; i < 8; i++)
          g.grid(10, 1, (u, t) => windowP((u * 2 - 1) * 0.92, 0.164 + 0.093 * i + t * 0.004, 0.004), alloy)
        brakes.box(0, roof(1) + 0.026, S + 0.018, 0.43, 0.021, 0.025, led)
      }
    }
  }
  // Front and rear fascias. Camera-facing UVs are reversed at the nose.
  for (const s of [-1, 1]) {
    const front = s < 0,
      z = front ? F : E,
      Y = top(z),
      w0 = edge(z)
    function plateFace(g, x, y, d, w, h, col, rect) {
      const p = (u, v) => [x + u * w * s, y + v * h, z + s * d]
      if (id >= 2 && x === 0 && col === badge && rect) {
        const n = detail ? 20 : 9,
          o = g.p.length / 3
        for (let i = 0; i < n; i++) {
          const a = (i * TAU) / n,
            u = 0.5 * sin(a),
            v = 0.5 * cos(a)
          g.vertex(
            p(u, v),
            col,
            (rect[0] + rect[2] * (u + 0.5)) / 2048,
            1 - (rect[1] + rect[3] * (0.5 - v)) / 2048
          )
          if (i > 1) g.index.push(o, o + i - 1, o + i)
        }
      } else g.quad(p(-0.5, -0.5), p(0.5, -0.5), p(0.5, 0.5), p(-0.5, 0.5), col, rect)
    }
    function grille(x, y, d, w, h, col) {
      const n = w > 0.32 ? (detail ? 12 : 5) : 1
      const p = (u, v, off = 0) => [x + (u - 0.5) * w, y + (v - 0.5) * h, z + s * (d + 0.013 + off)]
      g.grid(n, h > 0.2 ? 4 : 1, (u, v) => p(u, v), col)
      if (detail && w > 0.32) for (const edge of [0, 1]) g.grid(n, 1, (u, v) => p(u, edge, -0.02 * v), col)
    }
    g.grid(
      detail ? 16 : 8,
      detail ? 9 : 3,
      (u, v) => {
        const p = bonnet(z, 2 * u - 1)
        p[1] = lerp(bottom, p[1], v)
        return p
      },
      paint
    )
    grille(0, bottom + 0.041, 0.013, w0 * 2, 0.09, gasket)
    if (detail && !suv) {
      const y = front ? Y - 0.041 : Y - 0.023

      // Curved lid seam, bumper lip, side intake dividers and chromed trim.
      g.grid(
        20,
        1,
        (u, v) => [(u - 0.5) * w0 * 1.75, y - 0.034 * (2 * u - 1) ** 2 + 0.007 * v, z + s * 0.018],
        gasket
      )
      grille(0, bottom + 0.076, 0.019, 1.35, 0.012, alloy)
      if (!front) {
        grille(0, Y - 0.039, 0.024, w0 * 1.83, 0.029, id === 2 ? gasket : paint)
        g.grid(
          20,
          1,
          (u, v) => [(u - 0.5) * 1.14, 0.465 + 0.062 * (2 * u - 1) ** 6 + 0.009 * v, z + s * 0.017],
          gasket
        )
        for (let k of [-1, 1]) {
          g.grid(
            1,
            8,
            (u, v) => [k * (0.563 + 0.017 * v + 0.008 * u), 0.519 + v * (Y - 0.58), z + s * 0.016],
            gasket
          )
          grille(0.521 * k, 0.471, 0.017, 0.031, 0.012, gasket)
        }
      }
    }
    let plateY = suv ? (front ? 0.419 : 0.402) : front ? (id === 2 ? 0.364 : 0.396) : id === 1 ? 0.385 : 0.569
    const logoY = suv ? (front ? 0.865 : 1.082) : front ? Y - 0.094 : id === 0 ? 0.694 : tail - 0.18
    if (near) {
      if (front) {
        if (id === 2)
          for (let sign of [-1, 1]) {
            const X = sign * 0.213
            grille(X, 0.568, 0.026, 0.406, 0.222, chrome)
            grille(X, 0.568, 0.042, 0.376, 0.197, gasket)
            if (detail) for (let k = -4; k <= 4; k++) grille(X + k * 0.039, 0.568, 0.054, 0.011, 0.183, alloy)
          }
        if (suv) {
          grille(0, 0.851, 0.015, 1.062, 0.53, gasket)
          for (let k = -1; k <= 1; k++) grille(0, 0.857 + k * 0.113, 0.04, 1.04, 0.033, chrome)
          grille(0, 0.477, 0.042, w - 0.05, 0.151, paint)
          grille(0, 0.462, 0.061, 0.97, 0.111, gasket)
          if (detail) {
            for (let k = -1; k <= 1; k++) grille(0, 0.451 + k * 0.027, 0.064, 0.932, 0.008, alloy)
            for (let k of [-1, 1]) {
              grille(0.721 * k, 0.468, 0.06, 0.292, 0.112, gasket)
              grille(0.721 * k, 0.468, 0.065, 0.227, 0.016, chrome)
            }
          }
          for (let k of [-1, 1]) {
            const X = 0.716 * k
            g.disc(X, 0.891, z - 0.017, 0.198, 0.198, gasket)
            g.disc(X, 0.891, z - 0.022, 0.17, 0.17, chrome)
            g.disc(X, 0.891, z - 0.027, 0.148, 0.148, glass)
            lamps.disc(X, 0.891, z - 0.035, 0.145, 0.145, head, 24, 0, 0.912)
            g.disc(X, 0.891, z - 0.041, 0.071, 0.071, chrome, 18, 0, 0.78)
            lamps.disc(X, 0.891, z - 0.043, 0.055, 0.055, head, 18)
            g.box(k * 0.803, 1.225, F + 0.264, 0.135, 0.067, 0.152, fog)
          }
        } else {
          const y = id === 4 ? 0.371 : 0.312
          grille(0, y, 0.016, id === 4 ? 1.33 : 1.15, id === 4 ? 0.295 : 0.196, gasket)
          if (detail) for (let k = -2; k <= 2; k++) grille(0, y + 0.03 * k, 0.028, 1.089, 0.006, matte)
          if (id === 4) grille(0, 0.608, 0.017, 1.295, 0.098, gasket)
          for (let k of [-1, 1]) grille(0.702 * k, 0.345, 0.027, 0.17, 0.167, gasket)
        }
      } else {
        grille(0, bottom + 0.103, 0.017, 1.378, 0.105, gasket)
        for (let k of [-1, 1]) {
          grille(0.648 * k, bottom + 0.185, 0.026, 0.159, 0.032, red)
          if (!ev && !suv) {
            g.disc(0.56 * k, bottom + 0.083, z + 0.04, 0.091, 0.042, chrome, 14)
            g.disc(0.56 * k, bottom + 0.083, z + 0.045, 0.078, 0.033, gasket, 14)
          }
        }
        if (suv) {
          // Rear-door mounted full size spare with a painted drum and steel rim.
          g.grid(26, 2, (u, t) => [0.398 * cos(u * TAU), 1.08 + 0.398 * sin(u * TAU), z + t * 0.231], matte)
          g.disc(0, 1.08, z + 0.236, 0.392, 0.392, chrome, 28)
          g.disc(0, 1.08, z + 0.24, 0.369, 0.369, paint, 28)
          g.box(0, 0.534, z + 0.033, 1.87, 0.196, 0.129, paint)
          if (detail) {
            for (let k of [-1, 1]) grille(k * 0.702, 0.921, 0.024, 0.015, 0.586, gasket)
            for (let y of [0.737, 1.118]) g.box(-0.699, y, z + 0.043, 0.128, 0.045, 0.041, alloy)
            g.box(0.575, 0.981, z + 0.043, 0.176, 0.042, 0.059, gasket)
            grille(0, 0.619, 0.092, 0.934, 0.037, gasket)
          }
        }
        if (ev) {
          grille(0, tail - 0.081, 0.022, w0 * 1.87, 0.024, red)
          brakes.box(0, tail - 0.077, z + 0.036, w0 * 1.83, 0.009, 0.008, led)
        }
      }
      const logoW = suv ? 0.226 : id === 0 ? 0.167 : id === 4 ? 0.116 : 0.088
      const logoH = logoW * (id === 0 ? 0.38 : id === 4 ? 0.695 : 1)
      plateFace(
        g,
        0,
        logoY,
        suv ? (front ? 0.063 : 0.246) : id === 2 && front ? 0.063 : 0.034,
        logoW,
        logoH,
        badge,
        [256 * id + 4, 1794, 247, 179]
      )
      if (!front)
        plateFace(g, 0.527, tail - (suv ? 0.25 : 0.32), 0.032, 0.227, 0.047, badge, [
          256 * id + 3,
          1983,
          249,
          60,
        ])
      const width = ev ? 0.49 : 0.445,
        d = suv ? 0.089 : 0.061
      plateFace(g, 0, plateY, d, width + 0.04, 0.163, gasket)
      plateFace(g, 0, plateY, d + 0.005, width, 0.139, plates, [2, 1, 252, 62])
    }
    if (suv && front) continue
    const lampY = suv ? 0.524 : Y - (front ? 0.147 : 0.135),
      light = front ? lamps : brakes
    for (let k of [-1, 1]) {
      const outer = w0 - 0.01,
        inner = suv ? 0.558 : front ? (id === 2 ? 0.434 : 0.377) : ev ? 0.259 : 0.368
      const sample = (u, v, d) => {
        const span = lerp(inner, outer, u),
          y = lampY + 0.054 * (front ? u : 1 - u) * (suv ? 0 : 1)
        return [span * k, y + v * (suv ? 0.072 : 0.05 + 0.036 * u), z + s * d]
      }
      g.grid(7, 2, (u, t) => sample(u, t * 2 - 1, suv ? 0.102 : 0.022), front ? lens : red)
      light.grid(7, 1, (u, t) => sample(u, 0.22 + t * 0.395, suv ? 0.109 : 0.031), front ? head : led)
      if (near) {
        if (id === 2 && front)
          for (let j of [0.24, 0.73]) {
            const x = k * lerp(inner, outer, j),
              y = lampY - 0.009 + 0.054 * j
            g.disc(x, y, z - 0.031, 0.041, 0.033, chrome, 12, 0, 0.77)
            lamps.disc(x, y, z - 0.034, 0.03, 0.024, head, 12)
          }
        else
          g.grid(
            7,
            1,
            (u, t) => sample(u, -0.65 + t * 0.323, suv ? 0.116 : 0.03),
            front ? fog : suv ? fog : gasket
          )
        if (!suv) {
          // Continue both the lens and the illuminated guide around the corner.
          // Keep these vertices in the same forming pass as the main fascia.
          const tip = (u, v, off = 0) => {
            const Z = z - s * u * (front ? 0.311 : 0.29),
              lip = (1 - u) ** 3
            return [
              k * (side(Z) + 0.006 + off + 0.012 * lip),
              lampY + (front ? 0.054 + 0.018 * u : 0.045 * u) + v * (0.086 - 0.081 * u),
              Z + s * (0.022 + off) * lip,
            ]
          }
          const wrap = (u, v, off = 0) => (u < 0 ? sample(1, v, 0.022 + off) : tip(u, v, off))
          g.grid(6, 1, (u, t, i) => wrap((i - 1) / 5, t * 2 - 1), front ? lens : red)
          if (detail) {
            light.grid(5, 1, (u, t, i) => wrap((i - 1) * 0.15, 0.22 + t * 0.395, 0.009), front ? head : led)
            g.grid(7, 1, (u, t) => sample(u, 0.82 + t * 0.116, 0.025), front ? alloy : gasket)
            g.grid(7, 1, (u, t) => sample(u, -0.932 + t * 0.109, 0.025), gasket)
          }
        }
      }
    }
  }
  // Final forming pass across adjacent patches. Roll the bumper corners back,
  // pull the sills inward and blend a crease into both quarter panels.
  for (const shell of [g, lamps, brakes]) {
    for (let i = 0; i < shell.p.length; i += 3) {
      const [x, y, z] = [shell.p[i], shell.p[i + 1], shell.p[i + 2]]
      const end = z < 0 ? F : E,
        front = z < 0,
        sign = front ? -1 : 1
      const limit = suv ? 0.23 : 0.56,
        dist = sign * (end - z)
      const f = clamp(1 - dist / limit, 0, 1) ** 2
      const nx = clamp(abs(x) / edge(end), 0, 1),
        ny = clamp((y - bottom) / (top(end) - bottom), 0, 1)
      const corner = (suv ? 0.028 : ev ? 0.186 : 0.147) * nx ** 3.6
      const roll = suv ? 0 : (front ? 0.101 : 0.079) * Math.abs(2 * ny - 1) ** 3
      if (!suv || z < E + 0.15) shell.p[i + 2] -= sign * f * (corner + roll)
      if (!suv && y < top(z) && abs(x) > W * 0.7) {
        const t = (y - bottom) / (top(z) - bottom)
        const bulge =
          0.023 * sin(t * PI) - 0.046 * (1 - t) ** 4 + 0.022 * Math.exp(-(((t - 0.852) / 0.079) ** 2))
        const panel = clamp((abs(x) / W - 0.71) / 0.22, 0, 1)
        shell.p[i] += Math.sign(x) * bulge * panel * (1 - 0.76 * f)
      }
      if (shell.fin[i + 2] === 1) {
        const bright = 1 - 0.42 * (1 - clamp((y - bottom) / 0.81, 0, 1)) ** 2
        shell.color[i] *= bright
        shell.color[i + 1] *= bright
        shell.color[i + 2] *= bright
      }
    }
  }
  return [g.build(), lamps.build(), brakes.build()]
}
function material(map, record) {
  const m = new T.MeshStandardMaterial({
    map,
    side: T.DoubleSide,
    vertexColors: true,
    roughness: 1,
    metalness: 1,
  })
  const color = new T.Color(record?.paint ?? 0xffffff)
  m.onBeforeCompile = (shader) => {
    shader.uniforms.livery = { value: new T.Vector4(color.r, color.g, color.b, record?.serial || 0) }
    shader.vertexShader =
      `
   attribute vec3 finish;
   varying vec2 vFinish;
   #ifdef USE_INSTANCING
    attribute vec4 livery;
   #else
    uniform vec4 livery;
   #endif
  ` +
      shader.vertexShader.replace(
        '#include <color_vertex>',
        `
   #include <color_vertex>
   vFinish=finish.xy;
   if(finish.z>1.5)vMapUv+=vec2(mod(livery.w,8.)*.125,-floor(livery.w/8.)/32.);
   else if(finish.z>.5)vColor.rgb*=livery.rgb;
  `
      )
    shader.fragmentShader =
      'varying vec2 vFinish;\n' +
      shader.fragmentShader
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vFinish.x;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vFinish.y;')
  }
  return m
}

// At 40 m a mobile view resolves roughly 22 vertical pixels per car.
// Retain the model silhouette, windows, rear light bar and four rolling wheels.
// The shadow pass uses only the closed shell shared between all five models.
function proxy(spec, shadow = false) {
  const { id, l, w, h, hood, A, D, R, S, wb, belt, r } = spec,
    g = new Shell(),
    X = w * 0.5,
    Y = belt,
    Z = l * 0.5
  const suv = id === 3
  const spans = [
    [-Z, 0.81, hood],
    [-Z + 0.37, 0.993, (hood + Y) * 0.5],
    [A, 1, Y],
    [D, 0.987, Y + 0.056],
    [Z, 0.87, Y + 0.01],
  ]
  const ring = (i, j) => {
    const [z, t, y] = spans[i],
      sx = [-1, 1, 1, -1, -1][j]
    return [sx * t * X, j === 2 || j === 3 ? y : 0.159, z]
  }
  g.grid(4, 4, (_, t, i, j) => ring(i, j), paint)
  for (let k of [0, 4]) g.quad(ring(k, 0), ring(k, 1), ring(k, 2), ring(k, 3), paint)
  const roof = (k, j) => {
    const top = j === 1 || j === 2,
      side = j === 1 || j === 0 ? 1 : -1
    return [
      side * X * (top ? (suv ? 0.86 : 0.723) : 0.929),
      top ? h : Y - 0.031,
      k ? (top ? S : D) : top ? R : A,
    ]
  }
  for (let k of [0, 1]) g.quad(...[0, 1, 2, 3].map((j) => roof(k, j)), glass)
  for (let j = 0; j < 3; j++)
    g.quad(roof(0, j), roof(1, j), roof(1, j + 1), roof(0, j + 1), j === 1 && id > 1 ? paint : glass)
  if (!shadow)
    for (let k of [-1, 1]) {
      for (let side of [-1, 1]) {
        const a = side * X * 0.85,
          b = side * X * 0.41,
          y = (k > 0 ? Y : hood) - 0.15,
          z = k * (Z + 0.02)
        g.quad([a, y - 0.055, z], [b, y - 0.042, z], [b, y + 0.041, z], [a, y + 0.081, z], k > 0 ? red : head)
        g.disc(side * (X + 0.012), r, k * wb * 0.5, r, r, matte, 8, 1)
        g.disc(side * (X + 0.017), r, k * wb * 0.5, r * 0.658, r * 0.658, alloy, 6, 1)
      }
    }
  return g.build()
}
function template(spec, lod) {
  if (lod === 2) return { merged: proxy(spec) }

  const parts = coachwork(spec, lod),
    wheels = []
  const tire = [wheel(spec, -1, lod), wheel(spec, 1, lod)]
  for (const name of ['FL', 'FR', 'RL', 'RR']) {
    const side = name[1] === 'L' ? -1 : 1
    const x = (spec.w * 0.5 - (spec.id === 3 ? 0.119 : 0.129)) * side
    const z = spec.wb * 0.5 * (name[0] === 'F' ? -1 : 1)
    wheels.push({ name, x, y: spec.r, z, g: tire[side < 0 ? 0 : 1] })
  }
  const merged = mergeGeometries([...parts, ...wheels.map(({ g, x, y, z }) => g.clone().translate(x, y, z))])
  merged.computeBoundingSphere()
  return { merged, parts, wheels }
}
export function createCars(scene, cars, finishLayer) {
  const atlas = decals(cars),
    materialShared = material(atlas)
  finishLayer?.coat(materialShared, 'fleet')
  const models = new WeakMap(),
    hi = [],
    batches = []
  for (const spec of specs) {
    const capacity = cars.filter((v) => v.type === spec.id).length
    for (let lod = 0; lod < 3; lod++) {
      const t = template(spec, lod)
      if (!lod) hi.push(t)
      const attr = new T.InstancedBufferAttribute(new Float32Array(capacity * 4), 4)
      t.merged.setAttribute('livery', attr)
      const mesh = new T.InstancedMesh(t.merged, materialShared, capacity)
      mesh.name = spec.name + ' · 停放 L' + lod
      mesh.castShadow = false
      mesh.receiveShadow = true
      mesh.frustumCulled = false
      mesh.layers.set(1)
      mesh.visible = false
      mesh.count = 0
      batches.push(mesh)
      scene.add(mesh)
    }
  }
  // The shadow volume uses the same draw for every parked vehicle. Invisible
  // in the colour pass, opaque to the directional light. No full-LOD rerender.
  const volume = new T.InstancedMesh(
    proxy(specs[0], true),
    new T.MeshBasicMaterial({ depthWrite: false, colorWrite: false, side: T.DoubleSide }),
    cars.length
  )
  volume.name = '车辆低模投影'
  volume.castShadow = true
  volume.layers.set(1)
  volume.visible = false
  volume.frustumCulled = false
  scene.add(volume)
  const shadowMatrix = new T.Matrix4(),
    scale = new T.Vector3()
  const paint = new T.Color()
  function reset() {
    for (const m of batches) m.count = 0
    volume.count = 0
  }
  function shadow(r, transform) {
    const v = specs[r.type],
      f = specs[0]
    shadowMatrix.copy(transform).scale(scale.set(v.w / f.w, v.h / f.h, v.l / f.l))
    volume.setMatrixAt(volume.count++, shadowMatrix)
  }
  function place(r, transform, dist2) {
    const m = batches[r.type * 3 + (dist2 < 8.5 ** 2 ? 0 : dist2 < 34 ** 2 ? 1 : 2)]
    const i = m.count++
    m.setMatrixAt(i, transform)
    paint.setHex(r.paint)
    m.geometry.attributes.livery.setXYZW(i, paint.r, paint.g, paint.b, r.serial)
  }
  function finish() {
    volume.visible = volume.count > 0
    if (volume.visible) volume.instanceMatrix.needsUpdate = true
    for (const m of batches) {
      m.visible = m.count > 0
      if (!m.visible) continue
      m.geometry.attributes.livery.needsUpdate = true
      m.instanceMatrix.needsUpdate = true
    }
  }
  function model(r) {
    if (models.has(r)) return models.get(r)
    const root = new T.Group(),
      spec = specs[r.type],
      t = hi[r.type]
    root.name = spec.name
    const body = material(atlas, r),
      lamp = material(atlas, r),
      brake = material(atlas, r)
    finishLayer?.coat(body, 'fleet')
    const part = (geo, mat, name) => {
      const m = new T.Mesh(geo, mat)
      m.name = name
      m.castShadow = m.receiveShadow = true
      root.add(m)
      return m
    }
    part(t.parts[0], body, 'Body')
    part(t.parts[1], lamp, 'HeadLens')
    part(t.parts[2], brake, 'BrakeLens')
    lamp.emissive.setHex(spec.id === 4 ? 0xffeece : 0xd9efff)
    lamp.emissiveIntensity = 0.05
    brake.emissive.setHex(0xfa210b)
    brake.emissiveIntensity = 0.18
    const wheels = t.wheels.map(({ x, y, z, name, g }) => {
      const m = part(g, body, name)
      m.position.set(x, y, z)
      return m
    })
    root.userData = { wheels, lamps: [lamp], brakes: [brake], radius: spec.r }
    models.set(r, root)
    return root
  }
  return { reset, place, shadow, finish, model }
}
