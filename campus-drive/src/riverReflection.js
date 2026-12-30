// A separate, reduced scene mirrors the bridge, moving ships and buildings.
// It shares their vertex/index buffers with the main view. There is no nested
// render of the sky, shadows, vehicle cabin or the campus water itself.
import * as T from 'three'
import { level } from './sysu/channels.js'
import { riverside } from './sysu/waterPass.js'
const { abs, max, min, hypot } = Math
export function riverReflection(root, fx, surface) {
  const mirror = new T.PerspectiveCamera(),
    env = new T.Scene()
  const view = new T.Matrix4(),
    aim = new T.Vector3(),
    old = new T.Vector3()
  const clearColor = new T.Color(),
    viewport = new T.Vector4(),
    scissor = new T.Vector4()
  const m = new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true, toneMapped: false })
  const night = fx.midnight,
    evening = fx.evening
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { night, evening })
    s.fragmentShader =
      'uniform float night,evening;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   float nightMix=smoothstep(.10,.97,night);
   vec3 dark=mix(vec3(.022,.031,.039),vec3(.009,.017,.025),nightMix);
   vec3 tint=mix(vec3(.28,.37,.42),vec3(.42,.32,.24),evening);
   float lit=step(.89,diffuseColor.r)*step(.79,diffuseColor.g)*step(.66,diffuseColor.b);
   outgoingLight=dark+outgoingLight*tint*(1.-.92*nightMix)+vec3(.78,.44,.22)*lit*nightMix;
   #include <opaque_fragment>
  `
      )
  }
  const geometry = [],
    waterline = 0.087
  root.traverse((o) => {
    if (!o.isMesh) return
    const boat = o.name === '船体与上层建筑',
      bridge = o.name.startsWith('海心岗特大桥'),
      urban = o.name === '校外 · 建筑立面'
    const landmark = o.name.includes('体育场') && o.geometry.attributes.color
    if (!(bridge || boat || urban || landmark)) return
    const copy = new T.Mesh(o.geometry, m)
    copy.matrixAutoUpdate = false
    env.add(copy)
    const bound = o.geometry.boundingSphere?.clone().applyMatrix4(o.matrixWorld)
    geometry.push({ src: o, copy, boat, bridge, bound })
  })
  const weight = (fx.reflected = { value: 0 })
  const data = surface.userData
  data.mirror = { updates: 0, triangles: 0, calls: 0 }
  fx.reflectionFrame = { value: view }
  fx.reflectionColor = { value: null }
  let campus,
    wasEast = false,
    target,
    last = -1000,
    snapSky = -1
  return function capture(renderer, camera, quality, force) {
    const { x, y, z } = camera.position
    const reachBridge = hypot(x + 1776, z - 113)
    const nearLake = abs(x + 395) < 790 && abs(z + 2120) < 630
    const onRiver = z > -475 && z < 1470
    const atEast = z < -2745 && !!root.visible
    const weightOld = weight.value
    weight.value = 0
    if (
      data.skip ||
      !quality ||
      y > 270 ||
      y < (atEast ? level + 0.064 : waterline + 0.013) ||
      (atEast ? !fx.bank.visible(camera) : !nearLake && !onRiver)
    )
      return
    const mobile = quality === 1
    const now = performance.now(),
      sky = night.value + 2 * evening.value
    weight.value = min(1, max(0, (270 - y) * 0.015))
    if (
      !force &&
      weightOld &&
      atEast === wasEast &&
      sky === snapSky &&
      now - last < (mobile ? 82 : 42) &&
      old.distanceToSquared(camera.position) < 5.6
    )
      return
    const res = mobile ? 288 : 544
    if (!target) {
      target = new T.WebGLRenderTarget(res, Math.floor(res * 0.625), { stencilBuffer: false })
      target.texture.name = '珠江 · 投影反射'
      fx.reflectionColor.value = target.texture
    }
    // Keep the existing allocation when the adaptive quality tier moves.
    wasEast = atEast
    last = now
    snapSky = sky
    old.copy(camera.position)
    camera.updateMatrixWorld()
    mirror.position.set(x, 2 * (atEast ? level : waterline) - y, z)
    mirror.up.set(0, 1, 0).applyQuaternion(camera.quaternion)
    mirror.up.y *= -1
    camera.getWorldDirection(aim)
    aim.y *= -1
    mirror.lookAt(aim.add(mirror.position))
    mirror.aspect = camera.aspect
    mirror.fov = camera.fov + 5
    mirror.near = 0.35
    mirror.far = atEast ? (mobile ? 282 : 397) + Math.min(135, y) : mobile ? 840 : 1250
    mirror.updateProjectionMatrix()
    mirror.updateMatrixWorld()
    view.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    if (!atEast)
      for (const { src, copy, boat, bridge, bound } of geometry) {
        let active = src.visible && src.parent.visible
        if (boat) {
          const e = src.matrixWorld.elements
          active = active && hypot(e[12] - x, e[14] - z) < (mobile ? 530 : 870)
        } else if (bridge) active = active && onRiver && reachBridge < (mobile ? 860 : 1220)
        else if (bound)
          active =
            active && hypot(bound.center.x - x, bound.center.z - z) - bound.radius < (mobile ? 380 : 710)
        copy.visible = active
        if (active) {
          copy.matrix.copy(src.matrixWorld)
          copy.matrixWorldNeedsUpdate = true
        }
      }
    const auto = renderer.autoClear,
      prior = renderer.getRenderTarget()
    const alpha = renderer.getClearAlpha(),
      test = renderer.getScissorTest()
    const count = renderer.info.render,
      calls = count.calls,
      tris = count.triangles
    renderer.getClearColor(clearColor)
    renderer.getViewport(viewport)
    renderer.getScissor(scissor)
    const shadow = renderer.shadowMap,
      dirty = shadow.needsUpdate,
      update = shadow.autoUpdate
    try {
      shadow.needsUpdate = shadow.autoUpdate = false
      renderer.setRenderTarget(target)
      renderer.setClearColor(0, 0)
      renderer.autoClear = true
      renderer.render(atEast ? (campus ??= riverside(fx, root.parent)) : env, mirror)
      data.mirror.updates++
      data.mirror.calls = count.calls - calls
      data.mirror.triangles = count.triangles - tris
    } finally {
      shadow.needsUpdate = dirty
      shadow.autoUpdate = update
      renderer.setRenderTarget(prior)
      renderer.setClearColor(clearColor, alpha)
      renderer.autoClear = auto
      if (!prior) {
        renderer.setViewport(viewport)
        renderer.setScissor(scissor)
        renderer.setScissorTest(test)
      }
    }
  }
}
