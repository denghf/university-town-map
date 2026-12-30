// gdut/south-gate/name-stone, revision 2. Local origin is the bed centre.
// Front and east shoulder estimated from GDUT gallery 1099. Rear is inferred.
// Each row is [height, west edge, east edge, depth offset, half depth] in m.
import * as T from 'three'
import { canvasTex, random, smooth, staticExterior } from './geometry.js'
const { sin, cos, PI, abs, min, max } = Math
const rings = [
  [0, -1.73, 1.57, 0, 1.14],
  [0.12, -1.8, 1.64, 0, 1.2],
  [0.58, -1.92, 1.93, 0, 1.28],
  [1.06, -1.92, 2.21, 0, 1.296],
  [1.16, -1.91, 2.36, 0, 1.297],
  [1.25, -1.9, 2.68, 0, 1.297],
  [1.39, -1.88, 2.73, 0, 1.296],
  [1.87, -1.8, 2.63, 0, 1.27],
  [2.52, -1.63, 2.41, 0.04, 1.21],
  [2.94, -1.51, 2.33, 0.09, 1.09],
  [3.51, -1.36, 2.2, 0.11, 1],
  [3.82, -1.29, 2.07, 0.09, 0.99],
  [4.33, -1.21, 1.69, 0.04, 0.91],
  [4.92, -1.13, 1.24, 0.06, 0.81],
  [5.63, -1.09, 0.92, 0.1, 0.72],
  [6.23, -0.92, 0.61, 0.15, 0.6],
  [6.99, -0.86, 0.28, 0.17, 0.46],
  [7.34, -0.8, 0.09, 0.17, 0.34],
  [7.51, -0.77, -0.08, 0.16, 0.28],
  [7.66, -0.69, -0.36, 0.12, 0.17],
  [7.71, -0.62, -0.47, 0.12, 0.084],
  [7.73, -0.57, -0.53, 0.12, 0.02],
]
export function stoneGeometry() {
  const mesh = new T.BufferGeometry()
  const pos = [],
    uv = [],
    indices = [],
    colors = []
  const n = 40
  for (let i = 0; i < rings.length; i++) {
    const [h, left, right, center, depth] = rings[i]
    const ledge = max(0, right - 1.63 - 0.54 * h)
    const half = (right - left - ledge) * 0.5,
      mid = left + half
    for (let j = 0; j <= n; j++) {
      const a = 2 * PI * (j / n - 0.5)
      const flank = smooth(0.44, 1.46, abs(a))
      // Broad planes retain the original ledge. Vary the tilt of the strata,
      // without kinking the lettering or moving the bed and summit anchors.
      const w =
        1 + 0.033 * sin(a * 3 + h * 1.14) + 0.022 * sin(a * 8 - h * 0.9) + 0.012 * cos(a * 11 + h * 2.1)
      const x = mid + (half * w + ledge * smooth(0.28, 0.94, sin(a))) * sin(a)
      const cut = smooth(0.02, 0.48, h) * (1 - smooth(7.1, 7.7, h))
      const y = h + cut * (0.09 * sin(3 * a + h * 0.54) + 0.046 * cos(a * 5 - h * 1.1)) * (0.2 + 0.8 * flank)
      const z =
        center + depth * (cos(a) * w + 0.027 * sin(6 * a - h * 0.59)) - 0.125 * cut * smooth(0.4, 2, x)
      pos.push(x, y + 0.12, z)
      const shade = (0.53 + 0.47 * smooth(0.05, 0.57, h)) * (0.96 + 0.04 * cos(a * 3 + h * 2.37))
      const lip = smooth(1.5, 2.41, x) * (1 - smooth(0.95, 1.48, h))
      colors.push(shade * (1 - 0.4 * lip), shade * (1 - 0.47 * lip), shade * (1 - 0.51 * lip))
      // Orthographic central panel and equal-angle flanks. Each row wraps
      // monotonically to a single seam on the north face.
      const edge = PI * 0.3
      const f = (abs(a) - edge) / (PI - edge)
      const u =
        abs(a) <= edge
          ? 0.5 + 0.133 * x
          : 0.5 + Math.sign(a) * 0.5 * f + 0.133 * (mid + half * sin(Math.sign(a) * edge)) * (1 - f)
      uv.push(u, y / 7.73)
      const k = i * (n + 1) + j
      if (j < n && i < rings.length - 1) indices.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1)
    }
  }
  // Close the footprint and crown, weld normals across the UV split.
  const top = (rings.length - 1) * (n + 1)
  for (let j = 1; j < n - 1; j++) indices.push(0, j + 1, j, top, top + j, top + j + 1)
  mesh.setIndex(indices)
  mesh.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  mesh.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  mesh.computeVertexNormals()
  const normal = mesh.attributes.normal,
    v = new T.Vector3(),
    w = new T.Vector3()
  for (let i = 0; i <= top; i += n + 1) {
    v.fromBufferAttribute(normal, i)
      .add(w.fromBufferAttribute(normal, i + n))
      .normalize()
    for (const p of [i, i + n]) normal.setXYZ(p, v.x, v.y, v.z)
  }
  return mesh
}

// Hand-drawn brush centre lines (x, y, pressure) in a 100-unit em.
// Each character has its own scale and baseline. No system font required.
const strokes = [
  [
    479,
    164,
    0.8,
    1.1,
    [
      [39, 1, 2, 48, 3, 10, 55, 9, 8, 44, 14, 1],
      [13, 34, 1, 26, 30, 7, 55, 21, 8, 79, 13, 10, 85, 15, 6, 65, 23, 1],
      [34, 26, 3, 38, 32, 9, 32, 46, 8, 19, 70, 6, 4, 99, 0.4],
    ],
  ],
  [
    479,
    283,
    0.76,
    1.11,
    [
      [7, 35, 2, 17, 37, 9, 42, 30, 7, 76, 19, 8, 91, 21, 2],
      [57, 1, 3, 62, 8, 9, 51, 21, 7, 28, 49, 6, 21, 57, 9, 29, 58, 6, 62, 46, 5, 81, 44, 3],
      [50, 30, 2, 54, 39, 8, 55, 63, 7, 58, 91, 11, 53, 96, 8, 32, 83, 1],
      [27, 64, 2, 20, 77, 8, 10, 85, 9, 9, 79, 2],
      [71, 61, 1, 83, 67, 7, 88, 74, 8, 87, 78, 2],
    ],
  ],
  [
    476,
    391,
    0.81,
    0.99,
    [
      [20, 30, 3, 30, 33, 10, 52, 25, 8, 78, 16, 11, 84, 19, 7, 69, 27, 1],
      [62, 27, 3, 63, 35, 11, 54, 53, 10, 42, 74, 6],
      [7, 85, 4, 18, 86, 13, 40, 77, 10, 71, 64, 8, 93, 60, 5, 79, 68, 1],
    ],
  ],
  [
    482,
    487,
    0.85,
    1.06,
    [
      [32, 13, 3, 38, 22, 9, 39, 51, 6, 38, 76, 5],
      [68, 1, 3, 71, 7, 9, 65, 34, 8, 56, 74, 5],
      [9, 44, 1, 20, 52, 7, 23, 64, 8, 20, 62, 1],
      [87, 25, 4, 87, 31, 9, 75, 47, 5, 61, 57, 1],
      [2, 90, 3, 9, 93, 10, 30, 83, 9, 66, 69, 8, 88, 66, 9, 95, 69, 2],
    ],
  ],
  [
    474,
    606,
    0.87,
    1.06,
    [
      [5, 55, 3, 15, 57, 10, 48, 44, 7, 78, 32, 8, 93, 32, 5, 80, 38, 1],
      [42, 1, 2, 54, 11, 10, 55, 28, 8, 49, 57, 8, 34, 83, 5, 14, 98, 1],
      [54, 47, 1, 61, 57, 4, 75, 74, 9, 89, 86, 12, 96, 91, 2],
    ],
  ],
  [
    483,
    718,
    0.82,
    1.24,
    [
      [19, 13, 2, 28, 23, 8, 30, 30, 5],
      [40, 4, 2, 49, 15, 10, 47, 25, 2],
      [79, 4, 4, 77, 11, 8, 55, 30, 1],
      [9, 32, 2, 12, 41, 8, 9, 54, 7, 7, 51, 1],
      [14, 39, 1, 43, 34, 6, 85, 23, 9, 92, 27, 9, 76, 42, 1],
      [30, 51, 3, 42, 49, 7, 62, 42, 8, 67, 44, 5, 49, 60, 4, 56, 74, 8, 56, 92, 11, 52, 96, 7, 31, 84, 1],
      [5, 75, 2, 16, 77, 8, 47, 67, 6, 77, 60, 8, 91, 61, 4],
    ],
  ],
]
function lettering(g) {
  const path = new Path2D()
  for (const [x, y, w, h, brush] of strokes) {
    for (const points of brush) {
      const strand = new Path2D()
      const count = points.length / 3
      for (let j = 0; j < count - 1; j++) {
        const at = (i, k) => points[max(0, min(count - 1, j + i)) * 3 + k]
        const sample = (k, t) => {
          const a = at(-1, k),
            b = at(0, k),
            c = at(1, k),
            d = at(2, k)
          return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
        }
        const steps = Math.ceil(Math.hypot(at(0, 0) - at(1, 0), at(0, 1) - at(1, 1)))
        for (let k = 0; k <= steps; k++) {
          const t = k / steps,
            r = max(0.38, 0.5 * sample(2, t))
          const px = sample(0, t),
            py = sample(1, t)
          strand.moveTo(px + r, py)
          strand.ellipse(px, py, r, r * 1.19, -0.47, 0, PI * 2)
        }
      }
      path.addPath(strand, new DOMMatrix([w, 0.009, -0.115, h, x - 40, y]))
    }
  }
  g.lineJoin = 'round'
  for (const [offset, size, tint] of [
    [1.33, 2.5, '#f4d1a4'],
    [-0.44, 1.85, '#61291e'],
    [0.23, 0.6, '#a4100b'],
    [1, 0, '#ca1d12'],
  ]) {
    g.save()
    g.translate(0, offset)
    g.fillStyle = g.strokeStyle = tint
    if (size) {
      g.lineWidth = size
      g.stroke(path)
    }
    g.fill(path)
    g.restore()
  }
}

// Periodic value noise. Reuse a single octave buffer instead of keeping the
// decoded masks around after both textures have been assembled.
function strata(n, rnd) {
  const values = new Float32Array(n * n)
  for (let size = 4; size <= n; size *= 2) {
    const m = size - 1
    const grid = Float32Array.from({ length: size * size }, () => rnd() - 0.5)
    const strength = size < 32 ? 28 : size < n ? 14 : 27
    for (let y = 0, p = 0; y < n; y++) {
      const v = (y * size) / n,
        b = v | 0,
        k = v - b
      const row = b * size,
        next = ((b + 1) & m) * size
      for (let x = 0; x < n; x++) {
        const u = (x * size) / n,
          a = u | 0,
          t = u - a,
          c = (a + 1) & m
        values[p++] +=
          strength *
          ((grid[row + a] * (1 - t) + grid[row + c] * t) * (1 - k) +
            (grid[next + a] * (1 - t) + grid[next + c] * t) * k)
      }
    }
  }
  return values
}

export function stoneMaterial(size = 1024) {
  const rnd = random(61308)
  let relief
  const map = canvasTex(size, size, (g) => {
    // The sky visibility baker supplies a geometry-only drawing stub.
    if (!g.canvas?.width) return
    const n = g.canvas.width,
      scales = n / 1024
    const grain = strata(n, rnd)
    const pixels = g.createImageData(n, n)
    const data = pixels.data
    for (let j = 0, k = 0; j < n; j++) {
      const v = j / n,
        base = smooth(0.8, 1, v)
      for (let i = 0; i < n; i++, k++) {
        const u = i / n,
          rock = grain[k]
        const seam = grain[(j >> 2) * n + (i >> 2)]
        const ridge = abs(sin(19 * u + 27 * v + 0.053 * seam + 0.011 * rock))
        const crest = abs(sin(41 * u - 14 * v + 0.032 * seam + 0.006 * rock))
        const rust =
          smooth(0.48, 0.77, u + 0.0026 * rock) *
          (1 - smooth(0.85, 0.98, u)) *
          (0.43 + 0.57 * smooth(0.22, 0.67, v))
        const iron = smooth(-14, 29, rock * 0.66 + seam * 0.44) * (0.19 + 0.51 * v)
        const oxide = rust * 0.84 + base * 0.55 + iron * 0.71
        const chalk = max(0, 1 - ridge * 9) - 0.94 * max(0, 1 - crest * 18)
        const warm = (1 - smooth(0.08, 0.48, v)) * 0.63
        const value = 181 + rock * 1.13 + seam * 0.55 + chalk * 29 + warm * 24 - oxide * 51
        data[k * 4] = value + oxide * 23 + warm * 8
        data[k * 4 + 1] = value - 11 - oxide * 4
        data[k * 4 + 2] = value - 24 - oxide * 30 - warm * 26
        data[k * 4 + 3] = 255
      }
    }
    g.putImageData(pixels, 0, 0)
    g.setTransform(scales, 0, 0, scales, 0, 0)
    // Broken quartz seams with a dark fractured lip, drawn before the red infill.
    for (let i = 0; i < 66; i++) {
      const x = 215 + rnd() * 685,
        y = 40 + rnd() * 960,
        run = 13 + rnd() ** 2 * 112
      const dx = rnd() > 0.62 ? -0.54 : 0.94
      g.beginPath()
      let offset = 0
      for (let j = 0; j < run; j += 2.68) {
        offset += (rnd() - 0.51) * 4.7
        g.lineTo(x + j * dx + offset, y - j * 0.48 + offset * 0.55)
      }
      g.strokeStyle = i % 3 ? '#63391540' : '#543d2a69'
      g.lineWidth = 0.53 + rnd() * 0.89
      g.stroke()
      g.save()
      g.translate(0, 1.32)
      g.strokeStyle = '#fff5cf50'
      g.stroke()
      g.restore()
    }
    lettering(g)
    const painted = g.getImageData(0, 0, n, n)
    const rgba = painted.data
    // The same incision mask drives exposed grain, ochre chips and the
    // physical relief. R = height, G = roughness, both in linear space.
    const rg = staticExterior ? null : new Uint8ClampedArray(n * n * 2)
    for (let i = 0; i < n * n; i++) {
      const p = i * 4,
        ink = rgba[p] - rgba[p + 1] > 74
      const fleck = rnd(),
        pit = fleck < 0.017 || fleck > 0.984
      const chip = pit ? (fleck < 0.5 ? -46 : 39) : 0
      const pigment = ink ? grain[i] * 0.78 + chip * 0.86 : chip
      if (pigment) for (let j = 0; j < 3; j++) rgba[p + j] += pigment
      if (rg) {
        rg[2 * i] = ink ? 48 + grain[i] * 0.17 : 163 + grain[i] * 0.74 + chip
        rg[2 * i + 1] = ink ? 136 + grain[i] * 0.77 : 216 + grain[i] * 0.62 + chip * 0.33
      }
    }
    g.putImageData(painted, 0, 0)
    if (!rg) return
    relief = new T.DataTexture(new Uint8Array(rg.buffer), n, n, T.RGFormat)
    relief.flipY = relief.generateMipmaps = relief.needsUpdate = true
    relief.magFilter = T.LinearFilter
    relief.minFilter = T.LinearMipmapLinearFilter
    relief.anisotropy = 2
  })
  return new T.MeshStandardMaterial({
    name: 'GDUT rock',
    vertexColors: true,
    map,
    roughness: staticExterior ? 0.83 : 1,
    ...(relief ? { bumpMap: relief, bumpScale: 0.014, roughnessMap: relief } : {}),
  })
}
