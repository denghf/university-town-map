import { upperScience } from './lanExhibits.js'
import { frame } from './hallPlan.js'
import { face, pavilion } from './pavilion.js'
import { openFrame, board } from './collegeShell.js'
import { indoorMesh } from './indoorMesh.js'
import { floorFinish } from './floorFinish.js'
import { shopGlass } from './materials.js'
import { computingVenue as venue, displayUnits } from './computingPlan.js'
import { largeModels, posters, modelMaterials, exhibits } from './computingDisplays.js'
import { meeting } from './computingTalk.js'

const { PI, atan2, ceil, cos, sin } = Math
const { x: X, z: Z, h, levels } = venue.layout
const white = 0xf2ebda,
  warm = 0xd1c5b2,
  slate = 0x404747,
  silver = 0x959c9a
const navy = 0x1d3b5d,
  dark = 0x2e2421,
  red = 0x763528
const sides = [-1, 1]

function lighting(g) {
  const { lamps, trim, lobby } = g
  function strips(k, x, z, d, w, n, r = 0) {
    const f = face(x, z, r)
    const y = venue.ground(k) + venue.pitch(k) - 0.655
    for (let j = 0; j < n; j++) {
      const u = w * ((j + 0.5) / n - 0.5)
      f.box(trim, u, y + 0.085, 0, 0.451, 0.173, d, 0x9a9d98)
      f.box(lamps, u, y - 0.007, 0, 0.367, 0.048, d - 0.224, 0xfffbea)
      const m = ceil(d / 2.415)
      for (let i = 1; i < m; i++) f.box(trim, u, y - 0.017, d * (i / m - 0.5), 0.378, 0.036, 0.033, silver)
    }
  }
  strips(0, 51.08, 28.949, 35.98, 19, 4, PI / 2)
  strips(0, 51.12, 10.497, 13.365, 36.258, 6)
  strips(0, 52.684, -1.233, 58.514, 5.189, 3, PI / 2)
  strips(1, 48.797, 0.433, 33.947, 6.116, 2, PI / 2)
  strips(1, 52.246, 10.259, 10.544, 31.892, 5)
  strips(1, 26.843, -10.994, 20.846, 7.235, 2)
  strips(1, -2.573, -18.467, 48.695, 10.557, 3)
  strips(1, -42.911, -18.756, 60.449, 4.811, 1, PI / 2)
  strips(0, -72.752, -35.171, 13.816, 25.373, 5)
  strips(0, -91.472, -21.825, 26.117, 6.794, 2)
  strips(0, -55.114, -20.806, 64.621, 8.548, 2, PI / 2)
  strips(0, -34.212, -2.218, 25.027, 26.283, 6)
  strips(1, -72.811, -29.163, 9.666, 16.59, 3)
  strips(1, -30.635, -10.721, 15.481, 10.385, 2, PI / 2)
  // Rectangular soffit beams and the dark ribbon above the reception.
  lobby.box(50.987, 4.26, 27.568, 35.112, 1.826, 0.618, white)
  trim.box(50.967, 4.209, 27.901, 29.647, 1.384, 0.09, slate)
  board(
    g,
    face(50.993, 27.932, 0),
    '超 算 科 普 教 育 基 地',
    4.221,
    0.041,
    13.376,
    1.101,
    'SUPERCOMPUTING EXHIBITION',
    0x233b4b
  )
  for (const x of [34.423, 67.589]) {
    lobby.box(x, 2.463, 27.562, 1.26, 4.917, 1.314, white)
    trim.box(x, 0.245, 27.567, 1.295, 0.393, 1.361, slate)
  }
}
function openings(g) {
  const { trim, lobby, panes } = g
  for (const q of venue.windows) {
    const f = face(q.x, q.z, -q.a)
    const y = venue.ground(q.level),
      p = venue.pitch(q.level)
    const w = q.width,
      ex = q.key === 'display',
      sky = q.key === 'bridge'
    const n = ceil(w / (ex ? 3.182 : 2.656))
    const lo = y + (ex ? 0.188 : 0.421)
    const top = y + (sky ? p - 0.854 : Math.min(3.953, p - 0.833))
    f.pane(panes, -w * 0.5, w * 0.5, lo, top, 0, ex ? 0x89b5ba : 0x47798b)
    f.box(lobby, 0, (y + lo) * 0.5, 0.034, w + 0.118, lo - y + 0.043, 0.238, ex ? slate : warm)
    f.box(
      lobby,
      0,
      (y + p - 0.502 + top) * 0.5,
      0.021,
      w + 0.101,
      y + p - 0.475 - top,
      0.278,
      ex ? slate : white
    )
    f.box(trim, 0, top - 0.041, 0.017, w + 0.13, 0.114, 0.163, slate)
    if (!ex) f.box(trim, 0, y + 1.137, 0.064, w + 0.109, 0.089, 0.224, silver)
    for (let j = 0; j <= n; j++) {
      const u = w * (j / n - 0.5)
      f.box(trim, u, (lo + top) * 0.5, -0.025, 0.081, top - lo + 0.04, 0.137, ex ? 0x2e3a3a : slate)
    }
  }
  for (const q of venue.gates) {
    const f = face(q.x, q.z, -q.a)
    const span = q.width - 0.036
    openFrame(g, f, span, 3.199)
    for (const s of sides) {
      const x = (2.023 + 0.25 * span) * s
      const d = 4.064 - 0.5 * span
      f.box(trim, x, 1.644, -0.086, d, 3.213, 0.11, slate)
      f.box(panes, x, 1.642, -0.02, d - 0.123, 2.821, 0.062, 0x446773)
    }
    f.box(lobby, 0, 4.158, -0.146, 8.186, 1.973, 0.278, warm)
    f.box(trim, 0, 3.27, 0.01, 8.115, 0.178, 0.394, slate)
    if (q.a === 0) board(g, f, '超算科普展厅', 3.749, 0.026, 5.821, 0.736, 'EXHIBITION HALL', navy)
  }
  for (const t of venue.flights) {
    const f = face(t.x, t.z, atan2(t.sn, t.cs))
    const height = t.base + Math.min(3.289, t.h - 0.952)
    const top = t.base + t.h - 0.411
    board(
      g,
      f,
      t.level ? 2 + t.level + 'F    ↑    ' + (t.x < 0 ? '电子信息' : '超算科普') : '2F　↑　兰园5号连廊',
      height,
      -0.083,
      2.681,
      t.level ? 0.587 : 0.667,
      'GALLERY',
      navy
    )
    for (const s of sides)
      f.box(trim, s * 1.176, (height + 0.151 + top) / 2, -0.08, 0.033, top - height - 0.151, 0.04, slate)
  }
  for (const [x, z, a, k, word, small] of [
    [36.685, 24.686, 0, 0, '科普展厅　↑', 'EXHIBITION'],
    [70.118, 20.516, -PI / 2, 0, '会议室', 'CONFERENCE ROOM'],
    [51.017, 3.578, 0, 0, '天河二号　←　　→　天河星逸', 'VIEWING GALLERY'],
    [15.424, -18.718, PI / 2, 1, '↑　兰园5号 B 座', 'ELECTRONICS'],
    [-21.161, -18.691, -PI / 2, 1, '↑　超算中心', 'SUPERCOMPUTING'],
    [-34.393, -15.223, PI, 0, '光电展示厅', 'PHOTONICS'],
  ]) {
    const f = face(x, z, a),
      d = word.length > 13 ? 7.208 : word === '会议室' ? 3.33 : 4.874
    board(g, f, word, k * h + (k ? 3.124 : 3.363), 0.007, d, 0.796, small, navy)
    const back = word.includes('兰园5号')
      ? '超算中心'
      : word.includes('超算中心')
        ? '兰园5号 B 座'
        : '↑　门厅'
    g.tag(back, ...f.pos(0, k * h + (k ? 3.124 : 3.363), -0.042), d * 0.956, 0.718, a + PI)
    const top = venue.ground(k) + venue.pitch(k) - 0.413,
      low = k * h + (k ? 3.461 : 3.719)
    for (const s of sides) f.box(trim, s * d * 0.38, (top + low) / 2, 0, 0.044, top - low, 0.033, slate)
  }
}
function reception(g, x, z, main) {
  const { lobby, trim, lamps } = g
  const f = face(x, z, main ? 0 : PI)
  const w = main ? 20.472 : 14.065
  const label = main ? '国家超级计算广州中心' : '电子与信息工程学院'
  const sub = main
    ? 'NATIONAL SUPERCOMPUTER CENTER IN GUANGZHOU'
    : 'SCHOOL OF ELECTRONICS AND INFORMATION TECHNOLOGY'
  f.box(lobby, 0, 1.808, -2.109, w, 3.559, 0.396, 0xcfcfc7)
  f.box(trim, 0, 0.205, -1.931, w + 0.042, 0.309, 0.176, 0x423737)
  f.box(lobby, 0, 1.797, -1.886, w - 0.156, 2.791, 0.102, 0xeceae2)
  for (let i = -5; i <= 5; i++) f.box(trim, (w * i) / 12, 1.773, -1.836, 0.012, 2.745, 0.005, 0xc8c7be)
  for (const y of [0.948, 1.812, 2.675]) f.box(trim, 0, y, -1.836, w - 0.217, 0.011, 0.006, 0xc5c7be)
  f.box(trim, 0, 3.214, -1.517, w - 0.014, 0.251, 1.163, silver)
  for (let i = -5; i <= 5; i++)
    lamps.cyl(...f.pos((w * i) / 11.6, 3.032, -1.23), 0.099, 0.102, 0.117, 0xfff9eb, 10)
  const loc = (u, y, v) => f.pos(u, y, v)
  g.tag(label, ...loc(0, 2.162, -1.8318), main ? 10.392 : 9.57, 1.127, f.dir, {
    sub,
    color: main ? '#1b4474' : '#234544',
    font: '700 85px "Songti SC",serif',
  })
  if (main) {
    for (const [i, t] of ['天', '河'].entries())
      g.tag(t, ...loc(-8.367, 2.267 - i * 1.107, -1.832), 1.342, 1.193, f.dir, {
        font: '700 110px "Kaiti SC",serif',
        color: '#762e26',
      })
    f.box(lobby, 8.492, 1.764, -1.806, 2.996, 2.678, 0.136, red)
    for (let i = 0; i < 7; i++)
      f.box(trim, 8.49, 2.314 - i * 0.236, -1.734, 2.503 - 0.197 * (i % 3), 0.045, 0.02, 0xc09458)
  }
  const d = main ? 13.833 : 9.779
  f.box(trim, 0, 0.208, 1.386, d - 0.117, 0.34, 1.266, dark)
  f.box(lobby, 0, 0.735, 1.399, d, 0.934, 1.39, 0xf0eee5)
  f.box(trim, 0, 1.246, 1.411, d + 0.057, 0.141, 1.453, main ? 0x6f3727 : navy)
  for (let i = -1; i <= 1; i++) {
    f.box(trim, i * d * 0.234, 1.441, 1.119, 0.129, 0.382, 0.132, slate)
    f.box(trim, i * d * 0.234, 1.618, 1.118, 0.711, 0.393, 0.098, 0x313438)
  }
  for (let i = -3; i <= 3; i++) f.box(trim, i * 0.126 * d, 0.756, 2.102, 0.009, 0.848, 0.017, 0xb8aca1)
}
function furnishings(g) {
  for (const [i, x, z, w, d, , name] of displayUnits) {
    const y = i * h
    if (name === 'reception' || name === 'info') reception(g, x, z, name === 'reception')
    if (name === 'chairs' || name === 'seat' || name === 'bench') {
      const side = w > d ? PI : x < -50 ? -PI / 2 : x < 0 ? PI / 2 : -PI / 2
      const f = face(x, z, side)
      const n = 4
      for (let j = 0; j < n; j++) {
        const u = (j - 1.5) * 0.843
        f.box(g.lobby, u, y + 0.541, 0, 0.782, 0.142, 0.7, 0x396372)
        f.box(g.lobby, u, y + 0.924, -0.317, 0.771, 0.653, 0.157, 0x477687)
        f.box(g.trim, u, y + 0.354, 0, 0.106, 0.279, 0.176, slate)
      }
      f.box(g.trim, 0, y + 0.257, 0, 3.114, 0.14, 0.113, slate)
      for (const s of sides) {
        f.box(g.trim, s * 1.086, y + 0.156, 0, 0.145, 0.257, 0.093, slate)
        f.box(g.trim, s * 1.086, y + 0.095, 0, 0.327, 0.089, 0.797, slate)
      }
    }
    if (name === 'plant') {
      g.lobby.cyl(x, y + 0.042, z, 0.502, 0.374, 0.675, warm, 14)
      g.trim.cyl(x, y + 0.703, z, 0.452, 0.41, 0.046, 0x584227, 12)
      for (let j = 0; j < 13; j++) {
        const a = j * 2.39 + x
        const r = 0.414 - 0.019 * j,
          high = y + 1.42 + j * 0.082
        const u = x + r * cos(a),
          v = z + r * sin(a)
        g.trim.beam([x, y + 0.697, z], [u, high - 0.135, v], 0.019, 0x4a5c21, 5)
        g.lobby.sphere(u, high, v, 0.263, 0.662, 0.241, j % 3 === 0 ? 0x498647 : 0x2f6742, 6, 4)
      }
    }
  }
}
export function computingHall(kit) {
  const g = pavilion(kit, { name: '兰园5号连廊', id: '1388144103' }, frame(X, Z, 0))
  const L = g.layer
  const floor = floorFinish(kit, 'computing', levels, {
    left: -102,
    top: -110,
    size: 195,
    draw: (c, shade, q, i) => {
      for (const [k, x, z, w, d] of displayUnits) if (k === i) shade(x, z, w, d, 0.44, 0.91)
      for (const p of q.walls)
        for (let j = 1; j < p.length; j++) {
          const [a, b] = p[j - 1],
            [x, z] = p[j]
          shade((x + a) * 0.5, (z + b) * 0.5, Math.abs(x - a) + 0.044, Math.abs(z - b) + 0.044, 0.351)
        }
    },
  })
  g.tile = L('兰园 5 号 · 石材地面和踏步', floor.material, 423)
  g.lobby = L('门厅、参观廊及室内墙体', 'hall', 406)
  g.trim = L('铝合金框架和陈设', 'hall', 212)
  g.joinery = L('会议椅与展台', 'hall', 141)
  g.fittings = L('灯饰与细节', 'hall', 94)
  g.lamps = L('展厅灯光', 'lamp', 283, false)
  g.panes = L('参观通道 · 玻璃', shopGlass(kit), 284, false)
  indoorMesh(g, venue, {
    wall: 0xe1ddd6,
    tone: 0xf0ece4,
    base: 0x5b5449,
    rail: 0xbab2a1,
    railDepth: 0.236,
    floor,
    customLights: true,
  })
  lighting(g)
  openings(g)
  furnishings(g)
  modelMaterials(kit, g)
  largeModels(g)
  posters(g)
  exhibits(g)
  meeting(g)
  upperScience(kit, g)
  g.commit()
}
