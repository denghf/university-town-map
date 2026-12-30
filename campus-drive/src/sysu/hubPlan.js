// Accessible floors over the two dining halls. The New Student Activity
// Centre is documented on level three at Zhishan. Partitions, furnishings,
// the other upper floors and walking connections are imagined for the game.
const { abs, PI } = Math
export const hallFront = 0.196,
  hallBack = 23.629,
  aisle = 14.791,
  sideHall = -11.985
const splitAt = -20.595,
  afterCore = -10.24

// [right-hand bay boundary, room title, fit-out]. The opening is on the
// centre of the long gallery wall. Shrinking clearances is never needed for
// table layout: the same boxes feed decoration, foot collision and mapping.
function program(north, k) {
  if (north)
    return k === 2
      ? [
          [['明德园风味教室', 'demo']],
          [
            [2.65, '岭南饮食展', 'food'],
            [14.075, '茶点工坊', 'tea'],
            [25.67, '共享餐厅', 'dining'],
          ],
          [
            [-33.44, '明德阅报区', 'newspaper'],
            [-22.17, '临窗茶叙', 'tea'],
            [-10.08, '饮食研讨室', 'meeting'],
            [0.89, '食材陈列室', 'food'],
            [12.6, '手作教室', 'craft'],
            [25.67, '健康饮食讲堂', 'talk'],
          ],
        ]
      : [
          [['明德园共享书房', 'study']],
          [
            [3.41, '明德园四层阅览室', 'books'],
            [13.636, '明德讨论室', 'meeting'],
            [25.67, '静音学习室', 'study'],
          ],
          [
            [-30.728, '西翼书桌区', 'study'],
            [-18.3, '明德园资料室', 'books'],
            [-6.194, '明德研习室', 'meeting'],
            [4.987, '共读沙龙', 'lounge'],
            [15.77, '期刊阅览室', 'newspaper'],
            [25.67, '东翼自习区', 'study'],
          ],
        ]
  return k === 2
    ? [
        [['舞蹈排练室', 'dance']],
        [
          [3.47, '乐团排练室', 'orchestra'],
          [12.621, '第一乐队练习室', 'band'],
          [21.73, '第二乐队练习室', 'band'],
          [32.48, '排练创作室', 'stage'],
          [42.12, '绘画室', 'paint'],
        ],
        [
          ...Array.from({ length: 8 }, (_, i) => [
            -36.47 + (i + 1) * 3.393,
            '钢琴练习室 ' + (i + 1),
            'piano',
          ]),
          [-3.548, '第一录音室', 'record'],
          [2.235, '第二录音室', 'record'],
          ...Array.from({ length: 4 }, (_, i) => [
            2.235 + (i + 1) * 4.94,
            '活动中心讨论室 ' + (i + 1),
            'meetSmall',
          ]),
          [32.46, '文化沙龙', 'lounge'],
          [42.12, '音乐沙龙', 'recital'],
        ],
      ]
    : [
        [['至善园小剧场', 'stage']],
        [
          [1.529, '社团展厅', 'gallery'],
          [13.245, '岭南画室', 'paint'],
          [28.16, '社团会议室', 'meeting'],
          [42.12, '学生作品展廊', 'gallery'],
        ],
        [
          [-24.35, '社团阅览区', 'books'],
          [-13.195, '创作教室', 'craft'],
          [-2.468, '音乐练习室', 'recital'],
          [8.615, '观演交流区', 'lounge'],
          [19.895, '学生摄影廊', 'gallery'],
          [31.221, '工作坊', 'craft'],
          [42.12, '至善园四楼书吧', 'books'],
        ],
      ]
}
function inventory(r) {
  const { w, d, kind, s, x, gate } = r
  const half = w / 2
  const list = []
  function place(style, u, v, a, b, h, dir = 0) {
    const pos = [x + s * u, gate - s * v]
    list.push({ style, u, v, a, b, h, dir, x: pos[0], z: pos[1] })
  }
  const sidetables = (style) => {
    for (const side of [-1, 1]) {
      let count = Math.max(1, Math.floor((d - 0.89) / 2.791))
      for (let j = 0; j < count; j++) {
        const span = (d - 0.93) / count
        const length = Math.min(3.795, half - 1.597)
        place(
          style,
          side * (1.04 + length * 0.5),
          0.411 + (j + 0.5) * span,
          length,
          Math.min(2.193, span - 0.24),
          1.26
        )
      }
    }
  }
  const wall = (style = 'shelf') => {
    for (const side of [-1, 1]) place(style, side * (half - 0.38), d * 0.5, 0.547, d - 1.116, 2.16, side)
  }
  const lounge = () => {
    for (const side of [-1, 1]) place('settee', side * (half - 1.119), 0.26 * d, 1.642, 2.417, 1.13, side)
    place('round', 0, d * 0.696, 2.62, 2.287, 1.34)
  }
  if (kind === 'books' || kind === 'newspaper') {
    wall(kind === 'books' ? 'shelf' : 'rack')
    for (const s of [-1, 1]) {
      const count = d > 7 ? 3 : 2
      for (let i = 0; i < count; i++) {
        const v = (d * (i + 0.5)) / count
        const a = Math.min(half - 2.31, 3.346)
        place('read', s * (0.982 + a * 0.5), v, a, 2.146, 1.29)
      }
    }
  } else if (['food', 'gallery'].includes(kind)) {
    wall(kind === 'food' ? 'foodCase' : 'photoCase')
    for (const s of [-1, 1])
      for (const j of d > 7 ? [0.288, 0.692] : [0.5])
        place(kind === 'food' ? 'foodTable' : 'model', s * half * 0.49, j * d, 1.771, 2.351, 1.637)
  } else if (kind === 'tea') {
    for (const s of [-1, 1])
      for (const v of d > 7 ? [0.285, 0.698] : [0.5])
        place('round', s * 0.516 * half, v * d, 2.629, 2.445, 1.341)
    place('counter', 0, d - 0.632, w - 0.928, 0.796, 1.177)
  } else if (kind === 'meeting') {
    place('table', 0, d * 0.619, w - 3.142, 2.75, 1.287)
  } else if (kind === 'meetSmall') {
    place('round', 0, d * 0.629, 2.545, 2.311, 1.14)
  } else if (kind === 'piano') {
    place('piano', 0, d - 1.262, 1.745, 1.697, 1.346)
  } else if (kind === 'orchestra') {
    place('podium', 0, d - 1.413, 2.632, 1.646, 1.265)
    for (let j = 0; j < 3; j++)
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) {
          place('musicChair', s * (1.624 + i * 1.636), 1.685 + 2.478 * j + 0.307 * i, 1.143, 1.585, 1.371, s)
        }
    place('basses', half - 1.117, d - 1.233, 1.7, 1.526, 2.117)
  } else if (kind === 'dance') {
    for (const s of [-1, 1]) place('barre', s * (half - 0.384), d * 0.52, 0.492, d - 1.042, 2.468, s)
    place('piano', half - 2.05, d - 1.39, 1.745, 1.697, 1.346)
  } else if (kind === 'stage' || kind === 'talk' || kind === 'demo') {
    place(kind === 'demo' ? 'kitchen' : 'dais', 0, d - 1.193, w - 1.021, 2.177, 1.623)
    const count = Math.max(1, Math.floor((d - 3.576) / 1.207)),
      span = half - 1.703
    for (const s of [-1, 1])
      for (let j = 0; j < count; j++) {
        place('audience', s * (1.093 + span * 0.5), 1.028 + 1.195 * j, span, 0.772, 1.02)
      }
  } else if (kind === 'record') {
    place('mix', 0, d * 0.632, 3.214, 1.976, 1.443)
    place('mic', 1.86, d - 1.116, 0.662, 0.735, 2.34)
    place('bench', -half + 0.582, 1.875, 0.761, 2.66, 0.92)
  } else if (kind === 'band') {
    place('drums', 0, d - 2.831, 3.667, 3.11, 1.834)
    for (const s of [-1, 1]) {
      place('amp', s * (half - 0.887), d - 1.281, 1.182, 0.922, 1.216)
      place('mic', s * 2.117, 3.647, 1.21, 1.15, 1.889)
    }
    place('keys', -half + 1.585, 1.65, 2.18, 1.537, 1.217)
  } else if (kind === 'recital') {
    lounge()
    place('piano', -half + 1.143, d - 1.269, 1.745, 1.697, 1.346)
  } else if (kind === 'lounge') lounge()
  else if (kind === 'paint') {
    const n = Math.floor((half - 1.441) / 1.68)
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < n; i++)
          place('easel', s * (1.812 + i * 1.732), 1.784 + 2.987 * j, 1.163, 1.739, 1.861, s)
    place('sculpt', 0, d - 1.112, 1.198, 1.257, 1.763)
  } else sidetables(kind)
  return list
}

function level(m, k) {
  const l = m.north ? -42.365 : -36.47,
    r = m.north ? 25.67 : 42.12
  const rooms = [],
    fixtures = [],
    partitions = []
  const wall = (x, z, w, d) => partitions.push([x, z, w, d])
  const add = (x, t, s, program) => {
    const y = s > 0 ? hallFront : hallBack,
      d = abs(t - y)
    if (x > l + 0.1) wall(x, (y + t) * 0.5, 0.173, d)
    for (const [end, name, kind] of program) {
      const w = end - x,
        a = (x + end) * 0.5
      const door = Math.min(2.16, w - 1.68)
      const room = { name, kind, k, x: a, gate: t, d, w, s, door }
      for (const j of [-1, 1]) wall(a + j * (w + door) * 0.25, t, (w - door) * 0.5, 0.165)
      if (end < r - 0.1) wall(end, (y + t) * 0.5, 0.154, d)
      room.items = inventory(room)
      fixtures.push(...room.items)
      rooms.push(room)
      x = end
    }
  }
  const [left, front, back] = program(m.north, k)
  add(l, 11.683, 1, [[splitAt, ...left[0]]])
  add(afterCore, 11.683, 1, front)
  add(l, 16.723, -1, back)
  return {
    l,
    r,
    rooms,
    fixtures,
    partitions,
    k,
    base: k * m.h,
    label: m.north
      ? k === 2
        ? '明德园饮食文化廊'
        : '明德园自习厅'
      : k === 2
        ? '至善园学生活动中心'
        : '至善园社团展廊',
  }
}
export function hub(m) {
  const q = m.q,
    { at, h, run, entry: e, x0 } = m
  const x1 = x0 + 2.631
  const levels = [level(m, 2), level(m, 3)]
  const second = at(x1, e + run)
  const stairs = [
    m.stair,
    { ...m.stair, x: second[0], z: second[1], sn: m.s, cs: -m.c, base: h },
    { ...m.stair, base: 2 * h },
  ]
  const destinations = [],
    links = []
  const p = (u, v, k) => [...at(u, v), k * h]
  links.push([p(x0, aisle, 1), p(x1, aisle, 1), p(x1, e + run, 1), p(x1, e, 2), p(x1, 4.107, 2)])
  links.push([p(x0, 4.107, 2), p(x0, e, 2), p(x0, e + run, 3), p(x0, aisle, 3)])
  for (const f of levels) {
    const { k, rooms, label } = f
    const spot = (title, u, v, angle, alias) => {
      const [x, z] = at(u, v)
      destinations.push({
        name: title,
        x,
        z,
        angle,
        building: q.name,
        dining: true,
        alt: h * k,
        floor: 1 + k,
        simulated: true,
        alias: label + ' ' + (m.north ? '明德园' : '至善园') + ' 11号楼 ' + (k + 1) + '楼 ' + alias,
      })
    }
    const cols = [...new Set([sideHall, x0, x1, 0, ...rooms.map((r) => r.x)])].sort((a, b) => a - b)
    links.push(cols.map((u) => p(u, aisle, k)))
    links.push([p(x0, 4.107, k), p(x1, 4.107, k), p(sideHall, 4.107, k), p(sideHall, aisle, k)])
    spot(label, 0, aisle, m.a - PI / 2, f.label.includes('活动中心') ? '新学活 新活动中心 琴房' : '公共走道')
    for (const r of rooms) {
      const v = r.gate - r.s * 1.728
      links.push([p(r.x, aisle, k), p(r.x, r.gate, k), p(r.x, v, k)])
      spot(
        r.name,
        r.x,
        v,
        m.a + (r.s > 0 ? PI : 0),
        r.kind === 'piano' ? '琴房' : r.kind === 'band' ? '乐队' : ''
      )
    }
  }
  return { levels, stairs, x1, destinations, links }
}
export function hubBlock(f, u, v, pad, y) {
  if (
    u < f.l + pad + 0.097 ||
    u > f.r - pad - 0.097 ||
    v < hallFront + 0.13 + pad ||
    v > hallBack - 0.1 - pad
  )
    return true
  for (const [x, z, w, d] of f.partitions)
    if (abs(u - x) < w * 0.5 + pad && abs(v - z) < d * 0.5 + pad) return true
  if (y > 2.429)
    for (const r of f.rooms)
      if (abs(u - r.x) < r.door * 0.5 + 0.11 + pad && abs(v - r.gate) < 0.18 + pad) return true
  for (const q of f.fixtures)
    if (y < q.h + pad && abs(u - q.x) < q.a * 0.5 + pad && abs(v - q.z) < q.b * 0.5 + pad) return true
  return false
}
export function hubMap(c, m, k) {
  const f = m.hub.levels[k - 2]
  const rect = (x, v, w, d, tint) => {
    c.fillStyle = tint
    c.fillRect(x - w / 2, v - d / 2, w, d)
  }
  rect((f.l + f.r) * 0.5, (hallBack + hallFront) * 0.5, f.r - f.l, hallBack - hallFront, '#f9e8c9')
  for (const r of f.rooms) {
    rect(r.x, r.gate - (r.s * r.d) / 2, r.w, r.d, '#fcf4da')
    for (const p of r.items)
      rect(p.x, p.z, p.a, p.b, /table|piano|dais|mix/.test(p.style) ? '#88684e' : '#9fb49f')
  }
  for (const p of f.partitions) rect(...p, '#795940')
}
