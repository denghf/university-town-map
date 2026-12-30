import { hillY, inEastLawn } from './world/eastHill.js'
import { mat, tile, sign, detail, clamp, deckY } from './geometry.js'
const { hypot, abs } = Math
// Derive street entrances from the actual ground-floor mass, rather than the
// often larger upper floor. Reject doors that would face a wall or a lake.
export function access(scene, data, solid) {
  const doors = [],
    entries = {},
    panes = {}
  function door(name, kind, levels, x, z, nx, nz, y = 0, span = 4) {
    const ry = Math.atan2(nx, nz),
      m = tile(entries, x, z, 82),
      g = tile(panes, x, z, 82)
    function bar(u, v, w, h, D, c, offset = 0.34, b = m) {
      b.box(x + u * nz + nx * offset, y + 0.065 + v, z - u * nx + nz * offset, w, h, D, c, ry)
    }
    const width = Math.min(5.6, span - 0.24)
    bar(0, 1.5, width, 3, 0.16, 0x284550, 0.26, g)
    for (let u of [-width / 2, -1.28, 0, 1.28, width / 2]) bar(u, 1.5, 0.085, 3, 0.135, 0xabb7b6)
    for (let v of [0.09, 0.92, 2.44, 2.89]) bar(0, v, width, 0.095, 0.132, v === 0.92 ? 0xe2c779 : 0x808d8b)
    for (let u of [-0.16, 0.16]) bar(u, 1.21, 0.04, 0.66, 0.08, 0xecdfbc, 0.47)
    bar(0, 3.1, width + 0.46, 0.22, 1.42, 0xd8d4c5, 0.69)
    bar(0, 2.984, width - 0.38, 0.032, 0.16, 0xffdfa8, 1.16)
    const face = kind === 'canteen' ? '#773c2c' : kind === 'dorm' ? '#2d564a' : '#21465a'
    detail(
      sign(scene, name, x + nx * 1.415, y + 3.15, z + nz * 1.415, width, 0.63, ry, face, '#fff6da', 0.64),
      72
    )
    doors.push({
      kind,
      name,
      frameWidth: width,
      levels,
      x: x + nx * 1.65,
      z: z + nz * 1.65,
      y,
      angle: Math.atan2(-nx, nz),
      nx,
      nz,
    })
  }
  for (const b of data.buildings) {
    const { name, type, levels } = b
    let kind = /食堂|饭堂/.test(name)
      ? 'canteen'
      : type === 'dormitory' || /公寓|栋$/.test(name)
        ? 'dorm'
        : /教学|教室|工学|理学|科技|实验/.test(name)
          ? 'classroom'
          : null
    if (!kind || !name) continue
    const candidates = []
    for (let { p } of b.base) {
      for (let i = 0; i < p.length; i++) {
        const a = p[i],
          q = p[(i + 1) % p.length],
          dx = q[0] - a[0],
          dz = q[1] - a[1],
          l = hypot(dx, dz)
        if (l < 4) continue
        for (let sign of [1, -1]) {
          const nx = (-sign * dz) / l,
            nz = (sign * dx) / l
          for (let t of l < 14 ? [0.5] : [0.5, 0.28, 0.72, 0.15, 0.85]) {
            const x = a[0] + t * dx,
              z = a[1] + t * dz
            if (
              !solid.at(x - 0.2 * nx, z - 0.2 * nz, 0) ||
              solid.at(x + nx * 1.65, z + nz * 1.65, 0.56) ||
              solid.at(x + nx * 3.9, z + nz * 3.9, 0.47)
            )
              continue
            if ([1, -1].some((u) => solid.at(x + nx + nz * u * 1.48, z + nz - nx * u * 1.48, 0.26))) continue
            candidates.push({
              x,
              z,
              nx,
              nz,
              score: Math.min(42, l) + abs(nz) * 16 + nz * 2 - abs(0.5 - t) * 12,
              span: l,
            })
          }
        }
      }
    }
    const used = []
    for (const c of candidates.sort((a, b) => b.score - a.score)) {
      if (
        used.some(
          (u) =>
            hypot(u.x - c.x, u.z - c.z) < 17 ||
            (u.nx * c.nx + u.nz * c.nz > 0.83 && hypot(u.x - c.x, u.z - c.z) < 65)
        )
      )
        continue
      door(name, kind, levels, c.x, c.z, c.nx, c.nz, 0, c.span)
      used.push(c)
      if (used.length >= (kind === 'classroom' && b.base.length > 1 ? 6 : 2)) break
    }
  }
  // One ground entrance on the north side, upper platform doors on three sides.
  door('图书馆', 'library', 7, -142.98, -480.9, 0, -1)
  for (const [nx, nz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
  ])
    door(
      '图书馆',
      'library',
      7,
      -147 + nx * 30.8 + nz * 4.02,
      -451 + nz * 30.8 + nx * 4.02,
      nx,
      nz,
      5.26,
      5.8
    )
  const frame = mat({ roughness: 0.57 }),
    glass = mat({ roughness: 0.14, metalness: 0.53 })
  for (const [items, material] of [
    [entries, frame],
    [panes, glass],
  ])
    for (const b of Object.values(items)) detail(b.build(scene, material, false, true, '门厅'), 83)
  return doors
}

import { north, raisedWalk, roadY, vehicleBarrier } from './sysu/geo.js'
export function walkable(data, solid, ground) {
  const flights = data.flights,
    spans = []
  for (let path of data.bridges)
    for (let j = 1; j < path.length; j++) {
      const [x, z] = path[j - 1],
        dx = path[j][0] - x,
        dz = path[j][1] - z,
        d = dx * dx + dz * dz
      if (!d) continue
      const main = x < -640 && x > -715 && z < -750
      spans.push({ x, z, dx, dz, d, y: main ? 6.765 : 6.115, w: main ? 3.22 : 1.57 })
    }
  return function floor(x, z, prev) {
    if (north(x, z)) {
      const high = raisedWalk(x, z, prev)
      if (high !== undefined) return high
      const y = roadY(x, z, prev)
      if (Math.abs(y - prev) > 0.5 || ground?.exterior(x, z, 0.265, y) || solid.at(x, z, 0.265, y))
        return null
      const barrier = vehicleBarrier(x, z, 0.265, y)
      if (barrier === '下穿挡墙' || barrier === '护栏') return null
      return y
    }
    if (ground?.exterior(x, z, 0.265, prev)) return null
    if (inEastLawn(x, z)) return solid.at(x, z, 0.265, 0) ? null : hillY(x, z)
    for (let f of flights) {
      if (prev < f.base - 0.44 || prev > f.base + f.h + 0.4) continue
      const u = (x - f.x) * f.cs - (z - f.z) * f.sn,
        v = -(x - f.x) * f.sn - (z - f.z) * f.cs
      if (abs(u) > f.w / 2 + 0.24 || v < -0.38 || v > f.d + 0.33) continue
      let i = clamp(v / f.dd, 0, f.n + 4),
        j = Math.floor(f.n / 2)
      i = i <= j ? i : i <= j + 5 ? j + 1 : i - 4
      let y = f.base + (Math.min(f.n, Math.ceil(i)) * f.h) / f.n
      // 26.5 cm body radius, 5.5 cm post half-width and 5 mm tolerance.
      // The gait shortens independently for sideways movement near a rail.
      // Test the capped ends before the deck or the terrain can take over.
      // Leave the road under a raised flight open on the lower layer.
      if (f.rails && y >= prev - 1.15 && y <= prev + 1.72) {
        const end = v < 0 ? v : v > f.d ? v - f.d : 0
        for (const axis of f.rails) if ((u - axis) ** 2 + end ** 2 < 0.325 ** 2) return null
      }
      if (abs(u) <= f.w / 2 - 0.18 && v <= f.d + 0.04 && abs(prev - y) < 0.5) return y
    }
    const X = abs(x + 147),
      Z = abs(z + 451),
      r = Math.max(X, Z)
    if (prev > 4.8) {
      if (prev < 5.6 && r <= 41 && r > 30.66) return 5.26
      if (
        prev > 9 &&
        ((abs(x - 85) < 3.77 && z > -424 && z < -70.42) || (abs(x - 11) < 3.82 && z > -183 && z < -70.42))
      )
        return 9.86
      if (
        prev < 6.15 &&
        ((x > 7.34 && x < 144.7 && z <= -25.94 && z > -45.84) ||
          (x > 7.34 && x < 88.76 && z < -45.8 && z > -183.86) ||
          (x > 64.94 && x < 89.33 && z <= -183.8 && z > -424.32) ||
          (x > 88.4 && x < 114.7 && z < -45.5 && z > -62.11))
      )
        return 5.66
      for (const q of spans) {
        if (abs(q.y - prev) > 0.53) continue
        const a = x - q.x,
          b = z - q.z,
          t = clamp((a * q.dx + b * q.dz) / q.d, 0, 1)
        if ((a - q.dx * t) ** 2 + (b - q.dz * t) ** 2 < q.w * q.w) return q.y
      }
    }
    if (abs(z + 815) < 10.6 && abs(x + 259) < 83 && abs(deckY(x) - prev) < 0.38) return deckY(x)
    if (prev > 0.46) return null
    if (r <= 41.4 && r > 30.43) {
      if (r < 40.91 && r > 39.21 && abs((Math.min(X, Z) % 8.04) - 4.02) > 3.16) return null
      return 0
    }
    return solid.at(x, z, 0.265, 0) ? null : 0
  }
}
