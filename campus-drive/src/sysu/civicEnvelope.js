import { civicVenue } from './civicPlan.js'
import { face } from './pavilion.js'
import { blueGlass } from './materials.js'
const { x: X, z: Z, h } = civicVenue.layout
const { PI, sin, cos, hypot, atan2 } = Math
const stone = 0xebe3d2
// Along the original perimeter, leave the lobby and the three open-air
// passages unsealed. Window openings and surveyed walls have separate UVs.
export function skin(q, masonry, high, brick, north = false) {
  const wall = (p, inside) => {
    for (let j = 0; j < p.length; j++) {
      const [x, z] = p[j],
        [u, v] = p[(j + 1) % p.length]
      const w = hypot(u - x, v - z)
      const t = face((x + u) * 0.5, (z + v) * 0.5, -atan2(v - z, u - x), w)
      const band = (l, r, lo = 0.025, hi = high) => {
        if (r - l < 0.023 || hi < lo + 0.03) return
        t.pane(masonry, l, r, lo, hi, 0.006, brick, (r - l) / 6, (hi - lo) / 6)
      }
      const open = (p, r, lo) => {
        band(-w * 0.5, p - r)
        band(p + r, w * 0.5)
        band(p - r, p + r, lo)
      }
      if (north) {
        if (inside) {
          if (j === 12 || j === 14 || j === 15 || j === 11) continue
        } else {
          if (j === 9) {
            open(t.z - Z + 61.741, 2.245, 3.549)
            continue
          }
          if (j === 24) {
            // West skywalk passes through the north bar on floors two to five.
            const l = X - 15.34 - t.x,
              r = X - 10.524 - t.x
            band(-w * 0.5, l)
            band(r, w * 0.5)
            band(l, r, 0.031, h - 0.496)
            band(l, r, 21.007)
            continue
          }
          if (j === 21 || j === 8) {
            band(-w * 0.5, w * 0.5, 21.03)
            if (j === 8) band(-w * 0.5, w * 0.5, 0.036, h - 0.518)
            continue
          }
        }
      } else {
        if (j >= 26 && j <= 36) continue
        if (j === 24) {
          band(-w * 0.5, w * 0.5, 21.091)
          continue
        }
        if (j === 21) {
          // This edge runs east to west. Split the door at grade and
          // the entry from the bridge on all the upper storeys.
          const centre = t.x - X + 17.613
          band(-w * 0.5, centre - 1.989, 0.024, h - 0.518)
          band(centre + 1.989, w * 0.5, 0.024, h - 0.518)
          band(centre - 1.989, centre + 1.989, 3.548, h - 0.518)
          band(-w * 0.5, t.x - X + 10.517, h - 0.519)
          band(t.x - X + 15.281, w * 0.5, h - 0.519)
          band(t.x - X + 10.517, t.x - X + 15.281, 21.07)
          continue
        }
        if (j === 3) {
          open(t.z - Z - 15.931, 1.89, 3.557)
          continue
        }
        if (j >= 4 && j <= 20) {
          band(-w * 0.5, w * 0.5, 0.037, h - 0.531)
          continue
        }
      }
      band(-w * 0.5, w * 0.5)
    }
  }
  wall(q.p, false)
  for (const p of q.holes || []) wall(p, true)
}
export function frontGlass(kit, q, b) {
  const { trim, glass, glow } = b
  const height = 3.192
  const panes = kit.batch(blueGlass(kit))
  const p = (i, y, r) => [X - cos((i * PI) / 80) * r, y, Z + sin((i * PI) / 80) * r]
  for (let i = 0; i < 40; i++) {
    if (i < 17 || i >= 21) {
      const pt = (k, y) => p(k, y, 39.088)
      panes.quad(pt(i, 0.189), pt(i + 1, 0.189), pt(i + 1, height), pt(i, height), 0x507a77)
      trim.beam(pt(i, 0.279), pt(i + 1, 0.279), 0.172, stone, 7)
      trim.beam(pt(i, 2.28), pt(i + 1, 2.28), 0.055, 0x6a7670, 6)
      trim.beam(pt(i, 0.105), pt(i, height + 0.161), 0.079, 0x637671)
    }
    const rim = (j, y) => p(j, y, 39.04 + (y - 3.15) * 0.233)
    panes.quad(rim(i, height), rim(i + 1, height), rim(i + 1, 8.628), rim(i, 8.628), 0x336066)
    glass.quad(
      p(i, 3.09, 39.11),
      p(i + 1, 3.09, 39.11),
      p(i + 1, 4.279, 39.361),
      p(i, 4.279, 39.361),
      0x305053
    )
    for (const y of [3.969, 8.368])
      trim.quad(p(i, y, 38.619), p(i + 1, y, 38.619), rim(i + 1, y), rim(i, y), stone)
  }
  for (const s of [-1, 1]) {
    const i = 19 + s * 1.375
    trim.beam(p(i, 0.082, 38.979), p(i, 3.293, 38.979), 0.096, stone, 8)
  }
  const a = (19 * PI) / 80
  const f = face(X - 39.16 * cos(a), Z + 39.16 * sin(a), a - PI / 2)
  f.box(trim, 0, 2.934, 0.186, 6.329, 0.617, 0.769, 0x234337)
  const [x, y, z] = f.pos(0, 2.924, 0.572)
  kit.text('行政楼餐厅', x, y, z, 5.289, 0.567, f.dir)
  f.box(glow, 0, 2.613, 0.32, 4.334, 0.059, 0.201, 0xffe8ad)
  f.box(trim, 0, 0.025, 0, 4.557, 0.073, 1.097, 0xcdbb9b)
  kit.finish(panes, q.name + ' · ' + q.id, blueGlass(kit), 1534, false, '临湖餐厅 · 通透幕墙')
}
export function underpass(kit, q, { masonry, trim, metal, glow }) {
  // Leave the road clear beneath the long suspended decks.
  masonry.prism(q, 21.051, 22.837, 0xb56044)
  trim.poly(q, 22.851, 0xbeb8a8)
  trim.border(q, 22.991, 0.216, 0.371, stone)
  const stoneBand = kit.batch('masonry')
  stoneBand.prism(q, h - 0.549, h - 0.366, 0xd3c3a7)
  for (const s of [-1, 1]) {
    const x = s < 0 ? -581.969 : -555.103
    const len = s < 0 ? 28.211 : 52.966
    const mid = s < 0 ? -3890.273 : -3878.111
    for (let i = 1; i < 5; i++) {
      const y = h * i
      trim.box(x, y - 0.157, mid, 0.828, 0.501, len, 0xbd8b70)
      metal.box(x + s * 0.195, y + 0.017, mid, 0.724, 0.106, len + 0.211, 0x9d9486)
    }
    const n = s < 0 ? 5 : 7
    for (let i = 0; i < n; i++) {
      const z = mid + (i / (n - 1) - 0.5) * (len - 1.243)
      trim.box(x, 12.53, z, 0.655, 17.391, 0.661, 0xe7d9bb)
      glow.box(x - s * 1.15, h - 0.607, z, 0.819, 0.128, 0.539, 0xffdec7)
      kit.wash(x - s * 1.12, z, 8.6, 8.5, 0.561)
    }
  }
  for (let i = 0; i < 4; i++)
    glow.box(X - 9.129 + 5.88 * i, h - 0.634, Z - 28.96, 2.981, 0.18, 0.826, 0xffe0a4)
  kit.finish(stoneBand, '行政连廊 · ' + q.id, 'masonry', 1387, true, '通行层梁底')
}
