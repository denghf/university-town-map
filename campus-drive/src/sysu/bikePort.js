// A compact covered cycle bay, with conventional pedal bicycles.
import { face } from './pavilion.js'
const { cos, sin, PI } = Math
const iron = 0x334144,
  rubber = 0x252b2d,
  chrome = 0xb7aba0
const tau = 2 * PI,
  sides = [-1, 1]
function wheel(b, f, t, z) {
  const { pos } = f
  const hub = pos(t, 0.401, z)
  const point = (a, d, r) => pos(t + d, 0.401 + r * sin(a), z + r * cos(a))
  const arc = (i, k) => point((tau * i) / 16, 0.031 * cos((k * tau) / 4), 0.311 + 0.033 * sin((k * tau) / 4))
  for (let i = 0; i < 16; i++)
    for (let k = 0; k < 4; k++) {
      b.quad(arc(i, k), arc(i + 1, k), arc(i + 1, k + 1), arc(i, k + 1), k === 2 ? 0x7b7a73 : rubber)
    }
  for (let i = 0; i < 3; i++)
    b.beam(point((i * PI) / 3, -0.001, 0.303), point((i * PI) / 3 + PI, 0.001, 0.303), 0.009, chrome, 4)
  f.box(b, t, 0.401, z, 0.153, 0.076, 0.067, iron)
  return hub
}
export function bikes(g, o) {
  const b = g.bicycles
  const f = face(o.x, o.z, o.angle)
  const { box, pos } = f
  box(b, 0, 0.079, 0, 3.27, 0.053, 2.043, 0x827566)
  for (const s of sides) {
    box(b, s * 1.534, 0.111, 0, 0.038, 0.027, 1.957, 0xffffcc)
    box(b, s * 1.469, 0.357, -0.949, 0.077, 0.539, 0.077, iron)
  }
  box(b, 0, 0.456, -0.946, 2.996, 0.066, 0.079, chrome)
  for (const i of [-1, 0, 1]) {
    const tone = [0x19959b, 0xe5ab3e, 0xa34429][1 + i],
      t = i * 0.927
    const line = (a, b1, r = 0.026, c = tone) => b.beam(a, b1, r, c, 5)
    const crank = pos(t, 0.4, -0.105),
      fork = pos(t, 0.874, 0.426),
      tube = pos(t, 0.817, -0.237)
    const rear = wheel(b, f, t, -0.552),
      front = wheel(b, f, t, 0.545)
    line(rear, crank, 0.022)
    line(crank, fork, 0.031)
    line(crank, tube, 0.023)
    line(tube, rear, 0.021)
    line(pos(t, 0.649, -0.189), pos(t, 0.776, 0.437), 0.025)
    line(tube, pos(t, 0.97, -0.305), 0.021, chrome)
    line(front, fork, 0.027)
    line(fork, pos(t, 1.118, 0.351), 0.023, chrome)
    box(b, t, 0.982, -0.321, 0.177, 0.063, 0.279, rubber)
    box(b, t, 1.108, 0.354, 0.487, 0.031, 0.04, chrome)
    box(b, t, 0.392, -0.103, 0.158, 0.091, 0.097, iron)
    for (const s of sides) {
      box(b, t + s * 0.223, 1.114, 0.348, 0.154, 0.054, 0.065, rubber)
      box(b, t + s * 0.114, 0.225, -0.689, 0.028, 0.258, 0.591, 0x9bafaf)
      box(b, t + s * 0.115, 0.317, -0.961, 0.042, 0.438, 0.032, iron)
    }
  }
}
