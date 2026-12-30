// Original procedural surface studies for the East Campus. Keep all texture
// sources on canvas so the same maps are packed into the editable blend file.
import * as T from 'three'
import { mat, canvasTex, random } from '../geometry.js'
export function curtain(kit, variant = 'library') {
  const key = 'curtain_' + variant
  if (kit.materials[key]) return kit.materials[key]
  const atrium = variant === 'library'
  const n = atrium ? 11 : 10,
    rows = atrium ? 5 : 6
  function glass(isLight) {
    const w = 1024,
      h = 1024
    const rng = random(18478)
    return canvasTex(w, h, (g) => {
      const rect = (c, x, y, a, b) => {
        g.fillStyle = c
        g.fillRect(x, y, a, b)
      }
      g.scale(w / (n * 98), h / (rows * 200))
      // One strip of back-lit circulation space behind each spandrel.
      for (let j = 0; j < rows; j++) {
        g.save()
        g.translate(0, j * 200)
        const tint = atrium
          ? ['#6eacb2', '#447f85', '#1c606c', '#173f47']
          : ['#669299', '#427274', '#245051', '#163336']
        const gradient = g.createLinearGradient(0, 0, 0, 200)
        const tones = isLight ? ['#97bace', '#628496', '#182529', '#0a1e28'] : tint
        tones.forEach((c, i) => gradient.addColorStop([0, 0.21, 0.51, 1][i], c))
        rect(gradient, 0, 0, n * 98, 200)
        for (let i = 0; i < n; i++) {
          const a = i * 98
          const occupied = rng() > 0.35
          rect(occupied ? '#efefce0a' : '#011d2240', a, 0, 98, 200)
          if (occupied) {
            for (let m = 0; m < 2; m++) {
              const left = a + 11 + rng() * 12
              rect(isLight ? '#f3f0d0' : '#d5f6db5c', left, 34 + m * 9, 45 + rng() * 26, 3.81)
            }
          }
          if (i % 3 === 2) rect(isLight ? '#d8b18657' : '#c9d4c54e', a + 48, 24, 18, 161)
          // Irregular books, chairs and deep shelves behind reflective glass.
          for (let k = 0; k < 6; k++) {
            const H = rng() * 24 + 7
            rect(rng() > 0.4 ? '#151d266b' : '#163a3a99', a + 11 + 11 * k, 129 - H, 6 + rng() * 10, H)
          }
          rect('#172b2d77', a + 4, 129, 91, 5)
          if (rng() < 0.3) {
            const top = 57 + rng() * 36
            rect(isLight ? '#b8a57850' : '#1a333345', a, 23, 98, top)
            for (let k = 0; k < top; k += 4.2) rect('#8f9b9a4d', a, 23 + k, 98, 1.6)
          }
          rect('#152f36', a, 0, 3.1, 200)
          rect('#e4fbff47', a + 3, 0, 1.6, 200)
        }
        for (const y of [0, 72, 147]) {
          rect('#1f3843', 0, y, n * 98, 3.9)
          rect('#deede85a', 0, y + 3.7, n * 98, 2.3)
        }
        rect(isLight ? '#143335' : '#376366', 0, 153, n * 98, 45)
        rect('#1a25296f', 0, 177, n * 98, 9)
        rect('#18262976', 0, 0, n * 98, 14)
        g.restore()
      }
    })
  }
  const m = (kit.materials[key] = mat({
    map: glass(false),
    emissiveMap: glass(true),
    emissive: 0xfaddae,
    emissiveIntensity: 0.011,
    metalness: 0.12,
    roughness: 0.301,
    side: T.DoubleSide,
  }))
  m.name = 'SYSU_' + key
  kit.luminous.push([m, 0.881, 0.037])
  return m
}

// Timber, porcelain terrazzo and an animated caustic pattern. These
// surfaces need a little bounce even when the roof is casting shadows.
export function finishFloor(kit, kind) {
  if (kit.materials[kind]) return kit.materials[kind]
  const rng = random(81924)
  const water = kind === 'ripples',
    wood = kind === 'parquet'
  const tex = canvasTex(512, 512, (g, w, h) => {
    if (water) {
      const image = g.createImageData(w, h),
        dst = image.data
      const n = 9
      const sites = Array.from({ length: n * n }, () => [0.15 + rng() * 0.7, 0.15 + rng() * 0.7])
      const turn = Math.PI * 2
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const angle = (turn * i) / w,
            vertical = (turn * j) / h
          const x =
            (n * i) / w + 0.27 * Math.cos(2 * angle + 3 * vertical) + 0.1 * Math.sin(8 * vertical + angle)
          const y =
            (n * j) / h + 0.19 * Math.sin(5 * angle - vertical) + 0.07 * Math.sin(8 * angle + 12 * vertical)
          let close = 16,
            next = 16
          for (let iy = Math.floor(y) - 1; iy <= Math.floor(y) + 1; iy++) {
            for (let ix = Math.floor(x) - 1; ix <= Math.floor(x) + 1; ix++) {
              const [u, v] = sites[((iy + n) % n) * n + ((ix + n) % n)]
              const q = (x - ix - u) ** 2 + (y - iy - v) ** 2
              if (q < close) {
                next = close
                close = q
              } else if (q < next) next = q
            }
          }
          const edge = Math.exp(-18 * (next - close))
          const k = 4 * (i + j * w),
            beam = Math.sin(4 * vertical - angle) * Math.sin(2 * angle + vertical)
          dst[k] = 44 + 84 * edge + 13 * beam
          dst[k + 1] = 176 + 48 * edge + 17 * beam
          dst[k + 2] = 197 + 42 * edge + 13 * beam
          dst[k + 3] = 255
        }
      g.putImageData(image, 0, 0)
      return
    }
    g.fillStyle = wood ? '#75573f' : '#71857f'
    g.fillRect(0, 0, w, h)
    if (wood)
      for (let j = 0; j < 32; j++) {
        const x = j * 16
        const offset = Math.round(rng() * 112)
        for (let k = -1; k < 4; k++) {
          const y = offset + 128 * k
          const shade = Math.floor(rng() * 17)
          g.fillStyle = 'rgb(' + (215 + shade) + ',' + (158 + shade) + ',' + (91 + shade) + ')'
          g.fillRect(x, y, 15.39, 127.11)
          for (let i = 0; i < 22; i++) {
            g.beginPath()
            const p = x + rng() * 15
            g.strokeStyle = i % 4 ? '#6348331b' : '#fff7c52f'
            g.lineWidth = rng() * 0.7 + 0.38
            g.moveTo(p, y)
            g.bezierCurveTo(p + rng() * 4, y + 42, p - rng() * 3, y + 90, p + 0.4, y + 127)
            g.stroke()
          }
        }
      }
    else
      for (let j = 0; j < 16; j++)
        for (let i = 0; i < 16; i++) {
          const a = Math.round(207 + rng() * 10)
          g.fillStyle = 'rgb(' + (a - 11) + ',' + (a + 7) + ',' + (a + 5) + ')'
          g.fillRect(32 * i, 32 * j, 31.2, 31.2)
          g.fillStyle = '#ffffff67'
          g.fillRect(32 * i, 32 * j, 31, 1)
        }
    for (let k = 0; k < 20000; k++) {
      g.fillStyle = k % 2 ? '#faf8f320' : '#43322719'
      g.fillRect(rng() * w, rng() * h, 0.92, 0.61 + rng())
    }
  })
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  const m = (kit.materials[kind] = mat({
    map: tex,
    emissiveMap: tex,
    emissive: 0xffffff,
    emissiveIntensity: 0.132,
    roughness: water ? 0.15 : wood ? 0.44 : 0.58,
    metalness: water ? 0.196 : 0.02,
  }))
  m.name = 'SYSU_' + kind
  kit.luminous.push([m, water ? 0.32 : 0.26, water ? 0.282 : 0.132])
  if (water) {
    m.onBeforeCompile = (s) => {
      s.uniforms.poolTime = kit.clock
      s.fragmentShader =
        'uniform float poolTime;\n' +
        s.fragmentShader
          .replace(
            '#include <map_fragment>',
            `
          vec2 uv0=vMapUv;
          vec2 wave=vec2(sin(uv0.x*8.7+poolTime*.47+uv0.y*6.),sin(uv0.y*8.3-uv0.x*2.6+poolTime*.62));
          vec4 caustic=texture2D(map,uv0+wave*.037)*.72+texture2D(map,uv0.yx*1.43+vec2(.004,-.013)*poolTime)*.28;
          diffuseColor*=caustic;`
          )
          .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance*=caustic.rgb;')
          .replace(
            '#include <normal_fragment_maps>',
            `#include <normal_fragment_maps>
          normal=normalize(normal+mat3(viewMatrix)*vec3(wave.x,0.,wave.y)*.094);`
          )
    }
    m.customProgramCacheKey = () => 'east-pool-water'
  }
  return m
}

// Short-range occlusion is baked into a shared repeating room tile. This
// works on phones, in Blender and when the sun shadow is out of range. All
// drawing distances in the callback are metres from the top left corner.
export function interiorFloor(kit, key, kind, w, h, draw, side = 1024) {
  if (kit.materials[key]) return kit.materials[key]
  const base = finishFloor(kit, kind)
  const tiles = base.map.image
  const S = kind === 'parquet' ? 5.2 : 9.6
  const tex = canvasTex(side, Math.round((side * h) / w), (g, width, height) => {
    g.scale(width / w, height / h)
    const count = Math.max(1, Math.round(w / S))
    const span = w / count
    for (let i = 0; i < count; i++)
      for (let j = 0; j * span < h; j++) {
        g.drawImage(tiles, i * span, j * span, span + 0.006, span + 0.005)
      }
    function occlusion(x, z, width, depth, strength = 0.24, border = 0.25) {
      // A dark core for direct contact, a broad penumbra for bounced light.
      g.save()
      g.fillStyle = '#2c2017'
      for (let j = 1; j <= 7; j++) {
        const r = (border * j) / 7
        g.globalAlpha = (strength * (1.8 - j * 0.2)) / 7
        g.beginPath()
        g.roundRect(x - width / 2 - r, z - depth / 2 - r, width + 2 * r, depth + 2 * r, r + 0.026)
        g.fill()
      }
      g.restore()
    }
    function rim(x, z, w, h, side, color) {
      const c = g.createLinearGradient(x, z, side === 'x' ? x + w : x, side === 'x' ? z : z + h)
      c.addColorStop(0, color)
      c.addColorStop(1, 'rgba(255,240,200,0)')
      g.fillStyle = c
      g.fillRect(x, z, w, h)
    }
    draw({ occlusion, rim, g })
  })
  tex.wrapS = T.RepeatWrapping
  const m = base.clone()
  m.name = 'SYSU_floor_' + key
  m.map = m.emissiveMap = tex
  kit.luminous.push([m, 0.26, 0.132])
  kit.materials[key] = m
  return m
}

export function casements(kit) {
  const key = 'recessedCasements'
  if (kit.materials[key]) return kit.materials[key]
  function sheet(night) {
    const rnd = random(5344)
    const map = canvasTex(768, 1024, (g) => {
      const rect = (tone, ...p) => {
        g.fillStyle = tone
        g.fillRect(...p)
      }
      for (let j = 0; j < 8; j++) {
        g.save()
        g.translate(0, j * 128)
        for (let i = 0; i < 8; i++) {
          const x = i * 96
          const busy = rnd() > 0.74
          const fade = g.createLinearGradient(0, 0, 0, 128)
          const colors = night
            ? busy
              ? ['#fee9bf', '#dfc5a3', '#675036']
              : ['#142434', '#08161f', '#030c17']
            : ['#243842', '#718e9b', '#1c3848']
          for (const [k, t] of colors.entries()) fade.addColorStop([0, 0.29, 1][k], t)
          rect(fade, x, 0, 96, 128)
          if (rnd() > 0.55) {
            const y = 22 + rnd() * 65
            rect(night ? '#927c5651' : '#9dacb05c', x, 1, 95, y)
            for (let a = 6; a < y; a += 3.81) rect('#362e212a', x, a, 96, 0.83)
          }
          if (busy) rect(night ? '#fffcda' : '#c4d8c873', x + 14, 26, 53, 1.92)
          for (let m = 0; m < 8; m++) rect('#0613274a', x + 5 + m * 10.5, 98 - 16 * rnd(), 9.6, 32)
          for (const k of [0, 46.7, 93]) {
            rect('#2e2824', x + k, 0, 3, 128)
            rect('#a5a09c', x + k, 0, 0.69, 128)
          }
          for (const y of [1, 34, 96, 123]) {
            rect('#252525', x, y, 96, 3)
            rect('#a49989', x, y + 0.032, 96, 0.762)
          }
          rect(night ? '#100807' : '#34404a', x + 3, 100, 90, 23)
          rect('#19222299', x, 0, 96, 6)
        }
        g.restore()
      }
    })
    map.wrapS = map.wrapT = T.RepeatWrapping
    return map
  }
  const m = mat({
    map: sheet(false),
    emissiveMap: sheet(true),
    emissive: 0xffe9cd,
    emissiveIntensity: 0.019,
    roughness: 0.26,
    metalness: 0.16,
    side: T.DoubleSide,
  })
  m.name = 'SYSU_' + key
  kit.luminous.push([m, 1.08, 0.019])
  return (kit.materials[key] = m)
}
export function shopGlass(kit) {
  const m =
    kit.materials.shopGlass ??
    (kit.materials.shopGlass = mat({
      side: T.DoubleSide,
      roughness: 0.18,
      metalness: 0.34,
      opacity: 0.22,
      transparent: true,
      depthWrite: false,
    }))
  m.name = 'SYSU_shopGlass'
  return m
}

// The glass is dark when viewed against the sky. Keep the interior side
// clear, with a little more reflection at grazing angles along the walk.
export function blueGlass(kit) {
  if (kit.materials.blueGlass) return kit.materials.blueGlass
  const m = mat({
    side: T.DoubleSide,
    roughness: 0.178,
    metalness: 0.352,
    transparent: true,
    depthWrite: false,
    opacity: 0.844,
  })
  m.name = 'SYSU_blueGlass'
  m.forceSinglePass = true
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
     float grazing=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),2.0);
     diffuseColor.a=gl_FrontFacing?min(0.966,opacity+0.26*grazing):0.123+0.241*grazing;
     outgoingLight+=vec3(0.014,0.042,0.065)*grazing;
     #include <opaque_fragment>`
    )
  }
  m.customProgramCacheKey = () => 'campus-solar-control-glass'
  return (kit.materials.blueGlass = m)
}
