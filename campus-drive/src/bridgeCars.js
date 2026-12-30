// Original reduced silhouettes for the expressway. No textures and no
// animated light sources. Each family uses one single-pass instanced draw.
import * as T from 'three'
import { Batch } from './geometry.js'
const { sin, cos, PI } = Math
export const sizes = [
  { name: '小客车', w: 1.86, h: 1.48, l: 4.72, axle: 2.78, r: 0.334, front: 0.68, back: 0.748 },
  { name: '厢式货车', w: 2.33, h: 3.27, l: 7.24, axle: 4.06, r: 0.435, front: 0.75, back: 0.713 },
  { name: '城际大巴', w: 2.51, h: 3.48, l: 11.94, axle: 6.18, r: 0.502, front: 0.94, back: 0.99 },
]
const plain = 0,
  paint = 1,
  glass = 2,
  head = 3,
  tail = 4,
  amber = 5,
  windows = 6,
  hub = 7,
  sign = 8
const tire = 0x16191b,
  black = 0x132129,
  chrome = 0xb1bdc3,
  white = 0xe3e4df,
  blue = 0x163e70
class Hull extends Batch {
  constructor() {
    super()
    this.kind = plain
    this.codes = []
    this.style = 0
  }
  quad(a, b, c, d, tone) {
    super.quad(a, b, c, d, tone)
    const id = this.kind + 10 * this.style
    this.codes.push(id, id, id, id)
  }
  face(x, y, z, w, h, c) {
    this.quad(
      [x - w / 2, y - h / 2, z],
      [x + w / 2, y - h / 2, z],
      [x + w / 2, y + h / 2, z],
      [x - w / 2, y + h / 2, z],
      c
    )
  }
  side(x, y, z, d, h, c) {
    this.quad(
      [x, y - h / 2, z - d / 2],
      [x, y - h / 2, z + d / 2],
      [x, y + h / 2, z + d / 2],
      [x, y + h / 2, z - d / 2],
      c
    )
  }
  roof(x, y, z, w, d, c) {
    this.quad(
      [x - w / 2, y, z + d / 2],
      [x + w / 2, y, z + d / 2],
      [x + w / 2, y, z - d / 2],
      [x - w / 2, y, z - d / 2],
      c
    )
  }
  roundedBody(y, z, w, h, l, r, tone) {
    // Clipped corners and return panes catch side light on the cab.
    const x = w * 0.5,
      a = z - l * 0.5,
      b = z + l * 0.5
    const p = [
      [-x, a + r],
      [-x + r, a],
      [x - r, a],
      [x, a + r],
      [x, b - r],
      [x - r, b],
      [-x + r, b],
      [-x, b - r],
    ]
    const lo = y - 0.5 * h,
      hi = y + 0.5 * h
    for (let i = 0; i < p.length; i++) {
      const [u, v] = p[i],
        [c, d] = p[(i + 1) % p.length]
      this.quad([u, lo, v], [c, lo, d], [c, hi, d], [u, hi, v], tone)
    }
    this.roof(0, hi, z, w - 2 * r, l, tone)
    for (const k of [-1, 1])
      this.quad([x * k, hi, a + r], [(x - r) * k, hi, a], [(x - r) * k, hi, b], [x * k, hi, b - r], tone)
  }
  finish() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3))
    g.setAttribute('mode', new T.Float32BufferAttribute(this.codes, 1))
    g.setIndex(this.ii)
    g.computeVertexNormals()
    return g
  }
}

// Sleek saloon profile, with a long glasshouse and short rear deck.
function sedan(b) {
  // z, lower half-width, belt height, glass top, roof half-width
  const sections = [
    [-2.36, 0.75, 0.765, 0.797, 0.61],
    [-2.12, 0.867, 0.798, 0.845, 0.754],
    [-1.31, 0.924, 0.875, 0.936, 0.843],
    [-1.065, 0.928, 0.893, 0.952, 0.835],
    [-0.275, 0.93, 0.929, 1.445, 0.705],
    [0.17, 0.93, 0.946, 1.478, 0.702],
    [0.88, 0.927, 0.978, 1.433, 0.69],
    [1.57, 0.912, 1.005, 1.074, 0.772],
    [2.18, 0.881, 0.94, 1.006, 0.765],
    [2.36, 0.782, 0.896, 0.948, 0.704],
  ]
  const ring = ([z, w, y, h, r]) => [
    [-w * 0.94, 0.208, z],
    [-w, 0.37, z],
    [-w, y, z],
    [-r, h, z],
    [0, h + 0.032, z],
    [r, h, z],
    [w, y, z],
    [w, 0.37, z],
    [w * 0.94, 0.208, z],
  ]
  for (let i = 1; i < sections.length; i++) {
    const a = ring(sections[i - 1]),
      d = ring(sections[i])
    for (let j = 0; j < 8; j++) {
      const pane = (j === 2 || j === 5) && i >= 4 && i <= 7
      const windshield = (j === 3 || j === 4) && (i === 4 || i === 7)
      b.kind = pane || windshield ? glass : j === 0 || j === 7 ? plain : paint
      b.quad(
        a[j],
        a[j + 1],
        d[j + 1],
        d[j],
        b.kind === glass ? 0x203745 : b.kind === paint ? 0xfcfcfc : 0x303a42
      )
    }
  }
  b.kind = paint
  b.face(0, 0.489, -2.36, 1.5, 0.57, white)
  b.face(0, 0.56, 2.36, 1.565, 0.69, white)
  b.kind = plain
  b.roof(0, 0.202, 0, 1.65, 4.5, black)
  b.face(0, 0.387, -2.373, 1.185, 0.193, black)
  b.face(0, 0.605, -2.373, 0.806, 0.164, black)
  b.face(0, 0.696, 2.369, 1.49, 0.085, black)
  b.face(0, 0.284, 2.37, 1.43, 0.134, tire)
  b.face(0, 0.506, -2.389, 0.425, 0.14, blue)
  b.face(0, 0.531, 2.376, 0.442, 0.14, blue)
  b.face(0, 0.82, 2.374, 0.127, 0.054, chrome)
  for (const s of [-1, 1]) {
    const p = (x, y, z) => [s * x, y, z]
    b.quad(
      p(0.93, 0.936, 0.075),
      p(0.931, 0.95, 0.162),
      p(0.705, 1.482, 0.162),
      p(0.705, 1.482, 0.075),
      black
    )
    b.quad(
      p(0.931, 0.9, -1.06),
      p(0.934, 0.904, -0.986),
      p(0.717, 1.443, -0.234),
      p(0.71, 1.443, -0.296),
      black
    )
    b.quad(p(0.701, 1.434, 0.75), p(0.703, 1.434, 0.88), p(0.925, 1.001, 1.57), p(0.925, 1, 1.241), black)
    b.side(0.939 * s, 0.8, -0.066, 0.18, 0.03, chrome)
    b.side(0.936 * s, 0.853, 1.001, 0.18, 0.033, chrome)
    b.box(0.964 * s, 0.958, -0.726, 0.206, 0.102, 0.152, black)
    b.face(0.564 * s, 0.687, -2.376, 0.379, 0.153, black)
    b.kind = head
    b.face(0.573 * s, 0.68, -2.384, 0.332, 0.096, 0xfff3dd)
    b.quad(
      p(0.738, 0.631, -2.378),
      p(0.88, 0.683, -2.104),
      p(0.88, 0.781, -2.104),
      p(0.738, 0.736, -2.378),
      0xcae8ff
    )
    b.kind = tail
    b.face(0.57 * s, 0.748, 2.38, 0.401, 0.102, 0xff2834)
    b.quad(
      p(0.739, 0.695, 2.372),
      p(0.897, 0.742, 2.174),
      p(0.897, 0.836, 2.174),
      p(0.739, 0.806, 2.372),
      0xef1925
    )
    b.kind = plain
  }
}
function commercial(b, type) {
  const coach = type === 2,
    { w, l, front, back } = sizes[type],
    x = w / 2,
    z = l / 2
  b.kind = plain
  b.box(0, 0.547, 0, w * 0.89, 0.388, l * 0.97, tire, 0, true)
  if (coach) {
    b.kind = paint
    b.roundedBody(1.076, 0, w, 1.494, l, 0.215, white)
    b.kind = windows
    b.roundedBody(2.45, 0, w * 0.984, 1.27, l * 0.996, 0.196, 0x172e3e)
    b.kind = plain
    b.roundedBody(3.168, 0, w * 0.95, 0.189, l * 0.978, 0.158, 0xe6e6dd)
    b.box(0, 3.37, 0.16, 1.877, 0.218, 4.46, 0xc8cdd0, 0, true)
    for (let a of [-1, 1])
      for (let i = 0; i < 5; i++) b.roof(0, 3.486, 0.86 * a + 0.114 * i, 1.46, 0.054, 0x66777a)
    b.kind = glass
    b.face(0, 2.115, -z - 0.021, 2.077, 1.824, 0x182e3b)
    b.kind = plain
    b.face(0, 1.199, -z - 0.025, 2.085, 0.098, black)
    b.face(0, 0.533, -z - 0.027, 1.934, 0.18, black)
    for (const k of [-1, 1]) {
      b.quad(
        [0.12 * k, 1.27, -z - 0.024],
        [0.754 * k, 1.43, -z - 0.024],
        [0.754 * k, 1.46, -z - 0.024],
        [0.12 * k, 1.3, -z - 0.024],
        black
      )
      b.quad(
        [k * 1.021, 1.233, -z - 0.022],
        [k * 1.231, 1.262, -z + 0.18],
        [k * 1.231, 2.902, -z + 0.18],
        [k * 1.021, 2.998, -z - 0.02],
        0x22343b
      )
      b.face(k * 0.727, 0.92, -z - 0.019, 0.567, 0.267, black)
    }
    b.face(0, 0.867, -z - 0.024, 0.171, 0.151, chrome)
    b.face(0, 2.902, -z - 0.026, 1.782, 0.325, black)
    b.kind = sign
    b.face(0, 2.914, -z - 0.034, 1.24, 0.056, 0xffbf5e)
    b.kind = plain
    for (let i = 0; i < 4; i++) b.face(0, 1.142 + 0.115 * i, z + 0.016, 1.798, 0.051, 0x374d57)
    for (let s of [-1, 1]) {
      b.side(s * (x + 0.012), 1.722, 0, l * 0.945, 0.19, 0xf1dbb3)
      b.side(s * (x + 0.013), 0.514, 0, l * 0.945, 0.122, 0xd3d7dc)
      for (let i = 0; i < 9; i++) b.side(s * (x * 0.985), 2.45, -4.62 + i * 1.15, 0.056, 1.274, 0x101b21)
      for (let i = 0; i < 5; i++) b.side(s * (x + 0.018), 1.076, -2.21 + i * 1.12, 0.029, 1.014, 0x253740)
      b.box((x + 0.084) * s, 2.574, -z + 0.145, 0.2, 0.495, 0.15, black)
      b.box((x + 0.032) * s, 2.833, -z + 0.296, 0.229, 0.059, 0.394, black)
      b.quad(
        [s * (x + 0.02), 0.65, 1.84],
        [s * (x + 0.02), 0.85, 1.19],
        [s * (x + 0.02), 1.6, 4.35],
        [s * (x + 0.02), 1.6, 5.112],
        0xe9dfcb
      )
    }
    b.side(x + 0.014, 1.524, -4.71, 1.17, 2.217, 0x162935)
    b.side(x + 0.019, 1.524, -4.71, 0.051, 2.217, chrome)
  } else {
    b.kind = paint
    b.roundedBody(1.526, -z + 1.084, 2.18, 2.168, 2.16, 0.169, white)
    b.kind = plain
    b.box(0, 2.081, 1.106, 2.33, 2.377, 5.026, 0xe6e6df)
    b.roof(0, 3.278, 1.108, 2.08, 4.88, 0xd1d6d6)
    b.quad(
      [-0.927, 2.6, -3.446],
      [0.927, 2.6, -3.446],
      [1.052, 3.237, -1.463],
      [-1.052, 3.237, -1.463],
      0xd9e0dd
    )
    b.face(0, 0.692, -z - 0.03, 1.873, 0.289, 0x353b3d)
    for (const k of [-1, 1]) {
      b.quad(
        [k * 0.927, 2.6, -3.446],
        [k * 1.052, 3.237, -1.463],
        [k * 1.052, 2.6, -1.463],
        [k * 1.03, 2.56, -1.481],
        0xb4c1c4
      )
      b.side(k * 1.1, 1.275, -2.117, 0.246, 0.059, black)
      b.side(k * 1.097, 1.958, -2.181, 0.054, 0.948, black)
      b.side(k * 1.097, 1.511, -2.691, 1.465, 0.047, black)
    }
    b.face(0, 1.062, -z - 0.013, 1.37, 0.47, black)
    for (let j = 0; j < 3; j++) b.face(0, 0.927 + j * 0.132, -z - 0.026, 1.254, 0.04, chrome)
    b.kind = glass
    b.face(0, 1.989, -z - 0.017, 1.856, 0.963, 0x1a3344)
    b.kind = plain
    b.face(0, 1.487, -z - 0.021, 1.848, 0.045, black)
    b.face(0, 1.221, -z - 0.03, 0.184, 0.067, chrome)
    for (let x of [-0.418, 0.44])
      b.quad(
        [x - 0.313, 1.635, -z - 0.024],
        [x + 0.158, 1.509, -z - 0.024],
        [x + 0.158, 1.545, -z - 0.024],
        [x - 0.313, 1.657, -z - 0.024],
        black
      )
    b.kind = plain
    for (let s of [-1, 1]) {
      b.kind = glass
      b.side(1.097 * s, 1.991, -2.691, 1.423, 0.903, 0x213c4c)
      b.kind = plain
      b.side(1.169 * s, 1.27, 1.08, 4.889, 0.093, 0xcc4030)
      b.side(1.17 * s, 2.909, 1.08, 4.94, 0.042, chrome)
      b.face(0.63 * s, 2.086, z + 0.015, 0.041, 2.21, 0x798a92)
      b.box(1.221 * s, 1.872, -3.482, 0.175, 0.388, 0.15, black)
      for (let i = 0; i < 10; i++) b.side(1.17 * s, 2.253, -1.188 + i * 0.485, 0.039, 1.727, 0xaab3b5)
    }
    b.face(0, 2.083, z + 0.017, 0.032, 2.373, 0x819096)
  }
  b.kind = plain
  b.face(0, 0.687, z + 0.012, w * 0.92, 0.277, 0x35434a)
  for (let s of [-1, 1]) {
    b.face(0, 0.617, s * (z + 0.054), 0.472, 0.162, 0xe8b337)
    b.kind = head
    b.face(0.698 * x * s, front, -z - 0.039, 0.437, 0.183, 0xf7fadf)
    b.kind = tail
    b.face(0.763 * x * s, back, z + 0.036, 0.27, coach ? 0.556 : 0.173, 0xea3030)
    b.kind = amber
    for (let j = 0; j < 4; j++)
      b.side((x + 0.021) * s, 0.635, -0.29 * l + j * l * 0.201, 0.157, 0.067, 0xffbe47)
    b.face(0.77 * x * s, coach ? 3.116 : 3.126, z + 0.03, 0.169, 0.084, 0xe6411e)
  }
}
function wheels(b, type) {
  const { w, axle, r } = sizes[type]
  for (let side of [-1, 1])
    for (let end of [-1, 1]) {
      const x = side * (w * 0.5 + 0.033),
        z = end * axle * 0.5,
        div = 12
      const pt = (i, u = 1, d = 0) => [
        x + side * d,
        r + r * u * cos((PI * 2 * i) / div),
        z + r * u * sin((PI * 2 * i) / div),
      ]
      for (let i = 0; i < div; i++) {
        b.kind = plain
        b.quad(pt(i), pt(i + 1), pt(i + 1, 1, -0.247), pt(i, 1, -0.247), tire)
        b.quad(pt(i), pt(i, 0.635), pt(i + 1, 0.635), pt(i + 1), 0x191c1f)
        b.kind = hub
        b.quad(
          pt(i, 0.635, 0.012),
          pt(i + 1, 0.635, 0.012),
          pt(i + 1, 0.17, 0.012),
          pt(i, 0.17, 0.012),
          i % 2 ? chrome : 0x52616b
        )
      }
      b.kind = plain
      b.side(x + side * 0.016, r, z, 0.106, 0.106, chrome)
    }
}

function shell(b, type) {
  // All three distant silhouettes share a single draw. Inactive profiles
  // collapse in the vertex shader, so only one writes fragments per car.
  const { w, l, h, front, back } = sizes[type],
    z = l / 2,
    x = w / 2
  b.style = type + 1
  b.kind = paint
  if (type === 0) {
    b.box(0, 0.607, 0, w, 0.675, l, white, 0, true)
    b.kind = glass
    b.quad([-x, 0.938, -1.25], [x, 0.938, -1.25], [0.683, h, -0.28], [-0.683, h, -0.28], 0x213442)
    b.quad([-x, 0.938, 1.56], [x, 0.938, 1.56], [0.678, h, 0.87], [-0.678, h, 0.87], 0x213442)
    for (let s of [-1, 1])
      b.quad(
        [x * s, 0.928, -1.25],
        [x * s, 0.928, 1.56],
        [0.678 * s, h, 0.87],
        [0.683 * s, h, -0.28],
        0x213442
      )
    b.kind = paint
    b.roof(0, h, 0.295, 1.37, 1.15, white)
  } else if (type === 1) {
    b.box(0, 1.468, -2.525, 2.247, 2.106, 2.16, white, 0, true)
    b.kind = glass
    b.face(0, 1.996, -z - 0.02, 2.05, 0.965, 0x243441)
    b.kind = plain
    b.box(0, 2.084, 1.073, w, 2.37, 5.07, white, 0, true)
  } else {
    b.box(0, 1.173, 0, w, 1.628, l, white, 0, true)
    b.kind = windows
    b.box(0, 2.478, 0, w * 0.99, 1.365, l * 0.988, 0x213341, 0, true)
    b.kind = plain
    b.roof(0, 3.195, 0, 2.442, 11.784, white)
  }
  b.kind = plain
  b.box(0, 0.25, 0, w * 0.904, 0.46, l * 0.855, tire, 0, true)
  for (let s of [-1, 1]) {
    b.kind = head
    b.face(0.649 * x * s, front, -z - 0.063, 0.527, 0.263, 0xfff5d5)
    b.kind = tail
    b.face(0.664 * x * s, back, z + 0.063, 0.515, 0.261, 0xff2635)
  }
}
function bodyMaterial(fx) {
  const material = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    transparent: true,
    forceSinglePass: true,
  })
  material.name = '南沙港快速 · 车身与灯组'
  material.onBeforeCompile = (s) => {
    s.uniforms.twilight = fx.midnight
    s.uniforms.wetDay = fx.cloudy
    s.vertexShader =
      `
   attribute float mode;
   attribute vec4 tint;
   attribute vec4 motion;
   uniform float twilight,wetDay;
   varying vec3 radiance;
   varying float fade,glint;
  ` +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   float variant=floor(mode*.1),part=mode-10.*variant;
   if(variant>0.&&abs(variant-motion.x)>.5)transformed=vec3(0.);
   fade=tint.a;
   glint=0.;
   vec3 illum=vec3(0.);
   float dark=clamp(twilight+.29*wetDay,0.,1.);
   float brightness=.1+dark*1.97;
   if(part==1.){vColor.rgb*=tint.rgb;glint=.049;}
   else if(part==2.){glint=.22;}
   else if(part==3.)illum=vec3(1.,.95,.79)*brightness;
   else if(part==4.)illum=vec3(1.36,.016,.008)*(.25+dark);
   else if(part==5.)illum=vec3(1.,.33,.024)*dark;
   else if(part==6.){
    glint=.19;illum=vec3(.13,.099,.074)*twilight;
   }
   else if(part==7.){
    vec2 axle=motion.x<1.5?vec2(.334,1.39):motion.x<2.5?vec2(.435,2.03):vec2(.502,3.09);
    axle.y*=sign(position.z);
    float c=cos(motion.y),r=sin(motion.y);
    transformed.yz=axle+mat2(c,-r,r,c)*(transformed.yz-axle);
   }else if(part==8.)illum=vec3(1.,.43,.12)*(.43+twilight);
   radiance=illum+twilight*motion.z*vColor.rgb*vec3(.42,.33,.217);
  `
      )
    s.fragmentShader =
      'varying vec3 radiance; varying float fade,glint; uniform float twilight;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
    #include <color_fragment>
    diffuseColor.a=fade;
   `
        )
        .replace(
          '#include <opaque_fragment>',
          `
    float f=clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.);
    vec3 dir=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float sky=smoothstep(-.02,.26,dir.y);
    float band=1.-smoothstep(.0,.1,abs(dir.y-.096));
    vec3 sheen=mix(vec3(.057,.103,.096),vec3(.61,.821,.956),sky);
    outgoingLight+=radiance+glint*(sheen*(.43+.86*f*f)+vec3(.42)*band)*(1.-.88*twilight);
    #include <opaque_fragment>
   `
        )
  }
  return material
}

// The road pools and optical glints are unlit, have no shadow pass, and
// share a transparent instanced draw with the contact shadow. Physical
// bulbs remain part of the body geometry, even if this batch is culled.
function pools() {
  const b = new Hull()
  // Shape codes: shadow, near head pools, rear reflection, front/rear glints.
  for (let i = 0; i < 9; i++) {
    b.kind = i
    b.quad([-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1], white)
  }
  return b.finish()
}
function poolMaterial(fx) {
  const m = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
  })
  m.name = '南沙港快速 · 胎底与灯晕'
  m.onBeforeCompile = (s) => {
    s.uniforms.twilight = fx.midnight
    s.uniforms.wetDay = fx.cloudy
    s.vertexShader =
      `
   uniform float twilight,wetDay;
   attribute float mode;
   attribute vec4 tint;
   attribute vec4 motion;
   varying vec2 span;
   varying vec4 lamp;
  ` +
      s.vertexShader
        .replace(
          '#include <begin_vertex>',
          `
   #include <begin_vertex>
   float w=tint.x,l=tint.z;
   float dark=clamp(twilight+.25*wetDay,0.,1.);
   float hand=mod(mode,2.)>.5?-1.:1.;
   bool forward=mode<2.5||(mode>4.5&&mode<6.5);
   float signZ=forward?-1.:1.;
   vec3 white=vec3(1.,.928,.83),red=vec3(1.,.03,.016);
   span=position.xz;
   if(mode<.5){
    float offset=(1.-twilight)*(1.-.74*wetDay)*tint.y;
    transformed=vec3(span.x*w*.83-.245*offset*instanceMatrix[0].x,.061,span.y*l*.632-.124*offset*instanceMatrix[2].z);
    lamp=vec4(.002,.006,.008,.626);
   }else if(mode<4.5){
    float nearLen=forward?10.1:2.9;
    float t=(span.y+1.)*.5;
    float width=forward?.666+1.68*t:.455+.42*t;
    float dh=forward?motion.z:motion.w;
    transformed=vec3(.333*w*hand+span.x*width,.066+dh*t,signZ*(l*.49+t*nearLen));
    lamp=vec4(forward?white:red,(forward?.21:.207*wetDay)*dark);
    span.y=t;
   }else{
    transformed=vec3(.345*w*hand,forward?motion.x:motion.y,signZ*(l*.5+.095));
    lamp=vec4(forward?white:red,(forward?.49:.61)*dark);
   }
   lamp.a*=tint.w;
  `
        )
        .replace(
          '#include <project_vertex>',
          `
   #include <project_vertex>
   if(mode>4.5){
    float r=.61+min(1.57,.0036*max(0.,-mvPosition.z-70.));
    mvPosition.xy+=span*r;
    gl_Position=projectionMatrix*mvPosition;
   }
  `
        )
    s.fragmentShader =
      'varying vec4 lamp; varying vec2 span;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
   float q=dot(span,span);
   float strength=lamp.r<.01?smoothstep(.0,.66,1.-q):max(0.,1.-q);
   if(lamp.r>.01)strength*=strength*strength;
   diffuseColor=vec4(lamp.rgb,lamp.a*strength);
  `
      )
  }
  return m
}

export function bridgeVehicles(group, fleet, fx, deck) {
  const body = bodyMaterial(fx)
  function make(type, count) {
    const b = new Hull(),
      light = type === 4
    let geometry
    if (light) geometry = pools()
    else {
      if (type === 3) for (let k = 0; k < 3; k++) shell(b, k)
      else {
        if (type === 0) sedan(b)
        else commercial(b, type)
        wheels(b, type)
      }
      geometry = b.finish()
    }
    const mesh = new T.InstancedMesh(geometry, light ? poolMaterial(fx) : body, count)
    mesh.name = '南沙港快速 · ' + (sizes[type]?.name || (light ? '贴地光影' : '远景车队'))
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.renderOrder = light ? 2 : 1
    // The bridge is a stationary corridor. One conservative bound covers
    // all instances while per-vehicle distance culling handles the two ends.
    mesh.boundingSphere = new T.Sphere(new T.Vector3(-1776, 36, 113), 860)
    const attribute = (key) => {
      const a = new T.InstancedBufferAttribute(new Float32Array(4 * count), 4)
      geometry.setAttribute(key, a)
      a.setUsage(T.DynamicDrawUsage)
      return a
    }
    const tint = attribute('tint'),
      motion = attribute('motion')
    group.add(mesh)
    mesh.visible = false
    mesh.count = 0
    return { mesh, tint, motion }
  }
  const layers = [0, 1, 2, 3, 4].map((i) =>
    make(i, i < 3 ? fleet.filter((c) => c.type === i).length : fleet.length)
  )
  function clear() {
    for (let layer of layers) layer.mesh.count = 0
  }
  function add(c, near) {
    const { mesh, tint, motion } = layers[near ? c.type : 3],
      index = mesh.count++
    mesh.setMatrixAt(index, c.pose)
    tint.setXYZW(index, c.paint.r, c.paint.g, c.paint.b, c.alpha)
    const lamp = 0.58 + 0.42 * cos(c.s * ((2 * PI) / 42))
    motion.setXYZW(index, c.type + 1, (c.s * c.side) / c.dim.r, lamp, 0)
    const glow = layers[4],
      k = glow.mesh.count++,
      d = c.dim
    glow.mesh.setMatrixAt(k, c.pose)
    glow.tint.setXYZW(k, d.w, d.h, d.l, c.alpha)
    glow.motion.setXYZW(
      k,
      d.front,
      d.back,
      deck.projection(c, -d.l * 0.49 - 10.1),
      deck.projection(c, d.l * 0.49 + 2.9)
    )
  }
  function upload() {
    for (let { mesh, tint, motion } of layers) {
      mesh.visible = mesh.count > 0
      if (!mesh.visible) continue
      mesh.instanceMatrix.needsUpdate = tint.needsUpdate = motion.needsUpdate = true
    }
  }
  return { clear, add, upload }
}
