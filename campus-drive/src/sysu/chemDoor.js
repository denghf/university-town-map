// Apertures are cut from both leaves of the gallery partition. The
// aperture widths also determine the standing height in chemPlan.
import { wings, xiao } from './xiaoPlan.js'
import { face } from './pavilion.js'
const { PI, abs, min, max } = Math
const ivory = 0xeee7d5,
  aluminium = 0x806646,
  espresso = 0x4d392e,
  oak = 0xa16a44
export function gaps(f, d, k) {
  const p = wings.gates.filter((q) => q.s === d && q.k === k && abs(q.x - f.x) < f.len / 2)
  const a = p
    .map(({ x, w }) => [(x - f.x) * f.c - w / 2 - 0.082, (x - f.x) * f.c + w / 2 + 0.082])
    .sort((a, b) => a[0] - b[0])
  const rows = []
  let start = -f.len * 0.5
  for (const [x, y] of a) {
    if (x > start + 0.033) rows.push([start, min(x, f.len / 2)])
    start = max(start, y)
  }
  if (start < f.len / 2 - 0.031) rows.push([start, f.len / 2])
  return rows
}
export function partition(g, f, d, tint) {
  const { h } = xiao
  for (let k = 0; k < 4; k++) {
    for (const [l, r] of gaps(f, d, k)) {
      const len = r - l,
        x = (l + r) / 2,
        y = k * h
      f.box(g.liner, x, y + h / 2, -0.021, len - 0.027, h - 0.011, 0.428, 0xeae1ce)
      if (k) continue
      if (len > 1.07)
        f.pane(g.wall, l + 0.209, r - 0.209, 0.396, h - 0.41, 0.1958, 0xb6b7a9, len * 0.047, 0.1667)
      const n = Math.round(len / 3.061)
      for (let j = 0; j < n; j++) {
        const u = l + ((j + 0.38) * len) / n
        f.box(g.brick, u, 2.231, 0.24, 0.53, 4.435, 0.487, tint)
      }
    }
  }
}
export function galleryWall(g, f, d, k, tint) {
  const { h } = xiao
  const rows = gaps(f, d, k)
  for (const [l, r] of rows) {
    f.pane(g.wall, l, r, k * h, (k + 1) * h, 0, 0xb8b8a9, (r - l) * 0.038, 0.1667, (l + 32) * 0.038, k / 6)
    for (let j = -7; j <= 7; j++) {
      const x = j * 3.495
      if (x - 0.36 < l || x + 0.36 > r || (abs(j) >= 2 && abs(j) <= 5)) continue
      f.box(g.brick, x, k * h + h / 2, 0.206, 0.628, h - 0.31, 0.498, tint)
    }
  }
}
export function publicDoor(g, f, y, w, h, label, sub, tone) {
  const { box, dir, pos } = f
  const { liner, brass, trim, tag } = g
  for (const s of [-1, 1]) {
    const x = (w / 2 + 0.059) * s
    box(liner, x, y + 1.623, 0.033, 0.189, 3.264, 0.611, espresso)
    box(brass, x, y + 1.562, 0.356, 0.124, 3.095, 0.062, aluminium)
    box(brass, x, y + 0.116, 0.059, 0.217, 0.237, 0.642, 0x594b3b)
    box(liner, x, y + 1.602, -0.463, 0.117, 3.111, 0.599, oak)
    box(brass, x - s * 0.073, y + 1.256, -0.608, 0.062, 0.556, 0.065, aluminium)
    for (const a of [0.779, 1.586]) box(brass, x - s * 0.064, y + a, -0.604, 0.066, 0.024, 0.193, 0x432d22)
  }
  box(liner, 0, y + (h + 3.201) / 2, 0.012, w + 0.238, h - 3.148, 0.509, ivory)
  box(liner, 0, y + 3.191, 0.029, w + 0.351, 0.14, 0.675, espresso)
  box(trim, 0, y + 3.105, 0.291, w - 0.116, 0.05, 0.066, 0xffe6b9)
  box(liner, 0, y + 3.743, 0.314, w + 1.182, 0.784, 0.133, tone)
  box(brass, 0, y + 4.116, 0.368, w + 1.228, 0.051, 0.082, aluminium)
  tag(label, ...pos(0, y + 3.742, 0.382), w + 0.947, 0.666, dir, { color: '#ffedca', sub })
  box(liner, 0, y + 3.657, -0.284, w + 0.202, 0.474, 0.117, 0x265343)
  tag('←   中  庭   →', ...pos(0, y + 3.648, -0.345), w + 0.04, 0.399, dir + PI, { color: '#fff3e1' })
}
export function wingDoors(g) {
  for (const { x, k, s, w, title, small } of wings.gates) {
    const f = face(x, s * xiao.depth, s > 0 ? PI : 0)
    publicDoor(g, f, k * xiao.h, w, xiao.h, title, small, k === 3 ? 0x763c33 : 0x224944)
  }
}
