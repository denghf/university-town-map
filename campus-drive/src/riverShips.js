// Fictional small craft on the Lijiao channel. Metres, +X forward, +Z
// starboard. Keep the same seven route centres as the island scenery.
// Each protected lane extends ±139 m along the bearing and ±21 m across it.
import * as T from 'three'
import { Batch, random } from './geometry.js'
const { sin, cos, atan2, hypot, abs, min, max, PI } = Math
const tau = 2 * PI
export const riverLanes = [
  // x, z, bearing, sense, style, length, beam, angular rate
  [-2010, 45, 0.2, -1, 'boxes', 35, 8.45, 0.021],
  [-1440, 175, 0.21, 1, 'gravel', 36.8, 9.15, 0.022],
  [-695, 665, 0.38, -1, 'work', 19.8, 6.56, 0.035],
  [-208, 725, 0.12, 1, 'boxes', 35.9, 8.72, 0.0226],
  [220, 630, -0.23, -1, 'sand', 35.2, 8.93, 0.023],
  [746, 445, -0.53, 1, 'work', 22.5, 6.98, 0.032],
  [1070, 121, -0.58, -1, 'gravel', 36, 8.84, 0.0205],
]
const cream = 0xeee6cf,
  ink = 0x25373b,
  blue = 0x20616a,
  rust = 0x943c29,
  metal = 0x788b8a,
  ice = 0xc5d4cd,
  orange = 0xe0702b,
  rubber = 0x22292b,
  glass = 0x253e48,
  yellow = 0xebae43
const plank = 0x605045
function track(q, t, out) {
  const p = t * q.rate + q.phase,
    u = p + 0.259 * sin(2 * p)
  const a = sin(u),
    b = cos(u),
    v = 105 * b,
    n = -q.radius * a
  const len = hypot(v, n)
  out.x = a * 105
  out.z = q.radius * b
  out.dx = v / len
  out.dz = n / len
  out.speed = len * q.rate * (1 + 0.518 * cos(2 * p))
  return out
}
function ring(b, x, y, z, r, w, c, n = 12) {
  const point = (a, s, depth) => [x + cos(a) * s, y + sin(a) * s, z + depth]
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      h = a + tau / n
    b.quad(point(a, r, -w), point(a, r, w), point(h, r, w), point(h, r, -w), c)
    const tone = c === orange && i % 3 === 1 ? cream : c
    for (const s of [-w, w])
      b.quad(point(a, r, s), point(h, r, s), point(h, r * 0.59, s), point(a, r * 0.59, s), tone)
  }
}
function line(b, a, d, r, c) {
  const start = new T.Vector3(...a),
    end = new T.Vector3(...d),
    m = end.clone().sub(start).normalize()
  const side = new T.Vector3(abs(m.y) > 0.9 ? 1 : 0, abs(m.y) > 0.9 ? 0 : 1, 0).cross(m).setLength(r)
  const up = side.clone().cross(m)
  const p = (v, s) => [v.x + s.x, v.y + s.y, v.z + s.z]
  const a1 = p(start, side),
    b1 = p(end, side),
    a2 = p(start, up),
    b2 = p(end, up)
  const a3 = p(start, side.negate()),
    b3 = p(end, side),
    a4 = p(start, up.negate()),
    b4 = p(end, up)
  b.quad(a1, b1, b2, a2, c)
  b.quad(a2, b2, b3, a3, c)
  b.quad(a3, b3, b4, a4, c)
  b.quad(a4, b4, b1, a1, c)
}
// Chine, painted waterline, sheer and raised bow are lofted through real
// transverse sections. The wake uses the same stations as the upper hull.
function hull(q, b, f) {
  const { L, W, H, work, boxes, id } = q
  const paint = work ? (id === 2 ? 0xab3922 : 0x195061) : boxes ? 0x224859 : id === 1 ? 0x235454 : 0x4c5556
  const stripe = work ? 0xf0d693 : boxes ? 0xca743c : 0xd4b590
  const stations = [
    [-0.5, 0.71, 0.02],
    [-0.46, 0.94, 0],
    [-0.375, 1, 0],
    [0.27, 1, 0],
    [0.361, 0.93, 0.06],
    [0.428, 0.71, 0.18],
    [0.479, 0.35, 0.37],
    [0.5, 0.035, 0.48],
  ]
  const rib = [
    [0.84, -0.74, -0.016],
    [0.93, 0.32, -0.006],
    [0.96, 0.54, -0.002],
    [1, H - 0.39, 0],
    [1, H - 0.27, 0],
    [1, H - 0.095, 0],
    [1.018, H - 0.04, 0],
    [1.018, H, 0.001],
  ]
  const profile = [0x763723, rust, paint, stripe, paint, rubber, ink]
  function point(i, j, s) {
    const [u, w, lift] = stations[i],
      [v, y, shift] = rib[j]
    return [(u + shift * Math.max(0, u * 2)) * L, y + lift * Math.max(0, y / H) * 1.31, s * w * v * W * 0.5]
  }
  for (let i = 1; i < stations.length; i++) {
    for (const sign of [-1, 1])
      for (let j = 1; j < rib.length; j++) {
        const P = (t, k) => point(t, k, sign)
        const a = P(i - 1, j - 1),
          v = P(i, j - 1),
          c = P(i, j),
          d = P(i - 1, j)
        if (sign === 1) b.quad(a, v, c, d, profile[j - 1])
        else b.quad(v, a, d, c, profile[j - 1])
      }
    b.quad(
      point(i - 1, 7, 1),
      point(i, 7, 1),
      point(i, 7, -1),
      point(i - 1, 7, -1),
      work ? 0x707a73 : 0x707062
    )
  }
  for (const i of [0, 7])
    for (let j = 1; j < rib.length; j++) {
      b.quad(point(i, j - 1, 1), point(i, j - 1, -1), point(i, j, -1), point(i, j, 1), profile[j - 1])
    }
  for (const s of [-1, 1]) {
    const side = s * W * 0.51
    for (let i = 0; i < 5; i++) {
      const x = L * (-0.346 + i * 0.147)
      const y = H - 0.64
      if (i < 4) {
        ring(f, x, y, side, 0.41, 0.115, rubber, 9)
        f.box(x, y + 0.45, side, 0.066, 0.49, 0.066, metal)
      }
      f.box(x + 0.71, H - 0.8, side * 0.984, 0.064, 0.95, 0.05, ink)
    }
    for (let i = 0; i < 4; i++)
      f.box((-0.338 + i * 0.184) * L, H + 0.119, side * 0.89, 0.46, 0.237, 0.21, ink)
    // Forward fairleads, short rail sections and white rub strip.
    for (let i = 4; i <= 6; i++) {
      const a = point(i - 1, 7, s),
        c = point(i, 7, s)
      line(f, a, [a[0], a[1] + 0.74, a[2]], 0.042, ice)
      line(f, [a[0], a[1] + 0.74, a[2]], [c[0], c[1] + 0.74, c[2]], 0.04, ice)
    }
  }
  b.box(L * 0.365, H + 0.245, 0, L * 0.074, 0.41, W * 0.4, ink)
  f.cyl(L * 0.365, H + 0.455, 0, 0.46, 0.5, 0.43, metal, 10)
  f.cyl(L * 0.365, H + 0.9, 0, 0.54, 0.54, 0.083, cream, 10)
}
function cabin(q, b, f) {
  const { W, L, H, id, work } = q
  const x = work ? L * 0.026 : -L * 0.345,
    w = work ? L * 0.262 : 5.32,
    d = W * (work ? 0.76 : 0.805)
  const wall = work ? (id === 2 ? orange : cream) : cream
  const base = H + 0.05,
    deck = base + 1.97,
    glassY = deck + 1.32,
    roof = glassY + 0.787
  b.box(x, base + 0.974, 0, w, 2, d, wall)
  b.box(x, deck - 0.107, 0, w + 0.53, 0.259, d + 0.52, blue)
  b.box(x, deck + 0.344, 0, w * 0.78, 0.75, d * 0.77, cream)
  b.box(x, glassY, 0, w * 0.783, 1.22, d * 0.78, glass)
  b.box(x, roof - 0.141, 0, w * 0.86, 0.28, d * 0.89, work ? orange : cream)
  b.box(x, roof + 0.04, 0, w * 0.795, 0.08, d * 0.82, work ? cream : blue)
  const mast = x - 0.59
  b.box(mast, roof + 1.23, 0, 0.12, 2.47, 0.13, ice)
  b.box(mast, roof + 1.54, 0, 0.16, 0.09, 2.15, cream)
  f.box(mast, roof + 0.78, 0, 0.32, 0.24, 1.04, cream)
  f.box(mast - 0.082, roof + 1.98, 0, 0.21, 0.13, 1.34, metal)
  for (const s of [-1, 1]) {
    const z = d * 0.394 * s
    // A stack, wheelhouse mullions and cabin windows with painted coamings.
    const sx = x - w * 0.49
    b.box(sx, roof - 1.034, z, 0.54, 2.36, 0.53, blue)
    f.box(sx, roof + 0.198, z, 0.575, 0.45, 0.551, ink)
    for (let n = -2; n <= 2; n++) {
      f.box(x + w * 0.193 * n, glassY, z, 0.072, 1.27, 0.078, cream)
      f.box(x + w * 0.396 * s, glassY, n * d * 0.193, 0.082, 1.27, 0.08, cream)
    }
    for (let i = 0; i < 3; i++)
      b.box(x + w * (i - 1) * 0.236, base + 1.25, s * d * 0.506, 0.79, 0.64, 0.072, glass)
    for (let i = 0; i <= 6; i++) {
      const u = x - w * 0.524 + i * w * 0.175
      f.box(u, deck + 0.438, s * d * 0.537, 0.055, 0.825, 0.058, ice)
    }
    for (const h of [0.49, 0.86]) f.box(x, deck + h, s * d * 0.537, w * 1.08, 0.047, 0.053, ice)
    ring(f, x + 0.84, base + 0.89, s * d * 0.533, 0.345, 0.074, orange)
    f.box(x + w * 0.513, base + 0.85, s * d * 0.218, 0.115, 1.63, 0.756, ink)
    f.box(x + w * 0.523, base + 1.24, s * d * 0.218, 0.122, 0.47, 0.51, glass)
    q.lights.push([x + w * 0.389, roof - 0.014, s * d * 0.435, s < 0 ? 0xff2d16 : 0x1dff83, 0.405])
  }
  q.lights.push([mast, roof + 2.49, 0, 0xfff9d0, 0.36], [x - w * 0.43, roof, 0, 0xffe8b8, 0.31])
  b.box(mast, roof + 2.49, 0, 0.235, 0.228, 0.235, cream)
  if (work) q.lights.push([x + 0.66, roof + 0.238, 0, 0xffb126, 0.51])
}
function cargo(q, b, f) {
  const { L, W, H, boxes, work, id } = q
  if (work) {
    // Open towing deck, A-frame, cable reel and folded two-link crane.
    const a = -L * 0.307
    b.box(a, H + 0.066, 0, L * 0.206, 0.102, W * 0.719, plank)
    for (const s of [-1, 1]) {
      const z = W * 0.327 * s
      line(b, [a - 1.46, H, z], [a - 0.64, H + 3.42, z * 0.78], 0.223, yellow)
      line(b, [a + 0.43, H, z], [a - 0.64, H + 3.42, z * 0.78], 0.161, yellow)
      f.box(a + 0.31, H + 0.776, 1.08 * s, 0.94, 1.54, 0.132, ink)
      ring(f, a + 0.31, H + 0.819, 1.13 * s, 0.68, 0.06, orange)
    }
    b.box(a - 0.64, H + 3.426, 0, 0.46, 0.28, W * 0.536, yellow)
    b.box(a + 0.315, H + 0.845, 0, 1.08, 1.06, 1.99, metal)
    for (let i = 0; i < 6; i++) f.box(a + 0.315, H + 1.394, (i - 2.5) * 0.29, 0.875, 0.078, 0.076, ink)
    const c = L * 0.211
    b.cyl(c, H, 0, 0.49, 0.54, 0.8, orange, 8)
    line(b, [c, H + 0.57, 0], [c - 0.4, H + 3.47, 0.11], 0.367, orange)
    line(b, [c - 0.4, H + 3.47, 0.11], [c + 2.69, H + 2.31, 0.13], 0.294, yellow)
    line(f, [c + 2.69, H + 2.31, 0.13], [c + 2.55, H + 0.66, 0.12], 0.055, ink)
    for (let i = 0; i < 5; i++) f.box(a - 1.545, H + 0.55, i * 0.53 - 1.06, 0.173, 0.785, 0.316, blue)
    return
  }
  const length = L * 0.524,
    x = L * 0.049,
    width = W * 0.79
  b.box(x, H + 0.354, 0, length, 0.88, width, ink)
  for (const s of [-1, 1]) {
    b.box(x, H + 0.529, s * (width * 0.5 + 0.074), length + 0.44, 1.08, 0.27, boxes ? blue : rust)
    b.box(x + s * length * 0.5, H + 0.527, 0, 0.25, 1.08, width, boxes ? blue : rust)
    f.box(x, H + 1.115, s * width * 0.5, length + 0.52, 0.097, 0.46, ice)
    for (let i = 0; i <= 13; i++) {
      const X = x + (i / 13 - 0.5) * length
      f.box(X, H + 0.517, s * (width * 0.5 + 0.205), 0.139, 1.06, 0.13, metal)
    }
  }
  if (boxes) {
    const paint = [0xb04b34, 0x1d647e, 0xccc1a6, 0x304665, 0x1e756a, 0xc26b36]
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) {
        const u = (i - 1) * length * 0.326 + x,
          z = (j - 0.5) * width * 0.462,
          l = length * 0.313,
          v = width * 0.446
        const tone = paint[(id * 5 + j + 2 * i) % 6]
        b.box(u, H + 1.98, z, l, 2.51, v, tone)
        for (let k = 0; k < 12; k++) {
          const a = (k / 11 - 0.5) * l * 0.93
          f.box(u + a, H + 3.262, z, 0.091, 0.035, v * 0.95, tone)
          f.box(u + a, H + 2.12, z + (j ? 1 : -1) * v * 0.5, 0.072, 2.1, 0.074, tone)
        }
        for (const t of [-0.33, 0.33]) f.box(u + l * 0.505, H + 2.04, z + t * v, 0.036, 2.17, 0.055, ice)
        f.box(u + 0.28 * l, H + 2.845, z + (j ? 1 : -1) * v * 0.508, 1.33, 0.23, 0.041, cream)
      }
  } else {
    const rng = random(38 + id),
      a = q.style === 'sand' ? 0xba9068 : 0x5c5954
    const grid = []
    for (let i = 0; i <= 18; i++) {
      const X = x + (i / 18 - 0.5) * length * 0.986,
        row = []
      for (let j = 0; j <= 6; j++) {
        const v = j / 6,
          Z = (v - 0.5) * width * 0.994
        const lift = sin(PI * v) * (0.49 + 0.73 * abs(sin((i / 18) * 3 * PI)) + 0.29 * rng())
        row.push([X, H + 0.964 + lift, Z])
        if (i && j) b.quad(grid[i - 1][j - 1], grid[i - 1][j], row[j], row[j - 1], a)
      }
      grid.push(row)
    }
  }
}

// Surface highlights are bound to local plating. Soot and drips do not
// slide around on the hull when the ship yaws into a turn.
function enamel(fx) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, fx)
    s.vertexShader =
      'varying vec3 plate; varying float windowMask;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   plate=position;
   windowMask=1.-step(.005,distance(color.rgb,vec3(.0185,.0482,.0648)));
  `
      )
    s.fragmentShader =
      'varying vec3 plate; varying float windowMask; uniform float midnight,evening;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   float stain=sin(plate.x*22.5+sin(plate.z*12.4))+sin(plate.x*4.63);
   float wetLine=(1.-smoothstep(.36,1.87,plate.y))*(.68+.24*sin(plate.y*13.));
   outgoingLight*=1.-wetLine*.27+stain*.059*(1.-smoothstep(.55,3.3,plate.y));
   if(windowMask>.5){
    float shutter=.63+.27*sin(plate.z*3.+plate.x*.62);
    outgoingLight+=vec3(.052,.117,.159)*(.84+.21*stain)*(1.-midnight)
      +vec3(1.,.546,.182)*shutter*(midnight*.95+evening*.08);
   }
   #include <opaque_fragment>
  `
      )
  }
  return m
}
const foamVertex = `
 attribute vec4 field;
 attribute vec3 emit;
 varying vec4 foam;
 varying vec3 colour;
 #include <fog_pars_vertex>
 void main(){
  vec4 mvPosition=modelViewMatrix*vec4(position,1.);
  foam=field;colour=emit;
  if(field.z>2.5){
   float radius=field.w*(1.+min(.91,-mvPosition.z*.00135));
   mvPosition.xy+=field.xy*radius;
   mvPosition.z+=.073;
  }
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`
const foamFragment = `
 uniform float clock,midnight,cloudy,evening;
 uniform sampler2D grain;
 varying vec4 foam;
 varying vec3 colour;
 #include <fog_pars_fragment>
 void main(){
  float x=abs(foam.x),a=foam.y;
  float level=foam.w,night=smoothstep(.15,.93,midnight);
  vec3 rgb=vec3(.0);
  float alpha=0.;
  if(foam.z>2.5){
   float d=length(foam.xy);
   float core=1.-smoothstep(.19,.345,d);
   rgb=colour*(.87+core*2.4+night*.73);
   alpha=core+pow(max(0.,1.-d),2.)*(.25+night+.32*evening);
  }else if(foam.z>1.5){
   rgb=vec3(.012,.026,.032);
   alpha=.49*(1.-smoothstep(.36,1.,x*x+pow(abs(a-.5)*2.,4.)));
  }else{
   vec2 q=vec2(foam.x,a);
   float r=texture2D(grain,q*vec2(.034,.151)+vec2(.002,-.025)*clock).r;
   float h=texture2D(grain,q*vec2(.069,.207)+vec2(-.005,-.03)*clock).r;
   if(foam.z<.5){
    float edge=.81+.066*(r-.5)+.022*sin(a*33.-clock*1.18);
    float curl=(1.-smoothstep(.04,.2,abs(x-edge)))*(.26+.74*h);
    float wash=1.-smoothstep(.09,.75,x);
    float ripple=.5+.5*sin(a*84.-clock*3.1+2.25*r+x*6.);
    alpha=(.12+.21*r+.15*wash+.25*ripple*wash+.4*curl)
     *level*(1.-smoothstep(.06,1.,a))*(1.-smoothstep(.87,1.,x));
   }else{
    alpha=(.63+.42*h)*level*(1.-smoothstep(.25,1.,x))*(1.-smoothstep(.02,.9,a));
   }
   rgb=mix(vec3(.32,.62,.58),vec3(.91,.965,.94),.39*h+.47*r+.1);
   rgb*=1.-.23*cloudy-.62*night;
  }
  gl_FragColor=vec4(rgb,min(1.,alpha));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`
// All moving foam, contact shading and navigation halos share one transparent
// draw. No texture allocation, reflection pass, light or extra depth pass.
function wakes(root, fx) {
  const n = 7 * 46,
    data = new Float32Array(n * 40),
    index = new Uint16Array(n * 6)
  for (let i = 0, j = 0; i < n; i++, j += 6) {
    index[j] = i * 4
    index[j + 1] = i * 4 + 1
    index[j + 2] = i * 4 + 2
    index[j + 3] = i * 4
    index[j + 4] = i * 4 + 2
    index[j + 5] = i * 4 + 3
  }
  const g = new T.BufferGeometry(),
    stream = new T.InterleavedBuffer(data, 10)
  stream.setUsage(T.DynamicDrawUsage)
  g.setIndex(new T.BufferAttribute(index, 1))
  for (const [name, size, offset] of [
    ['position', 3, 0],
    ['field', 4, 3],
    ['emit', 3, 7],
  ]) {
    g.setAttribute(name, new T.InterleavedBufferAttribute(stream, size, offset))
  }
  const uniforms = { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...fx }
  const mat = new T.ShaderMaterial({
    vertexShader: foamVertex,
    fragmentShader: foamFragment,
    uniforms,
    transparent: true,
    forceSinglePass: true,
    side: T.DoubleSide,
    depthWrite: false,
    fog: true,
    polygonOffset: true,
    polygonOffsetFactor: -1.6,
    polygonOffsetUnits: -3,
  })
  const mesh = new T.Mesh(g, mat)
  mesh.name = '沥滘水道 · 航迹、航灯与水线'
  mesh.frustumCulled = false
  mesh.renderOrder = 1
  root.add(mesh)
  let at = 0,
    boat
  const point = new T.Vector3(),
    lamp = new T.Color(),
    sample = {}
  function vertex(x, y, z, u, v, k, p, C) {
    data[at++] = x
    data[at++] = y
    data[at++] = z
    data[at++] = u
    data[at++] = v
    data[at++] = k
    data[at++] = p
    data[at++] = C?.r || 0
    data[at++] = C?.g || 0
    data[at++] = C?.b || 0
  }
  function plane(x, z, u, v, k, p) {
    // Clip only peripheral foam to the protected navigation rectangle.
    x = max(-138.65, min(138.65, x))
    z = max(-20.68, min(20.68, z))
    vertex(boat.x + boat.c * x - boat.s * z, 0.117, boat.z + boat.s * x + boat.c * z, u, v, k, p)
  }
  function cross(o, t, z, u, v, k, p) {
    plane(o.x + o.dx * t - o.dz * z, o.z + o.dz * t + o.dx * z, u, v, k, p)
  }
  const shoulder = [
    [0.5, 0.012],
    [0.467, 0.231],
    [0.391, 0.413],
    [0.262, 0.494],
    [-0.104, 0.524],
    [-0.47, 0.614],
  ]
  const contact = [
    [-1, 0],
    [1, 0],
    [1, 1],
    [-1, 1],
  ]
  const glow = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]
  const sides = [-1, 1]
  function draw(q, t, near, low) {
    boat = q
    const { L, W, now: o } = q
    const energy = min(1, o.speed * 0.361)
    const steps = near ? (low ? 12 : 20) : 8
    const age = q.work ? 11.2 : 16.4
    let ax, az, bx, bz, prev
    for (let i = 0; i <= steps; i++) {
      const v = i / steps,
        h = track(q, t - v * age, sample)
      const w = W * (0.36 + 0.82 * v) + 0.18 * sin(v * 16 - t * 0.833)
      const x = h.x - L * 0.477 * h.dx,
        z = h.z - L * 0.477 * h.dz
      const X = x - h.dz * w,
        Z = z + h.dx * w,
        U = x + h.dz * w,
        V = z - h.dx * w
      const amp = min(1, h.speed * 0.38) * (0.39 + energy * 0.67)
      if (i) {
        plane(ax, az, 1, prev, 0, amp)
        plane(bx, bz, -1, prev, 0, amp)
        plane(U, V, -1, v, 0, amp)
        plane(X, Z, 1, v, 0, amp)
      }
      ax = X
      az = Z
      bx = U
      bz = V
      prev = v
    }
    if (near) {
      for (const side of sides) {
        let start, startW, startV
        for (const [fraction, beam] of shoulder) {
          const v = 0.5 - fraction,
            X = L * fraction,
            D = side * W * beam
          if (start != null) {
            cross(o, start, startW, 0, startV, 1, energy)
            cross(o, start, startW + side * (0.89 + startV * 4.5), 1, startV, 1, energy)
            cross(o, X, D + side * (0.89 + v * 4.5), 1, v, 1, energy)
            cross(o, X, D, 0, v, 1, energy)
          }
          start = X
          startW = D
          startV = v
        }
      }
      for (const [u, v] of contact) cross(o, L * (v - 0.5) * 1.18, W * 0.79 * u, u, v, 2, 1)
    }
    for (const [x, y, z, c, r] of q.lights) {
      point.set(x, y, z).applyMatrix4(q.root.matrixWorld)
      lamp.setHex(c)
      const amber = c === 0xffb126,
        blink = amber ? 0.18 + 0.82 * max(0, cos(t * 4.5 + q.phase)) ** 5 : 1
      lamp.multiplyScalar(blink)
      for (const [u, v] of glow) vertex(point.x, point.y, point.z, u, v, 3, r, lamp)
    }
  }
  return {
    draw,
    finish() {
      mesh.visible = at > 0
      if (at) {
        g.setDrawRange(0, (at / 40) * 6)
        stream.clearUpdateRanges()
        stream.addUpdateRange(0, at)
        stream.needsUpdate = true
      }
      at = 0
    },
  }
}
export function riverShips(root, rand, fx) {
  const material = enamel(fx),
    foam = wakes(root, fx)
  const boats = riverLanes.map(([x, z, a, d, style, L, W, rate], id) => {
    // Retain the old two draws from the world seed per boat. The trees on
    // the river bank must not shift when a new boat is added to the art kit.
    const roll = rand() * tau,
      phase = rand() * PI
    const obj = new T.Group(),
      work = style === 'work',
      boxes = style === 'boxes'
    const q = {
      id,
      x,
      z,
      a,
      rate,
      L,
      W,
      work,
      boxes,
      style,
      c: cos(a),
      s: sin(a),
      radius: (work ? 12 : 10.6) * d,
      root: obj,
      H: work ? 1.49 : 2.39,
      roll,
      phase,
      lights: [],
      now: {},
    }
    obj.name =
      '沥滘水道 · ' +
      (work ? '港作拖轮' : boxes ? '集装箱船' : style === 'sand' ? '运砂驳船' : '散货驳船') +
      ' ' +
      (id + 1)
    root.add(obj)
    const b = new Batch(),
      f = new Batch()
    hull(q, b, f)
    cabin(q, b, f)
    cargo(q, b, f)
    b.build(obj, material, false, false, '船体与上层建筑')
    q.fine = f.build(obj, material, false, false, '护舷、绞盘与栏杆')
    return q
  })
  return {
    update(x, z, alt = 0, low = false) {
      const t = fx.clock.value,
        reach = low ? 1020 : 1550,
        detail = low ? 237 : 390
      for (const q of boats) {
        const o = track(q, t, q.now),
          p = q.root
        const X = q.x + q.c * o.x - q.s * o.z,
          Z = q.z + q.s * o.x + q.c * o.z
        const distance = (X - x) ** 2 + (Z - z) ** 2 + alt * alt
        p.visible = distance < reach * reach
        if (!p.visible) continue
        const near = distance < detail * detail
        q.fine.visible = near
        const v = t * (q.work ? 1.39 : 0.96) + q.roll
        p.position.set(X, 0.087 + 0.042 * sin(v * 1.27), Z)
        p.rotation.set(0.014 * sin(v), -q.a - atan2(o.dz, o.dx), 0.0043 * sin(v * 0.85), 'YXZ')
        p.updateMatrixWorld(true)
        if (distance < (low ? 736 : 1160) ** 2) foam.draw(q, t, near, low)
      }
      foam.finish()
    },
  }
}
