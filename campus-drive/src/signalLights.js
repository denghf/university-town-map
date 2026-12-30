import { coverShader } from './sysu/cover.js'
// Vehicle indicators and close-range lens scatter. +X is driver's right,
// -Z is forward. Metre offsets match art/car.py and fleet-models.js.
// Two instanced batches; no point lights, shadow maps or extra scene passes.
import * as T from 'three'
import { specs } from './fleet-models.js'
import { clamp, deckY } from './shared/math.js'
const { sin, cos, abs, atan, atan2, hypot, max, min, sign } = Math
const delta = (a) => atan2(sin(a), cos(a))
const red = [1, 0.039, 0.012],
  amber = [1, 0.335, 0.016],
  white = [0.78, 0.9, 1],
  unlit = [0.13, 0.032, 0.006]
const flasher = () => ({ side: 0, phase: 0, held: 0, waiting: 0, last: 0 })
function pulse(timer, side, dt, delay, hold) {
  if (timer.last !== side) timer.waiting = 0
  timer.last = side
  timer.waiting += dt
  timer.held = max(0, timer.held - dt)
  timer.phase = (timer.phase + dt) % 0.714
  if (side && timer.waiting >= delay) {
    if (side !== timer.side) timer.phase = 0
    timer.side = side
    timer.held = hold
  } else if (!timer.held) timer.side = 0
  return timer.phase < 0.372 ? timer.side : 0
}
function ahead(st) {
  if (st.walking || st.flight || !st.guidePath?.length || st.speed < 0.5) return 0
  let x = st.x,
    z = st.z,
    metres = 0
  const look = clamp(st.speed * 2.28 + 4, 9, 22)
  for (let i = 1; i < st.guidePath.length && metres < look; i++) {
    const [X, Z] = st.guidePath[i],
      dx = X - x,
      dz = Z - z,
      L = hypot(dx, dz)
    metres += L
    x = X
    z = Z
    if (L < 0.45 || metres < 3) continue
    const deflection = delta(atan2(dx, -dz) - st.angle)
    if (abs(deflection) > 0.46) return sign(deflection)
  }
  return 0
}
// Split the indicator and reversing segments within the existing lower
// lens. Follow both the droop of the fascia and its plan-view corner roll.
function fascia(v, front, s, t, upper = false) {
  const suv = v.id === 3,
    ev = v.id < 2
  const edge = v.w * 0.5 - (suv ? 0.057 : 0.144)
  const inner = suv ? 0.558 : front ? (v.id === 2 ? 0.434 : 0.377) : ev ? 0.259 : 0.368
  const x = inner + t * (edge - 0.01 - inner)
  const top = front ? v.hood : [0.943, 1.09, 0.918, 1.23, 0.921][v.id]
  const h = suv ? 0.072 : 0.05 + 0.036 * t
  const y =
    (suv ? 0.524 : top - (front ? 0.147 : 0.135) + 0.054 * (front ? t : 1 - t)) + (upper ? 0.417 : -0.497) * h
  const base = suv ? 0.285 : v.id === 1 ? 0.19 : 0.148
  const corner = (suv ? 0.028 : ev ? 0.186 : 0.147) * (x / edge) ** 3.6
  const roll = suv ? 0 : (front ? 0.101 : 0.079) * abs((2 * (y - base)) / (top - base) - 1) ** 3
  const z = v.l * 0.5 + (suv ? -0.24 + 0.124 : 0.043) - corner - roll
  return [s * x, y, (front ? -1 : 1) * z]
}
function layout(v) {
  const out = []
  function line(role, a, b, h, n, shape = 0) {
    out.push({
      role,
      x: (a[0] + b[0]) * 0.5,
      y: (a[1] + b[1]) * 0.5,
      z: (a[2] + b[2]) * 0.5,
      dx: (b[0] - a[0]) * 0.5,
      dy: (b[1] - a[1]) * 0.5,
      dz: (b[2] - a[2]) * 0.5,
      h: h * 0.5,
      n,
      shape,
    })
  }
  function bar(role, p, w, h, n, shape = 0) {
    const [x, y, z] = p
    line(role, [x - w * 0.5, y, z], [x + w * 0.5, y, z], h, n, shape)
  }
  for (const s of [-1, 1]) {
    if (!v) {
      bar(s, [0.724 * s, 0.807, 1.879], 0.111, 0.068, 1, 1)
      bar(s, [0.66 * s, 0.649, -1.869], 0.094, 0.094, -1, 2)
      bar(3, [0.724 * s, 0.733, 1.884], 0.086, 0.028, 1, 1)
      bar(4, [0.724 * s, 0.888, 1.879], 0.114, 0.069, 1, 1)
    } else if (v === 'bus') {
      bar(s, [0.566 * s, 0.59, 2.07], 0.167, 0.046, 1)
      bar(s, [0.657 * s, 0.656, -2.08], 0.042, 0.095, -1)
      bar(4, [0.566 * s, 0.675, 2.073], 0.16, 0.108, 1)
    } else {
      const suv = v.id === 3
      if (s === 1 && !suv) {
        // The stock centre lamp is behind tinted glass. Follow the upper
        // rear screen's crown and rake for its visible image in the glazing.
        const t = 0.95,
          ev = v.id < 2,
          curve = sin(t * Math.PI)
        const ridge = v.h - 0.058 - (ev ? 0.068 : 0.043)
        const high = (v.belt - 0.002) * (1 - t) + ridge * t + (ev ? 0.112 : 0.072) * 0.56 * curve + 0.066
        const aft = (v.D + 0.098) * (1 - t) + v.S * t + (ev ? 0.087 : 0.058) * curve + 0.011
        bar(6, [0, high, aft], 0.426, 0.014, 1, 1)
        out.at(-1).rise = -0.024 * (v.D - v.S + (ev ? 0.364 : 0.277))
      }
      if (v.id < 2) {
        const edge = v.w * 0.5 - 0.144,
          tail = v.id === 1 ? 1.09 : 0.943
        const bottom = v.id === 1 ? 0.19 : 0.148
        const roll = 0.079 * (1 - 0.154 / (tail - bottom)) ** 3
        const band = (t) => [t * s * edge, tail - 0.077, v.l * 0.5 + 0.047 - 0.186 * t ** 3.6 - roll]
        for (let i = 0; i < 8; i++) line(5, band(i * 0.112), band((i + 1) * 0.112), 0.015, 1, -1)
      }
      function band(role, front, u, v1, n) {
        let a = fascia(v, front, s, u, role === 4)
        for (let i = 1; i <= n; i++) {
          const b = fascia(v, front, s, u + ((v1 - u) * i) / n, role === 4)
          line(role, a, b, suv ? 0.024 : front ? 0.025 : 0.031, front ? -1 : 1)
          a = b
        }
      }
      band(3, false, 0.021, 0.347, 2)
      band(s, false, 0.41, 0.984, 4)
      if (suv) {
        bar(s, [s * 0.803, 1.225, -v.l * 0.5 + 0.31], 0.132, 0.066, -1, 1)
        line(s, [s * 0.87, 1.225, -1.972], [s * 0.87, 1.225, -2.119], 0.066, 0, 1)
      } else band(s, true, 0.366, 0.982, 5)
      // Leading edge of the mirror and its side repeater.
      const X = v.w * 0.5 + 0.069,
        H = v.belt + 0.072,
        Z = v.A + 0.294
      bar(s, [s * X, H, Z - 0.085], 0.137, 0.015, -1, 1)
      line(s, [s * (X + 0.068), H, Z - 0.084], [s * (X + 0.088), H, Z - 0.022], 0.015, 0, 1)
      band(4, false, 0.068, 0.938, 6)
    }
  }
  // One halo and ground footprint per lamp, even for curved strips.
  for (const s of [-1, 1])
    for (const role of [s, 3, 4])
      for (const n of [-1, 1]) {
        const pieces = out.filter((q) => q.role === role && q.n === n && sign(q.x) === s && abs(q.z) > 1.57)
        if (pieces.length) pieces[pieces.length >> 1].glow = true
      }
  return out
}
const wagon = layout(),
  fleet = specs.map(layout),
  coach = layout('bus')
// Emitters are solid strips, soft circles or quarter-turn side repeaters.
// A fourth shape is the camera-facing diffraction halo. It shares the
// depth-tested lens pass but contributes radiance without occluding the car.
const lensVertex = `
 attribute vec4 i0,i1,i2,i3;
 varying vec2 uvQ;
 varying vec4 lamp;
 varying float kind;
 void main(){
  vec2 q=position.xy;
  vec3 p=i0.xyz;
  kind=i0.w;
  lamp=i3;
  uvQ=q;
  vec3 eye=cameraPosition-p;
  float facing=dot(normalize(eye),vec3(i1.w,0.,i2.w));
  vec4 v=viewMatrix*vec4(p,1.);
  if(kind>2.5){
   v.xy+=q*i1.xy;
   v.z+=.041;
   lamp.a*=smoothstep(.0,.59,facing);
  }else{
   v+=viewMatrix*vec4(q.x*i1.xyz+q.y*i2.xyz,0.);
   lamp.a*=smoothstep(-.06,.09,facing);
  }
  gl_Position=projectionMatrix*v;
 }`
const lensFragment = `
 varying vec2 uvQ;
 varying vec4 lamp;
 varying float kind;
 void main(){
  vec2 q=abs(uvQ);
  float light=1.,opacity=1.;
  if(kind>2.5){
   float r=length(q);
   float core=exp(-r*9.)*.89;
   float mist=pow(max(0.,1.-r),3.)*.237;
   float flare=exp(-q.x*4.-q.y*42.)*.167;
   opacity=0.;
   light=lamp.a*(core+mist+flare);
  }else{
   float d=kind<-.5?q.y:kind>1.5?length(q):kind>.5?length(max(vec2(0.),q-.64))/.36:max(q.x,q.y);
   light=(1.-smoothstep(.79,1.04,d))*lamp.a*(.88+.12*cos(q.y*2.));
   opacity=.906;
   if(kind< -1.5){light=1.;opacity=1.;}
  }
  gl_FragColor=vec4(lamp.rgb,1.);
  #include <colorspace_fragment>
  gl_FragColor*=min(1.,light);
  gl_FragColor.a*=opacity;
 }`
// Ground patches project diffuse spill plus a stretched view-dependent
// wet specular lobe. The grain stays locked to the same road as the tyres.
const groundVertex = `
 attribute vec4 i0,i1,i2,i3;
 varying vec3 road,origin;
 varying vec4 lamp;
 varying vec2 q;
 void main(){
  q=vec2(position.x,position.y*.5+.5);
  road=i0.xyz+vec3(i1.x,0.,i1.y)*q.x+vec3(i2.x,0.,i2.y)*q.y;
  road.y+=dot(road.xz-i0.xz,i2.zw);
  origin=vec3(i0.x,i0.y+i0.w,i0.z);
  lamp=i3;
  gl_Position=projectionMatrix*viewMatrix*vec4(road,1.);
 }`
const groundFragment = `
 varying vec3 road,origin;
 varying vec4 lamp;
 varying vec2 q;
 uniform sampler2D polish,cover;
 uniform float rain;
 void main(){
  vec3 toEye=normalize(cameraPosition-road);
  vec3 toLamp=normalize(origin-road);
  float wet=rain*(1.-${coverShader('road.xz', 'road.y')});
  float g=texture2D(polish,road.xz*.094).r;
  float grit=smoothstep(.032,.124,g);
  vec3 H=normalize(toLamp+toEye);
  float edge=smoothstep(.0,.106,q.y)*(1.-smoothstep(.38,1.,q.y));
  float cone=1.-smoothstep(.06,.54+q.y*.51,abs(q.x));
  float spread=cone*exp(-4.*q.y)*(.7+grit*.54);
  // The azimuth component is sharper, leaving a slender wet highlight.
  vec2 axis=normalize(toEye.xz+vec2(1e-5));
  float crossView=abs(dot(H.xz,vec2(axis.y,-axis.x)));
  float spec=pow(max(0.,H.y),29.+44.*grit)*(1.-smoothstep(.31,1.,abs(q.x)));
  spec*=exp(-58.*crossView*crossView);
  float power=lamp.a*edge*(spread*(1.-wet*.5)+spec*wet*(.36+grit*1.29));
  gl_FragColor=vec4(lamp.rgb,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb*=power;
  gl_FragColor.a=0.;
 }`
function pool(scene, name, N, order, vertexShader, fragmentShader, uniforms = {}) {
  const geo = new T.InstancedBufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const data = new T.InstancedInterleavedBuffer(new Float32Array(N * 16), 16)
  data.setUsage(T.DynamicDrawUsage)
  for (let i = 0; i < 4; i++) geo.setAttribute('i' + i, new T.InterleavedBufferAttribute(data, 4, i * 4))
  const mat = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
  })
  const mesh = new T.Mesh(geo, mat)
  mesh.name = '车辆信号 · ' + name
  mesh.visible = false
  mesh.layers.set(1)
  mesh.renderOrder = order
  mesh.frustumCulled = false
  mesh.matrixAutoUpdate = false
  scene.add(mesh)
  mesh.updateMatrixWorld(true)
  const a = data.array
  let n = 0
  return {
    add(x, y, z, w, u, v, r, i, p, q, s, j, tint, intensity) {
      if (n >= N || intensity < 0.001) return
      const k = n++ * 16
      a[k] = x
      a[k + 1] = y
      a[k + 2] = z
      a[k + 3] = w
      a[k + 4] = u
      a[k + 5] = v
      a[k + 6] = r
      a[k + 7] = i
      a[k + 8] = p
      a[k + 9] = q
      a[k + 10] = s
      a[k + 11] = j
      a[k + 12] = tint[0]
      a[k + 13] = tint[1]
      a[k + 14] = tint[2]
      a[k + 15] = intensity
    },
    flush() {
      mesh.visible = n > 0
      geo.instanceCount = n
      if (n) {
        data.clearUpdateRanges()
        data.addUpdateRange(0, n * 16)
        data.needsUpdate = true
      }
      n = 0
    },
  }
}
export function signalLights(scene, d) {
  const lenses = pool(scene, '转向与制动', 128, 5, lensVertex, lensFragment)
  const ground = pool(scene, '路面反光', 36, 3, groundVertex, groundFragment, {
    rain: d.weather.rain,
    cover: d.weather.cover,
    polish: { value: d.tex.smooth },
  })
  const frame = new T.Matrix4(),
    body = new T.Matrix4(),
    euler = new T.Euler(),
    p = new T.Vector3()
  const busFlash = new WeakMap(),
    future = {}
  let lastCar = null,
    timer = flasher(),
    wet = 0,
    night = 0,
    glow = 0,
    economy = false
  function draw(profiles, side, stop, back, tail, alt, grade, h, b, close = true) {
    const e = frame.elements,
      coachType = profiles === coach
    const concurrent = Number(!!back) + Number(!!stop) + Number(!!side)
    const gain = 1 / (1 + 0.39 * concurrent)
    for (const lamp of profiles) {
      const { role, n, dx, dy, dz } = lamp
      const running = role >= 4,
        reverse = role === 3
      if (role === 6 && !stop) continue
      const blink = side === role || side === 2
      // The shuttle amber sockets share a baked light tag with its headlights.
      // Give the inactive socket its unpowered lens colour in the night pass.
      const darkSocket = coachType && abs(role) === 1 && !blink && glow > 0.08
      if (running ? !stop && !tail : reverse ? !back : !blink && !darkSocket) continue
      const level = running ? (stop ? 1 : 0.31) : 1
      const tint = running ? red : reverse ? white : darkSocket ? unlit : amber
      p.set(lamp.x, lamp.y, lamp.z).applyMatrix4(frame)
      const nx = n ? -h * n : b * sign(lamp.x),
        nz = n ? b * n : h * sign(lamp.x)
      // Existing brake lenses carry their own emissive material. Only add
      // a fine source within them. The indicator and reverse sockets are dark.
      const strength =
        role === 6
          ? 0.91
          : role === 5
            ? stop
              ? 0.86
              : 0.46
            : running
              ? stop
                ? 0.31
                : 0.094
              : abs(lamp.z) < 1.55
                ? 0.68
                : 1.09
      const rise = lamp.rise || 0
      lenses.add(
        p.x,
        p.y,
        p.z,
        darkSocket ? -2 : lamp.shape,
        e[0] * dx + e[4] * dy + e[8] * dz,
        e[1] * dx + e[5] * dy + e[9] * dz,
        e[2] * dx + e[6] * dy + e[10] * dz,
        nx,
        e[4] * lamp.h + e[8] * rise,
        e[5] * lamp.h + e[9] * rise,
        e[6] * lamp.h + e[10] * rise,
        nz,
        tint,
        strength
      )
      if (darkSocket || !lamp.glow || glow < 0.025) continue
      const radius = (running ? 0.476 : reverse ? 0.325 : 0.356) * (0.64 + 0.36 * level)
      lenses.add(
        p.x,
        p.y,
        p.z,
        3,
        radius * 1.29,
        radius,
        0,
        nx,
        0,
        0,
        0,
        nz,
        tint,
        level * glow * (running ? 0.86 : reverse ? 0.49 : 0.69) * (n < 0 ? 1 : gain)
      )
      if (!close || (economy && !running && n < 0) || (coachType && economy && level < 0.5)) continue
      const length = (reverse ? 3.88 : n < 0 ? 1.97 : 3.14) * (0.68 + 0.32 * wet)
      const width = reverse ? 1.04 : n < 0 ? 0.53 : 0.733
      const y = 0.096 + alt + grade * ((p.x - e[12]) * h - (p.z - e[14]) * b)
      const span = running ? 0.322 : reverse ? 0.246 : 0.283
      ground.add(
        p.x,
        y,
        p.z,
        p.y - y,
        b * width,
        h * width,
        0,
        0,
        nx * length,
        nz * length,
        h * grade,
        -b * grade,
        tint,
        span * glow * level * (coachType ? 0.68 : 1) * (n < 0 ? 1 : gain)
      )
    }
  }
  function update(st, dt, low) {
    dt = clamp(dt, 0, 0.125)
    economy = low
    const { vehicle, walking, room, flight, cam, chassis, speed, steer, angle, alt = 0, x, z } = st
    const active = !walking && !room && !flight
    if (!active || vehicle !== lastCar) {
      if (lastCar || active) timer = flasher()
      lastCar = active ? vehicle : null
      st.indicator = 0
    }
    night = d.weather.midnight.value
    wet = d.weather.rain.value
    glow = min(1.16, night + 0.32 * wet + 0.14 * d.weather.snow.value)
    if (active) {
      const manual = st.signal === 1 || st.signal === -1 || st.signal === 2
      const plan = ahead(st)
      const bend = abs(steer) > 0.47 && (abs(speed) > 0.34 || abs(steer) > 0.84) ? sign(steer) : 0
      const side = manual ? st.signal : plan || bend
      st.indicator = pulse(timer, side, dt, manual || plan ? 0 : 0.118, manual ? 0.036 : 0.91)
      if (cam !== 1 && (cam !== 3 || st.aerial < 43)) {
        const stop = !!st.braking || chassis?.brake > 0.52,
          reverse = speed < -0.083 || chassis?.gear < 0
        const tail =
          st.lamps === 1 || (st.lamps !== 2 && (glow > 0.1 || st.weather === 1 || st.weather === 2))
        if (st.indicator || stop || reverse || tail) {
          const h = sin(angle),
            b = cos(angle)
          const grade = alt > 0.01 && alt < 5.72 ? (deckY(x + h * 1.1) - deckY(x - h * 1.1)) / 2.2 : 0
          frame.makeRotationFromEuler(euler.set(atan(grade), -angle, 0, 'YXZ')).setPosition(x, 0.078 + alt, z)
          body
            .makeRotationFromEuler(euler.set(chassis?.pitch || 0, 0, chassis?.roll || 0, 'XYZ'))
            .setPosition(0, chassis?.heave || 0, 0)
          frame.multiply(body)
          draw(
            vehicle && !vehicle.base ? fleet[vehicle.type] : wagon,
            st.indicator,
            stop,
            reverse,
            tail,
            alt,
            grade,
            h,
            b
          )
        }
      }
    }
    if (!room && !flight && st.shuttles)
      for (const bus of st.shuttles) {
        const distance = (bus.x - x) ** 2 + (bus.z - z) ** 2 + alt * alt
        if (distance > (economy ? 39 ** 2 : 64 ** 2)) continue
        let flash = busFlash.get(bus)
        if (!flash) {
          flash = flasher()
          busFlash.set(bus, flash)
        }
        const bend = delta(bus.line.sample(bus.s + 10, bus.side, future).angle - bus.angle)
        const approaching = bus.line.stops[bus.next].s - bus.s
        const side =
          bus.hold > 0 ? 0 : abs(bend) > 0.57 ? sign(bend) : approaching > 0 && approaching < 13 ? 1 : 0
        const blink = pulse(flash, side, dt, 0, 0.68)
        if (!blink && !bus.braking && glow < 0.1) continue
        frame.makeRotationY(-bus.angle).setPosition(bus.x, 0.066, bus.z)
        draw(coach, blink, bus.braking, false, glow > 0.1, 0, 0, bus.sn, bus.cs, distance < 30 ** 2)
      }
    lenses.flush()
    ground.flush()
  }
  return { update }
}
