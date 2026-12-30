// Bumper camera. The reversing image replaces only the navigation pane.
// Its trajectory overlay is calculated at display frequency, independently
// of the much smaller, rate-limited camera render.
import * as T from 'three'
import { deckY } from './shared/math.js'
import { rearActors } from './cabinMirror.js'
const { abs, atan, sin, cos, max, min, tan, PI } = Math
const vertex = `
 varying vec2 screen;
 void main(){
  screen=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const fragment = `
 uniform sampler2D base,video,scale;
 uniform vec4 optics;  // tan(horizontal/2), tan(vertical/2), sin and cos of downward tilt
 uniform vec4 car;     // camera height, rear overhang, half-width, curvature
 uniform vec3 panel;   // reserved instrument width, screen bezel, pitch-dependent camera setback
 varying vec2 screen;
 vec3 feed(vec2 q){
  // Horizontal mirror: a bollard at the car's right is on the right of the display.
  vec3 rgb=texture2D(video,vec2(1.-q.x,q.y)).rgb;
  rgb=min(rgb+sqrt(max(rgb,vec3(0.)))*(.134+.071*(1.-q.y)),1.);
  vec2 uv=(2.*q-1.)*optics.xy;
  float depth=car.x/max(.001,optics.z-uv.y*optics.w);
  vec2 hit=vec2(uv.x*depth,depth*(optics.w+uv.y*optics.z)+car.y-panel.z);
  // Invert a no-slip rear axle arc. The offset rear bumper sweeps a
  // different circle to the axle. s is distance reversed at the axle.
  float k=car.w,s=hit.y-car.y,d=hit.x;
  if(abs(k)<.003){
   d-=.5*k*(hit.y*hit.y-car.y*car.y);
   s*=1.+k*hit.x;
  }else{
   float R=1./k,rad=max(.0,(R-hit.x)*(R-hit.x)+hit.y*hit.y-car.y*car.y);
   d=R-sign(k)*sqrt(rad);
   s=(atan(hit.y,(R-hit.x)*sign(k))-atan(car.y,sqrt(rad)))/abs(k);
  }
  // Widths in metres with a lower bound in screen pixels. Cross marks are
  // at half a metre, one and a half metres and three metres from the bumper.
  float halfWidth=car.z+.047;
  float dx=abs(abs(d)-halfWidth),ds=min(abs(s-.50),min(abs(s-1.50),abs(s-3.)));
  float aa=clamp(fwidth(d),.006,.15),bb=clamp(fwidth(s),.01,.24);
  float rail=dx/max(.027,aa*.79);
  float tick=ds/max(.023,bb*.67);
  float line=min(rail,abs(d)<halfWidth+.018&&(s<1.||abs(d)>halfWidth*.42)?tick:100.);
  float mask=smoothstep(.41,.48,s)*(1.-smoothstep(3.03,3.14,s))*step(depth,5.);
  vec3 color=s<.98?vec3(1.,.044,.026):s<1.99?vec3(1.,.667,.021):vec3(.081,1.,.39);
  rgb=mix(rgb,rgb*.17,mask*(1.-smoothstep(1.32,2.56,line)));
  rgb=mix(rgb,color,.92*mask*(1.-smoothstep(.47,1.51,line)));
  if(q.y>.807){
   vec4 label=texture2D(scale,vec2(q.x,(q.y-.807)/.193));
   rgb=mix(rgb,label.rgb,label.a);
  }
  return rgb;
 }
 void main(){
  vec2 q=vec2((screen.x-panel.x)/(1.-panel.x),screen.y);
  vec3 rgb=feed(clamp(q,0.,1.));
  if(q.x<0.)rgb=texture2D(base,screen).rgb;
  if(panel.y>.5&&max(abs(q.x-.5)*1.967,abs(q.y-.5)*2.)>.954)rgb=vec3(.007,.011,.016);
  gl_FragColor=vec4(rgb,1.);
  #include <colorspace_fragment>
 }`
function overlay() {
  const c = document.createElement('canvas')
  c.width = 310
  c.height = 38
  const g = c.getContext('2d')
  g.fillStyle = 'rgba(4,11,17,.78)'
  g.fillRect(0, 0, 310, 38)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = 'bold 29px Arial'
  for (const [label, color, x] of [
    ['R', '#fff', 29],
    ['0.5', '#ff7764', 100],
    ['1.5', '#ffda52', 182],
    ['3 m', '#69faae', 266],
  ]) {
    g.fillStyle = color
    g.fillText(label, x, 20)
  }
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  const uniforms = {
    base: { value: null },
    video: { value: null },
    scale: { value: tex },
    car: { value: new T.Vector4() },
    optics: { value: new T.Vector4() },
    panel: { value: new T.Vector3() },
  }
  return new T.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, toneMapped: false })
}
// Only the opaque scenery and nearby road users are needed on this panel.
// In particular the lake's reflection pass must never recurse here.
const skip =
  /^(行道树近景|湖区鸟群|校园行人 · 接触阴影|车辆低模投影|车身投影|井盖与雨箅|盲道|夜间灯晕|团结湖水纹)/
const landmark = /^(南门|综合楼|行政楼|连廊|Library) \/ /
export function rearView(renderer, scene, cab, camera, fleet) {
  const drawRear = rearActors(renderer, scene)
  const handheld = matchMedia('(pointer:coarse)').matches
  const rear = new T.PerspectiveCamera(78, 1.8, 0.078, 32),
    front = new T.PerspectiveCamera()
  rear.layers.enable(1)
  const hidden = [],
    ignore = [],
    staticBatches = [],
    proxies = []
  const clip = new T.Matrix4(),
    view = new T.Frustum()
  let lastCount = -1
  function trimScene(small) {
    // Discover lazily, after pedestrians and foliage have been attached and
    // the world has computed the bounds for each static detail batch.
    if (lastCount !== scene.children.length) {
      lastCount = scene.children.length
      ignore.length = staticBatches.length = 0
      scene.traverse((o) => {
        if (o.isReflector || o.isPoints || skip.test(o.name)) ignore.push(o)
        else if (o.isMesh && !o.isInstancedMesh && (o.userData.range || landmark.test(o.name))) {
          const bounds =
            o.geometry.boundingBox?.clone() ||
            new T.Box3().setFromBufferAttribute(o.geometry.attributes.position)
          staticBatches.push([
            o,
            bounds.applyMatrix4(o.matrixWorld),
            o.name === '挑廊' || o.name.endsWith(' / metal'),
          ])
        }
      })
      // Reuse the existing mid-distance bodies on a 194px camera. Share
      // vertex buffers, but keep each batch's own plate and paint attribute.
      if (!proxies.length)
        for (const o of scene.children) {
          if (!o.isInstancedMesh || !o.name.endsWith(' · 停放 L0')) continue
          const mid = scene.getObjectByName(o.name.slice(0, -1) + '1')?.geometry
          if (!mid || !o.geometry.attributes.livery) continue
          const body = new T.BufferGeometry()
          body.setIndex(mid.index)
          for (const key in mid.attributes) body.setAttribute(key, mid.attributes[key])
          body.setAttribute('livery', o.geometry.attributes.livery)
          proxies.push([o, o.geometry, body])
        }
    }
    view.setFromProjectionMatrix(clip.multiplyMatrices(rear.projectionMatrix, rear.matrixWorldInverse))
    for (const o of ignore)
      if (o.visible) {
        hidden.push(o)
        o.visible = false
      }
    // A wide facade's bounding sphere may span hundreds of metres. Test its
    // box to avoid submitting distant gates, railings and window frames.
    for (let i = 0; i < staticBatches.length; i++) {
      const [o, box, trim] = staticBatches[i]
      if (o.visible && ((small && trim) || !view.intersectsBox(box))) {
        hidden.push(o)
        o.visible = false
      }
    }
    if (small) for (const [o, , body] of proxies) if (o.visible) o.geometry = body
  }
  let material,
    target,
    mirror,
    active,
    original,
    driver = null,
    previous = -1,
    time = 0,
    next = 0
  let tx = Infinity,
    tz = 0,
    yaw = 0,
    aspect = 0
  const viewport = new T.Vector4(),
    scissor = new T.Vector4(),
    stats = {}
  function restore() {
    if (active) {
      active.material = original
      active = null
      original = null
    }
    if (mirror) mirror.visible = false
    driver = null
    next = 0
  }
  function screen(compact) {
    material ??= overlay()
    if (compact) {
      if (!mirror) {
        mirror = new T.Mesh(new T.PlaneGeometry(0.242, 0.135), material)
        mirror.name = '倒车 · 后视屏'
        mirror.position.set(0, 0.142, -0.618)
        cab.add(mirror)
      }
      mirror.visible = true
      return true
    }
    // All six dashboards already have a map texture. Preserve the original
    // material by identity for the next forward gear and for car changes.
    cab.traverseVisible((o) => {
      const canvas = o.material?.map?.image
      if (
        !active &&
        o.isMesh &&
        canvas &&
        ((canvas.width === 448 && canvas.height === 236) || (canvas.width === 352 && canvas.height === 186))
      ) {
        active = o
        original = o.material
        material.uniforms.base.value = original.map
        active.material = material
      }
    })
    return !!active
  }
  function capture(st) {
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
    const occupied = st.vehicle?.base ? null : st.vehicle
    try {
      // The instance cache is keyed by render.frame; give this pass an
      // independent stamp so restored front-camera buffers upload this frame.
      counts.frame += 0x20000000
      shadow.autoUpdate = false
      shadow.needsUpdate = false
      renderer.xr.enabled = false
      if (fleet) {
        front.copy(camera, false)
        fleet.update(st.x, st.z, occupied, rear)
      }
      trimScene(target.width <= 194)
      renderer.setRenderTarget(target)
      renderer.autoClear = true
      drawRear(st, rear)
    } finally {
      for (const [o, full, body] of proxies) if (o.geometry === body) o.geometry = full
      while (hidden.length) hidden.pop().visible = true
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
      if (fleet) fleet.update(st.x, st.z, occupied, front)
    }
  }
  function update(st, dt, economy, pressure = 0, qual = 'auto') {
    const { x, z, alt = 0, speed, vehicle, angle, chassis } = st
    if (
      st.cam !== 1 ||
      st.walking ||
      st.flight ||
      st.room ||
      !vehicle ||
      qual === 'low' ||
      pressure >= 3 ||
      !(speed < -0.045 || (chassis?.gear === -1 && speed < 0.01))
    ) {
      if (driver) restore()
      return
    }
    time += min(0.16, max(0, dt))
    const compact = camera.aspect < 1.36
    const type = vehicle.base ? -1 : vehicle.type
    const left = compact ? 0 : type === 1 || type < 0 ? 0.323 : type === 2 || type === 3 ? 0.116 : 0.041
    const ratio = compact ? 1.79 : (1 - left) * (type === 2 || type === 3 ? 2.392 : type < 0 ? 1.96 : 1.873)
    const reduced = economy || pressure >= 2
    const width = reduced ? 144 : handheld ? 194 : qual === 'high' || qual === 'ultra' ? 336 : 264
    const height = roundEven(width / ratio)
    if (driver !== vehicle || previous !== compact || aspect !== camera.aspect) {
      restore()
      if (!screen(compact)) return
      driver = vehicle
      previous = compact
      aspect = camera.aspect
    }
    if (!target) {
      target = new T.WebGLRenderTarget(width, height, {
        generateMipmaps: false,
        depthBuffer: true,
        stencilBuffer: false,
      })
      target.texture.name = '车尾相机'
      material.uniforms.video.value = target.texture
    } else if (width !== target.width || height !== target.height) {
      target.setSize(width, height)
      next = 0
    }
    const L = chassis?.wheelbase || 2.6,
      length = vehicle.halfLength || 2.1,
      W = vehicle.halfWidth || 0.95
    const high = type < 0 || type === 3
    const h = high ? 0.91 : type === 1 ? 0.833 : 0.73,
      setback = 0.125
    const slope =
      alt > 0.01 && alt < 5.72 ? atan((deckY(x + sin(angle) * 1.1) - deckY(x - sin(angle) * 1.1)) / 2.2) : 0
    const turn = chassis?.frontAngle ?? (st.steer || 0) * 0.5
    const tilt = 0.478,
      tanX = max(1.46, min(1.762, ratio * 0.883)),
      tanY = tanX / ratio
    const u = material.uniforms
    u.panel.value.set(left, +compact, setback)
    u.car.value.set(h, length - L / 2, W, tan(turn) / L)
    u.optics.value.set(tanX, tanY, sin(tilt), cos(tilt))
    if (time < next && (x - tx) ** 2 + (z - tz) ** 2 < 1.1 && abs(angle - yaw) < 0.29) return
    tx = x
    tz = z
    yaw = angle
    next = time + (reduced ? 0.152 : handheld ? 0.107 : qual === 'high' || qual === 'ultra' ? 0.048 : 0.073)
    rear.far = reduced ? 17 : handheld ? 22 : 32
    rear.fov = (2 * atan(tanY) * 180) / PI
    rear.aspect = ratio
    rear.updateProjectionMatrix()
    const d = length - setback
    rear.position.set(x - sin(angle) * d, 0.078 + alt + h - d * sin(slope), z + cos(angle) * d)
    rear.rotation.set(-tilt - slope, PI - angle, 0, 'YXZ')
    rear.updateMatrixWorld(true)
    capture(st)
  }
  if (typeof __TEST__ !== 'undefined' && __TEST__)
    return {
      update,
      inspect: {
        update,
        cab,
        rear,
        get active() {
          return active
        },
        get material() {
          return material
        },
        get mirror() {
          return mirror
        },
        get target() {
          return target
        },
      },
    }
  return { update }
}
function roundEven(n) {
  return Math.round(n * 0.5) * 2
}
