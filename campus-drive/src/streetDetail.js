// Street furniture is illustrative, not a utility survey. Sidewalk width,
// grey curb and warm paving reference https://xq2018.gdut.edu.cn/info/1035/1114.htm
// All anchors come from the same projected road / pavement polygons as terrain.js.
import * as T from 'three'
import { Batch, canvasTex, mat, random } from './geometry.js'
const { hypot, abs, floor, min, max, PI, sin, cos } = Math

// R is an interpolated lateral coordinate and G is road half-width. A continuous
// profile gives sub-metre tyre marks even at two metres per texel. Leave junctions
// blank; broad surface variation still comes from the existing asphalt there.
function profiles(d) {
  const c = document.createElement('canvas')
  c.width = 1088
  c.height = 800
  const g = c.getContext('2d')
  g.scale(0.5, 0.5)
  g.translate(1460, 1420)
  for (const { p, w, main, deck, kind } of d.roads) {
    if (!main || deck || kind === 'plaza') continue
    for (let j = 1; j < p.length; j++) {
      const a = p[j - 1],
        b = p[j],
        dx = b[0] - a[0],
        dz = b[1] - a[1],
        l = hypot(dx, dz)
      if (l < 0.1) continue
      const span = w * 0.5 + 4,
        nx = (-dz / l) * span,
        nz = (dx / l) * span,
        h = Math.round(w * 12.75)
      const ramp = g.createLinearGradient(a[0] - nx, a[1] - nz, a[0] + nx, a[1] + nz)
      ramp.addColorStop(0, 'rgb(0,' + h + ',0)')
      ramp.addColorStop(1, 'rgb(255,' + h + ',0)')
      g.beginPath()
      g.moveTo(...a)
      g.lineTo(...b)
      g.strokeStyle = ramp
      g.lineWidth = span * 2
      g.stroke()
    }
  }
  g.globalCompositeOperation = 'destination-out'
  g.fillStyle = '#000'
  for (const [x, z] of d.cross) {
    g.beginPath()
    g.arc(x, z, 9.3, 0, 2 * PI)
    g.fill()
  }
  const t = new T.CanvasTexture(c)
  t.flipY = false
  t.generateMipmaps = false
  t.minFilter = T.LinearFilter
  t.colorSpace = T.NoColorSpace
  return t
}
function surface(scene, d) {
  const m = scene.getObjectByName('道路').material,
    base = m.onBeforeCompile
  const layer = profiles(d)
  m.customProgramCacheKey = () => 'campus-street-patina'
  m.onBeforeCompile = function (s, r) {
    base.call(this, s, r)
    s.uniforms.roadProfile = { value: layer }
    s.fragmentShader =
      'uniform sampler2D roadProfile;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
   #include <color_fragment>
   vec4 trackCoord=texture2D(roadProfile,(campusXZ+vec2(1460.,1420.))/vec2(2176.,1600.));
   float halfWidth=trackCoord.g*10.;
   float transverse=abs(trackCoord.r-.5)*(2.*halfWidth+8.);
   float border=halfWidth-transverse;
   float laneMask=smoothstep(.82,.998,trackCoord.a)*smoothstep(.01,.092,border);
   float worn=0.;
   if(laneMask>.001){
    float fleck=texture2D(polish,campusXZ*.045).g;
    float wheel=abs(abs(transverse-halfWidth*.5)-.779+(fleck-.24)*.085);
    worn=(1.-smoothstep(.052,.379,wheel))*laneMask;
    float shoulder=1.-smoothstep(.03,1.02,border);
    float lip=1.-smoothstep(.054,.21,abs(border-.17));
    float joint=1.-smoothstep(.007,.058,abs(border-.436+(fleck-.24)*.063));
    float soil=1.-smoothstep(.095,.46,fleck);
    float patina=.954+fleck*.19;
    patina-=.245*shoulder+.31*joint+.13*(1.-smoothstep(.05,.21,abs(border-.71)))*soil;
    patina+=lip*(.66+.17*soil);
    patina-=worn*(.18+.101*soil);
    vec3 aggregate=vec3(patina)+vec3(.061,.036,.006)*shoulder;
    diffuseColor.rgb*=mix(vec3(1.),aggregate,laneMask*(1.-snow*.92));
   }
  `
        )
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nroughnessFactor-=worn*.085;'
        )
  }
  // Reuse existing geometry, so road marking heights and curb dimensions are
  // unchanged. Each gets its own weathered surface rather than the shared paint.
  const rnd = random(9822)
  for (const curb of [false, true]) {
    const t = canvasTex(512, 128, (g, w, h) => {
      g.fillStyle = curb ? '#eeeae4' : '#f3f0e8'
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 4600; i++) {
        g.fillStyle = rnd() < 0.12 ? '#fffdf73c' : curb ? '#51483c22' : '#554e423c'
        g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 4, 1 + rnd() * 2)
      }
      if (curb) {
        const v = g.createLinearGradient(0, 0, 0, h)
        v.addColorStop(0, '#ffffff35')
        v.addColorStop(0.51, '#b0a79704')
        v.addColorStop(1, '#423c3178')
        g.fillStyle = v
        g.fillRect(0, 0, w, h)
        g.fillStyle = '#86847e'
        g.fillRect(0, 0, 4, h)
        g.fillRect(w - 3, 0, 3, h)
        g.fillStyle = '#faf9f1'
        g.fillRect(5, 0, 5, h)
        for (let i = 0; i < 15; i++) {
          g.fillStyle = '#8579686c'
          g.fillRect(rnd() * w * 0.03, rnd() * h, 4 + rnd() * 8, rnd() * 14)
        }
      } else {
        for (let i = 0; i < 550; i++) {
          g.fillStyle = rnd() < 0.6 ? '#6c625382' : '#615f50a3'
          g.fillRect(rnd() * w, rnd() < 0.5 ? rnd() * 11 : h - rnd() * 13, 1 + rnd() * 6, 1 + rnd() * 4)
        }
      }
    })
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.repeat.set(curb ? 5.7 : 3.7, curb ? 30.3 : 34.5)
    const o = scene.getObjectByName(curb ? '路缘' : '标线')
    o.material = mat({ map: t, roughness: 0.87 })
  }
}

// Cast iron, concrete collars and worn rims. Bump data reuses the embossed
// metal texture, so even close views need only a single two-triangle stamp.
function ironwork() {
  return canvasTex(1024, 512, (g, w, h) => {
    const rnd = random(9043)
    const ring = (r, width, c) => {
      g.beginPath()
      g.arc(256, 256, r, 0, PI * 2)
      g.lineWidth = width
      g.strokeStyle = c
      g.stroke()
    }
    const rect = (x, y, w, h, r, c) => {
      g.fillStyle = c
      g.beginPath()
      g.roundRect(x, y, w, h, r)
      g.fill()
    }
    g.fillStyle = '#655d52'
    g.beginPath()
    g.arc(256, 256, 249, 0, PI * 2)
    g.fill()
    ring(241, 13, '#7e776b')
    ring(230, 9, '#292722')
    ring(218, 16, '#5d605b')
    ring(208, 6, '#282b2b')
    ring(200, 6, '#8b8170')
    g.save()
    g.beginPath()
    g.arc(256, 256, 194, 0, 2 * PI)
    g.clip()
    g.translate(256, 256)
    g.rotate(PI / 4)
    for (let i = -11; i <= 11; i++)
      for (let j = -11; j <= 11; j++) {
        rect(i * 26 - 8, j * 26 - 7, 18, 18, 4, '#393a36')
        rect(i * 26 - 8, j * 26 - 10, 17, 16, 4, '#8e887a')
        rect(i * 26 - 8, j * 26 - 8, 16, 14, 4, '#64645b')
      }
    g.restore()
    ring(95, 9, '#333331')
    ring(89, 5, '#847f74')
    g.fillStyle = '#575850'
    g.beginPath()
    g.arc(256, 256, 86, 0, 2 * PI)
    g.fill()
    g.font = 'bold 51px sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = '#2e302d'
    g.fillText('雨水', 257, 260)
    g.fillStyle = '#a7a192'
    g.fillText('雨水', 255, 256)
    for (let j of [91, 407]) rect(242, j, 28, 13, 4, '#292925')
    g.translate(512, 0)
    rect(4, 4, 504, 504, 15, '#6a695f')
    rect(13, 18, 486, 476, 15, '#2a2b28')
    rect(20, 31, 472, 446, 13, '#64665e')
    for (let j = 0; j < 2; j++)
      for (let k = 0; k < 11; k++) {
        const u = 33 + k * 41,
          v = 44 + j * 218
        rect(u, v + 6, 34, 195, 13, '#aba291')
        rect(u, v, 34, 194, 13, '#393a34')
        rect(u + 3, v + 10, 26, 178, 11, '#151916')
      }
    for (let s of [4, 495]) for (let t of [6, 479]) rect(s, t, 12, 18, 4, '#222321')
    g.translate(-512, 0)
    g.globalCompositeOperation = 'source-atop'
    for (let j = 0; j < 14000; j++) {
      g.fillStyle = rnd() < 0.4 ? '#773e204d' : '#cfbf9e2f'
      g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3)
    }
  })
}
function tactile() {
  const tx = canvasTex(512, 256, (g, w, h) => {
    const rnd = random(4834)
    function tile(x, y, dots) {
      g.fillStyle = '#6f6c61'
      g.fillRect(x, y, 128, 128)
      g.fillStyle = '#ded0a6'
      g.fillRect(x + 1, y + 2, 126, 125)
      g.fillStyle = ['#c4a368', '#ceb278', '#c5ab7a', '#c7aa73'][floor(rnd() * 4)]
      g.fillRect(x + 3, y + 4, 123, 121)
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < (dots ? 5 : 1); i++) {
          const u = x + 10 + 23 * i,
            v = y + 10 + 23 * j,
            width = dots ? 15 : 107
          for (let [dx, dy, c] of [
            [1, 3, '#806b43'],
            [-1, -1, '#f2d899'],
            [0, 1, '#d0b477'],
          ]) {
            g.beginPath()
            g.roundRect(u + dx, v + dy, width, 13, 6)
            g.fillStyle = c
            g.fill()
          }
        }
    }
    for (let i = 0; i < 4; i++) {
      tile(128 * i, 0, true)
      tile(128 * i, 128, false)
    }
    for (let i = 0; i < 12000; i++) {
      g.fillStyle = rnd() < 0.57 ? '#5b4a2e22' : '#ffedc62a'
      g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2)
    }
  })
  tx.wrapS = T.RepeatWrapping
  return tx
}

// Index disjoint polygon rings by horizontal strips. Use the actual outline
// and holes, rather than assuming every road has a sidewalk of fixed width.
function covers(shapes) {
  const rows = new Map()
  for (const { p, holes } of shapes)
    for (const ring of [p, ...(holes || [])]) {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const a = ring[j],
          b = ring[i]
        if (a[1] === b[1]) continue
        const slope = (b[0] - a[0]) / (b[1] - a[1])
        for (let k = floor(min(a[1], b[1]) / 4); k <= floor(max(a[1], b[1]) / 4); k++) {
          if (!rows.has(k)) rows.set(k, [])
          rows.get(k).push(a[0], a[1], b[1], slope)
        }
      }
    }
  return (x, z) => {
    const row = rows.get(floor(z / 4))
    if (!row) return false
    let hit = false
    for (let j = 0; j < row.length; j += 4)
      if (row[j + 1] > z !== row[j + 2] > z && x < row[j] + (z - row[j + 1]) * row[j + 3]) hit = !hit
    return hit
  }
}
function layout(d, solid) {
  const paved = covers(d.walk),
    road = covers(d.asphalt),
    wet = covers(d.shore),
    interior = covers(d.buildings)
  const iron = new Batch(),
    guides = new Batch(),
    rnd = random(2705)
  const hard = [],
    counts = { covers: 0, grates: 0, tactile: 0 }
  // A diagonal path can touch the corner of a square tree pit even when its
  // centre line clears the trunk. Test the whole segment against the pit.
  const furniture = new Map()
  const tile = (x, z) => floor(x / 16) + floor(z / 16) * 512
  function place(x, z, r) {
    for (let a = floor((x - 2.4) / 16); a <= floor((x + 2.4) / 16); a++) {
      for (let b = floor((z - 2.4) / 16); b <= floor((z + 2.4) / 16); b++) {
        const k = a + b * 512
        if (!furniture.has(k)) furniture.set(k, [])
        furniture.get(k).push([x, z, r + 0.176])
      }
    }
  }
  for (const [x, z, , , , , s] of d.treeDetail.sites) if (s) place(x, z, (s + 0.18) * 0.5)
  for (const [x, z] of d.lights) place(x, z, 0.195)
  function blocked(a, x, z) {
    const objects = furniture.get(tile(x, z))
    if (!objects) return false
    const dx = (x - a[0]) * 0.5,
      dz = (z - a[1]) * 0.5
    for (const [u, v, r] of objects) {
      const q = x - dx - u,
        t = z - dz - v
      if (abs(q) < abs(dx) + r && abs(t) < abs(dz) + r && abs(q * dz - t * dx) < r * (abs(dx) + abs(dz)))
        return true
    }
    return false
  }
  function omit(x, z) {
    return (
      (x > -93 && x < 95 && z > -189 && z < 13) ||
      (abs(x + 259) < 91 && abs(z + 816) < 21) ||
      wet(x, z) ||
      interior(x, z)
    )
  }
  function junction(x, z, r) {
    for (const q of d.cross) if ((q[0] - x) ** 2 + (q[1] - z) ** 2 < r * r) return true
    return false
  }
  const valid = (x, z, walk) => !omit(x, z) && (walk ? paved(x, z) && !road(x, z) : road(x, z))
  // Coordinates are paired left / right edges, in texture order.
  function ribbon(a, b, width, y) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      f = (width * 0.5) / (hypot(dx, dz) || 1)
    const side = (p, v) => [p[0] - dz * f * v, y, p[1] + dx * f * v]
    return [side(a, 1), side(b, 1), side(b, -1), side(a, -1)]
  }
  function plate(x, z, u, v, grate) {
    if (omit(x, z) || junction(x, z, 12) || solid.at(x, z, 0)) return
    for (const [a, b] of hard) if ((x - a) ** 2 + (z - b) ** 2 < 2.56) return
    const length = grate ? 0.796 : 0.882,
      width = grate ? 0.402 : 0.882
    const q = ribbon(
      [x - u * length * 0.5, z - v * length * 0.5],
      [x + u * length * 0.5, z + v * length * 0.5],
      width,
      0.064
    )
    if (!q.every(([a, , b]) => valid(a, b, false))) return
    iron.quad(...q, grate ? 0xe0ded9 : 0xe5e1da, 0.49, 0.98, grate ? 0.505 : 0.005, 0.01)
    hard.push([x, z])
    counts[grate ? 'grates' : 'covers']++
  }
  for (const { main, p, w, deck, n, kind, id } of d.roads) {
    if (
      !main ||
      deck ||
      kind !== 'service' ||
      !n ||
      w < 7.6 ||
      ['839298389', '1365749515', '1365749516'].includes(id)
    )
      continue
    const cum = [0]
    for (let j = 1; j < p.length; j++)
      cum.push(cum[j - 1] + hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]))
    const length = cum.at(-1)
    if (length < 9) continue
    function sample(s, off) {
      let i = 1
      while (i < cum.length - 1 && s > cum[i]) i++
      const a = p[i - 1],
        b = p[i],
        l = cum[i] - cum[i - 1] || 1
      const u = (b[0] - a[0]) / l,
        v = (b[1] - a[1]) / l
      return [a[0] + u * (s - cum[i - 1]) - v * off, a[1] + v * (s - cum[i - 1]) + u * off, u, v]
    }
    let side = rnd() > 0.5 ? 1 : -1
    for (let s = 12 + rnd() * 17; s < length - 5; s += 38 + rnd() * 21) {
      const [x, z, u, v] = sample(s, side * (w * 0.27 + 0.23 * (rnd() - 0.5)))
      const angle = Math.atan2(v, u) + PI * (rnd() - 0.5)
      plate(x, z, cos(angle), sin(angle), false)
      side *= -1
    }
    for (const sign of [-1, 1]) {
      for (let s = 8 + rnd() * 16; s < length - 4; s += 22 + rnd() * 9) {
        const [x, z, u, v] = sample(s, sign * (w * 0.5 - 0.688))
        plate(x, z, u, v, true)
      }
      // Walk the centreline by arc length, including through short map segments.
      // Stop at obstructions and replace the final directional tile by studs.
      let run = []
      const flush = () => {
        if (run.length >= 6) {
          for (let i = 1; i < run.length; i++) {
            const a = run[i - 1],
              b = run[i],
              l = hypot(b[0] - a[0], b[1] - a[1])
            const part = (t, q, stop) => {
              // Adjacent tiles share their actual edge, including on bends.
              const corner = (k, s) => [
                (a[0] - s * a[3]) * (1 - k) + (b[0] - s * b[3]) * k,
                0.038,
                (a[1] + s * a[2]) * (1 - k) + (b[1] + s * b[2]) * k,
              ]
              guides.quad(
                corner(t, 0.169),
                corner(q, 0.169),
                corner(q, -0.169),
                corner(t, -0.169),
                0xe6dfce,
                0.25 * Math.round(((q - t) * l) / 0.338),
                0.478,
                0,
                stop ? 0.511 : 0.011
              )
            }
            const start = i === 1,
              end = i === run.length - 1
            if (start) part(0, 0.25, true)
            part(start ? 0.25 : 0, end ? 0.75 : 1, false)
            if (end) part(0.75, 1, true)
            counts.tactile += l
          }
        }
        run = []
      }
      for (let s = 1.36; s < length - 1; s += 1.352) {
        const [x, z, u, v] = sample(s, sign * (w * 0.5 + 1.283))
        const a = run.at(-1)
        if (
          junction(x, z, 9.76) ||
          !valid(x, z, true) ||
          !valid(x - v * 0.201, z + u * 0.201, true) ||
          !valid(x + v * 0.201, z - u * 0.201, true) ||
          solid.at(x, z, 0) ||
          (a &&
            (blocked(a, x, z) ||
              !valid((x + a[0]) * 0.5, (z + a[1]) * 0.5, true) ||
              abs(hypot(a[0] - x, a[1] - z) - 1.352) > 0.18))
        ) {
          flush()
          continue
        }
        run.push([x, z, u, v])
      }
      flush()
    }
  }
  counts.tactile = Math.round(counts.tactile)
  return { iron, guides, counts }
}

// Two draw calls. Only replace the index range after crossing a 9 m threshold.
function stream(scene, source, texture, iron, d) {
  const material = mat({
    map: texture,
    bumpMap: texture,
    bumpScale: iron ? 0.021 : 0.016,
    alphaTest: iron ? 0.46 : 0,
    metalness: iron ? 0.36 : 0.015,
    roughness: iron ? 0.68 : 0.88,
  })
  material.name = iron ? 'GDUT street iron' : 'GDUT tactile tiles'
  material.customProgramCacheKey = () => (iron ? 'drains' : 'guidance')
  material.onBeforeCompile = (s) => {
    s.uniforms.rain = d.weather.rain
    s.uniforms.snow = d.weather.snow
    s.fragmentShader =
      'uniform float rain,snow;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
    diffuseColor.rgb=mix(diffuseColor.rgb*(1.-rain*.23),vec3(.55,.62,.69),snow*.69);`
        )
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nroughnessFactor-=rain*.27;'
        )
  }
  const o = source.build(scene, material, false, true, iron ? '井盖与雨箅' : '盲道')
  if (!o) return () => {}
  o.layers.set(1)
  const g = o.geometry,
    index = g.index,
    p = g.attributes.position,
    tiles = new Map()
  const size = 45
  for (let i = 0; i < index.count; i += 6) {
    const j = index.array[i],
      x = floor(p.getX(j) / size),
      z = floor(p.getZ(j) / size)
    const k = x + z * 512
    if (!tiles.has(k)) tiles.set(k, { x: (x + 0.5) * size, z: (z + 0.5) * size, list: [] })
    const t = tiles.get(k)
    for (let a = 0; a < 6; a++) t.list.push(index.array[i + a])
  }
  const cells = [...tiles.values()]
  for (const cell of cells) cell.list = new index.array.constructor(cell.list)
  index.setUsage(T.DynamicDrawUsage)
  return (x, z, limit) => {
    let count = 0
    if (limit)
      for (const q of cells) {
        if ((x - q.x) ** 2 + (z - q.z) ** 2 > (limit + 32) ** 2) continue
        index.array.set(q.list, count)
        count += q.list.length
      }
    o.visible = count > 0
    g.setDrawRange(0, count)
    if (count) {
      index.clearUpdateRanges()
      index.addUpdateRange(0, count)
      index.needsUpdate = true
    }
  }
}
export function streetDetail(scene, d, solid) {
  surface(scene, d)
  const { iron, guides, counts } = layout(d, solid)
  const metal = stream(scene, iron, ironwork(), true, d),
    tiles = stream(scene, guides, tactile(), false, d)
  let X = Infinity,
    Z = Infinity,
    previous = -1
  function update(st, dt, economy) {
    const { x, z, alt } = st
    const range = st.room || alt > 51 || st.cam === 3 ? 0 : economy ? 53 : 96
    if (previous === range && (x - X) ** 2 + (z - Z) ** 2 < 81) return
    previous = range
    X = x
    Z = z
    metal(x, z, range)
    tiles(x, z, range)
  }
  return { update, counts }
}
