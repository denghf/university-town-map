// Linghang 07. Original two-place campus survey helicopter, metres,
// right-hand pilot station, +Y up and -Z forward. No external textures.
import * as T from 'three'
import { canvasTex, clamp, lerp, smooth } from './geometry.js'
const { PI, sin, cos, abs, pow, sign } = Math,
  TAU = PI * 2
const V = (x, y, z) => new T.Vector3(x, y, z)
const finish = (hex, r = 0.3, m = 0.2, light = 0) => [new T.Color(hex), r, m, light]
const porcelain = finish(0xeaece7, 0.25, 0.21),
  red = finish(0xe53f1c, 0.25, 0.28),
  gold = finish(0xffae21, 0.35, 0.21)
const blue = finish(0x193044, 0.28, 0.38),
  liner = finish(0x1d262e, 0.61, 0.05),
  rubber = finish(0x10141a, 0.78, 0.035)
const black = finish(0x080c0e, 0.46, 0.11),
  steel = finish(0x929fa7, 0.31, 0.78),
  steel2 = finish(0x465057, 0.4, 0.68)
const cloth = finish(0x314350, 0.89, 0.01),
  belt = finish(0x181e24, 0.76, 0.04),
  visor = finish(0x202c3c, 0.11, 0.57)
const cyan = finish(0x196ba5, 0.3, 0.35, 1),
  navGreen = finish(0x16fc86, 0.09, 0.04, 2),
  navRed = finish(0xff1603, 0.08, 0.05, 2)
const beacon = finish(0xff2808, 0.16, 0.18, 3),
  lamp = finish(0xfff2d6, 0.08, 0.15, 4)
const white = finish(0xffffff, 0.31, 0.08),
  silver = finish(0xc3cbce, 0.27, 0.57)
const c0 = 0.984,
  v0 = 0.018
const createSkin = () =>
  canvasTex(1024, 512, (g) => {
    g.fillStyle = '#fff'
    g.fillRect(0, 0, 1024, 512)
    g.fillStyle = '#eaece7'
    g.fillRect(0, 0, 1024, 240)
    g.fillStyle = '#e53f1c'
    g.strokeStyle = '#e53f1c'
    g.lineWidth = 19
    g.beginPath()
    g.arc(125, 121, 77, 0, TAU)
    g.stroke()
    g.beginPath()
    g.moveTo(33, 151)
    g.lineTo(209, 64)
    g.lineTo(163, 161)
    g.lineTo(122, 144)
    g.lineTo(144, 112)
    g.fill()
    g.fillStyle = '#193044'
    g.textAlign = 'left'
    g.textBaseline = 'middle'
    g.font = '900 107px "PingFang SC",sans-serif'
    g.fillText('岭航  校园航拍', 242, 87, 735)
    g.font = 'bold 46px system-ui'
    g.fillText('G D U T    /    A E R I A L    •    0 7', 248, 182, 734)
    g.fillStyle = '#193044'
    g.fillRect(0, 250, 570, 142)
    g.fillStyle = '#fff'
    g.font = '900 italic 142px Arial'
    g.fillText('LH–07', 36, 325, 495)
    g.fillStyle = '#fbb820'
    g.fillRect(588, 251, 410, 112)
    g.fillStyle = '#19252f'
    g.font = '900 52px Arial'
    g.fillText('◀  DANGER', 606, 306, 370)
    g.fillStyle = '#fbb820'
    g.fillRect(788, 403, 236, 75)
    g.fillStyle = '#19252f'
    g.font = '900 31px Arial'
    g.fillText('DANGER  ▶', 802, 440, 205)
    g.fillStyle = '#12191f'
    g.fillRect(0, 408, 780, 104)
    for (let k = 0; k < 27; k++) {
      g.fillStyle = '#737e80'
      g.fillRect(16 + k * 28, 412, 7, 96)
      g.fillStyle = '#313738'
      g.fillRect(23 + k * 28, 412, 7, 96)
    }
  })

// Custom indexed surfaces, one draw per independently animated rigid section.
// Per-vertex coating parameters keep the painted shell, trim and fasteners
// together without giving canvas, steel and glass identical reflections.
class Surface {
  p = []
  i = []
  c = []
  m = []
  uv = []
  normals = []
  grid(n, m, fn, coat, uv = null, flip = false, normal = null) {
    const k = this.p.length / 3
    const [color, r, metal, light] = coat
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          v = j / m,
          pt = fn(u, v, i, j)
        this.p.push(...pt)
        this.c.push(color.r, color.g, color.b)
        this.m.push(r, metal, light)
        if (uv) this.uv.push((uv[0] + u * uv[2]) / 1024, 1 - (uv[1] + (1 - v) * uv[3]) / 512)
        else this.uv.push(c0, v0)
        if (normal) this.normals.push([this.p.length / 3 - 1, normal(u, v)])
        if (i * j) {
          const d = k + i + j * (n + 1),
            a = d - n - 2,
            b = a + 1,
            c = d - 1
          if (flip) this.i.push(a, d, b, a, c, d)
          else this.i.push(a, b, d, a, d, c)
        }
      }
  }
  quad(a, b, c, d, coat, uv) {
    this.grid(1, 1, (u, v) => (v ? (u ? c : d) : u ? b : a), coat, uv)
  }
  box(x, y, z, w, h, d, coat) {
    const X = w * 0.5,
      Y = h * 0.5,
      Z = d * 0.5
    for (const s of [-1, 1]) {
      const u = X * s,
        v = Y * s,
        f = Z * s
      this.quad(
        [x + u, y - Y, z + f],
        [x + u, y - Y, z - f],
        [x + u, y + Y, z - f],
        [x + u, y + Y, z + f],
        coat
      )
      this.quad(
        [x - X, y + v, z + f],
        [x + X, y + v, z + f],
        [x + X, y + v, z - f],
        [x - X, y + v, z - f],
        coat
      )
      this.quad(
        [x - u, y - Y, z + f],
        [x + u, y - Y, z + f],
        [x + u, y + Y, z + f],
        [x - u, y + Y, z + f],
        coat
      )
    }
  }
  oval(x, y, z, w, h, d, coat, n = 12, m = 7) {
    this.grid(
      n,
      m,
      (u, v) => {
        const a = TAU * u,
          t = (v - 0.5) * 3.1415
        return [x + w * sin(a) * cos(t), y + h * sin(t), z + d * cos(a) * cos(t)]
      },
      coat
    )
  }
  pipe(a, b, r, coat, R = r, n = 8, cap = true) {
    const p = V(...a),
      q = V(...b),
      axis = V(...b)
        .sub(p)
        .normalize()
    if (axis.lengthSq() < 0.5) return
    const X = axis
      .clone()
      .cross(abs(axis.y) > 0.85 ? V(1, 0, 0) : V(0, 1, 0))
      .normalize()
    const Z = axis.clone().cross(X)
    function ring(t, h, radius) {
      return p
        .clone()
        .lerp(q, h)
        .addScaledVector(X, radius * cos(t * TAU))
        .addScaledVector(Z, radius * sin(t * TAU))
        .toArray()
    }
    this.grid(n, 1, (t, h) => ring(t, h, h ? R : r), coat)
    if (cap) {
      // Use a centre fan so each end adds just n faces.
      const [color, rough, metal, light] = coat
      for (const h of [0, 1]) {
        const offset = this.p.length / 3
        for (let j = -1; j < n; j++) {
          this.p.push(...(j < 0 ? (h ? b : a) : ring(j / n, h, h ? R : r)))
          this.c.push(color.r, color.g, color.b)
          this.m.push(rough, metal, light)
          this.uv.push(c0, v0)
          if (j >= 0) {
            const u = offset + 1 + j,
              v = offset + 1 + ((j + 1) % n)
            this.i.push(offset, h ? u : v, h ? v : u)
          }
        }
      }
    }
  }
  path(points, r, coat, n = 6) {
    const guides = points.map((t) => V(...t))
    const frames = guides.map((p, i) => {
      const tang = guides[Math.min(i + 1, guides.length - 1)]
        .clone()
        .sub(guides[Math.max(i - 1, 0)])
        .normalize()
      const side = tang
        .clone()
        .cross(abs(tang.x) < 0.9 ? V(1, 0, 0) : V(0, 0, 1))
        .normalize()
      return [side, tang.clone().cross(side)]
    })
    this.grid(
      n,
      points.length - 1,
      (t, h, i, j) => {
        const [A, B] = frames[j]
        return guides[j]
          .clone()
          .addScaledVector(A, r * cos(t * TAU))
          .addScaledVector(B, r * sin(t * TAU))
          .toArray()
      },
      coat
    )
  }
  mesh(parent, material, name, cast = true) {
    const g = new T.BufferGeometry()
    for (const [name, array, n] of [
      ['position', this.p, 3],
      ['color', this.c, 3],
      ['uv', this.uv, 2],
      ['coat', this.m, 3],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(array, n))
    g.setIndex(this.i)
    g.computeVertexNormals()
    for (const [k, v] of this.normals) g.attributes.normal.setXYZ(k, ...v)
    g.computeBoundingSphere()
    const mesh = new T.Mesh(g, material)
    mesh.name = name
    mesh.castShadow = cast
    mesh.receiveShadow = cast
    parent.add(mesh)
    return mesh
  }
}
function coating(map, lights) {
  const material = new T.MeshStandardMaterial({
    map,
    vertexColors: true,
    side: T.DoubleSide,
    envMapIntensity: 1.09,
  })
  material.onBeforeCompile = (s) => {
    s.uniforms.avionics = lights
    s.vertexShader =
      'attribute vec3 coat; varying vec3 finishData;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n finishData=coat;')
    s.fragmentShader =
      'uniform vec4 avionics; varying vec3 finishData;\n' +
      s.fragmentShader
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=finishData.x;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=finishData.y;')
        .replace(
          '#include <emissivemap_fragment>',
          `float type=finishData.z;
     if(type>.5)totalEmissiveRadiance+=diffuseColor.rgb*(type<1.5?avionics.x:type<2.5?avionics.y:type<3.5?avionics.z:avionics.w);`
        )
  }
  return material
}

// Loft stations along the keel. Shape the nose and cabin with a rounded
// rectangular cross-section, tapering to a circular tail boom aft.
const sections = [
  [-2.39, 0.023, 1.02, 1.104],
  [-2.35, 0.199, 0.839, 1.256],
  [-2.22, 0.378, 0.669, 1.462],
  [-2.03, 0.552, 0.547, 1.672],
  [-1.71, 0.705, 0.43, 1.879],
  [-1.33, 0.788, 0.38, 2.017],
  [-0.88, 0.842, 0.36, 2.102],
  [-0.45, 0.861, 0.35, 2.166],
  [-0.04, 0.846, 0.368, 2.17],
  [0.47, 0.774, 0.433, 2.107],
  [0.94, 0.61, 0.554, 1.981],
  [1.39, 0.431, 0.792, 1.822],
  [1.92, 0.268, 1.184, 1.758],
  [2.4, 0.207, 1.328, 1.777],
  [3.36, 0.157, 1.538, 1.844],
  [4.44, 0.117, 1.688, 1.908],
  [5.06, 0.096, 1.729, 1.926],
  [5.26, 0.021, 1.806, 1.848],
]
function contour(z) {
  const i = clamp(
    sections.findIndex((row) => row[0] >= z),
    1,
    sections.length - 1
  )
  const [p, a, b, q] = [
    sections[Math.max(0, i - 2)],
    sections[i - 1],
    sections[i],
    sections[Math.min(i + 1, sections.length - 1)],
  ]
  const d = b[0] - a[0],
    t = clamp((z - a[0]) / d, 0, 1)
  const f = (k) =>
    lerp(a[k], b[k], t * t * (3 - 2 * t)) +
    d * t * (1 - t) * (((1 - t) * (b[k] - p[k])) / (b[0] - p[0]) - (t * (q[k] - a[k])) / (q[0] - a[0]))
  return [f(1), f(2), f(3)]
}
function skin(z, theta, s, offset = 0) {
  const [w, lo, hi] = contour(clamp(z, -2.39, 5.26))
  const exponent = 0.861 + 0.139 * smooth(0.85, 1.87, z)
  const f = (x) => sign(x) * pow(abs(x), exponent)
  return [s * (w + offset) * f(cos(theta)), (lo + hi) * 0.5 + ((hi - lo) * 0.5 + offset) * f(sin(theta)), z]
}
function cabin(b, glass) {
  const south = -PI / 2,
    north = PI / 2
  for (const s of [-1, 1]) {
    // Smooth normal field over painted panel breaks and curved glazing.
    function outside(z, a) {
      const P = (z, t) => V(...skin(z, t, s))
      const dz = P(z + 0.004, a).sub(P(z - 0.004, a)),
        da = P(z, a + 0.003).sub(P(z, a - 0.003))
      return da.cross(dz).normalize().multiplyScalar(s).toArray()
    }
    const line = (a, b) => (u) => lerp(a, b, u)
    function patch(to, A, B, low, high, coat, n, m, offset = 0, rect = null) {
      const z = line(A, B),
        t = (u, v) =>
          lerp(typeof low === 'function' ? low(z(u)) : low, typeof high === 'function' ? high(z(u)) : high, v)
      if (rect && s > 0) rect = [rect[0] + rect[2], rect[1], -rect[2], rect[3]]
      to.grid(
        n,
        m,
        (u, v) => skin(z(u), t(u, v), s, offset),
        coat,
        rect,
        s > 0,
        (u, v) => outside(z(u), t(u, v))
      )
    }
    const seam = (z) => -0.348 + 0.394 * smooth(0.055, 2.42, z) + 0.133 * smooth(2.32, 4.55, z)
    const bottom = (z) => seam(z) - 0.158
    const strip = (z) => seam(z) - 0.194
    const under = (z) => seam(z) - 0.293
    const chin = (z) => seam(z) - 0.387
    const belt = (z) => seam(z) - 0.65
    // Shared station spacing along the glazing, pinstripe and chin
    // keeps the curved silhouette sealed near the acute nose.
    for (const [a, c, n] of [
      [-2.39, -2.378, 1],
      [-2.378, -1.545, 13],
      [-1.545, -0.209, 10],
      [-0.209, 5.26, 33],
    ]) {
      patch(b, a, c, south, belt, blue, n, 4)
      patch(b, a, c, belt, chin, porcelain, n, 1)
      patch(b, a, c, chin, under, blue, n, 1)
      patch(b, a, c, under, strip, red, n, 1)
      patch(b, a, c, strip, bottom, gold, n, 1)
      patch(b, a, c, bottom, seam, red, n, 1)
    }
    patch(b, -2.39, -2.378, seam, north, blue, 1, 10)
    patch(glass, -2.378, -1.545, seam, north, white, 13, 14)
    patch(glass, -1.545, -0.209, seam, 0.866, white, 10, 11)
    patch(b, -1.545, -0.209, 0.866, north, porcelain, 10, 6)
    patch(b, -0.209, 5.26, seam, north, porcelain, 33, 15)
    patch(b, -0.165, 0.762, 0.06, 0.31, white, 12, 4, 0.009, [1, 1, 1021, 238])
    const band = (z) => 0.082 / contour(z)[0]
    patch(
      b,
      2.233,
      3.422,
      (z) => -band(z),
      (z) => band(z),
      white,
      11,
      5,
      0.008,
      [4, 251, 561, 136]
    )
    patch(
      b,
      3.61,
      4.194,
      -0.402,
      0.709,
      white,
      10,
      5,
      0.012,
      s > 0 ? [589, 253, 406, 105] : [791, 405, 231, 71]
    )
    patch(b, -0.03, 0.82, 0.537, 0.918, white, 13, 6, 0.011, [2, 413, 775, 94])
    for (const z of [1.849, 2.033, 3.52, 4.26, 4.39])
      patch(b, z, z + 0.027, south, north, steel2, 1, 17, 0.006)
    const seal = (n, fn, r, c) =>
      b.path(
        Array.from({ length: n + 1 }, (_, i) => fn(i / n)),
        r,
        c
      )
    // Window gasket, main door post and handle.
    seal(13, (u) => skin(lerp(-2.378, -1.545, u), -0.348, s, 0.002), 0.029, blue)
    seal(10, (u) => skin(lerp(-1.545, -0.209, u), -0.348, s, 0.002), 0.029, blue)
    seal(10, (u) => skin(lerp(-1.545, -0.209, u), 0.866, s, 0.004), 0.026, rubber)
    for (const [z, a, r, c] of [
      [-2.378, north, 0.011, blue],
      [-1.545, 0.866, 0.033, blue],
      [-0.209, 0.866, 0.036, blue],
    ]) {
      seal(11, (u) => skin(z, lerp(-0.344, a, u), s, 0.005), r, c)
    }
    // The vertical hinge post blends into a roof frame that curves over the pilot.
    seal(8, (u) => skin(-1.545, lerp(0.866, north, u), s), 0.031, blue)
    seal(6, (u) => skin(-0.208, lerp(-1.01, -0.32, u), s, 0.006), 0.006, rubber)
    seal(10, (u) => skin(lerp(-1.53, -0.209, u), -1.0, s, 0.006), 0.006, rubber)
    seal(6, (u) => skin(-1.53, lerp(-1.0, -0.32, u), s, 0.006), 0.006, rubber)
    seal(8, (u) => skin(0.965, lerp(-1.14, 1.23, u), s, 0.004), 0.007, steel2)
    seal(4, (u) => skin(lerp(-0.557, -0.312, u), -0.423, s, 0.019), 0.018, steel2)
    for (let j = 0; j < 8; j++) {
      const [x, y, z] = skin(-0.117 + j * 0.127, -0.243, s, 0.006)
      b.oval(x, y, z, 0.007, 0.008, 0.008, silver, 4, 3)
    }
    b.oval(0.816 * s, 1.15, -0.116, 0.038, 0.067, 0.109, s > 0 ? navGreen : navRed, 9, 5)
  }
  b.path(
    Array.from({ length: 13 }, (_, i) => skin(lerp(-2.378, -1.545, i / 12), north, 1)),
    0.037,
    blue
  )
  b.oval(0, 1.066, -2.37, 0.096, 0.076, 0.046, blue, 12, 5)
  // Floor aft of the pedals and the angled instrument pedestal.
  b.box(0, 0.616, -0.918, 0.943, 0.066, 1.182, liner)
  b.pipe([0, 0.544, -1.411], [0, 1.157, -1.72], 0.082, liner, 0.144, 10)
  b.box(0, 0.77, -1.256, 0.103, 0.31, 0.19, steel2)
  b.box(0, 1.24, -0.21, 1.427, 1.173, 0.1, liner)
}
function seatsAndPilot(b) {
  const suit = finish(0x25424c, 0.74, 0.02),
    skinTone = finish(0xca875c, 0.74, 0.02)
  for (const s of [-1, 1]) {
    const x = s * 0.331
    b.box(x, 0.677, -0.86, 0.405, 0.211, 0.432, steel2)
    b.oval(x, 0.79, -0.881, 0.268, 0.079, 0.311, cloth, 10, 5)
    b.oval(x, 1.081, -0.69, 0.245, 0.39, 0.087, liner, 10, 5)
    b.oval(x, 1.386, -0.644, 0.171, 0.141, 0.083, cloth, 9, 5)
    b.pipe([x, 0.567, -1.183], [x, 0.796, -1.192], 0.022, steel2)
    b.pipe([x, 0.796, -1.192], [x, 0.996, -1.118], 0.019, black)
    b.pipe([x, 0.98, -1.125], [x, 1.073, -1.186], 0.037, liner, 0.033)
    for (const side of [-1, 1]) {
      const u = x + side * 0.117
      b.pipe([u, 0.58, -1.52], [u, 0.724, -1.57], 0.012, steel2)
      b.box(u, 0.722, -1.565, 0.11, 0.048, 0.077, rubber)
    }
  }
  // Coaming, nav displays, compass, radios and a collective lever.
  b.oval(0, 1.114, -1.73, 0.58, 0.205, 0.155, rubber, 14, 6)
  b.box(0, 1.1, -1.593, 0.792, 0.255, 0.154, liner)
  for (const s of [-1, 1]) {
    b.box(0.218 * s, 1.106, -1.509, 0.246, 0.179, 0.019, black)
    b.box(0.218 * s, 1.109, -1.496, 0.222, 0.142, 0.012, cyan)
    b.box(0.218 * s, 1.08, -1.487, 0.159, 0.007, 0.003, lamp)
  }
  b.pipe([0.019, 0.585, -0.95], [0.038, 1.02, -1.167], 0.023, black)
  b.oval(0.33, 1.078, -0.918, 0.222, 0.293, 0.148, suit)
  b.oval(0.33, 0.923, -0.893, 0.208, 0.141, 0.173, suit, 9, 6)
  b.pipe([0.33, 1.29, -0.945], [0.33, 1.41, -0.96], 0.073, skinTone)
  b.oval(0.33, 1.464, -0.969, 0.105, 0.128, 0.112, skinTone)
  b.oval(0.33, 1.503, -0.939, 0.13, 0.134, 0.138, porcelain, 12, 7)
  b.oval(0.33, 1.51, -1.04, 0.119, 0.064, 0.071, visor, 12, 6)
  b.oval(0.33, 1.439, -1.079, 0.017, 0.029, 0.017, skinTone, 7, 5)
  b.pipe([0.309, 1.407, -1.067], [0.352, 1.407, -1.067], 0.004, belt, 0.003, 5, false)
  b.path(
    [
      [0.224, 1.449, -0.977],
      [0.268, 1.371, -0.993],
      [0.33, 1.347, -1.001],
      [0.391, 1.371, -0.993],
      [0.436, 1.449, -0.977],
    ],
    0.009,
    black,
    5
  )
  b.oval(0.33, 1.623, -0.938, 0.035, 0.018, 0.079, red, 7, 4)
  for (const s of [-1, 1]) {
    const x = 0.33 + s * 0.098
    b.pipe([x, 0.902, -0.961], [x, 0.886, -1.235], 0.088, suit, 0.069)
    b.pipe([x, 0.889, -1.235], [x, 0.636, -1.402], 0.071, cloth, 0.051)
    b.oval(x, 0.601, -1.476, 0.065, 0.061, 0.139, black, 7, 5)
    b.oval(0.33 + s * 0.126, 1.45, -0.973, 0.038, 0.079, 0.065, liner, 8, 5)
    const elbow = [0.33 + s * 0.242, 1.011, -0.929]
    const hand = s < 0 ? [0.077, 1.041, -1.133] : [0.364, 1.038, -1.149]
    b.pipe([0.33 + s * 0.148, 1.236, -0.922], elbow, 0.085, suit, 0.073)
    b.pipe(elbow, hand, 0.074, suit, 0.049)
    b.oval(...hand, 0.044, 0.051, 0.067, belt, 7, 5)
    b.pipe([0.33 + s * 0.121, 1.323, -1.006], [0.33 + s * 0.053, 0.997, -1.068], 0.028, belt, 0.022, 6, false)
  }
  b.path(
    [
      [0.194, 1.459, -0.982],
      [0.205, 1.394, -1.061],
      [0.294, 1.406, -1.095],
    ],
    0.006,
    rubber,
    5
  )
  b.oval(0.289, 1.405, -1.089, 0.024, 0.013, 0.02, liner, 6, 4)
  b.box(0.331, 1.05, -1.069, 0.083, 0.053, 0.012, steel)
}
function undercarriage(b) {
  for (const s of [-1, 1]) {
    const x = 0.929 * s
    b.path(
      [
        [x, 0.144, 1.34],
        [x, 0.079, 1.17],
        [x, 0.058, 0.98],
        [x, 0.058, -1.54],
        [x, 0.079, -1.714],
        [x, 0.133, -1.867],
        [x, 0.242, -2.013],
      ],
      0.056,
      steel2,
      10
    )
    for (const z of [0.827, -1.369]) {
      b.path(
        [
          [0, 0.487, z],
          [s * 0.59, 0.437, z],
          [s * 0.767, 0.314, z],
          [s * 0.892, 0.149, z],
          [x, 0.072, z],
        ],
        0.048,
        blue,
        8
      )
      b.pipe([x, 0.068, z - 0.094], [x, 0.068, z + 0.092], 0.063, liner, 0.063, 8, false)
      b.pipe([x, 0.011, z - 0.113], [x, 0.011, z + 0.115], 0.011, black, 0.011, 5, false)
      b.pipe([s * 0.55, 0.43, z], [s * 0.63, 0.416, z], 0.063, red)
    }
    b.pipe([x, 0.215, -1.979], [x, 0.253, -2.029], 0.063, red, 0.063, 10)
    b.pipe([x, 0.117, 1.269], [x, 0.152, 1.36], 0.063, red, 0.063, 10)
    for (const z of [-1.28, -0.561]) b.pipe([s * 0.428, 0.621, z], [0.897 * s, 0.307, z], 0.022, steel)
    b.pipe([0.897 * s, 0.307, -1.28], [0.897 * s, 0.307, -0.561], 0.027, steel2)
    b.pipe([s * 0.516, 0.759, -0.017], [s * 0.772, 0.323, 0.198], 0.012, rubber, 0.009, 5)
  }
  // Stabilised optical pod under the nose.
  b.box(0, 0.568, -1.846, 0.279, 0.227, 0.278, blue)
  b.oval(0, 0.406, -1.865, 0.189, 0.178, 0.189, silver, 14, 8)
  b.pipe([0, 0.411, -1.981], [0, 0.399, -2.059], 0.142, black, 0.122, 14)
  b.pipe([0, 0.398, -2.064], [0, 0.398, -2.075], 0.087, visor, 0.087, 16)
  b.pipe([0, 0.399, -2.075], [0, 0.399, -2.083], 0.057, cyan, 0.05, 14)
  b.oval(0.341, 0.78, -2.15, 0.101, 0.075, 0.09, lamp, 9, 5)
}
function transmission(b) {
  // Sculpted engine fairing and aft-facing titanium exhaust.
  b.oval(0, 2.048, 0.319, 0.535, 0.361, 1.016, blue, 20, 10)
  b.oval(0, 2.196, 0.21, 0.462, 0.277, 0.748, porcelain, 16, 7)
  for (const s of [-1, 1]) {
    b.oval(0.433 * s, 2.183, 0.174, 0.082, 0.126, 0.519, red, 10, 6)
    b.oval(0.487 * s, 2.188, -0.021, 0.048, 0.073, 0.207, black, 10, 5)
    for (let i = 0; i < 5; i++) b.box(0.535 * s, 2.188, -0.147 + i * 0.065, 0.011, 0.113, 0.015, steel2)
    b.pipe([0.245 * s, 2.119, 0.867], [0.241 * s, 2.085, 1.326], 0.151, steel2, 0.119, 12)
    b.pipe([0.241 * s, 2.089, 1.277], [0.241 * s, 2.085, 1.339], 0.128, steel, 0.124, 12)
    b.pipe([0.241 * s, 2.085, 1.34], [0.241 * s, 2.085, 1.346], 0.106, black, 0.106, 12)
    b.pipe([0.47 * s, 1.953, -0.519], [0.47 * s, 2.297, -0.449], 0.008, black, 0.004, 5)
  }
  const axis = (y, v, r, c, R = r) => b.pipe([0, y, 0], [0, v, 0], r, c, R, 14)
  axis(2.29, 2.612, 0.272, steel2, 0.169)
  axis(2.601, 2.948, 0.079, steel)
  axis(2.599, 2.647, 0.198, black)
  axis(2.666, 2.704, 0.244, silver)
  axis(2.71, 2.745, 0.155, steel2)
  for (let i = 0; i < 3; i++) {
    const x = cos((i * TAU) / 3),
      z = sin((i * TAU) / 3)
    b.pipe([0.295 * x, 2.321, 0.295 * z], [0.195 * x, 2.683, 0.195 * z], 0.019, steel, 0.019, 6)
  }
}
function empennage(b) {
  // Tapered fin sections in the plane of the boom.
  const f = (a, c, d, e, coat) => {
    for (const s of [-1, 1]) b.quad(...[a, c, d, e].map(([y, z]) => [s * 0.042, y, z]), coat)
    for (const [p, q] of [
      [a, e],
      [c, d],
      [a, c],
    ])
      b.quad([-0.042, ...p], [0.042, ...p], [0.042, ...q], [-0.042, ...q], coat)
  }
  f([0.912, 5.111], [0.912, 5.328], [1.84, 5.25], [1.84, 4.673], red)
  f([1.84, 4.534], [1.84, 5.25], [2.418, 5.32], [2.418, 4.827], blue)
  f([2.418, 4.827], [2.418, 5.32], [2.515, 5.333], [2.515, 4.876], porcelain)
  f([2.515, 4.876], [2.515, 5.333], [2.891, 5.375], [2.891, 5.143], red)
  f([2.891, 5.143], [2.891, 5.375], [2.986, 5.382], [2.986, 5.211], gold)
  b.box(0, 2.985, 5.304, 0.116, 0.036, 0.147, blue)
  b.oval(0, 3.045, 5.304, 0.049, 0.055, 0.048, beacon, 8, 5)
  b.pipe([0, 1.839, 4.896], [0, 0.806, 5.572], 0.012, steel2, 0.013, 6)
  b.pipe([0, 1.063, 5.191], [0, 0.807, 5.573], 0.01, steel, 0.01, 6)
  b.pipe([-0.075, 1.84, 5.1], [0.197, 1.84, 5.1], 0.096, steel2, 0.074, 10)
  for (const s of [-1, 1]) {
    const P = (x, z, up = 0) => [s * x, 1.716 + 0.079 * x + up, z]
    for (const [a, e, c] of [
      [0, 0.859, porcelain],
      [0.859, 1.091, red],
      [1.091, 1.139, blue],
    ]) {
      const z0 = 3.12 + a * 0.28,
        z1 = 3.12 + e * 0.28
      b.grid(
        1,
        8,
        (u, v) =>
          P(
            lerp(a, e, u),
            lerp(z0, z1, u) + (0.418 - 0.11 * lerp(a, e, u)) * (0.5 + 0.5 * cos(v * TAU)),
            sin(v * TAU) * 0.032
          ),
        c
      )
    }
    b.oval(1.135 * s, 1.815, 3.607, 0.027, 0.18, 0.181, red, 10, 6)
    b.oval(1.135 * s, 1.993, 3.611, 0.035, 0.029, 0.039, s > 0 ? navGreen : navRed, 7, 4)
  }
}
// Exposure streaks use one RGBA annulus. The broad central band is the
// time-averaged rotor, with lighter reflective strips near the leading edge.
function streaks(count) {
  const size = count === 3 ? 512 : 256
  return canvasTex(size, size, (g) => {
    g.scale(size / 768, size / 768)
    g.translate(384, 384)
    function arc(r, w, color, start, end) {
      g.strokeStyle = color
      g.lineWidth = w
      g.beginPath()
      g.arc(0, 0, r, start, end)
      g.stroke()
    }
    arc(210, 333, 'rgba(26,36,42,.057)', 0, TAU)
    arc(367, 19, 'rgba(250,104,40,.16)', 0, TAU)
    arc(355, 4, 'rgba(254,251,218,.31)', 0, TAU)
    arc(221, 1.1, 'rgba(82,92,88,.24)', 0, TAU)
    for (let j = 0; j < count; j++) {
      const a = (TAU * j) / count
      for (let k = 0; k < 32; k++) {
        const t = a + (k - 16) * 0.034
        arc(208, 330, 'rgba(30,39,47,' + 0.141 * sin((PI * (k + 0.5)) / 32) + ')', t, t + 0.0341)
      }
      for (const r of [42, 53, 74, 354, 359, 374, 378])
        arc(r, 2.9, 'rgba(219,211,183,.34)', a - 0.57, a + 0.61)
    }
  })
}
function rotor(parent, material, tail = false) {
  const n = tail ? 2 : 3,
    r = tail ? 0.706 : 4.2,
    arm = tail ? 0.116 : 0.515
  const mount = new T.Group(),
    hub = new T.Group(),
    blur = new T.Group()
  parent.add(mount)
  mount.add(hub, blur)
  if (tail) {
    mount.position.set(0.197, 1.84, 5.1)
    mount.rotation.z = -PI * 0.5
  } else mount.position.y = 2.94
  const b = new Surface(),
    leaves = new Surface()
  b.pipe([0, -0.04, 0], [0, 0.044, 0], arm * 0.38, steel2, arm * 0.33, 12)
  b.oval(0, 0.044, 0, 0.363 * arm, 0.226 * arm, 0.363 * arm, tail ? gold : blue, 12, 6)
  for (let i = 0; i < n; i++) {
    const angle = (TAU * i) / n + 0.34,
      X = cos(angle),
      Z = sin(angle)
    const at = (x, h = 0, z = 0) => [x * X - z * Z, h, x * Z + z * X]
    b.pipe(at(0.159 * arm), at(arm), arm * 0.124, steel2, arm * 0.067, 7, false)
    b.pipe(at(0.67 * arm), at(0.796 * arm), arm * 0.137, silver, arm * 0.133, 8)
    if (!tail) {
      b.pipe(at(0.164, -0.23, 0.108), at(0.38, 0, 0.097), 0.016, steel, 0.016, 5)
      b.pipe(at(0.372, 0, 0.119), at(0.372, 0, -0.091), 0.033, steel2)
      b.oval(...at(0.33, 0.034), 0.046, 0.037, 0.041, steel, 7, 4)
    }
    const span = (a, c, paint) => {
      leaves.grid(
        1,
        6,
        (u, t) => {
          const ri = lerp(a, c, u) * r,
            k = ri / r
          const chord =
            (tail ? 0.048 : 0.094) * (0.74 + 0.26 * smooth(0.08, 0.17, k)) * (1 - 0.21 * smooth(0.92, 1, k))
          const sweep = (tail ? 0.026 : 0.107) * smooth(0.927, 1, k)
          return at(ri, chord * (0.118 * cos(t * TAU) + 0.16 * sin(t * TAU)), chord * cos(t * TAU) - sweep)
        },
        paint
      )
    }
    span(0.105, 0.163, steel2)
    span(0.163, 0.187, gold)
    span(0.187, 0.91, blue)
    span(0.91, 0.929, porcelain)
    span(0.929, 0.979, red)
    span(0.979, 1, gold)
  }
  b.mesh(hub, material, tail ? '尾桨毂' : '主桨毂')
  const bladeMat = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.39,
    metalness: 0.26,
    transparent: true,
    side: T.DoubleSide,
  })
  bladeMat.forceSinglePass = true
  const rise = { value: 0 }
  bladeMat.onBeforeCompile = (s) => {
    s.uniforms.rise = rise
    s.vertexShader =
      'uniform float rise;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n transformed.y+=dot(position.xz,position.xz)*rise;'
      )
  }
  const blades = leaves.mesh(hub, bladeMat, tail ? '尾桨' : '主旋翼')
  const geom = new T.RingGeometry(0.072 * r, r, 76, 1).rotateX(-PI / 2)
  const blurMat = new T.MeshBasicMaterial({
    map: streaks(n),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: T.DoubleSide,
  })
  blurMat.forceSinglePass = true
  const disc = new T.Mesh(geom, blurMat)
  disc.name = tail ? '尾桨曝光' : '主旋翼曝光'
  disc.renderOrder = 4
  if (!tail) {
    const p = geom.attributes.position
    for (let i = 0; i < p.count; i++) p.setY(i, (0.087 * (p.getX(i) ** 2 + p.getZ(i) ** 2)) / (r * r))
  }
  blur.add(disc)
  let phase = 0
  return (dt, rpm, air) => {
    const f = smooth(tail ? 0.062 : 0.18, tail ? 0.36 : 0.62, rpm)
    phase = (phase + dt * rpm * TAU * (tail ? 32.7 : 7.53)) % TAU
    hub.rotation.y = phase
    // Smooth out temporal aliasing as the exposure covers a full revolution.
    blur.rotation.y = (blur.rotation.y + dt * rpm * (tail ? 9.5 : 4.3)) % TAU
    rise.value = tail ? 0 : lerp(-0.00289, 0.0061, rpm)
    blades.visible = f < 0.998
    blades.castShadow = f < 0.21
    bladeMat.opacity = 1 - f
    bladeMat.depthWrite = f < 0.08
    blur.visible = f > 0.002
    blurMat.opacity = f * (air ? 0.89 : 0.77)
  }
}
export function rotorcraft() {
  const root = new T.Group(),
    outside = new T.Group()
  root.name = '岭航 07 · 双座航拍直升机'
  root.add(outside)
  const shell = new Surface(),
    glass = new Surface()
  cabin(shell, glass)
  seatsAndPilot(shell)
  undercarriage(shell)
  transmission(shell)
  empennage(shell)
  const lights = { value: new T.Vector4() }
  const material = coating(createSkin(), lights)
  shell.mesh(outside, material, '机身 · 动力与滑橇')
  const darkGlass = new T.MeshStandardMaterial({
    color: 0x4f859a,
    roughness: 0.102,
    metalness: 0.29,
    envMapIntensity: 1.8,
    transparent: true,
    opacity: 0.47,
    depthWrite: false,
  })
  darkGlass.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `float edge=1.-abs(dot(normalize(vViewPosition),normal));
    diffuseColor.a=clamp(diffuseColor.a+.51*edge*edge,.15,.94);
    #include <opaque_fragment>`
    )
  }
  const canopy = glass.mesh(outside, darkGlass, '弧形风挡与侧窗', false)
  canopy.renderOrder = 3
  const main = rotor(outside, material),
    tail = rotor(outside, material, true)
  function update({ dt = 0, rpm = 0, airborne = false, cockpit = false, night = false, time = 0 } = {}) {
    outside.visible = !cockpit
    rpm = clamp(rpm, 0, 1)
    main(dt, rpm, airborne)
    tail(dt, rpm, airborne)
    const p = (time * 1.11) % 1
    const lit = night ? 1 : 0.3,
      active = rpm > 0.025
    lights.value.set(
      active ? lit * 1.7 : 0,
      active ? lit * 3.2 : 0.094,
      active && (p < 0.071 || (p > 0.156 && p < 0.205)) ? 7 : 0.04,
      night && active ? 4 : 0.028
    )
    darkGlass.opacity = night ? 0.314 : 0.365
  }
  update()
  return { root, update }
}
