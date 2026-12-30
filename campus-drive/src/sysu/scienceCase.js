import { face } from './pavilion.js'
import { board } from './collegeShell.js'
import { random } from '../geometry.js'
import { shrub } from './greenery.js'
import { casework, layout, westSeating } from './westPlan.js'
const { PI, sin, cos } = Math
const ink = 0x284c49,
  brass = 0xb79b69,
  sand = 0xe1c38c,
  tile = 0xebe7db,
  dark = 0x333436
const sides = [-1, 1]
function westWindow(g) {
  const { lobby, trim, panes } = g
  for (const w of layout.glass) {
    const f = face(w.x, w.z, PI / 2),
      y = w.level * layout.h
    const { box } = f
    box(lobby, 0, y + 0.45, -0.396, w.width + 0.053, 0.907, 1.047, tile)
    box(trim, 0, y + 0.944, -0.387, w.width + 0.227, 0.122, 1.243, sand)
    box(lobby, 0, y + 3.788, -0.392, w.width + 0.095, 0.444, 1.045, tile)
    for (const s of sides) box(lobby, s * w.width * 0.5, y + 1.967, -0.337, 0.211, 3.763, 0.942, tile)
    f.pane(panes, -w.width * 0.5, w.width * 0.5, y + 0.898, y + 3.584, -0.597, 0xb9d7dc)
    for (let i = -2; i <= 2; i++) box(trim, i * 0.988, y + 2.361, -0.585, 0.071, 2.917, 0.136, dark)
    box(trim, 0, y + 3.141, -0.552, w.width + 0.075, 0.068, 0.119, dark)
    box(trim, 0, y + 1.334, -0.12, w.width + 0.093, 0.054, 0.063, brass)
  }
}
function closed(g) {
  for (const { x, z, k, name, a } of layout.doors) {
    const f = face(x, z, -a)
    const y = k * layout.h
    const { box } = f
    box(g.lobby, 0, y + 1.552, 0.144, 2.383, 3.036, 0.231, dark)
    for (const s of sides) {
      box(g.joinery, s * 0.536, y + 1.521, 0.244, 1.034, 2.881, 0.157, 0x915c43)
      box(g.trim, s * 0.541, y + 1.938, 0.333, 0.552, 0.868, 0.065, 0x3f595a)
      box(g.trim, s * 0.103, y + 1.156, 0.393, 0.063, 0.496, 0.158, brass)
    }
    box(g.trim, 0, y + 3.442, 0.121, 2.345, 0.911, 0.229, dark)
    board(g, f, name, y + 3.491, 0.246, 2.162, 0.667, 'NORTH SCIENCE BUILDING', ink)
  }
}
// Small, static models of a spectrum, waves, magnets and geometric solids.
const captions = { waves: '波与振动', magnet: '磁场', prism: '光路与棱镜', spectrum: '色散' }
const bands = [0xaf403d, 0xe98142, 0xf1ce67, 0x72a577, 0x408b9c, 0x3b5e9e, 0x69568b]
function display(g, b) {
  const { x, z, k, a, w, key } = b
  const f = face(x, z, -a),
    { box, pos } = f
  const y = k * layout.h
  const { joinery, trim, lamps, panes, fittings } = g
  const cap = k ? 3.943 : 4.082
  for (const s of sides) {
    box(trim, s * w * 0.351, y + cap - 0.529, -0.425, 0.043, 1.165, 0.043, brass)
  }
  box(trim, 0, y + cap - 1.046, -0.419, w - 0.371, 0.628, 0.134, brass)
  board(
    g,
    f,
    { waves: 'A 座 · 基础物理', magnet: 'B 座 · 物理展台', prism: '基础科学展廊', spectrum: '光学与色彩' }[
      key
    ],
    y + cap - 1.046,
    -0.326,
    w - 0.467,
    0.534,
    'SCIENCE  /  ' + (k + 1) + 'F',
    ink
  )
  box(joinery, 0, y + 0.431, 0, w - 0.083, 0.823, 1.071, ink)
  box(trim, 0, y + 0.109, 0, w + 0.017, 0.129, 1.128, brass)
  box(trim, 0, y + 0.853, 0, w, 0.114, 1.15, sand)
  box(lamps, 0, y + 0.769, 0.542, w - 0.131, 0.034, 0.031, 0xffedc7)
  box(joinery, 0, y + 1.512, -0.509, w - 0.053, 1.268, 0.073, 0xead9b9)
  box(trim, 0, y + 2.145, 0, w - 0.018, 0.086, 1.099, brass)
  box(lamps, 0, y + 2.098, -0.28, w - 0.157, 0.036, 0.162, 0xffe7be)
  for (const s of sides) {
    for (const v of [-0.51, 0.51]) box(trim, s * (w * 0.5 - 0.069), y + 1.511, v, 0.048, 1.229, 0.053, brass)
    box(panes, s * (w * 0.5 - 0.069), y + 1.507, 0, 0.019, 1.196, 1.014, 0x80b9bc)
  }
  f.pane(panes, -w * 0.5 + 0.054, w * 0.5 - 0.054, y + 0.89, y + 2.116, 0.497, 0x94c8cc)
  board(g, f, captions[key], y + 0.434, 0.574, w - 0.341, 0.446, 'SCIENCE   •   0' + (k + 1), ink)
  if (key === 'waves' || key === 'spectrum') {
    for (let i = -11; i <= 11; i++) {
      const x = (i * (w - 0.439)) / 23
      const h = 0.65 + 0.327 * sin((i + 3) * (0.451 + k * 0.185))
      const tone = key === 'waves' ? (i % 2 ? 0x106575 : 0x43a590) : bands[Math.floor(((i + 11) * 7) / 23)]
      box(trim, x, y + 0.91 + h * 0.5, 0, 0.043, h + 0.025, 0.053, dark)
      box(fittings, x, y + 0.943 + h, 0, 0.094, 0.106, 0.193, tone)
      if (key === 'spectrum') box(joinery, x, y + 0.911 + h * 0.48, 0.145, 0.091, h, 0.13, tone)
    }
  } else if (key === 'magnet') {
    for (const s of sides) {
      box(joinery, s * 0.714, y + 1.202, 0, 1.14, 0.432, 0.513, s > 0 ? 0xae3428 : 0x2f5879)
      box(trim, s * 0.731, y + 0.954, 0, 1.299, 0.196, 0.681, 0xc1ad96)
      for (const r of [0.369, 0.483, 0.617]) {
        const at = (t) =>
          pos(
            s * (0.229 - 0.163 * r) + s * (0.781 + 0.411 * r) * (1 - cos(t * 2)) * 0.5,
            y + 1.366 + r * sin(t * 2),
            (r - 0.5) * 0.478
          )
        for (let j = 0; j < 12; j++)
          trim.beam(at((j * PI) / 24), at(((j + 1) * PI) / 24), 0.012 + 0.003 * (j % 2), brass, 6)
      }
    }
  } else {
    joinery.cyl(...pos(-0.241, y + 0.903, 0), 0.474, 0.342, 0.946, 0x679993, 3)
    lamps.beam(pos(-1.775, y + 1.128, 0.053), pos(-0.26, y + 1.653, 0.025), 0.025, 0xffdf96, 5)
    for (let i = 0; i < 7; i++)
      fittings.beam(
        pos(-0.262, y + 1.649, 0.022),
        pos(1.786, y + 1.053 + 0.148 * i, 0.021),
        0.024,
        bands[i],
        6
      )
  }
}
export function scienceCases(g) {
  westWindow(g)
  closed(g)
  for (const b of casework) display(g, b)
  const rng = random(34372)
  for (const { k, x, z, a } of westSeating) {
    const f = face(x, z, -a),
      y = k * layout.h
    for (let j = -2; j <= 2; j++) {
      f.box(g.joinery, 0, y + 0.524, j * 0.139, 3.914, 0.111, 0.123, 0x96623d)
      f.box(g.joinery, 0, y + 0.975 + j * 0.137, -0.298, 3.907, 0.12, 0.077, 0x915d39)
    }
    for (const s of sides) {
      f.box(g.trim, 1.546 * s, y + 0.649, -0.252, 0.071, 1.244, 0.064, ink)
      f.box(g.trim, 1.545 * s, y + 0.166, 0.009, 0.092, 0.224, 0.689, ink)
      f.box(g.trim, 1.534 * s, y + 0.371, 0.192, 0.075, 0.284, 0.079, ink)
      f.box(g.trim, 1.538 * s, y + 0.437, 0.007, 0.108, 0.106, 0.706, ink)
      const [p, , q] = f.pos(2.435 * s, y, 0.017)
      g.lobby.cyl(p, y + 0.021, q, 0.41, 0.317, 0.674, sand, 12)
      g.fittings.cyl(p, y + 0.663, q, 0.382, 0.378, 0.066, 0x614532, 12)
      shrub(g.green, rng, p, y + 0.659, q, 0.691, 0.082)
    }
  }
}
