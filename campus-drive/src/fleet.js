import { hillGrade, inEastLawn } from './world/eastHill.js'
// Campus vehicles. All meshes, insignia, lights and decals are built locally.
// Ground plane is XZ. Heading in Drive is clockwise from -Z.
import * as T from 'three'
import { Batch, canvasTex, random } from './geometry.js'
import { Navigator } from './navigation.js'
import { roadSurface } from './weather.js'
import { vehicleFinish } from './rendering/vehicleFinish.js'
import { createCars, specs } from './fleet-models.js'
const { sin, cos, abs, PI } = Math

// First bay centre, heading (quarter turns), occupied slots. Dash = empty bay.
// Selected mapped parking polygons plus a few roadside pull-offs for gameplay.
const rows = [
  [97.6, 12.65, -1, '021-43'],
  [16, -72.35, -1, '4-10'],
  [16, -95.47, -1, '142'],
  [82, -129.47, 1, '420-1'],
  [110, -181.35, -1, '40-2'],
  [14, -261, -1, '204'],
  [15, -398, -1, '-14'],
  [80, -456, 1, '21-4'],
  [141.41, -520, 0, '104-4'],
  [185.59, -546, 2, '4201-4'],
  [269.53, -544.06, 2, '41-32'],
  [386.35, -547, 2, '402'],
  [352, -350, 0, '240-1'],
  [306, -219, 2, '-2140'],
  [244, -252.35, -1, '34-011'],
  [244, -481, -1, '104-21'],
  [244, -589, -1, '4-201'],
  [430.53, -522.94, 0, '0124'],
  [389, -293, 1, '2041-'],
  [85, -599, 1, '21-4'],
  [86, -695, 1, '2044'],
  [216, -639.41, 1, '14-20'],
  [52, -736, 0, '2301-'],
  [-60.53, -548, 2, '0-21'],
  [-213, -519, 0, '42-1'],
  [-115.53, -737, 0, '4120-4'],
  [-201.47, -740, 0, '14-24'],
  [-278, -514.35, 1, '40-21'],
  [-290.94, -573.59, 1, '423-14'],
  [-292.06, -650.35, 1, '410-4'],
  [-287.18, -727, 1, '2-1440'],
  [-361.35, -548, 2, '240-41'],
  [-490.65, -478.06, 2, '124-'],
  [-656, -784, 2, '104-2'],
  [-748, -792, 2, '40-12'],
  [-869, -743, 1, '210-'],
  [-875, -637.35, 1, '41-02'],
  [-875, -558.59, 1, '24-0'],
  [-218, -907, 1, '2410'],
  [-311.53, -1112.06, 2, '214-04'],
  [-217.94, -1221.35, 1, '20-14'],
  [-115.35, -1092.94, 0, '021-4'],
  [-501.35, -990, 0, '104-12'],
  [-317.65, -948.94, 0, '02-44'],
  [-1039, -1017.06, 2, '214-4'],
  [-1288.47, -1017.06, 2, '04-210'],
  [-1339.35, -992.06, 0, '10-2'],
  [-920.06, -1082, -1, '041'],
  [-1156.53, -995, 0, '10-23'],
  [-882.59, -1017.06, 2, '412-0'],
]
const paints = [
  [0x62b3c8, 0xe8edf1, 0x60909f, 0x324353, 0xbfcbd3],
  [0xae1538, 0xf2f1ef, 0x35383d, 0x264976, 0xeee9e1],
  [0x225797, 0xe8eaee, 0x252c3a, 0x9ca5ae, 0x414d60],
  [0x212429, 0x485746, 0xe1dfd9, 0x343b45, 0x776b59],
  [0xf3eee8, 0x9da7ae, 0xddd8d0, 0xa62128, 0x393842],
]
export function makeFleet(scene, d, solid) {
  const rand = random(4196),
    nav = new Navigator(d),
    cars = [],
    lots = [],
    b = new Batch(),
    road = new Batch()
  const shade = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1).rotateX(-PI / 2),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      map: canvasTex(64, 64, (g) => {
        for (let i = 0; i < 22; i++) {
          g.fillStyle = 'rgba(4,7,8,.067)'
          const a = 1 + i * 0.49
          g.beginPath()
          g.roundRect(a, a, 64 - 2 * a, 64 - 2 * a, 12)
          g.fill()
        }
      }),
    }),
    rows.length * 10
  )
  shade.frustumCulled = false
  shade.name = '车底接触影'
  scene.add(shade)
  for (const [x0, z0, k, slots] of rows) {
    const a = (k * PI) / 2,
      c = cos(a),
      s = sin(a)
    // Rows were selected against the campus mesh, then rechecked at load.
    function bay(j) {
      const x = x0 + c * j * 2.94,
        z = z0 + s * j * 2.94
      const near = nav.near(x, z)
      if (near.d < 8.35 || near.d > 33) return null
      if (lots.some(([X, Z]) => (X - x) ** 2 + (Z - z) ** 2 < 2.91 ** 2)) return null
      const p = (u, v) => [x + u * c - v * s, z + u * s + v * c]
      // Check the complete swept path from the bay to the road before spawning.
      const distance = Math.max(7.3, near.d - 1.3)
      for (let q = -1.9; q < distance; q += 0.87) if (solid.at(x + s * q, z - c * q, 1.35)) return null
      for (let U = -1.28; U < 1.31; U += 0.64)
        for (let V = -2.52; V <= 2.7; V += 0.63) if (solid.at(...p(U, V), 0.57)) return null
      for (const [X, Z] of d.lights)
        if (abs((X - x) * c + (Z - z) * s) < 1.57 && abs((Z - z) * c - (X - x) * s) < 3) return null
      return { x, z, p }
    }
    for (let j = 0; j < slots.length; j++) {
      const spot = bay(j)
      if (!spot) continue
      const { x, z, p } = spot
      const slot = slots[j]
      lots.push([x, z, a])
      // Align access paving with the actual road edge. Keep it below crosswalks
      // and paths, so a footpath continues across the mouth of a driveway.
      const g = nav.near(x, z),
        dx = g.point[0] - x,
        dz = g.point[1] - z
      const facing = (s * dx - c * dz) / g.d
      if (facing > 0.75 && z < -18) {
        const to = Math.min(29, (g.d - g.edge.r.w * 0.5 + 0.61) / facing)
        if (to > 2.78) road.strip(p(0, -to), p(0, -2.41), 2.945, 0.015, 0xb8bebd)
      }
      road.strip(p(0, -2.78), p(0, 2.78), 2.944, 0.056, 0xb3bcc3)
      if (slot === '-') continue
      const type = +slot,
        info = specs[type],
        palette = paints[type]
      const paint = palette[cars.length < 4 ? 0 : Math.floor(rand() * palette.length)]
      const angle = a + (rand() - 0.5) * 0.019,
        [X, Z] = p((rand() - 0.5) * 0.137, (rand() - 0.5) * 0.21)
      cars.push({
        type,
        name: info.name,
        paint,
        serial: cars.length,
        x: X,
        z: Z,
        angle,
        alt: 0,
        halfWidth: info.w / 2,
        halfLength: info.l / 2,
      })
    }
  }
  // A single weather-aware patch for all parking surfaces and driveways.
  const pavement = new T.MeshStandardMaterial({ map: d.tex.asphalt, roughness: 0.86, vertexColors: true })
  roadSurface(pavement, d, true)
  road.build(scene, pavement, false, true, '校园停车位')
  // One instanced copy of the markings per visible bay.
  b.strip([-1.47, 2.64], [1.47, 2.64], 0.101, 0.076, 0xe9e8df)
  for (const side of [-1, 1]) {
    const u = side * 1.42
    b.strip([u, -2.65], [u, 2.61], 0.091, 0.076, 0xe9e8df)
    b.strip([u, -2.6], [u * 0.75, -2.6], 0.094, 0.076, 0xe9e8df)
    const stop = (offset, h, w, tone) => b.box(0.75 * side + offset, h, 2.07, w, 0.12, 0.15, tone, 0, true)
    stop(0, 0.12, 0.53, 0x2e3333)
    stop(-0.117, 0.125, 0.092, 0xf5bb36)
    stop(0.117, 0.125, 0.092, 0xf5bb36)
  }
  function repeat(batch, props, name) {
    const mat = new T.MeshStandardMaterial({ ...props, vertexColors: true })
    const source = batch.build(new T.Group(), mat)
    const m = new T.InstancedMesh(source.geometry, mat, lots.length)
    m.name = name
    m.frustumCulled = false
    m.receiveShadow = true
    scene.add(m)
    return m
  }
  const lines = repeat(b, {}, '车位线及止轮器')
  const finish = vehicleFinish(scene, d)
  const meshes = createCars(scene, cars, finish)
  const mat = new T.Matrix4(),
    clip = new T.Matrix4(),
    view = new T.Frustum(),
    bound = new T.Sphere(new T.Vector3(), 3.8)
  const slope = new T.Euler(0, 0, 0, 'YXZ')
  const rotation = new T.Quaternion(),
    eye = new T.Vector3()
  let lastX = Infinity,
    lastZ = Infinity,
    prev = undefined,
    zoom = 0
  const inFrame = (x, z, y) => {
    bound.center.set(x, y, z)
    return view.intersectsSphere(bound)
  }
  const stamp = (m, n) => {
    m.count = n
    m.visible = n > 0
    if (n) m.instanceMatrix.needsUpdate = true
  }
  function update(x, z, occupied = null, camera) {
    finish?.update(x, z, camera?.position.y > 21)
    const moved = prev !== occupied || abs(x - lastX) + abs(z - lastZ) > 0.66
    if (camera) {
      if (
        !moved &&
        abs(camera.fov - zoom) < 0.3 &&
        abs(camera.quaternion.dot(rotation)) > 0.99991 &&
        camera.position.distanceToSquared(eye) < 0.16
      )
        return
      camera.updateMatrixWorld()
      view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
      rotation.copy(camera.quaternion)
      eye.copy(camera.position)
      zoom = camera.fov
      bound.radius = Math.max(4.25, eye.y * 0.078)
    } else {
      if (!moved) return
      eye.set(x, 1.8, z)
    }
    prev = occupied
    lastX = x
    lastZ = z
    meshes.reset()
    let inRange = 0,
      n = 0
    const maxDistance2 = (camera && eye.y > 24 ? 246 : 145) ** 2
    for (let i = 0; i < lots.length; i++) {
      const [X, Z, a] = lots[i]
      if ((X - x) ** 2 + (Z - z) ** 2 > maxDistance2 || (camera && !inFrame(X, Z, 0.08))) continue
      mat.makeRotationY(-a).setPosition(X, 0, Z)
      lines.setMatrixAt(n++, mat)
    }
    stamp(lines, n)
    for (const r of cars) {
      if (r === occupied) continue
      const dist2 = (r.x - x) ** 2 + (r.z - z) ** 2
      if (dist2 > maxDistance2) continue
      if (inEastLawn(r.x, r.z))
        mat.makeRotationFromEuler(
          slope.set(hillGrade(r.x, r.z, r.angle, 2.6), -r.angle, hillGrade(r.x, r.z, r.angle + PI / 2, 1.65))
        )
      else mat.makeRotationY(-r.angle)
      mat.setPosition(r.x, 0.078 + r.alt, r.z)
      if (dist2 < 65 ** 2) meshes.shadow(r, mat)
      if (camera && !inFrame(r.x, r.z, r.alt + 0.8)) continue
      const cameraDist2 = (r.x - eye.x) ** 2 + (r.z - eye.z) ** 2 + (r.alt + 0.8 - eye.y) ** 2
      meshes.place(r, mat, cameraDist2)
      if (cameraDist2 < 105 ** 2) {
        mat.scale({ x: r.halfWidth * 2.87, y: 1, z: r.halfLength * 2.41 })
        mat.elements[13] += 0.006
        shade.setMatrixAt(inRange++, mat)
      }
    }
    stamp(shade, inRange)
    meshes.finish()
  }
  // Route planning checks hundreds of poses synchronously. Index parked
  // vehicles in padded cells; keep the exact oriented-box test for candidates.
  const byCell = new Map(),
    empty = []
  function reindex() {
    byCell.clear()
    for (const v of cars) {
      for (let i = Math.floor((v.x - 5) / 24); i <= Math.floor((v.x + 5) / 24); i++)
        for (let j = Math.floor((v.z - 5) / 24); j <= Math.floor((v.z + 5) / 24); j++) {
          const k = i * 10000 + j
          if (!byCell.has(k)) byCell.set(k, [])
          byCell.get(k).push(v)
        }
    }
  }
  reindex()
  solid.parkingChanged = reindex
  function hit(x, z, r = 0.3, occupied = null, alt = 0) {
    const limit = 2.8 + r
    const nearby = limit <= 5 ? byCell.get(Math.floor(x / 24) * 10000 + Math.floor(z / 24)) || empty : cars
    for (let i = 0; i < nearby.length; i++) {
      const v = nearby[i],
        dx = x - v.x
      if (abs(dx) > limit || v === occupied) continue
      const dz = z - v.z
      if (abs(dz) > limit || abs(v.alt - alt) > 2.08) continue
      const c = cos(v.angle),
        s = sin(v.angle)
      const u = Math.max(0, abs(dx * c + dz * s) - v.halfWidth + 0.08),
        w = Math.max(0, abs(-dx * s + dz * c) - v.halfLength + 0.11)
      if (u * u + w * w < (r + 0.07) ** 2) return true
    }
    return false
  }
  return { cars, lots, model: meshes.model, update, hit }
}
