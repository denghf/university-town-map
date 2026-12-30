// Wildlife for the game, not a survey of resident species. The school describes
// stocked fish and shoreline plants at https://hqfw.gdut.edu.cn/info/1062/4138.htm.
// All local meshes face +X, +Y is up. Dimensions and paths are in metres.
import * as T from 'three'
import { clamp, smooth } from './shared/math.js'
const { sin, cos, PI, max, min, hypot, atan2 } = Math
const TAU = PI * 2,
  waterY = 0.017
const lerp = (a, b, t) => a + (b - a) * t

function shape() {
  const pos = [],
    color = [],
    hen = [],
    rig = [],
    idx = [],
    shade = new T.Color()
  function vertex(x, y, z, c, other = c, part = 0, t = 0) {
    pos.push(x, y, z)
    shade.setHex(c)
    color.push(shade.r, shade.g, shade.b)
    shade.setHex(other)
    hen.push(shade.r, shade.g, shade.b)
    rig.push(part, t)
    return pos.length / 3 - 1
  }
  // Contoured cross sections, from tail to bill. The same rings form the
  // curved neck, thin legs, compressed bill and cheeks, without loose joints.
  function rings(path, c, other = c, sides = 9, part = 0) {
    let a
    for (let i = 0; i < path.length; i++) {
      const q = path[i],
        prev = path[max(0, i - 1)],
        next = path[min(path.length - 1, i + 1)]
      const angle = atan2(next[1] - prev[1], next[0] - prev[0])
      const base = pos.length / 3
      for (let j = 0; j < sides; j++) {
        const ph = (TAU * j) / sides,
          h = cos(ph) * q[2]
        vertex(
          q[0] - sin(angle) * h,
          q[1] + cos(angle) * h,
          (q[4] || 0) + sin(ph) * q[3],
          q[6] ?? c,
          q[7] ?? other,
          part,
          q[5] ?? 1
        )
        if (i) {
          const n = (j + 1) % sides
          idx.push(a + j, a + n, base + j, a + n, base + n, base + j)
        }
      }
      a = base
    }
  }
  function oval(x, y, z, l, h, w, c, other = c, part = 0, sides = 8, n = 5) {
    const q = []
    for (let i = 0; i <= n; i++) {
      const f = (PI * i) / n
      q.push([x - l * cos(f), y, h * sin(f), w * sin(f), z])
    }
    rings(q, c, other, sides, part)
  }
  function geometry() {
    const g = new T.BufferGeometry()
    for (const [name, a, n] of [
      ['position', pos, 3],
      ['color', color, 3],
      ['hen', hen, 3],
      ['rig', rig, 2],
    ]) {
      g.setAttribute(name, new T.Float32BufferAttribute(a, n))
    }
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
  return { rings, oval, vertex, idx, geometry }
}
function mallard() {
  const { rings, oval, geometry } = shape()
  // Chestnut breast, pewter flanks and dark upturned tail. The second colour
  // stream gives the smaller hens their warm brown, mottled plumage.
  rings(
    [
      [-0.303, 0.144, 0.001, 0.001],
      [-0.23, 0.098, 0.028, 0.045],
      [-0.18, 0.087, 0.067, 0.087],
      [-0.098, 0.077, 0.091, 0.112, 0, 1, 0xb8b5a9, 0x796041],
      [0.005, 0.071, 0.099, 0.116, 0, 1, 0xc4c0b6, 0x94734e],
      [0.076, 0.077, 0.095, 0.102, 0, 1, 0x813e24, 0x956746],
      [0.14, 0.081, 0.083, 0.078, 0, 1, 0x8e4325, 0xa87d52],
      [0.175, 0.075, 0.033, 0.031, 0, 1, 0x7b3b22, 0xa57d4c],
      [0.182, 0.078, 0.001, 0.001],
    ],
    0x24221f,
    0x584534,
    11
  )
  rings(
    [
      [0.079, 0.115, 0.053, 0.057, 0, 0],
      [0.1, 0.156, 0.047, 0.053, 0, 0.17],
      [0.107, 0.169, 0.048, 0.051, 0, 0.31, 0xf4f0d5, 0xad875d],
      [0.112, 0.18, 0.044, 0.048, 0, 0.41, 0xf7f4df, 0xb79366],
      [0.118, 0.199, 0.041, 0.044, 0, 0.59, 0x123e30, 0x906844],
      [0.13, 0.231, 0.052, 0.048, 0, 0.91, 0x12533d, 0x956d4c],
    ],
    0x6f3827,
    0x9e6d44,
    9,
    4
  )
  oval(0.138, 0.241, 0, 0.07, 0.066, 0.06, 0x10543c, 0x977048, 4, 10, 7)
  rings(
    [
      [0.167, 0.23, 0.019, 0.027],
      [0.212, 0.231, 0.015, 0.029],
      [0.264, 0.215, 0.009, 0.032],
      [0.281, 0.213, 0.003, 0.018],
    ],
    0xefbd3a,
    0xb9823d,
    7,
    4
  )
  for (const s of [-1, 1]) {
    oval(0.162, 0.251, 0.055 * s, 0.0097, 0.0097, 0.005, 0x12110e, 0x15120d, 4, 5, 3)
    oval(0.165, 0.254, 0.059 * s, 0.0027, 0.0027, 0.0016, 0xfff6d2, 0xfff4d4, 4, 4, 2)
    oval(-0.089, 0.114, s * 0.067, 0.15, 0.056, 0.045, 0x817c70, 0x62482e)
    for (let j = 0; j < 4; j++)
      oval(
        -0.119 + 0.016 * j,
        0.096 + 0.012 * j,
        s * (0.106 - j * 0.002),
        0.071,
        0.009,
        0.006,
        [0xe8e5db, 0x293470, 0x35478b, 0xcac6b8][j],
        [0xd5c79f, 0x243372, 0x454978, 0xc3a776][j],
        0,
        5,
        3
      )
  }
  return geometry()
}
function egret() {
  const { rings, oval, vertex, idx, geometry } = shape()
  const white = 0xf6f5ed,
    pale = 0xe2e2df
  rings(
    [
      [-0.348, 0.025, 0.001, 0.001],
      [-0.247, 0.025, 0.038, 0.051],
      [-0.118, 0.013, 0.081, 0.091],
      [0.017, 0, 0.113, 0.106],
      [0.115, 0.026, 0.071, 0.068],
      [0.146, 0.037, 0.008, 0.007],
    ],
    white,
    pale,
    11
  )
  // S-shaped neck. The upper rings retract towards the shoulder during flight.
  rings(
    [
      [0.07, 0.025, 0.07, 0.069, 0, 0],
      [0.144, 0.074, 0.059, 0.056, 0, 0.11],
      [0.163, 0.15, 0.048, 0.042, 0, 0.21],
      [0.128, 0.235, 0.036, 0.034, 0, 0.41],
      [0.085, 0.301, 0.03, 0.029, 0, 0.64],
      [0.088, 0.378, 0.027, 0.03, 0, 0.81],
      [0.132, 0.414, 0.031, 0.03, 0, 0.93],
      [0.181, 0.421, 0.039, 0.034, 0, 1],
    ],
    white,
    white,
    8,
    1
  )
  oval(0.187, 0.423, 0, 0.064, 0.045, 0.041, white, white, 1, 8, 5)
  rings(
    [
      [0.215, 0.423, 0.014, 0.02],
      [0.249, 0.422, 0.012, 0.014],
      [0.373, 0.412, 0.001, 0.001],
    ],
    0xd59936,
    0xd59936,
    6,
    1
  )
  for (const s of [-1, 1]) {
    oval(0.211, 0.432, s * 0.036, 0.008, 0.008, 0.004, 0x1d1c15, 0x1d1c15, 1, 5, 3)
    rings(
      [
        [-0.055, 0.01, 0.012, 0.013, 0.032 * s, 0],
        [-0.057, -0.113, 0.009, 0.01, 0.034 * s, 0.31],
        [-0.074, -0.167, 0.01, 0.01, 0.039 * s, 0.43],
        [-0.036, -0.396, 0.006, 0.007, 0.047 * s, 1],
      ],
      0x34392e,
      0x34392e,
      5,
      3
    )
    oval(-0.074, 0.027, s * 0.074, 0.203, 0.068, 0.042, 0xe8eceb, 0xe8eceb, 0, 7, 4)
    const step = 16
    for (let j = 0; j <= step; j++) {
      const t = j / step,
        lead = 0.114 + 0.035 * sin(t * PI) - 0.21 * t * t * t
      const tail = lead - (0.256 + 0.079 * sin(t * PI)) * (1 - 0.78 * t ** 6)
      for (let k = 0; k < 4; k++) {
        const u = k / 3
        const c = [0xf6f6f1, 0xfffdf7, 0xe8eae8, j % 2 ? 0xd6d8d6 : 0xf4f2ed][k]
        const id = vertex(
          lerp(lead, tail, u),
          0.022 + 0.036 * sin(PI * u),
          s * (0.063 + 0.759 * t),
          c,
          c,
          2,
          t
        )
        if (j && k) {
          const f =
            s > 0
              ? [id - 5, id - 1, id - 4, id - 4, id - 1, id]
              : [id - 5, id - 4, id - 1, id - 1, id - 4, id]
          idx.push(...f)
        }
      }
    }
    // Splayed primary feathers flex farther than the leading edge.
    for (let j = 0; j < 7; j++) {
      const q = j / 7,
        t = 0.57 + 0.058 * j
      const x = -0.153 - 0.008 * q,
        z = 0.063 + 0.759 * t
      const c = j % 2 ? 0xdfe1e1 : 0xedece8
      const a = vertex(x + 0.088, 0.04, z * s, c, c, 2, t)
      vertex(x + 0.088, 0.04, (z + 0.056) * s, c, c, 2, t + 0.062)
      vertex(x - 0.061 + 0.004 * j, 0.002, (z + 0.127) * s, c, c, 2, t + 0.14)
      vertex(x - 0.069 + 0.004 * j, 0.002, (z + 0.091) * s, c, c, 2, t + 0.119)
      if (s > 0) idx.push(a, a + 1, a + 2, a, a + 2, a + 3)
      else idx.push(a, a + 2, a + 1, a, a + 3, a + 2)
    }
  }
  return geometry()
}
function birds(root, geo, name, limit) {
  const pose = new T.InstancedBufferAttribute(new Float32Array(limit * 4), 4).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('pose', pose)
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: 0x0c0c0b })
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute vec4 pose;attribute vec2 rig;attribute vec3 hen;\n' +
      s.vertexShader
        .replace(
          '#include <color_vertex>',
          '#include <color_vertex>\n vColor.xyz=mix(color,hen,max(0.,pose.w));'
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
    float stroke=pose.x,spread=pose.y,tuck=pose.z;
    if(rig.x==1.){
     transformed.y-=rig.y*.295*tuck;
     transformed.x+=rig.y*(.068*tuck+.017*sin(stroke*.23)*(1.-tuck));
     transformed.z+=rig.y*.023*cos(stroke*.14)*(1.-tuck);
    }else if(rig.x==2.){
     float side=sign(position.z),span=rig.y;
     float amplitude=1.+min(0.,pose.w);
     float upper=.18+(.34+.56*tuck)*sin(stroke)*amplitude;
     float outer=-.036+(.32+.73*tuck)*sin(stroke-.71)*amplitude;
     float a=min(span,.48)*.76,b=max(0.,span-.48)*.76;
     vec3 flying=vec3(position.x-.039*span*sin(stroke-.22),
      position.y+a*sin(upper)+b*sin(outer),side*(.061+a*cos(upper)+b*cos(outer)));
     vec3 resting=vec3(-.297*span+position.x*.31,.06-.048*span,side*(.091-.064*span));
     transformed=mix(resting,flying,spread);
    }else if(rig.x==3.){
     transformed.x-=rig.y*.462*tuck;
     transformed.y+=rig.y*.368*tuck;
    }else if(rig.x==4.){
     transformed.y+=rig.y*(.008*sin(stroke)+.002*cos(stroke*.3));
     transformed.z+=rig.y*.022*sin(.47*stroke);
    }`
        )
  }
  const o = new T.InstancedMesh(geo, m, limit)
  o.name = name
  o.frustumCulled = false
  o.count = 0
  o.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(o)
  return o
}

// Transparent footprints lie just above the same plane as lakeWater.js.
// A duck leaves two widening wave fronts. A wader makes concentric rings.
function ripples(root) {
  const g = new T.PlaneGeometry(3.22, 2.26).rotateX(-PI / 2).translate(-1, 0, 0)
  g.setAttribute(
    'pose',
    new T.InstancedBufferAttribute(new Float32Array(10 * 4), 4).setUsage(T.DynamicDrawUsage)
  )
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
    vertexShader: `
   attribute vec4 pose;
   varying vec2 v;
   varying vec4 wave;
   void main(){
    v=position.xz;wave=pose;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
    fragmentShader: `
   varying vec2 v;
   varying vec4 wave;
   void main(){
    float t=wave.x,l=-v.x;
    float d=length(v*vec2(.63,1.));
    float shade=(1.-smoothstep(.067,.197,d))*wave.w;
    float crest=0.;
    if(wave.y>0.){
     float trail=clamp(l,0.,2.4);
     float side=abs(v.y+wave.z*.033*trail*trail);
     float edge=side-.09-.291*trail+.017*sin(17.*l-7.*t);
     float width=.018+.036*trail+fwidth(side)*.6;
     float ridge=1.-smoothstep(0.,width,abs(edge));
     ridge+=.55*(1.-smoothstep(0.,width,abs(edge+.068+.066*trail)));
     float envelope=smoothstep(-.03,.23,l)*(1.-smoothstep(.28,2.38,l));
     crest=ridge*envelope*(.42+.23*sin(18.*l-t*7.16+v.y*4.));
     crest+=.16*(1.-smoothstep(.017,.048,abs(d-.137)))*(1.-smoothstep(.1,.46,l));
     shade+=.17*envelope*(1.-smoothstep(.1,.23,abs(edge)));
    }else{
     float r=length(v);
     float pulse=.07+.19*smoothstep(-.4,.8,sin(t*.91-r*6.));
     shade*=.45;
     crest=(.5+.5*cos(r*61.-t*6.3))*(1.-smoothstep(.06,.46,r))*pulse;
    }
    float alpha=mix(shade*.62,crest*.52,step(shade,crest))*wave.w;
    gl_FragColor=vec4(mix(vec3(.002,.022,.024),vec3(.64,.83,.84),step(shade,crest)),alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,
  })
  const o = new T.InstancedMesh(g, m, 10)
  o.name = '团结湖水纹'
  o.frustumCulled = false
  o.layers.set(1)
  o.count = 0
  o.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(o)
  return o
}

export function parkLife(scene, d) {
  const root = new T.Group()
  root.name = '湖区鸟群'
  root.visible = false
  scene.add(root)
  const ducks = birds(root, mallard(), '巡游野鸭', 7)
  const egrets = birds(root, egret(), '白鹭', 7)
  const wake = ripples(root)
  root.updateMatrixWorld(true)
  const meshes = [ducks, egrets, wake]
  // Open-water corridor mapped from the shoreline. The route stays east of the arcades and
  // south of the island's trees. Waders depart and land at the same location.
  const path = new T.CatmullRomCurve3(
    [
      [-16.88, 0.323, -287.7],
      [-18.31, 0.76, -287.1],
      [-24, 2.06, -284.6],
      [-39, 3.84, -280],
      [-69, 7.8, -272],
      [-89, 11.4, -248],
      [-85, 16.1, -215],
      [-58, 19.5, -196],
      [-32, 14.7, -211],
      [-41, 9.4, -233],
      [-69, 5.61, -253],
      [-82, 4.2, -278],
      [-62, 3.81, -294],
      [-40, 3.01, -294],
      [-24, 1.82, -291.5],
      [-18.4, 0.64, -288.6],
      [-16.88, 0.323, -287.7],
    ].map((p) => new T.Vector3(...p))
  )
  path.arcLengthDivisions = 360
  path.getLength()
  const mat = new T.Object3D(),
    point = new T.Vector3(),
    ahead = new T.Vector3(),
    back = new T.Vector3()
  function add(mesh, x, y, z, yaw, pitch, roll, scale, a, b, c, e) {
    const i = mesh.count++
    mat.position.set(x, y, z)
    mat.rotation.set(roll, -yaw, pitch, 'YZX')
    mat.scale.setScalar(scale)
    mat.updateMatrix()
    mesh.setMatrixAt(i, mat.matrix)
    mesh.geometry.attributes.pose.setXYZW(i, a, b, c, e)
  }
  let time = 0,
    start = Infinity
  const duration = 33
  const nearest = { x: 0, z: 0 }
  function update(st, dt, economy = false) {
    st.nearDuck = null
    let closest = 46
    time += dt
    const { x, z, alt = 0 } = st
    const range = (x + 17) ** 2 + (z + 287) ** 2
    const close = range < 29 * 29 && alt < 6
    const active = !st.room && x > -414 && x < 285 && z > -568 && z < 139 && alt < 155
    root.visible = active
    if (!active) return
    if (close && time - start > duration + 5) start = Infinity
    if (!Number.isFinite(start) && range < 94 * 94) start = time + (close ? 2.5 : 18)
    if (close && start - time > 2.5) start = time + 2.5
    if (time - start > duration + 17) start = time + 7.7
    for (const o of meshes) o.count = 0
    const distance = (a, b, h = 0) => hypot(a - x, b - z, h - alt)
    function duck(cx, cz, a, sign, scale, hen) {
      const t = time * 0.083 * sign + a
      const u = cx + 4.3 * cos(t),
        v = cz + 6.2 * sin(t)
      const far = distance(u, v)
      if (far < closest) {
        nearest.x = u
        nearest.z = v
        st.nearDuck = nearest
        closest = far
      }
      if (far > (economy ? 54 : 98)) return
      const dir = atan2(sign * 6.2 * cos(t), -sign * 4.3 * sin(t))
      const phase = time * 4.2 + a * 7.69
      const bounce = 0.004 * sin(phase) + 0.003 * cos(phase * 0.77)
      add(
        ducks,
        u,
        waterY + bounce,
        v,
        dir,
        0.019 * cos(phase),
        0.038 * sin(phase * 0.75),
        scale,
        phase,
        0,
        0,
        hen
      )
      if (far < 56)
        add(wake, u, waterY + 0.009, v, dir, 0, 0, scale, time + a, 1, sign, 1 - smooth(26, 56, far))
    }
    duck(-22.44, -278.2, -0.24, 1, 1.07, 0)
    duck(-22.92, -278.48, -0.58, 1, 0.953, 1)
    duck(-22.71, -277.97, 0.13, 1, 0.925, 1)
    duck(-22.9, -210.2, 1.53, -1, 0.99, 1)
    duck(-23.8, -211.7, 1.63, -1, 1.03, 0)
    duck(-23.05, -87.66, 0.23, 1, 1.02, 0)
    duck(-23.21, -87.62, -0.08, 1, 0.956, 1)

    for (let i = 0; i < 3; i++) {
      const t = time - start - i * 0.83,
        q = clamp(t, 0, duration)
      // Ease into takeoff for 1.55 s and flare to a standstill for 2.4 s.
      const a = 1.55,
        b = 2.4,
        L = duration - (a + b) / 2
      const u =
        (q < a ? (0.5 * q * q) / a : q > duration - b ? L - (duration - q) ** 2 / (2 * b) : q - a / 2) / L
      path.getPointAt(u, point)
      const spread = smooth(-0.47, 0.18, t) * (1 - smooth(duration, duration + 0.88, t))
      const tuck = smooth(0.13, 0.93, t) * (1 - smooth(duration - 1.2, duration, t))
      const dir = t < 0 ? 2.774 + 0.087 * sin(time * 0.65 + i) : 0.46
      let yaw = dir,
        pitch = 0,
        roll = 0
      if (t >= 0 && t <= duration) {
        path.getPointAt(min(1, u + 0.003), ahead)
        path.getPointAt(max(0, u - 0.003), back)
        yaw = atan2(ahead.z - back.z, ahead.x - back.x)
        pitch = atan2(ahead.y - back.y, hypot(ahead.z - back.z, ahead.x - back.x)) * 0.59
        roll = clamp(((ahead.z - point.z) * cos(yaw) - (ahead.x - point.x) * sin(yaw)) * 0.94, -0.32, 0.32)
      } else if (t > duration)
        yaw = lerp(0.46, 2.774, smooth(duration + 0.12, duration + 1.91, t)) + 0.083 * sin(time * 0.65 + i)
      const beat = time * TAU * 2.64 + i * 1.83
      const phase = beat + 0.48 * sin(beat * 0.32)
      const X = point.x + i * 0.195,
        Z = point.z + (i === 1 ? 4.33 : i === 2 ? -4.63 : 0) * (1 - 0.55 * tuck)
      const Y = point.y + (0.22 * i - 0.062 * cos(phase)) * tuck + 0.009 * sin(phase * 0.18)
      const far = distance(X, Z, Y)
      if (far > (economy ? 136 : 220)) continue
      add(egrets, X, Y, Z, yaw, pitch, roll, 1 - i * 0.022, phase, spread, tuck, 0)
      if (Y < 1.24 && far < 56)
        add(
          wake,
          X,
          waterY + 0.01,
          Z,
          yaw,
          0,
          0,
          1,
          time + i,
          0,
          0,
          (1 - smooth(0.32, 1.24, Y)) * (1 - smooth(26, 56, far))
        )
    }
    // A loose V above the roofs, with offset wingbeats and short glides.
    for (let j = 0; j < (economy ? 3 : 4); j++) {
      const t = time * 0.083 - 0.054 * j + 0.16
      const X = -72 + 112 * cos(t),
        Z = -252 + 126 * sin(t) + [0, -4.3, 4.5, -8.6][j]
      const Y = 54 + 4 * sin(t * 2.1) + 0.74 * j
      const far = distance(X, Z, Y)
      if (far > (economy ? 178 : 272) || far < 6) continue
      const beat = time * TAU * 2.31 + j * 1.869
      const flap = 1 - smooth(0.46, 0.88, sin(t * 8.4 + j * 0.71))
      add(
        egrets,
        X,
        Y + 0.037 * cos(beat) * flap,
        Z,
        atan2(126 * cos(t), -112 * sin(t)),
        0.024,
        -0.1,
        1.02,
        beat,
        1,
        1,
        flap - 1
      )
    }
    for (const o of meshes) {
      o.visible = o.count > 0
      if (!o.visible) continue
      o.instanceMatrix.needsUpdate = true
      o.geometry.attributes.pose.needsUpdate = true
    }
  }
  return { update }
}
