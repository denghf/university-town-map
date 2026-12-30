import * as T from 'three'
import { Batch, lerp, random, staticPixels } from './geometry.js'
import {
  stadiumX,
  stadiumZ,
  roofPoint,
  stand,
  mast,
  plazaEdge,
  sectors,
  westBays,
  eastBays,
} from './stadiumProfile.js'

const { PI, abs, cos, sin, hypot } = Math
const stone = 0xd1d4cf,
  steel = 0xbec9ca,
  shade = 0x536268,
  trim = 0xe6ece7,
  deep = 0x2f464b
const shift = ([x, y, z], h) => [x, y + h, z]
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]

// A single procedural atlas for the field, bleacher rows, glazing, stone
// steps and scoreboards. No photos or downloads are used at runtime.
function arenaAtlas() {
  return staticPixels(768, 768, (g) => {
    const rand = random(52343)
    function fill(c, x, y, w, h) {
      g.fillStyle = c
      g.fillRect(x, y, w, h)
    }
    function stroke(c, w) {
      g.strokeStyle = c
      g.lineWidth = w
      g.stroke()
    }
    function circle(x, y, r, c, w, a = 0, b = 2 * PI) {
      g.beginPath()
      g.arc(x, y, r, a, b)
      stroke(c, w)
    }
    function line(x, y, u, v, c, w) {
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(u, v)
      stroke(c, w)
    }
    function path(r, c) {
      g.beginPath()
      g.arc(0, -42.2, r, PI, 2 * PI)
      g.arc(0, 42.2, r, 0, PI)
      g.closePath()
      if (c) {
        g.fillStyle = c
        g.fill()
      }
    }
    fill('#fff', 0, 0, 768, 768)
    g.save()
    g.beginPath()
    g.rect(0, 0, 512, 768)
    g.clip()
    g.translate(256, 384)
    g.scale(4, 768 / 202)
    fill('#22a69c', -64, -101, 128, 202)
    path(48.5, '#2d95d5')
    path(36.44, '#1c80ca')
    for (let i = 0; i < 9; i++) {
      path(36.5 + 1.22 * i)
      stroke('#c5ebf7', i === 8 ? 0.18 : 0.095)
    }
    for (let j = 0; j < 2; j++) {
      g.rotate(PI)
      for (let lane = 0; lane < 8; lane++) {
        const a = -0.0455 * lane,
          r = 36.5 + lane * 1.22
        line(cos(a) * r, 42.2 - sin(a) * r, cos(a) * (r + 1.2), 42.2 - sin(a) * (r + 1.2), 'white', 0.14)
      }
      line(36.44, 42, 46.32, 42, 'white', 0.23)
      for (let k = -2; k <= 2; k++) line(k * 1.2, 60.5, k * 1.2, 74, '#76b5da', 0.12)
      fill('#4f9dd6', -26, 64, 52, 1.9)
      fill('#d7dfcf', -28, 63.8, 5, 2.3)
    }
    fill('#658c3e', -36, -60, 72, 120)
    for (let i = 0; i < 18; i++) if (i % 2) fill('#7ba345', -36, -60 + (i * 120) / 18, 72, 120 / 18)
    for (let i = 0; i < 12; i++) if (i % 2) fill('#e1cd5d18', -36 + 6 * i, -60, 6, 120)
    for (let k = 0; k < 5600; k++)
      fill(k & 1 ? '#fff6c313' : '#333d2016', rand() * 72 - 36, rand() * 120 - 60, rand() * 0.82, 0.31)
    const white = '#f1f5d6'
    g.strokeStyle = white
    g.lineWidth = 0.2
    g.strokeRect(-34, -52.5, 68, 105)
    circle(0, 0, 9.15, white, 0.22)
    line(-34, 0, 34, 0, white, 0.2)
    for (let j = 0; j < 2; j++) {
      g.rotate(PI)
      g.strokeRect(-20.16, 36, 40.32, 16.5)
      g.strokeRect(-9.16, 47, 18.32, 5.5)
      circle(0, 41.5, 9.15, white, 0.2, PI + 0.646, 2 * PI - 0.646)
      fill(white, -0.3, 41.2, 0.6, 0.6)
      for (let side of [-1, 1]) {
        line(29 * side, 43, 29 * side, 58, '#fffbe47b', 0.17)
        fill('#f3bc36', 35 * side, 51, 0.52, 1.1)
      }
      // Fringes of the stand and the shadow cast into the bowl.
      const grad = g.createLinearGradient(36, 0, 61, 0)
      grad.addColorStop(0, '#11171400')
      grad.addColorStop(0.64, '#07262f2c')
      grad.addColorStop(1, '#0c2c4087')
      g.fillStyle = grad
      g.fillRect(36, -101, 26, 202)
    }
    g.restore()
    // Green moulded seats and the VIP dais. Each lower wedge spans 24 rows.
    for (let s = 0; s < 2; s++) {
      fill('#335958', 526, 12 + 204 * s, 230, 192)
      for (let r = 0; r < 24; r++)
        for (let c = 0; c < 32; c++) {
          const x = 528 + 7 * c,
            y = 12 + s * 204 + 8 * r
          fill('#183f40', x, y, 6.8, 5.5)
          fill(s ? '#c27a81' : rand() > 0.52 ? '#219b88' : '#24a389', x + 0.2, y + 1.9, 6.1, 5.7)
          fill(s ? '#fcaab4' : '#64c1ae', x + 0.2, y + 6.3, 6.1, 1.2)
        }
    }
    for (let i = 0; i < 11; i++) {
      const x = 528 + 20 * i
      fill('#2a4449', x, 424, 20, 80)
      fill('#62818a', x + 1, 425, 18, 56)
      fill('#4e666b', x + 1, 444, 18, 39)
      fill('#91a3a6', x, 442, 20, 2)
      fill('#a0b0ad', x, 424, 1.2, 80)
    }
    fill('#12343d', 528, 526, 224, 108)
    for (let i = 0; i < 18; i++) fill('#55b9b61a', 528, 529 + i * 6, 224, 2)
    g.textAlign = 'center'
    g.fillStyle = '#dcf7ed'
    g.font = '700 21px sans-serif'
    g.fillText('广州大学城体育中心', 640, 569, 212)
    g.font = '700 11px sans-serif'
    g.fillText('GUANGZHOU   ·   UNIVERSITY TOWN', 640, 598, 209)
    for (let i = 0; i < 24; i++) {
      fill('#bfc4c1', 528, 653 + i * 4, 216, 4)
      fill('#8a928e', 528, 653 + i * 4, 216, 1.5)
    }
  })
}

// Night intensity varies between the undercroft, seats, field, white
// membrane and floodlight ribbons. Reuse the island's midnight uniform.
function arenaMaterial(map, fx) {
  const m = new T.MeshLambertMaterial({ map, vertexColors: true, side: T.DoubleSide })
  m.onBeforeCompile = (s) => {
    s.uniforms.midnight = fx.midnight
    s.vertexShader =
      'attribute float flood; varying float vFlood;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFlood=flood;')
    s.fragmentShader =
      'uniform float midnight; varying float vFlood;\n' +
      s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.94,.99,1.08)*vFlood*midnight;'
      )
  }
  return m
}
class Arena extends Batch {
  constructor() {
    super()
    this.flood = []
    this.light = 0.08
  }
  quad(a, b, c, d, tone, u = 0.001, v = 0.001, x = 0.675, y = 0.54) {
    if (arguments.length < 8) u = v = 0.001
    super.quad(a, b, c, d, tone, u, v, x, y)
    this.flood.push(this.light, this.light, this.light, this.light)
  }
  patch(a, b, c, d, color, x, y, w, h) {
    this.quad(a, b, c, d, color, w / 768, -h / 768, x / 768, 1 - y / 768)
  }
  // Triangular cross-section for thin truss members, cables and pillars.
  beam(a, b, r, c) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2],
      L = hypot(dx, dy, dz),
      H = hypot(dx, dz)
    if (L < 0.01) return
    const u = H > 0.001 ? -dz / H : 1,
      v = H > 0.001 ? dx / H : 0
    const at = (p, k) => {
      const t = (k * 2 * PI) / 3,
        s = (sin(t) * r) / L,
        m = cos(t) * r
      return [p[0] + u * m + dy * v * s, p[1] + (dz * u - dx * v) * s, p[2] + v * m - dy * u * s]
    }
    for (let i = 0; i < 3; i++) this.quad(at(a, i), at(b, i), at(b, i + 1), at(a, i + 1), c)
  }
  mesh(parent, m, name) {
    const result = this.build(parent, m, false, false, name)
    result.geometry.setAttribute('flood', new T.Float32BufferAttribute(this.flood, 1))
    this.flood = []
    return result
  }
}

function bowl(base, detail) {
  const rim = Array.from({ length: sectors * 2 }, (_, i) => stand(i / 2))
  const surface = rim.map((q) => [q.x, q.z])
  base.light = 0.54
  base.poly({ p: surface }, 0.21, 0xffffff)
  for (let i = 0; i < surface.length; i++) {
    base.uv[i * 2] = 1 / 3 + surface[i][0] / 192
    base.uv[i * 2 + 1] = 0.5 - surface[i][1] / 202
    base.flood.push(base.light)
  }
  for (let i = 0; i < rim.length; i++) {
    let a = rim[i],
      b = rim[(i + 1) % rim.length],
      sides = (a.side + b.side) / 2
    const pt = (q, t, y) => [lerp(q.x, q.X, t), y, lerp(q.z, q.Z, t)]
    const side = (t, y) => [pt(a, t, y), pt(b, t, y)]
    const band = (g, p, q, c, uv) => {
      const corners = [p[0], p[1], q[1], q[0]]
      if (uv) g.patch(...corners, c, ...uv)
      else g.quad(...corners, c)
    }
    // Elliptic concourse with a pale plinth, a recessed glass ribbon and
    // a darker contact shadow at the foot of the stands.
    const edge = plazaEdge
    const outer = (r) => [edge(i, r), edge(i + 1, r)]
    const inside = side(1, 0.13)
    base.light = 0.04
    band(base, side(0, 0.13), inside, 0x565e59)
    for (let j = 0; j < 3; j++) {
      const ring = (t) => [mix(inside[0], edge(i, 0), t), mix(inside[1], edge(i + 1, 0), t)]
      const shade = sides > 0.4 || (i > 30 && i < 50)
      band(
        base,
        ring(j / 3),
        ring((j + 1) / 3),
        (shade ? [0x616d69, 0x79867d, 0x97a199] : [0x75807c, 0xa0a9a1, 0xbebfb5])[j]
      )
    }
    band(base, outer(0), outer(1.25), 0xd6d6c9)
    band(base, outer(1.25), outer(2.3), 0x919c91)
    if (abs(a.X) > 24 && i % 2 === 0) {
      const pos = edge(i, -2)
      detail.light = 0.13
      detail.beam(pos, shift(pos, 4.4), 0.18, steel)
      detail.light = 2.95
      detail.box(pos[0], 4.52, pos[2], 0.98, 0.58, 0.98, 0xffe0a3)
    }
    band(base, side(0.873, 0.16), side(0.873, 10), 0x9da9a9, [529, 425, 216, 74])
    band(base, side(0.873, 10), side(1, 10.8), shade)
    base.light = 0.18
    band(base, side(1, 10.8), side(1, 11.45), trim)
    const topA = pt(a, 1, a.top),
      topB = pt(b, 1, b.top)
    band(base, side(1, 11.45), [topA, topB], 0xb9c2c0, [528, 425, 216, 70])
    band(base, [topA, topB], [shift(topA, 0.48), shift(topB, 0.48)], stone)
    base.light = 0.33
    band(base, side(0, 0.16), side(0, 1.6), 0x5f8c89)
    band(base, side(0, 1.6), side(0.05, 1.62), stone)
    band(base, side(0.05, 1.62), side(0.55, 9.5), 0x258578)
    band(base, side(0.55, 9.5), side(0.63, 9.5), stone)
    band(base, side(0.63, 9.5), [topA, topB], sides > 0.5 ? 0x155b55 : 0x238277)
    // Keep the coarse far surface behind the textured seat sections.
    detail.light = 0.43
    function seating(p, q, vip = false) {
      const inner = (i) => [shift(i[0], 0.17), shift(i[1], 0.17)]
      p = inner(p)
      q = inner(q)
      const face = (z) => (i % 2 ? [z[0], mix(...z, 0.918)] : [mix(...z, 0.082), z[1]])
      const steps = (z) => (i % 2 ? [mix(...z, 0.918), z[1]] : [z[0], mix(...z, 0.082)])
      band(detail, face(p), face(q), sides > 0.42 ? 0xd5dad6 : 0xffffff, [529, vip ? 218 : 13, 219, 189])
      band(detail, steps(p), steps(q), trim, [529, 654, 210, 91])
    }
    const vip = i === 38 || i === 39 || i === 40 || i === 41
    seating(side(0.05, 1.62), side(0.55, 9.5), vip)
    seating(side(0.63, 9.5), [topA, topB])
    detail.light = 0.15
    if (i % 4 === 1 || i % 4 === 2) {
      const cut = (z) => (i % 4 === 1 ? [mix(...z, 0.74), z[1]] : [z[0], mix(...z, 0.26)])
      const upper = side(0.55, 9.86),
        lower = side(0.45, 8.24)
      band(detail, cut(lower), cut(upper), deep)
      band(detail, cut(upper), cut(side(0.56, 10.39)), stone)
    }
    detail.beam(shift(topA, 0.51), shift(topB, 0.51), 0.27, trim)
    detail.beam(pt(a, 0.93, 0.18), pt(a, 0.93, 10.73), 0.83, stone)
    detail.light = 0.36
    band(detail, side(0.88, 5.34), side(0.88, 6.17), 0xffddac)
    detail.light = 0.76
    band(detail, side(1.004, 11.05), side(1.004, 11.38), 0xffe5b9)
    if (i % 3 !== 1) {
      detail.light = 0.68
      const cut = (z) => [mix(...z, 0.14), mix(...z, 0.54)]
      band(detail, cut(side(0.879, 1.34)), cut(side(0.879, 4.51)), i % 4 ? 0xc1ae8e : 0x899d9d)
    }
    detail.light = 0.67
    band(detail, side(-0.004, 1.1), side(-0.004, 1.44), i % 4 ? 0xd4e6dc : 0x32a9bf)
  }
  for (let sign of [-1, 1]) {
    // End screens and the broad stairs on the north and south entrances.
    base.light = 0.09
    base.box(0, 19.15, sign * 132.1, 27, 12.2, 1.3, shade)
    detail.light = 1.3
    const p = (x, y) => [sign * x, y, sign * 131.32]
    detail.patch(p(12.6, 24.4), p(-12.6, 24.4), p(-12.6, 13.9), p(12.6, 13.9), 0xffffff, 529, 527, 222, 106)
    detail.light = 0.1
    for (const x of [-12, 12]) detail.box(x, 9, 132.1 * sign, 0.98, 18, 1.4, steel)
    const end = (x, h, z) => [x, h, z * sign]
    base.light = 0.06
    base.patch(
      end(-19, 9.66, 126),
      end(19, 9.66, 126),
      end(19, 0.22, 158),
      end(-19, 0.22, 158),
      0xffffff,
      530,
      654,
      201,
      92
    )
    base.light = 0.12
    const apron = (x, z) => end(x, 0.18, z)
    base.quad(apron(-20, 154), apron(20, 154), apron(24, 181), apron(-24, 181), 0x959d9a)
    for (let j = -4; j <= 4; j++)
      detail.strip([4.63 * j, 158 * sign], [5.4 * j, 181 * sign], 0.37, 0.235, stone)
    // Tapered link to the nearest surveyed street. The two approaches are
    // different lengths, leaving the public roadway and kerbs untouched.
    const endZ = sign > 0 ? 199 : 225
    const off = sign > 0 ? 1 : -4
    base.quad(apron(-9, 181), apron(9, 181), apron(8 + off, endZ), apron(-8 + off, endZ), 0x8d9798)
    for (let k of [-1, 1]) detail.strip([9 * k, 181 * sign], [8 * k + off, endZ * sign], 0.37, 0.235, stone)
    for (let x of [-19, 19])
      base.quad(end(x, 0.15, 126), end(x, 9.66, 126), end(x, 0.22, 158), end(x, 0.15, 158), 0x737e7e)
    for (let k = -2; k <= 2; k++) detail.beam(end(9.5 * k, 9.96, 126), end(9.5 * k, 0.52, 158), 0.28, trim)
    // Goal frames recessed into the tournament turf.
    for (const x of [-3.66, 3.66]) {
      detail.beam(end(x, 0.2, 52.5), end(x, 2.65, 52.5), 0.1, trim)
      detail.beam(end(x, 2.65, 52.5), end(x, 0.21, 54), 0.065, stone)
    }
    detail.beam(end(-3.66, 2.65, 52.5), end(3.66, 2.65, 52.5), 0.1, trim)
  }
}

// Curved membrane skins with smooth normals inside each scallop. Adjacent
// bays share positions but not normals, preserving the actual tension seams.
function skin(g, side, bay) {
  const m = side < 0 ? 12 : 10,
    n = 8,
    w = side < 0
  const start = g.p.length / 3
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= m; i++) {
      const s = i / m,
        u = j / n,
        t = bay + s,
        p = roofPoint(side, t, u)
      const light = sin(s * PI),
        k = 1 - abs((t / (w ? westBays : eastBays)) * 2 - 1)
      const c = new T.Color(w ? 0xf1f2ed : 0x588548)
      c.multiplyScalar((w ? 0.83 + 0.23 * light : 0.72 + 0.23 * light) * (0.91 + 0.09 * k))
      g.p.push(...p)
      g.c.push(c.r, c.g, c.b)
      g.uv.push(0.675, 0.54)
      g.flood.push(w ? 0.21 + 0.34 * (1 - u) + 0.17 * (1 - light) : 0.1 + 0.2 * (1 - u))
      if (i < m && j < n) {
        const a = start + j * (m + 1) + i,
          b = a + 1,
          c = a + m + 1,
          d = c + 1
        if (w) g.ii.push(a, c, b, b, c, d)
        else g.ii.push(a, b, c, c, b, d)
      }
    }
}
function roofs(base, detail) {
  for (let side of [-1, 1]) {
    const west = side < 0,
      n = west ? westBays : eastBays
    const p = (s, u) => roofPoint(side, s, u)
    for (let i = 0; i < n; i++) {
      skin(base, side, i)
      const frame = (g, a, b, r, c) => g.beam(a, b, r, c)
      for (let j = 0; j < 8; j++) {
        const a = i + j / 8,
          b = a + 0.125
        const lip = p(a, 0),
          end = p(b, 0),
          lo = shift(lip, -(west ? 3.9 : 2.7)),
          ro = shift(end, -(west ? 3.9 : 2.7))
        base.light = west ? 0.3 : 0.18
        base.quad(lip, end, shift(end, -1.22), shift(lip, -1.22), west ? trim : shade)
        const oa = p(a, 1),
          ob = p(b, 1)
        base.quad(oa, ob, shift(ob, -0.75), shift(oa, -0.75), stone)
        detail.light = 0.36
        frame(detail, lo, ro, 0.26, steel)
        frame(detail, j % 2 ? lo : lip, j % 2 ? end : ro, 0.19, trim)
        if (j % 2 === 0) frame(detail, lip, lo, 0.16, steel)
        frame(detail, shift(oa, 0.1), shift(ob, 0.1), 0.18, trim)
        if (j % 2 === 0) {
          detail.light = 4.1
          detail.quad(shift(lip, -1.27), shift(end, -1.27), shift(end, -1.86), shift(lip, -1.86), 0xfff0cd)
        }
      }
      detail.light = 0.24
      // The light green east roof carries two visible longitudinal purlins.
      if (!west)
        for (let j = 0; j < 4; j++) {
          const u = 0.38
          for (let x of [u, 0.64])
            detail.beam(shift(p(i + j / 4, x), 0.21), shift(p(i + (j + 1) / 4, x), 0.21), 0.27, trim)
        }
    }
    for (let i = 0; i <= n; i++) {
      const end = i === 0 || i === n
      // Four chords and alternating diagonal webs read as a single slender
      // arch in the distance. No dynamic shadows or additional point lights.
      for (let j = 0; j < 10; j++) {
        const t = j * 0.1,
          a = p(i, t),
          b = p(i, t + 0.1)
        const lower = (v) => shift(p(i, v), -(west ? 3.9 : 2.7) + v * 1.45)
        const c = lower(t),
          d = lower(t + 0.1)
        detail.light = 0.29
        detail.beam(shift(a, 0.08), shift(b, 0.08), west ? 0.21 : 0.28, west ? steel : trim)
        detail.beam(c, d, 0.23, steel)
        detail.beam(j % 2 ? a : c, j % 2 ? d : b, 0.14, stone)
        if (end) detail.beam(a, c, 0.22, trim)
      }
      const post = p(i, west ? 0.89 : 0.82),
        foot = [post[0], 0.22, post[2]]
      if (end || !west || i % 2 === 1) {
        detail.light = 0.12
        detail.beam(foot, post, west ? 1.44 : 1.06, stone)
        detail.beam(mix(foot, post, 0.46), shift(p(i, west ? 0.62 : 0.765), -2), 0.63, steel)
        detail.beam(mix(foot, post, 0.54), shift(p(i, 0.988), -1), 0.52, stone)
        detail.light = 0.42
        detail.beam(shift(foot, 0.5), shift(foot, 1), 1.5, 0xffd4a3)
      }
      if (!west) {
        const peak = mast(i)
        base.light = 0.22
        base.beam(p(i, 0.64), peak, 0.59, trim)
        base.beam(peak, p(i, 0), 0.17, trim)
        detail.light = 0.42
        for (let k = 0; k < 6; k++)
          detail.beam(shift(peak, -k * 1.28), shift(p(i, 0.996 - k * 0.017), 0.18), 0.095, trim)
        if (i > 0) detail.beam(peak, shift(p(i - 0.92, 0.38), 0.22), 0.13, trim)
        if (i < n) detail.beam(peak, shift(p(i + 0.92, 0.38), 0.22), 0.13, trim)
        detail.light = 2.8
        detail.box(peak[0], peak[1], peak[2], 0.85, 0.5, 0.85, 0xff8356)
      }
    }
  }
}

// Two opaque draws up close, one in the distance and none outside the
// island's fog. Share world lighting and allow normal frustum rejection.
export function centerStadium(root, fx) {
  const group = new T.Group()
  group.name = '广州大学城体育中心体育场'
  group.position.set(stadiumX, 0, stadiumZ)
  root.add(group)
  const base = new Arena(),
    detail = new Arena(),
    material = arenaMaterial(arenaAtlas(), fx)
  bowl(base, detail)
  roofs(base, detail)
  base.mesh(group, material, '大学城体育场 · 场地与双翼')
  const near = detail.mesh(group, material, '大学城体育场 · 看台与桁架')
  group.updateMatrixWorld(true)
  function update(x, z, low = false) {
    const d = (x - stadiumX) ** 2 + (z - stadiumZ) ** 2
    group.visible = d < (low ? 1240 : 1900) ** 2
    near.visible = d < (low ? 440 : 690) ** 2
  }
  return { group, update }
}
