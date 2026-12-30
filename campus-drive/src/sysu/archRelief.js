import * as T from 'three'
import outlines from '../../data/inscription.json' with { type: 'json' }
const colour = new T.Color(0x982928)
export function characters(mesh, x, y, z, side) {
  const vector = ([u, v]) => new T.Vector2(u * 0.0005, v * 0.0005)
  const world = ({ x: u, y: v }, front = true) => [x + side * u, y + v, z + side * (front ? 0.568 : 0.551)]
  for (const shape of outlines[side < 0 ? 0 : 1]) {
    const rings = shape.map((loop) => loop.map(vector))
    const tri = T.ShapeUtils.triangulateShape(rings[0], rings.slice(1))
    const p = rings.flat()
    for (const [a, b, c] of tri) mesh.tri(world(p[a]), world(p[b]), world(p[c]), colour)
    for (const ring of rings) {
      let a = ring.at(-1)
      for (const b of ring) {
        mesh.quad(world(a, false), world(b, false), world(b), world(a), 0x722b28)
        a = b
      }
    }
  }
}
