// Original metric residence kit. South campus apartment blocks share a
// north and a south wing. The notched returns and internal light wells come
// from their individual footprints, including the two shorter Mingde rows.
import * as T from 'three'
import { mat, canvasTex, random } from '../geometry.js'
import { Stone } from './kit.js'
import { residences } from './residencePlan.js'
import { residenceHall } from './residenceHall.js'
const { max, min, abs, round } = Math
const linen = [
  0x95bdc3, 0x3e6883, 0xc9cdc7, 0xe0cbb1, 0x7b898a, 0x425468, 0xb2776b, 0xbec5a5, 0xf1eadd, 0x8fa694,
]
const blockTypes = {
  明德园: [0xeee0c5, 0xd9ae94, 0xfff4dc, 0x876c60, 0x38655a],
  至善园: [0xf3e6cc, 0xe9c699, 0xfff9e7, 0x9b7960, 0x2f6355],
  慎思园: [0xe8c9b2, 0xcf9c86, 0xfbede1, 0x85665c, 0x5e6051],
  格致园: [0xeacfb4, 0xc99478, 0xf7ebd8, 0x826654, 0x635444],
}
function livingWindows(kit, inner = false) {
  const key = inner ? 'courtyardDoors' : 'residenceWindows'
  if (kit.materials[key]) return kit.materials[key]
  const make = (glowing) =>
    canvasTex(1024, 1024, (g) => {
      const rnd = random(433)
      const rect = (color, x, y, w, h) => {
        g.fillStyle = color
        g.fillRect(x, y, w, h)
      }
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          g.save()
          g.translate(i * 256, j * 256)
          const occupied = rnd() > 0.42
          rect(glowing ? '#040507' : '#decebb', 0, 0, 256, 256)
          if (!glowing) {
            for (let n = 0; n < 256; n += 7) rect('#c0a5905f', 0, n, 256, 0.88)
            for (let n = 0; n < 256; n += 15) rect('#b6a19153', n, 0, 0.91, 256)
            rect('#b69980', 0, 224, 256, 32)
            rect('#564f47', 0, 245, 256, 11)
          }
          const curtain = ['#8a9293', '#81989c', '#a88375', '#c0b9a4', '#987a54'][Math.floor(rnd() * 5)]
          const glass = g.createLinearGradient(0, 32, 20, 224)
          const t = glowing
            ? occupied
              ? ['#f7e4bd', '#b9a37c', '#736b53']
              : ['#272d2b', '#182228', '#101215']
            : ['#456469', '#334b51', '#263238']
          glass.addColorStop(0, t[0])
          glass.addColorStop(0.38, t[1])
          glass.addColorStop(1, t[2])
          const panes = (x, y, w, h, n, dr = false) => {
            const dark = glowing ? '#030303' : '#594d44',
              bright = glowing ? '#211812' : '#c9c5b5'
            rect(dark, x - 5, y - 4, w + 10, h + 9)
            rect(bright, x - 2, y - 2, w + 4, h + 4)
            rect(glass, x, y, w, h)
            const f = rnd()
            if (!dr && f > 0.16) {
              const u = f > 0.81 ? w : (0.17 + 0.39 * rnd()) * w
              for (let a = 0; a < u; a += 3.5)
                rect(glowing ? (occupied ? '#bca978' : '#080908') : curtain, x + a, y, 3.8, h)
              for (let a = 0; a < u; a += 8) rect('#00000022', x + a, y, 2, h)
              for (let a = 0; a < u; a += 8) rect('#ffffff12', x + a + 2.1, y, 3, h)
            }
            if (!glowing) {
              rect('#18243258', x, y, w, 9)
              rect('#ddeffe68', x + 3, y + 2, 2, h - 5)
              for (let a = 0; a < 12; a++) rect('#2830295c', x + rnd() * (w - 6), y + h - 8 - rnd() * 7, 5, 8)
            }
            for (let a = 1; a < n; a++) {
              const s = x + (w * a) / n
              rect(dark, s - 2, y, 4, h)
              rect(bright, s + 0.5, y, 2, h)
            }
            rect(bright, x, y + h * 0.204, w, 3)
            if (!dr && !glowing) {
              rect('#f2e6d1', x - 7, y + h + 5, w + 14, 6)
              rect('#52342834', x - 4, y + h + 11, w + 8, 4)
            }
          }
          if (inner) {
            panes(32, 50, 69, 30, 1, true)
            panes(151, 57, 68, 84, 2)
            if (!glowing) {
              rect('#49362e', 26, 83, 82, 165)
              rect('#804d31', 30, 87, 74, 161)
              for (let n = 0; n < 16; n++) rect('#56311f42', 30 + n * 4.6, 88, 1, 159)
              rect('#b5a994', 77, 157, 20, 5)
              rect('#aa9173', 54, 104, 22, 10)
              rect('#d8d0b9', 151, 34, 59, 4)
            }
          } else {
            panes(18, 41, 67, 206, 1, true)
            panes(99, 41, 136, 132, 3)
            if (!glowing) {
              rect('#ddd1bd', 19, 165, 65, 2)
              rect('#ccc6ab', 31, 235, 42, 8)
              rect('#273a40', 48, 142, 2, 48)
              rect('#64645d', 27, 160, 11, 3)
            }
          }
          if (!glowing) {
            const shade = g.createLinearGradient(0, 0, 0, 89)
            shade.addColorStop(0, '#1d20268b')
            shade.addColorStop(1, '#1617190c')
            rect(shade, 0, 0, 256, 256)
          }
          g.restore()
        }
    })
  const map = make(false),
    mask = make(true)
  for (const t of [map, mask]) t.wrapS = t.wrapT = T.RepeatWrapping
  const m = (kit.materials[key] = mat({
    map,
    roughness: 0.71,
    metalness: 0.03,
    emissive: 0xffe9c8,
    emissiveMap: mask,
    emissiveIntensity: 0.01,
  }))
  m.name = 'SYSU_' + key
  kit.luminous.push([m, 0.973, 0.005])
  return m
}
function frame(side) {
  const { pos, rotation: r } = side
  const xyz = (t, y, d = 0) => {
    const [x, z] = pos(t, d)
    return [x, y, z]
  }
  function box(target, t, y, d, w, h, depth, c) {
    const [x, z] = pos(t, d)
    target.box(x, y, z, w, h, depth, c, r)
  }
  return { xyz, box }
}

function gallery(edge, g, house, inner = false) {
  const { frame: posts, lip, rooms, corridors, hardware, glass } = g
  const {
    rng,
    h,
    n,
    level: dy,
    colours: [tile, pink, ivory, grout],
  } = house
  const { length: l } = edge
  const { xyz, box } = frame(edge)
  const mid = l / 2,
    count = max(2, round(l / 3.63)),
    w = l / count
  const depth = inner ? 1.28 : 1.17
  const yFirst = inner ? 0.069 : dy
  const baseFloor = inner ? 0 : 1
  // Actual recessed doors. A slab returns at each level, plus end walls at
  // the two sides. The internal corridors look through to the light well.
  const backing = inner ? corridors : rooms
  const u = Math.floor(rng() * 4),
    v = Math.floor(rng() * 4)
  backing.quad(
    xyz(0, yFirst, -depth),
    xyz(l, yFirst, -depth),
    xyz(l, h, -depth),
    xyz(0, h, -depth),
    0xffffff,
    count / 4,
    (n - baseFloor) / 4,
    u * 0.25,
    v * 0.25
  )
  if (!inner && !house.access) {
    rooms.quad(
      xyz(0, 0.041),
      xyz(l, 0.041),
      xyz(l, dy, 0),
      xyz(0, dy),
      0xefebde,
      count / 4,
      0.25,
      u * 0.25,
      0.25
    )
    box(posts, mid, 0.247, 0.036, l - 0.035, 0.414, 0.15, grout)
  }
  // Return walls stop a few millimetres inside the edge of the adjacent
  // facade. Slab caps are inset to avoid doubled surfaces in close views.
  for (let i = 0; i <= count; i++) {
    const end = i === 0 || i === count
    const t = i === 0 ? 0.156 : i === count ? l - 0.156 : i * w
    if (inner && !end) {
      box(posts, t, (h + yFirst) / 2, 0.003, 0.19, h - yFirst + 0.026, 0.223, ivory)
    } else {
      box(
        posts,
        t,
        (h + yFirst) / 2,
        -depth * 0.468,
        end ? 0.21 : 0.132,
        h - yFirst + 0.029,
        depth + 0.141,
        tile
      )
      if (!inner && i % 3 === 1 && i < count) {
        const bottom = house.access ? dy - 0.085 : 0.28
        box(lip, t, (h + bottom + 0.06) / 2, 0.149, 0.107, h + 0.06 - bottom, 0.101, 0xd6cfb6)
        if (!house.access) box(hardware, t, (dy + 0.27) / 2, 0.108, 0.111, dy - 0.13, 0.094, 0x989487)
      }
    }
  }
  for (let k = baseFloor; k <= n; k++) {
    const y = k * dy
    if (k) box(posts, mid, y - 0.107, -depth * 0.461, l - 0.227, 0.228, depth + 0.226, ivory)
    if (k === n) continue
    if (inner && !k) continue
    const inset = inner ? 0.097 : 0.087
    box(posts, mid, y + 0.379, inset, l - 0.116, 0.76, 0.152, pink)
    box(lip, mid, y + 0.802, inset + 0.012, l - 0.083, 0.092, 0.193, ivory)
    box(lip, mid, y + 1.052, inset + 0.007, l - 0.091, 0.063, 0.074, 0x756e62)
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) * w
      for (const f of [-0.38, 0, 0.38])
        box(hardware, t + w * f, y + 0.916, inset + 0.03, 0.041, 0.309, 0.034, 0x8f8874)
      if (inner) {
        if ((i + k) % 3 === 1) box(glass, t, y + dy - 0.244, -0.562, 0.745, 0.062, 0.162, 0xb5a875)
        continue
      }
      // Laundry rails are mounted between divider walls. Small variations
      // use a stable seed so the same rooms are visible in both exports.
      if (rng() < 0.54) {
        box(hardware, t, y + 2.267, -0.335, w - 0.07, 0.039, 0.038, 0x8a8981)
        const n = 1 + Math.floor(rng() * 3)
        for (let s = 0; s < n; s++) {
          const width = 0.317 + rng() * 0.25,
            H = 0.445 + rng() * 0.477
          const x = t - 0.74 + s * 0.674,
            b = linen[Math.floor(rng() * linen.length)]
          box(hardware, x, y + 2.251 - H * 0.5, -0.319, width, H, 0.043, b)
          if (rng() > 0.63) box(hardware, x, y + 2.335 - H, -0.29, width * 0.922, 0.028, 0.021, 0xe0dbbe)
        }
      }
      if (rng() < 0.319) {
        const x = t + w * 0.5 - 0.457
        box(hardware, x, y + 0.495, -0.298, 0.692, 0.626, 0.46, 0xbdbaab)
        box(hardware, x, y + 0.535, -0.06, 0.522, 0.402, 0.03, 0x7c817a)
      }
    }
  }
}

function entrance(kit, q, g, house) {
  const e = house.edges.find((e) => e.outer && e.index === q.entry.edge)
  const { pos, rotation } = e,
    { box } = frame(e)
  const {
    colours: [wall, pink, trim, grout, green],
  } = house
  const { frame: structure, lip, glass, hardware } = g
  const t = q.entry.t,
    w = min(e.length - 0.28, 5.37)
  if (!house.access) {
    box(structure, t, 1.56, 0.178, w, 3.051, 0.369, grout)
    box(glass, t, 1.45, 0.38, w - 0.44, 2.804, 0.061, 0x284144)
    for (const s of [-2, -1, 0, 1, 2]) {
      box(hardware, t + s * (w - 0.46) * 0.25, 1.47, 0.442, 0.073, 2.82, 0.068, 0xbfbba7)
      if (abs(s) === 1) {
        box(hardware, t + s * 0.147, 1.25, 0.496, 0.047, 0.73, 0.085, 0xc9b789)
        for (const y of [0.979, 1.521]) box(hardware, t + s * 0.147, y, 0.421, 0.072, 0.069, 0.105, 0xc3b181)
      }
    }
    box(lip, t, 2.373, 0.448, w - 0.47, 0.082, 0.074, 0xbcb9a2)
  }
  box(structure, t, 2.994, 1.089, w + 0.623, 0.231, 2.695, trim)
  box(lip, t, 3.354, 2.341, w + 0.391, 0.927, 0.199, green)
  box(lip, t, 2.867, 2.25, w + 0.252, 0.077, 0.194, pink)
  box(g.lamp, t, 2.828, 1.671, w - 0.782, 0.115, 0.16, 0xd4c39d)
  const center = pos(t, 2.4429)
  kit.text(q.name, center[0], 3.36, center[1], w - 0.338, 0.821, rotation, { color: '#fff1d2' })
  for (const s of [-1, 1]) {
    const dx = t + s * (w * 0.5 - 0.122)
    box(structure, dx, 1.504, 1.917, 0.306, 2.956, 0.32, wall)
    box(lip, dx, 0.317, 1.917, 0.393, 0.604, 0.437, grout)
    box(lip, dx, 2.734, 1.917, 0.424, 0.33, 0.424, trim)
  }
  kit.wash(...center, w + 2.61, 6.93, 0.64)
  kit.glint(center[0], 2.61, center[1], 1.73)
}
function returnWall(edge, g, house) {
  const { frame: wall, lip, glass } = g
  const { xyz, box } = frame(edge)
  const {
    h,
    n,
    level: dy,
    colours: [tile, pink, ivory, grout],
  } = house
  const l = edge.length,
    t = l / 2
  const low = house.access ? dy + 0.047 : 0.037,
    high = house.access ? h - 0.184 : h
  wall.quad(xyz(0, low), xyz(l, low), xyz(l, high), xyz(0, high), l > 4.1 ? tile : pink)
  if (l < 1.11) return
  if (!house.access) box(lip, t, 0.225, 0.034, l - 0.077, 0.371, 0.098, grout)
  const entry = edge.outer && edge.index === house.entry
  // Side bays are smaller than a residential balcony. Stair windows step
  // through the long end walls and the narrower landings have sun screens.
  for (let k = entry || house.access ? 1 : 0; k < n; k++) {
    if (l > 3.04) {
      const w = min(1.91, l * 0.35),
        y = k * dy + dy * 0.518
      box(lip, t, y, 0.02, w + 0.37, 1.889, 0.105, ivory)
      box(glass, t, y, 0.08, w, 1.61, 0.065, (k + round(l)) % 4 === 0 ? 0x4e6970 : 0x344d54)
      box(lip, t, y - 0.832, 0.099, w + 0.21, 0.079, 0.267, grout)
      box(lip, t, y, 0.134, 0.056, 1.63, 0.062, 0xb7af9a)
      box(lip, t, y + 0.334, 0.136, w, 0.053, 0.047, 0xcac3b4)
    }
    box(lip, t, (k + 1) * dy - 0.139, 0.025, l - 0.063, 0.173, 0.128, ivory)
  }
  if (l > 6.6) {
    for (const sign of [-1, 1])
      box(lip, t + sign * (t - 0.685), (h + low) * 0.5, 0.061, 0.284, h - 0.215 - low, 0.156, ivory)
  }
}
function rooftop(g, house) {
  const { frame: posts, equipment } = g
  const {
    edges,
    h,
    colours: [wall, accent, trim, shade],
  } = house
  const sides = edges.filter((e) => e.outer && e.length > 24)
  for (const [j, e] of sides.entries()) {
    const { box } = frame(e)
    const width = e.length,
      t = j % 2 ? width - 5.25 : 5.25
    box(posts, t, h + 1.365, -4.39, 5.5, 2.72, 4.88, wall)
    box(posts, t, h + 2.784, -4.39, 5.943, 0.208, 5.31, trim)
    box(equipment, t, h + 1.33, -1.914, 3.23, 1.092, 0.12, shade)
    for (let k = 0; k < 7; k++) box(equipment, t, h + 0.907 + 0.146 * k, -1.82, 3.22, 0.061, 0.096, accent)
    const at = j % 2 ? 5.63 : width - 5.71
    box(equipment, at, h + 0.43, -3.67, 4.37, 0.858, 2.33, 0xbab9ad)
    box(equipment, at, h + 0.935, -3.67, 4.55, 0.239, 2.45, trim)
    for (let n = 0; n < 2; n++) {
      const [x, z] = e.pos(at - 1.01 + 2.02 * n, -3.67)
      equipment.cyl(x, h + 1.041, z, 0.716, 0.712, 0.127, 0x6d726a, 12)
      equipment.cyl(x, h + 1.144, z, 0.124, 0.138, 0.098, 0xb7b8ab, 8)
    }
    // Parallel vents and soft bands break up the flat roofs from the air.
    box(equipment, width * 0.5, h + 0.232, -4.219, width - 15.551, 0.394, 0.395, 0xb5b6ac)
    box(equipment, width * 0.5, h + 0.189, -3.487, width - 15.5, 0.286, 0.239, 0x9a9990)
  }
}
export function residence(kit, q, edges) {
  const [x, z] = q.c
  const title = q.name + ' · ' + q.id
  kit.owner(title)
  const h = q.height - 0.452
  const access = residences.get(q.id)
  const house = {
    access,
    colours: blockTypes[q.name.slice(0, 3)],
    h,
    n: q.floors,
    level: h / q.floors,
    edges,
    entry: q.entry.edge,
    rng: random(97 + Number(q.id)),
  }
  const cell = (name, key, range, size = 83, cast = false) => kit.cell(name, key, x, z, range, size, cast)
  const g = {
    frame: kit.batch('masonry'),
    rooms: new Stone(),
    corridors: new Stone(),
    lip: cell('宿舍 · 阳台压顶与门廊', 'masonry', 384, 125, true),
    glass: cell('宿舍 · 梯厅窗', 'ice', 412, 168),
    hardware: cell('宿舍 · 晾衣杆与设备', 'metal', 108, 72),
    equipment: cell('宿舍 · 屋顶设备', 'masonry', 621, 183, true),
    lamp: cell('宿舍 · 值班室灯', 'lamp', 145),
  }
  for (const e of edges) {
    if (!e.outer && access) continue
    if (access?.structure.grad && e.index === 33) continue
    if (access?.structure.apartments?.outside.some((s) => s.index === e.index)) continue
    if (e.outer && (e.length > 24 || (q.floors === 11 && e.length > 11))) gallery(e, g, house)
    else if (!e.outer && e.length > 11.03) gallery(e, g, house, true)
    else returnWall(e, g, house)
  }
  g.frame.poly(q, h + 0.033, 0xbeb7a7)
  g.frame.border(q, h + 0.214, 0.177, 0.49, house.colours[2])
  entrance(kit, q, g, house)
  if (q.floors === 11) towerRoof(g, house)
  else rooftop(g, house)
  if (access) residenceHall(kit, q, house, livingWindows(kit, true))
  else if (q.name.startsWith('明德园')) mingdeLift(g, house)
  kit.finish(g.frame, title, 'masonry', 2220, true, '浅色面砖 · 双翼宿舍与屋面')
  kit.finish(g.rooms, title, livingWindows(kit), 1820, true, '阳台与窗扇')
  kit.finish(g.corridors, title, livingWindows(kit, true), 984, true, '内院走廊')
}

// 11-storey Gezhi clusters have eight short frontage segments each and
// separate landings. The long shared roof of Gezhi 3 is treated above.
function towerRoof(g, house) {
  const {
    h,
    colours: [tile, , cream, concrete],
  } = house
  for (const e of house.edges.filter((e) => e.outer && e.length > 11)) {
    const { box } = frame(e)
    const t = e.length / 2
    box(g.equipment, t, h + 0.282, -3.03, 7.64, 0.53, 3.88, 0xcbbfa8)
    if (e.u > 0) {
      box(g.equipment, t, h + 1.586, -3.68, 4.67, 2.207, 3.24, tile)
      box(g.equipment, t, h + 2.759, -3.68, 5.034, 0.19, 3.619, cream)
      box(g.equipment, t, h + 1.591, -2.015, 2.54, 1.36, 0.169, concrete)
      for (let i = -3; i <= 3; i++)
        box(g.equipment, t, h + 1.541 + i * 0.165, -1.909, 2.491, 0.081, 0.098, 0xd3c4aa)
    } else {
      for (const offset of [-1.8, 1.8]) {
        const [x, z] = e.pos(t + offset, -3.03)
        g.equipment.cyl(x, h + 0.492, z, 0.975, 1.04, 1.158, 0xb0aaa1, 10)
        g.equipment.cyl(x, h + 1.618, z, 1.034, 0.814, 0.327, 0xd4cfc2, 10)
        g.equipment.cyl(x, h + 1.897, z, 0.218, 0.221, 0.158, concrete, 10)
      }
    }
  }
}
// Enclosed lift towers on the light-well side of Mingde residences. These
// are passive exterior features. The exact glazing pattern is interpretive.
function mingdeLift(g, house) {
  const e = house.edges
    .filter((e) => !e.outer && e.v > 0.8 && e.length > 3.06)
    .sort((a, b) => b.length - a.length)[0]
  if (!e) return
  const { box } = frame(e),
    t = e.length * 0.5
  const {
    h,
    level: dy,
    n,
    colours: [tile, , ivory],
  } = house
  box(g.frame, t, 0.5 * h + 0.911, 1.459, 3.27, h + 1.768, 3.152, tile)
  box(g.frame, t, h + 1.899, 1.44, 3.691, 0.267, 3.459, ivory)
  box(g.glass, t, 0.5 * h, 3.046, 2.92, h - 0.088, 0.105, 0x486269)
  for (const side of [-1, 1]) {
    box(g.lip, t + side * 1.203, 0.5 * h, 3.117, 0.106, h - 0.02, 0.094, ivory)
    box(g.lip, t + side * 1.633, 0.5 * h, 1.97, 0.136, h - 0.084, 1.296, 0x997c65)
    box(g.glass, t + side * 1.673, 0.5 * h, 1.966, 0.14, h - 0.183, 1.043, 0x46626b)
    for (let i = 0; i < n; i++)
      box(g.lip, t + side * 1.719, dy * (i + 0.052), 1.955, 0.126, 0.295, 1.304, tile)
  }
  for (let i = 0; i < n; i++) {
    box(g.lip, t, dy * (i + 0.111), 3.116, 2.741, 0.571, 0.08, 0xe1c8a7)
    box(g.lip, t, dy * (i + 0.815), 3.109, 2.64, 0.071, 0.074, 0x887865)
  }
  box(g.equipment, t, h + 2.147, 1.23, 1.187, 0.302, 0.571, 0x837668)
}
