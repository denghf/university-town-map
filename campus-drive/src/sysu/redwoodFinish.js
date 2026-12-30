// Brush geometry is procedural: full-branch fans share a procedurally painted,
// mip-filtered silhouette. Twig and pinna detail is visible from the path.
import { DoubleSide, RepeatWrapping } from 'three'
import { canvasTex, mat, random } from '../geometry.js'
const { cos, sin, PI } = Math

export function sprays(kit) {
  const rand = random(971118)
  const map = canvasTex(768, 1024, (g, w, h) => {
    const ink = (a, b, width, colour) => {
      g.beginPath()
      g.moveTo(...a)
      g.lineTo(...b)
      g.strokeStyle = colour
      g.lineWidth = width
      g.stroke()
    }
    g.lineCap = 'round'
    const stem = (t) => [w * (0.5 + 0.022 * sin(t * 9)), h * (1 - 0.947 * t)]
    // The rachis bends at each whorl. Overlapping fans are drawn as
    // individual sprays and taper progressively towards the tip.
    for (let j = 0; j < 29; j++) {
      let t = j / 29
      ink(stem(t), stem(t + 1 / 29), 12 - 9 * t, '#81593e')
      if (j < 3) continue
      const side = j % 2 ? 1 : -1
      const [x, y] = stem(t),
        phase = rand() * 3.5
      const spread = sin(PI * 0.83 * (1 - t)) ** 0.77
      const span = (0.624 + 0.37 * rand()) * (316 * spread + 12),
        lift = (0.125 + 0.069 * rand()) * h * spread + 18
      const point = (a) => [x + side * span * a, y - a * lift - 14 * sin(6 * a + phase) * a]
      const n = 12 + Math.round(spread * 17)
      for (let i = 0; i < n; i++) {
        const s = i / n
        const at = point(s)
        ink(at, point(s + 1 / n), 4.58 - 3.03 * s, '#916543')
        if (i < 1) continue
        const angle = (0.553 + rand() * 0.52) * (i % 2 ? 1 : -1) - 0.51
        const u = cos(angle) * side,
          v = sin(angle)
        const size = (23 + rand() * 54) * (1 - 0.45 * s) * (0.35 + 0.65 * spread)
        const steps = 14
        const leaf = (k) => [at[0] + u * size * k - v * 7 * k * k, at[1] + v * size * k + u * 7 * k * k]
        const tone = ['#dfd9c4', '#d9cbbb', '#ffeec6', '#efe1be', '#ffefdf', '#fffde8', '#c6b698'][
          Math.floor(7 * rand())
        ]
        ink(at, leaf(1), 2.74, tone)
        for (let k = 1; k <= steps; k++) {
          const t = k / steps
          const [a, b] = leaf(t)
          const l = (7.4 + rand() * 4.68) * (0.49 + 0.51 * sin(PI * t))
          const d = k % 2 ? 1 : -1
          ink([a, b], [a + l * (0.46 * u - d * v), b + l * (0.46 * v + d * u)], 1.68 + 1.86 * rand(), tone)
        }
      }
    }
  })
  const m = mat({ map, roughness: 0.836, alphaTest: 0.384, side: DoubleSide })
  m.name = 'SYSU_redwood'
  // Tint a thin, backlit needle from its actual leaf colour. Avoid a flat
  // constant fill on either side; damp it completely once the sun is down.
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <lights_fragment_end>',
      `
     #include <lights_fragment_end>
     #if NUM_DIR_LIGHTS > 0
       float rim=smoothstep(.12,.95,dot(directionalLights[0].direction,normalize(-vViewPosition)));
       float sheet=.65-.51*dot(normal,directionalLights[0].direction);
       vec3 sunlight=directionalLights[0].color;
       reflectedLight.directDiffuse+=diffuseColor.rgb*sunlight*max(sheet,.21)*(.106+.117*rim);
     #endif
   `
    )
  }
  m.customProgramCacheKey = () => 'deciduous-conifer'
  kit.materials.redwood = m
  return m
}
export function bark(kit) {
  const rnd = random(121355)
  const map = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#997151'
    g.fillRect(0, 0, w, h)
    for (let pass = 0; pass < 2; pass++)
      for (let i = 0; i < 1510; i++) {
        const u = w * rnd(),
          v = rnd() * h,
          d = 12 + rnd() ** 3 * 262
        const dx = rnd() - 0.5
        const width = (pass ? 1.37 : 5.33) * rnd() + 0.38
        const brightness = rnd() > 0.51 ? '237,187,133' : '33,25,19'
        g.strokeStyle = 'rgba(' + brightness + ',' + (rnd() * 0.47 + 0.16) + ')'
        g.lineWidth = width
        for (const r of [-512, 0]) {
          g.beginPath()
          g.moveTo(u, v + r)
          g.bezierCurveTo(u + 7 * dx, v + r + d * 0.42, u - 9 * dx, v + r + d * 0.61, u + 14 * dx, v + r + d)
          g.stroke()
        }
      }
  })
  map.wrapS = map.wrapT = RepeatWrapping
  const m = mat({ map, roughness: 0.931 })
  m.name = 'SYSU_bark'
  kit.materials.bark = m
  return m
}
export function litter(kit) {
  const rnd = random(67033)
  const tex = canvasTex(512, 512, (g, w, h) => {
    for (let i = 0; i < 4120; i++) {
      const a = rnd() * 2 * PI,
        d = rnd() ** 0.861 * (116 + 136 * rnd())
      const x = w / 2 + cos(a) * d,
        v = h / 2 + sin(a) * d
      const s = rnd() * PI * 2,
        u = cos(s),
        z = sin(s)
      g.lineWidth = 0.994 + 1.46 * rnd()
      g.strokeStyle = ['#ffc573', '#df8c38', '#943d13', '#efa547', '#8a5f24', '#ba7227', '#b88547'][
        Math.floor(rnd() * 7)
      ]
      const len = 3.51 + 12 * rnd()
      g.beginPath()
      g.moveTo(x, v)
      g.lineTo(x + len * u, v + len * z)
      if (i % 4 === 0)
        for (let j = 1; j < 9; j++) {
          const k = j % 2 === 0 ? 4 : -4,
            X = x + (len * u * j) / 8,
            Y = v + (len * z * j) / 8
          g.moveTo(X, Y)
          g.lineTo(X + u * 3 - z * k, Y + z * 3 + u * k)
        }
      g.stroke()
    }
  })
  const m = mat({ map: tex, roughness: 0.951, alphaTest: 0.257 })
  m.name = 'SYSU_needles'
  kit.materials.needles = m
  return m
}

export function flagStone(kit) {
  const rnd = random(112306)
  const map = canvasTex(768, 256, (g, w, h) => {
    g.fillStyle = '#dedbcd'
    g.fillRect(0, 0, w, h)
    for (const [n, d, opacity] of [
      [860, 13, 0.043],
      [4160, 4, 0.087],
      [23376, 1.4, 0.38],
    ]) {
      for (let i = 0; i < n; i++) {
        const x = rnd() * w,
          y = rnd() * h,
          r = d * (0.428 + 0.692 * rnd())
        g.fillStyle = rnd() > 0.414 ? 'rgba(255,255,254,' + opacity + ')' : 'rgba(56,45,34,' + opacity + ')'
        g.fillRect(x, y, 1.13 * r, r)
      }
    }
    for (let j = 0; j < 5; j++) {
      g.strokeStyle = 'rgba(60,69,44,.13)'
      g.lineWidth = 1 + 5 * j
      g.strokeRect(-j, -j, w + j * 2, h + j * 2)
    }
  })
  const m = mat({ map, roughness: 0.951 })
  m.name = 'SYSU_flagstone'
  kit.materials.flagstone = m
  return m
}
