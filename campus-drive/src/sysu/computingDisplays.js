import { canvasTex, mat, random } from '../geometry.js'
import { face } from './pavilion.js'
import { sciencePanels } from './sciencePanels.js'
import { displayUnits, computingVenue } from './computingPlan.js'

const { PI, sin, cos } = Math
const sides = [-1, 1],
  ice = 0xd8e7e5,
  iron = 0x3d5058,
  dark = 0x1d272d,
  metal = 0xb3c7c7,
  orange = 0xe39831,
  white = 0xf1efe3
const { h } = computingVenue.layout
function cases(kit) {
  const rng = random(55117)
  const texture = canvasTex(768, 768, (c) => {
    c.fillStyle = '#15191d'
    c.fillRect(0, 0, 768, 768)
    for (let k = 0; k < 2; k++) {
      const x = k * 384
      const grad = c.createLinearGradient(x, 0, x + 384, 1)
      grad.addColorStop(0, '#161a1f')
      grad.addColorStop(0.41, '#3e4450')
      grad.addColorStop(1, '#1f232c')
      c.fillStyle = grad
      c.fillRect(x + 5, 5, 374, 759)
      for (let i = 0; i < 3; i++) {
        const u = x + 28 + i * 117
        for (let j = 0; j < 23; j++) {
          const y = 25 + j * 31.1
          c.fillStyle = '#191e24'
          c.fillRect(u, y, 91, 25)
          for (let z = 0; z < 7; z++) {
            c.fillStyle = '#0d1119'
            c.fillRect(u + z * 11 + 9, y + 7, 7, 12)
          }
          c.fillStyle = '#696e79'
          c.fillRect(u + 5, y + 2, 82, 1)
          c.fillStyle = rng() < 0.81 ? '#7cb8ec' : '#e8c579'
          c.fillRect(u + 2, y + 5, 4, 6)
        }
      }
      c.fillStyle = '#262936'
      c.fillRect(x + 7, 281, 369, 96)
      c.fillStyle = k ? '#a9434f' : '#3266be'
      c.fillRect(x + 9, 308, 366, 38)
      c.fillStyle = k ? '#ffaebb' : '#8bdbfd'
      c.fillRect(x + 11, 337, 362, 4)
      c.fillStyle = '#f0f5f6'
      c.font = '600 24px "PingFang SC",sans-serif'
      c.fillText(k ? '天河星逸' : '天河二号', x + 136, 334)
    }
  })
  const m = mat({
    map: texture,
    emissiveMap: texture,
    emissive: 0xffffff,
    roughness: 0.521,
    metalness: 0.268,
  })
  m.name = 'SYSU_exhibit'
  kit.luminous.push([m, 0.53, 0.24])
  return m
}
export function modelMaterials(kit, g) {
  g.exhibit = g.layer('公开科普展 · 展品面板', cases(kit), 153)
  g.prints = g.layer('教学插图 · 八幅原创图板', sciencePanels(kit), 120, false)
}
function photo(g, index, f, w, y, z = 0) {
  const height = w * 0.625
  f.box(g.trim, 0, y, z, w + 0.213, height + 0.207, 0.096, dark)
  f.box(g.lobby, 0, y, z + 0.061, w + 0.151, height + 0.145, 0.053, white)
  f.pane(
    g.prints,
    -w * 0.5,
    w * 0.5,
    y - height * 0.5,
    y + height * 0.5,
    z + 0.09,
    0xffffff,
    0.498,
    0.248,
    0.001 + (index % 2) * 0.5,
    0.751 - 0.25 * Math.floor(index / 2)
  )
}
function cabinet(g, x, y, z, i, dir = 0, scale = 1) {
  const f = face(x, z, dir)
  const k = i % 2,
    w = 1.718 * scale,
    H = 2.435 * scale,
    d = 1.193 * scale
  const box = (b, u, v, a, bw, bh, bd, c) =>
    f.box(b, u * scale, y + v * scale, a * scale, bw * scale, bh * scale, bd * scale, c)
  f.box(g.joinery, 0, y + H * 0.5, 0, w, H, d, dark)
  f.pane(
    g.exhibit,
    -w * 0.481,
    w * 0.481,
    y + 0.08 * scale,
    y + H - 0.126 * scale,
    d * 0.5 + 0.0021,
    0xffffff,
    0.496,
    0.992,
    k * 0.5 + 0.002,
    0.004
  )
  for (const s of sides) box(g.trim, s * 0.817, 1.236, 0.599, 0.046, 2.355, 0.061, 0x161b21)
  box(g.trim, 0, 0.104, 0.017, 1.761, 0.189, 1.245, 0x111419)
  box(g.trim, 0, 2.391, 0.016, 1.743, 0.11, 1.211, 0x31383f)
  box(g.lamps, 0, 1.274, 0.611, 1.551, 0.024, 0.025, k ? 0xfb4159 : 0x2d8bef)
}
export function largeModels(g) {
  // Deliberately abstract exhibition mock-ups behind the glass, arranged
  // for the visitor's view. No service streets or technical rooms.
  for (const [k, x, n] of [
    [0, 35.411, 6],
    [1, 66.925, 8],
  ]) {
    const w = n * 3.512 + 2.243
    const width = k ? 29.518 : 21.575
    const { lobby, trim, lamps } = g
    lobby.box(x, -0.083, -11.994, w, 0.249, 14.725, 0xacbbb9)
    lobby.box(x, 3.391, -19.311, w, 6.997, 0.163, 0x43515c)
    lobby.box(x, 4.854, -11.998, w + 0.137, 0.451, 14.769, 0xb5c0bc)
    for (const s of sides) lobby.box(x + s * w * 0.5, 2.348, -11.995, 0.215, 4.918, 14.698, 0x6d787c)
    const label = k ? '天河星逸' : '天河二号'
    const color = k ? 0xb53a49 : 0x306dc1
    trim.box(x, 3.563, -4.689, 10.632, 0.579, 0.195, 0x202d39)
    g.tag(label + '　·　展示模型', x, 3.559, -4.588, 7.046, 0.509, 0)
    for (const s of sides)
      lamps.box(x + s * (width / 4 + 2.51), 3.556, -4.615, width * 0.5 - 5.329, 0.126, 0.097, color)
    for (let j = 0; j < n; j++) {
      const a = x + (j - (n - 1) * 0.5) * 3.512
      for (let i = 0; i < 7; i++) cabinet(g, a, 0.037, -6.771 - i * 1.791, k, i ? PI / 2 : 0)
      trim.box(a, 4.525, -11.989, 0.684, 0.223, 13.821, 0x677072)
      lamps.box(a, 4.414, -11.989, 0.577, 0.069, 13.621, 0xe6f4fa)
      for (let i = 0; i < 4; i++) trim.box(a, 4.381, -6.251 - i * 3.794, 0.582, 0.075, 0.046, iron)
    }
  }
}
export function posters(g) {
  for (const [j, x] of [28.246, 41.671, 58.692, 73.546].entries()) {
    const w = 3.665
    const f = face(x, 1.845, PI)
    f.box(g.trim, 0, 1.857, 0, w + 0.456, 3.703, 0.237, 0x788584)
    f.box(g.trim, 0, 0.16, 0, w + 0.59, 0.278, 0.536, 0x3a4349)
    photo(g, j + 1, f, w, 1.927, 0.131)
    f.box(g.lamps, 0, 3.632, 0.184, w - 0.136, 0.044, 0.343, 0xfff9db)
    photo(g, j, face(x, 1.845, 0), w, 1.921, 0.135)
  }
  for (const [i, x] of [-43.915, -34.275, -24.649].entries()) {
    photo(g, i + 5, face(x, 11.921, PI), 4.322, 2.207, 0.017)
  }
  for (const [i, x] of [-57.181, -51.883, -34.198, -25.424].entries()) {
    photo(g, i < 2 ? 7 - i : 5, face(x, -28.691, 0), 3.17, 2.127, -0.009)
  }
}
const spectrum = [0xee7562, 0xeca747, 0xe7e456, 0x64ca83, 0x5094d7, 0x676ccc, 0x9d68bb]
function light(g, x, y, z) {
  const { trim, lamps, panes } = g
  for (const [a, b, u, v] of [
    [-0.74, 0.7, -0.24, -0.771],
    [-0.24, -0.771, 0.665, 0.426],
    [0.665, 0.426, -0.74, 0.7],
  ]) {
    for (const h of [y + 0.02, y + 0.769]) trim.beam([x + a, h, z + b], [x + u, h, z + v], 0.026, ice)
    trim.beam([x + a, y + 0.02, z + b], [x + a, y + 0.769, z + b], 0.031, metal)
    panes.quad(
      [x + a, y + 0.02, z + b],
      [x + u, y + 0.02, z + v],
      [x + u, y + 0.769, z + v],
      [x + a, y + 0.769, z + b],
      0x8ab5e2
    )
  }
  const p = [x - 0.512, y + 0.512, z - 0.047]
  lamps.beam([x - 2.317, y + 0.512, z + 1.981], p, 0.049, white)
  for (const [j, color] of spectrum.entries()) {
    const q = [x + 0.195 + 0.031 * j, y + 0.515 + 0.007 * (j - 3), z - 0.201 + 0.051 * j]
    lamps.beam([p[0], p[1] + 0.005 * (j - 3), p[2]], q, 0.019, color)
    const end = [x + 2.432, y + 0.518, z + (j - 3) * 0.827]
    lamps.beam(q, end, 0.035, color)
    trim.beam([end[0], y - 0.024, end[2]], end, 0.027, metal)
    trim.cyl(end[0], y - 0.037, end[2], 0.109, 0.121, 0.096, iron, 9)
  }
}
function circuit(g, x, y, z) {
  const { trim, joinery, lamps } = g
  joinery.box(x, y + 0.121, z, 4.444, 0.312, 5.702, 0x16463c)
  trim.box(x, y + 0.339, z, 2.365, 0.167, 2.361, iron)
  joinery.box(x, y + 0.476, z, 2.076, 0.232, 2.067, 0x232828)
  g.tag('光 电', x, y + 0.477, z + 1.036, 1.219, 0.192, 0)
  for (let i = 0; i < 4; i++) {
    const f = face(x, z, (i * PI) / 2)
    for (let j = 0; j < 12; j++) {
      const u = (j - 5.5) * 0.159
      f.box(trim, u, y + 0.292, 1.238, 0.081, 0.064, 0.31, orange)
      f.box(trim, u, y + 0.281, 1.611, 0.032, 0.027, 0.484, orange)
      f.box(lamps, u, y + 0.317, 1.89, 0.061, 0.054, 0.139, (i + j) % 4 ? 0x97c379 : 0xffbd50)
    }
  }
  for (const s of sides)
    for (const t of sides) joinery.box(x + 1.617 * s, y + 0.367, z + 1.734 * t, 0.69, 0.207, 0.943, dark)
}

function solar(g, x, y, z) {
  const { trim, lamps } = g
  trim.cyl(x, y - 0.013, z, 0.089, 0.157, 0.746, iron, 10)
  trim.sphere(x, y + 0.78, z, 0.988, 0.982, 0.991, 0x285683, 22, 14)
  for (let j = 0; j < 6; j++) {
    const paths = []
    const c = sin(0.293 * j),
      s = cos(0.293 * j)
    for (let i = 0; i < 29; i++) {
      const u = 0.514 * cos((PI * 2 * i) / 28),
        v = 0.515 * sin((PI * 2 * i) / 28)
      paths.push([x + c * u, y + 0.78 + v, z + s * u])
    }
    lamps.tube(paths, 0.011, 0x62c4ce, 4)
  }
  for (const s of sides) {
    const a = x + s * 1.326
    trim.cyl(a, y - 0.021, z, 0.061, 0.079, 0.682, iron, 8)
    trim.box(a, y + 0.714, z, 0.958, 0.113, 1.686, 0xd0a252)
    for (let j = -2; j <= 2; j++)
      for (const t of sides) lamps.box(a + t * 0.214, y + 0.787, z + 0.318 * j, 0.385, 0.059, 0.291, 0x355a87)
  }
}
function placard(g, name, x, y, z, w) {
  const f = face(x, z, 0)
  f.box(g.trim, 0, y + 0.196, 0, w, 0.389, 0.134, 0x1c3852)
  g.tag(name, ...f.pos(0, y + 0.199, 0.07), w * 0.931, 0.323, 0)
}
export function exhibits(g) {
  const { lobby, trim, panes } = g
  for (const [i, x, z, w, d, , name] of displayUnits) {
    const y = i * h
    if (['circuit', 'light', 'mini', 'science'].includes(name)) {
      const tall = 1.053
      lobby.box(x, y + 0.487, z, w - 0.317, 0.911, d - 0.315, 0xc9d3d5)
      trim.box(x, y + 0.962, z, w - 0.153, 0.154, d - 0.147, iron)
      for (const a of sides)
        for (const b of sides) {
          trim.box(x + a * (w * 0.5 - 0.083), y + 1.453, z + b * (d * 0.5 - 0.077), 0.043, 0.948, 0.04, metal)
        }
      for (let m = 0; m < 4; m++) {
        const r = m % 2 ? d : w,
          E = m % 2 ? w : d
        const f = face(x, z, m * PI * 0.5)
        f.pane(panes, -r * 0.5 + 0.097, r * 0.5 - 0.097, y + 1.021, y + 1.91, E * 0.5 - 0.075, 0xa5c5ce)
        f.box(
          trim,
          0,
          y + 1.931,
          E * 0.5 - 0.076,
          r - 0.144 - 0.02 * (m % 2),
          0.036 + 0.013 * (m % 2),
          0.054,
          metal
        )
      }
      if (name === 'light') light(g, x, y + tall, z)
      if (name === 'circuit') circuit(g, x, y + tall, z)
      if (name === 'mini') {
        for (let j = -1; j <= 1; j++)
          for (let k = -3; k <= 3; k++)
            cabinet(g, x + k * 0.618, y + 1.031, z + j * 0.875, k < 0 ? 0 : 1, 0, 0.344)
      }
      if (name === 'science') solar(g, x, y + 1.039, z)
      placard(
        g,
        {
          circuit: '光电集成 · 展示模型',
          light: '棱镜 · 复色光',
          mini: '超算展示模型',
          science: '天地之间 · 数值模拟',
        }[name],
        x,
        y + 0.43,
        z + d * 0.5 - 0.133,
        3.427
      )
    }
    if (name === 'earth' || name === 'wave') {
      const f = face(x, z, 0)
      const w = 4.121
      f.box(trim, 0, y + 1.748, 0, w + 0.265, 3.413, 0.443, 0x314c58)
      f.box(lobby, 0, y + 0.316, 0, w + 0.369, 0.566, 1.224, 0x617578)
      photo(g, name === 'wave' ? 4 : 1, f, w, y + 1.992, 0.208)
      photo(g, name === 'wave' ? 3 : 2, face(x, z, PI), w, y + 1.992, 0.215)
    }
  }
}
