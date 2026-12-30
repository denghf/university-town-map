// University Town library. Exterior proportions fixed to the campus model.
// Refurbished rails, coloured penthouse walls, grey rainscreen and white crown
// https://www.gdut.edu.cn/info/1709/16567.htm
// East stair / reading lights and lakeside elevations
// https://xq2018.gdut.edu.cn/info/1035/1112.htm
// https://xq2018.gdut.edu.cn/info/1035/1119.htm
// https://bkbx65.gdut.edu.cn/info/1013/1389.htm
// Wall and furniture patterns below are original approximations, not scans.
import * as T from 'three'
import { Batch, canvasTex, random, staticExterior } from './geometry.js'
const { abs, max } = Math

// Four continuous backdrops behind the curtain wall. The lower ones are also
// visible through the entry doors. One 2 MiB RGBA texture, no transparency.
function stacks() {
  return canvasTex(1024, 512, (g) => {
    const rnd = random(691),
      books = [
        '#bb8552',
        '#38363a',
        '#744330',
        '#816348',
        '#637572',
        '#e6d5a5',
        '#734f43',
        '#b2a083',
        '#444641',
        '#9f7a4b',
      ]
    const fill = (x, y, w, h, c) => {
      g.fillStyle = c
      g.fillRect(x, y, w, h)
    }
    const grad = (x, y, w, h, ...shades) => {
      const gg = g.createLinearGradient(0, y, 0, y + h)
      shades.forEach((c, i) => gg.addColorStop(i / (shades.length - 1), c))
      fill(x, y, w, h, gg)
    }
    function poly(c, ...xy) {
      g.fillStyle = c
      g.beginPath()
      for (let j = 0; j < xy.length; j += 2) g.lineTo(xy[j], xy[j + 1])
      g.fill()
    }
    function shelves(x, y, w, n) {
      fill(x - 4, y - 3, w + 8, n * 14 + 6, '#625549')
      for (let k = 0; k < n; k++) {
        const b = y + k * 14
        fill(x, b, w, 13, '#39352c')
        for (let j = 0; j < w - 4;) {
          const h = 8 + rnd() * 4,
            v = 1 + rnd() * 2.7
          if (rnd() > 0.12) {
            fill(x + j, b + 13 - h, v, h, books[(rnd() * books.length) | 0])
            fill(x + j, b + 10, v, 0.82, '#e8ddc0')
          }
          j += v + 0.5
        }
        fill(x, b, w, 3, 'rgba(0,0,0,.3)')
        fill(x, b + 13, w, 1, '#c5a978')
      }
      fill(x + w * 0.5, y, 2, n * 14, '#695742')
      fill(x, y - 6, w, 5, '#988364')
      fill(x + w * 0.5 - 7, y - 6, 14, 4, '#e7d9ac')
    }
    for (let tile = 0; tile < 4; tile++) {
      g.save()
      g.translate((tile % 2) * 512, (tile >> 1) * 256)
      g.beginPath()
      g.rect(0, 0, 512, 256)
      g.clip()
      grad(0, 0, 512, 116, '#71685d', '#bda583', '#574f4a')
      grad(0, 108, 512, 76, '#f0debc', '#877961', '#433e33')
      grad(0, 184, 512, 72, '#554f47', '#c0a884', '#685747')
      const van = 212 + rnd() * 87
      for (let i = -7; i <= 7; i++) {
        const x = i * 80 + 256,
          b = van + (x - van) * 0.19
        poly('#756553', x - 1, 0, x + 1, 0, b + 1, 108, b, 108)
        for (let k = 0; k < 4; k++) {
          const t = 1 / (1 + k * 0.82),
            y = 134 - 104 * t,
            v = van + (x - van) * t
          if (i % 2 === 0) continue
          const glow = g.createRadialGradient(v, y, 0, v, y, 56 * t)
          glow.addColorStop(0, 'rgba(255,245,192,.79)')
          glow.addColorStop(1, 'rgba(255,212,134,0)')
          fill(v - 56 * t, y - 56 * t, 112 * t, 112 * t, glow)
          fill(v - 39 * t, y - 2 * t, 78 * t, 5 * t, '#fffef1')
        }
      }
      for (let i = -20; i < 520; i += 57) fill(i, 107, 6, 76, '#725f51')
      for (let i = 0; i < 8; i++) {
        if ((tile === 0 && i >= 3 && i <= 4) || rnd() < 0.17) continue
        const s = 3 + Math.floor(rnd() * 3)
        shelves(3 + i * 64, 184 - s * 14, 55, s)
      }
      for (let x of [80, 400]) {
        fill(x + 7, 53, 15, 143, '#70604e')
        grad(x, 53, 15, 143, '#bda788', '#eee0bd', '#a2947a')
      }
      if (!tile) {
        grad(152, 115, 210, 74, '#a88c68', '#70533a')
        for (let j = 154; j < 362; j += 4) fill(j, 115, 1, 74, '#5e422e')
        fill(153, 115, 208, 2, '#ffe7a2')
        g.font = 'bold 10px sans-serif'
        g.textAlign = 'center'
        g.fillStyle = '#fff0c6'
        g.fillText('广东工业大学图书馆', 256, 138)
        g.font = '4px sans-serif'
        g.fillText('G U A N G D O N G   U N I V E R S I T Y   O F   T E C H N O L O G Y', 256, 147)
        grad(146, 170, 220, 35, '#8f673e', '#d4a062', '#694c36')
        fill(145, 167, 222, 4, '#f0e9d4')
        fill(147, 173, 218, 2, '#ffeeb8')
        for (let x of [187, 312]) {
          fill(x, 157, 16, 10, '#333536')
          fill(x + 7, 165, 2, 3, '#5a4b3b')
        }
      } else {
        for (let x = -7; x < 507; x += 98) {
          const z = 170 + rnd() * 12
          fill(x, z, 92, 7, '#735534')
          fill(x, z, 92, 3, '#ebd198')
          for (let f of [5, 82]) fill(x + f, z + 7, 3, 37, '#4b453c')
          for (let a of [21, 58]) {
            fill(x + a, z - 14, 22, 14, '#3c3e3b')
            fill(x + a - 2, z - 3, 25, 3, '#8a8067')
            fill(x + a, z + 4, 20, 16, '#5a473a')
            fill(x + a, z + 18, 20, 3, '#30271e')
            fill(x + a + 3, z + 19, 2, 21, '#45392c')
            fill(x + a + 17, z + 19, 2, 21, '#45392c')
          }
        }
      }
      for (let x of [97 + rnd() * 39, 388 + rnd() * 25]) {
        for (let i = 0; i < 26; i++) {
          const dx = (rnd() - 0.5) * 48,
            dy = rnd() * 54
          poly(
            i % 2 ? '#536441' : '#687545',
            x,
            184,
            x + dx * 0.5 - 3,
            170 - dy * 0.75,
            x + dx,
            164 - dy,
            x + dx * 0.5 + 3,
            170 - dy * 0.75
          )
        }
        poly('#e5dbc3', x - 10, 181, x + 10, 181, x + 7, 205, x - 7, 205)
      }
      grad(0, 0, 512, 256, '#261f182c', '#ffffff00', '#17151211', '#1b19188d')
      g.restore()
    }
  })
}

// The inner image slides behind the fixed mullions as the eye moves. Keep
// texture samples inside each tile even at the oblique angles under the canopy.
// A facade-specific shader avoids the generic random office light overlay.
function gallery(midnight) {
  const mat = new T.MeshStandardMaterial({ map: stacks(), roughness: 0.24, metalness: 0.24 })
  mat.name = '阅览窗 · 暖光'
  mat.customProgramCacheKey = () => 'gdut-library-rooms-1'
  mat.onBeforeCompile = (s) => {
    s.uniforms.libNight = midnight
    s.vertexShader =
      'attribute vec3 pane; varying vec3 libPane;\n' +
      s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nlibPane=pane;')
    s.fragmentShader =
      'uniform float libNight; varying vec3 libPane;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
   vec3 N=normalize(vNormal);
   vec3 eye=normalize(vViewPosition);
   vec3 up=vec3(viewMatrix[1]);
   vec2 offset=vec2(dot(eye,cross(up,N)),dot(eye,up));
   vec2 uv=vMapUv;
   float broad=step(.5,libPane.z);
   float narrow=step(1.5,libPane.z);
   vec2 screen=vec2(5.,3.);
   vec2 unit=uv*screen;
   vec2 seam=abs(fract(unit+.5)-.5);
   vec2 width=max(fwidth(unit),vec2(.007));
   vec2 grid=1.-smoothstep(vec2(.012),vec2(.026)+min(width,.14),seam);
   // Average unresolved mullions instead of letting a subpixel stripe blink.
   grid=mix(grid,vec2(.092),smoothstep(vec2(.32),vec2(.94),width));
   float trim=broad*max(grid.x,grid.y);
   float space=abs(uv.y-.5);
   float glass=mix(1.,1.-smoothstep(.316,.322,space+narrow*.173),broad);
   vec2 tileUV=uv*vec2(.73,.78)+vec2(.135,.11)-offset*vec2(.121,.079);
   vec3 room=texture2D(map,(tileUV+vec2(mod(floor(libPane.x+.5),2.),1.-floor((libPane.x+.5)*.5)))*.5).rgb;
   float openGlass=glass*(1.-.97*trim);
   float lit=libPane.y;
   vec3 tint=vec3(.034,.063,.09)*(.72+.49*uv.y);
   vec3 slate=vec3(.066,.086,.103)*(1.-trim*.47);
   vec3 shell=mix(slate,tint,glass);
   diffuseColor.rgb=shell+openGlass*room*vec3(.22,.27,.31)*(1.-.56*broad)*(.39+.61*lit);
   diffuseColor.rgb*=1.-.48*trim;
   float falloff=1.-.82*dot(offset,offset);
   totalEmissiveRadiance+=room*vec3(1.,.85,.65)*lit*openGlass*falloff*(1.-.42*broad)*(.084+1.14*libNight);
  `
      )
  }
  return mat
}

// Match the original concrete and steel faces. Roof slats and renewed paint
// retain their tones after the close details disappear. No new far draw calls.
function repaint(lib) {
  const shades = [0xe98543, 0x4c9b58, 0x4f8abb, 0xecdec5, 0x727477, 0xe5ad51].map((v) => new T.Color(v))
  const white = new T.Color(0xe7e7dd)
  const filled = new Set()
  for (const o of lib.children) {
    const m = o.name
    if (!['Library / paint', 'Library / metal', 'Library / cladding'].includes(m)) continue
    const { position: p, color: c } = o.geometry.attributes
    for (let i = 0; i < p.count; i += 4) {
      const x = (p.getX(i) + p.getX(i + 2)) * 0.5,
        z = (p.getZ(i) + p.getZ(i + 2)) * 0.5,
        y = (p.getY(i) + p.getY(i + 2)) * 0.5
      const r = max(abs(x), abs(z))
      const side = r === abs(z) ? (z > 0 ? 0 : 2) : x > 0 ? 1 : 3
      const u = [x, -z, -x, z][side],
        k = Math.floor(u / 8.1 + 5),
        j = Math.round((y - 16.85) / 4.19)
      if (m === 'Library / cladding') {
        if (abs(r - 40.93) < 0.01 && abs(y - 16.85 - j * 4.19) < 0.02) filled.add(100 * side + 10 * j + k)
        continue
      }
      const b = c.getZ(i),
        g = c.getY(i),
        a = c.getX(i)
      let shade
      if (y > 35.8 && r > 40 && m === 'Library / metal') shade = white
      if (y > 36 && r > 38 && r < 39.6 && m === 'Library / paint') shade = shades[(k + side * 2) % 6]
      if (y > 14.15 && y < 34.2 && r >= 40.23) {
        if (a > g * 1.9) shade = a > 0.36 ? shades[0] : shades[2]
        else if (g > b * 2.5) shade = shades[1]
        else if (g > 0.25 && b > 0.22) shade = shades[3]
      }
      if (!shade) continue
      for (let h = 0; h < 4; h++) {
        const f = h < 2 ? 0.88 : 1
        c.setXYZ(i + h, shade.r * f, shade.g * f, shade.b * f)
      }
    }
    c.needsUpdate = true
  }
  return filled
}
export function landmarkPlus(scene, d, solid, doors) {
  const lib = scene.getObjectByName('工大魔方 · 图书馆')
  if (!lib) return { update() {} }
  const filled = repaint(lib)
  const root = new T.Group()
  root.name = '图书馆细部'
  root.position.copy(lib.position)
  scene.add(root)
  const windows = new Batch(),
    edge = new Batch(),
    portal = new Batch(),
    guides = new Batch(),
    lights = new Batch()
  const rnd = random(31415)
  for (let s = 0; s < 4; s++) {
    const nx = [0, 1, 0, -1][s],
      nz = [1, 0, -1, 0][s],
      a = (s * Math.PI) / 2
    const loc = (x, y, z) => [nz * x + nx * z, y, nz * z - nx * x]
    function pane(batch, x, y, z, w, h, tile, power, pattern = 0) {
      const l = x - w / 2,
        r = x + w / 2,
        b = y - h / 2,
        t = y + h / 2
      if (staticExterior && batch === windows && z < 41.2)
        bar(edge, x, b + 0.018, z - 0.115, w, 0.046, 0.245, 0x455360)
      batch.quad(loc(l, b, z), loc(r, b, z), loc(r, t, z), loc(l, t, z), { r: tile, g: power, b: pattern })
    }
    function bar(batch, x, y, z, w, h, depth, col) {
      if (batch === guides && w < 1 && depth > 0.02) {
        batch.box(...loc(x, y, z), w, h, depth, col, a)
        return
      }
      const l = x - w / 2,
        r = x + w / 2,
        t = y + h / 2,
        b = y - h / 2,
        f = z + depth / 2,
        v = z - depth / 2
      const A = loc(l, b, f),
        B = loc(r, b, f),
        C = loc(r, t, f),
        D = loc(l, t, f)
      batch.quad(A, B, C, D, col)
      if (w < 0.18 && depth > 0.02) {
        batch.quad(B, loc(r, b, v), loc(r, t, v), C, col)
        batch.quad(loc(l, b, v), A, D, loc(l, t, v), col)
      } else if (w > 0.2) {
        batch.quad(loc(l, b, v), loc(r, b, v), B, A, col)
        if (batch !== lights) batch.quad(D, C, loc(r, t, v), loc(l, t, v), col)
      }
    }
    // Determine terrace apertures from the model itself, including each
    // elevation's offset third floor. No duplicated balcony patterns.
    for (let i = 0; i < 10; i++) {
      const x = (i - 4.5) * 8.1
      const bay = s === 1 ? i > 5 : s === 0 ? i < 4 : s === 3 ? i > 3 : i < 6
      pane(
        windows,
        x,
        bay ? 12.91 : 12.62,
        bay ? 41.07 : 32.37,
        8.085,
        bay ? 2.14 : 3.77,
        1 + (i % 3),
        0.41 + rnd() * 0.55,
        1
      )
      for (let j = 0; j < 5; j++) {
        const y = 14.72 + j * 4.19,
          closed = filled.has(s * 100 + j * 10 + i)
        const t = rnd()
        const power = (t < 0.13 ? 0.05 : t < 0.3 ? 0.41 : 0.75 + rnd() * 0.68) * (s === 1 ? 1 : 0.76)
        const pattern = closed && s !== 1 ? 2 : 1
        pane(
          windows,
          x,
          y + 2.13,
          closed ? 41.218 : 36.08,
          8.098,
          closed ? 4.19 : 3.63,
          1 + ((i + j * 2 + s) % 3),
          power,
          pattern
        )
        if (closed) {
          // Projected sill and top reveal; all fine stile lines in pane shading.
          const offset = pattern === 1 ? 1.34 : 0.627
          bar(edge, x, y + 2.13 - offset, 41.21, 8.1, 0.06, 0.23, 0x70808b)
          bar(edge, x, y + 2.13 + offset, 41.17, 8.1, 0.066, 0.15, 0x2a3c47)
          bar(edge, x - 4.026, y + 2.13, 41.151, 0.072, 4.19, 0.242, 0x455360)
        } else {
          bar(edge, x, y + 0.493, 42.47, 8.45, 0.064, 0.101, 0x9a9e9c)
          bar(edge, x, y + 1.284, 42.4, 8.45, 0.055, 0.11, 0xadada6)
          bar(lights, x, y + 3.9, 38.43, 3.01, 0.073, 0.16, 0xdfb980)
        }
      }
      // Additional ribs on the perimeter louvres as seen in the 2022 aerial.
      for (let q = 0; q < 2; q++) bar(edge, x + 4.05 * q, 37.45, 40.937, 0.104, 2.94, 0.16, 0xe1e3df)
      for (let q = 0; q < 2; q++) {
        const u = x + q * 3.7 - 1.85
        bar(lights, u, 9.79, 34.1, 2.54, 0.064, 0.13, 0xfff2cf)
        bar(lights, u, 4.68, 36.44, 2.54, 0.12, 0.19, 0xedcd97)
      }
    }
    // Existing approaches, doors and floor thresholds remain authoritative.
    for (let i = -4; i < 4; i++) {
      const u = (i + 0.5) * 8.04
      const width = abs(i + 0.5) > 3 ? 6.27 : 8.02
      pane(portal, u, 7.625, 30.656, width, 4.37, 1 + ((i + 5 + s) % 3), 0.69 + rnd() * 0.27)
      pane(portal, u, 2.283, 29.913, width, 4.37, 1 + ((i + 4 + s) % 3), 0.51 + rnd() * 0.3)
      bar(guides, u, 9.62, 30.86, width, 0.127, 0.36, 0x999c96)
      bar(guides, u, 0.24, 29.97, width, 0.36, 0.133, 0x7d7d70)
      bar(guides, u, 5.455, 30.753, width, 0.26, 0.21, 0x7d7d70)
      bar(guides, u, 7.66, 30.782, 0.046, 4.31, 0.051, 0x94978e)
    }
    const door = doors.find((q) => q.kind === 'library' && q.nx === nx && q.nz === nz)
    if (!door) continue
    const dx = door.x - lib.position.x,
      dz = door.z - lib.position.z
    const u = nz * dx - nx * dz,
      r = dx * nx + dz * nz - 1.65,
      b = door.y + 0.065
    const width = door.y ? 5.56 : 3.76
    pane(portal, u, b + 1.51, r + 0.359, width, 2.92, 0, 1.19)
    bar(lights, u, b + 2.965, r + 1.166, width - 0.32, 0.051, 0.197, 0xffe3b1)
    for (const dir of [-1, 1]) {
      bar(guides, u + dir * 0.16, b + 1.21, r + 0.515, 0.044, 0.79, 0.048, 0xece5cc)
      for (let h of [0.86, 1.56])
        bar(
          guides,
          u + dir * 0.16,
          b + h,
          r + (staticExterior ? 0.441 : 0.452),
          staticExterior ? 0.038 : 0.044,
          0.036,
          staticExterior ? 0.169 : 0.148,
          0xb9b2a0
        )
      bar(guides, u + dir * (width / 2 + 0.055), b + 1.48, r + 0.35, 0.14, 2.98, 0.19, 0x6b797a)
      bar(guides, u + dir * (width / 2 + 0.058), b + 0.15, r + 0.35, 0.18, 0.29, 0.217, 0x404749)
      for (let t = 0.27; t < width / 2 - 0.09; t += 0.215)
        bar(
          guides,
          u + dir * t,
          b + 1.034,
          r + (staticExterior ? 0.352 : 0.373),
          0.094,
          0.032,
          0.017,
          0xe4d8ba
        )
    }
  }
  const panes = gallery(d.weather.midnight)
  function glazed(b, name) {
    const o = b.build(root, panes, false, true, name)
    const g = o.geometry
    g.setAttribute('pane', g.attributes.color)
    g.deleteAttribute('color')
    return o
  }
  const metal = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.34, roughness: 0.52 })
  metal.name = 'GDUT library frame'
  const glow = new T.MeshStandardMaterial({ vertexColors: true, emissive: 0xffd29b })
  glow.name = 'GDUT reading lamps'
  glazed(windows, '魔方幕墙')
  const lower = glazed(portal, '门厅阅览窗')
  const frame = edge.build(root, metal, false, true, '挑台与窗槛')
  const detail = guides.build(root, metal, false, true, '门厅细部')
  const strips = lights.build(root, glow, false, false, '阅览灯带')
  root.children.forEach((o) => o.layers.set(1))
  root.visible = false
  root.updateMatrixWorld(true)
  return {
    update(st, dt, low) {
      const x = abs(st.x - root.position.x),
        z = abs(st.z - root.position.z),
        y = max(0, (st.flight ? st.alt : 0) - 36)
      const r = max(0, x - 41) ** 2 + max(0, z - 41) ** 2 + y * y
      root.visible = r < (low ? 148 : 245) ** 2
      if (!root.visible) return
      frame.visible = r < (low ? 24 : 83) ** 2
      lower.visible = r < (low ? 63 : 143) ** 2
      detail.visible = r < (low ? 15 : 40) ** 2
      strips.visible = r < (low ? 72 : 148) ** 2
      glow.emissiveIntensity = 0.34 + 2.35 * d.weather.midnight.value
    },
  }
}
