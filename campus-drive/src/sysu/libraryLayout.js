// The official collection directory fixes the floors and cardinal sides.
// Bay spacing, routes, group room positions and local labels are a reconstruction.
export const library = { x: -489.72, z: -3720.55, top: 4.68, run: 11.76, steps: 28 }
const { x: X, z: Z, top } = library
export const rise = 4.34
export const decks = [0, ...Array.from({ length: 6 }, (_, i) => +(top + i * rise).toFixed(3)), 31.31]
export const sides = [-1, 1],
  core = [14.72, 17.75],
  stairLo = 21.72,
  stairHi = 29.96
export const court = [
  [-6, 35.04],
  [6, 35.04],
  [9.44, 38.48],
  [9.44, 59.9],
  [6.33, 63.01],
  [-6.33, 63.01],
  [-9.44, 59.9],
  [-9.44, 38.48],
]
export const alcove = [
  [-10.69, 9.18],
  [10.69, 9.18],
  [10.69, 29.186],
  [-10.69, 29.186],
]
export const titles = [
  ['旧外文过刊', '中文过刊', '复本图书'],
  ['法学馆', '112 室 · 超大本图书', '新书展架'],
  ['中文现刊', '参考工具书', '现报阅览'],
  ['中文图书 · 西区', '中文图书 · 东区', '三楼研讨区'],
  ['外文图书', '中文图书 · 四楼', '过报阅览'],
  ['外文现刊', '喜乐斯专藏', '外文过刊'],
  ['旧外文图书', '刘国钧分类法图书', '港澳台文献'],
]
export const labels = ['B1', '1F', '2F', '3F', '4F', '5F', '6F']
const { PI, abs } = Math
export const pages = [],
  flights = [],
  libraryPaths = [],
  libraryRooms = []
const building = '东校园图书馆'
for (let i = 0; i < 7; i++) {
  const y = decks[i],
    h = decks[i + 1] - y
  const up = i % 2 === 1
  const q = { i, y, h, desks: [], shelves: [], rooms: [], columns: [], rects: [], labels: [] }
  pages.push(q)
  const { desks, shelves, rooms, columns, rects } = q
  const room = (name, x, z, a, alias = '', short = '', extra = {}) => {
    const p = {
      name,
      building,
      alias: '东校园图书馆 ' + labels[i] + ' ' + (i === 0 ? '负一层 地下书库' : i + '楼') + ' ' + alias,
      angle: a,
      x: X + x,
      z: Z + z,
      alt: y,
      floor: i + 1,
      floorLabel: labels[i],
      short,
      reading: true,
      ...extra,
    }
    if (z > 48 || (z > 39 && abs(x) > 31)) p.car = [-489.72, -3624.31, -PI * 0.5]
    libraryRooms.push(p)
    return p
  }
  const rect = (x, z, w, d, high = h, color = '#a48365', bottom = 0) =>
    rects.push({ x, z, w, d, high, bottom, color })
  const point = ([x, z, b = y]) => [X + x, Z + z, b]
  const route = (...p) => libraryPaths.push(p.map(point))
  const row = (z, ...xs) => route(...xs.map((x) => [x, z]))
  const col = (x, ...zs) => route(...zs.map((z) => [x, z]))
  const table = (x, z, n = 6, pc = 0) => {
    const w = n === 4 ? 2.066 : 3.024
    desks.push({ x, z, n, pc, w })
    rect(x, z, w, 2.623, pc ? 1.337 : 1.148, '#d1a16e')
  }
  const rack = (x, z, len = 4.21, dir = 0, low = false) => {
    const w = 0.72
    shelves.push({ x, z, len, dir, low })
    rect(x, z, dir ? w : len, dir ? len : w, low ? 1.339 : 2.19, '#92856f')
  }
  // The south entrance leads into the basement at street grade. The
  // north entrance lands above it at 1F after the two exterior flights.
  if (!i) {
    col(0, 96.245, 89.91, 84.28, 80.46, 65.05, 48.25, 31.72)
    rect(0, 5.814, 89.78, 11.37)
    for (const s of sides) rect(s * 23.57, 84.159, 43.08, 0.383)
  } else {
    if (i === 1) {
      room('图书馆大堂', 0, 16.63, PI, '总服务台 咨询台 书架 中庭', '大堂')
      room('图书馆内庭', 0, 38.76, PI, '天井 阅读花园 水庭', '内庭')
      col(0, 30.72, 31.72, 38.76, 48.25, 58.86, 65.05)
      for (const s of sides) {
        const u = s * 8.66
        route(
          [u, -33.45, 0],
          [u, -25.45, 0],
          [u, -15.06, 0],
          [u, -3.3],
          [u, -1.26],
          [0, -1.26],
          [0, 5.75],
          [0, 16.63],
          [s * 5.74, 20.62],
          [s * 5.74, 29.59],
          [0, 30.72]
        )
        row(20.62, s * 5.74, s * 12)
        route([s * 12, 20.62], [s * 12, 19.75])
        rect(s * 6.97, 8.87, 8.12, 0.346)
        rect(s * 6.44, 16.4, 0.746, 0.748, 27.1, '#a98c6f')
        rect(s * 10.815, 12.124, 0.85, 6.22)
      }
      for (const x of [-4.923, 4.923]) {
        for (const z of [41.778, 55.919]) rect(x, z, 6.15, 6.666, 1.142, '#729957')
        for (const z of [46.289, 51.196]) rect(x, z, 6.1, z < 48 ? 1.458 : 2.313, 0.436, '#67a8ab')
      }
    }
    rect(0, 84.238, 90.4, 0.39)
    for (const s of sides) {
      columns.push([s * 10.091, 30.176], [s * 10.343, 36.67], [s * 10.343, 49.5], [s * 10.343, 61.31])
    }
  }
  if (!i || i === 1) {
    row(48.25, -12, 0, 12)
  } else rect(0, 19.1, 21.91, 20.41, h, '#c4d7d0')
  row(31.72, -12, 0, 12)
  row(65.05, -12, 0, 12)
  row(80.46, -33.36, -12, 0, 12, 33.36)
  if (i !== 2) {
    col(0, 65.05, 71.33, 80.46)
  } else {
    for (const s of sides) {
      col(s * 6, 65.05, 71.33, 80.46)
      row(65.05, 0, s * 6)
      row(80.46, 0, s * 6)
    }
    rect(0, 72.3, 5.7, 5.7, 1.28, '#609887')
    rect(-8.3, 72.3, 1.63, 1.43, 1.42)
    room('自助复印机', -6, 72.3, -PI / 2, '二楼南面 打印 圆台', '打印')
    col(-6, 71.33, 72.3)
  }
  for (const s of sides) {
    const u = s * 12,
      v = s * 33.36
    if (i < 6) {
      const a = up ? stairLo : stairHi,
        b = up ? stairHi : stairLo
      const x = core[i % 2] * s,
        n = i ? 26 : 28,
        w = 2.59,
        d = stairHi - stairLo
      flights.push({
        x: X + x,
        z: Z + a,
        base: y,
        h,
        d,
        n,
        w,
        level: i,
        straight: true,
        dd: d / n,
        sn: 0,
        cs: up ? -1 : 1,
        rails: [-1.145, 1.145],
      })
      route([x, up ? 19.75 : 31.72], [x, a], [x, b, y + h], [x, up ? 31.72 : 19.75, y + h])
    }
    const side = s < 0 ? '西' : '东'
    const title = titles[i][Number(s > 0)]
    const z = i === 1 && s > 0 ? 19.75 : 31.72
    const a = i === 1 && s > 0 ? 0 : PI
    const name = i === 1 && s > 0 ? '112 室超大本图书' : title
    room(
      name,
      s * 25.04,
      z,
      a,
      [
        side + '侧',
        i === 1 && s < 0
          ? '法学文献 法律'
          : i === 3
            ? '中文图书 三楼'
            : i === 4 && s < 0
              ? '四楼西侧 外文参考书'
              : '',
      ].join(' '),
      title.split(' · ')[0]
    )
    q.labels.push({ x: s * 25.04, z: z + (a ? 1.343 : -1.264), a: a ? PI : 0, title })
    col(u, 19.75, 31.72, 48.25, 65.05, 80.46)
    row(19.75, u, s * core[0], s * core[1], s * 20.289, s * 25.04, v)
    row(31.72, u, s * core[0], s * core[1], s * 20.289, s * 25.04, v)
    row(48.25, u, s * 25.04, v)
    row(65.05, u, s * 25.04, v)
    col(s * 20.289, 19.75, 31.72)
    col(s * 25.04, 31.72, 48.25, 65.05)
    col(v, 19.75, 31.72, 48.25, 65.05, 80.46)
    // Structural bay columns and central routing lanes are deliberately
    // offset so the clear shoulder width remains usable on every floor.
    for (const x of [21.357, 31.675])
      for (const z of [18.22, 30.27, 46.216, 63.28, 81.54]) columns.push([x * s, z])
    rect(s * 45.03, 43.5, 0.506, 81.68)
    rect(s * 44.887, 7.513, 0.512, 7.664)
    if (i) rect(s * 27.158, 2.187, 32.72, 3.555)
    for (const z of [23.13, 25.52, 27.91]) for (const x of [23.636, 28.866]) rack(s * x, z, 4.454, 0, i === 1)
    for (const z of [35.16, 39.49, 43.82, 52.154, 56.484, 60.814]) {
      for (const x of [14.45, 16.65, 18.85, 21.05, 23.25, 26.95, 29.15, 31.35]) rack(s * x, z, 3.992, PI / 2)
    }
    if (!i) {
      for (const z of [13.02, 15.006, 16.992])
        for (const x of [8.628, 14.616, 20.604, 26.592, 32.58, 38.568]) rack(s * x, z, 5.09)
      for (const z of [21.48, 26.6, 34.542, 39.662, 44.782, 51.12, 56.24, 61.36]) {
        for (const x of [35.76, 38.18, 40.6, 43.02]) rack(s * x, z, 4.638, PI / 2)
      }
      for (const z of [68.124, 70.444, 72.764, 75.084, 77.404])
        for (const x of [7.8, 15.458, 21.02, 26.55, 30.708, 36.933, 42.002])
          rack(s * x, z, x < 26 ? 5.037 : x < 32 ? 3.484 : 4.278)
      for (const z of [24.75, 37.78, 43.346, 53.227, 59.081])
        for (const x of [3.4, 6.17, 8.94]) rack(s * x, z, 4.68, PI / 2)
      continue
    }
    for (const z of [7.29, 11.64, 15.99])
      for (const x of [14.78, 19.53, 24.28, 29.03]) {
        if (i === 1 && s === 1 && z < 15 && x > 22) continue
        const small = z === 7.29 && x === 14.78 && (i > 3 || (s === 1 && i === 3))
        table(
          x * s,
          z,
          small ? 4 : 6,
          x === 19.53 && z === 15.99 ? (i === 1 && s === 1 ? 5 : i === 6 ? 3 : 6) : 0
        )
      }
    if (i === 1 && s === 1) for (const x of [22.279, 26.114, 29.949]) rect(x, 9.311, 2.436, 5.173, 1.129)
    if (i === 3 || i === 4) {
      const styles = i === 4 ? (s > 0 ? [8, 2, 0, 0] : [7, 3, 1, 0]) : s > 0 ? [8, 2, 1, 1] : [8, 3, 1, 0]
      const widths = [4.36, 5.86, 7.27, 9.69]
      const left = 4.819,
        depth = styles.reduce((a, n, j) => a + n * widths[j], 0)
      let start = left
      for (const [j, n] of styles.entries())
        for (let k = 0; k < n; k++) {
          const w = widths[j],
            z = start + 0.5 * w
          const tag =
            labels[i] + ' ' + side + String(rooms.filter((p) => p.s === s).length + 1).padStart(2, '0')
          const title = ['小研讨室', '大研讨室', '小组研讨室', '会议室'][j]
          const seats = [3, 5, 12, 20][j]
          const t = { s, j, w, z, tag, title, seats }
          rooms.push(t)
          room(
            title + ' · ' + tag,
            s * 37.362,
            z,
            (s * PI) / 2,
            '研讨室 ' + seats + '人 ' + side + '区 研讨区 模拟编号',
            tag,
            { discussion: true }
          )
          row(z, v, s * 37.362)
          rect(s * 40.05, start, 9.36, 0.134)
          for (const f of sides)
            rect(s * 35.53, z + f * (w + 1.884) * 0.25, 0.201, (w - 1.884) * 0.5, h, '#679c92')
          rect(s * 41.214, z, j < 2 ? 3.189 : 4.656, [2.61, 3.46, 5.191, 6.88][j], 1.22)
          start += w
        }
      rect(s * 40.05, left + depth, 9.36, 0.134)
      const zs = rooms.filter((p) => p.s === s).map((p) => p.z)
      col(v, ...zs.concat(19.75, 31.72, 48.25, 65.05, 80.46).sort((a, b) => a - b))
    } else {
      for (const z of [7.25, 11.59, 15.93, 23, 27.45, 35.21, 39.36, 43.51, 51.98, 56.13, 60.28])
        for (const x of [36.47, 41.34]) table(s * x, z)
    }
    for (const z of [68.36, 72.76, 77.16])
      for (const x of [14.83, 19.44, 24.05, 28.66, 36.47, 41.34]) {
        if (s > 0 && [2, 5, 6].includes(i) && z < 76 && x > 34) continue
        if (i === 3 && s > 0 && x > 34 && z < 70) continue
        table(s * x, z)
      }
    if (i === 4 && s > 0) for (const x of [36.47, 41.34]) table(x, 56.13)
    if (i !== 2) for (const z of [68.34, 72.67, 77.06]) rack(s * 6.02, z, 6.28, 0, true)
  }
  if (i === 0 || i === 1 || i === 4) {
    const x = i === 1 ? 25.04 : i === 4 ? -25.04 : 0
    const z = i === 1 ? 31.72 : 65.05
    const title = titles[i][2]
    room(title, x, z, PI - 0.314, '报刊 书架', title)
    q.labels.push({ x, z: z + 1.328, a: PI, title })
  }
  if ([2, 5, 6].includes(i)) {
    const title = titles[i][2]
    room(title, 33.36, 72.76, PI / 2, '东南角 报刊 特藏', title)
    col(33.36, 65.05, 72.76, 80.46)
    q.labels.push({ x: 34.946, z: 72.76, a: -PI / 2, title })
    for (const z of [68.11, 70.21, 75.31]) rack(39.47, z, 7.14, 0, true)
  }
  if (i === 6) {
    for (const [s, title] of [
      [1, '东南亚研究外文回溯书'],
      [-1, '旧日文图书'],
    ]) {
      room(title, s * 25.04, 48.25, PI - 0.232, '东南亚研究 日本 文献', title)
      q.labels.push({ x: s * 25.04, z: 49.603, a: PI, title })
    }
  }
  for (const [x, z] of columns) rect(x, z, 0.611, 0.611)
}
