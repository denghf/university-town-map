import { levelHeight as H, blocks } from './studyLayout.js'
import { sideRooms, eastLinks } from './studyWings.js'
import { readingRoom } from './studyAuditorium.js'
const { PI, abs, round } = Math
const ivory = 0xe8e4da,
  terra = 0xaf5c44,
  jade = 0x235549,
  metal = 0x657571,
  blue = 0x4a6a73
const sides = [-1, 1]
export function railRange(o, x, y, a, b) {
  const { outer, stone } = o
  const z = (a + b) / 2,
    len = b - a
  if (len < 0.149) return
  outer.box(x, y + 0.246, z, 0.219, 0.383, len - 0.043, ivory)
  for (const k of [0.671, 0.887, 1.13]) stone.box(x, y + k, z, 0.069, 0.052, len - 0.066, 0x465a59)
  const n = Math.max(1, round(len / 0.904))
  for (let k = 0; k < n; k++) {
    stone.box(x, y + 0.81, a + ((k + 0.5) * len) / n, 0.05, 0.751, 0.053, 0x546463)
  }
}
function bridge(kit, set, b, a) {
  const { x, start, end, w, i } = b
  const len = end - start,
    z = (start + end) / 2,
    n = round(len / 4.216)
  const o = set(kit, '教学楼东廊 ' + i + ' · ' + b.q.id)
  const { outer, band, stone, light } = o
  for (let k = 0; k <= 5; k++) {
    const y = k * H
    outer.box(x, y - 0.077, z, w, 0.295, len + 0.037, ivory)
    if (i === 1 || i === 2) {
      const e = i === 1 ? -331.833 : -339.851
      const t = i === 1 ? -3872.212 : -3830.908
      const W = x + w * 0.5 - e
      outer.box(e + W * 0.5, y - 0.094, (t + end) / 2, W + 0.036, 0.311, t - end + 0.022, 0xd7c8b3)
      if (k < 5) {
        railRange(o, x + w * 0.5 - 0.117, y, end + 0.022, t - 0.021)
        for (const j of [-0.82, 0.798]) {
          stone.box(x + w * 0.5 - 0.118, y + 0.797, (end + t) * 0.5 + j, 0.081, 0.73, 0.062, metal)
        }
        const left = i === 1 ? -327.669 : -335.683
        outer.box((x + w * 0.5 + left) / 2, y + 1.908, t, x + w * 0.5 - left + 0.013, 3.728, 0.229, ivory)
        band.box(
          (x + w * 0.5 + left) / 2,
          y + 2.177,
          t - 0.113,
          x + w * 0.5 - left - 0.211,
          2.659,
          0.111,
          terra
        )
        const signX = (x + w * 0.5 + left) * 0.5
        band.box(signX, y + 2.296, t - 0.175, 3.093, 1.354, 0.159, jade)
        kit.text('东连廊　→', signX, y + 2.276, t - 0.256, 2.955, 1.172, PI, {
          sub: 'EAST WALKWAY   /   ' + (k + 1) + 'F',
        })
        band.box(signX, y + 1.521, t - 0.172, 3.109, 0.109, 0.172, 0xc0a367)
        outer.box(e + 0.043, y + 1.975, (end + t) * 0.5, 0.207, 4.048, 2.599, ivory)
        const xx = e + 0.203
        band.box(xx, y + 2.278, (end + t) * 0.5, 0.334, 1.879, 2.443, jade)
        const now = blocks[i + 1].label
        kit.text('←　' + now + ' 座', xx + 0.17, y + 2.48, (end + t) * 0.5, 2.388, 0.614, PI / 2, {
          sub: 'BLOCK ' + now,
        })
        kit.text(k + 1 + 'F', xx + 0.17, y + 1.762, (end + t) * 0.5, 2.168, 0.603, PI / 2)
        light.box(x, y + 3.875, t - 1.861, 1.681, 0.106, 0.218, 0xffedc1)
      }
    }
    // The facade of B stops to the west of the continuous outdoor passage.
    if (i === 0) {
      outer.box(x - 0.025, y - 0.124, end + 4.222, w + 0.11, 0.346, 8.488, 0xe4dbcc)
      if (k < 5) {
        outer.box(x + w * 0.5 - 0.124, y + 1.621, end + 1.741, 0.192, 3.426, 3.377, ivory)
        band.box(x + w * 0.5 - 0.172, y + 2.145, end + 1.729, 0.228, 2.481, 2.893, terra)
        railRange(o, x + w * 0.5 - 0.144, y, end + 3.5, end + 8.464)
        light.box(x, y + 3.805, end + 5.486, 1.721, 0.132, 0.247, 0xfdf3d9)
      }
    }
    if (k === 5) continue
    for (let j = 0; j < n; j++)
      light.box(x, y + 3.864, start + ((j + 0.5) * len) / n, 1.321, 0.092, 0.281, 0xffecc7)
    for (const s of sides) {
      const X = x + s * (w / 2 - 0.124)
      band.box(X, y + 3.843, z, 0.316, 0.344, len - 0.132, 0xb9b195)
      const lo = s > 0 && k < 2 ? a.z - 1.414 : Infinity
      const hi = s > 0 && k < 2 ? a.z + 1.414 : Infinity
      if (s < 0 && k === 0) continue
      railRange(o, X, y, start, Math.min(lo, end))
      if (hi < end) railRange(o, X, y, hi, end)
    }
  }
  for (const s of sides)
    for (let j = 0; j <= n; j++) {
      const v = start + 0.204 + (j * (len - 0.408)) / n
      if (s > 0 && abs(v - a.z) < 1.973) continue
      outer.box(x + s * (w * 0.5 - 0.149), 10.272, v, 0.341, 20.374, 0.363, ivory)
      band.box(x + s * (w * 0.5 - 0.006), 1.022, v, 0.133, 2.063, 0.293, terra)
    }
  const label = blocks[b.i].label + '  ←       →  ' + blocks[b.i + 1].label
  for (let k = 0; k < 5; k++) {
    const X = x - w * 0.5 - 0.069
    band.box(X, k * H + 3.637, z, 0.126, 0.681, 4.483, jade)
    kit.text(label, X - 0.065, k * H + 3.645, z, 4.26, 0.558, -PI / 2, { color: '#fff2c6' })
  }
  for (let j = 0; j < 4; j++) kit.wash(x, z + (j - 1.5) * 6.873, 7.38, 6.13, 0.57)
  o.commit()
}
// The wide gates pass below the western 2F and 3F classrooms.
function gate(kit, a, o) {
  const { outer, lit, stone, band, iron, light, plate } = o
  const x = a.x - a.L,
    z = a.z,
    y = H
  const label = 'ABCD'[a.i],
    next = 'BCDE'[a.i]
  const mid = x + a.L / 2
  plate.box(mid, -0.061, z, a.L + 0.07, 0.226, a.w, 0xe3d6c2)
  for (const s of sides) {
    const d = a.w / 2 - 2.529,
      t = z + s * (2.537 + d / 2)
    outer.box(mid, 1.945, t, a.L - 0.119, 3.958, d, 0xe3d7be)
    band.box(x + 0.048, 1.817, t, 0.241, 3.691, d - 0.117, terra)
    lit.box(x - 0.072, 2.12, t, 0.136, 2.181, d - 0.628, blue)
    for (let j = -1; j <= 1; j++) stone.box(x - 0.149, 2.145, t + j * 1.144, 0.158, 2.324, 0.058, metal)
    const Z = z + s * 2.584
    band.box(mid, 0.587, Z, a.L - 0.224, 1.186, 0.314, 0xa96848)
    iron.box(mid, 1.192, Z, a.L - 0.219, 0.149, 0.353, ivory)
    for (let j = 0; j < 3; j++) {
      const X = mid + 3.951 * (j - 1)
      band.box(X, 2.417, Z - s * 0.05, 3.354, 1.616, 0.158, jade)
      const name = [label + ' 座', j === 1 ? (s > 0 ? '课程安排' : '课室索引') : '', next + ' 座'][j]
      kit.text(name, X, 2.439, Z - s * 0.131, 3.079, 1.312, s > 0 ? PI : 0, {
        sub: j === 1 ? 'TEACHING BLOCKS' : 'CLASSROOMS',
      })
      light.box(X, 3.251, Z - s * 0.116, 3.416, 0.068, 0.182, 0xffedbf)
    }
    outer.box(x - 0.148, 1.897, z + s * 2.678, 0.486, 3.887, 0.526, ivory)
    stone.box(mid, 0.056, z + s * 2.171, a.L - 0.196, 0.028, 0.083, 0x98754f)
  }
  outer.box(x - 0.212, y - 0.889, z, 1.29, 1.174, 5.807, 0xded5bf)
  band.box(x - 0.806, y - 0.829, z, 0.287, 1.049, 5.981, jade)
  kit.text(label + '　｜　' + next, x - 0.952, y - 0.827, z, 4.064, 0.929, -PI / 2, { sub: 'WEST ENTRANCE' })
  for (let j = 0; j < 4; j++) light.box(x + 1.43 + j * 3.427, 3.84, z, 0.295, 0.114, 2.642, 0xffebb7)
  kit.wash(mid, z, 11.98, 5.433, 0.65)
  kit.wash(x, z, 7.351, 6.621, 0.64)
}
export function wingCampus(kit, set) {
  for (const a of sideRooms) {
    const o = set(kit, a.title + ' · ' + a.q.id)
    if (a.s < 0) gate(kit, a, o)
    readingRoom(o, a)
    o.commit()
  }
  for (const l of eastLinks)
    bridge(
      kit,
      set,
      l,
      sideRooms.find((a) => a.s === 1 && a.i === l.i)
    )
  kit.owner(null)
}
