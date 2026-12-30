// Small flowering trees on the east side of Innovation Avenue. The paths
// use the actual openings in the game paving, not a second tracing of them.
import * as T from 'three'
import { Batch, canvasTex, random, staticExterior } from './geometry.js'
const { PI, sin, cos, min, max, hypot, floor } = Math
const tau = PI * 2
const polar = (a, r, y) => [cos(a) * r, y, sin(a) * r]
const add = (a, b, t = 1) => [a[0] + t * b[0], a[1] + t * b[1], a[2] + t * b[2]]
const mix = (a, b, t) => add(a, add(b, a, -1), t)
const swatches = [
  ['#112d17', '#27491c', '#3a6a29', '#659738', '#a6c164'],
  ['#2a4017', '#445518', '#728b1f', '#93b337', '#c2d368'],
  ['#142e17', '#294c22', '#436a26', '#588a3c', '#a1bb61'],
  ['#234126', '#295330', '#43734b', '#6a9549', '#9eb964'],
]
// Four canopy sprays, two shrubs and two clumps of fine grass. Petals
// appear only on individual outer shoots, leaving green leaves between.
export function leafMap() {
  const rand = random(81188)
  const atlas = canvasTex(1024, 512, (g) => {
    for (let k = 0; k < 8; k++) {
      g.save()
      g.translate((k % 4) * 256 + 128, floor(k / 4) * 256 + 128)
      g.beginPath()
      g.rect(-123, -123, 246, 246)
      g.clip()
      const colors = swatches[k % 4]
      function leaf(x, y, a, l, w, c) {
        const dx = l * cos(a),
          dy = l * sin(a),
          u = -sin(a) * w,
          v = cos(a) * w
        g.fillStyle = c
        g.beginPath()
        g.moveTo(x, y)
        g.quadraticCurveTo(x + 0.42 * dx + u, y + 0.42 * dy + v, x + dx, y + dy)
        g.quadraticCurveTo(x + 0.57 * dx - u * 0.65, y + 0.57 * dy - v * 0.65, x, y)
        g.fill()
      }
      function sprout(x, y, X, Y, w, color) {
        g.lineWidth = w
        g.strokeStyle = color
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(X, Y)
        g.stroke()
      }
      if (k >= 6) {
        for (let i = 0; i < 218; i++) {
          const x = rand() * 204 - 102
          const a = (rand() - 0.5) * (k === 7 ? 1.98 : 1.25) + x * 0.004
          const l = 45 + rand() * 195 * (1 - (0.58 * Math.abs(x)) / 102)
          leaf(x, 130, a - PI / 2, l, rand() * 6 + 1, colors[floor(rand() * 4.65)])
        }
      } else {
        const flowers = []
        for (let j = 0; j < 82; j++) {
          const angle = tau * rand(),
            r = Math.sqrt(rand())
          const x = 88 * cos(angle) * r,
            y = 79 * sin(angle) * r + (k < 4 ? -6 : 10) + 12 - j * 0.31
          if (j < 30) sprout((rand() - 0.5) * 14, 84, x, y, 1 + rand() * 2, '#58472b')
          const bloom = (k === 2 || k === 3 || k === 5) && rand() < 0.375 && j > 29
          for (let m = 0; m < 11; m++) {
            const a = m * 2.4 + rand() * 0.6,
              L = 8 + rand() * 20,
              u = x + cos(a) * L,
              v = y + sin(a) * L
            if (m % 3 === 1) sprout(x, y, u, v, 1.4, colors[j < 32 ? 0 : 1])
            const color = min(4, floor(j * 0.025 + rand() * 2.6))
            const size = 9 + rand() * 13
            leaf(u, v, a + 0.59, size, size * 0.39, colors[color])
            leaf(u, v, a - 0.41, size * 0.79, size * 0.28, colors[min(4, color + 1)])
            if (bloom && m % 3 === 0) flowers.push([u, v])
          }
        }
        const petals =
          k === 3 ? ['#eae6c3', '#f5f1d6', '#fffde4'] : ['#b04272', '#e178a6', '#f899c4', '#ffced7']
        for (const [x, y] of flowers) {
          for (let i = 0; i < 5; i++)
            leaf(x, y, i * 1.257, 5 + rand() * 6, 6.4, petals[floor(rand() * petals.length)])
          g.fillStyle = '#f1bd5a'
          g.fillRect(x - 1.4, y - 1.4, 2.8, 2.8)
        }
      }
      g.restore()
    }
  })
  atlas.anisotropy = 2
  return atlas
}
function leafMaterial(d) {
  const m = new T.MeshLambertMaterial({
    map: leafMap(),
    side: T.DoubleSide,
    alphaTest: 0.39,
    vertexColors: true,
    emissive: 0x0d1305,
  })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, d.weather)
    s.vertexShader =
      'uniform float wind,clock; attribute vec3 growth; varying float facing;\n' +
      s.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          '#include <beginnormal_vertex>\nobjectNormal=normalize(growth);'
        )
        .replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nfacing=abs(dot(normalize(mvPosition.xyz),normalize(normalMatrix*normal)));'
        )
        .replace(
          '#include <begin_vertex>',
          `
   #include <begin_vertex>
   float breeze=clock*1.63+position.z*.47+position.x*.24;
   float amplitude=wind*(min(position.y,.27)*.094+max(0.,position.y-1.9)*.018);
   transformed.xz+=vec2(sin(breeze),.49*cos(1.42*breeze))*amplitude;
  `
        )
    s.fragmentShader =
      'uniform float snow,rain; varying float facing;\n' +
      s.fragmentShader
        .replace(
          '#include <normal_fragment_begin>',
          '#include <normal_fragment_begin>\nnormal*=faceDirection;'
        )
        .replace(
          '#include <alphatest_fragment>',
          `
    #include <alphatest_fragment>
    float depth=vViewPosition.z;
    float clearView=cameraPosition.y<2.15?smoothstep(.24,.76,depth):smoothstep(1.65,3.8,depth)*max(smoothstep(5.6,8.5,depth),smoothstep(1.15,2.55,length(vViewPosition.xy*vec2(1.,.66))));
    clearView*=smoothstep(.066,.30,facing);
    if(clearView<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>clearView)discard;
    diffuseColor.rgb*=1.-rain*.16;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.61,.66,.71),snow*smoothstep(.048,.26,diffuseColor.g)*.75);
   `
        )
  }
  return m
}
export function cluster(batch, point, yaw, w, h, lift, id, shade) {
  const across = polar(yaw + PI / 2, w * 0.5, 0)
  const rise = polar(yaw, cos(lift) * h * 0.5, sin(lift) * h * 0.5)
  const a = add(point, rise, -1),
    b = add(point, rise)
  const c = new T.Color(shade * 0.97, shade, shade * 0.96)
  batch.quad(
    add(a, across, -1),
    add(a, across),
    add(b, across),
    add(b, across, -1),
    c,
    0.246,
    0.492,
    (id % 4) * 0.25 + 0.002,
    id < 4 ? 0.504 : 0.004
  )
  // Shade a dome of leaves instead of lighting individual planes.
  const growth = (batch.growth ??= [])
  for (let i = 0; i < 4; i++) {
    const f = i === 0 || i === 3 ? -0.49 : 0.49
    growth.push(cos(yaw) - sin(yaw) * f, (i < 2 ? 0.32 : 1.26) + (id > 3 ? 0.61 : 0), sin(yaw) + cos(yaw) * f)
  }
}
// Tapered wooden sections share real endpoints. The lower forks are above
// a walking player's head, with the base extending below the turf.
function wood(batch, a, b, r, s, n = 4) {
  const axis = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  const len = axis.length()
  const u = new T.Vector3(0, 0, 1).cross(axis).normalize(),
    v = axis.cross(u).normalize()
  const ring = (p, d, i) =>
    p.map((q, j) => q + d * (cos((i * tau) / n) * u.getComponent(j) + sin((i * tau) / n) * v.getComponent(j)))
  for (let i = 0; i < n; i++) {
    batch.quad(
      ring(a, r, i),
      ring(a, r, i + 1),
      ring(b, s, i + 1),
      ring(b, s, i),
      new T.Color(1.36, 1.24, 1.16),
      0.42,
      len * 0.73
    )
  }
}
function tree(trunks, leaves, x, z, h, id, rand) {
  const base = [x, -0.04, z],
    phase = rand() * tau
  const knee = add(base, polar(phase, 0.124, 2.01 + rand() * 0.39))
  const centre = add(base, polar(phase + 0.91, 0.34, h * 0.78))
  wood(trunks, base, knee, h * 0.028, 0.093, 8)
  wood(trunks, mix(knee, centre, -0.065), centre, 0.092, 0.043, 6)
  const span = h * (0.329 + 0.086 * rand())
  for (let j = 0; j < 8; j++) {
    const a = phase + j * 2.4
    const stem = mix(knee, centre, j * 0.078)
    const top = add(
      base,
      polar(a, span * (0.48 + 0.24 * rand()), h * (0.55 + j * 0.029 + 0.039 * cos(a * 2)))
    )
    const knot = mix(stem, top, 0.6)
    const fork = add(top, polar(a + 1.17, 0.39 * span, 0.093 * h))
    wood(trunks, stem, top, 0.078, 0.023)
    wood(trunks, knot, fork, 0.051, 0.012, 3)
    const flower = id > 1 && rand() < 0.66 ? id : id % 2
    cluster(
      leaves,
      add(top, [0, h * 0.031, 0]),
      a,
      span * 1.07,
      span * 0.97,
      0.39 + rand() * 0.42,
      id % 2,
      0.79
    )
    cluster(leaves, add(top, [0, h * 0.066, 0]), a + 0.72, span * 0.92, span * 0.96, 1.32, flower, 0.89)
    cluster(leaves, add(fork, [0, h * 0.024, 0]), a + 1.6, span * 0.78, span * 0.81, 0.63, flower, 0.95)
    cluster(
      leaves,
      add(fork, [0, h * 0.015, 0]),
      a - 0.35,
      span * 0.81,
      span * 0.68,
      1.42 + sin(phase + j) * 0.42,
      flower,
      0.79
    )
    cluster(leaves, add(knot, [0, h * 0.109, 0]), a - 0.58, span * 1.2, span * 0.78, -0.42, id % 2, 0.77)
  }
  for (let j = 0; j < 7; j++) {
    const a = phase + j * 2.4
    cluster(
      leaves,
      add(centre, polar(a, 0.28 * span, 0.073 * h)),
      a,
      span * 1.18,
      span,
      1.04 + rand() * 0.95,
      id,
      0.98
    )
  }
}
function lawnDistance(points, x, z) {
  let inside = false,
    near = Infinity
  for (let i = 0, k = points.length - 1; i < points.length; k = i++) {
    const [a, b] = points[k],
      [c, e] = points[i],
      u = c - a,
      v = e - b
    if (b > z !== e > z && x < a + (u * (z - b)) / v) inside = !inside
    const t = max(0, min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1)))
    near = min(near, (x - a - t * u) ** 2 + (z - b - t * v) ** 2)
  }
  return inside ? Math.sqrt(near) : 0
}
function landscape(d, solid) {
  const plots = d.walk
    .flatMap((g) => g.holes || [])
    .filter((r) => r.some(([x, z]) => x > 7 && x < 60 && z > -400 && z < -230))
  const rand = random(3791),
    sites = []
  const trees = d.treeDetail.sites.filter(([x, z]) => x > 5 && x < 68 && z > -407 && z < -210)
  function plant(x, z, h, id) {
    if (
      !plots.some((p) => lawnDistance(p, x, z) > 2.28) ||
      solid.at(x, z, 1.9, 0) ||
      solid.parked?.(x, z, 2, 0)
    )
      return
    if (trees.some(([X, Z]) => (X - x) ** 2 + (Z - z) ** 2 < 38)) return
    if (sites.some(([X, Z]) => (X - x) ** 2 + (Z - z) ** 2 < 38)) return
    solid.tree(x, z, 0.03 * h)
    sites.push([x, z, h, id])
  }
  // Distinctive blossom clusters at the ends of each run of trees.
  for (const [x, z] of [
    [19, -386],
    [30, -383],
    [49, -392],
    [26, -364],
    [52, -321],
    [19, -253],
    [43, -253],
    [24, -238],
  ])
    plant(x, z, 5.72 + rand() * 0.94, 2)
  for (let z = -392; z < -226; z += 9.7) {
    for (let x = 19; x < 59; x += 9.6) {
      const u = x + (rand() - 0.5) * 5,
        v = z + (rand() - 0.5) * 5
      if (rand() < 0.16 || Math.abs(291 + v) < 6.4 || Math.abs(333 + v) < 3.1) continue
      plant(u, v, 5.4 + 1.96 * rand(), rand() < 0.11 ? 3 : rand() < 0.46 ? 1 : 0)
    }
  }
  return { sites, plots }
}
function border(plots, rim, leaf, rand) {
  // Project consecutive stone courses to a common miter so shallow bends
  // don't expose slivers of soil between the two top faces.
  function corner(p, i) {
    const n = p.length,
      [x, z] = p[i]
    function left(j) {
      const a = p[j],
        b = p[(j + 1) % n],
        dx = b[0] - a[0],
        dz = b[1] - a[1],
        l = hypot(dx, dz) || 1
      return [-dz / l, dx / l]
    }
    const [a, b] = left((i + n - 1) % n),
      [c, e] = left(i),
      f = 1 / max(0.68, 1 + a * c + b * e)
    return (w, y) => [x + w * (a + c) * f, y, z + w * (b + e) * f]
  }
  function stone(o, b) {
    const top = 0.048,
      w = 0.135
    const A = o(w, top),
      B = b(w, top),
      C = b(0, top),
      D = o(0, top)
    const length = hypot(B[0] - A[0], B[2] - A[2]),
      u = max(1, Math.round(length / 1.31))
    rim.quad(A, B, C, D, 0xf8f5ed, u, 1)
    rim.quad(o(w, -0.021), b(w, -0.021), B, A, 0xc6c2b9, u, 1)
    rim.quad(b(0, 0.025), o(0, 0.025), D, C, 0xafa590, u, 1)
  }
  for (const ring of plots)
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length]
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        length = hypot(dx, dz)
      if (min(a[0], b[0]) > 62.1 || length < 0.1) continue
      const at = (t, p) => [a[0] + dx * t - (dz * p) / length, a[1] + dz * t + (dx * p) / length]
      stone(corner(ring, i), corner(ring, (i + 1) % ring.length))
      const n = Math.ceil(length / 1.36)
      for (let j = 0; j < n; j++) {
        const [x] = at((j + 0.5) / n, 0.32)
        if (x > 62 || x < 9.4 || rand() < 0.31) continue
        const h = 0.132 + rand() * 0.097,
          yaw = Math.atan2(dz, dx)
        for (let k = 0; k < 3; k++) {
          const [X, Z] = at((j + 0.17 + 0.31 * k) / n, 0.294 + rand() * 0.074)
          cluster(
            leaf,
            [X, h * 0.36, Z],
            yaw + PI / 2 + rand() * 0.63 - 0.315,
            0.51,
            h * 1.17,
            1.16 + rand() * 0.55,
            rand() < 0.6 ? 6 : 7,
            0.73
          )
        }
      }
    }
}
function shrub(leaves, x, z, r, rand) {
  for (let j = 0; j < 7; j++) {
    const a = j * 2.4
    const o = add([x, 0, z], polar(a, 0.54 * r, 0.25 * r))
    cluster(leaves, o, a, r * 1.05, r * 0.83, 1.16, 4, 0.76)
    cluster(
      leaves,
      add(o, [0, 0.26 * r, 0]),
      a + 0.39,
      r * 1.22,
      r,
      2.87 + (staticExterior ? 0.042 * sin(x + z) : 0),
      rand() < 0.13 ? 5 : 4,
      0.92
    )
  }
}
function coping() {
  const rand = random(5566),
    tx = canvasTex(256, 32, (g) => {
      g.fillStyle = '#b2af9f'
      g.fillRect(0, 0, 256, 32)
      for (let i = 0; i < 960; i++) {
        g.fillStyle = rand() < 0.47 ? '#564f4048' : '#f7faf632'
        g.fillRect(rand() * 256, rand() * 32, 0.97 + rand() * 2, 0.87 + rand() * 0.95)
      }
      g.fillStyle = '#726e63'
      g.fillRect(0, 0, 2.4, 32)
      g.fillRect(0, 0, 256, 2)
      g.fillStyle = '#e3ddcc'
      g.fillRect(3, 0, 1.5, 32)
      g.fillRect(0, 29, 256, 2)
    })
  tx.wrapS = T.RepeatWrapping
  return new T.MeshLambertMaterial({ map: tx, vertexColors: true })
}
function groundShadow() {
  return new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: canvasTex(128, 128, (g) => {
      const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64)
      fade.addColorStop(0, '#160f05ba')
      fade.addColorStop(0.22, '#170e056f')
      fade.addColorStop(0.66, '#11140535')
      fade.addColorStop(1, '#15130400')
      g.fillStyle = fade
      g.fillRect(0, 0, 128, 128)
      const rand = random(2918)
      for (let i = 0; i < 126; i++) {
        const a = rand() * tau,
          r = 4 + rand() * 46
        g.fillStyle = i % 4 === 0 ? '#907b3ab7' : i % 3 === 0 ? '#b68b47ce' : '#492f10af'
        g.beginPath()
        g.ellipse(64 + cos(a) * r, 64 + sin(a) * r, 1.07 + rand(), 0.74, rand() * PI, 0, tau)
        g.fill()
      }
    }),
  })
}
export function garden(scene, d, solid) {
  const { sites, plots } = landscape(d, solid)
  const rand = random(9312)
  const leaf = leafMaterial(d),
    bark = new T.MeshLambertMaterial({ map: d.tex.bark, vertexColors: true })
  bark.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <alphatest_fragment>',
      `
   #include <alphatest_fragment>
   if(cameraPosition.y<2.15?vViewPosition.z<.35:(vViewPosition.z<2.25||(vViewPosition.z<7.85&&length(vViewPosition.xy)<1.41)))discard;`
    )
  }
  const shade = groundShadow(),
    stone = coping()
  const foliage = new Batch(),
    trunks = new Batch(),
    shadows = new Batch(),
    low = new Batch(),
    rim = new Batch()
  function contact(x, z, r) {
    shadows.quad(
      [x - r, 0.008, z + r],
      [x + r, 0.008, z + r],
      [x + r, 0.008, z - r],
      [x - r, 0.008, z - r],
      0xffffff
    )
  }
  const shrubs = []
  for (const [x, z, h, id] of sites) {
    tree(trunks, foliage, x, z, h, id, rand)
    contact(x, z, h * 0.436)
    if (rand() < 0.57 && x > 25) continue
    const start = rand() * tau
    for (let j = 0; j < 3; j++) {
      const a = start + j * 0.64,
        r = 0.81 + rand() * 0.32
      const [X, , Z] = add([x, 0, z], polar(a, 1.47 + rand() * 0.44, 0))
      if (!plots.some((p) => lawnDistance(p, X, Z) > r + 0.12) || solid.at(X, Z, r + 0.12, 0)) continue
      shrub(low, X, Z, r, rand)
      contact(X, Z, r * 1.25)
      shrubs.push([X, Z])
    }
  }
  // Leave gaps beside the existing bench, both walks, and the shuttle stop.
  for (const [x, z] of [
    [14, -240],
    [15, -261],
    [14, -273],
    [15, -308],
    [14, -328],
    [16, -357],
    [14, -370],
    [14, -390],
  ]) {
    for (let i = -2; i <= 2; i++) {
      const X = x + 0.41 * i + rand() * 0.5,
        Z = z + 0.81 * i + rand() * 0.36,
        r = 0.59 + rand() * 0.47
      if (!plots.some((p) => lawnDistance(p, X, Z) > r + 0.28) || solid.at(X, Z, r + 0.53, 0)) continue
      shrub(low, X, Z, r, rand)
      contact(X, Z, r * 1.25)
      shrubs.push([X, Z])
    }
  }
  border(plots, rim, low, rand)
  const root = new T.Group()
  root.name = '工学馆前庭'
  scene.add(root)
  const crown = foliage.build(root, leaf, true, true, '庭院小乔木')
  const stems = trunks.build(root, bark, false, true, '庭院树干')
  const shadow = shadows.build(root, shade, false, false, '庭院树荫')
  const grass = low.build(root, leaf, false, true, '庭院花草')
  crown.geometry.setAttribute('growth', new T.Float32BufferAttribute(foliage.growth, 3))
  grass.geometry.setAttribute('growth', new T.Float32BufferAttribute(low.growth, 3))
  const edge = rim.build(root, stone, false, true, '庭院收边石')
  for (const o of root.children) o.layers.set(1)
  root.updateMatrixWorld(true)
  root.userData = { sites, shrubs }
  function update({ x, z, alt = 0, flight }, dt, economy) {
    const r = max(0, 14 - x, x - 62) ** 2 + max(0, -398 - z, z + 227) ** 2
    root.visible = r < (flight ? 521 : economy ? 198 : 266) ** 2
    if (!root.visible) return
    const high = flight && alt > 120
    stems.visible = !high
    grass.visible = !high && r < (economy ? 55 : 87) ** 2
    edge.visible = grass.visible
    shadow.visible = r < 248 ** 2
    shade.opacity = 1 - d.weather.snow.value * 0.69
    crown.castShadow = !high && r < 116 ** 2
  }
  return { update }
}
