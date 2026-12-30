import { scenicRig } from './riverCamera.js'
// Camera, touchdown markers, downwash and aircraft animation. Flight uses
// the same campus meshes and world origin as the driving renderer.
import * as T from 'three'
import { pads, clearance } from './flight.js'
import { canvasTex, random, clamp, smooth } from './geometry.js'
import { rotorcraft } from './rotorcraft.js'
import { island } from './island.js'
import { nearIsland } from './freeDrive.js'
const { PI, cos, sin, hypot } = Math
function helideck() {
  const paint = canvasTex(768, 768, (g, w, h) => {
    const rnd = random(921)
    g.translate(w / 2, h / 2)
    g.beginPath()
    g.arc(0, 0, 380, 0, 2 * PI)
    g.fillStyle = '#546e64'
    g.fill()
    g.clip()
    for (let j = -384; j < 384; j += 48)
      for (let i = -384; i < 384; i += 48) {
        g.fillStyle = 'rgba(26,36,35,' + rnd() * 0.15 + ')'
        g.fillRect(i, j, 47, 47)
        g.lineWidth = 1
        g.strokeStyle = '#333e3938'
        g.strokeRect(i, j, 48, 48)
      }
    for (const [r, color, line] of [
      [374, '#e1debe', 9],
      [330, '#fcebd2', 3],
      [239, '#f9bf2c', 17],
    ]) {
      g.beginPath()
      g.arc(0, 0, r, 0, PI * 2)
      g.lineWidth = line
      g.strokeStyle = color
      g.stroke()
    }
    g.fillStyle = '#ffffe9'
    for (const side of [-1, 1]) g.fillRect(side * 78 - 23, -144, 46, 288)
    g.fillRect(-85, -23, 170, 46)
    g.font = '700 35px system-ui'
    g.textAlign = 'center'
    g.fillText('UNIVERSITY TOWN', 0, 295)
    g.fillStyle = '#ffcc38'
    g.beginPath()
    g.moveTo(-40, -273)
    g.lineTo(0, -318)
    g.lineTo(40, -273)
    g.fill()
    g.globalCompositeOperation = 'destination-out'
    for (let j = 0; j < 15000; j++) {
      g.fillStyle = 'rgba(0,0,0,' + rnd() * 0.35 + ')'
      g.fillRect(rnd() * w - 384, rnd() * h - 384, 2.4, 1.4)
    }
  })
  const m = new T.MeshStandardMaterial({
    map: paint,
    alphaTest: 0.52,
    roughness: 0.87,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  return new T.Mesh(new T.PlaneGeometry(13.35, 13.35).rotateX(-PI * 0.5), m)
}
function downwash() {
  const g = new T.BufferGeometry(),
    count = 340,
    a = new Float32Array(count * 3),
    rand = random(621)
  for (let i = 0; i < a.length; i++) a[i] = rand()
  g.setAttribute('seed', new T.BufferAttribute(a, 3))
  g.setDrawRange(0, count)
  const m = new T.ShaderMaterial({
    uniforms: { t: { value: 0 }, power: { value: 0 }, wet: { value: 0 } },
    depthWrite: false,
    transparent: true,
    vertexShader: `attribute vec3 seed;uniform float t,power;varying float k;
  void main(){
   float p=fract(t*.88+seed.x);
   float a=seed.y*6.2832-p*.85;
   vec3 v=vec3(cos(a),0.,sin(a))*(1.8+(4.+seed.z*4.6)*p);
   v.y=sin(3.14*p)*pow(seed.z,1.9)*.86;
   vec4 pos=modelViewMatrix*vec4(v,1.);
   k=power*smoothstep(.0,.26,p)*(1.-smoothstep(.53,1.,p));
   gl_Position=projectionMatrix*pos;
   gl_PointSize=clamp((118.+seed.x*98.)/max(.5,-pos.z),2.,52.);
  }`,
    fragmentShader: `uniform float wet; varying float k;void main(){
   float a=1.-smoothstep(.04,.49,length(gl_PointCoord-.5));
   gl_FragColor=vec4(mix(vec3(.81,.69,.48),vec3(.78,.84,.92),wet),k*a*.132);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`,
  })
  const o = new T.Points(g, m)
  o.frustumCulled = false
  o.visible = false
  o.layers.set(1)
  return o
}
export function airScene(scene, data, region) {
  const group = new T.Group()
  group.name = '航拍直升机'
  scene.add(group)
  const marker = helideck(),
    deck = pads.map((p, i) => {
      const plane = i ? marker.clone() : marker
      plane.position.set(p.x, [0.084, 0.118, 0.118, 0.106, 0.109, 0.258, 0.258][i], p.z)
      plane.rotation.y = -p.angle
      plane.receiveShadow = true
      group.add(plane)
      plane.updateMatrixWorld(true)
      return plane
    })
  const geo = region ?? island(scene, data),
    scenic = scenicRig()
  const heli = rotorcraft(),
    root = heli.root,
    wind = downwash()
  group.add(root, wind)
  const contact = new T.Mesh(
    new T.PlaneGeometry(5, 6).rotateX(-PI / 2),
    new T.MeshBasicMaterial({
      depthWrite: false,
      transparent: true,
      map: canvasTex(128, 128, (g) => {
        const c = g.createRadialGradient(64, 64, 0, 64, 64, 61)
        c.addColorStop(0, '#070e0fde')
        c.addColorStop(0.57, '#121a1b4d')
        c.addColorStop(1, '#14171300')
        g.fillStyle = c
        g.fillRect(0, 0, 128, 128)
      }),
    })
  )
  contact.renderOrder = 1
  group.add(contact)
  group.updateMatrixWorld(true)
  const local = new T.Vector3()
  let active = false,
    groundView = false,
    lastX = Infinity,
    lastZ = Infinity
  function update(st, dt, camera, visAngle, warm, weather, cheap) {
    const { x, z, alt, flight: f, cam, angle, yaw, pitch } = st
    const dock = st.dock || pads[0],
      d = !!f || hypot(x - dock.x, z - dock.z) < 135
    const landing = f ? f.near : dock
    const padY = deck[pads.indexOf(landing)]?.position.y || 0.106
    // A ground camera can be far from every helipad. Resolve scenery
    // before parking the rotorcraft, with hysteresis across the perimeter.
    if (!f && !st.room && Math.abs(lastX - x) + Math.abs(lastZ - z) > 7) {
      lastX = x
      lastZ = z
      groundView = nearIsland(data, x, z, groundView ? 145 : 108)
    }
    root.visible = d
    geo.root.visible = !!f || (!st.room && groundView)
    if (!f && geo.root.visible) geo.update(x, z, alt, warm, weather, cheap, true)
    for (let i = 0; i < pads.length; i++)
      deck[i].visible = f ? hypot(x - pads[i].x, z - pads[i].z) < 390 : i === pads.indexOf(dock) && d
    wind.visible = false
    contact.visible = d && (!f || alt < 6)
    if (!d) {
      active = false
      return
    }
    const A = f ? angle : dock.angle,
      px = f ? x : dock.x,
      pz = f ? z : dock.z,
      h = padY + (f ? alt : 0)
    if (!f && active === dock) return
    active = f || dock
    root.position.set(px, h, pz)
    root.rotation.set(f?.pitch || 0, -A, f?.roll || 0, 'YXZ')
    heli.update({
      dt,
      rpm: f?.rpm || 0,
      airborne: f && !f.ground,
      cockpit: f && cam === 1,
      night: warm,
      time: f?.t || 0,
    })
    root.updateMatrixWorld(true)
    if (contact.visible) {
      contact.position.set(px, padY + 0.013, pz)
      contact.rotation.y = -A
      const y = f ? alt : 0
      contact.scale.setScalar(1 + y * 0.25)
      contact.material.opacity = 0.82 * (1 - smooth(0, 6, y))
      contact.updateMatrixWorld(true)
    }
    if (!f) return
    geo.update(x, z, alt, warm, weather, cheap)
    if (alt < 10 && f.rpm > 0.51) {
      wind.visible = true
      const u = wind.material.uniforms
      u.power.value = (1 - smooth(2, 10, alt)) * smooth(0.46, 0.88, f.rpm)
      u.t.value = f.t
      u.wet.value = +(weather > 0)
      wind.position.set(x, padY + 0.01, z)
      wind.updateMatrixWorld(true)
    }
    scenic(st, camera, visAngle, h, dt)
    if (cam === 4) return
    if (cam === 1) {
      local.set(0.33, 1.51, -1.066).applyQuaternion(root.quaternion)
      camera.position.copy(root.position).add(local)
      camera.rotation.set(f.pitch * 0.83 - 0.12 + pitch, -angle - yaw, f.roll * 0.63, 'YXZ')
      return
    }
    const t = visAngle + yaw,
      s = sin(t),
      c = cos(t)
    const r = cam === 3 ? 3 : cam === 2 ? 31 : 15.7
    const tilt = smooth(2, 60, alt)
    let rise = cam === 3 ? clamp(106 + pitch * 130, 35, 182) : cam === 2 ? 17 : 5.8 + tilt * 3.8
    let back = r
    if (cam !== 3) {
      rise = clamp(rise - pitch * r * 0.84, 1.6, 35)
      if (alt < 47)
        for (let i = 4; i < r; i += 1.75) {
          const y = clearance(x - s * i, z + c * i, 1)
          if (y > h + (rise * i) / r - 1.15) back = Math.min(back, Math.max(3.8, i - 1))
        }
    }
    camera.position.set(x - s * back, h + rise, z + c * back)
    const lead = cam === 3 ? 0.1 : 6.7 + f.vx * s * 0.08 - f.vz * c * 0.08
    camera.lookAt(x + s * lead, h + (cam === 3 ? 0 : 1.12 + pitch * 1.8), z - c * lead)
    if (cam !== 3) camera.rotateZ(f.roll * 0.125)
  }
  return {
    group,
    region: geo.root,
    update,
    reflect(...args) {
      geo.root.userData.reflect?.(...args)
    },
  }
}
