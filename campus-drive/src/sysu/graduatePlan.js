// University notices identify four units, the former guesthouse and a
// ground-floor activity room in unit 3. Numbering within the massing and
// the shape of the galleries are game reconstructions, not a room locator.
export function graduate(g, lightwell, rectangle, box) {
  const holes = g.holes.slice().sort((a, b) => {
    const p = box(a),
      q = box(b)
    return Math.sign(p.cz) - Math.sign(q.cz) || q.cx - p.cx
  })
  const { levels, objects, path, place } = g
  const x = 5.226,
    width = 4.001,
    T = -24.661,
    B = 24.943,
    half = 1.512
  const courts = holes.map((p, i) => {
    const dir = i < 2 ? 1 : -1
    const c = lightwell(g, p, {
      side: dir,
      title: i + 1 + '单元',
      active: i === 2,
      link: { z: i < 2 ? T : B, dir: i % 2 ? 1 : -1, half },
      approach: !i,
      roomX: box(p).cx + (i % 2 ? -9.524 : 9.526),
    })
    const narrow = i % 2 ? 1 : -1
    objects.push({
      key: 'lift',
      x: c.cx + narrow * 10.712,
      z: c.cz,
      w: 3.353,
      d: 3.617,
      h: g.q.height,
      color: 0x608884,
    })
    return c
  })
  const links = []
  for (const [a, b] of [
    [courts[1], courts[0]],
    [courts[3], courts[2]],
  ]) {
    const { z } = a.link
    links.push({ a: a.r + 2.05, b: b.l - 2.05, z })
  }
  g.grad = { x, width, T, B, links, half }
  for (const dz of [-19.641, -11.595, -4.132, 3.516, 10.211, 18.322]) {
    for (const sign of [-1, 1]) g.item('post', x + width * sign, dz, 0.563, 0.563, g.h, 0xb6a883)
  }
  for (const { z } of links)
    for (const d of [-1, 1])
      for (const at of [-8.694, -1.571, 2.411, 8.267, 12.525, 18.556]) {
        g.item('post', at, z + d * 1.648, 0.563, 0.563, g.h, 0xb6a883)
      }
  for (let k = 0; k < levels.length; k++) {
    const { walls, slabs } = levels[k]
    for (let i = 0; i < 2; i++) {
      const a = courts[2 * i + 1],
        b = courts[2 * i]
      const { z } = links[i]
      const j = links[i]
      if (k) {
        slabs.push({ p: rectangle(j.a, z - half, j.b, z + half), holes: [] })
        const sign = i === 0 ? 1 : -1
        walls.push([
          [j.a, z - sign * half],
          [j.b, z - sign * half],
        ])
        for (const d of [-1, 1])
          walls.push([
            [d < 0 ? j.a : j.b, z + sign * half],
            [x + width * d, z + sign * half],
          ])
      }
      path(k, [a.R, z], [j.a + 1.83, z], [x, z], [j.b - 1.83, z], [b.L, z])
    }
    if (k) {
      slabs.push({ p: rectangle(x - width, T + half, x + width, B - half), holes: [] })
      for (const d of [-1, 1])
        walls.push([
          [x + d * width, T + half],
          [x + d * width, B - half],
        ])
    }
    path(k, [x, T], [x, -15.24], [x, -7.737], [x, 0], [x, 7.737], [x, 15.24], [x, B])
    const name = k ? k + 1 + '楼阅览廊' : '四庭连廊'
    place(k, name, [x, 0], k % 2 ? Math.PI - 0.142 : 0.166, '格致园3号 研究生公寓 中庭 共享长廊')
    for (const s of [-1, 1])
      for (const z of [-14.64, -7.716, -0.805, 6.525, 13.84]) {
        objects.push({
          key: k && z !== -0.805 ? 'study' : 'seat',
          x: x + 2.592 * s,
          z,
          w: 2.122,
          d: k && z !== -0.805 ? 3.067 : 0.612,
          h: k && z !== -0.805 ? 1.163 : 0.676,
          color: 0x957055,
          level: k,
        })
      }
  }
}
