import * as T from 'three'
import { deckY } from './shared/math.js'

const { PI, sin, cos, tan, atan, abs, min, max, round } = Math
const tanH = 1.074,
  aspect = 3.6,
  tanV = tanH / aspect
const eye = [1.51, 1.205, 1.344, 1.205, 1.625, 1.217]
const mirrorOffset = [0.236, 0.348, 0.33, 0.298, 0.196, 0.324]

// Build a single bevelled shell, socket, tinted glass and dipped-beam tab.
// Distances here are in units of mirror width. The finished assembly is
// scaled at the 66° cockpit camera, independently of the world lens.
function housing(type) {
  const old = type === 0 || type === 4,
    thin = type === 1 || type === 3
  const edge = old ? 0.017 : thin ? 0.008 : 0.012
  const h = old ? 0.141 : thin ? 0.126 : 0.133
  const roundness = old ? 0.043 : thin ? 0.066 : 0.055
  const pos = [],
    uv = [],
    tone = [],
    idx = []
  function add(x, y, z, r, g, b, glass = false) {
    pos.push(x, y, z)
    uv.push(x / (1 - 2 * edge) + 0.5, y / (2 * (h - edge)) + 0.5)
    tone.push(r, g, b, +glass)
    return pos.length / 3 - 1
  }
  function strip(a, b) {
    const len = a.length
    for (let i = 0; i < len; i++) {
      const j = (i + 1) % len
      idx.push(a[i], a[j], b[j], a[i], b[j], b[i])
    }
  }
  function loop(cx, cy, w, t, r, z, k, glass = false) {
    const points = []
    for (let j = 0; j < 4; j++)
      for (let i = 0; i <= 6; i++) {
        const a = ((j + i / 6) * PI) / 2,
          side = cos(a),
          up = sin(a)
        const x = (j === 0 || j === 3 ? w - r : r - w) + r * side
        const y = (j < 2 ? t - r : r - t) + r * up
        const sx = x * (1 - (old ? 0.054 : 0.105) * y)
        const v = k * (0.78 + 0.32 * up + 0.074 * side)
        points.push(add(cx + sx, cy + y, z, 0.91 * v, v, 1.11 * v, glass))
      }
    return points
  }
  function cap(L) {
    for (let i = 1; i < L.length - 1; i++) idx.push(L[0], L[i], L[i + 1])
  }
  function mount(cx, cy, w, t, r, z) {
    const a = loop(cx, cy, w, t, r, z, 0.007)
    const b = loop(cx, cy, w - 0.005, t - 0.004, r - 0.003, z + 0.006, 0.047)
    const c = loop(cx, cy, w - 0.01, t - 0.008, r - 0.006, z + 0.007, 0.013)
    strip(a, b)
    strip(b, c)
    cap(c)
  }
  mount(0.048, h + 0.145, 0.09, 0.119, 0.057, -0.063)
  mount(0.019, h + 0.052, 0.036, 0.105, 0.03, -0.046)
  if (!thin) mount(0.035, -h - 0.005, 0.046, 0.016, 0.012, -0.034)
  let prev
  for (const [d, z, k] of [
    [0.003, -0.039, 0.018],
    [0, -0.013, 0.008],
    [0.003, -0.005, 0.087],
    [edge * 0.63, 0, 0.017],
    [edge * 0.87, 0, 0.007],
    [edge, -0.002, 0.086],
  ]) {
    const path = loop(0, 0, 0.5 - d, h - d, roundness - d, z, k)
    if (prev) strip(prev, path)
    prev = path
  }
  cap(loop(0, 0, 0.5 - edge, h - edge, roundness - edge, -0.002, 0.04, true))
  if (!old) {
    const led = loop(0.348, -h + edge * 0.53, 0.009, 0.0028, 0.0026, 0.002, 0)
    for (const i of led) {
      tone[4 * i] = 0.08
      tone[4 * i + 1] = 0.69
      tone[4 * i + 2] = 0.41
    }
    cap(led)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('trim', new T.Float32BufferAttribute(tone, 4))
  g.setIndex(idx)
  return { g, h, ratio: (1 - 2 * edge) / (2 * (h - edge)) }
}
const vertexShader = `
 attribute vec4 trim;
 varying vec4 finish;
 varying vec2 st;
 void main(){
  st=uv;
  finish=trim;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const fragmentShader = `
 varying vec4 finish;
 varying vec2 st;
 uniform sampler2D picture,depth;
 uniform vec4 drift; // displacement in captured right, up and depth axes; far clip
 uniform vec4 heading; // sin/cos yaw delta, sin/cos current depression
 uniform vec4 lens; // tilt at capture, display tanX, tanY
 uniform float night;
 const vec2 focal=vec2(${(-0.5 / tanH).toFixed(8)},${(0.5 / tanV).toFixed(8)});
 const float nearPlane=1.44;
 vec2 projectRay(vec3 p){
  return .5+focal*(p.xy/max(.001,p.z));
 }
 void main(){
  if(finish.a<.5){
   gl_FragColor=vec4(finish.rgb,1.);
   #include <colorspace_fragment>
   return;
  }
  vec2 point=st*2.-1.;
  // A very slight convex edge, with a level central horizon.
  vec2 uv=point*lens.zw*(.953+.047*dot(point,point*vec2(1.,.22)));
  float vy=uv.y*heading.w-heading.z;
  float vz=heading.w+uv.y*heading.z;
  float x=uv.x*heading.y-vz*heading.x;
  float z=vz*heading.y+uv.x*heading.x;
  vec3 ray=vec3(x,vy*lens.y+z*lens.x,z*lens.y-vy*lens.x);
  // Reproject the last capture at display frequency. Clamp translation
  // near object boundaries; orientation remains exact between captures.
  vec2 base=projectRay(ray);
  float raw=texture2D(depth,base).x;
  float d=nearPlane*drift.w/max(.001,drift.w-raw*(drift.w-nearPlane));
  vec2 refined=projectRay(drift.xyz+ray*max(2.,d-drift.z)/max(ray.z,.001));
  vec2 p=base+clamp(refined-base,vec2(-.047),vec2(.047))*.88;
  vec3 radiance=texture2D(picture,clamp(p,.002,.998)).rgb;
  float q=dot(radiance,vec3(.24,.66,.10));
  vec3 rgb=radiance*vec3(.89,.969,1.)*(1.15+.08*night)/(1.+.45*q);
  rgb+=vec3(.005,.009,.012)+sqrt(max(radiance,vec3(0.)))*.044;
  float rim=max(abs(point.x),abs(point.y));
  rgb*=1.-.17*smoothstep(.72,1.,rim);
  // Shallow silhouettes of the rear pillars and the lip of the back shelf.
  float pillar=smoothstep(.888,.926,abs(point.x)+.039*point.y);
  float sill=1.-smoothstep(-.945,-.882,point.y-.13*point.x*point.x);
  rgb=mix(rgb,vec3(.008,.013,.017),.91*max(pillar,sill));
  rgb+=vec3(.033,.046,.056)*smoothstep(.5,1.,point.y)*(.76-.57*night);
  gl_FragColor=vec4(rgb,1.);
  #include <colorspace_fragment>
 }`

// The main fleet's buffers contain only vehicles in front of the driver.
// Use the same shared lower-LOD vertex data with our own livery/instance
// streams. No second fleet.update(), cache invalidation or front-view copies.
function proxy(o, attributes, title, capacity = o.instanceMatrix.count) {
  if (typeof attributes === 'string') attributes = [attributes]
  const source = o.geometry,
    n = capacity,
    g = new T.BufferGeometry()
  g.setIndex(source.index)
  for (const k in source.attributes) if (!attributes.includes(k)) g.setAttribute(k, source.attributes[k])
  for (const k of attributes) {
    const size = source.attributes[k].itemSize
    g.setAttribute(
      k,
      new T.InstancedBufferAttribute(new Float32Array(n * size), size).setUsage(T.DynamicDrawUsage)
    )
  }
  const m = new T.InstancedMesh(g, o.material, n)
  m.layers.mask = o.layers.mask
  m.name = title
  m.count = 0
  m.frustumCulled = false
  m.receiveShadow = o.receiveShadow
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.userData.mirrorAttributes = attributes
  return m
}
function flush(list, m) {
  if (!m?.count) return
  m.instanceMatrix.needsUpdate = true
  if (m.instanceColor) m.instanceColor.needsUpdate = true
  for (const k of m.userData.mirrorAttributes) m.geometry.attributes[k].needsUpdate = true
  list.push(m)
}
function vehicles(world, fleet) {
  const src = world.children.filter((o) => o.isInstancedMesh && o.name.endsWith(' · 停放 L1'))
  const batches = [],
    paint = new T.Color(),
    matrix = new T.Matrix4(),
    sphere = new T.Sphere(new T.Vector3(), 3.5)
  for (const o of src) {
    const far = world.children.find((p) => p.name === o.name.slice(0, -1) + '2')
    const title = '镜中车辆 · ' + o.name.split(' · ')[0]
    batches.push(proxy(o, 'livery', title), proxy(far || o, 'livery', title))
  }
  const cast = world.children.find((o) => o.name === '车底接触影')
  const shade = cast && new T.InstancedMesh(cast.geometry, cast.material, cast.instanceMatrix.count)
  if (shade) {
    shade.frustumCulled = false
    shade.count = 0
    shade.name = '镜中车底投影'
  }
  return function fill(list, st, view, far) {
    if (!fleet || !src.length) return
    for (const o of batches) o.count = 0
    if (shade) shade.count = 0
    for (const r of fleet.cars) {
      if (r === st.vehicle) continue
      const d2 = (r.x - st.x) ** 2 + (r.z - st.z) ** 2
      if (d2 > (far + 4) ** 2) continue
      sphere.center.set(r.x, r.alt + 0.8, r.z)
      if (!view.intersectsSphere(sphere)) continue
      const m = batches[r.type * 2 + +(d2 > 25 ** 2)]
      if (!m) continue
      const i = m.count++
      matrix.makeRotationY(-r.angle).setPosition(r.x, 0.078 + r.alt, r.z)
      m.setMatrixAt(i, matrix)
      paint.setHex(r.paint)
      m.geometry.attributes.livery.setXYZW(i, paint.r, paint.g, paint.b, r.serial)
      if (shade) {
        matrix.scale({ x: r.halfWidth * 2.87, y: 1, z: r.halfLength * 2.41 })
        matrix.elements[13] += 0.006
        shade.setMatrixAt(shade.count++, matrix)
      }
    }
    for (const m of batches)
      if (m.count) {
        m.geometry.attributes.livery.needsUpdate = m.instanceMatrix.needsUpdate = true
        list.push(m)
      }
    if (shade?.count) {
      shade.instanceMatrix.needsUpdate = true
      list.push(shade)
    }
  }
}

const skip =
  /^(井盖与雨箅|盲道|夜间灯晕|团结湖水纹|刻度|夜间窗光|树池|栏杆|门厅|单车|共享单车|团结湖 · |湖岸 · |校道导向|校园行人|楼顶|工学馆 · 管束|行道树 · (树池|树根|枝干))/
const trim = /^(挑廊|绿篱|路灯|校园停车位)| \/ (metal|shrub|lamp)$/
function mirrorPass(world, fleet) {
  const scene = new T.Scene()
  scene.name = '驾驶室 · 镜中视野'
  scene.matrixWorldAutoUpdate = false
  const view = new T.Frustum(),
    vp = new T.Matrix4()
  const fill = vehicles(world, fleet),
    dynamic = actors(world)
  const core = [],
    fixed = [],
    moving = []
  const parked = world.children.find((o) => o.isGroup && o.getObjectByName('FL'))
  const gate = new T.Sphere(new T.Vector3(), 3.8)
  world.traverse((o) => {
    if (o.isLight || o.name === '天穹与层云') {
      core.push(o)
      return
    }
    if (!o.isMesh || o.isReflector || o.isSkinnedMesh || !o.geometry.attributes.position || skip.test(o.name))
      return
    if (o.isInstancedMesh) {
      if (/^(行道树 · (叶丛|棕榈))/.test(o.name)) moving.push(o)
      return
    }
    // Omit animated figures, airborne effects, close-up accessories, and
    // interactive objects. Their frustum and animation state belong to the
    // primary view. Read the immutable campus surfaces directly.
    if (
      o.parent !== world &&
      !/^(大学城体育及文化区|南门|图书馆|Library|教学|工学馆近景|行政楼|综合楼)/.test(o.parent?.name)
    )
      return
    if (o.material?.colorWrite === false || o.geometry.isInstancedBufferGeometry) return
    const g = o.geometry
    if (!g.boundingSphere) g.computeBoundingSphere()
    const b = g.boundingBox?.clone().applyMatrix4(o.matrixWorld)
    const r = b ? null : g.boundingSphere.clone().applyMatrix4(o.matrixWorld)
    fixed.push([o, b, r, trim.test(o.name)])
  })

  // This is a transient draw list, not another owning scene graph.
  // Keep each object's original parent, world transform and material.
  function prepare(st, cam, small) {
    const list = scene.children
    list.length = 0
    list.push(...core)
    scene.environment = world.environment
    scene.environmentIntensity = world.environmentIntensity
    scene.environmentRotation.copy(world.environmentRotation)
    scene.backgroundRotation.copy(world.backgroundRotation)
    scene.fog ??= world.fog.clone()
    scene.fog.color.copy(world.fog.color)
    scene.fog.density = (st.weather ? 1.29 : 1.03) / cam.far
    view.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse))
    for (let i = 0; i < fixed.length; i++) {
      const [o, b, r, decor] = fixed[i]
      if (!o.visible || !o.parent.visible || (small && decor)) continue
      if (o.parent?.name === '工学馆近景' && cam.position.x + cam.far < 63) continue
      if (b ? view.intersectsBox(b) : view.intersectsSphere(r)) list.push(o)
    }
    for (const o of moving) if (o.visible && o.parent.visible) list.push(o)
    if (!st.vehicle.base && parked?.visible) {
      gate.center.copy(parked.position)
      if (view.intersectsSphere(gate)) list.push(parked)
    }
    fill(list, st, view, cam.far)
    scene.userData.busy = dynamic(list, st, view, cam.far, small)
    return scene
  }
  return prepare
}

function rendererPass(renderer) {
  const viewport = new T.Vector4(),
    scissor = new T.Vector4(),
    stats = {}
  return function capture(scene, rear, target) {
    const shadow = renderer.shadowMap,
      auto = shadow.autoUpdate,
      requested = shadow.needsUpdate
    const saved = renderer.getRenderTarget(),
      face = renderer.getActiveCubeFace(),
      level = renderer.getActiveMipmapLevel()
    const clear = renderer.autoClear,
      scissorTest = renderer.getScissorTest(),
      xr = renderer.xr.enabled
    const counts = renderer.info.render
    Object.assign(stats, counts)
    renderer.getViewport(viewport)
    renderer.getScissor(scissor)
    try {
      counts.frame += 0x10000000
      shadow.autoUpdate = false
      shadow.needsUpdate = false
      renderer.xr.enabled = false
      renderer.setRenderTarget(target)
      renderer.autoClear = true
      renderer.render(scene, rear)
    } finally {
      scene.children.length = 0
      renderer.autoClear = clear
      renderer.xr.enabled = xr
      shadow.autoUpdate = auto
      shadow.needsUpdate = requested
      renderer.setRenderTarget(saved, face, level)
      if (!saved) {
        renderer.setViewport(viewport)
        renderer.setScissor(scissor)
        renderer.setScissorTest(scissorTest)
      }
      Object.assign(counts, stats)
    }
  }
}

// Keep the glass in the gap between the existing HUD groups, including
// iOS landscape insets. Sample layout only on a resize or a HUD change.
function mirrorLayout(handheld) {
  const hud = document.getElementById('hud'),
    address = document.getElementById('address')
  const bar = document.querySelector('#top .actions'),
    nav = document.getElementById('nav')
  let dirty = true,
    w = 0,
    h = 0,
    seen = false,
    active,
    oldType
  const toast = document.getElementById('toast')
  const observer =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          dirty = true
        })
      : null
  for (const el of [hud, address, bar, nav]) if (el) observer?.observe(el)
  return function measure(type) {
    const show = !!nav && !nav.hidden && !hud?.hidden
    if (!dirty && w === innerWidth && h === innerHeight && show === seen && type === oldType) return active
    w = innerWidth
    h = innerHeight
    dirty = false
    seen = show
    oldType = type
    const prior = active
    active = null
    if (w < 656 || w / h < 1.32 || h < 326) return null
    const top = min(38, h * 0.034)
    const bottom = toast?.getBoundingClientRect().top
    const targetY = min(
      h * 0.168,
      handheld ? 62 : Math.min(46, 0.0245 * w) + 80,
      bottom > 0 ? bottom - 5 : Infinity
    )
    const full = type === 0 || type === 4
    const height = full ? 0.336 : type === 1 || type === 3 ? 0.287 : 0.323
    const preferred = min((targetY - top) / height, h * 0.429, w * 0.266, 396)
    const minimum = max(121, min(175, 0.25 * h))
    let left = address?.getBoundingClientRect().right || 0.23 * w
    let right = bar?.getBoundingClientRect().left || 0.79 * w
    if (show) {
      const panel = nav.getBoundingClientRect()
      if (panel.top < targetY + 5 && panel.bottom > 0) left = max(left, panel.right)
    }
    left += 12
    right -= 12
    const width = min(preferred, right - left, 2 * (right - w * 0.449), 2 * (w * 0.7 - left))
    if (width < minimum) return null
    const cx = max(left + width * 0.5, min(right - width * 0.5, w * 0.54))
    active =
      prior && prior.cx === cx && prior.width === width && prior.w === w && prior.h === h
        ? prior
        : { cx, top, width, w, h }
    return active
  }
}

export function cabinMirror(renderer, scene, cab, camera, fleet) {
  const handheld = matchMedia('(pointer:coarse)').matches
  const mirror = new T.PerspectiveCamera((2 * atan(tanV) * 180) / PI, aspect, 1.44, 98)
  mirror.name = '驾驶室后视镜相机'
  mirror.layers.enable(1)
  let prepare,
    material,
    glass,
    target,
    vehicle,
    layout,
    measure,
    previousSky = -1
  const capture = rendererPass(renderer),
    frames = []
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    failed = false
    reset()
  })
  const at = new T.Vector3(),
    eyeNow = new T.Vector3()
  let age = Infinity,
    yaw = 0,
    tilt = 0,
    failed = false,
    busy = false
  function reset() {
    if (glass) glass.visible = false
    vehicle = null
    age = Infinity
  }
  function mount(type, slot) {
    const shell = (frames[type] ??= housing(type))
    if (!material) {
      material = new T.ShaderMaterial({
        vertexShader,
        fragmentShader,
        toneMapped: false,
        uniforms: {
          picture: { value: null },
          depth: { value: null },
          drift: { value: new T.Vector4() },
          heading: { value: new T.Vector4() },
          lens: { value: new T.Vector4() },
          night: { value: 0 },
        },
      })
      glass = new T.Mesh(shell.g, material)
      glass.name = '驾驶室 · 防眩后视镜'
      glass.visible = false
      glass.frustumCulled = false
      glass.renderOrder = 5
      cab.add(glass)
    }
    const distance = 0.574,
      metre = (2 * distance * tan((33 * PI) / 180)) / slot.h
    glass.geometry = shell.g
    glass.position.set(
      (slot.cx - 0.5 * slot.w) * metre,
      (0.5 * slot.h - slot.top - shell.h * slot.width) * metre,
      -distance
    )
    glass.rotation.set(0.017, -0.041, -0.004)
    glass.scale.setScalar(slot.width * metre)
    glass.updateMatrixWorld(true)
    layout = slot
    const f = type === 0 || type === 4 ? 0.712 : type === 1 ? 0.784 : 0.747
    material.uniforms.lens.value.set(0, 1, f, f / shell.ratio)
    age = Infinity
  }
  function update(st, dt, economy = false, pressure = 0, qual = 'auto', lens = null) {
    const { vehicle: car, angle, x, z, speed, alt = 0, chassis } = st
    if (
      st.cam !== 1 ||
      st.walking ||
      st.flight ||
      st.room ||
      lens ||
      !car ||
      failed ||
      camera.aspect < 1.32 ||
      qual === 'low' ||
      pressure >= 3 ||
      speed < -0.045 ||
      (chassis?.gear === -1 && speed < 0.01)
    ) {
      if (vehicle) reset()
      return
    }
    measure ??= mirrorLayout(handheld)
    const type = car.base ? 0 : car.type + 1
    const slot = measure(type)
    if (!slot) {
      if (vehicle) reset()
      return
    }
    if (!prepare) prepare = mirrorPass(scene, fleet)
    if (vehicle !== car || layout !== slot) {
      mount(type, slot)
      vehicle = car
    }
    const low = economy || pressure >= 2
    const width = low ? 160 : handheld ? 224 : qual === 'high' || qual === 'ultra' ? 432 : 324
    const height = 2 * round(width / (2 * aspect))
    const uniforms = material.uniforms
    if (!target) {
      target = new T.WebGLRenderTarget(width, height, {
        generateMipmaps: false,
        depthBuffer: true,
        stencilBuffer: false,
        depthTexture: new T.DepthTexture(width, height, T.UnsignedIntType),
      })
      target.texture.name = '驾驶室后视镜画面'
      uniforms.picture.value = target.texture
      uniforms.depth.value = target.depthTexture
    } else if (width !== target.width) {
      target.setSize(width, height)
      age = Infinity
    }
    const sx = sin(angle),
      cz = cos(angle),
      fore = mirrorOffset[type]
    const slope = alt > 0.01 && alt < 5.72 ? atan((deckY(x + sx * 1.1) - deckY(x - sx * 1.1)) / 2.2) : 0
    const aim = 0.061 + slope + (chassis?.pitch || 0) * 0.31
    eyeNow.set(
      x + sx * fore,
      0.078 + alt + eye[type] + 0.135 + fore * sin(slope) + (chassis?.heave || 0) * 0.41,
      z - cz * fore
    )
    const moving = abs(speed) > 0.12
    const sky = 4 * (st.hour || 0) + (st.weather || 0)
    age += min(0.25, max(0, dt))
    const period = low ? 0.15 : handheld ? 0.106 : qual === 'high' || qual === 'ultra' ? 0.055 : 0.083
    const delta = angle - yaw
    const due = age + 0.0001 >= period * (moving || busy ? 1 : 2.25)
    const rapid = abs(sin(delta)) > 0.108 || eyeNow.distanceToSquared(at) > 3.45
    const resetView =
      previousSky !== sky || !glass.visible || cos(delta) < 0.963 || eyeNow.distanceToSquared(at) > 25
    if (due || resetView || (rapid && age > 0.65 * period)) {
      mirror.far = low ? 57 : handheld ? 78 : qual === 'high' || qual === 'ultra' ? 117 : 92
      mirror.position.copy(eyeNow)
      mirror.rotation.set(-aim, PI - angle, 0, 'YXZ')
      mirror.updateProjectionMatrix()
      mirror.updateMatrixWorld(true)
      try {
        const outside = prepare(st, mirror, low || handheld)
        busy = outside.userData.busy
        capture(outside, mirror, target)
      } catch (error) {
        // A failed offscreen target must not take the driving view down.
        failed = true
        reset()
        console.warn('后视镜已暂时关闭', error)
        return
      }
      age = 0
      at.copy(eyeNow)
      yaw = angle
      tilt = aim
      previousSky = sky
      uniforms.lens.value.x = sin(tilt)
      uniforms.lens.value.y = cos(tilt)
    }
    const dx = eyeNow.x - at.x,
      dz = eyeNow.z - at.z,
      dy = eyeNow.y - at.y
    const right = dx * cos(yaw) + dz * sin(yaw),
      behind = -dx * sin(yaw) + dz * cos(yaw)
    uniforms.drift.value.set(
      right,
      dy * cos(tilt) + behind * sin(tilt),
      behind * cos(tilt) - dy * sin(tilt),
      mirror.far
    )
    uniforms.heading.value.set(sin(angle - yaw), cos(angle - yaw), sin(aim), cos(aim))
    uniforms.night.value = st.hour === 2 ? 1 : 0
    glass.visible = true
  }
  if (typeof __TEST__ !== 'undefined' && __TEST__)
    return {
      update,
      inspect: {
        update,
        mirror,
        cab,
        get failed() {
          return failed
        },
        get layout() {
          return layout
        },
        get glass() {
          return glass
        },
        get target() {
          return target
        },
        get uniforms() {
          return material?.uniforms
        },
      },
    }
  return { update }
}

// The forward camera is allowed to cull freely. Both rear-facing views draw
// the actual simulation positions using the same independent instance streams.
// Their passes are mutually exclusive; park/ride/walk never run extra physics.
const layers = new WeakMap()
function actors(world) {
  if (layers.has(world)) return layers.get(world)
  const get = (name) => world.children.find((o) => o.name === name)
  const models = []
  function make(source, fields, label, n) {
    if (!source) return null
    const m = proxy(source, fields, label, n)
    models.push(m)
    return m
  }
  const coach = make(get('校内接驳 · 远景'), 'busState', '镜中接驳车')
  const glass = get('校内接驳 · 前风挡与阴影')
  const lamps = world.children.filter((o) => o.name.startsWith('车辆信号 · '))
  const bodies = new Map()
  const carShade = make(get('校园车流 · 接触影'), [], '镜中车流 · 接触影')
  const skin = ['男', '女'].map((g) =>
    make(get('校园行人 · ' + g + '远景'), ['dye', 'textile'], '镜中行人 · ' + g, 12)
  )
  const shade = make(get('校园行人 · 接触阴影'), [], '镜中行人 · 接触阴影', 12)
  const bike = make(get('校园行人 · 单车'), [], '镜中行人 · 单车', 12)
  const wheel = make(get('校园行人 · 车轮'), [], '镜中行人 · 车轮', 24)
  const matrix = new T.Matrix4(),
    local = new T.Matrix4(),
    person = new T.Euler(0, 0, 0, 'YZX')
  const sphere = new T.Sphere(new T.Vector3(), 3.5),
    color = new T.Color(),
    scale = new T.Vector3()
  const white = new T.Color(0xffffff),
    near = []
  const order = (a, b) => a.d2 - b.d2
  function inView(x, y, z, view, r) {
    sphere.center.set(x, y, z)
    sphere.radius = r
    return view.intersectsSphere(sphere)
  }
  function append(list, st, view, far, small, reverse = false) {
    for (const m of models) m.count = 0
    const { x, z } = st
    let busy = false
    if (coach && st.shuttles)
      for (const bus of st.shuttles) {
        if (!inView(bus.x, 1, bus.z, view, 2.49)) continue
        matrix.makeRotationY(-bus.angle).setPosition(bus.x, 0.066, bus.z)
        coach.geometry.attributes.busState.setXY(coach.count, +!!bus.braking, +bus.west)
        coach.setMatrixAt(coach.count++, matrix)
        busy = true
      }
    if (coach?.count && glass?.visible) list.push(glass)
    // In cockpit mode the signal group contains the shuttle sockets,
    // their blink phase and wet-road flares, never our own bodywork.
    if (coach?.count) for (const signal of lamps) if (signal.visible) list.push(signal)
    if (st.commuters)
      for (const car of st.commuters) {
        const d2 = (car.x - x) ** 2 + (car.z - z) ** 2
        if (car.hidden || d2 > (far + 3) ** 2 || !inView(car.x, 0.93, car.z, view, 2.78)) continue
        const source = car.levels?.[d2 < (small ? 19 : 28) ** 2 ? 1 : 2]
        if (!source) continue
        if (!bodies.has(source)) {
          bodies.set(
            source,
            make(source, ['livery', 'runningGear'], source.name.replace('校园车流', '镜中车流'))
          )
        }
        const m = bodies.get(source),
          attrs = m.geometry.attributes,
          i = m.count++
        matrix.makeRotationY(-car.angle).setPosition(car.x, 0.078 + (car.alt || 0), car.z)
        m.setMatrixAt(i, matrix)
        color.setHex(car.paint)
        attrs.livery.setXYZW(i, color.r, color.g, color.b, car.serial)
        const turn = max(-0.54, min(0.54, atan(car.spec.wb * car.k)))
        attrs.runningGear.setXYZW(i, sin(car.spin), cos(car.spin), turn, +car.braking + 3 * (car.flash || 0))
        if (carShade) {
          matrix.scale(scale.set(car.halfWidth * 2.87, 1, car.halfLength * 2.41))
          matrix.elements[13] += 0.006
          carShade.setMatrixAt(carShade.count++, matrix)
        }
        if (d2 < 46 ** 2) busy = true
      }
    near.length = 0
    const people = st.mirrorPeople || (!reverse && st.pedestrians)
    if (people)
      for (const a of people) {
        if (a.d2 > (small ? 26 : 36) ** 2 || !inView(a.px, 0.97, a.pz, view, a.riding ? 1.46 : 1.07)) continue
        near.push(a)
      }
    // Preserve the approaching walker even at a crowded crossing. The distant
    // skins share the live bone palette, cloth and shoe colours with the game.
    const limit = small ? 7 : 12
    if (near.length > limit) near.sort(order)
    for (let i = 0; i < near.length && i < limit; i++) {
      const a = near[i],
        m = skin[+a.long]
      if (!m) continue
      const ride = a.riding,
        turn = a.activity ? 0 : min(0.12, (0.5 * a.cruise) / a.len),
        t = a.t
      const yaw = a.activity
        ? a.theta
        : a.theta +
          max(-0.48, min(0.48, a.dodge)) +
          PI *
            (T.MathUtils.smoothstep(t, 1 - turn, 1 + turn) +
              (t < turn
                ? T.MathUtils.smoothstep(t, -turn, turn) - 1
                : T.MathUtils.smoothstep(t, 2 - turn, 2 + turn)))
      const size = a.size * (a.long && !a.activity ? 0.955 : 1) * (ride || a.activity ? 1 : 0.971)
      const row = a.activity
        ? (a.mirrorRow ?? 64)
        : !ride && a.speed < 0.15
          ? 64
          : (round((a.phase * 16) / PI) % 32) + (ride ? 32 : 0)
      matrix
        .makeRotationFromEuler(person.set(0, yaw, ride ? a.lean || 0 : 0, 'YZX'))
        .scale(scale.setScalar(size))
        .setPosition(a.px, a.y ?? 0.046, a.pz)
      const j = m.count++,
        attrs = m.geometry.attributes
      m.setMatrixAt(j, matrix)
      color.setHex(a.top)
      attrs.dye.setXYZW(j, color.r, color.g, color.b, row)
      attrs.textile.setXYZW(j, a.fabric.r, a.fabric.g, a.fabric.b, a.skinTone)
      if (ride && bike && wheel) {
        bike.setMatrixAt(bike.count, matrix)
        bike.setColorAt(bike.count++, white)
        for (let s = -1; s <= 1; s += 2) {
          local.makeRotationX(a.roll || 0).setPosition(0, 0.322, 0.535 * s)
          wheel.setMatrixAt(wheel.count, local.premultiply(matrix))
          wheel.setColorAt(wheel.count++, white)
        }
      }
      if (shade) {
        matrix.elements[13] += 0.018
        shade.setMatrixAt(shade.count++, matrix)
      }
      if (!a.activity) busy = true
    }
    for (const m of models) flush(list, m)
    return busy
  }
  layers.set(world, append)
  return append
}

// Bumper camera entry point. Build a non-owning draw list instead of moving,
// hiding or rewriting any primary instance buffers. Retain the existing
// reverse-camera terrain and parked-car filtering, exposure and lens shader.
export function rearActors(renderer, world) {
  const outside = new T.Scene(),
    view = new T.Frustum(),
    vp = new T.Matrix4()
  outside.name = '倒车 · 后方视野'
  outside.matrixWorldAutoUpdate = false
  let append
  return function drawRear(st, cam) {
    append ??= actors(world)
    const list = outside.children
    outside.environment = world.environment
    outside.environmentIntensity = world.environmentIntensity
    outside.environmentRotation.copy(world.environmentRotation)
    outside.background = world.background
    outside.backgroundIntensity = world.backgroundIntensity
    outside.backgroundRotation.copy(world.backgroundRotation)
    outside.fog = world.fog
    view.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse))
    try {
      // Distant landscaping lives in a few district-wide batches. Their
      // bounding spheres can cover a road even when the bumper can only see
      // the nearest 22 metres. Keep road, trees, signs and parking geometry.
      const x = cam.position.x,
        z = cam.position.z
      for (const o of world.children) {
        if (!o.visible) continue
        if (/^(团结湖 · |湖岸 · )/.test(o.name)) continue
        if (o.name === '工学馆前庭' && (x < 11 || x > 63 || z < -435 || z > -195)) continue
        if (o.name === '工学馆近景' && x + cam.far < 63) continue
        if (st.commuters && o.name.startsWith('校园车流 · ')) continue
        if (st.mirrorPeople && o.name.startsWith('校园行人 · ')) continue
        if (st.shuttles && /^(校内接驳 · |车辆信号 · )/.test(o.name)) continue
        list.push(o)
      }
      append(list, st, view, cam.far, cam.far < 25, true)
      renderer.render(outside, cam)
    } finally {
      list.length = 0
    }
  }
}
