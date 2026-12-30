import { interiorFloor } from './materials.js'
import {
  blocks,
  links,
  levelHeight as H,
  west,
  run,
  stairX,
  stairEnd,
  floors,
  steps,
  stairWidth,
} from './studyLayout.js'
import { sideRooms, eastLinks } from './studyWings.js'
import { wingCampus, railRange } from './schoolSides.js'
import { stairStack, opening } from './schoolTurns.js'
import { random } from '../geometry.js'
const { PI, abs, round } = Math
const ivory = 0xe8e4da,
  ledge = 0xc3bca7,
  terra = 0xbb664d,
  blue = 0x375b68,
  silver = 0xa1a69d,
  teal = 0x285249
const edge = (x, z) => [x, z]
// Emit a separate set of meshes per building. Only close-range furniture
// is split again by floor, keeping the distance pass to a handful of calls.
function set(kit, title) {
  kit.owner(title)
  const bodies = []
  const make = (label, key, range, cast = true) => {
    const b = kit.batch(key)
    bodies.push([b, label, key, range, cast])
    return b
  }
  const outer = make('白瓷砖承重框架', 'masonry', 2090),
    band = make('外廊窗带和赭色墙裙', 'masonry', 975)
  const windows = make('铝合金窗', 'glass', 817),
    lit = make('透光教室', 'reading', 764)
  const stone = make('扶手和节间', 'metal', 229, false),
    plate = make('楼面和楼梯', 'hall', 495)
  const iron = make('遮阳板和栏杆', 'masonry', 211),
    light = make('日光灯', 'lamp', 278, false)
  // Each classroom width uses a shared tile with contact shadows baked to
  // the actual row positions. Keep the middle stair opening free of decals.
  const floors = new Map()
  function floor(q, h, z) {
    const bay = q.w,
      id = bay.toFixed(3)
    if (!floors.has(id)) {
      const tile = interiorFloor(
        kit,
        'classroom_' + id,
        'porcelain',
        bay,
        9.364,
        ({ occlusion: ao, rim }) => {
          for (const x of [0, bay]) ao(x, 3.31, 0.21, 6.794, 0.3, 0.42)
          ao(bay / 2, 0.017, bay, 0.146, 0.36, 0.43)
          ao(bay / 2, 6.566, bay - 5.452, 0.215, 0.36, 0.27)
          ao(1.055, 3.274, 0.677, 2.217, 0.61, 0.23)
          ao(1.17, 3.292, 0.905, 2.518, 0.16, 0.7)
          for (const v of [1.99, 4.905]) {
            ao(bay * 0.526, v - 0.103, bay - 5.452, 1.86, 0.113, 0.83)
            for (const x of q.desks) {
              ao(x, v - 0.103, 0.706, 1.615, 0.189, 0.35)
              for (const s of [-1, 1]) {
                ao(x - 0.085, v - 0.103 + 0.722 * s, 0.26, 0.075, 0.43, 0.114)
                ao(x + 0.214, v - 0.103 + 0.653 * s, 0.071, 0.069, 0.5, 0.083)
              }
            }
          }
          rim(0, 9.364, bay, -2.781, 'z', 'rgba(255,244,191,0.22)')
        },
        round(Math.min(896, 46 * bay))
      )
      floors.set(id, make('水磨石地面', tile, 186, false))
    }
    floors
      .get(id)
      .quad(
        [q.a, h + 0.006, z + 9.467],
        [q.right, h + 0.006, z + 9.467],
        [q.right, h + 0.006, z + 0.103],
        [q.a, h + 0.006, z + 0.103],
        0xece6d6,
        1,
        1
      )
  }
  function commit() {
    for (const [b, label, key, r, c] of bodies) kit.finish(b, title, key, r, c, label)
  }
  return { kit, outer, band, windows, lit, stone, plate, iron, light, floor, make, commit }
}

function staircase(b, { plate, band, iron, stone, light, kit }) {
  for (let k = 0; k < floors; k++) {
    const y = k * H + 0.07,
      z = b.stair
    // Cut an actual stairwell through each floor, with clear landings at
    // both ends. A continuous soffit lines up with the stepped top.
    const hole = [
      edge(stairX, z - 1.19),
      edge(stairEnd, z - 1.19),
      edge(stairEnd, z + 1.19),
      edge(stairX, z + 1.19),
    ]
    const p = { p: b.q.p, holes: k ? [hole, ...b.turns.map((x) => opening(x, b.z))] : [] }
    plate.prism(p, y - 0.272, y, 0xe9e6da, 0xcac7b6)
    if (k === 0) continue
    const dd = run / steps,
      dh = H / steps
    for (let j = 1; j <= steps; j++) {
      const h = y - H + j * dh,
        t = stairX + j * dd
      const q = (i, k, s) => [t + dd * i, h + dh * k, z + s * 1.204]
      plate.quad(q(-1, 0, 1), q(0, 0, 1), q(0, 0, -1), q(-1, 0, -1), 0xd4c9b7)
      plate.quad(q(-1, -1, -1), q(-1, -1, 1), q(-1, 0, 1), q(-1, 0, -1), 0xbda68c)
      plate.quad(q(-1, -2.29, -1), q(0, -1.29, -1), q(0, -1.29, 1), q(-1, -2.29, 1), 0xe5e2d7)
      for (const s of [-1, 1]) {
        const p = [q(-1, -2.29, s), q(0, -1.29, s), q(0, 0, s), q(-1, 0, s)]
        plate.quad(...(s === 1 ? p : p.reverse()), 0xd6cfbb)
      }
      if (j === 1) plate.quad(q(-1, -2.29, -1), q(-1, -2.29, 1), q(-1, -1, 1), q(-1, -1, -1), ivory)
      if (j === steps) plate.quad(q(0, -1.29, 1), q(0, -1.29, -1), q(0, 0, -1), q(0, 0, 1), ivory)
      iron.box(t - dd + 0.024, h + 0.006, z, 0.047, 0.015, 2.23, 0xa58d69)
      if (j % 5 === 1)
        for (const s of [-1, 1])
          light.box(t - dd - 0.003, h - 0.093, z + s * 0.915, 0.017, 0.044, 0.197, 0xffce82)
    }
    for (const s of [-1, 1]) {
      const v = z + s * 1.09
      for (let j = 0; j <= 8; j++) {
        const t = stairX + 0.097 + ((run - 0.182) * j) / 8,
          h = y - H + (H * j) / 8
        stone.cyl(t, h - 0.117, v, 0.032, 0.032, 1.184, silver, 7)
      }
      for (const [h, r] of [
        [1.052, 0.054],
        [0.641, 0.028],
        [0.324, 0.022],
      ])
        stone.beam([stairX, y - H + h, v], [stairEnd, y + h, v], r, 0x747469, 8)
      // Guard the open side of each upper landing.
      band.box(stairX + 3.109, y + 0.192, z + s * 1.186, 6.298, 0.512, 0.142, 0xd8c4ad)
      iron.box(stairX + 3.111, y + 1.043, z + s * 1.184, 6.289, 0.07, 0.108, 0x797674)
      for (let j = 0; j < 16; j++)
        stone.box(stairX + 0.119 + 0.397 * j, y + 0.739, z + s * 1.186, 0.047, 0.616, 0.052, 0x918e83)
    }
    // The top floor does not lead to an unmodelled sixth flight.
    if (k === floors - 1) {
      iron.box(stairX - 0.015, y + 0.476, z, 0.119, 1.034, 2.423, 0xeee6d4)
      stone.box(stairX - 0.014, y + 1.012, z, 0.164, 0.099, 2.427, silver)
    }
  }
  for (let k = 0; k < floors; k++) {
    const y = k * H
    const side = k === floors - 1 ? '顶层' : k + 2 + ' F　↗'
    band.box(-407.359, y + 1.434, b.stair, 0.067, 2.841, 1.139, 0x957554)
    for (const s of [-1, 1])
      stone.box(-401.904 + s * 0.988, y + 3.53, b.stair + 1.242, 0.057, 0.738, 0.073, 0x5f6c6b)
    band.box(-407.357, y + 2.027, b.stair, 0.241, 1.019, 2.627, teal)
    kit.text(b.label + ' · ' + (k + 1) + 'F', -407.234, y + 2.032, b.stair, 2.51, 0.916, PI / 2, {
      sub: k === floors - 1 ? 'TOP FLOOR' : 'STAIRS',
    })
    band.box(-401.904, y + 2.953, b.stair + 1.237, 2.85, 0.648, 0.103, teal)
    kit.text(side, -401.904, y + 2.952, b.stair + 1.292, 2.68, 0.601)
  }
}
function spine(b, o) {
  const { outer, band, lit, windows, stone, light, kit } = o
  const { x, z, door, label } = b,
    height = H * floors
  for (const s of [-1, 1]) {
    outer.box(x, height * 0.5 + 0.073, door + s * 4.08, 0.326, height, 4.79, ivory)
    band.box(x - 0.158, height * 0.447, door + s * 4.383, 0.134, height * 0.887, 3.71, terra)
    band.box(x - 0.241, 10.106, door + s * 4.371, 0.148, 15.91, 0.809, 0xebe0c9)
    windows.box(x - 0.284, 10.136, door + s * 4.372, 0.141, 15.497, 0.548, blue)
    for (let j = 0; j < 9; j++)
      stone.box(x - 0.369, 3.152 + j * 1.741, door + s * 4.372, 0.065, 0.058, 0.578, silver)
    outer.box(x - 0.167, 1.73, door + s * 1.793, 0.653, 3.411, 0.367, 0xccbfa4)
    outer.box(x - 1.917, 1.661, door + s * 3.432, 0.347, 3.298, 0.353, 0xd9c9b3)
  }
  outer.box(x, 11.919, door, 0.31, 17.069, 3.396, ivory)
  band.box(x - 0.38, 12.451, door, 0.532, 15.573, 3.04, 0xb66046)
  for (let i = 1; i < floors; i++) {
    const y = i * H + 2.782
    ;(i % 2 ? lit : windows).box(x - 0.632, y, door, 0.177, 2.808, 2.673, 0x35586b)
    for (let j = -1; j <= 1; j++) stone.box(x - 0.744, y, door + j * 0.679, 0.095, 2.867, 0.052, silver)
    outer.box(x - 0.6, y - 1.417, door, 0.482, 0.136, 2.801, 0xe3d5bd)
  }
  outer.box(x - 1.134, 3.411, door, 2.983, 0.273, 7.794, 0xceb89a)
  band.box(x - 2.521, 3.946, door, 0.37, 1.134, 7.664, teal)
  kit.text('公共教学楼 ' + label + ' 座', x - 2.709, 3.951, door, 7.302, 1.035, -PI / 2, {
    sub: 'TEACHING BLOCK  ' + label,
  })
  light.box(x - 2.111, 3.243, door, 0.179, 0.083, 6.357, 0xffefbe)
  kit.glint(x - 2.162, 3.113, door, 1.95)
  kit.wash(x - 3.114, door, 9.3, 9.77, 0.759)
  // Each connection opens onto the upper floors, keeping the ground free.
  for (const s of [-1, 1]) {
    const d = s < 0 ? b.lo : b.hi,
      linked = s < 0 ? b.index > 0 : b.index < 4
    const base = linked ? 4.05 : height
    outer.box(-405.347, base * 0.5, d, 4.169, base, 0.281, ivory)
    if (linked)
      for (let k = 1; k < floors; k++) {
        outer.box(-405.361, H * (k + 1) - 0.284, d, 4.146, 0.664, 0.301, 0xd8c9b1)
        band.box(-405.33, H * (k + 1) - 0.352, d - s * 0.151, 2.96, 0.564, 0.087, teal)
        const to = 'ABCDE'[b.index + s]
        kit.text(to + ' 座　↑', -405.327, H * (k + 1) - 0.352, d - s * 0.198, 2.782, 0.482, s > 0 ? PI : 0)
      }
  }
  // Corridor lighting continues towards the inner garden.
  const offset = z + 7.998
  for (let k = 0; k < floors; k++) {
    const y = k * H
    for (let j = 0; j < 9; j++) {
      const u = -404.11 + j * 6.509
      light.box(u, y + 3.859, offset, 2.052, 0.113, 0.226, 0xffeec9)
    }
  }
}

function envelope(b, o) {
  const { outer, band, lit, windows, stone, iron, light } = o
  const { q, z, tower } = b,
    east = tower + stairWidth * 0.5
  outer.prism(q, H * floors - 0.176, H * floors + 0.212, ivory, 0xada89a)
  outer.border(q, H * floors + 0.465, 0.222, 0.561, ivory)
  outer.box(-403.117, 21.438, b.door, 6.772, 1.756, 9.784, 0xd6cebe)
  outer.box(-403.102, 22.401, b.door, 6.997, 0.194, 9.992, ivory)
  for (let j = 0; j < 9; j++) {
    const x = west + 3.88 + j * 5.85
    band.box(x, 20.964, z + 2.843, 2.04, 0.819, 2.93, 0xb2b3aa)
    for (const s of [-1, 1]) iron.cyl(x, 21.338, z + 2.833 + s * 0.69, 0.534, 0.531, 0.089, 0x424c4b, 9)
  }
  for (let i = 0; i < q.p.length; i++) {
    if (i === q.entry.edge) continue
    let a = q.p[i],
      e = q.p[(i + 1) % q.p.length]
    if (b.index === 0 && i === 0) a = [-323.663, a[1]]
    if (b.index === 1 && i === 3) continue
    if (b.index === 2 && i === 13) a = [-332.061, a[1]]
    if (b.index === 2 && i === 15) continue
    if (b.index === 3 && i === 0) a = [-341.173, a[1]]
    if (b.index === 3 && i === 2) continue
    if (b.index === 4 && i === 8) a = [-345.187, a[1]]
    const dx = e[0] - a[0],
      dz = e[1] - a[1],
      len = Math.hypot(dx, dz)
    if (len < 0.072) continue
    const u = dx / len,
      v = dz / len
    const p = (t, d = 0) => [a[0] + u * t - v * d, a[1] + v * t + u * d]
    const min = Math.min,
      max = Math.max
    const bar = (s, t, y, w, h, c, off = 0, batch = outer) => {
      if (t - s < 0.03) return
      batch.bar(p(s), p(t), y, w, h, c, off)
    }
    const right = max(a[0], e[0]),
      left = min(a[0], e[0])
    const mid = (a[1] + e[1]) / 2
    const bridgeEnd = (abs(mid - b.lo) < 0.12 || abs(mid - b.hi) < 0.12) && left < -407.19 && right >= -403.37
    if (bridgeEnd) {
      const t0 = (-407.382 - a[0]) / u,
        t1 = (-403.312 - a[0]) / u
      if (right < east - 1 || abs(mid - z) > 0.3) bar(0, min(t0, t1), 10.204, 0.361, 20.446, ivory)
      if (right < east - 1 || abs(mid - z) > 0.3) bar(max(t0, t1), len, 10.217, 0.362, 20.477, ivory)
      else bar(max(t0, t1), len, 10.204, 0.361, 20.446, ivory)
      // D/B have no wall section to the right of the connection.
      if (right < east - 1 || abs(mid - z) > 0.3) continue
    }
    const rear = abs(mid - z) < 0.27 && u < -0.9 && right > west && left < east
    if (rear) {
      const t0 = (east - a[0]) / u,
        t1 = (west - a[0]) / u
      bar(0, t0, 10.206, 0.351, 20.428, ivory)
      const last = bridgeEnd ? (-403.321 - a[0]) / u : len
      bar(t1, last, 10.215, 0.352, 20.459, ivory)
      continue
    }
    const open = u > 0.89 && mid - z > 9.09 && right >= west - 0.1 && left < east + 0.1
    const count = max(1, round(len / 4.36)),
      step = len / count
    if (!open && len <= 4.768) {
      bar(0.018, len - 0.018, 10.214 + (abs(u) > 0.7 ? 0.012 : 0), 0.317, 20.435, ivory)
      if (len > 1.73 && left > -390) bar(0.126, len - 0.126, 9.976, 0.143, 19.327, terra, 0.167, band)
      continue
    }
    for (let k = 0; k < floors; k++) {
      const y = k * H
      bar(0.027, len - 0.027, y + 0.42, open ? 0.28 : 0.31, 0.792, open ? ivory : terra)
      bar(0.035, len - 0.035, y + 3.717, 0.416, 0.774, ivory)
      bar(0.019, len - 0.019, y + 0.932, 0.427, 0.167, ivory, 0.074, band)
      if (open) {
        bar(0, len, y + 1.178, 0.1, 0.082, 0x515c62, 0.017, stone)
        for (let j = 0; j < count * 3; j++) {
          const [x, z] = p(((j + 0.5) * step) / 3, 0.038)
          stone.box(x, y + 1.009, z, 0.05, 0.376, 0.046, silver)
        }
      } else {
        const t = (a[0] + a[1]) * 7 + k
        bar(0.044, len - 0.044, y + 2.147, 0.147, 2.836, blue, 0, windows)
        for (let j = 0; j < count; j++) {
          if ((round(t) + j) % 3 === 0)
            bar(j * step + 0.11, (j + 1) * step - 0.11, y + 2.215, 0.081, 2.287, 0x3f6575, 0.072, lit)
          bar(j * step + 0.066, (j + 1) * step - 0.066, y + 2.671, 0.121, 0.074, silver, 0.081, stone)
          for (let l = 1; l < 4; l++)
            bar(
              j * step + (step * l) / 4 - 0.026,
              j * step + (step * l) / 4 + 0.026,
              y + 2.159,
              0.143,
              2.43,
              0x9da7a3,
              0.118,
              iron
            )
        }
      }
    }
    for (let j = 0; j <= count; j++) {
      const t = j ? (j === count ? len - 0.169 : step * j) : 0.169
      const [x, z] = p(t, 0.084)
      outer.box(
        x,
        10.261 + (abs(u) > 0.7 ? 0.006 : 0),
        z,
        0.35,
        H * floors + 0.043,
        0.4,
        ivory,
        -Math.atan2(v, u)
      )
    }
  }
  // North classroom wall. The line of double windows is physically framed
  // on both sides, with a shaded exterior and a softer interior lighting pass.
  const count = Math.round((east - west) / 4.172)
  for (let i = 0; i < count; i++) {
    const span = (east - west) / count,
      x = west + span * (i + 0.5)
    outer.box(x - span * 0.5, 10.207, z - 0.05, 0.32, 20.37, 0.464, ivory)
    for (let k = 0; k < floors; k++) {
      const y = k * H
      band.box(x, y + 0.491, z, span - 0.144, 0.924, 0.277, terra)
      outer.box(x, y + 3.771, z, span - 0.15, 0.74, 0.315, ivory)
      iron.box(x, y + 0.947, z - 0.047, span - 0.148, 0.154, 0.61, ivory)
      const warm = (i * 11 + 7 * k + 3 * b.index) % 15 < 7
      const panel = warm ? lit : windows
      panel.box(x, y + 2.179, z, span - 0.27, 2.719, 0.132, warm ? 0x4b737b : 0x3b5d6a)
      light.box(x, y + 2.154, z + 0.062, span - 0.289, 2.617, 0.047, warm ? 0xc4dbc9 : 0x98b2b5)
      for (let j = -1; j <= 1; j++) iron.box(x + j * span * 0.231, y + 2.184, z, 0.072, 2.631, 0.236, silver)
      stone.box(x, y + 2.582, z, span - 0.265, 0.081, 0.255, 0x637574)
    }
  }
}

function classrooms(b, o) {
  const { plate, iron, light, stone, floor, kit, make } = o
  const randomValue = random(4492 + b.index * 996)
  for (let k = 0; k < floors; k++) {
    const h = k * H + 0.072,
      z = b.z
    const desk = make(k + 1 + 'F · 课桌与座椅', 'hall', 69, false)
    const wall = make(k + 1 + 'F · 讲台与教室隔墙', 'hall', 183)
    const prop = make(k + 1 + 'F · 教具', 'hall', 78, false)
    function box(batch, x, y, v, w, height, d, c) {
      batch.box(x, y + h, z + v, w, height, d, c)
    }
    for (const q of b.rows[k]) {
      floor(q, h, z)
      const { a, w: span, code, j, desks } = q,
        x = a + span * 0.5
      // The centre aisle and both entrance aisles are clear. Keep all
      // furniture inside the same rectangles tested by classroomSolid.
      box(wall, a, 1.924, 3.391, 0.174, 3.86, 6.674, 0xe8e2cd)
      box(wall, a - 0.078, 0.489, 3.391, 0.096, 0.884, 6.636, 0xafa796)
      for (const [lo, hi] of [
        [0.072, 0.71],
        [2.77, q.rear - 1.03],
        [q.rear + 1.03, span - 0.075],
      ]) {
        box(wall, a + (lo + hi) * 0.5, 1.918, 6.642, hi - lo, 3.845, 0.222, ivory)
        box(wall, a + (lo + hi) * 0.5, 0.485, 6.751, hi - lo - 0.008, 0.931, 0.061, 0x9a8f7a)
      }
      for (const u of [q.front, q.rear]) {
        box(wall, a + u, 3.264, 6.641, 2.089, 1.268, 0.237, 0xebe9dc)
        for (const s of [-1, 1]) box(iron, a + u + s * 0.996, 1.329, 6.646, 0.089, 2.667, 0.28, 0x8a6851)
        box(iron, a + u, 2.588, 6.631, 2.101, 0.109, 0.279, 0x815d46)
        box(wall, a + u, 2.951, 6.757, 1.255, 0.525, 0.107, teal)
        if (u < 2)
          kit.text(code, a + u, h + 2.949, z + 6.813, 1.109, 0.463, 0, {
            color: '#fff2cd',
            font: '700 99px Arial',
          })
        else box(light, a + u, 2.981, 6.816, 0.857, 0.223, 0.016, 0x67ac79)
      }
      // A long transom allows a view of the teaching aids from the corridor.
      const transom = Math.min(8.936, span - 6.341),
        m = round(transom / 1.08)
      box(wall, x, 2.44, 6.754, transom, 1.194, 0.194, 0x627b79)
      for (let i = 0; i <= m; i++)
        box(iron, x + (i / m - 0.5) * (transom - 0.213), 2.44, 6.861, 0.081, 1.222, 0.089, 0xa2937f)
      box(wall, x, 1.788, 6.884, transom + 0.114, 0.147, 0.316, 0xc5b79d)
      // Chalkboards flank a projector screen. Variable desks, stationery,
      // equipment and maps identify individual rooms.
      const board = j % 2 ? 0x25433d : 0x254641
      box(wall, a + 0.12, 1.853, 3.373, 0.101, 1.733, 5.799, 0x805d48)
      box(wall, a + 0.174, 1.849, 3.375, 0.074, 1.591, 5.631, board)
      box(wall, a + 0.192, 0.949, 3.372, 0.226, 0.059, 5.841, 0x906443)
      box(wall, a + 0.187, 2.794, 3.421, 0.239, 0.206, 3.719, 0xb2ada0)
      if ((j + k + b.index) % 3 !== 1) {
        box(wall, a + 0.269, 1.913, 3.39, 0.057, 1.792, 3.344, 0xf3f0df)
        box(prop, a + 0.271, 1.014, 3.391, 0.064, 0.041, 3.451, 0x4e5e5c)
        kit.text(
          ['城市与地理', '图形与空间', '色彩构成', '岭南植物', '光与建筑'][j],
          a + 0.301,
          h + 2.027,
          z + 3.391,
          3.117,
          0.838,
          PI / 2,
          { color: '#174d42', sub: 'SUN YAT-SEN UNIVERSITY' }
        )
        box(prop, a + 4.07, 3.588, 3.421, 0.088, 0.531, 0.082, 0xb0acab)
        box(prop, a + 4.071, 3.341, 3.417, 0.494, 0.217, 0.759, 0xd9d8cb)
        box(light, a + 3.828, 3.346, 3.611, 0.021, 0.153, 0.135, 0xb4d8d3)
      } else {
        kit.text('博学　审问　慎思　明辨　笃行', a + 0.214, h + 2.017, z + 3.344, 5.128, 0.834, PI / 2, {
          color: '#dddac4',
          font: '500 84px "Kaiti SC",serif',
        })
      }
      for (let l = 0; l < 5; l++)
        box(prop, a + 0.213, 1.541 + 0.17 * l, 5.361, 0.018, 0.021, 0.62 + randomValue() * 0.72, 0xc6cec4)
      box(desk, a + 1.05, 0.482, 3.371, 0.726, 0.931, 2.273, 0x95603b)
      box(desk, a + 1.048, 0.982, 3.376, 0.858, 0.092, 2.461, 0xa77850)
      box(desk, a + 1.194, 1.123, 3.413, 0.096, 0.253, 0.702, 0x3a4541)
      box(prop, a + 1.198, 1.319, 3.413, 0.085, 0.387, 0.773, 0x333b38)
      for (const t of desks)
        for (const s of [-1, 1]) {
          const u = a + t,
            v = s < 0 ? 1.99 : 4.905
          const wood = randomValue() < 0.5 ? 0xc59c65 : 0xb78c5b
          box(desk, u - 0.143, 0.773, v, 0.504, 0.074, 1.798, wood)
          box(desk, u - 0.352, 0.572, v, 0.044, 0.331, 1.726, 0x977651)
          for (const t of [-1, 1]) {
            box(desk, u - 0.085, 0.388, v + 0.722 * t, 0.284, 0.734, 0.073, 0x525955)
            box(desk, u + 0.214, 0.246, v + 0.653 * t, 0.078, 0.442, 0.072, 0x666960)
          }
          box(desk, u + 0.235, 0.469, v, 0.32, 0.059, 1.728, 0x986542)
          box(desk, u + 0.386, 0.69, v, 0.054, 0.395, 1.732, 0x9f7350)
          if (randomValue() > 0.7) {
            const f = randomValue() * 0.978 - 0.482
            box(prop, u - 0.139, 0.822, v + f, 0.289, 0.029, 0.48, 0xe5dfce)
            box(prop, u - 0.139, 0.841, v + f, 0.298, 0.014, 0.484, randomValue() > 0.5 ? 0x466270 : 0xab5a47)
          }
        }
      const count = Math.max(2, Math.round(span / 4.414))
      for (let i = 0; i < count; i++)
        for (const s of [-1, 1]) {
          box(plate, a + ((i + 0.5) * span) / count, 3.711, 3.347 + s * 1.537, 1.559, 0.226, 0.382, 0xb9b9a8)
          box(light, a + ((i + 0.5) * span) / count, 3.587, 3.348 + s * 1.537, 1.526, 0.049, 0.345, 0xe2efe3)
        }
      for (let i = 0; i < count - 1; i++) {
        box(stone, a + ((i + 1) * span) / count, 3.519, 3.432, 0.047, 0.668, 0.047, silver)
        box(prop, a + ((i + 1) * span) / count, 3.185, 3.423, 0.27, 0.155, 0.26, 0x82857a)
        for (let l = 0; l < 3; l++) {
          const angle = (l * 2 * PI) / 3
          prop.box(
            a + ((i + 1) * span) / count + 0.317 * Math.cos(angle),
            h + 3.107,
            z + 3.423 - 0.317 * Math.sin(angle),
            0.619,
            0.051,
            0.149,
            0xb7b4a4,
            angle
          )
        }
      }
    }
    if (b.middle) box(wall, b.middle - stairWidth * 0.5, 1.925, 3.372, 0.208, 3.864, 6.673, 0xe2d9bb)
  }
}

function bridge(kit, l) {
  const o = set(kit, '教学楼连廊 ' + l.id.slice(-2) + ' · ' + l.id)
  const { outer, light, band } = o
  const len = l.upper - l.lower,
    z = (l.lower + l.upper) * 0.5,
    n = 6
  for (let j = 1; j <= floors; j++) {
    const y = j * H
    outer.box(l.x, y - 0.096, z, 4.162, 0.341, len - 0.021, ivory)
    for (const s of [-1, 1]) {
      const x = l.x + s * 1.937
      band.box(x, y - 0.32, z, 0.35, 0.272, len - 0.087, ledge)
      if (j < floors) {
        const ranges =
          s < 0 && j < 3
            ? [
                [l.lower, l.cz - 1.436],
                [l.cz + 1.436, l.upper],
              ]
            : [[l.lower, l.upper]]
        for (const [a, b] of ranges) railRange(o, x, y, a, b)
      }
    }
    for (let k = 0; k < n; k++)
      light.box(l.x, y - 0.28, l.lower + ((k + 0.5) * len) / n, 1.115, 0.079, 0.358, 0xffebbb)
  }
  for (let s of [-1, 1])
    for (let k = 0; k <= n; k++) {
      const z = l.lower + 0.18 + ((len - 0.36) * k) / n
      if (s < 0 && abs(z - l.cz) < 1.712) continue
      outer.box(l.x + s * 1.922, 12.431, z, 0.397, 16.089, 0.373, 0xe5e3d7)
    }
  for (let i = -1; i <= 1; i++) kit.wash(l.x, z + i * 7.123, 6.59, 7.43, 0.54, 1)
  o.commit()
}
export function school(kit) {
  for (const b of blocks) {
    const o = set(kit, b.q.name + ' · ' + b.id)
    staircase(b, o)
    for (const x of b.turns) stairStack(b, o, x)
    spine(b, o)
    envelope(b, o)
    classrooms(b, o)
    o.commit()
  }
  for (const l of links) bridge(kit, l)
  wingCampus(kit, set)
  kit.owner(null)
}
export const isSchool = (q) =>
  blocks.some((b) => b.id === q.id) ||
  links.some((b) => b.id === q.id) ||
  sideRooms.some((b) => b.q.id === q.id) ||
  eastLinks.some((b) => b.q.id === q.id)
