import * as T from 'three'
import { canvasTex, staticExterior } from '../geometry.js'
import { shuttleTyreRadius as tyre } from '../shared/vehicleSpecs.js'
import { coach, windows, wheels, hubs, front, rear } from './shuttleModel.js'
import { studentFace } from './studentFace.js'
const { min } = Math
// Bake each LOD once. Shared primitives only live while the mesh is built.
// Labels, opaque surfaces and light emitters share one draw call per LOD.
function livery() {
  return canvasTex(1024, 640, (g, w, h) => {
    g.fillStyle = '#fff'
    g.fillRect(0, 0, w, h)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    function line(y, bg, ink, font, label) {
      g.fillStyle = bg
      g.fillRect(0, y, 880, 116)
      g.font = 'bold ' + font + 'px "PingFang SC","Microsoft Yahei",sans-serif'
      g.fillStyle = ink
      g.fillText(label, 440, y + 60, 841)
    }
    line(0, '#112824', '#fdc457', 98, '东环 · 校园接驳')
    line(512, '#112824', '#fdc457', 98, '西环 · 校园接驳')
    line(128, '#007771', '#fff', 85, '广 工   •   校 园 接 驳')
    line(256, '#f4f9f6', '#01716a', 99, 'G D U T')
    line(384, '#155f4c', '#fff', 104, '校 内 通 行')
  })
}
export function createShuttleView(scene, data, count) {
  const midnight = data.weather.midnight
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    map: livery(),
    roughness: 0.52,
    metalness: 0.11,
  })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.shuttleNight = midnight
    shader.vertexShader =
      'attribute vec2 busState; varying vec2 vBusState;\n' +
      shader.vertexShader.replace(
        '#include <uv_vertex>',
        `
    #include <uv_vertex>
    vBusState=busState;
    if(vMapUv.y>.81&&vMapUv.x<.87)vMapUv.y-=.8*busState.y;`
      )
    shader.vertexShader = shader.vertexShader.replace(
      '#include <color_vertex>',
      `
    #include <color_vertex>
    if(busState.y>.5&&abs(color.g-.1845)<.001&&color.r<.001&&abs(color.b-.1651)<.001)vColor.rgb=vec3(.02029,.0999,.3712);`
    )
    shader.fragmentShader =
      'varying vec2 vBusState; uniform float shuttleNight;\n' +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
    #include <emissivemap_fragment>
    float headlight=step(.971,vMapUv.x);
    float light=step(.941,vMapUv.x);
    totalEmissiveRadiance+=diffuseColor.rgb*light*(.36+shuttleNight*(1.72+.98*headlight));
    totalEmissiveRadiance+=diffuseColor.rgb*(light-headlight)*1.96*vBusState.x;
    totalEmissiveRadiance+=diffuseColor.rgb*shuttleNight*(.06+.43*step(.31,abs(vMapUv.y-.5)));`
      )
  }
  const tint = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
  })
  const group = []
  function batch(name, geometry, mat = material, n = count) {
    if (mat === material)
      geometry.setAttribute(
        'busState',
        new T.InstancedBufferAttribute(new Float32Array(2 * n), 2).setUsage(T.DynamicDrawUsage)
      )
    const mesh = new T.InstancedMesh(geometry, mat, n)
    mesh.name = '校内接驳 · ' + name
    mesh.visible = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.receiveShadow = mat === material
    mesh.layers.set(1)
    scene.add(mesh)
    mesh.updateMatrixWorld(true)
    group.push(mesh)
    return mesh
  }
  const near = batch('乘客与车体', coach(true, studentFace(scene)))
  const far = batch('远景', coach(false, []))
  const glass = batch('前风挡与阴影', windows(), tint)
  const wheel = batch('车轮', wheels(), material, count * 4)
  const m = new T.Matrix4(),
    w = new T.Matrix4(),
    euler = new T.Euler(0, 0, 0, 'YXZ')
  let night = -1
  return (buses, st, economy) => {
    if (night !== midnight.value) {
      night = midnight.value
      const {
        userData: { beam },
        attributes: { color },
      } = glass.geometry
      for (let i = 3; i < beam.length; i += 4)
        color.array[color.array.length - beam.length + i] = beam[i] * min(1, night * 2.1)
      color.needsUpdate = true
    }
    for (const mesh of group) mesh.count = 0
    for (const bus of buses) {
      const d2 = staticExterior ? 0 : (st.x - bus.x) ** 2 + (st.z - bus.z) ** 2 + (st.alt || 0) ** 2
      if (d2 > (economy ? 110 ** 2 : 163 ** 2)) continue
      const fine = d2 < (economy ? 22 ** 2 : 37 ** 2)
      const body = fine ? near : far
      m.makeRotationY(-bus.angle).setPosition(bus.x, 0.066, bus.z)
      body.geometry.attributes.busState.setXY(body.count, +!!bus.braking, +bus.west)
      body.setMatrixAt(body.count++, m)
      if (d2 < 88 ** 2) glass.setMatrixAt(glass.count++, m)
      if (fine)
        for (const x of [-hubs, hubs])
          for (const z of [front, rear]) {
            w.makeRotationFromEuler(euler.set(bus.spin, z < 0 ? -bus.steer : 0, 0)).setPosition(x, tyre, z)
            wheel.setMatrixAt(wheel.count++, w.premultiply(m))
          }
    }
    for (const mesh of group) {
      mesh.visible = mesh.count > 0
      if (!mesh.visible) continue
      mesh.computeBoundingSphere()
      mesh.instanceMatrix.needsUpdate = true
      if (mesh === near || mesh === far) mesh.geometry.attributes.busState.needsUpdate = true
    }
  }
}
