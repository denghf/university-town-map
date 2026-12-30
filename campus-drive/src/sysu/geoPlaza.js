import * as T from 'three'
import { random } from '../geometry.js'
import { shrub, grasses } from './greenery.js'
import {
  fan,
  gardens,
  halves,
  low,
  mid,
  high,
  crown,
  rise,
  landing,
  upper,
  front,
  local,
  rad,
} from './gpSite.js'
const { ceil } = Math
export const at = (r, a, y) => {
  const [x, z] = local(r, a)
  return [x, y, z]
}
function samples(a, b, n) {
  return Array.from({ length: n + 1 }, (_, j) => a + ((b - a) * j) / n)
}
// All sheets have outward winding. Arc walls and landings share a radial
// subdivision so no slivers of sunlight appear between adjacent treads.
export function horizontal(batch, r, R, lo, hi, y, color, n = ceil((hi - lo) * 0.58)) {
  const t = samples(lo, hi, n)
  for (let j = 0; j < n; j++) {
    const a = t[j],
      b = t[j + 1],
      d = b - a
    batch.quad(
      at(r, a, y),
      at(R, a, y),
      at(R, b, y),
      at(r, b, y),
      color,
      (R - r) / 3,
      (d * rad * R) / 3,
      r / 3,
      (a * rad * R) / 3
    )
  }
}
export function vertical(batch, r, lo, hi, h, y, color, n = ceil((hi - lo) * 0.58), outside = false) {
  const t = samples(lo, hi, n)
  for (let j = 0; j < n; j++) {
    const a = t[j],
      b = t[j + 1],
      u = outside ? b : a,
      v = outside ? a : b
    batch.quad(
      at(r, v, h),
      at(r, u, h),
      at(r, u, y),
      at(r, v, y),
      color,
      ((b - a) * rad * r) / 4.13,
      (y - h) / 4.13,
      (a * rad * r) / 4.13,
      h / 4.13
    )
  }
}
function side(batch, a, r, R, h, y, color, reverse = false) {
  const [i, j] = reverse ? [R, r] : [r, R]
  // Face the side of the retaining wall that is open to the sky.
  batch.quad(
    at(i, a, h),
    at(j, a, h),
    at(j, a, y),
    at(i, a, y),
    color,
    (R - r) / 3,
    (y - h) / 3,
    r / 3,
    h / 3
  )
}
const warm = new T.Color(1.422, 1.274, 1.111),
  cool = new T.Color(1.468, 1.572, 1.491)
const trim = 0x484744,
  slate = 0x676057,
  cream = 0xddd2b7,
  aluminium = 0xc9cbc3
function roundel(g, paving) {
  const { plaster, steel } = g
  // A low, flush turning area with concentric granite and dark stone bands.
  const joints = [0.42, 2.6, 4.72, 6.078, 7.766, 9.643, 10.244, 10.63, 13.591, 16.841, 17.53, 19.033]
  for (const [j, r] of joints.entries())
    if (j) {
      const R = joints[j - 1]
      const graphite = j === 6 || j === 9
      horizontal(
        graphite ? plaster : paving,
        R,
        r,
        0,
        360,
        0.103,
        graphite ? slate : j % 3 === 0 ? cool : warm,
        128
      )
    }
  vertical(plaster, joints.at(-1), 0, 360, 0.014, 0.103, 0xad9985, 128, true)
  plaster.cyl(0, 0.018, 0, 0.424, 0.431, 0.092, 0x634a37, 64)
  for (const r of [4.72, 7.766, 10.616, 16.841, 17.53]) {
    horizontal(plaster, r - 0.058, r + 0.071, 0, 360, 0.105, trim, 128)
  }
  for (let i = 0; i < 32; i++) {
    const a = i * 11.25,
      wide = i % 4 === 0
    const s = wide ? 1.253 : 0.321
    const p = (r, delta = 0) => at(r, a + delta, 0.106)
    if (wide) {
      plaster.tri(p(0.249, -12), p(4.71), p(0.249), 0x8b603a)
      plaster.tri(p(0.249), p(4.71), p(0.249, 12), 0xd8ae6d)
    }
    horizontal(plaster, wide ? 4.714 : 7.781, 10.598, a - s, a + s, 0.1065, trim, 1)
    if (wide) {
      horizontal(plaster, 10.601, 16.845, a - 0.243, a + 0.243, 0.106, 0x75685c, 1)
      for (const d of [-1, 1])
        horizontal(plaster, 10.612, 16.845, a + d * 0.733 - 0.116, a + d * 0.733 + 0.116, 0.106, slate, 1)
    }
    if (i % 2 === 0) {
      const [x, z] = local(8.913, a)
      steel.cyl(x, 0.088, z, 0.334, 0.331, 0.028, 0x877552, 16)
      plaster.cyl(x, 0.109, z, 0.236, 0.234, 0.014, 0xd8caaa, 16)
    }
  }
  // Three stepped masses have a 91 mm recess at the foot of the apron.
  horizontal(paving, 18.931, low, -39.14, 89.57, 0.113, warm, 78)
}
function parapet(g, r, a, b, y) {
  const { steel, plaster } = g
  const n = ceil(((b - a) * rad * r) / 1.24)
  const angles = samples(a, b, n)
  horizontal(plaster, r - 0.12, r + 0.12, a, b, y + 0.112, cream, n)
  for (const t of [-1, 1])
    vertical(plaster, r + t * 0.12, a, b, y - 0.041, y + 0.112, t === 1 ? 0xa8a294 : 0xb1a58f, n, t === 1)
  for (const h of [0.249, 0.648, 1.137]) {
    steel.tube(
      angles.map((t) => at(r, t, y + h)),
      h === 1.137 ? 0.044 : 0.027,
      aluminium
    )
  }
  for (const [k, t] of angles.entries()) {
    const [x, z] = local(r, t)
    steel.box(x, y + 0.61, z, 0.067, 1.069, 0.069, 0x84817b, t * rad)
    if (!k) continue
    for (let j = 1; j < 6; j++) {
      const p = t - (((b - a) / n) * j) / 6
      const [x, z] = local(r, p)
      steel.box(x, y + 0.684, z, 0.023, 0.892, 0.024, aluminium, p * rad)
    }
  }
}
function incline(g, r, R, a, h, y, outer) {
  const { plaster, steel } = g
  const p = (s, l) => at(r + s * (R - r), a, h + s * (y - h) + l)
  const finish = outer ? 1.103 : 0.89
  for (const k of [0, 0.171, 0.343])
    steel.beam(p(0, finish - k), p(1, finish - k), k ? 0.023 : 0.038, k ? aluminium : 0xd9c589, 7)
  const stops = ceil((R - r) / 1.51)
  for (let j = 0; j <= stops; j++) {
    const [x, e, z] = p(j / stops, 0)
    steel.box(x, e + finish * 0.5, z, 0.061, finish + 0.067, 0.064, aluminium, a * rad)
    if ((j === 1 || j === stops - 1) && stops > 3) {
      steel.box(x, e + 0.459, z, 0.178, 0.147, 0.138, 0x6f6353, a * rad)
      g.lamps.box(x, e + 0.452, z, 0.149, 0.069, 0.196, 0xffd48c, a * rad)
    }
  }
  // The sloping coping sits over the actual step profile at the boundary.
  plaster.beam(p(-0.006, 0.095), p(1.006, 0.095), 0.184, 0xc5b597, 8)
}
function fanSteps(g, paving, [a, b], t) {
  const { plaster } = g
  const n = ceil((b - a) * 0.72)
  const stops = samples(a, b, n)
  const h0 = t.base
  for (let i = 0; i < t.n; i++) {
    const h = h0 + i * rise,
      y = h + rise
    const r = t.inner + i * t.dd,
      R = r + t.dd
    vertical(plaster, r, a, b, h, y, 0x927566, n)
    for (let j = 0; j < n; j++) {
      const l = stops[j],
        u = stops[j + 1]
      const accent = j === Math.round(n * 0.254) || j === n - 1 - Math.round(n * 0.254)
      horizontal(accent ? plaster : paving, r, R, l, u, y, accent ? 0x6d5950 : i % 4 === 2 ? cool : warm, 1)
      horizontal(plaster, r + 0.028, r + 0.065, l, u, y + 0.0034, accent ? 0x483d37 : 0x967e6f, 1)
    }
    for (const [j, angle] of [a, b].entries())
      side(plaster, angle, r, R, 0.003, y, j === 0 ? 0xe2d8cb : 0xe9e4d3, j === 1)
  }
  for (const angle of [a, b])
    incline(g, t.inner, t.outer, angle, h0, h0 + t.h, angle === fan[0][0] || angle === fan[3][1])
}
export function forecourt(g) {
  const paving = g.layer('同心圆广场、平台与踏步', 'tiles', 1436)
  const turf = g.layer('棕榈绿化带', 'field', 516)
  const { green, plaster } = g
  const rand = random(7172)
  roundel(g, paving)
  // Separate route surfaces for the two heights of every open walk.
  const lo = fan[0][0],
    hi = fan[3][1]
  for (const t of halves) {
    for (const arc of fan) fanSteps(g, paving, arc, t)
    for (const [a, b] of gardens) {
      horizontal(turf, t.inner - 0.01, t.outer, a, b, 0.126, 0x98b860)
      const n = ceil(((b - a) * rad * t.outer) / 1.72)
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < 8; j++) {
          const r = t.inner + 1.186 + 1.353 * j
          const az = a + ((b - a) * (i + 0.29 + 0.42 * rand())) / n
          const [x, z] = local(r, az)
          if (j === 7 || (i % 3 === 1 && j === 3))
            shrub(green, rand, x, 0.126, z, 0.607 + rand() * 0.411, 0.167)
          else grasses(green, rand, x, 0.126, z, 0.32 + rand() * 0.317)
        }
      }
      if (!t.base) {
        vertical(plaster, t.inner, a, b, 0, 0.215, 0xb6a995)
        horizontal(plaster, t.inner, t.inner + 0.19, a, b, 0.215, cream)
      }
      for (const [r, h, reverse] of [
        [t.inner, t.base, true],
        [t.outer, t.base + t.h, false],
      ]) {
        if (h === 0) continue
        vertical(plaster, r, a, b, 0, h, 0xd3cebd, undefined, reverse)
        parapet(g, r + (reverse ? -0.097 : 0.097), a, b, h)
      }
    }
  }
  for (const [r, R, h] of [
    [mid, high, landing],
    [crown, front + 0.21, upper],
  ]) {
    const points = [lo, ...fan.slice(0, -1).flatMap((v, i) => [v[1], fan[i + 1][0]]), hi]
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i]
      const n = i % 2 ? ceil((b - a) * 0.72) : ceil((b - a) * 0.58)
      horizontal(paving, r, R, a, b, h, i % 2 === 0 ? cool : warm, n)
      for (const q of [r + 0.239, R - 0.396])
        horizontal(plaster, q - 0.049, q + 0.049, a, b, h + 0.0037, slate, n)
    }
    for (const [i, a] of [lo, hi].entries()) {
      side(plaster, a, r, R, 0, h, 0xcdbda4, i === 1)
      incline(g, r, R, a, h, h, true)
    }
  }
}
