import { library, pages, labels } from './libraryLayout.js'
import { libraryShell } from './libraryShell.js'
import { libraryCourt } from './libraryCourt.js'
import { discussion } from './libraryDiscussion.js'
import { desks, racks, spines } from './books.js'
import { shopGlass, blueGlass } from './materials.js'
import { floorFinish } from './floorFinish.js'
import { leaves } from './greenery.js'
const { x: X, z: Z, top } = library
const { PI } = Math
function readerServices(g) {
  const { desk, stone, light } = g
  // 2F south counter, photocopier, control screen and document trays.
  const y = pages[2].y
  desk.cyl(0, y + 0.018, 72.3, 2.622, 2.688, 0.973, 0x956441, 36)
  desk.cyl(0, y + 0.98, 72.3, 2.798, 2.797, 0.104, 0xf2ddae, 36)
  stone.cyl(0, y + 1.077, 72.3, 2.507, 2.537, 0.214, 0x557d73, 36)
  desk.box(-8.3, y + 0.539, 72.3, 1.384, 1.031, 1.284, 0xdbd9d4)
  desk.box(-8.33, y + 1.129, 72.3, 1.261, 0.316, 1.171, 0x5a6760)
  desk.box(-8.37, y + 1.273, 72.3, 1.375, 0.143, 1.261, 0xe3e5d9)
  light.box(-7.693, y + 1.081, 72.3, 0.144, 0.099, 0.361, 0x569795)
  for (let j = 0; j < 3; j++) stone.box(-7.599, y + 0.239 + 0.264 * j, 72.3, 0.073, 0.054, 0.44, 0x494342)
  for (const s of [-1, 1]) {
    stone.box(-8.881, y + 2.673, 72.3 + s * 0.834, 0.069, 3.812, 0.089, 0x7c8077)
  }
  desk.box(-8.871, y + 2.38, 72.3, 0.093, 0.678, 2.025, 0x355549)
  g.tag('自助复印', -8.822, y + 2.38, 72.3, 1.842, 0.498, PI / 2)
  // Low work surface for oversized books behind the 112 entrance.
  for (const x of [22.279, 26.114, 29.949]) {
    desk.box(x, top + 0.462, 9.311, 2.329, 0.846, 5.094, 0xa8744e)
    desk.box(x, top + 0.912, 9.311, 2.436, 0.109, 5.173, 0xe2d1b8)
    for (let j = 0; j < 4; j++) {
      const z = 7.429 + j * 1.27
      desk.box(x, top + 0.993, z, 1.638, 0.099, 0.917, 0x674137, 0.069)
      desk.box(x, top + 1.066, z, 1.545, 0.093, 0.864, 0xe9e1c6, 0.069)
      desk.box(x + 0.223, top + 1.118, z, 0.672, 0.026, 0.719, 0x849a74, 0.069)
    }
  }
}
export function readingRooms(kit) {
  const name = '东校园图书馆',
    layers = []
  function add(label, key = 'hall', range = 130, cast = true) {
    const b = kit.batch(key)
    layers.push({ b, label, key, range, cast })
    return b
  }
  const tag = (text, x, y, z, ...p) => kit.text(text, x + X, y, z + Z, ...p)
  const flooring = floorFinish(kit, 'library', pages, {
    left: -46,
    top: 0,
    size: 92,
    draw(c, shade, q) {
      for (const r of q.rects) {
        if (r.w > 21 && r.d > 8) continue
        shade(r.x, r.z, r.w, r.d, r.high > 1.33 ? 0.433 : 0.276, r.high > 1.78 ? 0.96 : 0.728)
      }
      for (const s of [-1, 1]) shade(s * 16.22, 25.831, 6.131, 8.316, 0.49)
      if (q.i === 1) {
        const halo = c.createRadialGradient(0, 25, 2.993, 0, 25, 5.373)
        halo.addColorStop(0, '#392318cf')
        halo.addColorStop(0.49, '#5136255c')
        halo.addColorStop(1, '#39231800')
        c.fillStyle = halo
        c.fillRect(-5.5, 19.5, 11, 11)
      }
      for (const { x, z, n, w } of q.desks) {
        shade(x, z, w, 1.21, 0.263)
        for (let j = 0; j < n; j++) {
          const a = x + w * (((j % (n / 2)) + 0.5) / (n / 2) - 0.5)
          shade(a, z + Math.sign(j - n / 2 + 0.5) * 0.958, 0.465, 0.453, 0.415, 0.355)
        }
      }
    },
  })
  const g = {
    tag,
    flooring,
    outer: add('书库玻璃与高窗', 'ice', 432),
    glass: add('阅览外窗与双天窗', blueGlass(kit), 1716, false),
    clear: add('研讨室玻璃隔断与环廊', shopGlass(kit), 153, false),
    floors: add('负一至六层地面与楼洞', flooring.material, 1265),
    frame: add('阅览室、双楼梯与方柱', 'hall', 1324),
    brick: add('东西翼陶砖外墙', 'brick', 2119),
    stone: add('楼层窗框和金属装饰', 'hall', 377),
    desk: add('总服务台与阅览设施', 'hall', 164),
    light: add('研讨灯与阅览灯', 'lamp', 163, false),
    leaf: add('中庭植物组', leaves(kit), 121, false),
    water: add('内庭水景', 'pool', 143, false),
  }
  libraryShell(g)
  libraryCourt(g)
  readerServices(g)
  const book = spines(kit)
  for (const q of pages) {
    const a = labels[q.i] + ' · '
    const zone = {
      ...g,
      shelf: add(a + '书架与标识', 'hall', 98),
      sheet: add(a + '书脊', book, 84, false),
      desk: add(a + '桌椅及终端', 'hall', 92),
      light: add(a + '桌灯和显示器', 'lamp', 93, false),
    }
    discussion(zone, q)
    racks(zone, q)
    desks(zone, q)
  }
  for (const { b, label, key, range, cast } of layers) {
    b.place(X, Z, 1, 0, 0)
    kit.finish(b, name, key, range, cast, label)
  }
}
