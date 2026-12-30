// GDUT image archive 1838 / 1836. The main building mesh supplies the slabs,
// four horizontal rails and piers. Use the same winding, bay counts and
// elevations for the recessed window units. Nothing changes collision data.
import * as T from 'three'
import { districtStream } from './world/districtStream.js'
import { Batch, mat, canvasTex, random, staticExterior } from './geometry.js'
const { PI, abs, cos, sin, hypot, round, max, floor } = Math
const ink = 0x354548,
  ivory = 0xd7d3c4,
  pale = 0xc1c5ba,
  metal = 0x82918d
const rect = (g, c, x, y, w, h) => {
  g.fillStyle = c
  g.fillRect(x, y, w, h)
}
function grad(g, x, y, X, Y, ...colors) {
  const m = g.createLinearGradient(x, y, X, Y)
  colors.forEach((c, i) => m.addColorStop(i / (colors.length - 1), c))
  return m
}
function line(g, c, w, ...p) {
  g.beginPath()
  g.moveTo(p[0], p[1])
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.strokeStyle = c
  g.lineWidth = w
  g.stroke()
}
// Replace the flat painted shirts and compressors on the existing dorm walls
// once. Up to ten levels of the staff flats fit above a separate lobby row.
function residence(scene) {
  const walls = scene.children.filter((o) => o.material?.name === 'GDUT window')
  const dorm = walls.find((o) =>
    o.geometry.attributes.position.array.some((v, i) => i % 3 === 1 && abs(v - 3.65) < 0.001)
  )?.material
  if (!dorm) return
  const rnd = random(843792)
  const map = canvasTex(768, 1536, (g) => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 12; j++) {
        g.save()
        g.translate(i * 192, j * 128)
        g.scale(0.75, 0.5)
        const hall = j === 0
        rect(g, hall ? '#b8b6a6' : '#ccaf9d', 0, 0, 256, 256)
        for (let k = 1; k < 16; k++) rect(g, '#43392912', 0, 16 * k, 256, 0.95)
        const lit = rnd() < 0.086
        function window(x, y, w, h, panes) {
          const s = w / panes
          rect(g, '#78736b', x - 4, y - 3, w + 9, h + 8)
          rect(g, '#19282a', x - 2, y - 2, w + 4, h + 4)
          for (let a = 0; a < panes; a++) {
            const u = x + a * s,
              shade = rnd(),
              open = rnd() < 0.19
            const paint = open
              ? '#162528'
              : grad(
                  g,
                  0,
                  y,
                  0,
                  y + h,
                  lit ? '#efd293' : '#617e82',
                  lit ? '#bf956a' : '#41555b',
                  lit ? '#9b6d53' : '#243437'
                )
            rect(g, paint, u + 1, y + 2, s - 3, h - 5)
            if (shade < 0.44 && !open) {
              const stop = (0.2 + rnd() * 0.77) * s
              for (let k = 0; k < stop; k += 1.35) {
                const opacity = 0.39 + 0.16 * cos(0.74 * k) + rnd() * 0.05
                rect(
                  g,
                  'rgba(' + (i % 2 ? '209,204,178,' : '134,175,180,') + opacity + ')',
                  u + k + 1,
                  y + 37,
                  1.6,
                  h - 40
                )
              }
            }
            if (open) {
              rect(g, '#405559', u + 6, y + 8, s * 0.68, h - 29)
              rect(g, '#243637', u + 7, y + 10, s * 0.64, h - 32)
            }
            rect(g, '#91a5a2', u, y, 1.1, h)
            rect(g, '#1c3337', u, y + 33, s, 4)
            rect(g, '#8b9b97', u, y + 33, s, 1.1)
            if (!hall && a === 0 && panes === 1) {
              rect(g, '#33484a', u, y + h * 0.69, s, h * 0.31)
              rect(g, '#ded1b4', u + s - 8, 149, 2.8, 12)
            }
          }
        }
        if (hall) window(16, 36, 224, 173, 4)
        else {
          window(17, 37, 61, 202, 1)
          window(87, 37, 145, 133, 3)
          rect(g, '#595750', 84, 171, 152, 4)
          rect(g, '#d3bfab', 84, 171, 152, 1.8)
          rect(g, '#845347', 11, 29, 23, 6)
          for (let k = 0; k < 4; k++) rect(g, '#ead4af', 14 + k * 4, 30, 2, 3)
        }
        for (let t = 0; t < 25; t++) rect(g, '#1718100b', rnd() * 256, 175, rnd() * 2, rnd() * 45)
        rect(g, grad(g, 0, 0, 0, 256, '#121b1ebf', '#141f2130', '#1619180b', '#080b0866'), 0, 0, 256, 256)
        rect(g, grad(g, 0, 0, 256, 0, '#211c1855', '#191b1706', '#191b1707', '#211c1863'), 0, 0, 256, 256)
        g.restore()
      }
  })
  map.wrapS = T.RepeatWrapping
  for (const o of walls)
    if (o.material === dorm) {
      const { uv, color } = o.geometry.attributes
      for (let j = 0; j < uv.count; j++) uv.setY(j, (color.getX(j) < 0.8 ? 11 / 12 : 0) + uv.getY(j) / 3)
      uv.needsUpdate = true
    }
  dorm.map.dispose()
  dorm.map = map
  dorm.roughness = 0.56
  dorm.metalness = 0.19
  dorm.needsUpdate = true
}
function atlas() {
  const rnd = random(53)
  return canvasTex(1024, 1024, (g) => {
    // Vary the fabric grain, weight, collar, shoulder slope and natural folds.
    for (let i = 0; i < 4; i++) {
      g.save()
      g.translate((i % 2) * 256, floor(i / 2) * 256)
      line(g, '#bbb3a0', 4, 125, 8, 136, 9, 137, 16, 126, 27, 126, 34, 47, 66, 204, 66, 126, 34)
      const p = new Path2D(
        [
          'M91 42 Q126 74 164 42L209 56L245 112L206 132L192 107L199 230Q143 248 65 237L67 106L51 135L12 111L41 62Z',
          'M43 49 Q130 39 215 49 L204 247 L115 235 L49 241Z',
          'M53 50L212 50L207 233L151 243L129 103L107 236L48 244Z',
          'M75 44Q135 33 186 45L213 59L245 213L218 219L179 110L195 236L60 235L69 110L36 221L8 207L36 62Z',
        ][i]
      )
      g.clip(p)
      rect(g, '#bcbaba', 0, 0, 256, 256)
      for (let k = 0; k < 250; k++) {
        const low = sin(k * 0.101 + i) + 0.76 * cos(k * 0.25) + 0.2 * sin(k * 2.28)
        line(
          g,
          low > 0 ? 'rgba(255,255,248,' + low * 0.37 + ')' : 'rgba(20,17,18,' + -low * 0.23 + ')',
          1.7,
          k,
          39,
          k + 4 * cos(k * 0.108),
          141,
          k + 5 * sin(k * 0.143),
          251
        )
      }
      rect(g, grad(g, 0, 43, 0, 255, '#23201c78', '#fffaeb03', '#fffdf522', '#16181a21'), 0, 0, 256, 256)
      for (let j = 0; j < 160; j++) rect(g, '#1a16131b', rnd() * 256, rnd() * 256, 2, 1)
      if (!i) line(g, '#535659', 4, 88, 41, 106, 61, 127, 67, 147, 62, 166, 42)
      if (i === 3) line(g, '#ebe3d5', 3, 128, 40, 128, 230)
      if (i === 1) for (let y of [65, 72, 209, 218]) rect(g, '#ecebd6', 0, y, 256, 3)
      g.restore()
    }
    // A condenser grille, stamped side vents and a weathered slatted screen.
    g.save()
    g.translate(512, 0)
    rect(g, grad(g, 0, 0, 0, 192, '#f6f4e5', '#d8d9ce', '#b6b6aa'), 0, 0, 256, 192)
    const disk = (r, c) => {
      g.beginPath()
      g.arc(99, 96, r, 0, PI * 2)
      g.fillStyle = c
      g.fill()
    }
    disk(91, '#f2eee4')
    disk(88, '#6e7772')
    disk(85, '#263334')
    g.save()
    g.translate(99, 96)
    for (let j = 0; j < 5; j++) {
      g.rotate((2 * PI) / 5)
      g.fillStyle = '#4b5353'
      g.beginPath()
      g.moveTo(0, 0)
      g.bezierCurveTo(-73, 31, -45, 90, 4, 76)
      g.lineTo(14, 41)
      g.fill()
    }
    for (let j = 0; j < 10; j++) {
      g.rotate(PI / 5)
      line(g, '#a6a9a1', 2, 0, 0, 0, 86)
    }
    for (let r = 15; r < 87; r += 6) {
      g.beginPath()
      g.arc(0, 0, r, 0, 2 * PI)
      g.strokeStyle = '#adb2ab'
      g.lineWidth = 1.6
      g.stroke()
    }
    g.restore()
    disk(18, '#b8bcb4')
    rect(g, '#7a8380', 197, 0, 2, 192)
    rect(g, '#526b79', 207, 18, 38, 16)
    rect(g, '#c25333', 206, 132, 26, 7)
    for (let y = 146; y < 180; y += 5) rect(g, '#9ba39d', 206, y, 34, 2)
    rect(g, '#445355', 256, 0, 256, 256)
    for (let y = 3; y < 254; y += 8) {
      rect(g, '#596767', 256, y, 256, 4)
      rect(g, '#98a09a', 256, y, 256, 1)
    }
    rect(g, '#ffffff', 10, 199, 212, 49)
    g.restore()
    // Steel classroom door and ventilation grille, seen behind the outdoor rail.
    rect(g, '#314849', 772, 262, 246, 244)
    rect(g, '#839b95', 776, 266, 238, 236)
    rect(g, grad(g, 0, 270, 0, 497, '#526c6c', '#3e5553', '#5b7170'), 780, 270, 230, 228)
    for (let x of [789, 904]) {
      rect(g, '#88a4a1', x, 276, 96, 96)
      rect(g, '#213b3f', x + 3, 278, 90, 92)
      for (let t = 0; t < 14; t++) rect(g, '#28403f', x, 438 + t * 3, 96, 1.5)
    }
    rect(g, '#344547', 891, 270, 5, 228)
    rect(g, '#abb6af', 897, 270, 1.5, 228)
    for (let x of [879, 908]) rect(g, '#c7cdbd', x, 379, 5, 29)
    // Low-contrast vestibule seen through the original metal-framed door.
    rect(g, grad(g, 0, 512, 0, 1024, '#173031', '#3e5150', '#233539', '#61716a'), 0, 512, 1024, 512)
    for (let side of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        const w = 485 / (1 + j * 0.52),
          x = 512 + w * side,
          y = 835 - w * 0.56
        rect(g, '#0f2629', x - w * 0.046, y, w * 0.12, w * 0.83)
        rect(g, '#8e9e9944', x - w * 0.01, y, w * 0.075, w * 0.82)
        rect(g, '#edd9ab', 512 + w * 0.38 * side - w * 0.053, y + 18, 0.11 * w, 0.015 * w)
        line(g, '#b1bfb938', 2, 512, 829, x, 1024)
      }
    }
    rect(g, '#172929', 420, 798, 183, 63)
    for (let x = 430; x < 579; x += 30) rect(g, '#bfdbc7', x, 807, 27, 43)
    for (let j = 0; j < 19; j++) {
      const x = rnd() * 1050
      line(g, '#dae9dd20', rnd() * 28, x, 512, x - 216, 1024)
    }
    rect(g, grad(g, 0, 510, 0, 1024, '#162627db', '#6a989331', '#10282f52', '#172a2ed2'), 0, 512, 1024, 512)
    for (let x of [288, 736]) {
      rect(g, '#d9e0ca', x - 15, 719, 30, 31)
      rect(g, '#254646', x - 13, 721, 26, 27)
      g.textAlign = 'center'
      g.font = 'bold 21px sans-serif'
      g.fillStyle = '#fff6d8'
      g.fillText('拉', x, 742)
    }
    // White-backed notices and card terminal.
    rect(g, '#dedace', 514, 258, 252, 252)
    rect(g, '#225957', 523, 268, 234, 50)
    g.fillStyle = '#f8faee'
    g.font = 'bold 28px sans-serif'
    g.fillText('出 入 提 示', 640, 304)
    for (let j = 0; j < 4; j++) {
      rect(g, '#256a62', 531, 335 + j * 40, 23, 23)
      for (let t = 0; t < 2; t++) rect(g, '#647075', 565, 338 + j * 40 + t * 10, 173 - rnd() * 37, 4)
    }
  })
}
// Solid parts share an unprinted area of the atlas, to keep fan blades,
// hardware, cloth and trim in one material without per-instance UV buffers.
function piece() {
  const b = new Batch()
  b.square = (a, d, e, f, c = ivory, x = 550, y = 212, w = 37, h = 24) =>
    Batch.prototype.quad.call(b, a, d, e, f, c, w / 1024, h / 1024, x / 1024, 1 - (y + h) / 1024)
  b.quad = (a, d, e, f, c) => b.square(a, d, e, f, c)
  b.face = (x, y, z, w, h, c, ...r) =>
    b.square([x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z], c, ...r)
  // Without the hidden wall face. Return corners project in front of the
  // receiving wall and catch different skylight from the window recess.
  b.trim = (x, y, w, h, z, c, base = 0, all = false) => {
    b.face(x, y, z, w, h, c)
    if (all || h > w)
      for (let u of [x, x + w]) b.square([u, y, base], [u, y, z], [u, y + h, z], [u, y + h, base], c)
    if (all || w > h)
      for (let v of [y, y + h]) b.square([x, v, base], [x + w, v, base], [x + w, v, z], [x, v, z], c)
  }
  return b
}
function bay(dorm) {
  const b = piece()
  const x = dorm ? -0.164 : -0.446,
    w = dorm ? 0.573 : 0.892
  // Sills, transom and returns follow the glass area of the bay canvas.
  b.trim(x - 0.011, 0.306, w + 0.022, 0.032, 0.147, pale)
  b.trim(x - 0.011, 0.855, w + 0.022, 0.036, 0.19, ivory)
  for (const u of [x - 0.011, x + w]) b.trim(u, 0.335, 0.012, 0.524, 0.081, metal)
  b.face(x, 0.725, 0.023, w, 0.008, 0x889892)
  // A drain line and socket straps adjacent to the exposed porch column.
  const a = dorm ? -0.425 : 0.438
  b.trim(a - 0.012, 0, 0.024, 1, 0.638, 0xa7a99d, 0.518)
  for (const y of [0.28, 0.81]) b.face(a - 0.015, y, 0.642, 0.03, 0.019, 0x666e68)
  if (dorm) {
    // Shared boundary fins break the long undifferentiated horizontal banks.
    b.trim(-0.526, 0.055, 0.052, 0.887, 1.045, 0xd2b3a1, 0.5)
    b.face(-0.46, 0.808, 0.814, 0.92, 0.011, 0x9b9987)
    for (let u of [-0.448, 0.444]) b.face(u, 0.813, 0.814, 0.005, 0.133, 0x878573)
  } else {
    b.trim(-0.47, 0.89, 0.94, 0.061, 0.59, 0xc5b58d)
    b.face(-0.5, 0.038, 1.144, 1, 0.009, 0x68593b)
    b.face(-0.5, 0.3, 1.072, 1, 0.012, 0x566c61)
    b.trim(-0.495, 0.11, 0.027, 0.835, 0.87, 0xcdbd9e, 0.46)
  }
  return b
}
function condenser() {
  const b = piece()
  // In metres, origin on the mounting wall under the compressor.
  b.trim(-0.45, -0.01, 0.9, 0.065, 0.45, metal, 0)
  b.trim(-0.414, 0.055, 0.828, 0.59, 0.413, ivory, 0.036, true)
  for (let i of [-0.3, 0.3]) {
    b.face(i - 0.025, -0.176, 0.061, 0.05, 0.178, metal)
    b.square(
      [i - 0.026, -0.159, 0.06],
      [i + 0.026, -0.159, 0.06],
      [i + 0.026, 0.008, 0.324],
      [i - 0.026, 0.008, 0.324],
      metal
    )
  }
  b.face(-0.411, 0.087, 0.415, 0.822, 0.555, 0xffffff, 515, 3, 250, 186)
  b.square(
    [0.417, 0.098, 0.392],
    [0.417, 0.098, 0.118],
    [0.417, 0.588, 0.118],
    [0.417, 0.588, 0.392],
    0xb7c0b9,
    788,
    6,
    200,
    239
  )
  return b
}
function utility() {
  const b = piece()
  b.trim(-0.436, 0.093, 0.875, 0.83, 0.599, 0x9aa19b, 0, true)
  b.face(-0.41, 0.105, 0.605, 0.821, 0.8, 0xf1ede9, 775, 4, 240, 248)
  b.trim(-0.009, 0.103, 0.018, 0.811, 0.634, 0x485652, 0.583)
  return b
}
function cloth(i) {
  const b = piece(),
    x = (i % 2) * 256,
    y = floor(i / 2) * 256
  // A bowed hem. The four contacts share a rail at y=0 in local coordinates.
  const pt = (u, v) => [u - 0.5, -v, 0.082 * sin(u * PI) * v + 0.046 * sin(u * 3 * PI) * v]
  for (let j = 0; j < 4; j++) {
    const u = j * 0.25,
      v = u + 0.25
    b.square(pt(u, 1), pt(v, 1), pt(v, 0), pt(u, 0), 0xffffff, x + 64 * j, y + 8, 64, 244)
  }
  return b
}
// Portal glass is behind the handles and aluminium frame. The existing door
// coordinates in access.js are 1.65 m in front of the nearest ground wall.
function entries(scene, doors, map, solid, world) {
  const b = piece(),
    aprons = new Batch(),
    slices = []
  const panels = world.children.filter((o) => o.userData.range === 72 && o.geometry?.type === 'PlaneGeometry')
  const plaques = world.children.filter(
    (o) => o.userData.range === 105 && o.geometry?.parameters?.height === 1.22
  )
  const paving = world.getObjectByName('铺装')?.material
  for (let { kind, x, z, y, nx, nz } of doors) {
    if (kind === 'library' || y || !['dorm', 'classroom', 'canteen'].includes(kind)) continue
    const here = piece(),
      begin = b.ii.length,
      firstTile = aprons.ii.length
    const board = panels.find((o) => hypot(o.position.x - x, o.position.z - z) < 0.34)
    const width = board?.geometry.parameters.width || 3.67
    for (const o of plaques) {
      // A larger duplicate plaque sometimes intersects the same entrance sign.
      if (hypot(o.position.x - x, o.position.z - z) < width * 0.5 + 0.6) o.material.visible = false
    }
    const side = width / 2 - 0.035
    here.face(-side, 0.04, 0.387, side - 1.268, 2.94, 0xb3c7c3, 8, 530, 159, 470)
    here.face(1.268, 0.04, 0.387, side - 1.268, 2.94, 0xb3c7c3, 856, 530, 159, 470)
    // The original sidewalk remains visible above this low approach tile. It can
    // only show through the lawn, never through road surfaces or tactile strips.
    if (paving) {
      const step = (u, d) => [x + u * nz + d * nx, z - u * nx + d * nz]
      let len = 0
      outer: for (let t = 0.2; t <= 5.01; t += 0.4) {
        for (const u of [-1.19, 0, 1.19]) if (solid.at(...step(u, t), 0.29)) break outer
        len = t
      }
      if (len > 0) {
        const a = step(0, -1.34),
          e = step(0, len)
        aprons.bar(a, e, -0.006, 2.72, 0.059, new T.Color(1.44, 1.47, 1.49))
      }
    }
    here.face(-1.272, 0.091, 0.382, 2.544, 2.871, 0xe8f2f3, 4, 518, 1016, 500)
    here.trim(1.377, 1.296, 0.365, 0.39, 0.406, pale, 0.32)
    here.face(1.386, 1.307, 0.411, 0.347, 0.371, 0xffffff, 518, 261, 244, 245)
    here.trim(-1.54, 1.16, 0.133, 0.24, 0.472, ink, 0.324)
    here.face(-1.523, 1.295, 0.475, 0.098, 0.084, 0x588688)
    here.face(-1.514, 1.26, 0.475, 0.082, 0.012, 0xc6da9c)
    for (const u of [-0.235, 0.235]) here.face(u - 0.031, 1.17, 0.415, 0.062, 0.244, 0xe9cf85)
    here.trim(-1.253, 0.105, 2.506, 0.115, 0.397, metal, 0.345)
    // Keep the head clear of the nameplate, including on narrower entrances.
    here.trim(-1.34, 2.858, 2.68, 0.066, 0.438, pale, 0.341)
    for (let j = 0; j < here.p.length; j += 3) {
      const u = here.p[j],
        dep = here.p[j + 2] - 1.65
      b.p.push(x + u * nz + dep * nx, here.p[j + 1] + 0.065, z - u * nx + dep * nz)
    }
    const first = b.c.length / 3
    b.c.push(...here.c)
    b.uv.push(...here.uv)
    for (let i of here.ii) b.ii.push(i + first)
    slices.push({ x, z, begin, end: b.ii.length, firstTile, lastTile: aprons.ii.length })
  }
  const m = mat({ name: 'GDUT portal', side: T.DoubleSide, map, roughness: 0.33, metalness: 0.25 })
  const mesh = b.build(scene, m, false, true, '门廊细节')
  if (!mesh) return
  const pavement = aprons.build(scene, paving, false, true, '门前铺地')
  const sources = [mesh, pavement].filter(Boolean).map((o) => {
    o.layers.set(1)
    const index = o.geometry.index
    index.setUsage(T.DynamicDrawUsage)
    return { o, index, full: index.array.slice() }
  })
  return (x, z, range) => {
    for (let { o, index, full } of sources) {
      let n = 0
      for (const s of slices)
        if ((s.x - x) ** 2 + (s.z - z) ** 2 < range * range) {
          const a = o === mesh ? s.begin : s.firstTile,
            e = o === mesh ? s.end : s.lastTile
          index.array.set(full.subarray(a, e), n)
          n += e - a
        }
      o.visible = n > 0
      o.geometry.setDrawRange(0, n)
      index.clearUpdateRanges()
      if (n) {
        index.addUpdateRange(0, n)
        index.needsUpdate = true
      }
    }
  }
}
export function facadeDetail(scene, d, solid, doors = [], emit) {
  residence(scene)
  const map = atlas(),
    root = new T.Group(),
    groups = [],
    cells = districtStream(32, expand),
    matrix = new T.Matrix4(),
    color = new T.Color()
  const surface = mat({ map, side: T.DoubleSide, roughness: 0.72, alphaTest: 0.44 })
  root.name = '建筑近景'
  scene.add(root)
  const lobby = entries(root, doors, map, solid, scene)
  function stream(name, b, capacity) {
    const geometry = b.build(new T.Group(), surface, false, true).geometry
    const mesh = new T.InstancedMesh(geometry, surface, capacity)
    mesh.name = name
    mesh.receiveShadow = true
    mesh.frustumCulled = false
    mesh.layers.set(1)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.setColorAt(0, color)
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    mesh.count = 0
    root.add(mesh)
    const layer = { capacity, mesh, id: groups.length }
    groups.push(layer)
    return layer
  }
  const door = piece()
  door.trim(-0.475, 0.046, 0.384, 0.665, 0.179, 0xc5b79e, 0, true)
  door.face(-0.459, 0.059, 0.186, 0.35, 0.637, 0xe5e5df, 774, 264, 241, 240)
  door.trim(-0.483, 0.702, 0.4, 0.034, 0.285, 0x938573)
  const entry = stream('课室外门', door, 104)
  const wing = stream('教学楼挑廊', bay(false), 450)
  const room = stream('宿舍阳台', bay(true), 480)
  const fan = stream('空调外机', condenser(), 380)
  const grille = stream('竖向百叶', utility(), 132)
  const clothes = [0, 1, 2, 3].map((i) => stream('晾衣' + i, cloth(i), 228))
  const rnd = random(472066),
    paints = [
      0xf2eee5, 0x7299ae, 0xf1e8de, 0x556275, 0xa54b39, 0xc4b4a6, 0x464455, 0x395463, 0x9ca5a2, 0xc1d6dd,
      0xbfa29c, 0xcecca6, 0xb0baba,
    ]
  const points = []
  for (const { name, type, p, levels } of d.buildings) {
    const dorm = type === 'dormitory' || /公寓/.test(name),
      study = /^教学/.test(name)
    if ((!dorm && !study) || levels < 2) continue
    const y0 = dorm ? 3.65 : 5.2,
      h = (levels * (dorm ? 3.28 : 4.25) + (dorm ? 0.75 : 1.4) - y0) / (levels - 1)
    let area = 0
    for (let j = 0, k = p.length - 1; j < p.length; k = j++) area += p[k][0] * p[j][1] - p[j][0] * p[k][1]
    const v = area < 0 ? p : p.slice().reverse()
    for (let j = 0; j < v.length; j++) {
      const a = v[j],
        e = v[(j + 1) % v.length],
        dx = e[0] - a[0],
        dz = e[1] - a[1],
        l = hypot(dx, dz)
      if (l < 5.9) continue
      const ux = dx / l,
        uz = dz / l,
        n = max(1, round(l / (dorm ? 3.86 : 4.25))),
        w = l / n
      // A straight gallery has the same elevation for its entire run. Leave
      // narrow returns and the corner bays of each split wing free of laundry.
      for (let k = 0; k < n; k++) {
        const x = a[0] + ux * w * (k + 0.5),
          z = a[1] + uz * w * (k + 0.5)
        const balcony = dorm && abs(ux) > 0.72 && k > 0 && k < n - 1 && n > 4
        const screen = balcony && k % 4 === 3
        const pt = {
          x,
          z,
          ux,
          uz,
          w,
          h,
          y0,
          floors: levels - 1,
          dorm,
          balcony,
          screen,
          // The perimeter gallery of Teaching 6 is documented to the east,
          // continuing north on levels two and three, south on level three.
          teachingEntry: k % 3 === 1,
          east6: name === '教学六号楼',
          seed: floor(rnd() * 65536),
          ink: dorm
            ? name[0] === '东'
              ? 0xfff5e9
              : 0xebe9ee
            : /教学[三四]/.test(name)
              ? 0xcce7d9
              : 0xf8f2df,
        }
        if (staticExterior) points.push(pt)
        else cells.add(x, z, pt)
      }
    }
  }
  // Compile a bay's repeated detail once per visit instead of rebuilding
  // the trim, laundry, colour conversions and transforms on every update.
  // [batch index, 16 matrix elements, linear RGB] per piece. The building
  // shell and its window atlas stay visible while the cache is populated.
  const scratch = []
  function expand(rows) {
    const spans = []
    scratch.length = 0
    let P, y
    function place(layer, u, v, depth, sx, sy, tint) {
      const { x, z, ux, uz } = P
      matrix.set(
        ux * sx,
        0,
        -uz,
        x + ux * u - uz * depth,
        0,
        sy,
        0,
        y + v,
        uz * sx,
        0,
        ux,
        z + uz * u + ux * depth,
        0,
        0,
        0,
        1
      )
      if (staticExterior) return emit(layer.mesh, matrix, color.setHex(tint))
      const offset = scratch.length
      scratch.push(layer.id)
      matrix.toArray(scratch, offset + 1)
      color.setHex(tint).toArray(scratch, offset + 17)
    }
    for (P of rows) {
      const { x, z, dorm, w, h, y0, seed, ux, uz } = P
      const offsets = new Uint32Array(P.floors + 1)
      spans.push({ x, z, ux, uz, h, y0, offsets, r2: 0 })
      for (let level = 0; level < P.floors; level++) {
        offsets[level] = scratch.length
        y = y0 + level * h
        const seed0 = (Math.imul(seed, 937) + Math.imul(level, 8081)) >>> 0
        if (P.screen) {
          place(grille, 0, 0, 0, w, h, 0xebe9e5)
          continue
        }
        const gallery = !P.east6 || uz < -0.7 || ux < -0.7 || (ux > 0.7 && level === 1)
        if (gallery) place(dorm ? room : wing, 0, 0, 0, w, h, P.ink)
        if (!dorm) {
          if (gallery && P.teachingEntry) place(entry, 0, 0, 0, w, h, P.ink)
          if ((!gallery || ux > 0.7) && seed0 % 5 === 0) place(fan, w * 0.317, 0.27, 0, 1, 1, 0xe4ddca)
          continue
        }
        if (!P.balcony) continue
        if (seed0 % 11) place(fan, w * 0.318, h * 0.384, 0, 1, 1, seed0 % 7 ? 0xf4f0e3 : 0xc4b8a5)
        const num = seed0 % 7 < 2 ? 0 : 1 + ((seed0 >> 4) % 3)
        for (let u = 0; u < num; u++) {
          let code = Math.imul(seed0 + u * 103, 13107199) >>> 0
          const type = (code >>> 13) % 4,
            tint = paints[(code >>> 4) % paints.length]
          place(
            clothes[type],
            w * (-0.255 + 0.16 * u),
            h * 0.813,
            0.814,
            0.49 + (code % 16) * 0.005,
            0.64 + (type === 2 ? 0.23 : 0) + ((code >>> 8) % 21) * 0.008,
            tint
          )
        }
      }
      offsets[P.floors] = scratch.length
    }
    const data = new Float32Array(scratch)
    for (const span of spans) span.data = data
    scratch.length = 0
    return spans
  }
  // Emit every bay once in source order, without LOD, cell prefetch or
  // instance pool limits. The importer stores transforms as editable points.
  if (staticExterior) {
    expand(points)
    for (const group of groups) group.mesh.removeFromParent()
    return
  }
  let X = Infinity,
    Z = Infinity,
    Y = Infinity,
    previous = 0
  function update(st, dt, low, quality = 'auto', snap = false) {
    const { x, z, alt: eye = 0, flight, cam, walking } = st
    const range = low ? 29 : quality === 'ultra' ? 66 : quality === 'high' ? 56 : 45
    const limit = low ? 25 : quality === 'ultra' ? 54 : quality === 'high' ? 46 : 39
    root.visible = eye < range + 11 && !(cam === 3 && !walking && !flight)
    if (!root.visible) {
      points.length = 0
      cells.clear()
      return
    }
    if (
      !cells.update(st, x, z, range, snap) &&
      (X - x) ** 2 + (Z - z) ** 2 < 7 &&
      abs(Y - eye) < 3 &&
      previous === range
    )
      return
    X = x
    Z = z
    Y = eye
    previous = range
    lobby?.(x, z, range + 5)
    for (const g of groups) g.mesh.count = 0
    points.length = 0
    for (const cell of cells.visible)
      for (const p of cell) {
        const dx = x - p.x,
          dz = z - p.z,
          r2 = dx * dx + dz * dz
        if (r2 > range * range || -dx * p.uz + dz * p.ux < -9) continue
        p.r2 = r2
        points.push(p)
      }
    if (points.length > 54) points.sort((a, b) => a.r2 - b.r2)
    for (const p of points) {
      const { offsets, data } = p
      for (let k = 0; k + 1 < offsets.length; k++) {
        const r2 = p.r2 + (p.y0 + (k + 0.5) * p.h - eye - 2) ** 2
        if (r2 > range * range) continue
        for (let j = offsets[k]; j < offsets[k + 1]; j += 20) {
          const layer = groups[data[j]]
          if (r2 > limit * limit && layer !== room && layer !== wing && layer !== grille) break
          const { mesh, capacity } = layer
          if (mesh.count === capacity) continue
          mesh.setMatrixAt(mesh.count, matrix.fromArray(data, j + 1))
          mesh.setColorAt(mesh.count++, color.fromArray(data, j + 17))
        }
      }
    }
    for (let { mesh } of groups) {
      mesh.visible = mesh.count > 0
      if (!mesh.visible) continue
      for (const attr of [mesh.instanceMatrix, mesh.instanceColor]) {
        attr.clearUpdateRanges()
        attr.addUpdateRange(0, attr.itemSize * mesh.count)
        attr.needsUpdate = true
      }
    }
  }
  return { update, stats: cells.stats }
}
