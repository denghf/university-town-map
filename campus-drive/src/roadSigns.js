// Wayfinding in game metres. See art/roadSigns.md for the campus photo
// references and how the arrows are checked against the drivable graph.
import * as T from 'three'
import { Batch, canvasTex, staticExterior } from './geometry.js'
const { PI, sin, cos, hypot, min, max } = Math
const E = PI / 2,
  steel = 0x697882,
  edge = 0xa4adb1,
  ink = 0x213039,
  blue = 0x087799,
  white = 0xffffff
const labels = {
  南门: 'SOUTH GATE',
  行政楼: 'ADMINISTRATION',
  综合楼: 'GENERAL BUILDING',
  团结湖: 'TUANJIE LAKE',
  勤奋广场: 'QINFEN SQUARE',
  图书馆: 'LIBRARY',
  教学一号楼: 'TEACHING BUILDING 1',
  工学一号馆: 'ENGINEERING HALL 1',
  文化活动中心: 'ACTIVITY CENTRE',
  中心田径场: 'ATHLETICS FIELD',
  东区生活区: 'EAST RESIDENCES',
  东一食堂: 'EAST CANTEEN 1',
  体育馆: 'GYMNASIUM',
}
// One small atlas. The handle, arrows, plate backgrounds and retroreflective
// sleeves also use it, so the assembly can be drawn in a single opaque pass.
function enamel() {
  const tiles = {}
  const image = canvasTex(1024, 512, (g) => {
    g.fillStyle = '#fff'
    g.fillRect(0, 0, 1024, 512)
    function tile(key, x, y, w, h, draw) {
      g.save()
      g.translate(x, y)
      g.beginPath()
      g.rect(0, 0, w, h)
      g.clip()
      tiles[key] = [(w - 4) / 1024, (h - 4) / 512, (x + 2) / 1024, 1 - (y + h - 2) / 512]
      draw(w, h)
      g.restore()
    }
    function coat(w, h) {
      const grad = g.createLinearGradient(0, 0, 0, h)
      grad.addColorStop(0, '#117692')
      grad.addColorStop(1, '#075773')
      g.fillStyle = grad
      g.fillRect(0, 0, w, h)
    }
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    Object.entries(labels).forEach(([title, en], i) => {
      tile(title, (i % 3) * 320, Math.floor(i / 3) * 84, 320, 84, (w, h) => {
        coat(w, h)
        g.fillStyle = '#fffffb'
        g.font = '700 54px "PingFang SC","Microsoft YaHei",sans-serif'
        g.fillText(title, w / 2, 33, w - 22)
        g.fillStyle = '#dceff1'
        g.font = '600 16px Arial,sans-serif'
        g.fillText(en, w / 2, 69, w - 36)
      })
    })
    for (const dir of [-1, 0, 1])
      tile('turn' + dir, 320 + (dir + 1) * 84, 336, 84, 84, (w, h) => {
        coat(w, h)
        g.translate(42, 42)
        g.rotate(dir * E)
        g.fillStyle = '#fffffe'
        g.beginPath()
        for (const [x, y] of [
          [-7, 30],
          [7, 30],
          [7, -7],
          [19, 5],
          [29, -5],
          [0, -34],
          [-29, -5],
          [-19, 5],
          [-7, -7],
        ])
          g.lineTo(x, y)
        g.closePath()
        g.fill()
      })
    tile('i', 588, 336, 69, 84, (w, h) => {
      g.fillStyle = '#edb144'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#273f47'
      g.font = 'bold 76px Georgia,serif'
      g.fillText('i', w / 2, 47)
    })
    tile('cover', 0, 426, 864, 84, (w, h) => {
      g.fillStyle = '#2d3337'
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 12; i++) {
        const x = 72 * i
        g.fillStyle = '#464b4c'
        g.fillRect(x, 5, 71, 74)
        g.fillStyle = '#262b2e'
        g.fillRect(x + 2, 8, 69, 69)
        if (i % 3 === 1) continue
        g.fillStyle = '#efb645'
        g.beginPath()
        g.moveTo(x + 1, 18)
        g.lineTo(x + 71, 45)
        g.lineTo(x + 71, 65)
        g.lineTo(x + 1, 38)
        g.fill()
        g.fillStyle = '#fff0ba'
        g.fillRect(x + 2, 10, 66, 3)
        for (const j of [8, 64]) {
          g.fillStyle = '#10191d'
          g.fillRect(x + j - 3, 69, 6, 6)
          g.fillStyle = '#95978c'
          g.fillRect(x + j - 2, 70, 4, 3)
        }
      }
    })
  })
  const lamp = { value: new T.Vector4() },
    driver = { value: 0 }
  const material = new T.MeshBasicMaterial({ map: image, vertexColors: true })
  material.name = '校道烤漆与反光膜'
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { signLamp: lamp, signBeam: driver })
    shader.vertexShader =
      'attribute float foil; uniform vec4 signLamp; uniform float signBeam;\n' +
      shader.vertexShader.replace(
        '#include <color_vertex>',
        `#include <color_vertex>
    // In world coordinates. Vehicle beams add a narrow return on front
    // faces. Unlike the paint, the reflective film remains visible at dusk.
    vec2 d=position.xz-signLamp.xy;
    float t=dot(d,signLamp.zw);
    float side=abs(dot(d,vec2(signLamp.w,-signLamp.z)));
    float span=2.6+max(0.,t)*.235;
    float lobe=smoothstep(.5,6.,t)*(1.-smoothstep(span*.55,span,side));
    float echo=lobe*(1.-smoothstep(16.,72.,t))*signBeam;
    float incidence=max(abs(normal.y),max(0.,-dot(normal.xz,signLamp.zw)));
    vColor.rgb*=1.+foil*echo*incidence*2.95;
   `
      )
  }
  return { tiles, material, driver, lamp }
}
// Driver faces (sin heading,-cos heading); local +u is their right.
// x,z are centreline anchors, well before the indicated intersection.
const turns = [
  [1.6, -423, 0, [['勤奋广场', 0]]],
  [
    1.8,
    -492,
    0,
    [
      ['图书馆', -1],
      ['教学一号楼', 1],
    ],
  ],
  // The ground floor of teaching building 3 masks the earlier approach.
  [
    2.1,
    -560.45,
    PI,
    [
      ['教学一号楼', -1],
      ['图书馆', 1],
    ],
  ],
  [
    -39,
    -533,
    E,
    [
      ['教学一号楼', 0],
      ['团结湖', 1],
    ],
  ],
  [
    48,
    -533,
    -E,
    [
      ['图书馆', 0],
      ['团结湖', -1],
    ],
  ],
  [
    -219,
    -534,
    -E,
    [
      ['文化活动中心', 0],
      ['中心田径场', 1],
    ],
  ],
  [
    -259,
    -717.5,
    0,
    [
      ['体育馆', -1],
      ['东区生活区', 0],
    ],
  ],
]
function centreline(d, x, z, yaw) {
  const dx = sin(yaw),
    dz = -cos(yaw)
  let best = 24,
    road
  for (const r of d.roads)
    if (r.main && !r.deck) {
      for (let i = 1; i < r.p.length; i++) {
        const [a, b] = r.p[i - 1],
          [c, e] = r.p[i],
          u = c - a,
          v = e - b
        const along = u * dx + v * dz
        if (Math.abs(along) < 0.97 * hypot(u, v) || !along) continue
        const t = ((x - a) * dx + (z - b) * dz) / along
        if (t < 0 || t > 1) continue
        const X = a + t * u,
          Z = b + t * v,
          delta = (X - x) ** 2 + (Z - z) ** 2
        if (delta < best) {
          best = delta
          road = { x: X, z: Z, w: r.w, name: r.n }
        }
      }
    }
  return road
}
export function roadSigns(scene, d, solid) {
  const { tiles, material, lamp, driver } = enamel(),
    b = new Batch(),
    foil = [],
    slices = [],
    signs = []
  // Record editable ranges as each part is made, before camera streaming.
  const boards = staticExterior ? [] : null,
    poles = staticExterior ? [] : null
  let start = 0
  function chunk(x, z, r) {
    if (b.ii.length === start) return
    slices.push({ x, z, r, start, end: b.ii.length, used: false })
    start = b.ii.length
  }
  function finish() {
    // Unmapped structural parts sample a white swatch outside all labels.
    for (let i = foil.length; i < b.p.length / 3; i++) {
      b.uv[2 * i] = 0.973
      b.uv[2 * i + 1] = 0.3
      foil.push(0)
    }
  }
  function quad(a, c, e, f, name, tint = white, film = 0.75, uv = tiles[name]) {
    finish()
    b.quad(a, c, e, f, tint, ...(uv || [0, 0, 0.973, 0.3]))
    foil.push(film, film, film, film)
  }
  function frame(x, z, a) {
    const u = cos(a),
      v = sin(a)
    return (w, h, t) => [x + u * w - v * t, h, z + v * w + u * t]
  }
  function legend(P, key, left, right, y, h, depth, film) {
    if (staticExterior) {
      const q = y - h * 0.5 + 0.004
      quad(
        P(left + 0.004, q, depth - 0.006),
        P(right - 0.004, q, depth - 0.006),
        P(right - 0.004, q, depth),
        P(left + 0.004, q, depth),
        null,
        steel,
        0
      )
    }
    quad(
      P(left, y - h * 0.5, depth),
      P(right, y - h * 0.5, depth),
      P(right, y + h * 0.5, depth),
      P(left, y + h * 0.5, depth),
      key,
      white,
      film
    )
  }
  function board(x, z, a, y, title, dir, w, h, kind) {
    if (staticExterior)
      boards.push({
        start: b.ii.length,
        x,
        z,
        a,
        y,
        title,
        dir,
        w,
        h,
        kind,
        pole: kind === 'blade' ? poles.length - 1 : null,
      })
    const P = frame(x, z, a)
    const slab = (u, dy, v, W, H, D, c) => b.box(...P(u, y + dy, v), W, H, D, c, -a)
    const wing = kind === 'blade' && dir ? dir * h * 0.42 : 0
    const l = -w / 2 - min(wing, 0),
      r = w / 2 - max(wing, 0)
    slab((l + r) / 2, 0, 0, r - l, h, 0.102, 0x546f76)
    // Raised arrow tip, thin folded top lip and independent back rails.
    if (wing) {
      const i = dir === 1 ? r : l,
        j = i + wing
      const a = P(i, y - (dir * h) / 2, 0.052),
        c = P(j, y, 0.052),
        e = P(i, y + (dir * h) / 2, 0.052)
      quad(a, c, e, e, null, 0x0e718e, 1)
      const f = P(i, y - (dir * h) / 2, -0.052),
        q = P(j, y, -0.052),
        s = P(i, y + (dir * h) / 2, -0.052)
      quad(s, q, f, f, null, 0x546f76, 0)
      quad(a, f, q, c, null, steel, 0)
      quad(c, q, s, e, null, steel, 0)
    }
    slab((l + r) / 2, h * 0.5, 0.005, r - l + 0.008, 0.018, 0.129, edge)
    for (const side of [-1, 1]) slab(0, side * h * 0.32, -0.067, w * 0.73, 0.031, 0.039, steel)
    const W = dir === null ? 0 : h * 0.96
    if (W) legend(P, 'turn' + dir, dir === 1 ? r - W : l, dir === 1 ? r : l + W, y, h - 0.023, 0.054, 1.12)
    legend(P, title, dir === 1 ? l : l + W, dir === 1 ? r - W : r, y, h - 0.023, 0.054, 1.12)
    if (staticExterior) boards.at(-1).end = b.ii.length
  }
  function overhead(x, z, a, y, title, turn, roof = 4.974, width = 3.65) {
    const P = frame(x, z, a)
    board(x, z, a, y, title, turn, width, 0.882, 'bridge')
    for (let u of [-1, 1]) {
      const t = width * 0.31 * u
      b.box(...P(t, (roof + y + 0.24) * 0.5, -0.079), 0.057, roof - y - 0.24, 0.071, steel, -a)
      b.box(...P(t, roof - 0.029, -0.079), 0.17, 0.076, 0.192, ink, -a)
    }
    if (staticExterior) boards.at(-1).end = b.ii.length
    signs.push({ x, z, a, title, turn })
  }
  // Cover the east and west approaches on different spans. The main
  // northbound blade is on the far side of the bus stop, never above it.
  overhead(3.01, -97.82, 0, 3.894, '团结湖', 0)
  overhead(-2.32, -67.9, PI, 3.894, '南门', 0)
  overhead(33.23, -44.31, -E, 3.866, '团结湖', 1, 4.97, 3.26)
  overhead(63.12, -40.56, E, 3.866, '工学一号馆', -1, 4.97, 3.64)
  chunk(23, -69, 61)
  // The west walls have a recessed accessible entrance in the middle.
  for (const [z, name] of [
    [-92.53, '行政楼'],
    [-151.84, '综合楼'],
  ]) {
    board(-8.305, z, -E, 2.46, name, null, 3.32, 0.872, 'wall')
    for (const side of [-1, 1])
      for (const j of [-1, 1]) b.box(-8.51, 2.46 + j * 0.279, z + side * 1.17, 0.299, 0.083, 0.065, steel)
    if (staticExterior) boards.at(-1).end = b.ii.length
    chunk(-8, z, 5)
  }
  // Right-of-way below Zhonghuan West Rd. No signs on the upper carriageway.
  overhead(-257, -810.1, 0, 4.13, '东一食堂', 1, 5.202, 3.66)
  overhead(-261.77, -820.71, PI, 4.13, '体育馆', 1, 5.202, 3.3)
  chunk(-259, -814, 13)
  function open(x, z, r) {
    if (solid.at(x, z, r, 0) || solid.parked?.(x, z, r, 0)) return false
    for (const [a, b, , , , , pit] of d.treeDetail?.sites || d.trees) {
      if (Math.abs(x - a) < (pit || 1) * 0.5 + r && Math.abs(z - b) < (pit || 1) * 0.5 + r) return false
    }
    for (const [a, b] of d.lights) if ((a - x) ** 2 + (b - z) ** 2 < (r + 0.5) ** 2) return false
    return true
  }
  function place(x0, z0, a, pair) {
    const v = sin(a),
      u = cos(a)
    // Stay on the driver’s right, beyond both the kerb and tactile strip.
    for (const step of [0, 3, -3, 6, -6, 9, -9, 12, -12, 15, -15]) {
      const road = centreline(d, x0 + step * v, z0 - step * u, a)
      if (!road) continue
      for (const shoulder of [2.29, 2.62, 3.26, 3.85]) {
        const half = road.w * 0.5 + shoulder
        const x = road.x + u * half,
          z = road.z + v * half
        if (
          !open(x, z, 0.71) ||
          !open(x + 1.5 * u, z + 1.5 * v, 0.55) ||
          !open(x - 1.5 * u, z - 1.5 * v, 0.55)
        )
          continue
        const P = frame(x, z, a)
        if (staticExterior) poles.push({ start: b.ii.length, x, z, a })
        b.box(x, staticExterior ? 1.953 : 1.903, z, 0.184, staticExterior ? 3.719 : 3.819, 0.182, blue, -a)
        b.box(x, 0.101, z, 0.36, 0.216, 0.355, steel, -a)
        b.box(x, 0.22, z, 0.253, 0.071, 0.231, ink, -a)
        b.box(x, 3.758, z, 0.286, 0.403, 0.231, 0xe5ab4b, -a)
        b.box(x, 3.974, z, 0.301, 0.043, 0.239, blue, -a)
        legend(P, 'i', -0.142, 0.142, 3.76, 0.385, 0.119, 0.4)
        if (staticExterior) poles.at(-1).end = b.ii.length
        for (const [i, [title, turn]] of pair.entries()) {
          const h = 3.138 - 0.808 * i,
            dir = turn || -1
          const [X, , Z] = P(-dir * 0.23, h, 0.154)
          board(X, Z, a, h, title, turn, 3.5, 0.717, 'blade')
          signs.push({ x, z, a, title, turn, shoulder, w: road.w })
        }
        solid.rect(x - 0.18, z - 0.18, x + 0.18, z + 0.18, '校道指引')
        chunk(x, z, 4)
        return
      }
    }
  }
  for (const args of turns) place(...args)
  // Fit the actual 12-sided piers from the entrance model. Each wrap has
  // a rubber edge, metal strap and a shallow little bevel at its top.
  const casing = b.ii.length
  function collar(x, z, r) {
    const [U, V, S, T0] = tiles.cover,
      N = 12
    for (let i = 0; i < N; i++) {
      const A = (i * PI) / 6,
        B = ((i + 1) * PI) / 6
      const pt = (a, h, w) => [x + sin(a) * (r + w), h, z + cos(a) * (r + w)]
      const a = pt(A, 0.119, 0.034),
        c = pt(B, 0.119, 0.034),
        e = pt(B, 0.936, 0.034),
        f = pt(A, 0.936, 0.034)
      quad(a, c, e, f, 'cover', white, 0.96, [U / N, V, S + (i * U) / N, T0])
      quad(f, e, pt(B, 0.971, 0.006), pt(A, 0.971, 0.006), null, steel, 0.12)
      quad(
        pt(A, 0.967, 0.006),
        pt(B, 0.967, 0.006),
        pt(B, 1.012, 0.006),
        pt(A, 1.012, 0.006),
        null,
        0x393936,
        0.04
      )
    }
  }
  for (const z of [-62.6, -70.9, -88.7, -98.1, -106.2, -114.7, -132.7, -144.3, -155, -163.6, -175.4]) {
    collar(7.65, z, 0.563)
    chunk(7.65, z, 1)
  }
  for (const x of [7.8, 15.9, 24.1, 39.6, 55.9, 72.3, 88.5]) {
    collar(x, -33, 0.52)
    collar(x, -50, 0.52)
    chunk(x, -41, 10)
  }
  for (const x of [-283, -237])
    for (const z of [-807, -822]) {
      // Four short fascia plates on the existing rectangular bridge abutments.
      for (const side of [-1, 1]) {
        const P = frame(x, z, side === 1 ? 0 : PI)
        if (staticExterior)
          for (const x of [-0.699, 0.699]) {
            quad(P(x, 0.202, 2.746), P(x, 1.032, 2.746), P(x, 1.032, 2.76), P(x, 0.202, 2.76), null, steel, 0)
          }
        quad(
          P(-0.699, 0.202, 2.76),
          P(0.699, 0.202, 2.76),
          P(0.699, 1.032, 2.76),
          P(-0.699, 1.032, 2.76),
          'cover',
          white,
          0.9,
          [0.138, 0.155, 0.142, 0.007]
        )
      }
      chunk(x, z, 3)
    }
  // Low profile, bidirectional kerb markers. Keep clear of crossings,
  // public approach pads and the driving surface’s painted edge stripe.
  const markers = b.ii.length
  function stud(x, z, a, k) {
    const P = frame(x, z, a)
    for (const s of [-1, 1]) {
      const l = s * 0.08,
        t = s * 0.037
      quad(P(-l, 0.083, t), P(l, 0.083, t), P(l, 0.124, s * 0.019), P(-l, 0.124, s * 0.019), null, k, 2.6)
    }
    quad(
      P(-0.08, 0.124, 0.019),
      P(0.08, 0.124, 0.019),
      P(0.08, 0.124, -0.019),
      P(-0.08, 0.124, -0.019),
      null,
      0xb8b3a1,
      0.18
    )
  }
  for (const road of d.roads) {
    if (!road.main || !['创新大道', '挑战路', '知行大道', '环教东路'].includes(road.n)) continue
    const limit = road.n === '环教东路' ? 128 : Infinity
    for (let i = 1; i < road.p.length; i++) {
      const [x, z] = road.p[i - 1],
        [X, Z] = road.p[i]
      const dx = X - x,
        dz = Z - z,
        l = hypot(dx, dz)
      if (l < 6) continue
      const yaw = Math.atan2(dx, -dz),
        u = -dz / l,
        v = dx / l,
        w = road.w / 2 - 0.121
      const parts = Math.round(l / 8.65) || 1
      for (let j = 0; j < parts; j++) {
        const a = x + (dx * (j + 0.5)) / parts,
          c = z + (dz * (j + 0.5)) / parts
        if (
          a > limit ||
          a > 242 ||
          a < -286 ||
          c > -8 ||
          d.cross.some(([X, Z]) => (X - a) ** 2 + (Z - c) ** 2 < 167)
        )
          continue
        for (const side of [-1, 1]) stud(a + side * w * u, c + side * w * v, yaw, 0xffe9ba)
        chunk(a, c, w + 1)
      }
    }
  }
  finish()
  const root = b.build(scene, material, false, false, '校道指引与柱脚')
  root.geometry.setAttribute('foil', new T.Float32BufferAttribute(foil, 1))
  root.userData.signs = signs
  if (staticExterior) root.userData.staticGuide = { boards, poles, casing, markers }
  const geo = root.geometry,
    index = geo.index,
    source = index.array.slice()
  index.setUsage(T.DynamicDrawUsage)
  let lastX = Infinity,
    lastZ = Infinity,
    lastDist = -1,
    lum = -1
  function update(st, dt, economy) {
    const { x, z, angle } = st
    const dist = st.room || st.alt > 41 || st.flight ? 0 : economy ? 78 : 109
    const dark = d.weather.midnight.value
    const car = !st.walking && !st.flight
    const beam =
      car && (st.lamps === 1 || (st.lamps !== 2 && (dark > 0.2 || st.weather === 1 || st.weather === 2)))
    lamp.value.set(x, z, sin(angle), -cos(angle))
    driver.value = beam ? 0.14 + 0.86 * dark : 0
    if (lum !== dark) {
      lum = dark
      material.color.setRGB(0.91 - 0.728 * dark, 0.94 - 0.73 * dark, 0.94 - 0.704 * dark)
    }
    if (lastDist === dist && (!dist || (lastX - x) ** 2 + (lastZ - z) ** 2 < 36)) return
    lastX = x
    lastZ = z
    lastDist = dist
    let dirty = false
    for (const s of slices) {
      const show = !!dist && (x - s.x) ** 2 + (z - s.z) ** 2 < (dist + s.r) ** 2
      if (show !== s.used) {
        s.used = show
        dirty = true
      }
    }
    if (!dirty) return
    let n = 0
    for (const s of slices)
      if (s.used) {
        index.array.set(source.subarray(s.start, s.end), n)
        n += s.end - s.start
      }
    geo.setDrawRange(0, n)
    root.visible = n > 0
    if (n) {
      index.clearUpdateRanges()
      index.addUpdateRange(0, n)
      index.needsUpdate = true
    }
  }
  root.visible = false
  return { update }
}
