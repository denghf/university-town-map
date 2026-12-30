// Duplicate neither the stair core nor the door position across buildings.
// Their stepped footprints alternate left and right of the shared gallery.
const { PI, abs, min, max } = Math
const sides = [-1, 1]
export function apartment(g, rectangle) {
  const { q, levels, path, place, data, h, entry, foot } = g
  const first = q.name === '格致园1号楼',
    hand = first ? 1 : -1
  const hosts = first ? [-25.574, -8.479, 8.486, 25.543] : [-25.633, -8.403, 8.475, 25.568]
  const towers = hosts.map((cx, i) => {
    const s = i % 2 ? -hand : hand
    const pin = (u, v) => [cx + u, v * s]
    return { cx, s, pin, i }
  })
  const left = -29.261,
    right = 29.244,
    sw = 1.168
  const A = 4.234,
    B = 9.791,
    D = 1.673,
    F = -2.742,
    G = -0.766,
    along = 1.444,
    land = 2.796,
    landing = 11.236
  const lb = -3.809,
    rb = 2.654,
    back = 13.841
  const holes = towers.map(({ cx, s }) => rectangle(cx - 3.686, A * s, cx + 0.179, B * s))
  const core = first ? 2 : 3
  const wings = (s) => towers.filter((t) => t.s === s)
  const extent = []
  for (const sign of [1, -1]) {
    const edge = [[left, sw * sign]]
    for (const t of wings(sign)) {
      const at = t.pin
      edge.push(at(lb, sw), at(lb, back), at(rb, back), at(rb, sw))
    }
    edge.push([right, sign * sw])
    extent.push(...(sign > 0 ? edge : edge.reverse()))
  }
  const fronts = []
  for (const s of sides) {
    let start = left
    for (const t of [...wings(s), null]) {
      const end = t ? t.cx + lb : right
      fronts.push({ s, start, end })
      if (t) start = t.cx + rb
    }
  }
  const outside = []
  for (const [i, [x, z]] of g.p.entries()) {
    const [u, v] = g.p[(i + 1) % g.p.length]
    if (abs(z) < 2.25 && abs(v) < 2.25 && abs(x - u) > 3)
      outside.push({ index: i, a: min(x, u), b: max(x, u), s: Math.sign(z), mid: (z + v) / 2 })
  }
  for (const { cx, s } of towers) {
    g.item('shaft', cx + 3.25, s * 7.11, 1.227, 6.142, h, 0x896947)
    g.item('seat', cx + 2.384, -s * 3.012, 2.567, 0.511, 0.688, 0xb08253)
    g.objects.push({
      key: 'mail',
      x: cx - 1.372,
      z: -s * 3.841,
      w: 4.465,
      d: 1.198,
      h: 2.541,
      angle: s === 1 ? 0 : PI,
      color: 0x45775d,
    })
  }
  g.apartments = {
    outside,
    towers,
    left,
    right,
    sw,
    holes,
    A,
    B,
    D,
    F,
    G,
    along,
    lb,
    rb,
    back,
    extent,
    fronts,
    core,
  }
  for (let k = 0; k < levels.length; k++) {
    const { slabs, walls } = levels[k]
    if (k) {
      slabs.push({ p: extent, holes: [] })
      walls.push(
        [
          [left, -sw],
          [left, sw],
        ],
        [
          [right, -sw],
          [right, sw],
        ]
      )
      for (const { s, start, end } of fronts)
        walls.push([
          [start, s * sw],
          [end, s * sw],
        ])
    }
    const through = []
    for (const { cx, s, pin, i } of towers) {
      if (k) {
        walls.push([pin(lb, sw), pin(lb, back), pin(rb, back), pin(rb, sw)])
      } else {
        walls.push([pin(rb, 4.017), pin(rb, 10.132)])
      }
      walls.push(
        [pin(-3.686, A), pin(-3.686, B)],
        [pin(-1.754, A), pin(-1.754, B)],
        [pin(0.179, A), pin(0.179, B)]
      )
      walls.push([pin(-3.686, k % 2 ? A : B), pin(0.179, k % 2 ? A : B)])
      if (k === 0) walls.push([pin(-1.754, A), pin(0.179, A)])
      if (k === levels.length - 1) walls.push([pin(-3.686, A), pin(-1.754, A)])
      through.push(pin(along, 0))
      const p1 = pin(along, land),
        p2 = pin(along, landing),
        stop = pin(along, 12.592)
      path(k, pin(along, 0), p1, pin(along, 6.92), p2, stop)
      const v = k % 2 ? landing : land
      const a = pin(F, v),
        b = pin(G, v)
      path(k, k % 2 ? p2 : p1, b, a)
      if (k < levels.length - 1) {
        const t = k % 2 ? G : F
        const start = pin(t, k % 2 ? B : A),
          end = pin(t, k % 2 ? A : B)
        data.stairs.push({ level: k, start, end, w: D, n: 18 })
        path(k, k % 2 ? b : a, start)
        data.paths.push([
          [...start, k * h],
          [...end, (k + 1) * h],
        ])
        path(k + 1, end, pin(t, k % 2 ? land : landing))
      }
      place(
        k,
        i + 1 + '梯' + (k ? k + 1 + '楼' : '首层') + '门厅',
        pin(along, 6.92),
        s > 0 ? PI - 0.08 : 0.08,
        '教师公寓 电梯厅 格致园' + (first ? 1 : 2) + '号'
      )
      if (!k && i === core) {
        const target = [cx + along, entry[1]]
        path(0, foot, entry, target, stop)
      }
    }
    path(k, ...through)
    place(k, k ? k + 1 + '楼连廊' : '公寓大堂', through[1], PI / 2, '教师公寓 架空层 公共走廊')
  }
}
