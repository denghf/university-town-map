// University Town south forecourt. Reference photos and inferred details in
// art/southGate.md. All coordinates follow landmarks.js and terrain.js.
// This pass changes only render geometry and does not register any colliders.
import * as T from 'three'
import { colonnadeFinish } from './southColonnade.js'
import { forecourt } from './southPaving.js'
import { Batch, canvasTex, detail, mat, random, lerp, smooth, staticExterior } from './geometry.js'
const { sin, cos, PI, abs, hypot, min, floor } = Math
const X = 94,
  Z = -6.45
export const planting = {
  id: 'gdut/planting/terraced-hedge',
  revision: 2,
  // Deep clipped foliage, yellow-green shoots and a band of copperleaf.
  colors: [0x496f38, 0x728b3a, 0x793642, 0xbec94f],
  levels: [0, 0.264, 0.686, 0.818, 1],
}
const slopes = [
  [23.45, 39.9, -2, -4.3],
  [56.1, 72.52, -4.3, -8],
  [88.68, 105.92, -8, -15.9],
  [122.68, 132.62, -15.9, -21.9],
]
const trees = [
  [34, -1.5, 7.5],
  [54, -2.4, 7.6],
  [67, -3.1, 8.8],
]

function cutShrubs(shrubs) {
  // Remove only the sparse old slope cards and four flat lawn patches.
  // Planters, other vegetation and all supporting walls keep their geometry.
  const g = shrubs.geometry,
    p = g.attributes.position,
    index = g.index.array,
    out = []
  for (let i = 0; i < index.length; i += 6) {
    const j = index[i],
      x = p.getX(j),
      y = p.getY(j),
      z = p.getZ(j)
    let remove = false
    for (const [a, b, l, r] of slopes) {
      if (x < a - 0.22 || x > b + 0.22 || y > 6.06 || y < 0.095 || z < -26.26) continue
      const base = lerp(l, r, (x - a) / (b - a))
      const t = (z - base) / (-26 - base)
      if (abs(y - 0.15 - 5.72 * t) < 0.31) {
        remove = true
        break
      }
    }
    if (!remove) for (let k = 0; k < 6; k++) out.push(index[i + k])
  }
  g.setIndex(out)
}
function canopyTexture(rnd) {
  const texture = canvasTex(256, 256, (g) => {
    // Broad clumps under small overlapping waxy leaves. The monochrome tile
    // can tint both the deep green and copper-red hedges in one draw.
    g.fillStyle = '#879382'
    g.fillRect(0, 0, 256, 256)
    const shades = ['#384330', '#586048', '#717b62', '#929878', '#b9c290', '#e2dfa6', '#ffefcd']
    // Waxy leaf pairs form clusters. A dark half blade and pale rib catch the light.
    for (let i = 0; i < 1930; i++) {
      const x = rnd() * 256,
        y = rnd() * 256
      const spread = i < 310 ? 7.1 : 3.9,
        curl = rnd() * PI * 2
      const val = rnd() * 1.85
      for (let j = 0; j < 5; j++) {
        const theta = curl + j * 2.45
        const u = cos(theta),
          v = sin(theta)
        const r = spread * (0.6 + 0.54 * rnd())
        const cx = x + u * r * 0.79,
          cy = y + v * r * 0.79
        const tone = floor(val + rnd() * 3.3)
        g.fillStyle = shades[tone]
        g.beginPath()
        g.ellipse(cx, cy, r, r * 0.51, theta, 0, 2 * PI)
        g.fill()
        g.beginPath()
        g.ellipse(cx, cy, r, r * 0.48, theta, 0, PI)
        g.fillStyle = shades[tone + 1]
        g.fill()
        if (j % 3 === 0) {
          g.beginPath()
          g.ellipse(cx, cy, r * 0.79, r * 0.083, theta, 0, PI * 2)
          g.fillStyle = shades[tone + 2]
          g.fill()
        }
      }
    }
  })
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.anisotropy = 2
  return texture
}
function garden(scene, rnd, d) {
  const surface = new Batch(),
    tips = new Batch()
  const { colors, levels } = planting
  const count = 21
  for (const [a, b, l, r] of slopes) {
    const panel = (x, t, rise = 0) => [x, 0.18 + t * 5.72 + rise, lerp(lerp(l, r, (x - a) / (b - a)), -26, t)]
    const tone = new T.Color()
    for (let row = 0; row < 4; row++) {
      const v0 = levels[row],
        v1 = levels[row + 1]
      const strips = row === 1 ? 6 : 3
      const knots = [0, 0.075]
      for (let j = 1; j < strips; j++) knots.push(j / strips)
      knots.push(0.926, 1)
      const seed = a * 0.79 + row * 7.71
      function hedge(i, q) {
        const t = lerp(v0, v1, q)
        const h =
          0.118 +
          sin(i * 1.43 + q * 5.6 + seed) * 0.026 +
          0.043 * sin(i * 0.674 + seed) +
          0.018 * cos(i * 3.4 + q * 13.1 + seed) +
          0.151 * smooth(0, 0.13, q) * (1 - smooth(0.906, 1, q))
        return panel(lerp(a + 0.045, b - 0.045, i / count), t, h)
      }
      for (let i = 0; i < count; i++) {
        const x = lerp(a, b, i / count),
          x1 = lerp(a, b, (i + 1) / count)
        for (let j = 1; j < knots.length; j++) {
          const q0 = knots[j - 1],
            q1 = knots[j]
          const left = hedge(i, q0),
            right = hedge(i + 1, q0),
            back = hedge(i, q1)
          surface.quad(
            left,
            right,
            hedge(i + 1, q1),
            back,
            colors[row],
            (x1 - x) / 2.12,
            (v1 - v0) * (q1 - q0) * 8,
            (x + row) / 2.12,
            (v0 + (v1 - v0) * q0) * 8
          )
          for (let k = 0; k < 4; k++) {
            const o = surface.c.length - 12 + k * 3,
              jx = surface.p[o],
              jz = surface.p[o + 2]
            const u = k < 2 ? q0 : q1
            const leafMix = sin(jx * 1.31 + jz * 0.29 + seed) * cos(jz * 1.26 - seed * 0.27)
            const stride = surface.uv.length - 8 + 2 * k
            // Distort at shared corners so texture repetitions don't line up.
            surface.uv[stride] += 0.1 * leafMix
            surface.uv[stride + 1] += 0.09 * sin(jz * 0.91 + jx * 0.514)
            surface.c[o] *= 1 + 0.27 * leafMix
            surface.c[o + 2] *= 1 - 0.18 * leafMix
            let f = (0.43 + 0.62 * smooth(0, 0.17, u)) * (0.58 + 0.42 * smooth(0, 1.09, min(jx - a, b - jx)))
            for (const [ax, az, h] of trees) {
              const dist = hypot(jx - ax, jz - az)
              f *= 0.61 + 0.39 * smooth(1, h * 0.87, dist)
            }
            f *= 1.05 + 0.32 * sin(jx * 0.82 + jz * 0.43) * sin(jx * 3.9 - jz * 1.65) + 0.13 * rnd()
            for (let v = 0; v < 3; v++) surface.c[o + v] *= f
          }
        }
        // Trimmed curbs cast a narrow contact line at each change of planting.
        const left = hedge(i, 0),
          right = hedge(i + 1, 0)
        surface.quad(
          [left[0], left[1] - 0.168, left[2]],
          [right[0], right[1] - 0.168, right[2]],
          right,
          left,
          tone.setHex(colors[row]).multiplyScalar(0.344),
          0.33,
          0.086,
          x * 0.34,
          0
        )
      }
      for (let j = 0; j < 90; j++) {
        // Root the tips on their actual hedge triangles, including each
        // clipped lip. The static exporter additionally conforms both feet.
        const q = j < 57 ? 0.9 + rnd() * 0.095 : 0.014 + rnd() * 0.948
        const h = knots.findIndex((k) => k >= q)
        const segment = 0.22 + rnd() * (count - 0.44)
        const ix = floor(segment),
          fx = segment - ix
        const fy = (q - knots[h - 1]) / (knots[h] - knots[h - 1])
        const a = hedge(ix, knots[h - 1]),
          b = hedge(ix + 1, knots[h - 1]),
          c = hedge(ix + 1, knots[h]),
          d = hedge(ix, knots[h])
        const [x, y, z] = a.map((v, k) =>
          fx > fy ? v + (b[k] - v) * fx + (c[k] - b[k]) * fy : v + (d[k] - v) * fy + (c[k] - d[k]) * fx
        )
        const w = 0.021 + 0.034 * rnd(),
          rise = 0.041 + rnd() * 0.071
        const lean = 0.105 * (rnd() - 0.5)
        const tilt = 0.014 * sin(j * 0.9123)
        tips.quad(
          [x - w, y - 0.016 - tilt, z + 0.012],
          [x + w, y - 0.016 + tilt, z + 0.014],
          [x + lean + w * 0.3, y + rise * 0.89, z - 0.04],
          [x + lean - w * 0.25, y + rise, z - 0.026],
          tone.setHex(colors[row]).multiplyScalar(0.92 + 0.61 * rnd()),
          0.049,
          0.032,
          rnd(),
          rnd()
        )
      }
    }
  }
  const shrub = mat({ map: canopyTexture(rnd), roughness: 0.94, name: 'GDUT planted terraces' })
  if (d?.weather)
    shrub.onBeforeCompile = (s) => {
      s.uniforms.snow = d.weather.snow
      s.uniforms.rain = d.weather.rain
      s.fragmentShader =
        'uniform float snow;uniform float rain;\n' +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
   diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.14*rain),vec3(.59,.65,.75)*(.55+diffuseColor.g),snow*.68);`
        )
    }
  detail(surface.build(scene, shrub, true, true, '南门 · 修剪绿坡'), 318)
  detail(tips.build(scene, shrub, false, true, '南门 · 叶梢'), 66)
}
function bed(scene, rnd) {
  const rock = new Batch(),
    tone = new T.Color()
  // The field of tumbled pebbles fills the visible part of the stone bed.
  const border = 0x9a8070
  rock.quad(
    [X - 2.9, 0.185, Z + 1.95],
    [X + 2.9, 0.185, Z + 1.95],
    [X + 2.9, 0.185, Z - 1.95],
    [X - 2.9, 0.185, Z - 1.95],
    0x64462d
  )
  for (let dir of [-1, 1]) {
    for (let i = 0; i < 9; i++)
      rock.box(X - 2.96 + ((i + 0.5) * 5.92) / 9, 0.14, Z + dir * 1.989, 0.652, 0.143, 0.099, border, 0, true)
    for (let i = 0; i < 6; i++)
      rock.box(
        X + dir * 2.93,
        0.14,
        Z - 1.928 + ((i + 0.5) * 3.856) / 6,
        0.083,
        0.143,
        0.635,
        border,
        0,
        true
      )
  }
  const gravel = [0xb98b61, 0x997555, 0xc9976b, 0xb18359, 0xd6b98f, 0x89776c, 0xc8976f, 0xa47a57]
  for (let i = 0; i < 62; i++)
    for (let j = 0; j < 42; j++) {
      const u = ((i + (j % 2) * 0.27 + 0.35 + (rnd() - 0.5) * 0.78) * 5.72) / 62 - 2.86
      const v = ((j + 0.5 + (rnd() - 0.5) * 0.694) * 3.79) / 42 - 1.898
      const r = hypot((u + 0.13) / 1.987, v / 1.31)
      if (r < 0.785) continue
      const x = X + u,
        z = Z + v,
        w = 0.037 + 0.057 * rnd(),
        d = 0.041 + 0.046 * rnd(),
        y = 0.203 + 0.026 * rnd()
      const t = rnd() * PI,
        cs = cos(t),
        sn = sin(t)
      const a = [x - w * cs, 0.188, z - w * sn],
        b = [x - d * sn, 0.184, z + d * cs],
        c = [x + w * cs, 0.187, z + w * sn],
        f = [x + d * sn, 0.186, z - d * cs]
      const top = [x + 0.012 * (rnd() - 0.5), y, z + 0.01 * (rnd() - 0.5)]
      // The two shallow chip faces at these bed coordinates otherwise lie
      // flush against their neighbours. Keep the existing footprint and seed.
      if (hypot(x - 94.687, z + 7.827) < 0.012 || hypot(x - 96.167, z + 4.768) < 0.012) top[1] += 0.009
      const value = tone
        .setHex(gravel[floor(rnd() * gravel.length)])
        .multiplyScalar(0.36 + 0.64 * smooth(0.994, 1.345, r))
      const base = rock.p.length / 3
      rock.p.push(...a, ...b, ...c, ...f, ...top)
      for (let k = 0; k < 5; k++) {
        const factor = k === 4 ? 1.07 : 0.49 + 0.136 * cos(1.85 * k + t)
        rock.c.push(value.r * factor, value.g * factor, value.b * factor)
        rock.uv.push(0, 0)
        if (k < 4) rock.ii.push(base + k, base + ((k + 1) % 4), base + 4)
      }
    }
  // Map both the rim and gravel in object space. Independent mottling avoids
  // repeating a painted highlight on each of the 2,001 four-sided stones.
  const chips = random(38911)
  const mineral = canvasTex(256, 256, (g) => {
    const image = g.createImageData(256, 256)
    for (let i = 0; i < image.data.length; i += 4) {
      const value = 253 - 63 * chips() ** 3
      image.data[i] = value
      image.data[i + 1] = value
      image.data[i + 2] = value
      image.data[i + 3] = 255
    }
    g.putImageData(image, 0, 0)
  })
  mineral.wrapS = mineral.wrapT = T.RepeatWrapping
  for (let i = 0; i < rock.p.length; i += 3) {
    const j = (i / 3) * 2
    rock.uv[j] = (rock.p[i] + rock.p[i + 1] * 0.38) * 2
    rock.uv[j + 1] = (rock.p[i + 2] - rock.p[i + 1]) * 2
  }
  detail(rock.build(scene, mat({ name: 'GDUT gravel', map: mineral }), false, true, '南门 · 砾床'), 4)
}
function paving(scene, rnd, d) {
  forecourt(scene, d)
  const batch = new Batch()
  for (const [a, b, l, r] of slopes) {
    const len = hypot(b - a, r - l)
    // A narrow concrete planting edge and a grated channel parallel to it.
    batch.bar([a, l], [b, r], 0.112, 0.13, 0.144, 0xb9ae96)
    if (staticExterior) {
      batch.bar([a, l], [b, r], 0.037, 0.25, 0.036, 0x716e69, 0.32)
      batch.bar([a, l], [b, r], 0.052, 0.178, 0.012, 0x414344, 0.32, -0.012)
    } else {
      batch.strip([a, l], [b, r], 0.25, 0.055, 0x716e69, 0.32)
      batch.strip([a, l], [b, r], 0.198, 0.057, 0x414344, 0.32)
    }
    for (let i = 0.02; i < len - 0.04; i += 0.088) {
      const t = i / len,
        x = lerp(a, b, t),
        z = lerp(l, r, t)
      const sn = (l - r) / len,
        cs = (b - a) / len
      const start = [x + sn * 0.22, z + cs * 0.22],
        end = [x + sn * 0.42, z + cs * 0.42]
      if (staticExterior) batch.bar(start, end, 0.058, 0.037, 0.008, 0xa09b89)
      else batch.strip(start, end, 0.037, 0.06, 0xa09b89)
    }
  }
  for (const [x, z] of trees) {
    // Flush, permeable root well. No raised edge along the walking line.
    batch.box(x, 0.045, z, 1.26, 0.022, 1.26, 0x493d30, 0, true)
    for (const sign of [-1, 1]) {
      batch.box(x + sign * 0.65, 0.049, z, 0.057, 0.031, 1.35, 0x898579, 0, true)
      batch.box(x, 0.049, z + sign * 0.65, 1.238, 0.031, 0.057, 0x908f81, 0, true)
      for (let j = -10; j <= 10; j++) {
        const gap = Math.abs(j) < 5 ? 0.243 : 0.025
        batch.strip([x + 0.058 * j, z + sign * gap], [x + 0.058 * j, z + sign * 0.62], 0.034, 0.061, 0x666158)
      }
      batch.box(x, 0.055, z + sign * 0.236, 0.537, 0.018, 0.033, 0x59554f, 0, true)
      batch.box(x + sign * 0.254, 0.055, z, 0.036, 0.018, 0.438, 0x59554f, 0, true)
    }
    for (let i = 0; i < 92; i++) {
      const a = rnd() * PI * 2,
        r = 0.91 + rnd() ** 2 * 5.13
      const u = x + r * sin(a),
        v = z + r * cos(a)
      if (v < z - 0.59) continue
      const tint = i % 3 ? 0x9a7845 : 0xc69a51
      const h = 0.051 + 0.002 * rnd() + (staticExterior ? 0.005 * sin(i * 0.53) : 0),
        k = (i % 18) * 0.17,
        w = 0.042 * rnd() + 0.047
      batch.quad(
        [u - w * cos(k), h, v - w * sin(k)],
        [u - 0.026 * sin(k), h + 0.004, v + 0.026 * cos(k)],
        [u + w * cos(k), h, v + w * sin(k)],
        [u + 0.019 * sin(k), h + 0.001, v - 0.019 * cos(k)],
        tint
      )
    }
  }
  detail(batch.build(scene, mat({ name: 'GDUT granite trim' }), false, true, '南门 · 花坛排水'), 51)
  // A little diffuse shade anchors each tree even between sun shadow updates.
  const ao = canvasTex(128, 128, (g) => {
    const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    fade.addColorStop(0, '#171923cc')
    fade.addColorStop(0.44, '#1d23286f')
    fade.addColorStop(1, '#0d170b00')
    g.fillStyle = fade
    g.fillRect(0, 0, 128, 128)
  })
  const shadows = new Batch()
  const patch = (x, z, w, d, y, k) =>
    shadows.quad([x - w, y, z + d], [x + w, y, z + d], [x + w, y, z - d], [x - w, y, z - d], k)
  for (const [x, z, h] of trees) {
    patch(x, z, h * 0.67, h * 0.56, 0.052, 0xc8d4bb)
    patch(x, z, 1.3, 1, 0.054, 0x8d968d)
  }
  patch(X, Z, 4.34, 3.22, 0.056, 0x866758)
  const m = new T.MeshBasicMaterial({
    map: ao,
    vertexColors: true,
    transparent: true,
    opacity: 0.61,
    depthWrite: false,
  })
  detail(shadows.build(scene, m, false, false, '南门 · 散射阴影'), 91)
}
export function southGate(scene, d) {
  const gate = scene.getObjectByName('广东工业大学 · 南门')
  if (!gate || gate.userData.southDetail) return
  const marker = gate.getObjectByName('校名石')
  const shrubs = gate.getObjectByName('南门 / shrub')
  if (!marker || !shrubs) return
  gate.userData.southDetail = true
  colonnadeFinish(gate)
  cutShrubs(shrubs)
  garden(gate, random(61308), d)
  bed(gate, random(24861))
  paving(scene, random(61271), d)
}
