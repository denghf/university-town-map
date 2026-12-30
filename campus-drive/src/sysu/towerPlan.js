// The roof of the atrium closes above 4F. Access to each upper court
// therefore starts from its own landing at either end of the atrium.
// North/south coordinates use d=abs(v). The two bridges on each floor
// follow the openings in the existing façades and the existing floor slabs.
const { PI, abs, ceil, min, max, round } = Math
export const towerBounds = {
  l: -33.462,
  r: 32.961,
  west: -16.266,
  east: 15.821,
  near: 17.118,
  front: 28.583,
  gap: 52.03,
  rear: 69.04,
  back: 97.491,
  far: 115.844,
}
export const centres = [-24.895, 24.3535]
const seatBlockPitch = 3.446
const numbers = '一二三四五六七八九十'
export const rise = {
  left: -5.925,
  right: 5.925,
  even: 20.071,
  odd: 23.409,
  turn: 8.611,
  walk: 26.601,
  a: 2.651,
  n: 28,
}
const levelTopics = [
  [
    ['矿物与晶体', 'crystal'],
    ['物质与光', 'light'],
    ['自然色谱', 'colour'],
    ['周期与结构', 'lattice'],
    ['晶体对称', 'crystal'],
    ['化学史料', 'book'],
  ],
  [
    ['陶瓷与玻璃', 'cup'],
    ['金属与合金', 'metal'],
    ['织物与纤维', 'weave'],
    ['材料与色彩', 'colour'],
    ['结构设计', 'structure'],
    ['建筑与材料', 'model'],
  ],
]
const { l, r, west, east, near, front, gap, rear, back, far } = towerBounds
const { left: L, right: R, even, odd, turn, walk, a: width, n } = rise
// Room layouts feed map, collision and export. There is no laboratory or
// private office access. The contents are exhibition sculptures and seating.
function exhibits(q, id) {
  const list = []
  const place = (type, u, v, w, d, h, extra = 0) => {
    const x = q.x + q.c * u + q.a * v,
      z = q.z - q.a * u + q.c * v
    list.push({ type, u, v, x, z, w: q.c ? w : d, d: q.c ? d : w, h, extra })
  }
  const { kind, span, depth } = q
  if (kind === 'b625') {
    // Front on the north side, two forward tables and three blocks of
    // blue tierless seats. A central cross aisle leads to both aisles.
    for (let j = 0; j < 8; j++) {
      const z = j < 6 ? 77.106 + j * 1.061 : 86.736 + 1.017 * (j - 6)
      for (const m of [-1, 0, 1])
        list.push({ type: 'blue', x: q.x + m * seatBlockPitch, z, w: 2.411, d: 0.784, h: 1.189 })
    }
    for (const m of [-1, 1])
      list.push({ type: 'frontDesk', x: q.x + m * 1.788, z: 89.681, w: 3.485, d: 0.829, h: 1.256 })
    list.push({ type: 'lectern', x: q.x - 3.224, z: 92.383, w: 1.748, d: 1.128, h: 1.699 })
    list.push({ type: 'whiteboard', x: q.x, z: 94.071, w: 10.334, d: 0.489, h: 3.716 })
  } else if (kind === 'meet') {
    place('meeting', 0, 1.23, span * 0.672, 3.815, 1.337, span)
    place('panel', 0, depth / 2 - 0.236, min(8.167, span - 2.536), 0.322, 3.365)
  } else if (kind === 'seminar' || kind === 'book') {
    const read = kind === 'book'
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        place(read ? 'desk' : 'audience', s * 4.516, (j - 1) * 2.371, 5.876, read ? 2.058 : 1.181, 1.238)
      if (read) place('bookcase', s * (span / 2 - 0.537), 0, 0.697, depth - 1.537, 2.251, s)
    }
    place('panel', 0, depth / 2 - 0.21, min(8.313, span - 2.708), 0.286, 3.18)
  } else if (kind === 'lounge') {
    for (const s of [-1, 1])
      for (const v of [-2.125, 2.145]) {
        place('club', s * 4.225, v, 4.267, 3.311, 1.481, s)
      }
    place('panel', 0, depth / 2 - 0.247, 7.712, 0.347, 3.231)
  } else {
    for (const s of [-1, 1]) {
      for (const v of [-1.68, 1.96]) {
        const x = s * (span * 0.304)
        place('base', x, v, 3.061, 2.509, 2.476, (s === 1 ? 1 : 0) + (v > 0 ? 2 : 0))
      }
    }
    place('panel', 0, depth / 2 - 0.224, 7.868, 0.354, 3.31)
  }
  return list
}
function programme(k, s) {
  const north = s === -1
  const [title, style] = levelTopics[north ? 0 : 1][k - 4]
  const place = north ? '北' : '南',
    prefix = place + '院' + numbers[k]
  const rooms = [],
    partitions = [],
    furniture = []
  const box = (x, z, w, d) => partitions.push([x, z, w, d])
  const sidewall = [-22.566, 22.061]
  function room(name, kind, x, z, c, a, span, depth, door) {
    const q = { name, kind, x, z, c, a, span, depth, door, ix: rooms.length }
    q.items = exhibits(q, q.ix)
    rooms.push(q)
    furniture.push(...q.items)
  }
  for (let i = 0; i < 2; i++) {
    const side = i === 0 ? -1 : 1,
      u = sidewall[i],
      outside = i === 0 ? l : r
    const x = (u + outside) / 2,
      depth = abs(outside - u)
    for (let j = 0; j < 2; j++) {
      const z = j === 0 ? 35.854 : 84.733,
        span = j === 0 ? 18.079 : 19.49

      const start = z - span / 2,
        end = z + span / 2
      for (const v of [start, end]) box(x, v, depth, 0.199)
      for (const t of [-1, 1]) box(u, z + t * (span / 4 + 0.631), 0.177, span * 0.5 - 1.262)
      let kind = j === 0 ? (i === 0 ? 'book' : style) : i === 0 ? 'seminar' : 'lounge'
      let name =
        j === 0
          ? i === 0
            ? prefix + '楼阅览室'
            : title + '展厅'
          : i === 0
            ? prefix + '楼交流讲堂'
            : prefix + '楼研讨厅'
      if (north && k === 5 && i === 1 && j === 1) {
        name = 'B625 会议室'
        kind = 'b625'
      }
      room(name, kind, x, z, 0, side, span, depth, [u, z])
    }
  }
  const nearRear = 104.115,
    D = far - nearRear
  const dividers = [l, -11.127, 10.904, r]
  for (let j = 0; j < 3; j++) {
    const x = (dividers[j] + dividers[j + 1]) * 0.5,
      w = dividers[j + 1] - dividers[j]
    if (j > 0) box(dividers[j], nearRear + D * 0.5, 0.198, D)
    for (const sign of [-1, 1]) box(x + sign * (w / 4 + 0.599), nearRear, w * 0.5 - 1.198, 0.17)
    let name = title + ['资料室', '作品展', '讨论室'][j]
    const kind = j === 0 ? 'book' : j === 2 ? 'meet' : k % 2 ? 'structure' : 'model'
    room(name, kind, x, nearRear + D * 0.5, 1, 0, w, D, [x, nearRear])
  }
  // Recessed wall seats flank the outer passages and short bays ahead
  // of each glass bridge. Keep the bridge approach and corners clear.
  for (const [i, u] of [l + 1.206, r - 1.206].entries()) {
    for (const z of [21.752, 48.833, 71.775, 98.334]) {
      furniture.push({ type: 'seat', x: u, z, w: 1.738, d: 3.625, h: 1.317, extra: i ? 1 : -1 })
    }
  }
  return { s, k, title, style, prefix, rooms, furniture, partitions }
}

export function makeTowers(site, gateList) {
  const { h, X, Z, c, s: sn, at, angle, depth } = site
  const rooms = [],
    stairs = [],
    paths = [],
    levels = [],
    indices = []
  const sideCol = [-19.405, 19.037]
  const kAt = (t) => round(t / h)
  const local = (x, z) => [(x - X) * c + (z - Z) * sn, (z - Z) * c - (x - X) * sn]
  const end = (y) => max(3, min(9, kAt(y)))
  for (const s of [-1, 1]) {
    const point = (u, d, k) => [...at(u, d * s), k * h]
    const line = (k, p) => paths.push(p.map(([x, z]) => point(x, z, k)))
    const put = (name, x, z, k, dir, tip = '') => {
      const [u, v, y] = point(x, z, k)
      const alias =
        '筱园1号 化材楼 ' +
        (s < 0 ? '北翼 化学学院 北院' : '南翼 材料学院 南院') +
        ' ' +
        (k + 1) +
        '楼 ' +
        tip
      rooms.push({
        name,
        building: '化学材料综合楼',
        x: u,
        z: v,
        alt: y,
        angle: angle + dir,
        alias,
        floor: k + 1,
        simulated: true,
        tower: s,
      })
    }
    const tower = { s, storeys: [], flights: [] }
    indices.push(tower)
    gateList.push({
      s,
      k: 3,
      x: turn,
      w: 2.869,
      title: s < 0 ? '北院上层展廊' : '南院上层展廊',
      small: '5F — 10F',
    })
    line(3, [
      [0, 12.212],
      [turn, 12.212],
      [turn, depth],
      [turn, 18.132],
      [turn, even],
    ])
    put(s < 0 ? '化材楼北梯厅' : '化材楼南梯厅', turn, 18.132, 3, PI)
    for (let k = 3; k <= 8; k++) {
      const sign = k % 2 === 1 ? -1 : 1
      const z = k % 2 === 1 ? even : odd,
        corner = sign * turn
      const [x, v] = at(-sign * R, z * s)
      const plan = {
        k,
        sign,
        s,
        z,
        x,
        zWorld: v,
        sn: -c * sign,
        cs: -sn * sign,
        d: R - L,
        w: width,
        h,
        n,
        dd: (R - L) / n,
        base: k * h,
        rails: [-1.248, 1.248],
        straight: true,
      }
      tower.flights.push(plan)
      stairs.push({ ...plan, z: v })
      paths.push([
        point(-corner, z, k),
        point(-sign * R, z, k),
        point(sign * R, z, k + 1),
        point(corner, z, k + 1),
      ])
      if (k !== 8)
        line(k + 1, [
          [corner, z],
          [corner, z === even ? odd : even],
        ])
    }
    for (let k = 4; k <= 9; k++) {
      const f = programme(k, s)
      levels.push(f)
      tower.storeys.push(f)
      const { title, rooms: places, prefix } = f
      for (const dir of [-1, 1])
        line(k, [
          [turn * dir, even],
          [turn * dir, odd],
          [turn * dir, walk],
        ])
      line(k, [
        [sideCol[0], walk],
        [-turn, walk],
        [0, walk],
        [turn, walk],
        [sideCol[1], walk],
      ])
      put(prefix + '楼展廊', 0, walk, k, PI / 2, title)
      const crossZ = 100.973
      for (let i = 0; i < 2; i++) {
        const x = sideCol[i],
          a = centres[i],
          mid = (gap + rear) / 2
        line(k, [
          [x, walk],
          [x, 35.854],
          [x, 48.422],
          [a, 48.422],
          [a, gap],
          [a, mid],
          [a, rear],
          [a, 71.911],
          [x, 71.911],
          [x, 84.733],
          [x, crossZ],
        ])
        put(prefix + (i ? '楼东连廊' : '楼西连廊'), a, mid, k, s === -1 ? 0 : PI, '空中连廊 ' + title)
      }
      const last = places.slice(-3)
      line(
        k,
        [sideCol[0], ...last.map((q) => q.x), sideCol[1]].sort((a, b) => a - b).map((x) => [x, crossZ])
      )
      for (const q of places) {
        const {
          name,
          kind,
          door: [x, z],
          c: dx,
          a: dz,
        } = q
        const pt = [x + dz * 1.733, z + dx * 1.733]
        const init = dz ? [sideCol[dz > 0 ? 1 : 0], z] : [x, crossZ]
        line(k, [init, [x, z], pt])
        if (kind === 'b625') {
          const aisle = q.x + seatBlockPitch * 0.5
          line(k, [
            pt,
            [aisle, z],
            [aisle, 88.721],
            [q.x + 4.662, 88.721],
            [q.x + 4.662, 91.342],
            [q.x, 91.342],
          ])
          put('B625 讲台', q.x, 91.342, k, PI, 'B625 讲座 主席台')
        }
        put(
          name,
          ...pt,
          k,
          kind === 'b625' ? 0.445 : dz ? PI * 0.5 * dz : s === 1 ? PI : 0,
          title + ' ' + (kind === 'meet' ? '会议室' : '教学交流')
        )
      }
    }
  }
  function inside(x, z) {
    if (abs(x - X) > 82 || abs(z - Z) > 128) return
    let [u, v] = local(x, z)
    const d = abs(v)
    if (d < depth - 0.464 || d > far + 1.255 || u < l - 0.622 || u > r + 0.591) return
    if (d > front + 0.318 && d < back - 0.442 && u > west + 0.421 && u < east - 0.452) return
    const tower = indices[v < 0 ? 0 : 1]
    if (d > gap + 0.387 && d < rear - 0.338 && abs(u - centres[u < 0 ? 0 : 1]) > 4.014) return
    return [tower, u, d]
  }
  function walkable(x, z, prev, eye) {
    if (prev < h * 3 - 0.411 || prev > h * 10 + 0.017) return
    const point = inside(x, z)
    if (!point) return
    const [tower, u, d] = point
    const rad = eye ? 0.132 : 0.31
    if (prev < h * 4 - 0.328 && abs(u) > 14.748 && d < 31) return
    for (const flight of tower.flights) {
      const { base, z: start, sign, dd } = flight
      if (
        abs(start - d) > 1.557 ||
        abs(u) > R + 0.039 ||
        prev < base - 0.408 ||
        prev > base + h + (eye ? 1.78 : 0.411)
      )
        continue
      const y = base + (h * min(n, max(0, ceil((R + u * sign - 0.00007) / dd)))) / n
      if (eye && prev - y > 1.654) continue
      if (eye) return prev < y + 0.132 || (abs(start - d) > 1.081 && prev < y + 1.314)
      if (abs(start - d) > 1.237 - rad) return null
      return abs(y - prev) < 0.409 ? y : null
    }
    const k = eye ? max(3, min(9, Math.floor((prev + 0.252) / h))) : end(prev)
    const y = k * h,
      dy = prev - y
    const result = (blocked) => (eye ? blocked : blocked || abs(dy) > 0.386 ? null : y)
    if (d < near + 0.236 && k === 3) return result(abs(u - turn) > 1.387 - rad || dy > 3.053)
    if (k === 3 && d < 30.47) {
      if (abs(u) > 14.459 - rad || d > 28.219 - rad) return result(true)
    } else if (k === 3) return
    if (eye && (dy < 0.112 || dy > h - 0.31)) return true
    for (const flight of tower.flights) {
      if (k !== flight.k && k !== flight.k + 1) continue
      if (abs(flight.z - d) >= 1.49 + rad || abs(u) > R + 0.084 + rad) continue
      const open = (k === flight.k ? -1 : 1) * flight.sign
      if (open * u > R - 0.253 && abs(flight.z - d) < 1.248 - rad) continue
      return result(!eye || dy < 1.316 || k === flight.k)
    }
    if (k === 3) return result(false)
    if (u < l + 0.197 + rad || u > r - 0.195 - rad || d < near + 0.176 + rad || d > far - 0.178 - rad)
      return result(true)
    if (d > front - 0.163 - rad && d < back + 0.17 + rad && u > west - 0.194 - rad && u < east + 0.19 + rad)
      return result(true)
    if (d > gap - 0.113 - rad && d < rear + 0.132 + rad) {
      const a = abs(u - centres[u < 0 ? 0 : 1])
      const narrow = d < gap + 0.421 + rad || d > rear - 0.437 - rad
      return result(a > (narrow ? 1.898 : 3.351) - rad || (narrow && dy > 3.132))
    }
    const f = tower.storeys[k - 4]
    for (const [a, b, w, h] of f.partitions)
      if (abs(u - a) < w / 2 + rad && abs(d - b) < h / 2 + rad) return result(true)
    if (eye && dy > 2.89)
      for (const {
        door: [x, z],
      } of f.rooms)
        if (abs(u - x) < 1.327 && abs(d - z) < 1.327) return true
    for (const a of f.furniture) {
      if (dy < a.h + rad && abs(u - a.x) < a.w / 2 + rad && abs(d - a.z) < a.d / 2 + rad) return result(true)
    }
    return result(false)
  }
  function name(x, z, y) {
    if (y < 3 * h - 0.461 || y > 10 * h) return
    const q = inside(x, z)
    if (!q) return
    const [tower, u, d] = q,
      k = end(y)
    if (k === 3 && (abs(u) > 14.44 || d > 28.292)) return
    if (k === 3 || (abs(u) < R + 0.163 && d < 25.109)) return tower.s < 0 ? '化材楼北梯厅' : '化材楼南梯厅'
    const f = tower.storeys[k - 4]
    if (d > gap && d < rear) return f.prefix + (u > 0 ? '楼东连廊' : '楼西连廊')
    for (const room of f.rooms)
      if (
        abs(u - room.x) < (room.a ? room.depth : room.span) * 0.5 &&
        abs(d - room.z) < (room.a ? room.span : room.depth) * 0.5
      )
        return room.name
    return f.prefix + '楼展廊'
  }
  return { indices, levels, stairs, rooms, paths, local, inside, walkable, name }
}
