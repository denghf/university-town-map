import { coverShader } from './sysu/cover.js'
// Contact patches and wheel spray. Distances are metres in the campus XZ plane.
// Two fixed instance buffers. Vertices carry birth times so the CPU only has
// to write new segments, not advance or sort individual particles each frame.
import * as T from 'three'
import { clamp, deckY, random } from './shared/math.js'
const { sin, cos, abs, max, min, hypot } = Math
const sat = (x) => clamp(x, 0, 1)

// Both effects use the same tiling field for flecks and wispy, porous edges.
function texture(rand) {
  const n = 128,
    p = new Uint8Array(n * n)
  for (let i = 0; i < p.length; i++) p[i] = rand() * 256
  const tex = new T.DataTexture(p, n, n, T.RedFormat)
  tex.generateMipmaps = true
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.minFilter = T.LinearMipMapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}
function pool(scene, uniforms, name, capacity, vertexShader, fragmentShader, order) {
  const g = new T.InstancedBufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3))
  g.setIndex([0, 1, 2, 0, 2, 3])
  const buffer = new T.InstancedInterleavedBuffer(new Float32Array(capacity * 16), 16)
  buffer.setUsage(T.DynamicDrawUsage)
  for (let i = 0; i < 4; i++) g.setAttribute('i' + i, new T.InterleavedBufferAttribute(buffer, 4, i * 4))
  const mat = new T.ShaderMaterial({
    uniforms,
    depthWrite: false,
    transparent: true,
    side: T.DoubleSide,
    forceSinglePass: true,
    vertexShader:
      `attribute vec4 i0,i1,i2,i3;
   uniform sampler2D cover;
   uniform float now;
   float exposureAt(vec2 xz){return 1.-${coverShader('xz', '0.')};}
   ` + vertexShader,
    fragmentShader: 'uniform sampler2D grain;uniform vec3 skyTint;\n' + fragmentShader,
  })
  const o = new T.Mesh(g, mat)
  o.name = name
  o.visible = false
  o.layers.set(1)
  o.renderOrder = order
  o.frustumCulled = false
  o.matrixAutoUpdate = false
  scene.add(o)
  o.updateMatrixWorld(true)
  let next = 0,
    end = 0,
    changed = false
  g.instanceCount = 0
  return {
    v: buffer.array,
    prime() {
      o.visible = true
    },
    add(until) {
      const i = next
      next = (next + 1) % capacity
      changed = true
      g.instanceCount = min(g.instanceCount + 1, capacity)
      end = max(end, until)
      return i * 16
    },
    clear() {
      next = g.instanceCount = end = 0
      changed = o.visible = false
    },
    flush(now) {
      if (end <= now) {
        this.clear()
        return
      }
      o.visible = true
      if (changed) {
        buffer.needsUpdate = true
        changed = false
      }
    },
  }
}

// i0/i1 are consecutive contact points, i2 carries lateral offsets, arc
// length and UV distance. The shoulder displacement is strongest in snow.
const ribbonVertex = `
 varying vec4 tread;
 void main(){
  float turn=position.y;
  vec4 p=mix(i0,i1,turn);
  p.xz+=position.x*vec2(p.w,mix(i2.x,i2.y,turn));
  float t=(now-i3.x)/i3.y;
  float a=i3.w*(1.-smoothstep(.16,1.,t));
  if(i3.z>.5&&i3.z<2.5)a*=exposureAt(p.xz);
  tread=vec4(position.x,i2.z+turn*i2.w,i3.z,a);
  gl_Position=t>=1.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p.xyz,1.);
 }`
const ribbonFragment = `
 varying vec4 tread;
 void main(){
  vec2 uv=tread.xy;
  float kind=tread.z;
  float grainy=texture2D(grain,uv*vec2(.126,.81)).r;
  float dry=texture2D(grain,uv*vec2(.024,.061)).r;
  float x=abs(uv.x)+(grainy-.5)*.09+(dry-.5)*.077;
  float shoulder=1.-smoothstep(.54,.84,x);
  float grooves=1.-smoothstep(.006,.085,abs(x-.29));
  float blocks=1.-smoothstep(.06,.24,abs(fract(uv.y*10.3+x*.45)-.5));
  float relief=(1.-grooves*.38)*(1.-blocks*.32*smoothstep(.3,.59,x));
  float alpha=tread.w*shoulder*relief*(.47+grainy*.51+dry*.36);
  vec3 color=vec3(.0016,.002,.0026);
  if(kind>.5){
   float rim=smoothstep(.53,.76,x)*(1.-smoothstep(.76,1.,x));
   if(kind<1.5){
    color=mix(vec3(.019,.029,.041),vec3(.19,.24,.3),rim*dry);
    alpha+=rim*.29*tread.w*grainy;
   }else if(kind<2.5){
    float bank=smoothstep(.44,.69,x)*(1.-smoothstep(.7,.99,x))*smoothstep(.13,.64,dry);
    color=mix(vec3(.027,.034,.043),vec3(.35,.42,.48),bank*bank*.69);
    alpha+=bank*tread.w*(.056+grainy*.12);
   }else{
    color=vec3(.036,.019,.009);
    alpha*=.57+dry*.88;
   }
  }
  gl_FragColor=vec4(color*skyTint,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`

// i0 location/time, i1 velocity/life, i2 linear tint/opacity,
// i3 size/kind/gravity/shelter. Tiny drops elongate along their projected
// ballistic velocity. Larger, air-dragged particles spread into a wake.
const sprayVertex = `
 varying vec4 tint;
 varying vec4 seed;
 void main(){
  float age=now-i0.w,t=age/i1.w;
  vec2 corner=vec2(position.x,2.*position.y-1.);
  float cloud=1.-step(.5,i3.y);
  float opacity=i2.w*(1.-smoothstep(.04,1.,t));
  if(i3.w>.5)opacity*=exposureAt(i0.xz);
  vec3 offset=i1.xyz*age*(1.-.38*t*cloud);
  offset.y-=i3.z*age*age*.5;
  vec4 p=viewMatrix*vec4(i0.xyz+offset,1.);
  float size=i3.x*(1.+t*1.73*cloud);
  if(i3.y>.5&&i3.y<1.5){
   vec2 v=(mat3(viewMatrix)*(i1.xyz-vec3(0.,i3.z*age,0.))).xy;
   float len=length(v);
   vec2 axis=v/max(.001,len);
   p.xy+=axis*corner.y*(size+.0067*len)+vec2(-axis.y,axis.x)*corner.x*size;
  }else p.xy+=size*corner;
  opacity*=smoothstep(-.14,.03,offset.y)*(1.-smoothstep(20.,48.,-p.z));
  seed=vec4(corner,i0.x*.041+i0.z*.091+t*.052,i3.y);
  tint=vec4(i2.xyz,opacity);
  gl_Position=opacity<.002?vec4(2.,2.,2.,1.):projectionMatrix*p;
 }`
const sprayFragment = `
 varying vec4 tint,seed;
 void main(){
  float r=dot(seed.xy,seed.xy),a=tint.w;
  if(seed.w<.5){
   float n=texture2D(grain,seed.xy*.095+seed.z).r;
   float d=texture2D(grain,seed.xy*.033-seed.z).r;
   a*=pow(clamp(.72+.56*d-r,0.,1.),1.94)*(.09+.86*n+.83*d);
  }else a*=1.-smoothstep(.19,1.,r);
  gl_FragColor=vec4(tint.rgb*skyTint,a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`

export function tractionFX(scene, data) {
  const rand = random(81531),
    now = { value: 0 }
  const skyTint = { value: scene.children.find((o) => o.isHemisphereLight)?.color || new T.Color(0xffffff) }
  const uniforms = { cover: data.weather.cover, grain: { value: texture(rand) }, skyTint, now }
  const strips = pool(scene, uniforms, '轮胎 · 贴地车辙', 300, ribbonVertex, ribbonFragment, 2)
  const spray = pool(scene, uniforms, '轮胎 · 飞溅', 208, sprayVertex, sprayFragment, 4)
  let priming = false,
    active = false,
    car,
    weather,
    px,
    pz,
    angle,
    alt,
    travel = 0,
    progress = 0,
    carry = 0,
    soil = 0
  function clear() {
    if (active) {
      strips.clear()
      spray.clear()
    }
    active = false
    soil = progress = carry = now.value = 0
  }
  function update(st, dt) {
    // During the hidden loading pass Three compiles both shaders and binds
    // their textures. An instance count of zero never submits any triangles.
    if (priming) {
      strips.clear()
      spray.clear()
      priming = false
    }
    if (st.warmCrowd && !active) {
      strips.prime()
      spray.prime()
      priming = true
      return
    }
    const c = st.chassis
    const forwardCockpit = st.cam === 1 && abs(st.yaw) < 1.45 && st.speed >= 0
    if (
      !st.vehicle ||
      !c ||
      st.walking ||
      st.room ||
      st.flight ||
      forwardCockpit ||
      (st.cam === 3 && (st.aerial || 89) > 63)
    ) {
      if (active) clear()
      return
    }
    const { x, z, alt: y, angle: a, vehicle } = st
    const speed = abs(st.speed),
      weatherNow = st.weather || 0
    if (
      active &&
      (vehicle !== car ||
        weatherNow !== weather ||
        travel > c.travel + 0.01 ||
        dt > 0.24 ||
        abs(y - alt) > 0.55 ||
        cos(a - angle) < 0.84 ||
        hypot(x - px, z - pz) > max(1.46, (speed + 6) * dt * 1.68))
    )
      clear()
    travel = c.travel
    if (!active) {
      active = true
      car = vehicle
      weather = weatherNow
      px = x
      pz = z
      alt = y
      angle = a
      return
    }
    const t = (now.value += clamp(dt, 0, 0.16))
    const d = hypot(x - px, z - pz),
      rain = weather === 1,
      snow = weather === 2
    const dirt = c.surface === 2 && !snow,
      reverse = st.speed < 0
    const rubber =
      sat(max((c.skid - 0.19) * 1.72, c.brake * sat((abs(c.ax) - 4.2) * 0.24) * 0.78)) *
      sat((speed - 1.8) * 0.27)
    // A small amount of soil stays on the tread for the first metres after
    // leaving the verge. Stop ejecting clods as soon as the tyres reach paving.
    const residue = !dirt && soil > 0
    const kind = snow ? 2 : dirt || residue ? 3 : rain ? 1 : 0
    if (speed < 0.34 || (!kind && rubber < 0.025)) {
      px = x
      pz = z
      angle = a
      alt = y
      carry = 0
    } else if (d > max(0.16, 0.036 * speed)) {
      const u = sin(a),
        v = cos(a),
        h = sin(angle),
        b = cos(angle)
      // Track centres from art/car.py and the road wheel offsets in fleet-models.
      const track = car.base ? 0.802 : car.halfWidth - (car.type === 3 ? 0.119 : 0.129)
      const tail = (reverse ? 1 : -1) * c.wheelbase * 0.5
      const width = c.wheelRadius * 0.41
      const height = c.surface === 2 ? 0.012 : c.surface === 1 ? 0.071 : 0.087
      const strength = sat((speed - 0.25) * 0.24)
      const a0 = residue
        ? 0.35 * soil
        : snow
          ? 0.54 + 0.13 * rubber
          : dirt
            ? 0.42 + 0.17 * rubber
            : rain
              ? 0.17 + 0.25 * rubber
              : 0.81 * rubber
      const life = snow ? 4.75 : dirt || residue ? 3.2 : rain ? 1.21 : 5.3
      const dx = x + tail * u,
        dz = z - tail * v,
        lx = px + tail * h,
        lz = pz - tail * b
      const ramp = y > 0.001 || alt > 0.001
      const rate = residue ? 0 : snow ? 13 : dirt ? 10 : rain ? 17 : rubber * 5
      carry += d * rate * strength
      const pairs = min(12, Math.floor(carry))
      carry -= Math.floor(carry)
      for (let side = -1; side <= 1; side += 2) {
        const X = dx + track * v * side,
          Z = dz + track * u * side
        const L = lx + track * b * side,
          M = lz + track * h * side
        const top = height + (ramp ? deckY(X) : y)
        const bottom = height + (ramp ? deckY(L) : alt)
        let k = strips.add(t + life),
          q = strips.v
        q[k++] = L
        q[k++] = bottom
        q[k++] = M
        q[k++] = width * b
        q[k++] = X
        q[k++] = top
        q[k++] = Z
        q[k++] = width * v
        q[k++] = width * h
        q[k++] = width * u
        q[k++] = progress
        q[k++] = d
        q[k++] = t
        q[k++] = life
        q[k++] = kind
        q[k] = a0 * sat((speed - 0.3) * 0.85)
        for (let j = 0; j < pairs; j++) {
          const mix = (j + rand()) / pairs
          const front = kind && rand() < 0.19
          const shift = front ? -2 * tail : 0
          const cloud = rand() < (snow ? 0.41 : dirt ? 0.24 : rain ? 0.28 : 1)
          const lateral = ((front ? 0.62 : 0.22) + rand() * (0.45 + speed * 0.145)) * side - c.lateral * 0.17
          const backward = (reverse ? 1 : -1) * (0.35 + speed * (0.045 + rand() * 0.21))
          const scatter = width * (rand() - 0.28)
          const duration = cloud
            ? (snow ? 0.57 : rain ? 0.44 : 0.54) * (0.65 + 0.61 * rand())
            : 0.22 + 0.22 * rand()
          const lift = 0.44 + rand() * min(2.86, 0.18 + speed * 0.18)
          const scale = (0.61 + rand() * 0.62) * (0.55 + 0.55 * sat(speed / 14))
          const radius = cloud ? (snow ? 0.245 : rain ? 0.218 : 0.164) : dirt ? 0.026 : snow ? 0.011 : 0.0073
          const alpha = cloud
            ? dirt
              ? rain
                ? 0.077
                : 0.19
              : snow
                ? 0.138
                : rain
                  ? 0.079
                  : 0.094 * rubber
            : 0.63
          const shade = (0.66 + rand() * 0.45) * (dirt ? (cloud ? 0.84 : 0.155) : 1)
          k = spray.add(t + duration)
          q = spray.v
          q[k++] = L + (X - L) * mix + scatter * v + shift * u
          q[k++] =
            bottom +
            (top - bottom) * mix +
            (front && ramp ? deckY(X + shift * u) - deckY(X) : 0) +
            0.094 +
            rand() * 0.071
          q[k++] = M + (Z - M) * mix + scatter * u - shift * v
          q[k++] = t - min(0.07, d / max(1, speed)) * (1 - mix)
          q[k++] = lateral * v + backward * u
          q[k++] = lift * (cloud ? 0.54 : 1)
          q[k++] = lateral * u - backward * v
          q[k++] = duration
          q[k++] = shade * (dirt ? 0.57 : snow ? 1.05 : 0.69)
          q[k++] = shade * (dirt ? 0.35 : snow ? 1.14 : 0.79)
          q[k++] = shade * (dirt ? 0.16 : snow ? 1.21 : 0.88)
          q[k++] = alpha * strength
          q[k++] = radius * scale * (front ? 0.72 : 1)
          q[k++] = cloud ? 0 : dirt ? 2 : 1
          q[k++] = cloud ? 0.85 : dirt ? 9.81 : snow ? 4.94 : 8.8
          q[k] = +(rain || snow)
        }
      }
      soil = dirt ? 1 : max(0, soil - d / (rain ? 3.6 : 2.1))
      progress += d
      px = x
      pz = z
      angle = a
      alt = y
    }
    strips.flush(t)
    spray.flush(t)
  }
  return { update }
}
