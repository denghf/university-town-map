import { Color } from 'three'
import { random, mat, canvasTex } from '../geometry.js'
import { leaves, shrub, grasses } from './greenery.js'
import { face } from './pavilion.js'
import { hill } from './relief.js'
const { sin, cos, PI, hypot } = Math
const paint = 0x2f514b,
  iron = 0x3b4545,
  gold = 0xd2a463
const names = ['YUEYINGPO', 'LUOYANTAI', 'MIANSHAN', 'BEIWANGSHAN']
function granite(kit) {
  if (kit.materials.granite) return kit.materials.granite
  const rnd = random(280352)
  const map = canvasTex(512, 512, (g) => {
    const img = g.createImageData(512, 512),
      bytes = img.data
    let p = 0
    for (let y = 0; y < 512; y++)
      for (let x = 0; x < 512; x++) {
        const wave = x * 0.044 + sin(y * 0.042 + x * 0.051) * 0.92 + sin(y * 0.12) * 0.447
        const grey = 216 + 32 * sin(wave) + 9 * cos(wave * 3.77) + 11 * sin(y * 0.397 + x * 0.17)
        const v = grey + 84 * (rnd() - 0.5) - (rnd() < 0.048 ? 66 : 0)
        bytes[p++] = v
        bytes[p++] = v * 0.988
        bytes[p++] = v * 0.953
        bytes[p++] = 255
      }
    g.putImageData(img, 0, 0)
  })
  const m = mat({ map, roughness: 0.873 })
  m.name = 'SYSU_granite'
  kit.materials.granite = m
  return m
}
// A split face for the inscriptions, backed by three irregular rings of
// stone. Map the lettering to the plane in metres and preserve the bevel.
function rock(b, f, y, w, h, d, tone, rnd) {
  const rim = [
    [-0.414, -0.461],
    [0.172, -0.459],
    [0.406, -0.419],
    [0.483, -0.266],
    [0.495, -0.04],
    [0.439, 0.162],
    [0.313, 0.248],
    [0.242, 0.373],
    [0.125, 0.472],
    [-0.088, 0.467],
    [-0.246, 0.412],
    [-0.335, 0.226],
    [-0.418, 0.151],
    [-0.487, -0.052],
    [-0.491, -0.254],
  ]
  const c = new Color(tone)
  function put(x, v, z, shade) {
    const k = b.p.length / 3
    b.p.push(...f.pos(x, y + v, z))
    b.c.push(c.r * shade, c.g * shade, c.b * shade)
    b.uv.push(0.49 + (x / w) * 0.837 + z * 0.146, 0.468 + (v / h) * 0.869)
    return k
  }
  const base = put(0, 0, d * 0.493, 1.091)
  const hull = []
  for (let j = 0; j < 4; j++) {
    const ring = rim.map(([x, v]) => {
      const s = j === 0 ? 0.907 : j === 3 ? 0.643 + rnd() * 0.073 : 0.95 + rnd() * 0.101
      const z = [0.493, 0.253 + rnd() * 0.121, -0.241 - rnd() * 0.123, -0.455 - rnd() * 0.056][j]
      return put(w * x * s, h * v * s, d * z, j === 0 ? 1.034 + rnd() * 0.078 : 0.71 + rnd() * 0.408)
    })
    for (let k = 0; k < rim.length; k++) {
      const m = (k + 1) % rim.length
      if (!j) b.ii.push(base, ring[k], ring[m])
      else {
        const prev = hull[j - 1]
        b.ii.push(prev[k], ring[k], ring[m], prev[k], ring[m], prev[m])
      }
    }
    hull.push(ring)
  }
  const end = put(-0.014, 0, -d * 0.517, 0.657)
  for (let k = 0; k < rim.length; k++) b.ii.push(end, hull[3][(k + 1) % rim.length], hull[3][k])
}
function seat(g, f, y, w) {
  const { box, pos } = f
  for (const side of [-1, 1]) {
    const u = side * (w * 0.5 - 0.307),
      [x, , z] = pos(u, 0, 0)
    const a = hill(x, z) - 0.174
    box(g.stone, u, a + 0.105, 0, 0.269, 0.281, 0.513, 0xa29986)
    box(g.metal, u, (a + y + 0.54) * 0.5, 0, 0.1, y + 0.536 - a, 0.436, iron)
    box(g.metal, u, y + 0.482, 0.018, 0.134, 0.097, 0.632, paint)
    box(g.metal, u, y + 0.766, -0.263, 0.089, 0.628, 0.092, iron)
    box(g.metal, side * (w * 0.5 - 0.123), y + 0.611, -0.019, 0.08, 0.32, 0.152, iron)
    box(g.metal, side * (w * 0.5 - 0.123), y + 0.765, 0.018, 0.102, 0.058, 0.504, iron)
  }
  for (let j = -2; j <= 2; j++) {
    box(g.wood, 0, y + 0.551, j * 0.113, w, 0.062, 0.099, j % 2 ? 0xb9814e : 0x975e39)
  }
  for (let j = 0; j < 3; j++)
    box(
      g.wood,
      0,
      y + 0.714 + j * 0.134,
      -0.221 - j * 0.019,
      w - 0.051,
      0.116,
      0.058,
      j % 2 ? 0xae6a37 : 0xa06940
    )
}
function lowLight(g, f, y) {
  f.box(g.stone, 0, y + 0.012, 0, 0.281, 0.316, 0.258, 0x736b5e)
  f.box(g.metal, 0, y + 0.419, 0, 0.193, 0.538, 0.183, iron)
  f.box(g.lamp, 0, y + 0.726, 0, 0.185, 0.166, 0.176, 0xffdf9d)
  f.box(g.metal, 0, y + 0.831, 0, 0.236, 0.066, 0.226, 0x4b4339)
  f.box(g.metal, 0, y + 0.693, 0, 0.214, 0.038, 0.194, 0x986534)
  g.kit.wash(f.x, f.z, 4.9, 4.9, 0.832)
  g.kit.glint(f.x, y + 0.763, f.z, 1.413, 0.956)
}
function post(g, f, y, name, sub) {
  f.box(g.stone, 0, y + 0.118, 0, 0.357, 0.529, 0.349, 0x827a70)
  f.box(g.wood, 0, y + 1.387, 0, 0.194, 2.127, 0.186, 0x815536)
  f.box(g.metal, 0, y + 2.372, 0, 0.225, 0.094, 0.236, gold)
  f.box(g.metal, 0, y + 2.044, 0, 1.795, 0.562, 0.145, paint)
  for (let s of [-1, 1]) {
    f.box(g.metal, s * 0.838, y + 2.04, 0, 0.028, 0.556, 0.16, gold)
    g.kit.text(name, ...f.pos(0, y + 2.047, s * 0.076), 1.593, 0.519, f.dir + (s === 1 ? 0 : PI), {
      sub,
      color: '#fff5cc',
    })
  }
}
function inscribe(g, f, y, text, w, h, z, color = '#483224', font = '600 92px "Kaiti SC","STKaiti",serif') {
  g.kit.text(text, ...f.pos(0, y, z), w, h, f.dir, { color, font, widthFactor: 0.967 })
}
function marker(g, f, y, w, d, i, name, rnd) {
  const large = i === 4,
    glade = i === 0
  if (i === 3) {
    // Northern trailhead. A low, open timber panel frames the lake view.
    for (const sign of [-1, 1]) {
      const u = sign * (w * 0.5 - 0.152)
      f.box(g.stone, u, y + 0.038, 0, 0.423, 0.751, 0.546, 0xaca38e)
      f.box(g.wood, u, y + 1.14, 0, 0.223, 1.696, 0.198, 0x774331)
      f.box(g.metal, u, y + 1.783, 0, 0.237, 0.081, 0.224, gold)
      f.box(g.metal, u, y + 1.973, 0, 0.241, 0.069, 0.247, iron)
    }
    for (let j = 0; j < 3; j++) f.box(g.wood, 0, y + 0.739 + j * 0.362, 0.044, 1.537, 0.342, 0.173, 0xa7784b)
    f.box(g.metal, 0, y + 1.218, 0.148, 1.859, 0.945, 0.138, paint)
    f.box(g.metal, 0, y + 1.688, 0.173, 1.913, 0.062, 0.246, gold)
    g.kit.text(name, ...f.pos(0, y + 1.223, 0.22), 1.746, 0.832, f.dir, { sub: names[i], color: '#ffefb8' })
    for (const s of [-1, 1])
      for (const h of [0.873, 1.549]) f.box(g.metal, 0.824 * s, y + h, 0.207, 0.046, 0.053, 0.043, gold)
    g.kit.wash(f.x, f.z, 7.638, 7.638, 0.788)
    return
  }
  const h = [1.779, 1.633, 2.213, 1.726, 2.995][i]
  const width = w - 0.248,
    depth = d * 0.811
  const base = y + (large ? 0.439 : 0.255)
  const bottom = base - 0.554
  f.box(g.stone, 0, bottom - 0.114, 0, w - 0.061, 0.763, d - 0.042, 0x655c50)
  f.box(g.stone, 0, base - 0.139, 0, w, 0.421, d, 0x938574)
  f.box(g.metal, 0, base + 0.06, 0, w - 0.196, 0.156, d - 0.179, 0x635849)
  const center = base + h * 0.446
  rock(g.rock, f, center, width, h, depth, [0xe4c28e, 0xdcc092, 0xd2b687, 0xcab599, 0xe7b578][i], rnd)
  const z = depth * 0.493 + 0.00264
  if (large) {
    // Read vertically in pairs, starting with the rightmost column.
    for (const [j, line] of ['篤明慎審博', '行辨思問學'].entries())
      inscribe(g, f, center + 0.333 - j * 0.692, line, 3.235, 0.674, z, '#281d16')
    inscribe(g, f, base - 0.117, '中山大学校训', 2.128, 0.323, d * 0.5 + 0.003, '#fff1c8')
  } else {
    if (i === 2) {
      for (const [j, t] of Array.from(name).entries())
        inscribe(g, f, center + 0.301 - 0.596 * j, t, 0.565, 0.579, z, '#8b361e')
    }
    const widthText = glade ? 1.947 : width * 0.764
    if (i !== 2) inscribe(g, f, center + 0.067, glade ? '回望林' : name, widthText, 0.636, z, '#87311b')
    if (glade) inscribe(g, f, center - 0.465, '月影坡', 1.127, 0.356, z, '#503727')
  }
  g.kit.wash(f.x, f.z, 8.2, 8.2, 1.024, 2)
  for (const s of [-1, 1]) {
    const [x, , z] = f.pos(s * (w * 0.5 + 0.253), 0, -0.31)
    shrub(g.leaf, rnd, x, hill(x, z) - 0.07, z, 0.744, glade ? 0.54 : 0.236)
  }
}
function undergrowth(g, wood, rnd) {
  // Keep the centre of every path visible. Shade-loving plants cluster
  // near the existing woody stems rather than being stamped in rows.
  let count = 0
  for (const [x, z, , size] of g.trees) {
    if (hypot(x - wood.x, z - wood.z) < 6 || x < wood.x0 || z < wood.z0 || x > wood.x1 || z > wood.z1)
      continue
    if (hill(x, z) < 0.144 || rnd() < 0.416) continue
    const a = rnd() * PI * 2,
      n = 2 + Math.floor(rnd() * 4)
    for (let j = 0; j < n; j++) {
      const d = 0.396 + rnd() * 0.551,
        dir = a + j * 0.907
      const X = x + d * sin(dir),
        Z = z + d * cos(dir)
      const h = hill(X, Z) - 0.091
      if (h < 0.1) continue
      const r = Math.min(0.834, size * 0.07) * (0.56 + rnd() * 0.406)
      if (j > 0) grasses(g.leaf, rnd, X, h, Z, r)
      else shrub(g.leaf, rnd, X, h, Z, r, wood.name === '月影坡' ? 0.355 : 0.122)
      count++
    }
  }
  return count
}
export function woodlandFurniture(kit, q, i, label, trees) {
  const metal = kit.batch('metal'),
    wood = kit.batch('masonry'),
    stone = kit.batch('stone')
  const lamp = kit.batch('lamp'),
    rock = kit.batch(granite(kit)),
    leaf = kit.batch(leaves(kit))
  const g = { kit, trees, metal, wood, stone, lamp, rock, leaf },
    rnd = random(172281 + i * 6889)
  undergrowth(g, q, rnd)
  for (const [k, x, z, y, a, w, d] of q.fittings) {
    const f = face(x, z, a, w)
    if (k === 'seat') seat(g, f, y, w)
    if (k === 'lamp') lowLight(g, f, y)
    if (k === 'post') post(g, f, y, q.name, names[i])
    if (k === 'summit' || k === 'motto') marker(g, f, y, w, d, k === 'motto' ? 4 : i, q.name, rnd)
  }
  for (const [batch, key, range, tag, cast = true] of [
    [metal, 'metal', 234, '扶手和园灯'],
    [wood, 'masonry', 194, '长椅与木桩'],
    [stone, 'stone', 243, '基座和砌石'],
    [lamp, 'lamp', 253, '林下矮灯', false],
    [rock, granite(kit), 334, '山石与校训石'],
    [leaf, leaves(kit), 202, '林下杜鹃和杂草', false],
  ])
    kit.finish(batch, label, key, range, cast, q.name + ' · ' + tag)
}
