import { RepeatWrapping } from 'three'
import { canvasTex, mat, random } from '../geometry.js'
import { pavilion } from './pavilion.js'
import {
  dockSign,
  quayFrame,
  piers,
  run,
  apron,
  half,
  step,
  h,
  left,
  right,
  edge,
  mid,
} from './landingPlan.js'
import { level } from './channels.js'
import { mooredBoats } from './dragonBoat.js'

const { cos, sin, PI } = Math
const y = 0.052 - h,
  iron = 0x495352,
  black = 0x393934,
  teak = 0x8a7054,
  dark = 0x5f503d
// Salt-bleached boards, real recessed joints and fasteners. A single grain
// strip covers the full length of a board without repeating end seams.
function decking() {
  const roll = random(151024)
  const map = canvasTex(384, 1024, (c, w, h) => {
    c.fillStyle = '#e4dacc'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 4400; i++) {
      const x = roll() * w,
        z = roll() * h,
        span = 4 + roll() ** 2 * 362
      c.strokeStyle = roll() > 0.53 ? 'rgba(255,255,250,.29)' : 'rgba(91,67,40,.125)'
      c.lineWidth = 0.44 + roll() * 1.8
      c.beginPath()
      c.moveTo(x, z)
      c.quadraticCurveTo(x + roll() * 3, z + span * 0.24, x + roll() * 2, z + span)
      c.stroke()
    }
    for (let j = 0; j < 12; j++) {
      const x = 8 + roll() * (w - 15),
        v = 54 + roll() * (h - 108)
      for (let k = 1; k < 5; k++) {
        c.beginPath()
        c.ellipse(x, v, k * 1.57, k * 5, 0.013, 0.77, 6.951)
        c.strokeStyle = 'rgba(87,65,42,.156)'
        c.lineWidth = 0.89
        c.stroke()
      }
    }
  })
  map.wrapS = map.wrapT = RepeatWrapping
  const m = mat({ map, roughness: 0.74 })
  m.name = 'SYSU_dock_pine'
  return m
}
function boards(g) {
  const { stone, wood, metal, fine } = g
  const width = right - left,
    depth = -run - edge,
    centre = (right + left) * 0.5
  const types = [0xcdb9a5, 0xd7c7b3, 0xc4ad99, 0xcebaa5, 0xcdbca6, 0xe0d1be]
  const n = 290,
    unit = width / n
  // The 49 mm decking and 170 mm joists rest on transverse steel channels.
  const rnd = random(251223)
  for (const v of [-run - 0.131, mid, edge + 0.131]) {
    metal.box(centre, y - 0.124, v, width - 0.119, 0.173, 0.185, black)
  }
  for (let i = 0; i < 15; i++) {
    const u = left + 0.286 + ((width - 0.572) * i) / 14
    metal.box(u, y - 0.267, mid, 0.173, 0.139, depth - 0.118, iron)
    for (const v of [-run - 0.295, edge + 0.295]) {
      stone.cyl(u, level - 0.441, v, 0.136, 0.166, 0.735, 0x797669, 10)
      metal.cyl(u, y - 0.447, v, 0.174, 0.175, 0.152, black, 10)
    }
  }
  // Recessed shadow lines below the gaps remain visible at grazing angles.
  wood.box(centre, y - 0.064, mid, width - 0.04, 0.049, depth - 0.054, 0x655950)
  for (let i = 0; i < n; i++) {
    const u = left + unit * (i + 0.5),
      t = types[Math.floor(rnd() * types.length)]
    const j = wood.uv.length
    wood.box(u, y - 0.0245, mid, unit - 0.005, 0.049, depth, t)
    const s = rnd() * 0.885
    wood.uv.splice(j + 32, 8, s, 0, s + 0.11, 0, s + 0.11, 1, s, 1)
    for (const v of [edge + 0.126, -run - 0.126]) {
      fine.cyl(u + 0.016, y - 0.013, v, 0.012, 0.011, 0.016, 0x685c50, 6)
    }
  }
  for (const u of [left + 0.037, right - 0.037]) wood.box(u, y - 0.118, mid, 0.137, 0.161, depth + 0.03, teak)
  for (const v of [edge + 0.031, -run - 0.031]) wood.box(centre, y - 0.138, v, width, 0.174, 0.125, teak)
}
function steps(g, u) {
  const { stone, wood, metal, fine } = g
  const dd = (run - apron) / 8
  const skirting = 0xaca798
  const bottom = y - 0.219
  for (let j = 0; j < 8; j++) {
    const z = -run + j * dd,
      t = y + (j + 1) * step
    stone.box(u, t - 0.152, z + dd * 0.5, half * 2, 0.216, dd + 0.004, skirting)
    wood.box(u, t - 0.031, z + dd * 0.465, half * 2 + 0.045, 0.062, dd * 1.029, 0xbfa887)
    fine.box(u, t - 0.006, z + 0.028, half * 2 - 0.225, 0.018, 0.017, 0x78675b)
    for (const side of [-1, 1]) {
      fine.box(u + side * (half - 0.169), t - 0.004, z + 0.121, 0.05, 0.015, 0.155, 0xefd189)
    }
  }
  stone.box(u, -0.097, 0.5 * (0.217 - apron), half * 2, 0.298, apron + 0.216, 0xcfc5b2)
  for (const side of [-1, 1]) {
    const x = u + side * half
    const d = u + side * (half - 0.095)
    wood.extrusion(
      d - 0.063,
      d + 0.063,
      [
        [-run, bottom],
        [-run, y + 0.038],
        [-apron, 0.031],
        [-apron, -0.236],
      ],
      0x805f45
    )
    metal.beam([x, bottom, -run], [x, -0.109, -apron + 0.119], 0.111, iron, 8)
    for (const j of [0, 3, 7, 11]) {
      const v = -run + (j + 0.42) * dd,
        ys = y + step * Math.min(j + 1, 8)
      metal.cyl(x, ys - 0.212, v, 0.034, 0.037, 1.258, iron, 10)
      metal.cyl(x, ys - 0.051, v, 0.071, 0.082, 0.122, black, 10)
    }
    for (const j of [0, 0.353, 0.652]) {
      const start = y + step + 1.027 - j
      const rise = start + 7 * step
      metal.tube(
        [
          [x, start, -run - 0.164],
          [x, start, -run + 0.42 * dd],
          [x, rise, -apron - 0.58 * dd],
          [x, rise, 0.061],
          [x, rise - 0.108, 0.13],
        ],
        j ? 0.018 : 0.044,
        j ? 0x898271 : teak,
        9
      )
    }
  }
}
function footway(g) {
  const { stone } = g,
    unit = (right - left) / 53
  const slab = [0xe0d7c2, 0xd6d1c4, 0xc4bfad, 0xd4cbbb, 0xc9c5ba]
  stone.box((left + right) * 0.5, -0.022, 2.027, right - left, 0.129, 2.107, 0x797569)
  for (let i = 0; i < 53; i++)
    for (let j = 0; j < 3; j++) {
      stone.box(
        left + unit * (i + 0.5),
        0.019,
        2.027 + (j - 1) * 0.704,
        unit - 0.013,
        0.078,
        0.689,
        slab[(j * 3 + i * 11) % 5]
      )
    }
  for (const u of piers) {
    stone.box(u, -0.084, 4.329, 3.224, 0.137, 2.638, 0x988979)
    for (let k = 0; k < 3; k++)
      for (const [a, b] of [
        [0.204, 0.968],
        [3.086, 5.625],
      ]) {
        stone.box(u + (k - 1) * 1.085, 0.006, (a + b) * 0.5, 1.069, 0.092, b - a, slab[k + 1])
      }
    steps(g, u)
  }
}

function light(g, kit, u, v) {
  const { metal, glow } = g
  const [x, z] = quayFrame.at(u, v)
  metal.cyl(u, y - 0.042, v, 0.068, 0.091, 0.648, iron)
  metal.cyl(u, y - 0.028, v, 0.112, 0.142, 0.106, black)
  glow.cyl(u, y + 0.546, v, 0.097, 0.087, 0.194, 0xffdfac)
  metal.cyl(u, y + 0.715, v, 0.069, 0.136, 0.075, iron)
  kit.glint(x, y + 0.652, z, 1.357, 0.739)
  kit.wash(x, z, 6.29, 6.29, 1.26)
}
function buoy(g, u, v) {
  const { metal, fine } = g
  metal.box(u, y + 0.623, v, 0.081, 1.367, 0.078, 0x424948)
  metal.box(u, y + 0.892, v - 0.057, 0.579, 0.06, 0.099, 0x515750)
  metal.box(u, y + 0.21, v - 0.057, 0.575, 0.063, 0.107, 0x515750)
  const loop = (a, r = 0.303) => [u + r * cos(a), y + 0.547 + r * sin(a), v - 0.087]
  // Four white reflective strips and a separate braided rescue line.
  const arc = (i, a, d) => Array.from({ length: 8 }, (_, j) => loop(PI * (i * 0.5 + a + (j * d) / 7)))
  for (let i = 0; i < 4; i++) {
    fine.tube(arc(i, -0.062, 0.124), 0.055, 0xffedcf)
    fine.tube(arc(i, 0.06, 0.38), 0.053, 0xeb4b17)
  }
  fine.tube(
    Array.from({ length: 37 }, (_, i) => loop((i * PI) / 18, 0.377 - 0.032 * cos((i * PI * 2) / 9))),
    0.01,
    0xf4dca9,
    5
  )
}
function placard(g) {
  const [u, v] = dockSign
  const { metal, wood, tag } = g
  for (const j of [-0.938, 0.938]) metal.box(u + j, 0.608, v, 0.107, 1.248, 0.104, iron)
  wood.box(u, 1.153, v, 2.27, 0.649, 0.127, dark)
  metal.box(u, 1.157, v + 0.049, 2.194, 0.566, 0.094, 0x1b5349)
  tag('谷河龙舟码头', u, 1.16, v + 0.099, 2.124, 0.536, 0, {
    color: '#fff2ce',
    sub: 'GU RIVER    ·    DRAGON BOAT LANDING',
  })
}
export function landing(kit) {
  const g = pavilion(kit, { name: '谷河 · 龙舟码头', id: 'gu-dock' }, quayFrame)
  Object.assign(g, {
    stone: g.layer('谷河 · 码头石板', 'stone', 372),
    wood: g.layer('木栈道 · 甲板与踏步', decking(), 368),
    metal: g.layer('码头 · 泊桩与承架', 'metal', 226),
    fine: g.layer('码头 · 铆钉与救生圈', 'masonry', 122),
    glow: g.layer('木栈道 · 岸灯', 'glow', 244, false),
  })
  boards(g)
  footway(g)
  for (const x of [left + 0.223, 25.139, 34.772, 43.14, right - 0.236]) {
    light(g, kit, x, -run - 0.222)
  }
  for (const u of [left + 0.25, right - 0.25]) {
    light(g, kit, u, edge + 0.212)
    buoy(g, u, mid + 0.539)
  }
  for (const u of [14.132, 29.184, 37.923, 53.27]) {
    g.metal.cyl(u, y - 0.082, edge + 0.216, 0.061, 0.079, 0.239, iron)
    g.metal.cyl(u, y + 0.139, edge + 0.216, 0.091, 0.112, 0.042, black)
    g.metal.cyl(u, y - 0.037, edge + 0.216, 0.109, 0.11, 0.069, black)
  }
  placard(g)
  mooredBoats(g)
  g.commit()
}
