import { face } from './pavilion.js'
import { board } from './collegeShell.js'
import { random } from '../geometry.js'
const { round } = Math
const pine = 0x24554b,
  ink = 0x263336,
  brass = 0xb7804c,
  iron = 0x5b6263,
  bone = 0xf4e8d0
const light = 0xffe3a1,
  sky = 0x4f8397,
  teal = 0x337573,
  oak = 0x995d3a,
  cork = 0xcc9652
const wrap = [0xb1824b, 0xd2ad73, 0x9f6e4a, 0xbd8450, 0xcca466, 0xeadac3]
const covers = [
  pine,
  0xb54c35,
  0x794b3b,
  0x9fc9bd,
  0x365872,
  0xefc060,
  0x7f9974,
  0xede8d9,
  0x665478,
  0xc38862,
]
const choice = (a, r) => a[Math.floor(a.length * r())]
function lockers(g, f, y, w) {
  const { box } = f
  const J = g.joinery,
    T = g.trim,
    S = g.fittings
  const n = round(w / 0.543),
    d = (w - 0.181) / n
  box(J, 0, y + 1.346, 0, w, 2.631, 0.862, 0xc6d2c0)
  box(J, 0, y + 2.514, 0.176, w + 0.039, 0.352, 0.713, pine)
  for (let j = 0; j < n; j++) {
    const u = (j + 0.5 - n * 0.5) * d
    for (let i = 0; i < 6; i++) {
      if (j === 5 && i > 1 && i < 5) continue
      const v = y + 0.312 + i * 0.361
      box(S, u, v, 0.443, d - 0.027, 0.339, 0.044, (j + 3 * i) % 5 === 0 ? 0x648b74 : 0xe9e4cf)
      box(T, u + 0.161, v, 0.481, 0.063, 0.068, 0.04, iron)
    }
    if (j % 4 === 1 && j < n - 1) {
      const p = f.pos(u, y + 2.515, 0.535)
      g.tag('取件区  ' + String.fromCharCode(65 + (j >> 2)), ...p, 1.391, 0.269, f.dir, { color: '#efffde' })
    }
  }
  const a = (5.5 - n * 0.5) * d
  box(T, a, y + 1.397, 0.46, d - 0.022, 1.063, 0.156, ink)
  box(g.lamps, a, y + 1.54, 0.539, d - 0.097, 0.458, 0.053, 0x2e6269)
  box(T, a, y + 1.131, 0.582, d - 0.045, 0.149, 0.176, iron)
}
function parcels(g, f, y, w, rnd) {
  const { box } = f
  const n = round(w / 1.546),
    h = 2.221,
    p = (w - 0.097) / n
  for (let j = 0; j <= n; j++)
    for (const s of [-1, 1]) {
      box(g.trim, p * (j - n / 2), y + h * 0.5, 0.412 * s, 0.064, h, 0.076, 0x356a7c)
    }
  for (let j = 0; j <= 4; j++) {
    const a = y + 0.145 + 0.501 * j
    box(g.trim, 0, a, 0, w - 0.013, 0.066, 0.913, 0xd68635)
    if (j === 4) break
    for (let k = 0; k < n; k++) {
      const count = 2 + Math.floor(rnd() * 2)
      const span = (p - 0.176) / count
      for (let t = 0; t < count; t++) {
        if (rnd() < 0.144) continue
        const u = p * (k - n / 2) + 0.089 + span * (t + 0.5),
          height = 0.157 + rnd() * 0.249
        const width = span * (0.768 + rnd() * 0.179),
          d = 0.446 + rnd() * 0.389
        box(g.joinery, u, a + height * 0.5 + 0.023, 0, width, height, d, choice(wrap, rnd))
        box(g.fittings, u - 0.027, a + height + 0.016, 0, 0.069, 0.03, d + 0.014, 0xa77a3f)
        box(g.fittings, u + 0.086, a + height * 0.5 + 0.024, d * 0.5, 0.122, 0.079, 0.031, 0xfff8eb)
      }
    }
  }
}
function bookcase(g, q, f, y, rnd) {
  const { box } = f,
    { w, d } = q
  const tall = q.high > 2,
    n = round(w / 1.242),
    pitch = (w - 0.068) / n
  const H = tall ? 2.794 : 1.69,
    rows = tall ? 6 : 4,
    cell = (H - 0.21) / rows
  for (let j = 0; j <= n; j++) box(g.joinery, pitch * (j - n / 2), y + H * 0.5, 0, 0.073, H, d - 0.046, oak)
  box(g.wood, 0, y + 0.107, 0, w, 0.144, d - 0.028, cork)
  for (let m = 0; m <= rows; m++) {
    const a = y + 0.161 + cell * m
    box(g.joinery, 0, a, 0, w - 0.012, 0.062, d - 0.038, 0x865236)
    if (m === rows) break
    for (let j = 0; j < n; j++) {
      const x = pitch * (j - n / 2)
      const count = 8 + Math.floor(rnd() * 4),
        step = (pitch - 0.133) / count
      for (let i = 0; i < count; i++) {
        const u = x + 0.072 + (i + 0.5) * step,
          h = (cell - 0.068) * (0.591 + 0.396 * rnd())
        const c = choice(covers, rnd)
        box(g.joinery, u, a + 0.022 + h * 0.5, 0, step - 0.008, h, d - 0.134 - rnd() * 0.047, c)
        if (i % 4 === 0) box(g.fittings, u, a + 0.058, h * 0.012, step - 0.016, 0.028, d - 0.089, bone)
      }
    }
  }
}
function terminal(g, f, x, y, z) {
  const { box } = f
  box(g.trim, x, y + 0.045, z, 0.424, 0.061, 0.315, iron)
  box(g.trim, x, y + 0.268, z, 0.116, 0.462, 0.091, ink)
  box(g.trim, x, y + 0.519, z, 0.741, 0.457, 0.083, ink)
  box(g.lamps, x, y + 0.532, z + 0.049, 0.664, 0.356, 0.039, 0x375761)
  for (let j = 0; j < 3; j++)
    box(
      g.fittings,
      x - 0.077 + j * 0.019,
      y + 0.612 - j * 0.087,
      z + 0.069,
      0.361 - j * 0.052,
      0.035,
      0.018,
      0x9ad7c5
    )
  box(g.trim, x, y + 0.086, z + 0.221, 0.551, 0.076, 0.182, ink)
}
function documentStore(g, f, y, w) {
  const { box } = f
  const pitch = (w - 0.443) / 4
  for (let i = 0; i < 4; i++) {
    const u = (i - 1.5) * pitch
    if (i === 1) {
      box(g.joinery, u, y + 0.493, 0, pitch - 0.034, 0.875, 1.266, oak)
      box(g.wood, u, y + 0.971, 0.083, pitch + 0.014, 0.143, 1.373, cork)
      terminal(g, f, u, y + 1.018, 0.298)
    } else {
      box(g.joinery, u, y + 0.691, 0, 1.333, 1.297, 1.033, 0xe5e0d2)
      box(g.trim, u, y + 1.336, 0, 1.127, 0.185, 0.941, ink)
      box(g.joinery, u - 0.051, y + 1.499, 0, 1.036, 0.22, 0.893, 0xd0d3c9)
      box(g.trim, u - 0.097, y + 1.442, 0.553, 0.812, 0.074, 0.421, iron)
      box(g.fittings, u - 0.099, y + 1.513, 0.608, 0.671, 0.039, 0.355, 0xfffdf3)
      box(g.trim, u + 0.347, y + 1.156, 0.601, 0.322, 0.184, 0.247, 0x314149)
      box(g.lamps, u + 0.344, y + 1.22, 0.721, 0.231, 0.091, 0.053, sky)
      for (let j = 0; j < 3; j++) {
        box(g.trim, u, y + 0.232 + j * 0.262, 0.531, 1.287, 0.016, 0.049, 0x626463)
        box(g.trim, u, y + 0.382 + j * 0.262, 0.502, 0.357, 0.061, 0.131, ink)
      }
    }
  }
}
function service(g, f, y, q) {
  const { box } = f
  const { w, d, kind } = q
  const check = kind === 'register',
    paper = kind === 'till'
  const n = paper ? 1 : 3,
    pitch = w / n
  box(g.joinery, 0, y + 0.556, 0, w - 0.063, 0.997, d * 0.581, check ? teal : oak)
  box(g.trim, 0, y + 0.154, 0.044, w - 0.022, 0.177, d * 0.657, iron)
  box(g.wood, 0, y + 1.091, 0, w - 0.01, 0.142, d * 0.732, cork)
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * pitch
    if (!paper) terminal(g, f, x, y + 1.131, -0.144)
    else {
      box(g.trim, 0, y + 1.247, 0.021, 0.647, 0.211, 0.528, ink)
      continue
    }
    box(g.fittings, x - 0.721, y + 1.144, 0.413, 0.452, 0.071, 0.222, 0xffebc6)
    box(g.trim, x + 0.854, y + 1.221, 0.234, 0.519, 0.213, 0.279, ink)
    box(g.lamps, x + 0.854, y + 1.255, 0.382, 0.417, 0.112, 0.041, 0x387874)
    const sign = check ? '门诊服务' : '校园卡服务'
    const p = f.pos(x, y + 2.173, 0.171)
    const t = face(p[0], p[2], f.dir)
    board(g, t, sign + '  0' + (i + 1), p[1], 0, pitch - 0.278, 0.408, undefined, check ? teal : greenTone(i))
  }
  if (paper) return
  box(g.trim, 0, y + 2.211, 0.089, w - 0.147, 0.091, 0.119, brass)
  for (let i = 0; i <= n; i++)
    box(g.trim, ((i - n / 2) * (w - 0.168)) / n, y + 1.659, 0.129, 0.092, 1.315, 0.127, brass)
}
function greenTone(i) {
  return i % 2 ? 0x326152 : pine
}
function kiosks(g, f, y) {
  for (let i = -1; i <= 1; i++) {
    const x = i * 1.694,
      { box } = f
    box(g.joinery, x, y + 0.945, 0, 1.174, 1.825, 0.671, 0xe9e0d4)
    box(g.trim, x, y + 1.287, 0.381, 1.033, 0.943, 0.216, 0x1b3033)
    box(g.lamps, x, y + 1.367, 0.487, 0.813, 0.546, 0.036, 0x337b6f)
    box(g.fittings, x, y + 0.784, 0.44, 0.912, 0.189, 0.356, iron)
    box(g.trim, x - 0.196, y + 0.907, 0.431, 0.288, 0.123, 0.209, ink)
    box(g.trim, x + 0.218, y + 1.009, 0.475, 0.235, 0.063, 0.13, 0xaaa482)
    g.tag('校园卡', ...f.pos(x, y + 1.363, 0.507), 0.688, 0.213, f.dir, { color: '#ffffff' })
  }
}
function glasses(g, f, y, w) {
  const { box } = f
  const n = round(w / 0.458)
  box(g.joinery, 0, y + 1.206, -0.27, w - 0.066, 2.332, 0.302, 0xede0c8)
  for (let i = 0; i < 4; i++) {
    const h = y + 0.528 + i * 0.512
    box(g.trim, 0, h, 0.051, w, 0.062, 0.673, 0x71513f)
    box(g.lamps, 0, h - 0.035, 0.289, w - 0.063, 0.047, 0.083, light)
    for (let j = 0; j < n; j++) {
      const x = w * ((j + 0.5) / n - 0.5)
      const c = i % 2 ? ink : j % 2 ? 0x864728 : 0x4c4344
      box(g.fittings, x, h + 0.109, 0.258, 0.097, 0.024, 0.019, c)
      for (const s of [-1, 1]) {
        const u = x + s * 0.079
        box(g.fittings, u, h + 0.121, 0.24, 0.146, 0.091, 0.031, c)
        box(g.fittings, u, h + 0.125, 0.262, 0.124, 0.068, 0.025, 0x9dafa9)
        box(g.fittings, u + 0.067 * s, h + 0.083, 0.115, 0.021, 0.131, 0.248, c)
      }
    }
  }
}
function espressoBar(g, f, y, w) {
  const { box } = f
  box(g.wood, 0, y + 1.471, -1.833, w - 0.053, 2.883, 0.42, 0x6c4939)
  box(g.joinery, 0, y + 0.634, -1.459, w - 0.033, 1.178, 0.919, 0x544032)
  box(g.wood, 0, y + 1.24, -1.382, w, 0.128, 0.985, cork)
  // Menu boards, espresso grinder and a two-group coffee machine.
  for (let j = -1; j <= 1; j++) {
    const u = j * 2.755
    box(g.trim, u, y + 2.217, -1.551, 2.387, 1.119, 0.236, ink)
    const labels = [
      ['美式', '拿铁', '燕麦咖啡'],
      ['红茶', '柠檬茶', '茉莉绿茶'],
      ['鲜奶', '气泡水', '可可'],
    ]
    for (let i = 0; i < 3; i++) {
      g.tag(labels[j + 1][i], ...f.pos(u - 0.274, y + 2.565 - 0.344 * i, -1.431), 1.668, 0.264, f.dir, {
        color: '#ffe9bc',
      })
      box(g.fittings, u + 0.697, y + 2.538 - 0.344 * i, -1.418, 0.323, 0.046, 0.051, 0xe4be94)
    }
  }
  box(g.trim, -1.31, y + 1.743, -1.316, 1.331, 0.831, 0.651, iron)
  box(g.joinery, -1.31, y + 1.687, -1.021, 1.202, 0.565, 0.176, ink)
  for (const x of [-1.677, -0.976]) {
    box(g.trim, x, y + 1.861, -0.896, 0.442, 0.208, 0.235, 0xb7b0a2)
    box(g.fittings, x + 0.169, y + 1.738, -0.855, 0.536, 0.082, 0.113, ink)
  }
  box(g.joinery, 0, y + 0.596, 1.243, w - 0.049, 1.076, 1.034, 0x754832)
  for (let j = 0; j < 66; j++)
    box(g.wood, ((j - 32.5) * w) / 67, y + 0.586, 1.779, 0.071, 0.964, 0.07, 0xb78956)
  box(g.trim, 0, y + 1.169, 1.311, w, 0.133, 1.321, 0xf2dfbb)
  terminal(g, f, -2.663, y + 1.21, 1.169)
  for (let i = 0; i < 7; i++) {
    const x = 1.675 + 0.372 * i
    const at = (a) => f.pos(x, y + a, 1.213)
    g.joinery.cyl(...at(1.214), 0.118, 0.089, 0.261, 0xf8eece, 10)
    g.trim.cyl(...at(1.463), 0.121, 0.128, 0.051, ink, 10)
    g.joinery.cyl(...at(1.299), 0.122, 0.105, 0.124, pine, 10)
  }
}
export function shopEquipment(g, p, rnd = random(47)) {
  const { x, z, k, w, kind, rot } = p
  const f = face(x, z, rot, w),
    y = k * g.step
  if (kind === 'locker') lockers(g, f, y, w)
  else if (kind === 'parcel') parcels(g, f, y, w, rnd)
  else if (kind === 'books') bookcase(g, p, f, y, rnd)
  else if (kind === 'printer') documentStore(g, f, y, w)
  else if (kind === 'optical') glasses(g, f, y, w)
  else if (kind === 'kiosk') kiosks(g, f, y)
  else if (kind === 'coffee') espressoBar(g, f, y, w)
  else if (kind === 'card' || kind === 'register' || kind === 'till') service(g, f, y, p)
  else return false
  return true
}
