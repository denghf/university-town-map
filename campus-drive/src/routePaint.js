import * as T from 'three'
import { groveAt, hill } from './sysu/relief.js'
import { hillY, inEastLawn } from './world/eastHill.js'
import { deckY } from './shared/math.js'
export function makeTrail(scene) {
  const g = new T.BufferGeometry(),
    at = new T.Float32BufferAttribute(new Float32Array(48 * 12 * 3), 3)
  g.setAttribute('position', at)
  const m = new T.MeshBasicMaterial({
    side: T.DoubleSide,
    color: 0xffcd42,
    depthWrite: false,
    transparent: true,
    opacity: 0.94,
    toneMapped: false,
  })
  const o = new T.Mesh(g, m)
  o.frustumCulled = false
  o.renderOrder = 3
  scene.add(o)
  let previous = null
  return (s) => {
    const foot = s.walking,
      path = s.guidePath
    if (previous === path) return
    previous = path
    o.visible = path?.length > 1
    if (!o.visible) return
    let n = 0,
      d = foot ? 1.45 : 5
    for (let i = 1; i < path.length && n < 48 * 12; i++) {
      let [x, z, h] = path[i - 1],
        [u, v, end] = path[i]
      let len = Math.hypot(u - x, v - z)
      if (len < 0.01) continue
      u = (u - x) / len
      v = (v - z) / len
      while (d < len && n < 48 * 12) {
        const a = x + u * d,
          b = z + v * d,
          onBridge = a > -342 && a < -175 && b < -794 && b > -838,
          level = h != null ? h + ((end - h) * d) / len : 0,
          y = inEastLawn(a, b)
            ? hillY(a, b)
            : onBridge && (foot ? level > 0.22 : Math.abs(u) > 0.8)
              ? deckY(a)
              : level
        const size = foot ? 0.64 : 1
        const point = (f, c) => {
          const x = a + (f * u + c * v) * size,
            z = b + (f * v - c * u) * size
          const ground = groveAt(x, z) ? hill(x, z) : 0
          const height = inEastLawn(x, z)
            ? hillY(x, z)
            : ground > 0 && Math.abs(ground - y) < 0.86
              ? ground
              : y
          at.setXYZ(n++, x, height + (foot ? 0.235 : 0.21), z)
        }
        for (let side of [-1, 1]) {
          point(0.68, 0)
          point(-0.15, side * 0.64)
          point(-0.59, side * 0.64)
          point(-0.59, side * 0.64)
          point(0.21, 0)
          point(0.68, 0)
        }
        d += foot ? 2.8 : 5.6
      }
      d -= len
    }
    g.setDrawRange(0, n)
    at.needsUpdate = true
  }
}
