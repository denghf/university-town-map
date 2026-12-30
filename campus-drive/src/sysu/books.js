import { canvasTex, mat, random } from '../geometry.js'
import { face } from './pavilion.js'
import { sides } from './libraryLayout.js'
const wood = 0x9e683d,
  walnut = 0x6b442c,
  ink = 0x313735,
  gold = 0xd9aa5d
const { PI } = Math
const tones = [0x6a4f32, 0x557761, 0x6d7b8d, 0x883f2c, 0xc39374, 0x8d8862]
// Each rack has two independently cropped strips of hand-set spines. The
// canvas is generated locally, including title marks and classification tabs.
export function spines(kit) {
  if (kit.materials.bookSpines) return kit.materials.bookSpines
  const rnd = random(614112)
  const tex = canvasTex(1536, 1024, (g) => {
    const palette = [
      '#f2e8bc',
      '#a14331',
      '#886c4f',
      '#616d5b',
      '#c8953f',
      '#91543e',
      '#e1c09d',
      '#b2a27e',
      '#335770',
      '#b47e52',
      '#365e5a',
      '#d6c6b3',
      '#476552',
      '#d5d4c4',
      '#c5d2c7',
    ]
    const bar = (x, y, w, h, c) => {
      g.fillStyle = c
      g.fillRect(x, y, w, h)
    }
    bar(0, 0, 1536, 1024, '#2e2319')
    for (let j = 0; j < 8; j++) {
      const y = 128 * j
      const repeat = palette[Math.floor(rnd() * palette.length)]
      for (let x = 4; x < 1533;) {
        const w = Math.min(1535 - x, 11 + Math.floor(rnd() * 14))
        const h = 69 + Math.floor(rnd() * 47)
        const color = rnd() < 0.22 ? repeat : palette[Math.floor(rnd() * palette.length)]
        const b = y + 122 - h
        bar(x, b, w, h, color)
        bar(x, b, 1.8, h, '#ffffff58')
        bar(x + w - 4, b, 4, h, '#311e1355')
        bar(x, b, w, 9, '#20170d2b')
        bar(x + 2, b + 6, w - 4, 1.7, '#fce9b0')
        for (let m = 0; m < 4 + Math.floor(rnd() * 5); m++) {
          bar(x + w * 0.5 - 2.2, b + 12 + m * 4.2, 4 + rnd() * 1.34, 3.2, m % 2 ? '#28190393' : '#fee5a795')
        }
        bar(x + 0.4, y + 98, w - 1.4, 14.8, '#ece2d7')
        bar(x + 2.7, y + 100, w - 4, 3, '#814820')
        bar(x + 2.7, y + 106, w - 4, 2, '#646b62')
        bar(x, y + 117, w, 6, '#1d120c45')
        x += w + 0.5 + (rnd() < 0.041 ? 3 + rnd() * 17 : 0)
      }
      bar(0, y + 122, 1536, 6, '#98724c')
      bar(0, y + 123, 1536, 2, '#cfa278')
      bar(0, y, 1536, 2, '#120e0777')
    }
  })
  const m = mat({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.128, roughness: 0.81 })
  m.name = 'SYSU_bookSpines'
  kit.luminous.push([m, 0.407, 0.128])
  return (kit.materials.bookSpines = m)
}
export function racks(g, q) {
  const { shelf, sheet, tag } = g
  const { y, i } = q
  let count = 0
  for (const { x, z, len, dir, low } of q.shelves) {
    const t = face(x, z, dir),
      b = (...p) => t.box(shelf, ...p)
    const w = len * 0.5,
      rows = low ? 4 : 7
    const h = rows * 0.29 + 0.159
    const c = i ? (i === 1 || i === 5 ? wood : 0xa89171) : 0x647270
    b(0, y + h * 0.5, 0, len - 0.034, h, 0.66, c)
    b(0, y + h + 0.015, 0, len + 0.031, 0.061, 0.751, i ? walnut : 0x404f4c)
    for (const s of sides) {
      b(s * (w - 0.02), y + h * 0.498, 0, 0.092, h + 0.023, 0.723, c)
      b(s * (w - 0.066), y + h * 0.712, 0, 0.211, 0.432, 0.528, ink)
      b(s * (w + 0.043), y + h * 0.785, 0, 0.021, 0.052, 0.433, gold)
      for (const n of [-0.25, 0, 0.25]) {
        b(n * len, y + h * 0.502, s * 0.341, 0.035, h - 0.021, 0.071, c)
      }
      const f = face(x, z, dir + (s < 0 ? PI : 0))
      const u = ((count * 13 + (s > 0 ? 11 : 26)) % 25) * 0.01
      f.pane(
        sheet,
        -w + 0.065,
        w - 0.065,
        y + 0.117,
        y + 0.117 + rows * 0.29,
        0.331,
        0xfffbee,
        0.737,
        rows / 8,
        u,
        ((count + i) % (9 - rows)) / 8
      )
      if (s === 1 && dir && len < 4.08 && count % 4 === 0) {
        const [X, Y, Z] = f.pos(w + 0.042, y + h * 0.686, 0)
        tag(
          ['Z', 'D', 'C', 'I', 'F', 'K', 'H'][i] + String(11 + ((count * 3) % 86)),
          X,
          Y,
          Z,
          0.431,
          0.159,
          dir + PI / 2
        )
      }
    }
    count++
  }
}
// The width of the knee well, the backrest and the interval between the
// tables are separate. This also lets the floor test allow every aisle.
export function chair(b, x, y, z, a, color) {
  const f = face(x, z, a)
  f.box(b, 0, y + 0.449, 0, 0.457, 0.102, 0.44, color)
  f.box(b, 0, y + 0.684, 0.21, 0.446, 0.459, 0.067, color)
  for (const s of sides) f.box(b, s * 0.18, y + 0.235, 0.019, 0.039, 0.427, 0.364, 0x625b4d)
}
export function desks(g, q) {
  const { desk, light } = g
  const { i, y } = q,
    rnd = random(751713 + i)
  const book = (x, z, h, a, c) => {
    desk.box(x, y + h, z, 0.272, 0.062, 0.227, c, a)
    desk.box(x, y + h + 0.006, z, 0.254, 0.038, 0.246, 0xf3e9cc, a)
  }
  for (const { x, z, n, w, pc } of q.desks) {
    const c = i === 1 ? 0xbf8a51 : i >= 5 ? 0xb48656 : 0xdcb179
    desk.box(x, y + 0.771, z, w, 0.08, 1.286, c)
    for (const s of sides) {
      desk.box(x + s * (w * 0.5 - 0.194), y + 0.393, z, 0.123, 0.714, 1.105, 0x8d7f65)
      desk.box(x + s * (w * 0.5 - 0.117), y + 0.082, z, 0.241, 0.113, 1.143, 0x48413c)
    }
    desk.box(x, y + 0.952, z, w - 0.25, 0.326, 0.064, 0x788680)
    const seats = n / 2
    for (let j = 0; j < n; j++) {
      const s = j >= seats ? 1 : -1
      const a = x + w * (((j % seats) + 0.5) / seats - 0.5)
      const off = 0.958 + (rnd() - 0.5) * 0.106
      chair(
        desk,
        a,
        y,
        z + off * s,
        s === 1 ? 0 : PI,
        [0x775a3f, 0x466850, 0x7f7057, 0x556e6a, 0x75382d, 0x7a5d3c, 0x566762][i]
      )
      if (j < pc) {
        desk.box(a, y + 0.913, z + s * 0.22, 0.108, 0.247, 0.119, ink)
        desk.box(a, y + 1.187, z + s * 0.239, 0.586, 0.378, 0.069, ink)
        desk.box(a, y + 1.194, z + s * 0.277, 0.558, 0.329, 0.014, 0x5e9797)
        light.box(a, y + 1.23, z + s * 0.285, 0.39, 0.015, 0.009, 0xcff3ef)
        desk.box(a, y + 0.822, z + s * 0.465, 0.418, 0.032, 0.159, 0x55554c)
      } else if (rnd() < 0.12)
        book(a, z + s * 0.353, 0.839, rnd() * 0.367 - 0.184, tones[Math.floor(rnd() * tones.length)])
    }
    if (!pc) {
      desk.box(x, y + 1.093, z, w - 0.184, 0.073, 0.147, ink)
      for (const s of sides) light.box(x, y + 1.079, z + s * 0.073, w - 0.36, 0.041, 0.029, 0xffe59b)
    }
  }
}
