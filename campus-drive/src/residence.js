// East campus dining halls. Preserve the original collision outlines, glass
// vestibules and accessible door positions. All dimensions are game metres.
import * as T from 'three'
import { Batch, canvasTex, mat, random, staticExterior } from './geometry.js'
const { max, abs, atan2, ceil, floor, hypot, round } = Math
const warm = 0xe2d9c2,
  cool = 0xd1d0c9,
  steel = 0x495454,
  trim = 0x3e5358,
  ink = 0x1f3439

// Paint a dining hall seen through the glass. The rows of stools and warm
// serving booths follow a different perspective from the framing outside.
function diningHall() {
  const rand = random(7289)
  const t = canvasTex(1536, 448, (g) => {
    const box = (x, y, w, h, c) => {
      g.fillStyle = c
      g.fillRect(x, y, w, h)
    }
    function fade(y, h, cols) {
      const f = g.createLinearGradient(0, y, 0, y + h)
      cols.forEach((c, i) => f.addColorStop(i / (cols.length - 1), c))
      box(0, y, 1536, h, f)
    }
    function line(x, y, X, Y, w, c) {
      g.strokeStyle = c
      g.lineWidth = w
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(X, Y)
      g.stroke()
    }
    fade(0, 138, ['#524838', '#9d8873', '#8c7862'])
    fade(137, 173, ['#a98862', '#cba87e', '#a78867'])
    fade(309, 139, ['#e1be90', '#b4a281', '#836955'])
    for (let x = -192; x < 1800; x += 64) {
      line(x, 0, x + 54, 138, 2, '#665443')
      line(x, 448, x - 45, 309, 1.8, '#69583d99')
    }
    for (const y of [22, 64, 93, 118, 141]) {
      box(0, y, 1536, 3, '#5e5142')
      for (let x = 24; x < 1536; x += 192) {
        g.shadowColor = '#fff3c1'
        g.shadowBlur = 12
        box(x + y * 0.34, y + 4, 96 - y * 0.37, 5, '#fffde4')
        g.shadowBlur = 0
      }
    }
    for (let x = 0; x < 1536; x += 192) {
      const col = ['#98422c', '#40614e', '#60675a', '#cd882a', '#8a2e20'][floor(rand() * 5)]
      box(x, 138, 192, 164, '#605143')
      box(x + 4, 141, 184, 42, col)
      for (let j = 0; j < 3; j++) {
        box(x + 9 + j * 60, 145, 55, 31, '#f2dd99')
        g.fillStyle = ['#b74224', '#328854', '#bd7c26'][j]
        g.beginPath()
        g.arc(x + 25 + j * 60, 161, 13, 0, Math.PI * 2)
        g.fill()
        for (let i = 0; i < 3; i++) box(x + 41 + j * 60, 151 + i * 7, 12 + rand() * 6, 3, '#6d312e')
      }
      box(x + 7, 190, 177, 47, '#c6b590')
      const title = ['岭南烧味', '蒸饭', '小炒', '汤粉面', '砂锅', '小碗菜', '煲仔饭', '手工面'][x / 192]
      g.font = '700 14px sans-serif'
      g.textAlign = 'center'
      box(x + 46, 176, 100, 19, col)
      g.fillStyle = '#fff3d5'
      g.fillText(title, x + 96, 190)
      box(x + 10, 197, 171, 6, '#807563')
      box(x + 15, 204, 155, 3, '#fff6c4')
      for (let i = 0; i < 4; i++) box(x + 12 + i * 56, 195, 3, 45, '#645e4d')
      for (let i = 0; i < 11; i++)
        box(x + 13 + i * 15, 219 - rand() * 6, 12, 11, rand() < 0.5 ? '#eee4d1' : '#75553b')
      box(x + 5, 233, 181, 11, '#fff0c2')
      box(x + 6, 247, 180, 51, col)
      for (let j = 0; j < 18; j++) box(x + 9 + j * 10, 249, 3, 48, '#ffe6bc26')
    }
    for (const y of [319, 338, 372, 422]) box(0, y, 1536, 2, '#453b304b')
    for (let j = 0; j < 3; j++) {
      const scale = 0.57 + j * 0.31,
        y = 319 + j * 49,
        w = 172 * scale
      const table = (x, y) => {
        for (const a of [-1, 1]) {
          box(x + a * w * 0.42, y - 62 * scale, 5, 62 * scale, '#4b4436')
          box(x + a * w * 0.42 - 5, y - 3, 15, 3, '#50483b')
        }
        box(x - w * 0.5, y - 65 * scale, w, 14 * scale, '#71432a')
        box(x - w * 0.5, y - 72 * scale, w, 10 * scale, '#f0c48c')
        if (rand() > 0.5) box(x + 0.21 * w, y - 86 * scale, 15, 14 * scale, '#e2e4d8')
        for (let a of [-1, 1]) {
          const X = x + a * w * 0.25,
            c = rand() < 0.6 ? '#975329' : '#476754'
          for (const m of [-1, 1]) box(X + m * w * 0.102, y - 27 * scale, 4, 28 * scale, '#574235')
          box(X - w * 0.131, y - 52 * scale, w * 0.28, 29 * scale, c)
          box(X - w * 0.131, y - 32 * scale, w * 0.28, 7 * scale, '#d09454')
        }
      }
      const n = 12 - 3 * j
      for (let i = 0; i < n; i++) table((1536 * (i + 0.5)) / n, y)
    }
    for (let x = 34; x < 1536; x += 512) {
      box(x, 0, 44, 432, '#cab79b')
      box(x + 31, 0, 13, 432, '#927d62')
      box(x - 3, 347, 50, 84, '#696455')
    }
  })
  t.wrapS = T.RepeatWrapping
  return t
}

function glazing(d) {
  const m = mat({ map: diningHall(), roughness: 0.19, metalness: 0.54 })
  m.onBeforeCompile = (s) => {
    s.uniforms.diningNight = d.weather.midnight
    s.vertexShader =
      'varying vec3 pane;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    vec3 ray=position-cameraPosition;
    pane=vec3(dot(ray,vec3(normal.z,0.,-normal.x)),ray.y,-dot(ray,normal));`
      )
    s.fragmentShader =
      'uniform float diningNight; varying vec3 pane;\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
    vec2 rayOffset=pane.xy/max(1.2,pane.z);
    vec2 uvRoom=vMapUv+clamp(rayOffset*vec2(.154,.23),vec2(-.32,-.115),vec2(.32,.12));
    vec3 hall=texture2D(map,uvRoom).rgb;
    float angle=clamp(pane.z/max(.001,length(pane)),0.,1.);
    diffuseColor.rgb*=vec3(.069,.177,.192);
   `
        )
        .replace(
          '#include <emissivemap_fragment>',
          `
    float aisle=.78+.19*sin(18.84956*vMapUv.x+1.7);
    vec3 shade=mix(vec3(.122,.163,.202),vec3(1.51,1.31,1.09),diningNight)*aisle;
    totalEmissiveRadiance+=hall*shade*(.35+.65*angle)*vColor;
   `
        )
  }
  return m
}

function facade(b, doors, parts, two) {
  const { shell, glass, metal, lights } = parts
  const colour = two ? cool : warm
  const profiles = b.base[0].p
  // The two long slab edges meet at a common miter, including the short
  // rounded bays on the second refectory.
  const vertices = profiles.map(([x, z], i) => {
    const offset = (j) => {
      const a = profiles[j],
        b = profiles[(j + 1) % profiles.length],
        dx = b[0] - a[0],
        dz = b[1] - a[1],
        l = hypot(dx, dz)
      return [-dz / l, dx / l]
    }
    const [a, b] = offset((i + profiles.length - 1) % profiles.length),
      [c, e] = offset(i)
    const k = 1 / max(0.84, 1 + a * c + b * e)
    return (y, w) => [x + (a + c) * w * k, y, z + (b + e) * w * k]
  })
  let start = 0
  for (let i = 0; i < profiles.length; i++) {
    const A = profiles[i],
      B = profiles[(i + 1) % profiles.length]
    const dx = B[0] - A[0],
      dz = B[1] - A[1],
      l = hypot(dx, dz),
      u = dx / l,
      v = dz / l
    // Only the public dining faces are glazed. The rear kitchen and service
    // wing retain the existing window pattern and the two original back doors.
    const arc = two ? i <= 24 || i === 32 : i <= 12 || i === 22
    const front = two ? arc : abs(A[1] + 1115.57) < 0.025 && dx > 40
    const flank = two
      ? i === 26 || i === 27 || i === 28 || i === 29 || i === 30 || i === 31
      : abs(A[0] + 199.73) < 0.03
    if (!front && !flank && !arc) continue
    const angle = -atan2(v, u)
    const XYZ = (t, y, dep) => [A[0] + t * u - dep * v, y, A[1] + t * v + dep * u]
    function frame(batch, t, y, dep, w, h, D, color) {
      if (batch !== metal) {
        batch.box(...XYZ(t, y, dep), w, h, D, color, angle)
        return
      }
      // These extruded metal sections terminate against the adjacent glass.
      const e = dep + D / 2,
        i = e - D,
        a = t - w / 2,
        b = t + w / 2,
        p = y - h / 2,
        q = y + h / 2
      batch.quad(XYZ(a, p, e), XYZ(b, p, e), XYZ(b, q, e), XYZ(a, q, e), color)
      if (h > w)
        for (const z of [a, b]) batch.quad(XYZ(z, p, i), XYZ(z, p, e), XYZ(z, q, e), XYZ(z, q, i), color)
      else for (const z of [p, q]) batch.quad(XYZ(a, z, i), XYZ(b, z, i), XYZ(b, z, e), XYZ(a, z, e), color)
    }
    const plate = (batch, t, y, dep, w, h, col, scale = 1) => {
      batch.quad(
        XYZ(t, y, dep),
        XYZ(t + w, y, dep),
        XYZ(t + w, y + h, dep),
        XYZ(t, y + h, dep),
        col,
        w / scale,
        1,
        (t + start) / scale,
        0
      )
    }
    const n = max(1, round(l / 1.53)),
      bay = l / n
    const q = doors.find((p) => {
      const X = p.x - p.nx * 1.65 - A[0],
        Z = p.z - p.nz * 1.65 - A[1],
        t = X * u + Z * v
      return abs(Z * u - X * v) < 0.03 && t > 0 && t < l
    })
    const door = q ? (q.x - A[0]) * u + (q.z - A[1]) * v : -9
    const runs = q
      ? [
          [0, door - 2.77],
          [door + 2.77, l],
        ]
      : [[0, l]]
    const walk = two && arc ? 2.02 : 1.34
    // Tinted glass, shaded transoms, recessed storefront kickboards.
    for (const [lo, hi] of runs) {
      if (hi <= lo + 0.1) continue
      const k = hi - lo
      plate(glass, lo, 0.413, 0.127, k, 4.34, 0xe7edeb, 19.36)
      frame(shell, lo + k / 2, 0.23, 0.116, k, 0.44, 0.183, 0x888476)
      for (const h of [0.457, 2.83, 3.98, 4.74]) frame(metal, lo + k / 2, h, 0.204, k, 0.078, 0.115, ink)
      frame(metal, lo + k / 2, 4.893, 0.186, k, 0.284, 0.14, trim)
    }
    plate(glass, 0, 5.63, 0.15, l, 4.41, 0xfdfbf9, 22.45)
    for (const h of [5.65, 7.14, 8.88, 10.06]) frame(metal, l * 0.5, h, 0.206, l, 0.079, 0.12, ink)
    for (let k = 0; k < n; k++) {
      const p = k * bay
      if (abs(p - door) > 2.79) frame(metal, p, 2.61, 0.207, 0.086, 4.36, 0.124, trim)
      frame(metal, p, 7.8, 0.213, 0.083, 4.56, 0.139, trim)
    }
    if (two && arc && i % 5 === 1) {
      const grey = 0x4d5753
      frame(shell, l * 0.49, 7.86, 0.565, l * 0.83, 4.55, 0.098, grey)
      // Model the rear return of the louvres in the static exterior.
      for (let j = 0; j < 18; j++) {
        if (staticExterior)
          frame(metal, l * 0.498, 5.9005 + j * 0.235, 0.624, l * 0.846, 0.101, 0.026, 0x87908c)
        else plate(metal, l * 0.075, 5.85 + j * 0.235, 0.637, l * 0.846, 0.101, 0x87908c)
      }
    }
    for (const y of [5.226, 10.45]) {
      const dep = y < 8 ? (!two && front ? 1.162 : walk) : walk + 0.07
      const p = vertices[i],
        q = vertices[(i + 1) % vertices.length]
      function line(batch, Y, H, W, col) {
        batch.quad(p(Y, W), q(Y, W), q(Y + H, W), p(Y + H, W), col)
      }
      for (const Y of [y - 0.218, y + 0.218])
        shell.quad(p(Y, -0.14), q(Y, -0.14), q(Y, dep), p(Y, dep), colour)
      line(shell, y - 0.218, 0.436, dep, colour)
      line(shell, y + 0.144, 0.093, dep + 0.023, 0xeee8de)
      line(metal, y - 0.211, 0.047, dep + 0.022, 0x776f67)
      if (staticExterior)
        shell.quad(
          p(y - 0.211, dep - 0.004),
          q(y - 0.211, dep - 0.004),
          q(y - 0.211, dep + 0.022),
          p(y - 0.211, dep + 0.022),
          colour
        )
      if (!two && front && y < 8) continue
      const m = ceil(l / 2.35)
      for (let j = 0; j < m; j++) {
        const p0 = p(y + 0.78, dep - 0.095),
          p1 = q(y + 0.78, dep - 0.095)
        metal.box(
          p0[0] + ((p1[0] - p0[0]) * j) / m,
          y + 0.78,
          p0[2] + ((p1[2] - p0[2]) * j) / m,
          0.067,
          1.19,
          0.076,
          steel,
          angle,
          true
        )
      }
      for (let j = 0; j < 4; j++) line(metal, y + 0.512 + j * 0.262, 0.061, dep - 0.087, steel)
      metal.quad(
        p(y + 1.36, dep - 0.148),
        q(y + 1.36, dep - 0.148),
        q(y + 1.36, dep - 0.042),
        p(y + 1.36, dep - 0.042),
        trim
      )
      if (l > 1.52) plate(lights, l * 0.155, y - 0.245, dep - 0.142, l * 0.69, 0.032, 0xffe9b7)
    }
    start += l
  }
}
function entrance(scene, d, solid, door, parts) {
  const { shell, metal, lights } = parts
  const X = door.x,
    Z = door.z - 1.65
  const block = (m, u, y, v, w, h, D, color) => m.box(X + u, y, Z + v, w, h, D, color)
  const height = 5.444
  for (const m of scene.children) {
    if (
      m.geometry?.parameters?.height === 1.22 &&
      m.userData.range === 105 &&
      abs(m.position.x - X) < 22 &&
      abs(m.position.z - Z) < 1.5
    )
      m.material.visible = false
  }
  function rail(a, b, v, y, h = 1.13) {
    const n = ceil((b - a) / 2.22)
    for (let i = 0; i <= n; i++)
      block(
        metal,
        a + ((b - a) * i) / n,
        y + h * 0.5 - (staticExterior ? 0.004 : 0),
        v,
        0.067,
        h + (staticExterior ? 0.008 : 0),
        0.066,
        steel
      )
    for (let j = 1; j <= 4; j++)
      block(metal, (a + b) * 0.5, y + (h * j) / 4, v, b - a, 0.058, staticExterior ? 0.076 : 0.067, steel)
  }
  const x1 = -18.4,
    x2 = -6.54,
    x3 = 11.8
  const D = x2 - x1,
    N = 34,
    W = 1.332,
    V = 1.882,
    dd = D / (N + 4)
  // The stairs hug the wall. The public path at v=2.96 and the door at
  // u=0 remain clear. Match the campus step solver's five-tread landing.
  const stairs = { x: X + x1, z: Z + V, w: W, d: D, h: height, cs: 0, sn: -1, dd, n: N, base: 0 }
  const deck = {
    x: X + x2,
    z: Z + 1.745,
    w: 2.34,
    d: x3 - x2,
    h: 0,
    cs: 0,
    sn: -1,
    dd: x3 - x2,
    n: 1,
    base: height,
  }
  d.flights.push(stairs, deck)
  parts.root.userData.stairs = { stairs, deck }
  solid.rect(X + x1, Z + V - W * 0.5, X + x2, Z + V + W * 0.5, '食堂楼梯')
  const points = []
  for (let i = 0; i < N; i++) {
    const t = i + (i > N / 2 ? 4 : 0),
      span = dd * (i === N / 2 ? 5 : 1),
      x = x1 + t * dd,
      y = ((i + 1) * height) / N
    block(shell, x + span * 0.5, y * 0.5, V, span, y, W, 0x908d84)
    block(
      metal,
      x + span * 0.5,
      y - (staticExterior ? 0.023 : 0.026),
      V,
      span - (staticExterior ? 0.006 : 0),
      0.053,
      W + 0.047,
      0xb4b2a9
    )
    block(metal, x + (staticExterior ? 0.029 : 0.023), y + 0.003, V, 0.041, 0.009, W - 0.067, 0xd6d4c8)
    if (i % 4 === 0 || i === N / 2 || i === N / 2 + 1 || i === N - 1) points.push([x, y])
  }
  for (const s of [-1, 1]) {
    const z = Z + V + s * (W * 0.5 - 0.034)
    for (const [x, y] of points) metal.box(X + x, y + 0.55, z, 0.048, 1.12, 0.067, trim)
    for (let j = 0; j < points.length - 1; j++) {
      const [x, y] = points[j],
        [a, b] = points[j + 1]
      for (let k = 1; k <= 4; k++) {
        const h = (1.09 * k) / 4,
          at = (x, y, o) => [X + x, y + h + o, z]
        metal.quad(at(x, y, -0.024), at(a, b, -0.024), at(a, b, 0.024), at(x, y, 0.024), steel)
        if (k === 4)
          metal.quad(
            [X + x, y + h + 0.024, z + 0.034],
            [X + a, b + h + 0.024, z + 0.034],
            [X + a, b + h + 0.024, z - 0.034],
            [X + x, y + h + 0.024, z - 0.034],
            trim
          )
      }
    }
  }
  const bridge = (x2 + x3) * 0.5
  block(shell, bridge, height - 0.24, 1.5, x3 - x2, 0.48, 2.975, warm)
  block(metal, bridge, height - 0.05, 3.01, x3 - x2 + (staticExterior ? 0.012 : 0), 0.119, 0.11, 0xd3c6ae)
  rail(x2, x3, 2.91, height)
  for (const x of [x2, x3]) {
    const lo = x === x2 ? V + W * 0.5 : 0.51
    for (let j = 1; j <= 4; j++)
      block(metal, x, height + 0.277 * j, (lo + 2.91) / 2, 0.075, 0.059, 2.91 - lo, steel)
  }
  rail(-39.91, x1, 1.069, height)
  rail(x3, 39.91, 1.069, height)
  // Paired ivory columns and an open square roof lattice over the entrance.
  const E = 12.34,
    depth = 5.13
  for (const u of [-11.15, -8.16, 5.65, 10.53]) {
    const v = 4.287
    block(shell, u, 5.325, v, 0.787, 10.65, 0.77, warm)
    block(shell, u, 0.315, v, 0.847, 0.61, 0.84, 0xb7af9c)
    block(shell, u, 9.905, v, 0.975, 0.69, 1.11, 0xede3ce)
    solid.rect(X + u - 0.42, Z + v - 0.421, X + u + 0.42, Z + v + 0.421, '食堂前廊')
  }
  block(shell, 0, 10.32, depth, 2 * E, 0.83, 0.44, warm)
  block(shell, 0, 10.71, depth, 2 * E + 0.11, 0.136, 0.5, 0xf1ead8)
  for (const u of [-E, E]) {
    block(shell, u, 10.34, depth / 2, 0.45, 0.79, depth + 0.33, warm)
    for (let j = 1; j <= 4; j++)
      block(metal, u, 10.781 + j * 0.254, depth * 0.5, staticExterior ? 0.058 : 0.068, 0.05, depth, steel)
  }
  for (let i = -8; i <= 8; i++) block(shell, i * 1.44, 10.35, depth * 0.5, 0.17, 0.423, depth, 0xe8e1d0)
  for (let i = 1; i <= 3; i++) block(shell, 0, 10.35, (i * depth) / 4, 2 * E, 0.391, 0.19, warm)
  rail(-E, E, depth, 10.778, 1.025)
  for (let i = -1; i <= 3; i++) {
    block(lights, i * 3.36, 4.947, 2.32, 1.46, 0.034, 0.198, 0xffedbf)
    block(metal, i * 3.36, 4.964, 2.32, 1.62, 0.037, 0.28, ink)
  }
  const floor = scene.getObjectByName('铺装')
  if (floor) {
    const b = new Batch()
    b.poly(
      {
        p: [
          [X - 19.45, Z + 0.03],
          [X + 13.34, Z + 0.03],
          [X + 13.34, Z + 5.13],
          [X - 19.45, Z + 5.13],
        ],
      },
      0.018,
      new T.Color(1.39, 1.36, 1.31),
      4
    )
    const step = b.build(parts.campus, floor.material, false, true, '东一食堂 / forecourt')
    step.layers.set(1)
  }
}
function hallMaterials(d) {
  const lights = new T.MeshBasicMaterial({ vertexColors: true })
  const shell = mat({ roughness: 0.83, name: 'GDUT canteen stone', side: T.DoubleSide })
  const metal = mat({ roughness: 0.49, metalness: 0.24, name: 'GDUT canteen steel', side: T.DoubleSide })
  return { shell, metal, glass: glazing(d), lights }
}
export function residence(scene, d, solid, doors) {
  const root = new T.Group(),
    models = []
  root.name = '生活区餐厅'
  scene.add(root)
  const mats = hallMaterials(d)
  for (const b of d.buildings) {
    if (!/^东[一二]食堂$/.test(b.name)) continue
    const two = b.name === '东二食堂'
    const campus = new T.Group()
    campus.name = b.name + ' · 廊道'
    root.add(campus)
    const parts = {
      root,
      campus,
      shell: new Batch(),
      metal: new Batch(),
      glass: new Batch(),
      lights: new Batch(),
    }
    const entry = doors.filter((o) => o.name === b.name)
    facade(b, entry, parts, two)
    if (!two)
      entrance(
        scene,
        d,
        solid,
        entry.find((o) => o.nz > 0.94),
        parts
      )
    for (const k of Object.keys(mats)) {
      const m = parts[k].build(campus, mats[k], k === 'shell', k !== 'lights', b.name + ' / ' + k)
      if (m) m.layers.set(1)
    }
    models.push({ campus, box: new T.Box3().setFromObject(campus) })
  }
  root.updateMatrixWorld(true)
  function update({ x, z, flight }, dt, economy) {
    let any = false
    for (const { campus, box } of models) {
      const distance = max(0, box.min.x - x, x - box.max.x) ** 2 + max(0, box.min.z - z, z - box.max.z) ** 2
      campus.visible = distance < (flight ? 290 : economy ? 119 : 188) ** 2
      if (campus.visible) any = true
    }
    root.visible = any
  }
  return { update }
}
