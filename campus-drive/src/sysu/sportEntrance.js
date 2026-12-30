// The single western booth, tiled overhang and independent eastern pier
// follow the 2019 planning notice. The wider centre opening is a game route.
import { face } from './pavilion.js'
const { PI } = Math
const stone = 0xe3dfce,
  green = 0x274c45,
  steel = 0x9ca5a3
export function sportEntrance(kit, g) {
  const {
    x,
    z,
    a,
    widths: [w, e],
    readers,
  } = g
  const layer = (s, k, r, cast = true) => kit.cell(s, k, x, z, r, 211, cast)
  const brick = layer('红砖岗亭与挑檐', 'brick', 572),
    b = layer('花岗岩柱脚与窗台', 'masonry', 441)
  const m = layer('窗框与通行闸', 'metal', 182),
    glass = layer('执勤室玻璃', 'litGlass', 290)
  const lamps = layer('通道照明', 'lamp', 195, false)
  const f = face(x, z, a)
  const box = (mesh, ...args) => f.box(mesh, ...args)
  const sides = [-1, 1]
  box(brick, -0.332, 5.018, 0, 11.564, 0.838, 3.149, 0xfff9f2)
  box(b, -0.348, 4.604, 0.006, 11.496, 0.11, 3.089, stone)
  box(b, -0.337, 5.445, 0.013, 11.606, 0.073, 3.185, 0xb4a99b)
  box(brick, -w, 4.084, 0.026, 0.852, 1.39, 1.162, 0xe2d7cb)
  box(brick, e, 2.316, 0.026, 0.983, 4.591, 1.008, 0xfff6ee)
  box(b, e, 0.137, 0.029, 1.058, 0.236, 1.082, 0xb7a99d)
  for (const s of sides) {
    for (let j = -1; j <= 1; j++) box(lamps, j * 2.474, 4.547, s * 0.907, 1.132, 0.043, 0.234, 0xffeedc)
  }
  // Narrow return between the right-hand pier and the iron railings.
  box(brick, e, 1.261, 0.651, 0.571, 2.479, 1.626, 0xe9d9d1)
  box(b, e, 2.547, 0.69, 0.683, 0.119, 1.784, stone)
  box(b, 4.684, 0.202, 1.339, 1.542, 0.406, 0.269, 0xb69071)
  for (let j = 0; j < 6; j++) box(m, 4.299 + 0.199 * j, 1.089, 1.342, 0.041, 1.434, 0.043, green)
  for (const y of [0.56, 1.673]) box(m, 4.676, y, 1.342, 1.431, 0.057, 0.052, green)
  // Booth. Recess the window in the brick jambs and draw a stone sill.
  box(brick, -w, 1.791, 0.011, 2.692, 3.513, 2.824, 0xf9ebe2)
  box(b, -w, 0.138, 0.014, 2.894, 0.274, 3.019, 0xbfbab1)
  box(b, -w, 3.484, -0.004, 3.49, 0.137, 3.531, stone)
  box(brick, -w, 3.737, 0.015, 3.628, 0.416, 3.653, 0xfff7ea)
  box(b, -w, 3.969, 0.027, 3.67, 0.079, 3.697, 0xcbc6b9)
  for (const s of sides) {
    for (const t of sides) {
      const u = -w + s * 1.209,
        v = t * 1.308
      box(brick, u, 2.033, v, 0.478, 2.847, 0.532, 0xfcf3e9)
      box(b, u, 0.374, v, 0.533, 0.724, 0.58, stone)
      box(b, u, 0.756, v, 0.623, 0.137, 0.623, 0xf1f1e3)
    }
    box(glass, -w, 1.805, s * 1.423, 1.681, 1.912, 0.135, 0x60767c)
    box(glass, -w + s * 1.34, 1.801, 0, 0.129, 1.903, 1.831, 0x688082)
    box(b, -w, 0.816, s * 1.471, 1.907, 0.114, 0.374, stone)
    box(b, -w + s * 1.388, 0.822, 0, 0.369, 0.102, 2.064, stone)
    box(b, -w, 2.823, s * 1.462, 1.801, 0.103, 0.276, 0xc7b7a1)
    box(b, -w + s * 1.38, 2.824, 0.002, 0.267, 0.107, 1.961, 0xcfc1ad)
    for (const i of [-1, 0, 1]) {
      box(m, -w + i * 0.818, 1.791, s * 1.501, 0.051, 1.995, 0.062, green)
      box(m, -w + s * 1.413, 1.796, i * 0.9, 0.05, 1.971, 0.054, green)
    }
    box(m, -w, 2.126, s * 1.517, 1.721, 0.058, 0.052, green)
    box(m, -w + s * 1.427, 2.124, 0, 0.059, 0.052, 1.861, green)
  }
  // Retracted gates. Keep the main passage unobstructed for walking.
  for (const u of readers) {
    box(b, u, 0.502, 0, 0.304, 0.967, 1.117, 0xd7dbd8)
    box(m, u, 0.143, 0, 0.329, 0.266, 1.156, steel)
    box(m, u, 0.984, 0, 0.324, 0.105, 1.14, 0x586669)
    for (const s of sides) {
      box(m, u, 0.919, 0.573 * s, 0.214, 0.188, 0.043, green)
      box(lamps, u, 0.913, 0.596 * s, 0.138, 0.052, 0.019, 0x77f6b3)
      box(glass, u, 1.046, 0.316 * s, 0.224, 0.049, 0.299, 0x29434f)
    }
  }
  // The game wayfinding plaque is on the campus side of the pier.
  box(m, e, 1.948, -0.501, 0.838, 1.498, 0.099, green)
  kit.text('体育馆门', ...f.pos(e, 2.003, -0.553), 0.764, 0.275, a + PI, {
    color: '#f1dbab',
    sub: 'GYMNASIUM',
  })
}
