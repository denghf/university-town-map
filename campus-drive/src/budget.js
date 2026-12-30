import * as T from 'three'
// Partition triangle indices, keeping the original vertices, UVs and draw call.
// Also used for long narrow meshes whose bounding sphere covers the whole map.
function partition(mesh) {
  const g = mesh.geometry,
    src = g.index,
    pt = g.attributes.position
  const cells = new Map(),
    step = 52
  for (let i = 0; i < src.count; i += 3) {
    const a = src.array[i],
      b = src.array[i + 1],
      c = src.array[i + 2]
    const x = (pt.getX(a) + pt.getX(b) + pt.getX(c)) / 3,
      z = (pt.getZ(a) + pt.getZ(b) + pt.getZ(c)) / 3
    const X = Math.floor(x / step),
      Z = Math.floor(z / step),
      id = X * 1000 + Z
    let cell = cells.get(id)
    if (!cell) {
      cell = { x: (X + 0.5) * step, z: (Z + 0.5) * step, b: [], r: 37 }
      cells.set(id, cell)
    }
    cell.b.push(a, b, c)
    for (const j of [a, b, c])
      cell.r = Math.max(cell.r, Math.abs(pt.getX(j) - cell.x), Math.abs(pt.getZ(j) - cell.z))
  }
  const blocks = [...cells.values()]
  for (const c of blocks) c.b = new src.array.constructor(c.b)
  src.setUsage(T.DynamicDrawUsage)
  return (x, z, r) => {
    let n = 0
    for (const cell of blocks) {
      const dist2 = (cell.x - x) ** 2 + (cell.z - z) ** 2
      cell.active = dist2 <= (r + cell.r + (cell.active ? 22 : 0)) ** 2
      if (!cell.active) continue
      src.array.set(cell.b, n)
      n += cell.b.length
    }
    g.setDrawRange(0, n)
    src.clearUpdateRanges()
    if (n) {
      src.addUpdateRange(0, n)
      src.needsUpdate = true
    }
  }
}
export function districts(scene, camera) {
  camera.layers.enable(1)
  const batches = []
  scene.traverse((o) => {
    if (!o.isMesh) return
    if (['标线', '路缘', '栏杆', '铺装'].includes(o.name))
      batches.push([partition(o), o.name === '铺装' ? 355 : 196])
    if (o.parent.name === '大学城体育及文化区' && !o.userData.range) o.userData.range = 375
    // Fine street and canopy accessories have a negligible footprint in the lake.
    if (
      /标线|路缘|栏杆|路灯|苗圃|树干|绿篱|树皮|门厅|树池|单车|metal/.test(o.name) ||
      o.userData.range < 165 ||
      o.parent.name === '大学城体育及文化区'
    )
      o.layers.set(1)
  })
  let X = Infinity,
    Z = Infinity,
    last
  return (x, z, mode) => {
    if (mode === last && (x - X) ** 2 + (z - Z) ** 2 < 19 * 19) return
    X = x
    Z = z
    last = mode
    for (const [update, r] of batches) update(x, z, r * mode)
  }
}
export { driveMeter, governor } from './core/performance.js'

// The original GLB has separate tread blocks, spokes and trim pieces.
// At ~7.4 cm/texel these features cannot resolve in a mobile sun shadow.
// Cast a single joined silhouette; visible geometry and paint are untouched.
export function carShadow(rig, car) {
  const parts = []
  car.traverse((o) => {
    if (o.isMesh && o.castShadow) parts.push(o)
  })
  const xyz = [],
    idx = [],
    m = new T.Matrix4(),
    p = new T.Vector3()
  function shape(g, x, y, z, axis = false) {
    m.makeRotationZ(axis ? Math.PI / 2 : 0).setPosition(x, y, z)
    const n = xyz.length / 3
    for (let j = 0; j < g.attributes.position.count; j++) {
      p.fromBufferAttribute(g.attributes.position, j).applyMatrix4(m)
      xyz.push(p.x, p.y, p.z)
    }
    for (let i of g.index.array) idx.push(n + i)
    g.dispose()
  }
  shape(new T.BoxGeometry(1.79, 0.81, 3.96), 0, 0.774, 0)
  shape(new T.BoxGeometry(1.68, 0.85, 2.7), 0, 1.53, 0.56)
  shape(new T.BoxGeometry(1.36, 0.44, 1.58), 0, 2.138, 0.48)
  for (let x of [-0.852, 0.852])
    for (let z of [-1.18, 1.18]) shape(new T.CylinderGeometry(0.393, 0.393, 0.275, 12), x, 0.405, z, true)
  shape(new T.CylinderGeometry(0.39, 0.39, 0.258, 12).rotateX(Math.PI / 2), 0, 1.13, 2.04)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setIndex(idx)
  const mesh = new T.Mesh(g, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }))
  mesh.castShadow = true
  mesh.name = '车身投影'
  mesh.layers.set(1)
  rig.add(mesh)
  return (lite) => {
    mesh.visible = lite
    for (const o of parts) o.castShadow = !lite
  }
}
