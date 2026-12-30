import data from '../../data/sysu.json' with { type: 'json' }
import { face } from './pavilion.js'
import { frame } from './hallPlan.js'
import { geoWing as v, studioBlocks, geoStudios } from './geoWingPlan.js'
import { X, Z } from './gpSite.js'
import { floorFinish } from './floorFinish.js'
import { indoorMesh } from './indoorMesh.js'
import { architect, board, openFrame } from './collegeShell.js'
import { printmaker } from './exhibition.js'
import { workroom } from './geoWorkroom.js'
import { geoAtlas } from './geoAtlas.js'
const { atan2, ceil, PI } = Math
const cove = 0xf3eee6,
  green = 0x2a5649,
  bronze = 0x926c46,
  ink = 0x273f4c,
  iron = 0x465052,
  metal = 0xaeb1af
const sides = [-1, 1]
const sector = (z) => (z > 17 ? 'C' : z < -18 ? 'A' : 'B')
const base = frame(X, Z, 0)
function windows(g, group) {
  const { lobby, panes, trim } = g
  for (const q of v.windows) {
    if (sector(q.z) !== group) continue
    const { x, z, a, width: w, level: k } = q
    const f = face(x, z, -a, w),
      n = ceil(w / 2.663)
    const y = v.ground(k),
      h = v.pitch(k)
    f.box(lobby, 0, y + 0.491, 0.027, w + 0.078, 1.038, 0.23, cove)
    f.box(lobby, 0, y + 0.99, 0.068, w + 0.071, 0.14, 0.414, 0xc0b6a9)
    f.box(lobby, 0, y + h - 0.715, 0.024, w + 0.101, 0.782, 0.239, cove)
    f.pane(panes, -w * 0.5, w * 0.5, y + 1.027, y + h - 1.055, 0.028, 0x87a791)
    for (let j = 0; j <= n; j++) {
      const u = w * (j / n - 0.5)
      f.box(trim, u, y + h * 0.5, 0.104, 0.111, h - 1.939, 0.176, green)
      f.box(trim, u, y + h * 0.5, 0.186, 0.059, h - 2.117, 0.043, 0x83a390)
    }
    f.box(trim, 0, y + h - 1.671, 0.149, w + 0.109, 0.093, 0.128, green)
    f.box(trim, 0, y + h - 1.094, 0.151, w + 0.109, 0.101, 0.149, green)
    f.box(trim, 0, y + 1.136, 0.169, w + 0.091, 0.117, 0.13, green)
  }
  for (const q of v.gates) {
    if (sector(q.z) !== group) continue
    const f = face(q.x, q.z, PI - q.a)
    f.box(lobby, 0, 3.927, 0.296, 8.816, 1.593, 0.368, cove)
    for (const s of sides) f.box(lobby, s * 3.336, 1.607, 0.216, 2.171, 3.221, 0.331, cove)
    board(g, f, group + ' 座  ·  出口', 3.519, 0.442, 3.637, 0.646, 'EXIT', green)
  }
}

function portals(g, letter) {
  for (const q of geoStudios) {
    if (letter !== sector(q.z)) continue
    const { s, x, k, w, front, name } = q
    const f = face(x, front, s === 1 ? PI : 0, w)
    const y = v.ground(k),
      h = v.pitch(k)
    for (const side of sides) {
      const length = (w - 3.112) * 0.5
      f.box(g.lobby, side * (length * 0.5 + 1.562), y + 1.583, 0, length + 0.024, 3.188, 0.23, cove)
      f.box(g.trim, side * (length * 0.5 + 1.563), y + 0.229, 0.067, length - 0.279, 0.328, 0.351, 0x637676)
    }
    f.box(g.lobby, 0, y + h * 0.5 + 1.377, 0.016, w + 0.017, h - 3.537, 0.244, cove)
    openFrame(g, f, 2.994, 3.127, -0.015, y)
    board(g, f, name, y + 3.508, 0.158, 4.667, 0.681, '地理科学与规划学院', green)
    board(g, face(x, front, f.dir + PI), '出口', y + 3.497, 0.141, 2.417, 0.556, 'EXIT', green)
  }
}

function stairs(g, letter) {
  const { trim } = g
  for (const t of v.flights) {
    if (sector(t.z) !== letter) continue
    const a = atan2(t.sn, t.cs),
      f = face(t.x, t.z, a, t.w)
    const y = t.base + 2.89
    board(
      g,
      f,
      t.level + 1 + 'F  ↑  ' + (t.level + 2) + 'F',
      y,
      0.073,
      1.866,
      0.524,
      letter + '  /  楼梯',
      green
    )
    for (const s of sides) f.box(trim, s * 0.766, y + 0.339, 0.083, 0.039, 0.389, 0.052, bronze)
    f.box(g.lobby, 0, y + 0.27, 0, t.w + 0.221, 0.417, 0.129, cove)
  }
}

function workLights(g, q) {
  const y = v.ground(q.k + 1) - 0.566
  const { x, z, w, d } = q
  const n = ceil(w / 4.613)
  for (let i = 0; i < n; i++) {
    const a = x + w * ((i + 0.5) / n - 0.5)
    g.trim.box(a, y - 0.181, z, 0.069, 0.067, d - 0.496, ink)
    for (const side of sides) {
      g.trim.box(a, y - 0.092, z + side * d * 0.357, 0.038, 0.298, 0.039, iron)
      for (const j of [0, 1]) {
        const b = z + side * d * (0.128 + j * 0.204)
        g.trim.box(a, y - 0.215, b, 0.884, 0.069, 0.908, metal)
        g.lamps.box(a, y - 0.243, b, 0.792, 0.041, 0.826, 0xf8f4e6)
      }
    }
  }
}

function decorate(g, f, k, i, print) {
  if (f.len < 3.123) return
  const { len, x, z } = f
  if (
    geoStudios.some(
      (t) => t.k === k && Math.abs(t.x - x) < t.w * 0.5 + 0.2 && Math.abs(t.z - z) < t.d * 0.5 + 0.2
    )
  )
    return
  const y = v.ground(k),
    group = sector(z)
  if (len > 6.7) {
    const n = ceil(len / 6.967)
    for (let j = 0; j < n; j++) {
      const u = ((j - (n - 1) * 0.5) * len) / n
      if ((i + j) % 3 === 0 && len / n > 3.334) {
        print((i + j + k) % 8, ...f.pos(u, y + 1.976, 0.129), Math.min(2.971, len / n - 0.443), f.dir, false)
      } else {
        f.box(g.joinery, u, y + 1.478, 0.089, 1.831, 2.847, 0.128, 0x804d35)
        f.box(g.lobby, u, y + 1.485, 0.172, 1.684, 2.729, 0.078, 0xa57254)
        f.box(g.trim, u, y + 1.44, 0.213, 0.054, 2.661, 0.043, bronze)
        for (const s of sides) {
          f.box(g.lobby, u + s * 0.397, y + 1.986, 0.214, 0.564, 0.846, 0.046, 0x456b6f)
          f.box(g.trim, u + s * 0.105, y + 1.186, 0.251, 0.068, 0.384, 0.116, 0xbfa882)
        }
        f.box(g.trim, u, y + 2.968, 0.08, 1.949, 0.114, 0.219, iron)
        f.box(g.lamps, u, y + 2.925, 0.169, 1.827, 0.043, 0.143, 0xffe7b4)
      }
    }
  } else if (i % 3 === 0) {
    board(
      g,
      f,
      '地理科学与规划学院',
      y + 2.166,
      0.105,
      2.896,
      0.816,
      group + ' 座  /  ' + (k + 1) + 'F',
      green
    )
  } else {
    f.box(g.joinery, 0, y + 0.719, 0.094, len - 0.233, 1.248, 0.141, 0xa29575)
    f.box(g.trim, 0, y + 1.342, 0.118, len - 0.289, 0.093, 0.177, 0x695740)
  }
}
function planFor(group) {
  const select = (z) => sector(z) === group
  const layout = {
    ...v.layout,
    levels: v.layout.levels.map((row) => ({
      slabs: row.slabs.filter((s) => select(s.p[0][1])),
      walls: row.walls.filter((s) => select(s[0][1])),
    })),
    paths: v.layout.paths.filter((s) => select(s[0][1])),
  }
  return { ...v, layout, flights: v.flights.filter((s) => select(s.z)) }
}
export function geoRooms(kit) {
  const surface = floorFinish(kit, 'geoWing', v.layout.levels, {
    left: -154,
    top: -73,
    size: 148,
    draw(c, shade, row, i) {
      for (const q of studioBlocks[i]) shade(q.x, q.z, q.w, q.d, q.name === 'studio' ? 0.311 : 0.349)
      for (const p of row.walls) {
        c.beginPath()
        for (const q of p) c.lineTo(...q)
        c.lineJoin = 'round'
        c.lineWidth = 1.816
        c.strokeStyle = 'rgba(46,38,18,.091)'
        c.stroke()
        c.lineWidth = 0.826
        c.strokeStyle = 'rgba(46,38,18,.111)'
        c.stroke()
      }
    },
  })
  const maps = geoAtlas(kit)
  for (const [letter, id] of [
    ['A', '1388478303'],
    ['B', '1388478302'],
    ['C', '1388478301'],
  ]) {
    const g = architect(
      kit,
      data.buildings.find((q) => q.id === id),
      base
    )
    const print = printmaker(g)
    g.tile = g.layer('地理学院 · 走廊与楼梯', surface.material, 443)
    g.paper = g.layer('地理学院 · 东校园分幅图', maps, 162, false)
    indoorMesh(g, planFor(letter), {
      tone: 0xf0e7d7,
      wall: 0xf5f0e1,
      rail: 0x929880,
      base: 0x68533e,
      floor: surface,
      wallDetail: (...p) => decorate(...p, print),
    })
    windows(g, letter)
    stairs(g, letter)
    portals(g, letter)
    for (const q of geoStudios) if (sector(q.z) === letter) workLights(g, q)
    workroom(g, letter)
    g.commit()
  }
}
