// Static construction tools in the same X east, Z south, Y up frame as GDUT.
import * as T from 'three'
import { coverageAtlas, tintInk } from './lettering.js'
import { lightFromCar } from '../shared/beams.js'
import { lights } from './light.js'
import { Batch, canvasTex, mat, random } from '../geometry.js'
export const tau = Math.PI * 2
const { cos, sin } = Math
const PAINT = 0xffffff
// Quads keep the original engine's four independent corner normals. End caps
// use true triangles, so mesh export does not leave collapsed faces behind.
export class Stone extends Batch {
  place(x, z, c, s, angle) {
    // Positions in merged meshes and instance transforms must use the
    // same local frame. Positive Y-axis rotation has the opposite sign.
    for (let j = 0; j < this.p.length; j += 3) {
      const u = this.p[j],
        v = this.p[j + 2]
      this.p[j] = x + c * u - s * v
      this.p[j + 2] = z + s * u + c * v
    }
    const a = this.boxes
    if (!a) return
    for (let j = 0; j < a.length; j += 8) {
      const u = a[j],
        v = a[j + 2]
      a[j] = x + c * u - s * v
      a[j + 2] = z + s * u + c * v
      a[j + 7] -= angle
    }
  }
  tri(a, b, c, tone) {
    const n = this.p.length / 3,
      t = typeof tone === 'object' ? tone : new T.Color(tone)
    this.p.push(...a, ...b, ...c)
    for (let i = 0; i < 3; i++) this.c.push(t.r, t.g, t.b)
    this.uv.push(0, 0, 1, 0, 0, 1)
    this.ii.push(n, n + 1, n + 2)
  }
  cyl(x, y, z, rt, rb, h, c, n = 12, cap = true) {
    const ring = (a, r, H) => [x + sin(a) * r, H, z + cos(a) * r]
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n,
        b = ((i + 1) * tau) / n,
        A = ring(a, rb, y),
        B = ring(b, rb, y),
        C = ring(b, rt, y + h),
        D = ring(a, rt, y + h)
      if (rt < 0.001) this.tri(A, B, C, c)
      else if (rb < 0.001) this.tri(A, C, D, c)
      else this.quad(A, B, C, D, c, (rb * tau) / (n * 3), h / 3)
      if (cap && rt > 0.001) this.tri(D, C, [x, y + h, z], c)
      if (cap && rb > 0.001) this.tri(B, A, [x, y, z], c)
    }
  }
  sphere(x, y, z, w, h, d, tone, n = 10, m = 6) {
    const point = (i, j) => {
      const a = (tau * i) / n,
        b = Math.PI * (j / m - 0.5)
      return [x + w * 0.5 * sin(a) * cos(b), y + h * 0.5 * sin(b), z + d * 0.5 * cos(a) * cos(b)]
    }
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const A = point(i, j),
          B = point(i + 1, j),
          C = point(i + 1, j + 1),
          D = point(i, j + 1)
        if (!j) this.tri(A, C, D, tone)
        else if (j === m - 1) this.tri(A, B, C, tone)
        else this.quad(A, B, C, D, tone)
      }
  }
  beam(a, b, r, c, n = 6, r2 = r) {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b),
      D = B.clone().sub(A)
    if (D.lengthSq() < 0.000001) return
    D.normalize()
    const u = new T.Vector3(...(Math.abs(D.y) < 0.9 ? [0, 1, 0] : [0, 0, 1])).cross(D).normalize(),
      v = D.clone().cross(u)
    function p(P, i, R) {
      const angle = (tau * i) / n
      return P.clone()
        .addScaledVector(u, cos(angle) * R)
        .addScaledVector(v, sin(angle) * R)
        .toArray()
    }
    for (let i = 0; i < n; i++) {
      const s = p(A, i, r),
        t = p(A, i + 1, r),
        w = p(B, i + 1, r2),
        m = p(B, i, r2)
      this.quad(s, t, w, m, c)
      this.tri(t, s, a, c)
      this.tri(m, w, b, c)
    }
  }
  // A profile in the (z, y) plane becomes a single watertight extrusion.
  // Its polygon travels along the top from the front to the back.
  extrusion(left, right, profile, color, backFan = false) {
    const loop = profile.map(([z, y]) => new T.Vector2(z, y))
    if (!T.ShapeUtils.isClockWise(loop)) loop.reverse()
    const point = (x, i) => [x, loop[i].y, loop[i].x]
    const p = (i) => point(left, i),
      q = (i) => point(right, i)
    for (let i = 0; i < loop.length; i++) {
      const j = (i + 1) % loop.length
      this.quad(p(i), p(j), q(j), q(i), color)
    }
    // A monotone stair profile sees its whole outline from the back foot.
    // Fan triangulation avoids precision loss on collinear tread noses.
    if (backFan) {
      const base = loop.length - 1
      for (let i = 0; i < base - 1; i++) {
        this.tri(p(i), p(base), p(i + 1), color)
        this.tri(q(i), q(i + 1), q(base), color)
      }
      return
    }
    for (const [i, j, k] of T.ShapeUtils.triangulateShape(loop, [])) {
      this.tri(p(i), p(j), p(k), color)
      this.tri(q(k), q(j), q(i), color)
    }
  }
  // A continuous tube with parallel-transported frames. A single profile
  // along each bend avoids overlapping end caps on curved stone scrolls.
  tube(points, r, tone, n = 8) {
    if (points.length < 2) return
    const path = points.map((p) => new T.Vector3(...p))
    let u, prev
    path.forEach((p, j) => {
      const d = path[Math.min(j + 1, path.length - 1)]
        .clone()
        .sub(path[Math.max(0, j - 1)])
        .normalize()
      if (!u) u = new T.Vector3(...(Math.abs(d.x) < 0.8 ? [1, 0, 0] : [0, 1, 0]))
      u.addScaledVector(d, -d.dot(u)).normalize()
      const v = d.clone().cross(u)
      const ring = Array.from({ length: n }, (_, i) =>
        p
          .clone()
          .addScaledVector(u, r * cos((i * tau) / n))
          .addScaledVector(v, r * sin((i * tau) / n))
          .toArray()
      )
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n
        if (j) this.quad(prev[i], prev[k], ring[k], ring[i], tone)
        else this.tri(ring[k], ring[i], points[0], tone)
        if (j === path.length - 1) this.tri(ring[i], ring[k], points[j], tone)
      }
      prev = ring
    })
  }
  // Swept band. Polyline coordinates are x,z, with a flat or sloped top.
  band(p, y0, y1, w, c) {
    for (let j = 1; j < p.length; j++) this.bar(p[j - 1], p[j], (y0 + y1) * 0.5, w, y1 - y0, c, 0, 0.002)
  }
  ring(x, z, r, w, y, c, n = 64, rx = 1, rz = 1) {
    for (let i = 0; i < n; i++) {
      const p = (j, R) => [x + sin((j * tau) / n) * R * rx, y, z + cos((j * tau) / n) * R * rz]
      this.quad(p(i, r), p(i + 1, r), p(i + 1, r - w), p(i, r - w), c)
    }
  }
  // One continuous, mitred parapet. Adjacent segments share their end
  // sections and do not place coplanar caps over the inside of a corner.
  border(q, y, w, h, tone) {
    for (const p of [q.p, ...(q.holes || [])]) {
      const edge = p.map(([x, z], j) => {
        const [a, b] = p[(j + 1) % p.length],
          l = Math.hypot(a - x, b - z) || 1
        return [(z - b) / l, (a - x) / l, l]
      })
      const points = p.map(([x, z], i) => {
        const [a, b, l] = edge[(i + p.length - 1) % p.length],
          [c, d, r] = edge[i]
        const span = Math.min(w * 0.5, l * 0.37, r * 0.37) / Math.max(0.38, 1 + a * c + b * d)
        const f = (s, h) => [x + s * span * (a + c), y + h, z + s * span * (b + d)]
        return [f(1, -h / 2), f(1, h / 2), f(-1, h / 2), f(-1, -h / 2)]
      })
      for (let i = 0; i < p.length; i++) {
        const a = points[i],
          b = points[(i + 1) % p.length]
        for (let j = 0; j < 4; j++) {
          const next = (j + 1) % 4
          this.quad(a[j], b[j], b[next], a[next], tone, edge[i][2] / 5, (j % 2 ? w : h) / 5)
        }
      }
    }
  }
  prism(q, y0, y1, tone, top = tone) {
    // Top and bottom are triangulated from either ring orientation.
    // Normalize the side edges too, including inside-out courtyard walls.
    const loop = (p, hole = false) => {
      let area = 0
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        area += p[j][0] * p[i][1] - p[i][0] * p[j][1]
      }
      return area > 0 === hole ? p : p.slice().reverse()
    }
    this.wall({ p: loop(q.p), holes: q.holes?.map((p) => loop(p, true)) }, y0, y1, tone)
    this.poly(q, y1, top)
    if (y0 > 0.2) this.poly(q, y0, tone, 5, true)
  }
}
// Repeating railings, sun shades and mechanical details account for tens
// of thousands of identical prisms. Mesh only the irregular parts of each
// tile and draw boxes with a shared base, per-instance colours and extent.
// Blender uses the full faces and local UVs in Stone instead.
class Fittings extends Stone {
  boxes = []
  box(x, y, z, w, h, d, tone, angle = 0, open = false) {
    if (open || !(w > 0 && h > 0 && d > 0)) return super.box(x, y, z, w, h, d, tone, angle, open)
    this.boxes.push(x, y, z, w, h, d, tone, angle)
  }
  instances(g, m, cast, tag) {
    const a = this.boxes,
      n = a.length / 8
    if (!n || (n < 24 && this.p.length)) {
      for (let i = 0; i < a.length; i += 8)
        super.box(a[i], a[i + 1], a[i + 2], a[i + 3], a[i + 4], a[i + 5], a[i + 6], a[i + 7])
      this.boxes = []
      return
    }
    const o = new T.InstancedMesh(g, m, n)
    const M = new T.Matrix4(),
      c = new T.Color()
    for (let i = 0, j = 0; i < n; i++, j += 8) {
      const w = a[j + 3],
        h = a[j + 4],
        d = a[j + 5],
        u = cos(a[j + 7]),
        v = sin(a[j + 7])
      M.set(w * u, 0, d * v, a[j], 0, h, 0, a[j + 1], -w * v, 0, d * u, a[j + 2], 0, 0, 0, 1)
      o.setMatrixAt(i, M)
      o.setColorAt(i, c.set(a[j + 6]))
    }
    this.boxes = []
    o.name = tag
    o.castShadow = cast
    o.receiveShadow = true
    o.computeBoundingBox()
    o.computeBoundingSphere()
    return o
  }
}
function unitBox() {
  const g = new T.BoxGeometry()
  g.deleteAttribute('uv')
  g.setAttribute(
    'color',
    new T.BufferAttribute(new Uint8Array(g.attributes.position.count * 3).fill(255), 3, true)
  )
  return g
}
// Mesh chunks share materials. The runtime culls by centreline distance to
// bounds, retaining separate near-only balconies and window mullions.
export function workshop(scene, data) {
  const root = new T.Group()
  root.name = '中山大学 · 广州校区东校园'
  scene.add(root)
  const illumination = lights(root)
  let nightfall
  const split = __TEST__ && !!window.editableCampus
  const shared = !split && unitBox()
  let asset = null
  function owner(name) {
    if (split) asset = name
  }
  const groups = new Map(),
    objects = [],
    luminous = [],
    tiles = new Map()
  const materials = {}
  for (const [key, o] of Object.entries({
    masonry: {},
    stone: { map: data.tex.concrete },
    tiles: { map: data.tex.paving },
    glass: { roughness: 0.24, metalness: 0.41, side: T.DoubleSide },
    metal: { metalness: 0.58, roughness: 0.37 },
    paint: { side: T.DoubleSide },
    field: { map: data.tex.grass, side: T.DoubleSide },
    road: { map: data.tex.asphalt },
    glow: {
      roughness: 0.32,
      metalness: 0.16,
      emissive: 0xffc77b,
      emissiveIntensity: 0.025,
      side: T.DoubleSide,
    },
    pool: { color: 0x3f98aa, roughness: 0.11, metalness: 0.29 },
  })) {
    const m = (materials[key] = mat(o))
    m.name = 'SYSU_' + key
  }
  luminous.push([materials.glow, 1.28])
  // Travel with the vertex tint so that individual rooms can remain dark
  // or vary in colour. A constant emissive term would bleach interior props.
  function tinted(name, key, day, night) {
    const m = (materials[name] = materials[key].clone())
    m.name = 'SYSU_' + name
    m.emissive.setHex(0xffffff)
    m.emissiveIntensity = day
    m.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance *= diffuseColor.rgb;'
      )
    }
    m.customProgramCacheKey = () => 'campus-window-tint'
    luminous.push([m, night, day])
    return m
  }
  tinted('litGlass', 'glass', 0.02, 1.63)
  const reading = (materials.reading = materials.glass.clone())
  reading.name = 'SYSU_reading'
  reading.emissive.setHex(0xffdea7)
  luminous.push([reading, 0.419, 0])
  tinted('litStone', 'masonry', 0.018, 0.23)
  tinted('hall', 'masonry', 0.145, 0.434)
  tinted('lamp', 'glow', 0.17, 1.7)
  tinted('ice', 'glass', 0.055, 0.54)

  function group(name) {
    if (!groups.has(name)) {
      const o = new T.Group()
      o.name = name
      root.add(o)
      groups.set(name, o)
    }
    return groups.get(name)
  }
  function put(o, range = 2000) {
    if (!o) return
    const g = o.geometry
    if (!g.boundingBox) g.computeBoundingBox()
    const bounds = (o.isInstancedMesh ? o.boundingBox : g.boundingBox).clone().applyMatrix4(o.matrixWorld)
    o.userData.eastRange = range
    objects.push({ o, bounds, range })
    return o
  }
  function finish(batch, name, key = 'masonry', range = 2200, cast = true, tag = name) {
    const m = typeof key === 'string' ? materials[key] : key
    if (!m) throw Error('missing material ' + key)
    if (!m.userData.carLighting) {
      lightFromCar(m, data)
      m.userData.carLighting = true
    }
    illumination.add(m)
    const parent = group(name)
    const repeat = batch.instances?.(shared, m, cast, tag)
    if (repeat) {
      parent.add(repeat)
      put(repeat, range)
    }
    const o = batch.build(parent, m, cast, true, tag)
    if (o && !split && !m.map && !m.emissiveMap && !m.alphaMap && !m.normalMap && !m.roughnessMap && !m.aoMap)
      o.geometry.deleteAttribute('uv')
    return put(o, range) || repeat
  }
  function batch(type) {
    const m = typeof type === 'string' ? materials[type] : type
    const textured = !m || m.map || m.emissiveMap || m.alphaMap || m.normalMap || m.roughnessMap || m.aoMap
    return !split && !textured ? new Fittings() : new Stone()
  }
  function cell(name, type, x, z, range = 275, size = 150, cast = true) {
    const key = asset
      ? [asset, name, type].join('_')
      : [name, type, Math.floor(x / size), Math.floor(z / size), range].join('_')
    if (!tiles.has(key)) {
      tiles.set(key, { mesh: batch(type), key: asset ? name : key, name: asset || name, type, range, cast })
    }
    return tiles.get(key).mesh
  }
  function flush() {
    for (const { mesh, key, name, type, range, cast } of tiles.values())
      finish(mesh, name, type, range, cast, key)
    tiles.clear()
  }
  const titles = []
  function text(label, x, y, z, w, h, dir = 0, options = {}) {
    titles.push({ asset, label, x, y, z, w, h, dir, ...options })
  }
  function lettering() {
    // Many signs are room numbers or shelf labels well below a metre.
    // Keep the large entrance signs sharp, and leave empty atlas rows out.
    const touch = matchMedia('(pointer:coarse)').matches
    // A single painted label can sit over dozens of classroom doors.
    // Use the exact style, aspect and resolution class as the cache key.
    const size = (t) =>
      split
        ? 512
        : t.w >= 7.2 || t.h >= 1.15 || (t.sub && t.w >= 4)
          ? touch
            ? 384
            : 448
          : t.w < 2.65 && t.h < 0.771 && !t.sub
            ? touch
              ? 176
              : 208
            : touch
              ? 240
              : 288
    const labels = new Map()
    for (const t of titles) {
      const { label, color, sub, border, font, back, widthFactor, w, h } = t
      const key = split
        ? t
        : JSON.stringify([
            label,
            color,
            sub,
            border,
            font,
            back,
            widthFactor,
            size(t),
            Math.round((w / h) * 10000),
          ])
      if (!labels.has(key)) labels.set(key, [])
      labels.get(key).push(t)
    }
    const entries = Array.from(labels.values()).sort((a, b) => size(b[0]) - size(a[0]))
    const colors = ([t]) => !!(t.back || t.border)
    const pages = []
    for (const group of split ? [entries] : [entries.filter((row) => !colors(row)), entries.filter(colors)]) {
      for (let first = 0; first < group.length; first += 64) pages.push(group.slice(first, first + 64))
    }
    for (const [page, copies] of pages.entries()) {
      const mask = !split && !colors(copies[0])
      const i = page * 64
      const rows = copies.map((group) => group[0])
      const slot = size(rows[0])
      const n = split ? 16 : Math.ceil(rows.length / 4),
        scale = slot / 512
      const atlas = canvasTex(slot * 4, (n * slot) / 4, (g) => {
        g.scale(scale, scale)
        rows.forEach((t, j) => {
          const X = (j % 4) * 512,
            Y = Math.floor(j / 4) * 128
          g.save()
          g.translate(X, Y)
          g.beginPath()
          g.rect(0, 0, 512, 128)
          g.clip()
          if (t.back) {
            g.fillStyle = t.back
            g.fillRect(0, 0, 512, 128)
          }
          if (t.border) {
            g.lineWidth = 3
            g.strokeStyle = t.border
            g.strokeRect(8, 8, 496, 112)
          }
          g.translate(256, 64)
          g.fillStyle = t.color || '#f7f0cf'
          g.textAlign = 'center'
          g.textBaseline = 'middle'
          g.font = t.font || '600 78px "PingFang SC",sans-serif'
          const dest = t.widthFactor || 0.9
          // The atlas slot is 4:1. Size glyphs in metres so short signs on
          // a long lintel retain the same proportions as a smaller plaque.
          const aspect = (4 * t.h) / t.w
          const scale = Math.min((504 * dest) / (g.measureText(t.label).width || 1), aspect * 1.08)
          g.scale(scale, 1)
          g.fillText(t.label, 0, t.sub ? -13 : 4)
          g.restore()
          if (t.sub) {
            g.save()
            g.fillStyle = t.color || '#f7f0cf'
            g.font = '500 24px Arial'
            g.textAlign = 'center'
            g.translate(X + 256, Y + 111)
            g.scale(Math.min(450 / (g.measureText(t.sub).width || 1), (4.36 * t.h) / t.w), 1)
            g.fillText(t.sub, 0, 0)
            g.restore()
          }
        })
      })
      // Offset by a few depth-buffer units. A physical 2 mm sign gap
      // alone cannot survive the long far plane of the helicopter camera.
      const tex = mask ? coverageAtlas(atlas) : atlas
      const m = mat({
        map: tex,
        alphaTest: 0.27,
        roughness: 0.76,
        emissiveMap: mask ? null : tex,
        emissive: 0xffffff,
        emissiveIntensity: 0.06,
        polygonOffset: true,
        polygonOffsetFactor: -1.24,
        polygonOffsetUnits: -5,
      })
      if (mask) tintInk(m)
      m.name = 'SYSU_signs_' + i
      luminous.push([m, 0.7])
      const plates = new Map()
      copies.forEach((list, k) => {
        for (const t of list) {
          const group = t.asset || '校园标识'
          if (!plates.has(group)) plates.set(group, new Stone())
          const b = plates.get(group)
          const { x, y, z, w, h, dir } = t
          const point = (u, v) => [x + u * cos(dir), y + v, z - u * sin(dir)]
          b.quad(
            point(-w / 2, -h / 2),
            point(w / 2, -h / 2),
            point(w / 2, h / 2),
            point(-w / 2, h / 2),
            mask ? t.color || '#f7f0cf' : PAINT,
            0.248,
            0.9728 / n,
            (k % 4) * 0.25 + 0.001,
            1 - (1 + Math.floor(k / 4) - 0.0128) / n
          )
        }
      })
      for (const [name, b] of plates) finish(b, name, m, 490, false, '标识图集 ' + (1 + i / 64))
    }
    titles.length = 0
  }
  let lastX = Infinity,
    lastZ = Infinity,
    prior,
    far
  function update(s, policy) {
    const night = s.hour === 2 ? 1 : s.hour === 1 ? 0.33 : 0
    if (night !== prior) {
      nightfall ??= illumination.finish()
      nightfall(night)
      for (const [m, n, a = 0.024] of luminous) m.emissiveIntensity = a + n * night
      prior = night
    }
    const flight = !!s.flight,
      light = policy.economy || policy.pressure > 1
    const scale = (light ? 0.73 : 1) * (flight ? 1.24 : 1)
    if (far === scale && Math.hypot(s.x - lastX, s.z - lastZ) < 6) return
    lastX = s.x
    lastZ = s.z
    far = scale
    const gap = Math.hypot(Math.max(0, -1290 - s.x, s.x - 10), Math.max(0, -4280 - s.z, s.z + 2640))
    root.visible = gap < (flight ? 2300 : 772)
    if (!root.visible) return
    for (const { o, bounds: b, range: r } of objects) {
      const dx = Math.max(0, b.min.x - s.x, s.x - b.max.x),
        dz = Math.max(0, b.min.z - s.z, s.z - b.max.z)
      const dist = r > 1400 ? (flight ? 2250 : 750) : r * scale + (o.visible ? 9 : 0)
      o.visible = dx * dx + dz * dz + Math.max(0, s.alt - b.max.y) ** 2 < dist * dist
    }
  }
  return {
    root,
    materials,
    ...illumination,
    clock: data.weather.clock,
    group,
    owner,
    batch,
    cell,
    finish,
    put,
    flush,
    text,
    lettering,
    luminous,
    update,
    objects,
  }
}
// Brick joints are generated procedurally; no photo pixels go into the map.
export function brickTexture() {
  const rand = random(3971)
  const tex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#baa090'
    g.fillRect(0, 0, w, h)
    for (let j = 0; j < 64; j++)
      for (let i = -1; i < 17; i++) {
        const c = 111 + rand() * 19
        g.fillStyle = 'rgb(' + [c + 50, c - 32, c - 48].join(',') + ')'
        g.fillRect(i * 32 + (j % 2) * 16, j * 8, 31.2, 7.3)
      }
    for (let i = 0; i < 6100; i++) {
      g.fillStyle = rand() > 0.5 ? '#0000000f' : '#fff8d513'
      g.fillRect(rand() * 512, rand() * 512, 1 + rand() * 6, 1.4)
    }
  })
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  return tex
}
