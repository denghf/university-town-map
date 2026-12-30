import * as T from 'three'
import { Batch, detail, random } from '../geometry.js'
import { hillY, hillTrees, hillTrail } from './eastHill.js'

// Drape one indexed lawn over the shared height field. The original grass
// remains below it, with matching world-space UVs at the feathered edge.
export function eastMeadow(scene, d, sod, tiles) {
  const rand = random(37018)
  const p = [],
    uv = [],
    c = [],
    tri = []
  for (let j = 0; j <= 90; j++) {
    const z = j - 1094
    for (let i = 0; i <= 146; i++) {
      const x = i - 363
      const y = hillY(x, z)
      const k = p.length / 3
      const mottling =
        0.037 * Math.sin(x * 0.51 - z * 0.28) + 0.022 * Math.sin(z * 1.7 + x * 0.8) + 0.015 * rand()
      const sun = Math.min(1, y / 5)
      let tone = 1 + mottling * sun
      for (const [u, v] of hillTrees) {
        const r2 = (x - u) ** 2 + (z - v) ** 2
        if (r2 < 32) tone *= 1 - 0.35 * (1 - r2 / 32) ** 2
      }
      p.push(x, y - 0.009, z)
      uv.push(x / 13, z / 13)
      c.push((0.65 + sun * 0.26) * tone, (1.28 + sun * 0.11) * tone, (0.46 - 0.09 * sun) * tone)
      if (i && j) tri.push(k - 148, k - 1, k - 147, k - 147, k - 1, k)
    }
  }
  const g = new T.BufferGeometry()
  for (const [name, data, n] of [
    ['position', p, 3],
    ['uv', uv, 2],
    ['color', c, 3],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(data, n))
  g.setIndex(tri)
  g.computeVertexNormals()
  const ground = new T.Mesh(g, sod)
  ground.name = '东区宿舍 · 草坡'
  ground.receiveShadow = true
  scene.add(ground)

  // Low-set, weathered aggregate footway. Sample both edges independently
  // along the contours to avoid a level strip floating over the shoulder.
  const paving = new Batch(),
    lamps = new Batch()
  const fixtures = (d.trailLights = [])
  let last
  for (let i = 0; i < hillTrail.length; i++) {
    const [x, z] = hillTrail[i]
    const a = hillTrail[Math.max(0, i - 1)],
      b = hillTrail[Math.min(hillTrail.length - 1, i + 1)]
    const heading = Math.atan2(b[1] - a[1], b[0] - a[0])
    const points = [-1.16, -1.03, 0, 1.03, 1.16].map((w) => {
      const X = x - Math.sin(heading) * w,
        Z = z + Math.cos(heading) * w
      return [X, hillY(X, Z) + 0.036, Z]
    })
    if (last) {
      // The dark curb faces run into the turf. Keep the walking surface
      // independent of the left/right verge, even on a cross slope.
      const skirt = ([X, Y, Z]) => [X, Y - 0.067, Z]
      paving.quad(last[0], points[0], skirt(points[0]), skirt(last[0]), 0x847968)
      paving.quad(points[4], last[4], skirt(last[4]), skirt(points[4]), 0x847968)
      for (let j = 0; j < 4; j++) {
        const edge = j === 0 || j === 3
        const tint = edge ? 0x928774 : i % 6 === 0 ? 0xb9ad96 : 0xcbbfa7
        paving.quad(
          last[j],
          last[j + 1],
          points[j + 1],
          points[j],
          tint,
          edge ? 0.035 : 0.29,
          0.263,
          j * 0.291,
          i * 0.263
        )
      }
    }
    if (i > 2 && i < 154 && i % 8 === 0) {
      for (const side of [-1, 1]) {
        const [X, Y, Z] = points[side === 1 ? 4 : 0]
        fixtures.push([X, Y, Z])
        lamps.box(X, Y + 0.012, Z, 0.11, 0.026, 0.24, 0xffdca3, -heading)
      }
    }
    last = points
  }
  const glow = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.32,
    metalness: 0.22,
    emissive: 0xffbe67,
    emissiveIntensity: 0,
  })
  const lights = detail(lamps.build(scene, glow, false, false, '东区宿舍 · 步道嵌灯'), 160)
  lights.onBeforeRender = () => {
    glow.emissiveIntensity = 2.9 * d.weather.midnight.value
  }
  paving.build(scene, tiles, false, true, '东区宿舍 · 坡顶小径')
  // Low herbs clustered near tree roots; sparse seed heads catch the sunset.
  const herbs = new Batch()
  for (const [x, z] of hillTrees) {
    for (let n = 0; n < 80; n++) {
      const a = rand() * Math.PI * 2,
        r = 0.6 + 2.9 * rand()
      const X = x + Math.cos(a) * r,
        Z = z + Math.sin(a) * r,
        y = hillY(X, Z) - 0.022
      const h = 0.09 + 0.18 * rand(),
        w = 0.014 + 0.026 * rand()
      for (let k = 0; k < 3; k++) {
        const b = a + k * 2.094
        const u = w * Math.sin(b),
          v = w * Math.cos(b)
        herbs.quad(
          [X - u, y, Z - v],
          [X + u, y, Z + v],
          [X + 0.1 * u + v, y + h, Z + 0.1 * v - u],
          [X + v, y + h, Z - u],
          n % 23 === 0 ? 0xcdb66b : k === 1 ? 0x596f2e : 0x778d43
        )
      }
    }
  }
  detail(
    herbs.build(
      scene,
      new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: 0.95 }),
      false,
      true,
      '东区宿舍 · 林下草丛'
    ),
    90
  )
}
