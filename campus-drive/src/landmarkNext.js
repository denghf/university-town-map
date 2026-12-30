// University Town engineering halls. The western column halls are part of
// the footprint, not an extension into the lake. See art/landmark-next.md.
import * as T from 'three'
import { Batch, canvasTex, mat, random, staticExterior } from './geometry.js'
const { abs, min, max, round, PI, sin, cos } = Math
const beam = 0xdedac9,
  fascia = 0xeae7d9,
  silver = 0xb8bfbb,
  rail = 0x666f70

function elevations() {
  const rng = random(6901)
  const texture = canvasTex(1024, 512, (g) => {
    const rect = (x, y, w, h, c) => {
      g.fillStyle = c
      g.fillRect(x, y, w, h)
    }
    const gradient = (x, y, w, h, ...colors) => {
      const shade = g.createLinearGradient(0, y, 0, y + h)
      colors.forEach((c, i) => shade.addColorStop(i / (colors.length - 1), c))
      rect(x, y, w, h, shade)
    }
    for (let j = 0; j < 8; j++) {
      g.save()
      g.translate((j % 4) * 256, (j >> 2) * 256)
      gradient(0, 0, 256, 256, '#7f5441', '#be8060', '#d39775', '#d99b70', '#765a47')
      rect(8, 31, 240, 163, '#473f39')
      for (let i = 0; i < 5; i++) {
        const x = 11 + i * 47,
          blind = rng()
        gradient(x, 35, 45, 154, '#5c7279', '#8aa0a6', '#53666a', '#445656', '#273638')
        if (blind < 0.58) {
          const height = 14 + blind * 188
          gradient(x, 36, 45, height, '#767972', '#bec3b1', '#a8ada6')
          for (let y = 39; y < 34 + height; y += 4) rect(x, y, 45, 0.8, '#18232c31')
          rect(x, 35 + height, 45, 2, '#3c4c4b')
        } else {
          rect(x + 6, 49, 33, 2, '#eddcb6a0')
          rect(x + 21, 94, 18, 1, '#f4e5bb5c')
          if (blind > 0.76) rect(x, 123, 33, 65, '#18212761')
        }
        rect(x, 35, 2, 156, '#c6c5aa92')
        rect(x + 43, 35, 2, 156, '#242c329b')
        rect(x, 35, 46, 16, '#10232342')
      }
      for (const y of [30, 74, 145, 188]) {
        rect(8, y, 240, 5, '#263a40')
        rect(8, y + 5, 240, 1.4, '#909790')
      }
      rect(6, 193, 244, 4, '#b9b7a9')
      rect(6, 197, 244, 5, '#5f463b91')
      gradient(0, 0, 256, 256, '#131616b3', '#0f1e220c', '#05090d07', '#25242745')
      g.restore()
    }
  })
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  return mat({ map: texture, roughness: 0.35, metalness: 0.21, name: 'GDUT window' })
}
function dimensions(d) {
  const rows = []
  for (const { name, p, levels } of d.buildings) {
    if (!/^工学[一二三四]号馆$/.test(name) || levels !== 7) continue
    const x = p.map((q) => q[0]),
      z = p.map((q) => q[1])
    const left = min(...x),
      right = max(...x),
      back = min(...z),
      end = max(...z)
    const court = left < 75,
      front = court ? 91.14 : left
    const scale = (right - front) / (right - left)
    const project = (x) => front + (x - left) * scale
    const bands = []
    for (let k = 0; k < p.length; k++) {
      let a = p[k],
        b = p[(k + 1) % p.length]
      if (abs(a[0] - b[0]) < 5 || abs(a[1] - b[1]) > 2) continue
      if (a[0] > b[0]) [a, b] = [b, a]
      bands.push([project(a[0]), a[1], project(b[0]), b[1], a[1] > (back + end) / 2 ? 1 : -1])
    }
    rows.push({ name, left, right, front, back, end, court, scale, project, bands, moved: 0 })
  }
  return rows.sort((a, b) => a.back - b.back)
}

// The generic shell in buildings.js originally put the top six floors flush
// with the edge of the west loggia. Move just those window/trim quads inside
// the colonnade. Keep all 1F glazing, slabs, roofs, footprints, walkable
// decks and the entire entrance complex at their existing coordinates.
function reveal(scene, rows) {
  const courts = rows.filter((r) => r.court)
  scene.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.parent !== scene) return
    const m = o.material?.name
    if (m !== 'GDUT window' && o.name !== '挑廊') return
    const g = o.geometry
    if (g.userData.westGallery) return
    if (!g.boundingSphere) g.computeBoundingSphere()
    const { center, radius } = g.boundingSphere
    if (
      center.x + radius < 62 ||
      center.x - radius > 241 ||
      center.z + radius < -427 ||
      center.z - radius > -222
    )
      return
    const { position: p, normal: n } = g.attributes
    if (!p || !n || p.count % 4) return
    let dirty = false
    for (let j = 0; j < p.count; j += 4) {
      const x = p.getX(j),
        z = p.getZ(j),
        y = p.getY(j)
      if (x < 62 || x > 241 || z < -427 || z > -222 || y < 5 || y > 30.46) continue
      let row
      for (const r of courts)
        if (x >= r.left - 1.4 && x <= r.right + 1.4 && z >= r.back - 1.4 && z <= r.end + 1.4) {
          row = r
          break
        }
      if (!row) continue
      let a = y,
        b = y
      for (let h = 1; h < 4; h++) {
        const Y = p.getY(j + h)
        a = min(Y, a)
        b = max(Y, b)
      }
      if (a < 5 || b > 30.46 || (abs(a - 5.2) < 0.004 && abs(b - 5.2) < 0.004)) continue
      for (let h = j; h < j + 4; h++) {
        p.setX(h, row.project(p.getX(h)))
        const nx = n.getX(h) / row.scale,
          ny = n.getY(h),
          nz = n.getZ(h),
          len = Math.hypot(nx, ny, nz) || 1
        n.setXYZ(h, nx / len, ny / len, nz / len)
      }
      row.moved++
      dirty = true
    }
    if (!dirty) return
    g.userData.westGallery = true
    p.needsUpdate = n.needsUpdate = true
    g.computeBoundingSphere()
    g.boundingBox = null
  })
}

function column(b, x, z, y, h, r) {
  const sides = 12
  for (let k = 0; k < sides; k++) {
    const a = (k * 2 * PI) / sides,
      t = ((k + 1) * 2 * PI) / sides
    const point = (angle, v) => [x + r * sin(angle), v, z + r * cos(angle)]
    b.quad(point(a, y), point(t, y), point(t, h), point(a, h), r > 0.64 ? 0xbab4a4 : 0xd9d6c7)
  }
}
function loggia(b, detail, row) {
  const { left, back, end, front } = row
  const x = 64.02,
    z = (back + end) / 2,
    w = end - back,
    m = (x + front) / 2,
    d = front - x
  // New columns lie just OUTSIDE the active platform strip. The narrow
  // cantilever returns them structurally to the existing floor at 5.72 m.
  b.box(64.09, 5.32, z, 2.13, 0.755, w + 0.24, beam)
  b.box(63.04, 5.58, z, 0.17, 0.19, w + 0.23, fascia)
  b.box(m - 0.55, 30.14, z, d + 1.7, 0.52, w + 0.45, 0xc7c1ac)
  b.box(left - 1.4, 30.19, z, 0.58, 0.66, w + 0.93, fascia)
  b.box(left - 1.72, 30.48, z, 0.19, 0.088, w + 0.97, silver)
  b.box(left - 1.66, 29.965, z, 0.16, 0.11, w + (staticExterior ? 0.942 : 0.93), 0xc5bfaf)
  const centers = [back + 1.68, z - w * 0.192, z + w * 0.192, end - 1.68]
  for (const v of centers) {
    column(b, x, v, 5.64, 30.03, 0.635)
    b.box(m - 0.36, 29.57, v, d + 1.63, 0.85, 0.52, beam)
    b.box(x, 29.12, v, 1.31, 0.34, 1.31, 0xd1c9b4)
    for (const y of [5.78, 9.935, 14.14, 18.35, 22.56, 26.77]) {
      column(detail, x, v, y, y + 0.042, 0.649)
    }
  }
  for (let k = 0; k < 7; k++) b.box(x - 0.72 + (k * (d + 1)) / 6, 29.63, z, 0.38, 0.64, w + 0.11, 0xd6d1c0)
  for (let k = 0; k < 3; k++) b.box(left - 0.32, 30.93 + k * 0.37, z, 0.084, 0.077, w + 0.15, rail)
  for (let k = 0; k <= 12; k++) detail.box(left - 0.317, 31.16, back + (w * k) / 12, 0.085, 1.11, 0.079, rail)
  for (const v of [back + 0.2, end - 0.2]) {
    b.box(m - 0.59, 30.02, v, d + 1.49, 0.39, 0.62, fascia)
    for (let k = 0; k < 3; k++) b.box(m - 0.72, 30.93 + k * 0.37, v, d + 1.32, 0.075, 0.071, rail)
  }
}
function walls(row, glass, b, hardware) {
  const { front, back, end, bands } = row
  const z = (back + end) / 2,
    w = end - back,
    H = (30.45 - 5.2) / 6
  // Finish the return at the ends before running the dark ribbon glazing
  // round the long sides. The front plane clears the 9.86m bridge edge.
  if (row.court) {
    const xp = front - 0.19
    glass.quad([xp, 5.62, back], [xp, 5.62, end], [xp, 30.27, end], [xp, 30.27, back], 0xf5f6f3, 2.34, 3)
    for (let k = 0; k < 6; k++) {
      const bottom = 5.2 + k * H
      for (const dir of [-1, 1]) {
        const v = z + dir * (w / 2 - 4.31),
          size = 7.8
        b.box(front - 0.57, bottom + 2.12, v, 0.217, 3.82, size, dir > 0 ? 0xca8059 : 0xbc734f)
        hardware.box(front - 0.723, bottom + 0.528, v, 0.09, 0.071, size, 0xae6245)
        hardware.box(front - 0.743, bottom + 3.641, v, 0.08, 0.081, size, 0xe5a385)
      }
      b.box(front - 0.66, bottom + 0.043, z, 1.29, 0.388, w + 0.25, 0xcac5b9)
      b.box(front - 1.31, bottom + 0.19, z, 0.11, 0.145, w + 0.31, fascia)
      b.box(front - 1.31, bottom + 1.265, z, 0.088, 0.064, w + 0.25, rail)
      hardware.box(front - 0.415, bottom + 3.58, z, 0.36, 0.131, w - 16, 0x918473)
    }
  }
  for (const [x0, z0, x1, z1, dir] of bands) {
    const l = x1 - x0
    if (l < 1) continue
    const p = (a, y) => [a ? x1 : x0, y, (a ? z1 : z0) + dir * 0.108]
    const a = dir < 0 ? 1 : 0
    glass.quad(
      p(a, 5.2),
      p(1 - a, 5.2),
      p(1 - a, 30.45),
      p(a, 30.45),
      0xfbf9f4,
      max(1, round(l / 4.25)) / 4,
      3
    )
    if (l < 18) continue
    for (let k = 0; k < 6; k++) {
      const y = 5.2 + k * H
      hardware.bar([x0, z0], [x1, z1], y + 0.18, 0.133, 0.117, fascia, dir * 1.189)
      hardware.bar([x0, z0], [x1, z1], y + 3.471, 0.41, 0.159, 0xe6dec5, dir * 0.259)
      hardware.bar([x0, z0], [x1, z1], y + 1.265, 0.087, 0.083, 0x63706c, dir * 1.113)
    }
  }
}
// External service risers. Turn into the upper spandrel, below the current
// roof obstruction envelope. Keep all attachments above pedestrian clearance.
function risers(batch, row) {
  for (const [x0, z0, x1, z1, dir] of row.bands) {
    const len = x1 - x0
    if (len < 64) continue
    for (const t of [0.09, 0.15, 0.38, 0.46, 0.61, 0.72, 0.86]) {
      const x = x0 + t * len,
        z = z0 + t * (z1 - z0)
      const c = t < 0.4 ? 0xc6ccc9 : 0xabb4b3
      const path = [
        [1.36, 8.69],
        [1.36, 29.21],
        [1.31, 29.46],
        [1.17, 29.67],
        [0.93, 29.75],
        [0.16, 29.75],
      ]
      const ring = (i, k) => {
        const [a, y] = path[i],
          p = path[max(0, i - 1)],
          q = path[min(i + 1, path.length - 1)]
        const u = q[0] - p[0],
          v = q[1] - p[1],
          r = 0.175 / Math.hypot(u, v)
        const h = (2 * PI * k) / 8
        return [x + 0.175 * sin(h), y - u * r * cos(h) * dir, z + a * dir + v * r * cos(h)]
      }
      for (let i = 0; i < path.length - 1; i++)
        for (let k = 0; k < 8; k++) {
          batch.quad(ring(i, k), ring(i, k + 1), ring(i + 1, k + 1), ring(i + 1, k), c)
        }
      for (let k = 1; k <= 5; k++) batch.box(x, 5.23 + k * 4.21, z + dir * 1.16, 0.432, 0.15, 0.801, 0x818a8a)
      batch.box(x, 8.68, z + dir * 0.82, 0.52, 0.45, 1.57, silver)
    }
  }
}
export function landmarkNext(scene, d) {
  const rows = dimensions(d)
  if (!rows.length) return { update() {} }
  reveal(scene, rows)
  const root = new T.Group()
  root.name = '工学馆近景'
  scene.add(root)
  const stone = mat({ name: 'GDUT engineering piers', roughness: 0.88 })
  const metal = mat({ name: 'GDUT engineering screen', roughness: 0.39, metalness: 0.34 })
  const b = new Batch(),
    glass = new Batch(),
    hardware = new Batch(),
    plant = new Batch()
  for (const row of rows) {
    row.trimStart = hardware.ii.length
    row.pipeStart = plant.ii.length
    if (row.court) loggia(b, hardware, row)
    walls(row, glass, b, hardware)
    risers(plant, row)
    row.trimEnd = hardware.ii.length
    row.pipeEnd = plant.ii.length
  }
  root.userData.panels = rows.map((r) => [r.name, r.moved])
  b.build(root, stone, true, true, '工学馆 · 檐下列柱')
  const windowWall = glass.build(root, elevations(), false, true, '工学馆 · 金属窗')
  const close = hardware.build(root, metal, false, true, '工学馆 · 压顶与栏杆')
  const ducts = plant.build(root, metal, false, true, '工学馆 · 管束')
  for (const o of [windowWall, close, ducts]) o.layers.set(1)
  // The four wings lie along one north-south line. Draw just the contiguous
  // range of nearby balconies or pipe runs, using one static index buffer.
  function section(mesh, first, last, x, y, z, range) {
    let start = -1,
      end = 0
    for (const row of rows) {
      const dz = max(0, row.back - z, z - row.end)
      if (x * x + y * y + dz * dz > range * range) continue
      if (start < 0) start = row[first]
      end = row[last]
    }
    mesh.visible = start >= 0 && end > start
    if (mesh.visible) mesh.geometry.setDrawRange(start, end - start)
  }
  root.updateMatrixWorld(true)
  return {
    update(st, dt, economy) {
      const x = max(0, 63 - st.x, st.x - 239),
        z = max(0, -425 - st.z, st.z + 144)
      const y = max(0, (st.flight ? st.alt : 0) - 31),
        r = x * x + y * y + z * z
      root.visible = r < (st.flight ? 1050 : economy ? 375 : 530) ** 2
      if (!root.visible) return
      windowWall.visible = r < (economy ? 169 : 288) ** 2
      section(close, 'trimStart', 'trimEnd', x, y, st.z, economy ? 35 : 79)
      section(ducts, 'pipeStart', 'pipeEnd', max(0, 98 - st.x, st.x - 230), y, st.z, economy ? 47 : 92)
    },
  }
}
