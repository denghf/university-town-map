import { face } from './pavilion.js'
import { board } from './collegeShell.js'
import { chair, deskKit } from './conference.js'
import { racks, spines } from './books.js'
import { ecoVenue as v, ecoObjects } from './greenPlan.js'
const { PI, floor } = Math
const dark = 0x343237,
  walnut = 0x683825,
  cream = 0xf3ebde,
  ash = 0x77695b,
  bronze = 0x956e48,
  green = 0x1f5647
const sides = [-1, 1]
function seat(g, x, y, z, a, coating = 0x3e3939) {
  const { box, pos } = face(x, z, a)
  box(g.joinery, 0, y + 0.542, 0, 0.569, 0.115, 0.521, coating)
  box(g.joinery, 0, y + 0.836, -0.233, 0.579, 0.587, 0.127, coating)
  box(g.joinery, 0, y + 1.149, -0.249, 0.536, 0.105, 0.147, coating)
  for (const s of sides) {
    const u = s * 0.26
    box(g.trim, u, y + 0.096, 0, 0.046, 0.079, 0.567, 0x726f6b)
    g.trim.beam(pos(u, y + 0.073, 0.257), pos(u, y + 0.527, 0.18), 0.032, 0x8e887c, 8)
    box(g.trim, u, y + 0.619, 0.162, 0.047, 0.291, 0.044, dark)
    box(g.joinery, u, y + 0.748, 0.008, 0.075, 0.054, 0.423, coating)
  }
}
function desk(g, b, y) {
  const { x, z, w, d, q, r } = b
  const f = face(x, z, r || 0)
  const { box } = f
  const span = r ? d : w,
    count = floor((span - 0.271) / 0.901)
  const timber = q.kind === 'long' ? 0xa35340 : 0x945938
  const k = q.kind === 'long' ? 0.927 : 0.839
  box(g.joinery, 0, y + 0.817, 0, span, 0.099, k * 2, timber)
  box(g.joinery, 0, y + 0.741, 0, span - 0.071, 0.11, k * 1.933, walnut)
  box(g.joinery, 0, y + 0.391, 0, span - 0.696, 0.721, k * 0.978, walnut)
  box(g.trim, 0, y + 0.873, 0, span - 0.188, 0.029, 0.121, bronze)
  for (const s of sides) {
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5 - count * 0.5) * (span - 0.288)) / count
      const [p, , t] = f.pos(u, 0, s * (k + 0.354))
      seat(g, p, y, t, f.dir + (s > 0 ? PI : 0), q.kind === 'long' ? 0x413939 : 0x4d504c)
      if (!(i % 2)) deskKit(g, f, s, u, y + 0.87, k * 0.572 * s, i)
      if (q.kind === 'long') {
        const u1 = u - 0.135
        g.fittings.cyl(...f.pos(u1, y + 0.861, s * 0.217), 0.052, 0.059, 0.21, 0x92adac, 8)
        g.joinery.cyl(...f.pos(u1, y + 1.047, s * 0.217), 0.031, 0.041, 0.053, 0x9d342e, 8)
        box(g.fittings, u + 0.102, y + 0.947, s * 0.294, 0.326, 0.162, 0.067, 0xeea598)
      }
    }
  }
}
function forum(g, b, y) {
  const { x, z, r, type, w, d } = b
  const guest = type === 'guest'
  const f = face(x, z, r ? PI / 2 : 0),
    { box } = f
  const sign = r || 1
  const span = r ? d : w,
    len = span - (r ? 0.283 : 0.027)
  const count = guest ? 8 : 7
  if (!guest) {
    box(g.joinery, 0, y + 0.834, -0.362 * sign, len, 0.102, 0.924, 0x9d5838)
    box(g.joinery, 0, y + 0.764, -0.354 * sign, len - 0.073, 0.091, 0.903, walnut)
    box(g.joinery, 0, y + 0.427, -0.617 * sign, len - 0.121, 0.734, 0.141, 0x73412b)
    for (const s of sides)
      box(g.joinery, s * (len * 0.5 - 0.126), y + 0.42, -0.346 * sign, 0.19, 0.739, 0.839, walnut)
  }
  for (let i = 0; i < count; i++) {
    const u = ((i + 0.5 - count * 0.5) * (len - 0.311)) / count
    const [p, , t] = f.pos(u, 0, guest ? 0 : 0.477 * sign)
    seat(g, p, y, t, f.dir + (sign > 0 ? PI : 0))
    if (!guest && !(i % 2)) deskKit(g, f, sign, u, y + 0.888, -0.261 * sign, i)
  }
}
function classes(g, b, y) {
  const { joinery, trim, fittings } = g
  const { x, z, w, type } = b
  joinery.box(x, y + 0.834, z, w, 0.102, 1.583, 0xc4996b)
  trim.box(x, y + 0.424, z, 0.078, 0.787, 0.685, bronze)
  for (const s of sides) {
    joinery.box(x + s * 0.979, y + 0.417, z, 0.164, 0.799, 1.378, walnut)
    for (const j of sides) {
      const u = x + 0.594 * j
      chair(g, u, y, z + s * 1.092, s === 1 ? PI : 0, 0x43665a)
      fittings.box(u, y + 0.903, z + 0.427 * s, 0.423, 0.036, 0.33, 0xf9f2dc)
      if (type === 'map') {
        trim.box(u, y + 1.092, z + 0.194 * s, 0.061, 0.437, 0.083, dark)
        joinery.box(u, y + 1.361, z + 0.203 * s, 0.742, 0.443, 0.073, dark)
        g.lamps.box(u, y + 1.372, z + 0.237 * s, 0.683, 0.368, 0.043, 0x85a8b2)
      }
    }
  }
}
function counter(g, b, y) {
  const { x, w } = b,
    d = 1.495,
    z = b.z - 0.347
  g.joinery.box(x, y + 0.518, z, w, 0.96, d, 0x915b45)
  g.lobby.box(x, y + 1.028, z, w + 0.092, 0.096, d + 0.076, cream)
  g.trim.box(x, y + 0.173, z, w + 0.072, 0.132, d + 0.072, bronze)
  for (let i = -1; i < 2; i++) {
    const a = x + i * 1.447
    g.trim.box(a, y + 1.273, z, 0.063, 0.479, 0.103, dark)
    g.trim.box(a, y + 1.491, z, 0.741, 0.442, 0.092, dark)
    g.fittings.box(a, y + 1.51, z - 0.049, 0.667, 0.343, 0.048, 0x648993)
    chair(g, a, y, z + 1.137, PI, 0x47524f)
  }
}

function entry(g, q, y) {
  const { l, r, t, b, x, s, door, name } = q
  const { lobby, trim, joinery, panes, lamps } = g
  const f = face(door, s > 0 ? b : t, s > 0 ? 0 : PI)
  for (const a of ecoObjects[q.k])
    if (a.q === q && a.type === 'frame') {
      lobby.box(a.x, y + 1.55, a.z, a.w + 0.028, 3.114, 0.209, 0xe8e3d7)
      trim.box(a.x, y + 0.156, a.z, a.w - 0.009, 0.187, 0.267, ash)
      if (a.w > 2.682) {
        const z = a.z + s * 0.094
        joinery.box(a.x, y + 1.907, z, a.w - 0.764, 1.397, 0.071, walnut)
        panes.box(a.x, y + 1.906, z + s * 0.059, a.w - 0.918, 1.284, 0.051, 0x85afbc)
        for (let i = 1; i < 5; i++)
          trim.box(
            a.x + (i / 5 - 0.5) * (a.w - 0.884),
            y + 1.925,
            z + s * 0.063,
            0.043,
            1.303,
            0.09,
            0xdbcfae
          )
      }
    }
  lobby.box(x, y + 3.553, s > 0 ? b : t, r - l + 0.025, 1.223, 0.239, 0xede4d4)
  for (const a of sides) {
    f.box(joinery, a * 1.004, y + 1.542, 0.003, 0.162, 3.109, 0.309, walnut)
    f.box(trim, a * 0.945, y + 1.224, 0.119, 0.058, 0.548, 0.092, bronze)
  }
  f.box(joinery, 0, y + 3.025, 0.014, 2.167, 0.194, 0.335, walnut)
  f.box(lamps, 0, y + 2.951, 0.14, 1.973, 0.061, 0.136, 0xffefc8)
  board(g, f, name, y + 3.554, 0.153, 2.981, 0.632, 'SCHOOL OF ENVIRONMENTAL SCIENCE', green)
}
function decoration(g, q, y) {
  const { x, z, k, l, r, t, b, s, kind } = q
  const { box } = face(x, z, 0)
  const { lobby, trim, lamps, joinery } = g
  const display = s > 0 ? face(x, t + 0.061, 0) : face(r - 0.043, z, (PI / 2) * -1)
  const wide = kind === 'forum',
    red = kind === 'long'
  const w = wide ? 5.872 : red ? 4.493 : kind === 'reception' ? 3.334 : 4.284
  if (kind === 'reception') {
    board(
      g,
      display,
      '环境科学与工程学院',
      y + 2.257,
      0.06,
      3.918,
      0.883,
      'SCHOOL OF ENVIRONMENTAL SCIENCE AND ENGINEERING',
      green
    )
  } else {
    display.box(trim, 0, y + 2.094, 0.174, w + 0.157, (w * 9) / 16 + 0.159, 0.103, dark)
    display.box(lobby, 0, y + 2.094, 0.228, w + 0.022, (w * 9) / 16 + 0.031, 0.059, cream)
    g.project(display, k, y + 2.094, 0.259, w)
    for (const a of sides) {
      display.box(joinery, a * (w * 0.53 + 0.589), y + 3.332, 0.174, 0.349, 0.578, 0.349, dark)
      display.box(trim, a * (w * 0.53 + 0.589), y + 3.332, 0.358, 0.29, 0.483, 0.058, 0x605958)
    }
  }
  if (red || wide) {
    const coords = red
      ? [
          [-2.09, 3],
          [2.09, 3],
        ]
      : [
          [-5.341, 4],
          [-2.788, 4],
          [0, 4],
          [2.788, 4],
          [5.341, 4],
        ]
    for (const [u, n] of coords)
      for (let i = 0; i < n; i++) {
        const v = (i + 0.5 - n * 0.5) * 3.101
        box(trim, u, y + 4.064, v, 0.898, 0.115, 1.536, ash)
        for (let j = -1; j <= 1; j++) box(lamps, u + 0.239 * j, y + 4.023, v, 0.189, 0.088, 1.416, 0xfff5df)
      }
    for (let j = -1; j <= 1; j++) {
      const a = j * 3.34
      box(trim, a, y + 4.047, -4.866, 1.007, 0.129, 0.673, ash)
      for (let v = -1; v <= 1; v++) box(joinery, a, y + 4.002, -4.866 + v * 0.182, 0.967, 0.077, 0.094, cream)
    }
    // Curtain splits and paired folds, warm champagne and chrome.
    const f = wide ? face(l, z, PI / 2) : face(x, b - 0.118, PI)
    const n = wide ? 2 : 1
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5 - n * 0.5) * 5.786 + (red ? -1.047 : 0)
      const len = red ? 5.072 : 5.371
      f.box(trim, u, y + 2.318, 0.175, len, 3.136, 0.152, 0xb9ac8f)
      f.box(lamps, u, y + 2.373, 0.235, len - 0.152, 2.978, 0.086, 0xffe3ba)
      f.box(trim, u, y + 3.873, 0.227, len + 0.239, 0.183, 0.189, bronze)
      for (let i = 0; i < 34; i++) {
        const a = u + len * (i / 34 - 0.488)
        if (i === 17) continue
        f.box(
          joinery,
          a,
          y + 2.017,
          0.311,
          len / 34 + 0.019,
          3.598 + (i % 4) * 0.022,
          0.117 + (i % 2) * 0.151,
          i % 2 ? 0xd9c8b2 : 0xb8a28a
        )
      }
    }
    box(trim, 0, y + 3.738, -1.379, 0.122, 0.804, 0.132, dark)
    box(joinery, 0, y + 3.459, -1.379, 0.693, 0.209, 0.541, 0xeee8d9)
    box(lamps, 0.161, y + 3.442, -1.681, 0.145, 0.118, 0.103, 0xafc6cb)
  } else {
    const d = b - t,
      w = r - l
    const along = !!(s < 0)
    const span = along ? w : d
    for (const a of sides)
      for (let j = -1; j <= 1; j++) {
        const frame = face(x, z, along ? 0 : PI / 2)
        const v = a * (along ? d : w) * 0.228
        frame.box(trim, j * span * 0.294, y + 4.046, v, span * 0.245, 0.136, 0.421, ash)
        for (const direction of sides)
          frame.box(
            lamps,
            j * span * 0.294,
            y + 3.981,
            v + direction * 0.096,
            span * 0.235,
            0.089,
            0.14,
            0xffedd1
          )
      }
    if (q.name === 'B104 会议室') {
      for (let i = -2; i <= 2; i++) {
        const u = i * 2.637
        box(joinery, u, y + 1.73, d * 0.5 - 0.135, 2.568, 3.411, 0.148, 0xbe956d)
        for (const side of sides) {
          box(trim, u + side * 1.243, y + 1.811, d * 0.5 - 0.201, 0.051, 3.259, 0.119, bronze)
          box(lamps, u + side * 1.244, y + 2.331, d * 0.5 - 0.261, 0.037, 1.324, 0.052, 0xffe7bc)
        }
        const frame = face(x + u, b - 0.182, PI)
        frame.box(trim, 0, y + 2.005, 0.059, 1.936, 1.119, 0.089, walnut)
        g.project(frame, i + 2, y + 2.005, 0.106, 1.866)
      }
    }
  }
}
export function ecoRooms(g) {
  g.shelf = g.layer('环境学院 · 期刊架', 'hall', 219)
  g.sheet = g.layer('环境学院 · 书脊', spines(g.kit), 127, false)
  for (const q of v.layout.rooms) {
    const y = v.ground(q.k)
    entry(g, q, y)
    decoration(g, q, y)
    for (const b of ecoObjects[q.k])
      if (b.q === q) {
        if (b.type === 'table') desk(g, b, y)
        if (b.type === 'guest' || b.type === 'delegate') forum(g, b, y)
        if (b.type === 'map' || b.type === 'study') classes(g, b, y)
        if (b.type === 'counter') counter(g, b, y)
        if (b.type === 'shelf') racks(g, { i: q.k + 1, y, shelves: [{ x: b.x, z: b.z, len: b.w, dir: 0 }] })
      }
  }
}
