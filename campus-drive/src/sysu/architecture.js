import * as T from 'three'
import { school, isSchool } from './school.js'
import { computing } from './research.js'
import { residence } from './residential.js'
import { dining, frontage } from './dining.js'
import { conferenceCentre } from './civic.js'
import { Stone } from './kit.js'
import { pool } from './training.js'
import { stadium } from './venues.js'
import { survey } from './geo.js'
import { mat, canvasTex, random } from '../geometry.js'

const { abs, hypot } = Math
const colors = {
  class: ['#ece6da', '#b45b45', '#517581', '#e8ebe3'],
  lab: ['#d8d1bc', '#a3543d', '#486b7a', '#ecdfc9'],
  research: ['#b87056', '#924736', '#3c616a', '#edc9a4'],
  north: ['#e8d9ba', '#a15c48', '#48676b', '#f1e5cf'],
  admin: ['#b4765f', '#833e36', '#405c65', '#efdebc'],
  dining: ['#e8dbc2', '#b56140', '#396169', '#eae7db'],
  hall: ['#e7d5bd', '#91574b', '#61797c', '#e7e5d4'],
}
const byKind = { booth: 'hall', engineering: 'lab', link: 'class', pool: 'dining', stand: 'hall' }
const paint = (kind) => colors[byKind[kind] || kind] || colors.hall
const hex = (color) => parseInt(color.slice(1), 16)
// Four floors and four deep window bays per sheet. Geometry is split only
// along parcel boundaries. Insets, curtains and louvres stay in the atlas.
function facade(kind, kit) {
  const [wall, skirt, glass, border] = paint(kind)
  const rng = random(1983 + kind.charCodeAt(1) * 39)
  const brick = kind === 'research' || kind === 'admin'
  const tex = canvasTex(1024, 1024, (g) => {
    const rect = (fill, x, y, w, h) => {
      g.fillStyle = fill
      g.fillRect(x, y, w, h)
    }
    rect(wall, 0, 0, 1024, 1024)
    for (let n = 0; n < 4; n++)
      for (let i = 0; i < 4; i++) {
        g.save()
        g.translate(n * 256, i * 256)
        if (brick) {
          for (let j = 2; j < 256; j += 6) {
            rect('#b17663', 0, j, 256, 1)
            for (let x = j % 12; x < 256; x += 25) rect('#f2ceb331', x, j, 1, 6)
          }
        } else {
          for (let j = 0; j < 256; j += 16) {
            rect('#82674a25', 0, j, 256, 1)
            rect('#82674a1c', j, 0, 1, 256)
          }
        }
        const margin = brick ? 43 : 17,
          sill = 179
        rect(skirt, 3, sill + 1, 250, 46)
        rect('#4d302653', 0, 240, 256, 4)
        const cols = kind === 'lab' ? 5 : 4
        const span = (256 - margin * 2) / cols
        rect('#353834', margin - 4, 24, 256 - 2 * margin + 8, sill - 14)
        for (let j = 0; j < cols; j++) {
          const x = margin + j * span,
            y = 31
          rect(glass, x, y, span - 2, sill - y)
          const c = g.createLinearGradient(0, 32, 0, sill)
          c.addColorStop(0, '#b5d3da83')
          c.addColorStop(0.39, '#6aa6c535')
          c.addColorStop(0.53, '#1f353a43')
          c.addColorStop(1, '#122026cc')
          rect(c, x, y, span - 2, sill - y)
          if (rng() < 0.52) rect(rng() < 0.55 ? '#baaa8b4e' : '#0b192650', x, y, span - 1, sill - y)
          if (rng() < 0.29) {
            const bottom = 55 + rng() * 96
            rect('#a9978469', x + 1, 33, span - 6, bottom - 33)
            for (let k = 39; k < bottom; k += 5) rect('#e6ddd180', x + 2, k, span - 9, 1.5)
          }
          rect('#0e202a80', x, y, 5, sill - y)
          rect('#e6ededb5', x - 1, y, 1, sill - y)
          rect('#dae7e6b0', x, 62, span, 1)
          rect('#12222a', x, 63, span, 3)
          if (j === 1 && rng() > 0.35) {
            rect('#233846', x + 2, 71, span - 6, 49)
            rect('#5b7d88', x + 3, 72, span - 9, 44)
            rect('#ecf4fe98', x + 3, 114, span - 9, 2)
          }
        }
        rect('#121e275c', margin, 29, 256 - 2 * margin, 12)
        rect(border, margin - 5, sill + 6, 266 - 2 * margin, 5)
        rect('#5837224f', margin - 4, sill + 11, 264 - 2 * margin, 4)
        const shade = g.createLinearGradient(0, 0, 0, 68)
        shade.addColorStop(0, '#24253069')
        shade.addColorStop(1, '#141e2700')
        rect(shade, 0, 0, 256, 68)
        g.restore()
      }
    for (let j = 0; j < 37000; j++)
      rect(j % 2 ? '#ffffff0c' : '#20160a0f', rng() * 1024, rng() * 1024, 1.3, 1.3)
  })
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  const m = mat({ map: tex, roughness: 0.64, metalness: 0.076, side: T.DoubleSide })
  m.name = 'SYSU_bays_' + kind
  const glow = canvasTex(512, 512, (g) => {
    g.fillStyle = '#000'
    g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const width = brick ? 21 : 8
        for (let x = width; x < 127 - width; x += 22) {
          const a = rng()
          if (a < 0.39) continue
          g.fillStyle = a > 0.87 ? '#fcde91' : a > 0.73 ? '#8bada6' : a > 0.59 ? '#635136' : '#4f4a32'
          g.fillRect(i * 128 + x, j * 128 + 19, Math.min(19, 128 - width - x), 69)
        }
      }
  })
  glow.wrapS = glow.wrapT = T.RepeatWrapping
  m.emissiveMap = glow
  m.emissive.setHex(0xffdfb2)
  m.emissiveIntensity = 0
  kit.luminous.push([m, 1.25])
  return m
}
function sections(q) {
  const list = []
  for (const ring of [q.p, ...q.holes]) {
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length],
        dx = b[0] - a[0],
        dz = b[1] - a[1],
        length = hypot(dx, dz)
      if (length < 0.052) continue
      const u = dx / length,
        v = dz / length
      const pos = (t, d = 0) => [a[0] + t * u - d * v, a[1] + t * v + d * u]
      list.push({ index: i, a, b, length, u, v, pos, rotation: -Math.atan2(dz, dx), outer: ring === q.p })
    }
  }
  return list
}
function vestibule(kit, q, side, t, b, g, rail, lamp) {
  const { rotation: r, pos } = side
  const W = Math.min(side.length - 0.23, 7.8)
  if (W < 2.7) return
  const entry = pos(t, 1.91)
  kit.wash(...entry, W + 2.4, 8.12, 0.65)
  kit.glint(entry[0], 2.97, entry[1], 1.65)
  function box(batch, dx, y, z, w, h, d, c) {
    const [x, Z] = pos(t + dx, z)
    batch.box(x, y, Z, w, h, d, c, r)
  }
  box(b, 0, 1.898, 0.129, W, 3.74, 0.23, 0x6e5143)
  box(g, 0, 1.51, 0.268, W - 0.49, 2.95, 0.072, 0x203941)
  for (let j = -2; j <= 2; j++) {
    box(rail, (j * (W - 0.5)) / 4, 1.53, 0.337, 0.081, 3, 0.114, 0xbfbfaf)
    if (abs(j) === 1) {
      box(rail, j * 0.24, 1.28, 0.488, 0.039, 0.71, 0.076, 0xd1c192)
      for (const y of [1.02, 1.54]) box(rail, j * 0.24, y, 0.379, 0.062, 0.059, 0.217, 0xb7a57c)
    }
  }
  box(b, 0, 3.19, 1.05, W + 0.61, 0.234, 2.29, 0xbec1b4)
  box(lamp, 0, 3.045, 1.81, W - 0.41, 0.04, 0.079, 0xd5bbb1)
  box(b, 0, 3.718, 0.466, W + 0.124, 0.907, 0.31, 0x2c5146)
  if (q.name) {
    const [x, z] = pos(t, 0.6236)
    kit.text(q.name, x, 3.713, z, W - 0.25, 0.876, r, { color: '#ffedc6' })
  }
  for (let s of [-1, 1]) {
    box(b, s * (W * 0.5 - 0.17), 1.52, 1.73, 0.29, 3.06, 0.29, 0xccb69b)
    box(b, s * (W * 0.5 + 0.47), 0.29, 1.56, 0.72, 0.54, 0.7, 0x806350)
    const [x, z] = pos(t + s * (W * 0.5 + 0.47), 1.56)
    rail.sphere(x, 0.83, z, 0.83, 0.82, 0.885, 0x506c39, 8, 4)
  }
}
function block(kit, q, materials) {
  const {
    id,
    name,
    kind,
    c: [x, z],
    height: h,
    floors: n,
  } = q
  const title = (name || '楼群附楼') + ' · ' + id
  kit.owner(title)
  const [wall, accent, , border] = paint(kind).map(hex)
  const structure = new Stone(),
    bays = new Stone()
  const roof = kit.cell('屋面与机房', 'masonry', x, z, 650, 245)
  const shade = kit.cell('挑檐与雨棚', 'masonry', x, z, 291, 177)
  const lights = kit.cell('门厅照明', 'glow', x, z, 143, 180, false)
  const rail = kit.cell('空调与栏杆', 'metal', x, z, 116, 110, false)
  const glass = kit.cell('门窗玻璃', 'glass', x, z, 175, 178, false)
  const f = h / n,
    lower = 0.056
  const rng = random(Number(id))
  const edges = sections(q)
  const category = byKind[kind] || kind
  const m = materials[category] ?? (materials[category] = facade(category, kit))
  const research = kind === 'research' || kind === 'admin'
  const entrance = q.entry
    ? edges.find((e) => e.outer && e.index === q.entry.edge)
    : edges
        .filter((e) => e.outer && e.length > 4.8)
        .sort((a, b) => {
          const score = (e) => Math.min(30, e.length) + Math.abs(e.u) * 7
          return score(b) - score(a)
        })[0]
  for (const e of edges) {
    const { a, b, length: len, pos, rotation: r } = e
    const width = research ? 3.34 : 4.33
    const count = Math.max(1, Math.round(len / width)),
      span = len / count
    const loft = kind === 'link'
    if (loft) {
      for (let k = 1; k < n; k++) {
        const y = 0.27 + k * f
        // Continuous slabs and mitred rails are assembled after the posts.
        for (let j = 0; j < count; j++) {
          const [u, v] = pos((j + 0.5) * span)
          structure.box(u, y + f * 0.5, v, 0.35, f - 0.174, 0.35, border, r)
          for (let m = 0; m < 4; m++) {
            const [o, p] = pos((j + (m + 0.5) / 4) * span, 0.044)
            rail.box(o, y + 0.787, p, 0.033, 0.91, 0.033, 0x716c5e)
          }
        }
      }
      continue
    }
    if (kind === 'dining' && frontage(q, e, bays)) continue
    if (len < 1.87) {
      structure.quad([a[0], lower, a[1]], [b[0], lower, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], wall)
      continue
    }
    bays.quad(
      [a[0], lower, a[1]],
      [b[0], lower, b[1]],
      [b[0], h, b[1]],
      [a[0], h, a[1]],
      0xffffff,
      count / 4,
      n / 4,
      rng() > 0.5 ? 0.25 : 0,
      0
    )
    structure.bar(a, b, 0.28, 0.19, 0.46, 0x978876, 0.017, -0.263)
    if (len < 3.18) continue
    for (let k = 1; k <= n; k++) {
      const y = k * f
      shade.bar(a, b, y - 0.076, 0.363, 0.144, border, 0.12, -0.153)
      if (!research) shade.bar(a, b, y - 0.31, 0.262, 0.226, accent, 0.09, -0.136)
    }
    for (let j = 0; j <= count; j++) {
      const [X, Z] = pos(j * span, 0.08)
      if (j < count && (research || kind === 'engineering' || kind === 'class' || j % 2 === 0)) {
        shade.box(X, h / 2, Z, research ? 0.35 : 0.236, h, 0.29, research ? accent : border, r)
      }
      if (j === count || !(research && j % 3 === 0) || len < 6.8) continue
      // Utility grilles and service drops vary by floor. Keep the glazing clear.
      for (let k = 1; k < n; k++) {
        if (rng() > 0.76) continue
        const y = f * k + 0.34,
          [X, Z] = pos(j * span + 0.59, 0.267)
        rail.box(X, y, Z, 0.85, 0.56, 0.438, 0xb6b1a3, r)
        const [u, v] = pos(j * span + 0.57, 0.49)
        rail.box(u, y, v, 0.59, 0.35, 0.022, 0x67685f, r)
        for (let j = 0; j < 3; j++) {
          rail.box(u - 0.018 * e.v, y - 0.124 + 0.12 * j, v + 0.018 * e.u, 0.56, 0.023, 0.016, 0xdce0d9, r)
        }
      }
    }
  }
  structure.poly(q, h + 0.036, kind === 'link' ? 0xafa799 : 0xbdb7a9)
  if (kind === 'link') {
    for (let k = 1; k < n; k++) {
      const y = 0.27 + k * f
      structure.prism(q, y - 0.184, y + 0.188, 0xd2c5af, 0xc4b6a3)
      structure.border(q, y, 0.405, 0.362, wall)
      shade.border(q, y + 0.391, 0.165, 0.461, accent)
      shade.border(q, y + 1.21, 0.086, 0.082, 0x74695b)
    }
  }
  structure.border(q, h + 0.257, 0.23, 0.56, kind === 'class' ? 0xdcdacb : accent)
  if (kind !== 'link' && entrance) {
    const length = entrance.length
    if (kind !== 'dining') vestibule(kit, q, entrance, q.entry?.t ?? length / 2, shade, glass, rail, lights)
    if (length > 14.8) {
      const loc = entrance.pos(length * 0.48, -4.3)
      const a = entrance.rotation
      roof.box(loc[0], h + 1.298, loc[1], Math.min(length * 0.49, 9), 2.5, 5.01, 0xc7b9a4, a)
      roof.box(loc[0], h + 2.636, loc[1], Math.min(length * 0.49, 9) + 0.26, 0.195, 5.27, 0xe5dbc6, a)
      if (length > 22)
        for (let j = 0; j < 4; j++) {
          const [u, v] = entrance.pos(3.19 + 2 * j, -2.4)
          roof.box(u, h + 0.51, v, 1.63, 0.97, 1.56, 0xbdbcb3, a)
          roof.cyl(u, h + 0.956, v, 0.637, 0.617, 0.154, 0x555a56, 9)
          roof.cyl(u, h + 1.092, v, 0.091, 0.078, 0.096, 0x999995, 6)
        }
    }
  }
  kit.finish(structure, title, 'masonry', 2200, true, '女儿墙与屋面')
  kit.finish(bays, title, m, 2200, true, '主立面')
}
import { publicService } from './publicService.js'
import { lan } from './lan.js'
import { businessSchool } from './business.js'
import { southScience } from './southScience.js'
import { scienceNorth } from './scienceNorth.js'
import { environmentCollege } from './environmentCollege.js'
import { geography } from './geography.js'
import { mediaCentre } from './media.js'
import { southCollege } from './southCollege.js'
import { northGallery } from './northGallery.js'
import { northFaculties } from './north.js'
import { xiaoGarden } from './xiao.js'
export function academic(kit) {
  school(kit)
  const mats = {}
  for (const q of survey.buildings) {
    if (lan(kit, q) || publicService(kit, q)) continue
    if (q.id === '19151653') {
      businessSchool(kit, q)
      continue
    }
    if (q.id === '1388478313') {
      mediaCentre(kit, q)
      continue
    }
    if (
      southScience(kit, q) ||
      scienceNorth(kit, q) ||
      environmentCollege(kit, q) ||
      geography(kit, q) ||
      southCollege(kit, q)
    )
      continue
    if (q.id === '1388507285') {
      northGallery(kit, q)
      continue
    }
    if (q.kind === 'north') {
      northFaculties(kit, q)
      continue
    }
    if (q.id === '19150549') {
      xiaoGarden(kit, q)
      continue
    }
    if (isSchool(q) || q.kind === 'works' || computing(kit, q)) continue
    if (q.kind === 'library' || q.kind === 'stand') continue
    if (q.kind === 'pool') {
      kit.owner(q.name + ' · ' + q.id)
      pool(kit, q)
      continue
    }
    if (q.kind === 'gym') {
      kit.owner('体育馆')
      stadium(kit)
      continue
    }
    if (q.kind === 'admin' || q.id === '1388410635') {
      conferenceCentre(kit, q)
      continue
    }
    if (q.kind === 'dorm') {
      residence(kit, q, sections(q))
      continue
    }
    block(kit, q, mats)
    if (q.kind === 'dining') dining(kit, q)
  }
}
