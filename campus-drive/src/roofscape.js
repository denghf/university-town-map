// Flight-only roofscape. Building shells and atriums remain owned by
// buildings.js and landmarks.js. No obstacle, route or ground meshes changed.
import * as T from 'three'
import { Batch, canvasTex, random, lerp } from './geometry.js'
const { min, max, hypot, abs, round, ceil, PI } = Math
const W = 2048,
  H = 1536
const rect = (x, z, w, h) => [
  [x - w / 2, z - h / 2],
  [x - w / 2, z + h / 2],
  [x + w / 2, z + h / 2],
  [x + w / 2, z - h / 2],
]
function roofs(d) {
  const out = []
  // Use the same level multipliers, service cores and eave planes as the
  // architecture builder. Keep library and entrance roofs in world space.
  for (const a of d.buildings) {
    const { name, p, holes, type, levels } = a
    const dorm = type === 'dormitory' || /公寓/.test(name)
    const school = name.startsWith('教学'),
      lab = /工学|实验|理学/.test(name),
      tech = name.includes('科技')
    const ht = levels * (dorm ? 3.28 : school ? 4.25 : lab ? 4.15 : tech ? 3.95 : 4.5) + (dorm ? 0.75 : 1.4)
    if (!name || !p.length || !Number.isFinite(ht)) continue
    out.push({ name, ht, p, holes, dorm, school, lab, tech, levels })
  }
  for (const [name, x, z, w, l, ht, lib] of [
    ['行政楼', -40, -80.3, 94.55, 51.68, 30.54],
    ['综合楼', -40, -164, 94.55, 39.38, 30.54],
    ['图书馆', -147, -451, 81.61, 81.61, 36.225, true],
  ]) {
    out.push({ name, ht, p: rect(x, z, w, l), holes: [], office: !lib, lib })
  }
  if (d.sports?.some((a) => a.id === '1377166797')) {
    // Match the three existing setback volumes, including the setback
    // around the stepped blue fins on the north side.
    for (const [deck, x, z, w, l, ht] of [
      [1, -403, -688, 88.94, 104.93, 15.46],
      [2, -409, -682, 54.93, 55.93, 20.3],
      [3, -412, -684, 39.93, 36.93, 24.5],
    ]) {
      out.push({ name: '大学生活动中心', p: rect(x, z, w, l), holes: [], deck, ht })
    }
  }
  for (const a of out) {
    const X = a.p.map((p) => p[0]),
      Z = a.p.map((p) => p[1])
    a.left = min(...X)
    a.top = min(...Z)
    a.w = max(...X) - a.left
    a.h = max(...Z) - a.top
    a.x = a.left + a.w * 0.5
    a.z = a.top + a.h * 0.5
    a.range = hypot(a.w, a.h) * 0.5
  }
  // Sort by rectangle height to pack separate roof surfaces with mip gutters.
  out.sort((a, b) => b.h - a.h)
  for (let px = 3.1; px > 1; px -= 0.1) {
    let x = 0,
      y = 0,
      row = 0
    for (const a of out) {
      const w = ceil(px * a.w) + 12,
        h = ceil(px * a.h) + 12
      if (x + w > W) {
        x = 0
        y += row
        row = 0
      }
      a.u = x + 6
      a.v = y + 6
      a.px = px
      x += w
      row = max(row, h)
    }
    if (y + row <= H - 132) break
  }
  return out
}
function inside([x, z], p) {
  let found = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [u, v] = p[i],
      [a, b] = p[j]
    if (v > z !== b > z && x < ((a - u) * (z - v)) / (b - v) + u) found = !found
  }
  return found
}
function edgeLoop(p, fn) {
  let sum = 0
  for (let j = 0, k = p.length - 1; j < p.length; k = j++) sum += p[k][0] * p[j][1] - p[j][0] * p[k][1]
  const v = sum > 0 ? p.slice().reverse() : p
  for (let i = 0; i < v.length; i++) {
    const a = v[i],
      b = v[(i + 1) % v.length],
      len = hypot(a[0] - b[0], a[1] - b[1])
    if (len > 0.2) fn(a, b, len, (b[0] - a[0]) / len, (b[1] - a[1]) / len)
  }
}
// A narrow equipment stand cannot span a notch or a lightwell, even if
// all its corner samples would fit. Test full footprint against each edge.
function fits(a, x, z, w, l) {
  const r = rect(x, z, w, l)
  if (r.some((p) => !inside(p, a.p) || a.holes.some((h) => inside(p, h)))) return false
  const A = x - w * 0.5,
    B = x + w * 0.5,
    C = z - l * 0.5,
    D = z + l * 0.5
  for (const p of [a.p, ...a.holes])
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [u, v] = p[i],
        [m, n] = p[j]
      if (min(u, m) > B || max(u, m) < A || min(v, n) > D || max(v, n) < C) continue
      if (u >= A && u <= B && v >= C && v <= D) return false
      for (const X of [A, B]) {
        const q = v + ((n - v) * (X - u)) / (m - u)
        if (q > C && q < D && (u - X) * (m - X) <= 0) return false
      }
      for (const Z of [C, D]) {
        const q = u + ((m - u) * (Z - v)) / (n - v)
        if (q > A && q < B && (v - Z) * (n - Z) <= 0) return false
      }
    }
  return true
}

const edge = 0xc4c5ba,
  light = 0xd7d6c8,
  steel = 0x717e82,
  shade = 0x48545b,
  cream = 0xcab999
const white = [1955, H - 65, 0, 0],
  fan = [8, H - 119, 108, 108],
  plate = [137, H - 120, 134, 107],
  panes = [294, H - 118, 387, 103],
  vent = [698, H - 119, 121, 107]
const truss = [843, H - 118, 338, 104],
  tile = [1207, H - 121, 488, 110]
function equipmentAtlas(g) {
  const y = H - 130
  function box(x, t, w, h, c) {
    g.fillStyle = c
    g.fillRect(x, y + t, w, h)
  }
  box(0, 0, W, 130, '#fff')
  box(0, 4, 126, 122, '#ccd0c9')
  function ring(r, c, w) {
    g.beginPath()
    g.arc(62, y + 65, r, 0, PI * 2)
    if (w) {
      g.strokeStyle = c
      g.lineWidth = w
      g.stroke()
    } else {
      g.fillStyle = c
      g.fill()
    }
  }
  ring(47, '#5f6a6d')
  ring(43, '#16272e')
  for (let i = 0; i < 9; i++) {
    g.save()
    g.translate(62, y + 65)
    g.rotate((i * PI * 2) / 9)
    g.fillStyle = '#5d6b6b'
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(19, -29)
    g.lineTo(4, -40)
    g.fill()
    g.restore()
  }
  for (let i = 12; i < 46; i += 5) ring(i, '#99a099', 1.3)
  ring(9, '#bcc5bf')
  box(131, 3, 147, 120, '#66706f')
  for (let i = 0; i < 24; i++) box(134, 7 + i * 5, 141, 2, '#b1b1a5')
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 4; j++) {
      const x = 285 + i * 29,
        t = 7 + j * 28
      box(x, t, 29, 28, '#b5beb6')
      box(x + 1, t + 1, 26, 25, ['#547183', '#425866', '#678591', '#527381'][(i + j * 7) % 4])
      box(x + 1, t + 1, 26, 3, '#3d5765')
    }
  box(695, 0, 130, 130, '#303f44')
  for (let j = 0; j < 14; j++) box(699, 6 + j * 8, 118, 3, '#a5adab')
  box(836, 0, 351, 130, '#536266')
  for (let k = 0; k < 16; k++)
    for (let j = 0; j < 5; j++) {
      const x = 837 + k * 22,
        t = 8 + j * 22
      box(x, t, 6, 22, '#c8cdc5')
      box(x, t, 22, 5, '#e3dfcd')
      box(x + 6, t + 5, 16, 4, '#394348')
    }
  // Sun-shaded corridor bays on the inside faces of a roof lightwell.
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) {
      const x = 1704 + i * 36,
        t = 5 + j * 30
      box(x, t, 36, 30, '#c8b8a1')
      box(x + 3, t + 2, 33, 21, '#374a52')
      for (let n = 0; n < 4; n++) {
        box(x + 4 + n * 8, t + 4, 7, 13, (n + j * 2 + i) % 7 ? '#52656b' : '#abb3af')
        box(x + 4 + n * 8, t + 11, 7, 7, '#394f5c')
      }
      box(x + 2, t, 34, 6, '#18252988')
      box(x + 2, t + 18, 34, 1, '#c1cac6')
      box(x + 2, t + 21, 34, 1, '#a7adad')
      box(x + 1, t, 2, 30, '#dbd5c2')
      box(x, t + 28, 36, 2, '#928673')
    }
  box(1200, 0, 500, 130, '#b0b0a8')
  for (let x = 1200; x < 1698; x += 19) box(x, 2, 2, 127, '#878d88')
}
function concrete(g, rnd) {
  // Local variation at three scales breaks up the broad planes from above.
  const chip = document.createElement('canvas')
  chip.width = chip.height = 256
  const c = chip.getContext('2d'),
    px = c.createImageData(256, 256)
  for (let i = 0; i < px.data.length; i += 4) {
    const n = round(145 + 50 * rnd())
    px.data[i] = px.data[i + 1] = n
    px.data[i + 2] = n - 4
    px.data[i + 3] = 255
  }
  c.putImageData(px, 0, 0)
  for (let i = 0; i < 88; i++) {
    const x = rnd() * 256,
      z = rnd() * 256,
      r = 3 + 26 * rnd()
    const gradient = c.createRadialGradient(x, z, 0, x, z, r)
    gradient.addColorStop(0, i % 3 ? 'rgba(44,43,36,.23)' : 'rgba(216,214,199,.40)')
    gradient.addColorStop(1, 'rgba(144,145,143,0)')
    c.fillStyle = gradient
    c.fillRect(x - r, z - r, r + r, r + r)
  }
  g.fillStyle = g.createPattern(chip, 'repeat')
  g.fillRect(0, 0, W, H - 130)
}
function paint(g, a, rng) {
  g.save()
  const { u, v, w, h, px, left: x, top: z } = a
  g.translate(u - x * px, v - z * px)
  g.scale(px, px)
  g.beginPath()
  g.rect(x - 1.8, z - 1.8, w + 3.6, h + 3.6)
  g.clip()
  const fill = (x, z, w, d, c) => {
    g.fillStyle = c
    g.fillRect(x, z, w, d)
  }
  const blade = a.dorm ? 4.05 : a.lab ? 4.4 : a.school ? 6.1 : 5.7
  fill(
    x - 2,
    z - 2,
    w + 4,
    h + 4,
    a.lib ? '#202f4366' : a.lab ? '#624d3728' : a.dorm ? '#7d6e5f29' : '#f3eee328'
  )
  for (let i = 0; i < w; i += blade)
    for (let j = 0; j < h; j += blade) {
      const n = rng()
      if (n > 0.52) fill(x + i, z + j, blade, blade, 'rgba(245,241,221,' + (n - 0.45) * 0.21 + ')')
      else fill(x + i, z + j, blade, blade, 'rgba(35,45,47,' + n * 0.21 + ')')
    }
  for (let i = 0; i < w; i += blade) {
    fill(x + i, z, 0.13, h, '#454947a6')
    fill(x + i + 0.15, z, 0.19, h, '#dfdfce8a')
  }
  for (let i = 0; i < h; i += blade) fill(x, z + i, w, 0.13, '#3c464995')
  for (const path of [a.p, ...a.holes]) {
    g.beginPath()
    for (const [x, z] of path) g.lineTo(x, z)
    g.closePath()
    g.lineJoin = 'round'
    for (const [w, c] of [
      [3.75, '#272c302c'],
      [2.08, '#393f435c'],
      [1.35, '#20292ba4'],
      [0.91, '#989684'],
      [0.5, '#d8d3bf'],
    ]) {
      g.lineWidth = w
      g.strokeStyle = c
      g.stroke()
    }
  }
  g.beginPath()
  for (const p of [a.p, ...a.holes]) {
    g.moveTo(...p[0])
    for (const q of p) g.lineTo(...q)
    g.closePath()
  }
  g.clip('evenodd')
  for (let i = 0; i < (w * h) / 29; i++) {
    const X = x + rng() * w,
      Z = z + rng() * h
    fill(X, Z, 0.3 + rng() * 0.63, 0.38 + rng() * 1.8, '#353a381a')
  }
  // Equipment footprints, seams and soft shadows are baked into this same atlas.
  return (X, Z, width, length, ht) => {
    const x = X - width * 0.5,
      z = Z - length * 0.5
    fill(x - 0.44, z - 0.44, width + 0.88, length + 0.88, '#16262b32')
    fill(x - 0.17, z - 0.17, width + 0.34, length + 0.34, '#101d2390')
    fill(x + ht * 0.67, z - 0.37 * ht, width + 0.39 * ht, length + 0.15 * ht, '#10212b5c')
  }
}
// Keep complete building ranges together. Changing the flight district only
// copies selected indices, never moves vertices or uploads another atlas.
class RoofBatch extends Batch {
  spans = []
  deck(a) {
    const j = this.uv.length,
      k = this.p.length
    this.poly(a, a.ht + 0.038, 0xffffff)
    for (let i = k, t = j; i < this.p.length; i += 3, t += 2) {
      this.uv[t] = (a.u + (this.p[i] - a.left) * a.px) / W
      this.uv[t + 1] = 1 - (a.v + (this.p[i + 2] - a.top) * a.px) / H
    }
  }
  panel(P, Q, R, S, c, map = white) {
    const [x, y, w, h] = map
    this.quad(P, Q, R, S, c, w / W, h / H, x / W, 1 - (y + h) / H)
  }
  roof(x, y, z, w, h, c, map) {
    const u = w * 0.5,
      v = h * 0.5
    this.panel([x - u, y, z + v], [x + u, y, z + v], [x + u, y, z - v], [x - u, y, z - v], c, map)
  }
  block(x, h, z, w, d, y, c, top = c, map = null, grille = false) {
    const A = rect(x, z, w, d),
      P = A.map(([x, z]) => [x, y, z]),
      Q = A.map(([x, z]) => [x, h, z])
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      this.panel(P[i], P[j], Q[j], Q[i], c, grille && i % 2 ? vent : white)
    }
    if (w < d * 0.83 && (map === truss || map === plate)) this.panel(Q[2], Q[3], Q[0], Q[1], top, map)
    else this.panel(Q[1], Q[2], Q[3], Q[0], top, map || white)
  }
  lip(p, q, ht, w, h, c) {
    const dx = q[0] - p[0],
      dz = q[1] - p[1],
      f = (0.5 * w) / hypot(dx, dz)
    const point = (a, t, y) => [a[0] + f * dz * t, y, a[1] - f * dx * t]
    const A = point(p, 1, ht),
      B = point(q, 1, ht),
      C = point(p, -1, ht),
      D = point(q, -1, ht)
    const a = point(p, 1, ht + h),
      b = point(q, 1, ht + h),
      d = point(q, -1, ht + h),
      e = point(p, -1, ht + h)
    this.panel(B, A, a, b, c)
    this.panel(C, D, d, e, c)
    this.panel(e, d, b, a, light)
  }
  finish(a) {
    const start = this.spans.at(-1)?.end || 0
    if (this.ii.length > start)
      this.spans.push({ start, end: this.ii.length, x: a.x, z: a.z, r: a.range, deck: a.deck })
  }
  send(root, material, name) {
    const o = this.build(root, material, false, true, name)
    if (!o) return () => {}
    const g = o.geometry,
      i = g.index,
      src = i.array.slice()
    i.setUsage(T.DynamicDrawUsage)
    return (x, z, distance) => {
      let n = 0
      if (distance > 0)
        for (const s of this.spans) {
          // The activity centre belongs to the separately streamed sports area.
          // Its roof must disappear before the underlying stepped volumes do.
          if (distance !== Infinity && s.deck && (x + 403) ** 2 + (z + 688) ** 2 > 231 ** 2) continue
          s.visible = (s.x - x) ** 2 + (s.z - z) ** 2 <= (distance + s.r + (s.visible ? 16 : 0)) ** 2
          if (!s.visible) continue
          i.array.set(src.subarray(s.start, s.end), n)
          n += s.end - s.start
        }
      g.setDrawRange(0, n)
      o.visible = n > 0
      i.clearUpdateRanges()
      if (n) {
        i.addUpdateRange(0, n)
        i.needsUpdate = true
      }
    }
  }
}
function fittings(a, b, close, shadow, rng) {
  const { ht: H, x: X, z: Z, w: W, h: D, p, holes, lib, office, lab, school, dorm } = a
  const used = []
  function reserve(x, z, w, d) {
    if (!fits(a, x, z, w + 0.82, d + 0.82)) return false
    if (used.some(([u, v, l, h]) => abs(x - u) * 2 < w + l + 1.1 && abs(z - v) * 2 < d + h + 1.1))
      return false
    used.push([x, z, w, d])
    return true
  }
  // Stair hoods already built with the façade. Darken only their actual
  // cap and the patch below, using the same orientation and bay spacing.
  if (school || dorm)
    edgeLoop(p, ([x, z], q, len, ux, uz) => {
      if (len <= 28 || ux <= 0.71) return
      for (const at of len > 80 ? [0.23 * len, 0.72 * len] : [0.5 * len]) {
        const u = x + ux * at + uz * 4.39,
          v = z + uz * at - ux * 4.39
        const pt = (a, c) => [u + ux * a - uz * c, H + 3.262, v + uz * a + ux * c]
        used.push([u, v, 9, 7])
        shadow(u, v, 8.3, 6.2, 2.87)
        b.panel(pt(-3.89, 2.92), pt(3.89, 2.92), pt(3.89, -2.92), pt(-3.89, -2.92), 0x868987, tile)
      }
    })
  for (const p of holes)
    edgeLoop(p, (u, v, l, dx, dz) => {
      if (l < 1) return
      b.lip(u, v, H, 0.28, 0.56, edge)
      // Complete the recessed inner walls, stopping above the open ground
      // storey and preserving every hole in the original polygon.
      const lift = dorm ? 3.65 : 5.2
      if ((school || lab || dorm || a.tech) && H > lift + 0.5 && l > 2.6) {
        const rows = max(1, a.levels - 1),
          n = ceil(l / 25.5),
          cols = max(1, round(l / n / 4.5))
        const point = (t, y, d = 0.066) => [u[0] + dx * t + dz * d, y, u[1] + dz * t - dx * d]
        for (let i = 0; i < n; i++)
          for (let j = 0; j < rows; j += 4) {
            const A = (l * i) / n,
              B = (l * (i + 1)) / n,
              r = min(4, rows - j)
            const y = lerp(lift, H, j / rows),
              Y = lerp(lift, H, (j + r) / rows)
            b.panel(point(B, y), point(A, y), point(A, Y), point(B, Y), 0xc3c8c8, [
              1704,
              1536 - 125,
              36 * cols,
              30 * r,
            ])
          }
        if (l > 7) {
          for (let j = 0; j < rows; j++) {
            const y = lerp(lift, H, j / rows)
            close.panel(
              point(l, y, 0.32),
              point(0, y, 0.32),
              point(0, y + 0.31, 0.32),
              point(l, y + 0.31, 0.32),
              0xb5a384
            )
            close.panel(
              point(0, y + 0.31, 0.32),
              point(l, y + 0.31, 0.32),
              point(l, y + 0.31, 0.03),
              point(0, y + 0.31, 0.03),
              edge
            )
          }
        }
      }
    })
  if (office) edgeLoop(p, (u, v) => b.lip(u, v, H, 0.25, 0.58, edge))
  function shed(x, z, w, d, h = 1.65, paint = cream) {
    if (!reserve(x, z, w + 0.55, d + 0.55)) return false
    shadow(x, z, w, d, h)
    b.block(x, H + h - 0.12, z, w, d, H + 0.02, paint, light, white, true)
    b.block(x, H + h, z, w + 0.45, d + 0.44, H + h - 0.16, edge, 0xc5c5bb, tile)
    close.roof(x, H + h + 0.019, z, w - 0.32, d - 0.3, 0x90948d, plate)
    return true
  }
  function ac(x, z, n = 2) {
    const w = n * 1.67 + 0.44,
      d = 2.21
    if (!reserve(x, z, w, d)) return false
    shadow(x, z, w, d, 1.19)
    b.block(x, H + 0.26, z, w, d, H, shade, edge)
    b.block(x, H + 1.16, z, w - 0.32, d - 0.57, H + 0.26, whiteCol, 0x98a29d, white, true)
    for (let i = 0; i < n; i++) b.roof(x + 1.67 * (i - (n - 1) * 0.5), H + 1.18, z, 1.55, 1.51, 0xffffff, fan)
    close.block(x, H + 0.49, z + 0.928, w - 0.23, 0.144, H + 0.259, steel, light)
    for (const s of [-1, 1])
      close.block(x + s * (w * 0.5 - 0.59), H + 1.05, z + 0.94, 0.174, 0.17, H + 0.46, steel)
    return true
  }
  function grille(x, z, w, d, roofMap = truss) {
    if (!reserve(x, z, w, d)) return false
    shadow(x, z, w, d, 0.62)
    b.block(x, H + 0.46, z, w, d, H + 0.012, edge, 0xffffff, roofMap)
    for (const s of [-1, 1]) close.block(x, H + 0.594, z + s * (d * 0.5 - 0.09), w, 0.18, H + 0.43, light)
    const n = ceil(w / 6)
    for (let i = 0; i <= n; i++)
      close.block(x + lerp(-w * 0.5 + 0.08, w * 0.5 - 0.08, i / n), H + 0.59, z, 0.17, d, H + 0.45, edge)
    if (d > w)
      for (let i = 1; i < ceil(d / 6); i++)
        close.block(x, H + 0.588, z + d * (i / ceil(d / 6) - 0.5), w, 0.16, H + 0.45, edge)
    return true
  }
  if (a.deck) {
    if (a.deck === 1) {
      used.push([-409, -682, 55.2, 56.1])
      shadow(-409, -682, 55, 56, 4)
      for (let j = 0; j < 3; j++) {
        grille(X + (j - 1) * 24, Z - 39, 18.5, 6.2, panes)
        grille(X + 30, Z + (j - 1) * 24, 7.3, 20.1)
      }
      for (let s of [-1, 1]) ac(X + s * 16, Z + 42, 4)
    } else if (a.deck === 2) {
      shadow(-412, -684, 40, 37, 3)
      used.push([-412, -684, 40, 37])
      ac(X + 22, Z, 3)
      ac(X + 22, Z + 12, 3)
    } else {
      for (let j = -1; j <= 1; j++) grille(X, Z + 7.5 * j, 31.4, 4.3, plate)
      for (let s of [-1, 1]) ac(X + s * 12, Z + 14.3, 3)
    }
    return
  }
  if (lib) {
    // GDUT 65th anniversary aerial reference: four square penthouses and a pale, square lattice
    // around the existing glazed centre of the library's blue cube.
    used.push([X, Z, 23.8, 23.8])
    shadow(X, Z, 23.4, 23.4, 0.78)
    for (let i = -4; i <= 4; i++)
      for (let j = -4; j <= 4; j++) {
        close.roof(X + i * 2.5, H + 0.382, Z + j * 2.5, 2.35, 2.35, (i + j) % 2 === 0 ? 0x516c7e : 0x7295a7)
      }
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        shed(X + sx * 17.45, Z + sz * 17.45, 7.7, 7.7, 1.87, 0xb9b5aa)
        for (let j = 0; j < 3; j++) grille(X + sx * (22.1 + j * 5.87), Z + sz * 28.4, 4.72, 9.7)
        for (let j = -1; j <= 1; j++)
          b.block(X + sx * 37.11, H + 1.11, Z + sz * (20 + j * 12), 3.7, 0.29, H, 0xbcc1b7)
        for (let j = -1; j <= 1; j++)
          b.block(X + sx * (20 + j * 12), H + 1.11, Z + sz * 37.11, 0.29, 3.7, H, 0xbcc1b7)
      }
      grille(X + sx * 28.21, Z, 9.96, 42.8)
      grille(X, Z + sx * 28.44, 36, 10.07)
      shed(X + sx * 17.15, Z, 6.9, 20.3, 1.22, 0x7c8d91)
      ac(X + 9.2, Z + sx * 16.58, 3)
      ac(X - 9.2, Z + sx * 16.58, 3)
    }
    return
  }
  if (office) {
    // Low recessed strips preserve the open canopy spanning the entrance.
    for (const s of [-1, 1]) {
      const x = X + 19.07 * s
      grille(x, Z, 32.3, 11.5, panes)
      for (let j = 0; j < 3; j++) grille(x + (j - 1) * 10.8, Z + D * 0.34, 9.18, 4.78)
      shed(x + 12 * s, Z - D * 0.305, 8.24, 5.4, 1.69, light)
      ac(x - 5 * s, Z - D * 0.305, 4)
    }
    for (const s of [-1, 1]) grille(X + 40 * s, Z, 4.27, 25.3)
    return
  }
  if (lab || a.tech) {
    for (const v of a.holes) {
      const u = v.map((k) => k[0]),
        t = v.map((k) => k[1])
      const x = (min(...u) + max(...u)) / 2,
        z = (min(...t) + max(...t)) / 2
      for (const s of [-1, 1]) {
        shed(
          x + s * 0.28 * (max(...u) - min(...u)),
          z + s * (4.2 + (max(...t) - min(...t)) / 2),
          8.9,
          4.26,
          1.81,
          cream
        )
        for (let i = 0; i < 3; i++) ac(x + s * (2 - i * 6.3), z + s * (D * 0.5 - 4.08), 2)
      }
    }
    for (let i = 0; i < W / 29 - 1; i++) {
      const x = a.left + i * 29 + 18
      grille(x, Z - D * 0.28, 18, 5.4, panes)
      ac(x, Z + D * 0.32, 3)
    }
  } else if (dorm && W > 37) {
    if (!holes.length) {
      const n = max(1, round(W / 34))
      for (let i = 0; i < n; i++) {
        const x = a.left + (W * (i + 0.5)) / n
        grille(x, Z - 0.86, min(20, W / n - 7.2), 4.34, plate)
        ac(x + (W / n) * 0.32, Z - D * 0.33, 2)
      }
    } else for (let i = 0; i < W / 34; i++) ac(a.left + 13 + 32 * i, Z - D * 0.31, 2)
  } else if (school) {
    for (const h of holes) {
      const xs = h.map((p) => p[0]),
        zs = h.map((p) => p[1]),
        cx = (min(...xs) + max(...xs)) * 0.5
      shed(cx, min(...zs) - 4.77, 7.3, 4.43, 1.66, cream)
      ac(cx + 10, min(...zs) - 4.1, 2)
      shed(cx, max(...zs) + 4.62, 7.25, 4.06, 1.66, cream)
    }
  } else if (W > 16 && D > 12) {
    shed(X - W * 0.21, Z - D * 0.19, 6, 4.52, 1.6)
    for (let k = 0; k < W / 16; k++) ac(a.left + 7 + k * 16, Z + D * 0.21, 3)
    if (W > 51 && D > 30) grille(X, Z - D * 0.22, 18, 6, panes)
  }
  // Small vent bonnets are deliberately omitted in the distance pass.
  for (let i = 0; i < min(8, W / 12); i++) {
    const x = a.left + 4 + rng() * (W - 8),
      z = Z + (i % 2 ? 1 : -1) * (D * 0.5 - 2.22)
    if (!reserve(x, z, 0.61, 0.79)) continue
    shadow(x, z, 0.67, 0.72, 0.78)
    close.block(x, H + 0.69, z, 0.33, 0.35, H, steel)
    close.block(x, H + 0.83, z, 0.58, 0.59, H + 0.67, edge)
  }
}
const whiteCol = 0xd3d1bf
export function roofscape(scene, d) {
  const root = new T.Group(),
    rng = random(2173),
    all = roofs(d)
  root.name = '航拍 · 屋面'
  root.visible = false
  scene.add(root)
  const base = new RoofBatch(),
    plant = new RoofBatch(),
    fine = new RoofBatch()
  const atlas = canvasTex(W, H, (g) => {
    concrete(g, rng)
    equipmentAtlas(g)
    for (const a of all) {
      const shadow = paint(g, a, rng)
      base.deck(a)
      fittings(a, plant, fine, shadow, rng)
      g.restore()
      for (const b of [base, plant, fine]) b.finish(a)
    }
  })
  const m = new T.MeshStandardMaterial({ map: atlas, vertexColors: true, roughness: 0.76, metalness: 0.054 })
  // Fade small hardware before removing its index range. The roof slab
  // remains solid; only the fittings take part in this transition.
  const focus = { value: new T.Vector2() }
  function layer(batch, name) {
    const hardware = m.clone(),
      band = { value: new T.Vector2() }
    hardware.alphaToCoverage = true
    hardware.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { roofFocus: focus, roofBand: band })
      s.vertexShader =
        'uniform vec2 roofFocus,roofBand; varying float coverage;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `
    #include <begin_vertex>
    coverage=1.-smoothstep(roofBand.x,roofBand.y,length(position.xz-roofFocus));
   `
        )
      s.fragmentShader =
        'varying float coverage;\n' +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          `
    #include <color_fragment>
    if(coverage<.01)discard;
    diffuseColor.a*=coverage;
   `
        )
    }
    const draw = batch.send(root, hardware, name)
    return (x, z, distance) => {
      const edge = distance === Infinity ? 10000 : distance
      band.value.set(edge * 0.72, edge - 8)
      draw(x, z, distance)
    }
  }
  const slabs = base.send(root, m, '平屋面'),
    units = layer(plant, '屋面格栅与设备'),
    details = layer(fine, '屋顶近景')
  root.updateMatrixWorld(true)
  let X = Infinity,
    Z = Infinity,
    old,
    economy
  function update(x, z, alt, low) {
    root.visible = true
    focus.value.set(x, z)
    const tier = !low && alt < (old === 2 ? 169 : 160) ? 2 : alt < (old ? 222 : 213) ? 1 : 0
    if ((x - X) ** 2 + (z - Z) ** 2 < 13 * 13 && tier === old && low === economy) return
    X = x
    Z = z
    old = tier
    economy = low
    slabs(x, z, 946)
    units(x, z, low ? 376 : 586)
    details(x, z, tier === 2 ? 196 : tier === 1 ? 118 : 0)
  }
  return {
    root,
    update,
    survey() {
      for (const layer of [slabs, units, details]) layer(0, 0, Infinity)
      X = Infinity
    },
  }
}
