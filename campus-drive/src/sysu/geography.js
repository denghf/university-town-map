// The front elevation follows the teaching staff's public photograph of
// the School of Geography and Planning. Service walls are interpretations
// within the mapped footprints. Angles for the radial hall are in degrees.
import * as T from 'three'
import { architect, elevations, rooftop, redBrick, board, openFrame } from './collegeShell.js'
import { forecourt, horizontal, vertical } from './geoPlaza.js'
import { printmaker } from './exhibition.js'
import { frame } from './hallPlan.js'
import { face } from './pavilion.js'
import { buildLectures } from './geoLecture.js'
import { geoEnvelope } from './geoEnvelope.js'
import { geoRooms } from './geoWings.js'
import { clockTower } from './clockTower.js'
import { b210 } from './geoMeeting.js'
import { X, Z, rad, front, rear, local, upper as h } from './gpSite.js'
import { pitch } from './gpPlan.js'
const { PI, cos, tan } = Math
const ivory = 0xefeada,
  grey = 0xa1998a,
  green = 0x2e5554,
  bronze = 0x735b43,
  iron = 0x514944,
  silver = 0xbdb5a3
const wall = new T.Color(1.259, 1.466, 1.552)
const origin = frame(X, Z, 0)
const doorTop = h + 3.163,
  ceiling = h + 4.19
const course = 4.605
function along(r, a, w = pitch) {
  const p = local(r, a)
  return face(p[0], p[1], PI * 0.5 + a * rad, r * tan(w * 0.5 * rad) * 2)
}
function lowerBay(g, f, door) {
  const { brick, plaster, panes, trim, steel, lamps } = g
  const { box, pane, len } = f
  const span = door ? 4.269 : 4.499
  const fallback = (len - span) * 0.5
  for (const s of [-1, 1]) {
    const u = (len - fallback) * 0.5 * s
    box(brick, u, h + 2.209, 0, fallback - 0.021, 4.516, 0.363, wall)
    if (!door) box(trim, s * 0.5 * span, h + 1.542, 0.096, 0.108, 3.164, 0.247, 0xded4c0)
    box(plaster, u, h + 0.193, 0.024, fallback + 0.018, 0.462, 0.487, grey)
  }
  box(brick, 0, h + 3.798, -0.002, span + 0.143, 1.608, 0.368, wall)
  box(steel, 0, doorTop - 0.087, 0.112, span + 0.217, 0.241, 0.228, 0xd9ceb0)
  if (door) {
    openFrame(g, f, span - 0.302, 3.072, 0.105, h)
    box(steel, 0, h + 3.431, 0.794, span + 1.26, 0.129, 2.297, bronze)
    box(plaster, 0, h + 3.431, 0.754, span + 0.972, 0.163, 2.136, 0x676465)
    box(lamps, 0, h + 3.302, 1.659, span - 0.13, 0.138, 0.145, 0xffddab)
    for (const s of [-1, 1]) {
      steel.beam(f.pos(s * 2.134, h + 4.318, 0.043), f.pos(s * 2.134, h + 3.468, 1.937), 0.035, silver)
    }
  } else {
    box(brick, 0, h + 0.488, 0, span + 0.141, 0.998, 0.324, wall)
    box(plaster, 0, h + 1.031, 0.041, span + 0.271, 0.182, 0.469, ivory)
    for (let j = -1; j < 2; j++) box(steel, j * span * 0.25, h + 2.036, 0.004, 0.082, 1.941, 0.13, 0xb2ad9c)
    box(steel, 0, h + 2.555, 0.113, span + 0.067, 0.111, 0.137, silver)
    pane(panes, -span / 2, span / 2, h + 0.984, h + 3.083, 0.012, 0x589aa8)
    pane(panes, span / 2, -span / 2, h + 1, h + 3.046, -0.031, 0x74a3af)
  }
}
function facadeBays(g) {
  const { plaster, steel, glass, lamps, brick, top, tile, lobby } = g
  const lo = -pitch * 5.5,
    hi = pitch * 7.5,
    n = 65
  const r = front * cos(pitch * 0.5 * rad)
  const print = printmaker(g)
  vertical(brick, rear, lo, hi, 0.027, h - 0.113, wall, n, true)
  vertical(brick, rear, lo, hi, ceiling, top + 0.912, wall, n, true)
  vertical(brick, front, lo, hi, 0.018, h + 0.068, redBrick, n)
  vertical(brick, front, lo, hi, top, top + 0.926, redBrick, n)
  horizontal(tile, front - 0.132, rear + 0.116, lo, hi, h + 0.011, 0xe1d5ba, n)
  horizontal(plaster, front - 0.488, rear + 0.384, lo, hi, top + 0.993, ivory, n)
  for (const ext of [-1, 1])
    vertical(
      plaster,
      ext < 0 ? front - 0.493 : rear + 0.373,
      lo,
      hi,
      top + 0.529,
      top + 0.993,
      ivory,
      n,
      ext > 0
    )
  for (let j = -5; j <= 7; j++) {
    const a = j * pitch
    const f = along(r, a),
      { box, len, pane } = f
    const half = len * 0.5
    const back = along(rear * cos(pitch * 0.5 * rad), a)
    const door = j === -5 || !j || j === 7
    lowerBay(g, f, door)
    box(lobby, 0, ceiling + 0.137, -2.147, len + 0.068, 0.278, 4.709, ivory)
    box(lamps, 0.02, ceiling - 0.049, -2.151, 3.438, 0.124, 0.314, 0xffdaa2)
    if (j && !door) {
      back.box(lobby, 0, h + 2.058, 0, back.len - 0.03, 4.318, 0.256, 0xede6d0)
      back.box(steel, 0, h + 0.153, 0.123, back.len - 0.094, 0.327, 0.106, bronze)
      const d = back.pos(0, h + 2.125, 0.133)
      print((j + 5) % 8, ...d, 2.714, back.dir)
    } else if (j) {
      const w = (back.len - 3.235) * 0.5
      for (const s of [-1, 1])
        back.box(lobby, (back.len - w) * 0.5 * s, h + 2.064, 0.004, w, 4.253, 0.282, cream)
      back.box(lobby, 0, h + 3.72, 0.027, 3.315, 1.131, 0.309, cream)
      openFrame(g, back, 3.134, 3.272, 0.053, h)
      board(
        g,
        back,
        j < 0 ? 'A 座　东厅' : 'C 座　东厅',
        h + 3.694,
        0.168,
        3.188,
        0.534,
        'SCHOOL OF GEOGRAPHY'
      )
    } else {
      const w = (back.len - 4.379) * 0.5
      for (const s of [-1, 1])
        back.box(lobby, s * (back.len - w) * 0.5, h + 2.104, 0.004, w, 4.223, 0.312, cream)
    }
    back.box(steel, back.len * 0.5, h + 2.035, 0, 0.311, 4.277, 0.339, green)
    const y0 = h + course
    pane(glass, -half, half, y0, top, -0.113, 0xc4dcd8, 0.37, 0.496, j * 0.37, 0.247)
    back.pane(
      glass,
      back.len * 0.498,
      -back.len * 0.498,
      y0,
      top,
      -0.178,
      0xf9eddf,
      0.393,
      0.512,
      0.31,
      0.482
    )
    for (let k = 0; k < 3; k++) {
      const y = y0 + k * course
      box(plaster, 0, y - 0.069, 0.017, len - 0.041, 0.496, 0.651, ivory)
      box(steel, 0, y + 0.261, 0.057, len - 0.069, 0.121, 0.411, green)
      box(steel, 0, y + 2.875, -0.041, len - 0.168, 0.071, 0.238, 0xc6cabc)
      if (k === 1) {
        box(brick, 0, y + 0.729, 0.017, len - 0.079, 0.984, 0.509, redBrick)
        box(steel, 0, y + 1.257, 0.069, len - 0.076, 0.059, 0.621, bronze)
      } else box(plaster, 0, y + 0.658, 0.088, len - 0.073, 0.733, 0.589, ivory)
      for (const v of [-0.32, -0.166, 0, 0.166, 0.32])
        box(steel, v * len, y + 2.719, -0.073, v ? 0.066 : 0.125, 3.407, 0.147, 0xcccac1)
      back.box(brick, 0, y + 0.352, -0.038, back.len - 0.066, 1.082, 0.371, wall)
    }
    const t = along(front, a + pitch * 0.5)
    t.box(plaster, 0, y0 + 6.689, 0.019, j % 2 === 0 ? 1.048 : 0.493, 13.7, 0.954, ivory)
    t.box(steel, 0, y0 + 6.743, 0.48, 0.093, 13.621, 0.086, green)
    t.box(brick, 0, h + 2.191, 0, 0.178, 4.527, 0.411, redBrick)
    box(plaster, 0, top - 0.058, 0.306, len - 0.066, 0.542, 1.216, ivory)
    box(steel, 0, top + 0.871, 0.49, len - 0.034, 0.079, 0.158, bronze)
    for (let k = -2; k <= 2; k++) box(steel, k * 1.238, top + 1.316, 0.067, 0.052, 0.802, 0.052, iron)
    box(steel, 0, top + 1.659, 0.067, len - 0.024, 0.048, 0.074, iron)
  }
  // Each raised gold glyph lies in its own tangent plane. They read
  // left-to-right from the centre of the fan, including from street level.
  Array.from('地理科学与规划学院').forEach((text, i) => {
    const f = along(front + 0.251, 6.81 + (4 - i) * 4.675)
    f.box(steel, 0, top + 2.287, 0, 0.124, 3.064, 0.282, bronze)
    for (const y of [1.922, 3.193]) f.box(steel, 0, top + y, 0.014, 1.574, 0.121, 0.383, bronze)
    g.tag(text, ...f.pos(0.039, top + 2.638, 0.184), 2.664, 3.01, f.dir, {
      font: '800 103px "Songti SC",serif',
      color: '#45301d',
    })
    g.tag(text, ...f.pos(0, top + 2.703, 0.188), 2.664, 3.006, f.dir, {
      font: '800 103px "Songti SC",serif',
      color: '#ffcc63',
    })
  })
  for (const a of [lo, hi]) {
    const p = local(54.672, a)
    plaster.box(p[0], h + 2.184, p[1], 4.579, 4.316, 0.282, 0xb7a689, a * rad)
  }
}
const cream = 0xe3dcc8
function southPorch(g) {
  const { brick, plaster, roof, lamps, steel } = g
  const a0 = 51.75,
    a1 = 96.5,
    N = 7,
    step = (a1 - a0) / N
  horizontal(roof, front - 0.073, rear + 0.051, a0, a1, 10.137, 0xc3b7a0, 35)
  horizontal(roof, front - 0.012, rear + 0.007, a0, a1, h - 0.029, 0xc5aa8c, 35)
  for (const r of [front, rear]) {
    vertical(brick, r, a0, a1, 0, h + 0.157, wall, 35, r === rear)
    vertical(brick, r, a0, a1, 8.982, 10.052, redBrick, 35, r === rear)
    vertical(plaster, r, a0, a1, 10.052, 10.147, ivory, 35, r === rear)
    for (let j = 0; j <= N; j++) {
      const a = a0 + j * step,
        f = along(r, a, step)
      f.box(brick, 0, h + 2.104, 0, 1.307, 4.391, 0.444, wall)
      f.box(plaster, 0, h + 0.351, 0.082, 1.533, 0.807, 0.492, grey)
      if (j === N) continue
      const b = along(r * cos((step * rad) / 2), a + step / 2, step)
      b.box(steel, 0, h + 1.133, 0, b.len - 0.842, 0.084, 0.114, bronze)
      for (let k = -4; k <= 4; k++) b.box(steel, k * 0.468, h + 0.576, 0, 0.054, 1.211, 0.057, silver)
      if (r === front) b.box(lamps, 0, 8.957, -0.144, 2.413, 0.119, 0.174, 0xf9d7a1)
    }
  }
}

function wings(g, id) {
  const n = id % 10
  const options =
    n === 3
      ? {
          omit: [0, 1, 2, 3, 6, 26, 27, 28, 30],
          perimeter: g.p.slice(4),
          terraces: [20, 23, 26],
          closed: [21, 22, 24],
          curtainWall: [10, 13],
        }
      : n === 2
        ? { omit: [5, 6, 18, 21, 22, 23, 24], terraces: [0], curtainWall: [10, 12] }
        : { omit: [0, 9, 18, 24, 30, 31], terraces: [26], curtainWall: [8, 10] }
  elevations(g, { ...options, tone: redBrick })
  if (n === 3) clockTower(g)
  const at = n === 1 ? 50.43 : n === 2 ? 1 : -49.5
  rooftop(g, -111, at, 12.892, 7.928, 2.311)
  rooftop(g, -75, at, 8.426, 9.72, 2.329)
  geoEnvelope(g, n)
}
export function geography(kit, q) {
  const id = Number(q.id)
  if (id < 1388478300 || id > 1388478303 || !id) return false
  const g = architect(kit, q, origin, q.name || '樱园4号 · 钟楼广场')
  if (id === 1388478300) {
    forecourt(g)
    facadeBays(g)
    southPorch(g)
    b210(g)
  } else wings(g, id)
  g.commit()
  if (id === 1388478301) geoRooms(kit)
  if (id === 1388478303) buildLectures(kit, q)
  return true
}
