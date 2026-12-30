// Near-field cloth and facial details, generated from the bundled body.
// The original vertex order and rig must also work for seated instances.
import * as T from 'three'
import { canvasTex, lerp, random, smooth } from '../geometry.js'
const { abs, cos, sin, PI, exp, max } = Math
const gauss = (x, y) => exp(-x * x - y * y)

let iris, jersey, locks
function eyeMap(source) {
  const map = canvasTex(256, 256, (c) => {
    c.drawImage(source.image, 0, 0, 256, 256)
    const rand = random(297)
    for (const [x, y] of [
      [180, 77],
      [76, 182],
    ]) {
      const spot = (x, y, r, color) => {
        c.fillStyle = color
        c.beginPath()
        c.arc(x, y, r, 0, 2 * PI)
        c.fill()
      }
      const white = c.createRadialGradient(x, y, 16, x, y, 49)
      white.addColorStop(0, '#a59b92')
      white.addColorStop(0.72, '#918780')
      white.addColorStop(1, 'rgba(211,188,171,0)')
      spot(x, y, 49, white)
      c.save()
      c.translate(x, y)
      c.scale(1.15, 1.15)
      c.translate(-x, -y)
      spot(x, y, 23.4, '#241e20')
      const brown = c.createLinearGradient(0, y - 21, 0, y + 21)
      brown.addColorStop(0, '#2a2221')
      brown.addColorStop(0.5, '#504037')
      brown.addColorStop(1, '#806049')
      spot(x, y, 21.45, brown)
      c.lineWidth = 0.76
      for (let j = 0; j < 123; j++) {
        const a = (j * 2 * PI) / 123,
          t = 10 + rand() * 7
        c.strokeStyle = rand() < 0.6 ? '#37242985' : '#e2af804d'
        c.beginPath()
        c.moveTo(x + t * cos(a), y + t * sin(a))
        c.lineTo(x + 21 * cos(a + 0.058), y + 21 * sin(a + 0.058))
        c.stroke()
      }
      spot(x, y, 10.9, '#151416')
      spot(x - 8, y - 5, 2.63, '#f6ffff')
      spot(x - 5, y - 6, 1.19, '#d0ddde')
      spot(x + 10, y + 5, 1.18, '#bfb6a7')
      c.restore()
    }
  })
  map.flipY = false
  return map
}
function jerseyMap(source) {
  const map = canvasTex(1024, 1024, (c) => {
    c.drawImage(source.image, 0, 0, 1024, 1024)
    // A cotton rib at the collar seam and gently shaded stitch channels.
    function collar(color, width, offset) {
      c.strokeStyle = color
      c.lineWidth = width
      c.beginPath()
      c.moveTo(133, 53 + offset)
      c.bezierCurveTo(151, 91 + offset, 214, 94 + offset, 236, 53 + offset)
      c.stroke()
    }
    collar('#a9a89a', 8, 0.75)
    collar('#e4e2d8', 6, 0.22)
    collar('#8c887e7f', 0.94, 6)
    collar('#f9f8ea99', 0.85, 7)
    const ink = '#28445a'
    c.save()
    c.translate(-5, 0)
    c.textAlign = 'center'
    c.font = '900 italic 15px Arial'
    c.fillStyle = ink
    c.fillText('GDUT', 221, 166)
    c.strokeStyle = '#b6332e'
    c.lineWidth = 1.42
    c.beginPath()
    c.moveTo(198, 169)
    c.lineTo(242, 169)
    c.stroke()
    c.font = 'bold 5.3px Arial'
    c.fillText('GUANGZHOU', 220, 176)
    c.restore()
    // Fine diagonal cotton weave. Mipmaps average these at normal range.
    c.save()
    c.globalAlpha = 0.075
    c.strokeStyle = '#544d43'
    c.lineWidth = 0.83
    c.beginPath()
    for (let x = -148; x < 390; x += 2.91) {
      c.moveTo(x, 95)
      c.lineTo(x + 134, 349)
    }
    c.stroke()
    c.restore()
  })
  map.flipY = false
  return map
}

function face(o) {
  const g = o.geometry,
    p = g.attributes.position,
    n = g.attributes.normal
  const tint = new Float32Array(p.count * 3).fill(1),
    blink = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i),
      x = abs(X),
      y = p.getY(i),
      z = p.getZ(i)
    if (x > 0.178 && y > 1.218 && y < 1.417) {
      // Retract only the covered upper arm to keep the jersey outermost
      // through the full shoulder swing, even during a stair ascent.
      const d = 0.005 * smooth(1.215, 1.25, y) * smooth(1.417, 1.37, y)
      p.setXYZ(i, X - d * n.getX(i), y - d * n.getY(i), z - d * n.getZ(i))
    }
    if (x > 0.132 || y < 1.41) continue
    const chin = gauss(x / 0.074, (y - 1.513) / 0.028) * smooth(0.087, 0.123, z)
    const temple = gauss((x - 0.071) / 0.014, (y - 1.615) / 0.067)
    const ear = gauss((x - 0.089) / 0.022, (y - 1.594) / 0.036)
    let shade = 1 - 0.139 * chin - 0.081 * temple - 0.112 * ear
    let warmth = 0.08 * ear
    if (z > 0.094 && y > 1.496) {
      const mouth = gauss(x / 0.032, (y - 1.553) / 0.015)
      const eye = gauss((x - 0.032) / 0.023, (y - 1.63) / 0.011)
      shade -= 0.133 * eye + 0.17 * mouth + 0.088 * gauss(x / 0.061, (y - 1.677) / 0.023)
      warmth += 0.082 * gauss((x - 0.043) / 0.029, (y - 1.593) / 0.019) + 0.05 * mouth
      // A closed mouth at rest, with a small rise at the corners.
      const lip = (y - 1.5521) * 1000
      const corner = gauss((x - 0.019) / 0.015, lip / 12)
      const lid = smooth(0.013, 0.021, x) * smooth(0.05, 0.04, x) * smooth(0.114, 0.128, z)
      const rim = 1.6289 + 0.056 * (x - 0.032)
      const open = lid * gauss((y - rim) / 0.008, 0)
      const upper = smooth(rim - 0.0004, rim + 0.0004, y)
      const lift = (0.00012 + 0.00013 * upper) * open * (upper * 2 - 1)
      const along = 1 + 0.058 * mouth + 0.033 * eye + 0.018 * chin
      p.setXYZ(
        i,
        X * along,
        y - 0.00046 * lip * mouth + 0.00134 * corner + lift,
        z - 0.0034 * mouth - 0.0008 * eye
      )
      if (lid > 0.001 && abs(y - rim) < 0.013) {
        const amount = lid * smooth(0.013, 0.005, abs(y - rim))
        blink[i * 3 + 1] = (rim - 0.0018 - y - lift) * amount
        blink[i * 3 + 2] = 0.00094 * amount
      }
    }
    tint[i * 3] = shade * (1 + warmth * 0.62)
    tint[i * 3 + 1] = shade * (1 - warmth * 0.41)
    tint[i * 3 + 2] = shade * (1 - warmth * 0.32)
  }
  g.setAttribute('color', new T.BufferAttribute(tint, 3))
  o.material.vertexColors = true
  g.morphAttributes.position = [new T.BufferAttribute(blink, 3)]
  g.morphTargetsRelative = true
  o.updateMorphTargets()
  o.material.roughness = 0.73
}
export function prepareStudent(asset, female) {
  asset.scene.traverse((o) => {
    if (!o.isSkinnedMesh) return
    const m = o.material
    if (m.name === 'low-poly') {
      m.map = iris ??= eyeMap(m.map)
      m.roughness = 0.32
      m.color.setRGB(0.875, 0.85, 0.835)
      m.emissiveMap = m.map
      m.emissive.setRGB(0.191, 0.18, 0.172)
    }
    if (female) return
    if (m.name === 'skin') face(o)
    if (m.name === 'short02') {
      m.roughness = 0.74
      m.normalScale.multiplyScalar(1.37)
      // Ease the existing textured fringe onto the forehead before laying
      // thin locks over it. The original UVs follow the shape.
      const p = o.geometry.attributes.position
      for (let j = 0; j < p.count; j++) {
        const x = p.getX(j),
          y = p.getY(j),
          z = p.getZ(j)
        const taper = smooth(0.092, 0.13, z) * smooth(1.72, 1.682, y) * smooth(1.614, 1.66, y)
        const drop = 0.0052 + 0.0062 * gauss((x - 0.043) / 0.027, 0) + 0.002 * sin(212 * x + 1.25)
        if (taper > 0) p.setXYZ(j, x - 0.0024 * taper, y - drop * taper, z + 0.0016 * taper)
      }
    }
    if (m.name === 'eyebrow001') {
      const p = o.geometry.attributes.position
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i)
        p.setY(i, 1.641 + (y - 1.639) * 1.31 - 0.0016 * gauss((abs(x) - 0.04) / 0.013, 0))
      }
    }
  })
  return asset
}
export function campusShirt(mesh) {
  const material = (mesh.material = mesh.material.clone()),
    source = material.map
  material.map = jersey ??= jerseyMap(source)
  material.userData.uniform = source
  material.normalScale.multiplyScalar(1.27)
  return () => {
    material.map = source
  }
}

// A side part, soft crown and short tapered ends along the front hairline.
// Combine all the ribbons into one opaque surface with interpolated normals.
function makeLocks() {
  const p = [],
    color = [],
    index = [],
    normals = [],
    rand = random(3285)
  function ribbon(point, r, shade, n) {
    let first = p.length / 3
    for (let k = 0; k <= n; k++) {
      const t = k / n,
        [x, y, z, dx, dy, dz] = point(t)
      const width = r * (0.06 + 0.94 * (1 - t * t)) * (0.7 + 0.32 * sin(t * PI))
      for (const dir of [-1, 1]) {
        p.push(x + dir * width * dx, y + dir * width * dy, z + dir * width * dz)
        const a = shade * (0.51 + 0.49 * sin(t * PI)) * (dir > 0 ? 1 : 0.63)
        color.push(a, a * 0.86, a * 0.786)
        normals.push(
          x / 0.089 + dx * dir * 0.33,
          (y - 1.634) / 0.134 + dy * dir * 0.33,
          (z - 0.038) / 0.111 + dz * dir * 0.33
        )
      }
      if (k) {
        const a = first + 2 * k
        index.push(a - 2, a, a - 1, a - 1, a, a + 1)
      }
    }
  }
  for (let i = 0; i < 48; i++) {
    const end = (i - 24) * 0.00299 + 0.0018 * rand(),
      dir = end > 0.023 ? 1 : -1
    const start = lerp(0.022, end, 0.45 + rand() * 0.134),
      bend = 0.007 + 0.012 * rand()
    const low =
      1.679 -
      0.005 * sin(i * 0.747) -
      0.012 * rand() +
      0.011 * gauss((end - 0.022) / 0.011, 0) -
      0.013 * gauss((end - 0.042) / 0.022, 0)
    const high = 1.728 - 2.41 * start * start
    const distance = -0.001 + 0.004 * rand()
    const angle = 0.33 * dir
    for (const wisp of [0, 1]) {
      const split = wisp ? dir * (0.0019 + 0.0017 * rand()) : 0
      ribbon(
        (t) => {
          const x = lerp(start, end, t) + dir * bend * sin(t * PI) + split * t
          const y = lerp(high, low - wisp * 0.003, t)
          const z =
            0.155 -
            8.33 * x * x -
            26 * max(0, y - 1.69) ** 2 -
            0.224 * max(0, 1.686 - y) +
            distance -
            0.021 * smooth(0.911, 0.48, t) -
            0.012 * smooth(1.673, 1.702, y) -
            0.011 * smooth(0.019, 0.038, x)
          return [x, y, z, 0.91, angle * (1 - t), -12 * x]
        },
        wisp ? 0.00026 : 0.00125 + 0.00153 * rand(),
        0.007 + rand() * 0.017,
        6
      )
    }
  }
  const g = new T.BufferGeometry().setIndex(index)
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  g.normalizeNormals()
  const mesh = new T.Mesh(
    g,
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.94,
      side: T.DoubleSide,
      envMapIntensity: 0.42,
    })
  )
  mesh.name = '鬓发与额前碎发'
  return mesh
}
export function hairLocks(model, head) {
  const layers = (locks ??= makeLocks()).clone()
  const pivot = head.getWorldPosition(new T.Vector3())
  layers.position.copy(model.worldToLocal(pivot)).negate()
  head.add(layers)
  return layers
}
