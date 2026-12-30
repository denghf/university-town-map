import { blocks, links, west, stairX, run, turn } from './studyLayout.js'
import { sideRooms, eastLinks, gates } from './studyWings.js'
const line = '#98704a',
  rail = '#a3775d',
  seat = '#d8af7c',
  hall = '#fff9e9'
export function campusClassMap(c, area, pick) {
  const k = pick - 1
  for (const b of blocks) {
    area(b.x + 0.18, b.door - 6.23, 11.94, 12.53)
    area(west - 2.411, b.z, b.hub - west + 3.911, 9.48)
    area(stairX, b.stair - 1.15, run, 2.32, '#ded1b5')
    for (let j = 0; j < 12; j++) area(stairX + (run * j) / 12, b.stair - 1.18, 0.15, 2.36, rail)
    for (const x of b.turns) {
      area(x - 2.136, b.z, 4.272, turn.start, '#e8c8a1')
      for (let j = 0; j <= 12; j++) area(x - 2.12, b.z + turn.stop + j * 0.28, 4.24, 0.093, line)
      area(x - 0.061, b.z + turn.stop, 0.122, turn.start - turn.stop, line)
    }
    for (const q of b.rows[k]) {
      const x = q.a,
        z = b.z,
        w = q.w
      area(x, z, w - 0.12, 6.671, '#f3e6c9')
      area(x + 0.118, z + 0.457, 0.286, 5.714, '#376860')
      area(x + 0.712, z + 2.11, 0.921, 2.441, line)
      area(x + 2.73, z + 6.537, w - 5.301, 0.21, line)
      area(x, z, 0.107, 6.744, line)
      for (const u of q.desks) for (const o of [1.13, 3.99]) area(x + u - 0.332, z + o, 0.671, 1.784, seat)
    }
  }
  for (const b of links.concat(eastLinks)) {
    const z = b.lower ?? b.start,
      z1 = b.upper ?? b.end
    area(b.x - 1.772, z, 3.544, z1 - z, hall)
    for (let i of [-1, 1]) area(b.x + 1.83 * i, z, 0.159, z1 - z, rail)
  }
  for (const a of sideRooms) {
    c.save()
    c.translate(a.x, a.z)
    c.scale(a.s, 1)
    if (k >= a.baseK && k <= a.baseK + 1) {
      area(0.062, -a.edge, a.L - 0.1, a.w, '#f3e6c9')
      area(-1.012, -1.29, 2.304, 2.58, hall)
      area(a.L - 0.401, -a.edge * 0.7, 0.328, 1.4 * a.edge, '#326155')
      area(a.L - 2.134, -1.815, 1.012, 3.631, line)
      for (let j = 0; j < a.n; j++)
        for (const z of [-a.block, a.cross])
          area(a.first + j * a.pitch + 0.16, z, a.pitch * 0.67, a.block - a.cross, seat)
      if (a.s === 1)
        for (let i = 1; i <= a.n; i++) area(a.from + ((a.first - a.from) * i) / a.n, -0.96, 0.089, 1.92, line)
    }
    c.restore()
  }
  if (!k)
    for (const a of gates) {
      area(a.x, a.z - 2.462, 17.168, 4.924, hall)
      for (const s of [-1, 1]) area(a.x, a.z + 2.384 * s, 14.076, 0.149, line)
    }
}
