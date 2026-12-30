import * as T from 'three'
import { specs } from '../shared/vehicleSpecs.js'
import { clamp } from '../shared/math.js'
import { canvasTex } from '../geometry.js'
import { studentFace } from './studentFace.js'
import { parts, cabin } from './commuterModel.js'
import { dynamicPaint, cabinPaint } from './commuterMaterials.js'
const { PI, sin, cos, min } = Math
export function createCommuterView(scene, d, cars) {
  const heads = studentFace(scene),
    range = { value: 13 },
    lining = cabinPaint(scene, range)
  const batches = [],
    driveLight = { value: 0 }
  const mat = new T.Matrix4(),
    proj = new T.Matrix4(),
    view = new T.Frustum()
  const sphere = new T.Sphere(new T.Vector3(), 3.5),
    color = new T.Color(),
    size = new T.Vector3()
  function add(geometry, material, n, name) {
    const mesh = new T.InstancedMesh(geometry, material, n)
    mesh.name = name
    mesh.layers.set(1)
    mesh.visible = false
    mesh.count = 0
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
    mesh.updateMatrixWorld(true)
    batches.push(mesh)
    return mesh
  }
  let coating
  for (const spec of specs) {
    const group = cars.filter((c) => c.type === spec.id)
    if (!group.length) continue
    const levels = []
    for (let i = 0; i < 3; i++) {
      const src = scene.getObjectByName(spec.name + ' · 停放 L' + i)
      if (!src) continue
      coating ??= dynamicPaint(src.material, driveLight)
      const geo = parts(src, spec, i)
      for (const name of ['livery', 'runningGear'])
        geo.setAttribute(
          name,
          new T.InstancedBufferAttribute(new Float32Array(group.length * 4), 4).setUsage(T.DynamicDrawUsage)
        )
      const mesh = add(geo, coating, group.length, '校园车流 · ' + spec.name + ' L' + i)
      mesh.receiveShadow = true
      levels.push(mesh)
      if (i === 0) {
        const occupants = add(
          cabin(geo, spec, heads),
          lining,
          group.length,
          '校园车流 · ' + spec.name + ' 前排'
        )
        occupants.instanceMatrix = mesh.instanceMatrix
        occupants.renderOrder = 1
        occupants.receiveShadow = true
        mesh.occupants = occupants
      }
    }
    // Rear-view mirrors reference the same LOD buffers as the main pass.
    for (const c of group) c.levels = levels
  }
  const base = scene.getObjectByName('车底接触影')
  const shade = base && add(base.geometry, base.material, cars.length, '校园车流 · 接触影')
  const flare = canvasTex(64, 64, (g) => {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    for (const [t, a] of [
      [0, 0.92],
      [0.12, 0.64],
      [0.29, 0.32],
      [0.64, 0.083],
      [1, 0],
    ])
      grad.addColorStop(t, 'rgba(255,255,255,' + a + ')')
    g.fillStyle = grad
    g.fillRect(0, 0, 64, 64)
  })
  const lights = add(
    new T.PlaneGeometry(1, 1).rotateX(-PI / 2),
    new T.MeshBasicMaterial({
      map: flare,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      fog: false,
      toneMapped: false,
    }),
    cars.length * 4,
    '校园车流 · 湿路车灯'
  )
  function pool(c, side, z, w, l, power, head) {
    const i = lights.count++
    mat.makeRotationY(-c.angle).scale(size.set(w, 1, l))
    mat.setPosition(c.x + c.cs * side - c.sn * z, 0.097, c.z + c.sn * side + c.cs * z)
    lights.setMatrixAt(i, mat)
    if (!head && side * c.flash > 0) color.setRGB(1, 0.27, 0.012)
    else if (head) color.setRGB(0.69, 0.811, 1)
    else color.setRGB(1, 0.042, 0.009)
    lights.setColorAt(i, color.multiplyScalar(power))
  }
  return (st, economy, camera) => {
    if (!camera) return
    range.value = economy ? 8 : 13
    const night = d.weather.midnight.value,
      rain = d.weather.rain.value
    const light = (driveLight.value = min(1, night + (st.weather === 3 ? 0.48 : st.weather ? 0.31 : 0)))
    camera.updateMatrixWorld()
    view.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    const { x, y, z } = camera.position,
      maxRange = y > 32 ? (economy ? 220 : 340) : economy ? 119 : 174
    for (const m of batches) m.count = 0
    for (const c of cars) {
      const d2 = (c.x - x) ** 2 + (c.z - z) ** 2 + (y - 1) ** 2
      if (c.hidden || d2 > maxRange ** 2) continue
      sphere.center.set(c.x, 1, c.z)
      if (!view.intersectsSphere(sphere)) continue
      const batch = c.levels[d2 < (economy ? 8 : 13) ** 2 ? 0 : d2 < (economy ? 29 : 40) ** 2 ? 1 : 2]
      if (!batch) continue
      mat.makeRotationY(-c.angle).setPosition(c.x, 0.078, c.z)
      const n = batch.count++,
        attrs = batch.geometry.attributes
      batch.setMatrixAt(n, mat)
      if (batch.occupants) batch.occupants.count = batch.count
      color.setHex(c.paint)
      attrs.livery.setXYZW(n, color.r, color.g, color.b, c.serial)
      attrs.runningGear.setXYZW(
        n,
        sin(c.spin),
        cos(c.spin),
        clamp(Math.atan(c.spec.wb * c.k), -0.54, 0.54),
        +c.braking + 3 * c.flash
      )
      if (shade && d2 < 108 ** 2) {
        mat.scale(size.set(c.halfWidth * 2.87, 1, c.halfLength * 2.41))
        mat.elements[13] += 0.006
        shade.setMatrixAt(shade.count++, mat)
      }
      if (d2 < 77 ** 2 && light > 0.05)
        for (const side of [-0.65, 0.65]) {
          const wet = min(1, rain + 0.062)
          pool(c, side, -4.28, 3.4, 8.1, light * (0.088 + 0.22 * wet), true)
          if (c.braking || rain > 0.05)
            pool(
              c,
              side,
              c.halfLength + 0.72,
              1.72,
              3.21 + 0.76 * rain,
              (c.braking ? 0.38 : side * c.flash > 0 ? 0.24 : 0.074) * wet,
              false
            )
        }
    }
    // Preload instance buffers using the small, covered startup render.
    // No live traffic position changes; counts reset on the next update.
    if (st.warmTraffic)
      for (const m of batches) {
        if (m.count || m === shade || m === lights) continue
        m.count = 1
        m.setMatrixAt(0, mat.makeTranslation(st.x, -25, st.z))
      }
    for (const m of batches) {
      m.visible = m.count > 0
      if (!m.visible) continue
      m.instanceMatrix.needsUpdate = true
      if (m.instanceColor) m.instanceColor.needsUpdate = true
      if (m.material === coating) {
        m.geometry.attributes.livery.needsUpdate = true
        m.geometry.attributes.runningGear.needsUpdate = true
      }
    }
  }
}
