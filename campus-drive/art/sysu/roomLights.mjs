// Use the game's room coordinates for Blender lights, including the two
// rotated dining halls. All points are in the project's one-metre units.
import { blocks, levelHeight as height } from '../../src/sysu/studyLayout.js'
import { sideRooms } from '../../src/sysu/studyWings.js'
import { stand, trackShops } from '../../src/sysu/standPlan.js'
import { exhibitLighting } from '../../src/sysu/lanExhibits.js'
import { computingVenue } from '../../src/sysu/computingPlan.js'
import { xiao, towers } from '../../src/sysu/xiaoPlan.js'
import { press, levelStep } from '../../src/sysu/mediaPlan.js'
import { booths } from '../../src/sysu/studioPlan.js'
import { tablesAt } from '../../src/sysu/diningPlan.js'

export function roomLights() {
  const lamps = []
  const add = (collection, parent, title, [x, z], y, watts, size, color = [1, 0.948, 0.842]) => {
    lamps.push([collection, title, [x, -z, y], watts, size, parent, color])
  }
  for (const m of tablesAt)
    for (const f of m.hub.levels) {
      const light = (title, x, v, energy, r) =>
        add('living', m.q.name, title, m.at(x, v), f.base + 3.612, energy, r)
      for (const r of f.rooms) {
        const n = Math.max(1, Math.round(r.w / 5.333)),
          k = r.d > 8 ? 2 : 1
        for (let j = 0; j < n; j++)
          for (let i = 0; i < k; i++) {
            const u = r.x + r.w * ((j + 0.5) / n - 0.5)
            light(
              r.name,
              u,
              r.gate - (r.s * (i + 0.5) * r.d) / k,
              Math.min(274, (r.d * r.w * 6.4) / n / k),
              Math.min(3.354, r.w / n - 0.641)
            )
          }
      }
      for (let x = f.l + 3; x < f.r; x += 6.2) light(f.label, x, 14.5, 253, 3.582)
      light(f.label + ' · 楼梯厅', -14.279, 4.641, 219, 2.971)
    }
  for (const r of booths) {
    const m = Math.round((r.b - r.a) / 5.672),
      n = Math.round(Math.abs(r.back - r.d) / 5.446)
    for (let i = 0; i < m; i++)
      for (let j = 0; j < n; j++) {
        const u = r.a + ((r.b - r.a) * (i + 0.5)) / m,
          v = r.d + ((r.back - r.d) * (j + 0.5)) / n
        add(
          'class',
          '筱园3号',
          r.name,
          press.at(u, -v),
          levelStep * 3 + 3.48,
          r.sub === 'STUDIO' ? 248 : 185,
          3.104,
          [1, 0.959, 0.913]
        )
      }
  }
  for (let u = -5.822; u < 37; u += 5.53)
    add('class', '筱园3号', '实践廊', press.at(u, -18.889), levelStep * 3 + 3.525, 161, 3.347)
  for (const t of towers.indices) {
    const wing = t.s < 0 ? '北院' : '南院'
    const lamp = (name, x, z, k, p, w) =>
      add(
        'research',
        '化学材料综合楼 · ' + wing + '高区',
        name,
        xiao.at(x, z * t.s),
        xiao.h * k + 3.812,
        p,
        w
      )
    for (let k = 3; k <= 9; k++) {
      for (let x of [-8.611, 0, 8.611]) lamp(wing + '梯厅', x, 22.641, k, 422, 4.663)
    }
    for (const f of t.storeys) {
      for (const q of f.rooms) {
        for (const j of [-1, 1])
          lamp(q.name, q.x + (q.a ? 0 : j * 4.512), q.z + (q.a ? j * 4.189 : 0), f.k, 697, 5.841)
      }
      for (const x of [-19.782, 18.847]) {
        for (const z of [25.417, 35.871, 45.71, 74.676, 84.243, 93.79])
          lamp(wing + '侧廊', x, z, f.k, 465, 4.757)
      }
      for (const x of [-23.18, -11.65, 0, 11.61, 23.171]) lamp(wing + '远廊', x, 101.139, f.k, 378, 4.376)
      for (const x of [-24.895, 24.354]) lamp(wing + '天桥', x, 60.514, f.k, 353, 5.194)
    }
  }
  for (let k = 2; k <= 4; k++)
    exhibitLighting(k, (x, z, strong) => {
      const y = computingVenue.ground(k) + computingVenue.pitch(k) - 0.882
      const energy = (strong ? 233 : 163) * (k === 4 ? 1.62 : 1)
      add(
        'research',
        '兰园5号连廊',
        '科普廊' + (k + 1) + '楼',
        [x - 300, z - 4100],
        y,
        energy,
        strong ? 3.95 : 3.458,
        [0.932, 0.96, 1]
      )
    })
  for (const b of blocks)
    for (let k = 0; k < 5; k++) {
      const l = (name, x, v, p, w) =>
        add('class', b.q.name + ' ·', name, [x, v], height * k + 3.327, p, w, [1, 0.954, 0.857])
      for (const r of b.rows[k]) {
        const n = Math.max(2, Math.round(r.w / 5.667))
        for (let j = 0; j < n; j++)
          l('教学楼 ' + r.code, r.a + (r.w * (j + 0.5)) / n, b.z + 3.39, (23.1 * r.w) / n, 3.76)
      }
      for (const x of [-405.841, ...b.turns]) l(b.label + ' 座楼梯', x, b.z + 6.337, 138, 2.993)
    }
  for (const a of sideRooms) {
    for (let j = 0; j < 2; j++) {
      const n = a.L > 17 ? 4 : 3
      for (let u = 0; u < n; u++)
        for (const s of [-1, 0, 1]) {
          const y = (a.baseK + j) * height + 3.403
          const x = a.x + (a.s * (u + 0.5) * a.L) / n
          add(
            'class',
            a.title,
            '教学楼 ' + a.codes[j],
            [x, a.z + s * a.w * 0.308],
            y,
            a.s > 0 ? 172 : 122,
            3.31,
            [1, 0.981, 0.934]
          )
        }
    }
    if (a.s === -1)
      for (let j = 0; j < 3; j++)
        add('class', a.title, '教学楼西门廊', [a.x - 2.3 - j * 4.786, a.z], 3.521, 129, 3.631)
  }
  const track = (name, u, v, strength, width) =>
    add('arena', '东田径场看台', name, [stand.x - u, stand.z + v], 3.794, strength, width, [1, 0.966, 0.912])
  for (let i = -8; i <= 8; i++) {
    track('风雨跑道', 12.251, i * 6.88, 492, 4.871)
    track('西侧通廊', 19.316, i * 6.88, 546, 4.35)
  }
  for (const b of trackShops)
    for (const s of [-1, 0, 1]) track(b.name, (26.74 + b.gate) * 0.5, b.v + 4.316 * s, 214, 3.448)
  return lamps
}
