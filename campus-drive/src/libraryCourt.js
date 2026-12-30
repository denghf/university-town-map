// University Town library forecourt. All paving is cut from the actual
// walking surface. The eight stair runs and the four door axes come from
// the same geometry as the walking controller. See art/libraryCourt.md.
import * as T from 'three'
import {
  Batch,
  canvasTex,
  clamp,
  lerp,
  mat,
  random,
  smooth,
  staticExterior,
  staticPixels,
} from './geometry.js'
import { roadSurface } from './weather.js'
import { libraryAreas } from './interior/profile.js'

const { min, max, sin, cos, hypot, abs, round, floor, PI } = Math
const moduleSize = 8.04,
  deck = 5.32
const loc = (f, x, y, z) => [f.x + x * f.cs + z * f.sn, y, f.z + z * f.cs - x * f.sn]
const bandColor = new T.Color(0x9fa2a1)
const noop = { update() {} }

// A sawn granite tile fills 1/12 of an 8.04 m structural bay. Its dark
// arrises and warm/cool aggregates are baked once into the albedo.
function granite() {
  const map = canvasTex(480, 480, (g) => {
    const rnd = random(91851),
      n = 40
    const image = g.createImageData(480, 480),
      p = image.data
    for (let y = 0; y < 480; y += n)
      for (let x = 0; x < 480; x += n) {
        const variance = 13 * rnd() - 6.5,
          oxide = 4 * rnd() - 1.5,
          v = rnd() * 9
        for (let j = 0; j < n; j++)
          for (let i = 0; i < n; i++) {
            const u = (y + j) * 480 + x + i,
              k = 4 * u
            const grain = rnd(),
              light = grain > 0.973 ? 26 : grain < 0.031 ? -41 : 0
            const seam =
              i === 0 || j === 0 ? -43 : i === 1 || j === 1 ? 6 : i === n - 1 || j === n - 1 ? -8 : 0
            const edge = min(i, j, n - 1 - i, n - 1 - j)
            const base =
              171 +
              variance +
              v * (j / n - 0.5) +
              light +
              seam +
              (rnd() - 0.5) * 23 -
              9 * max(0, 1 - edge / 5)
            p[k] = base + oxide + 3
            p[k + 1] = base + 1
            p[k + 2] = base - oxide - 2
            p[k + 3] = 255
          }
      }
    g.putImageData(image, 0, 0)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}

// Keep the actual polygon edges, triangulated holes and road crossings at
// their source heights. Only triangles meeting the local change of paving
// are split; all pieces have exactly one owner, including at the shoreline.
function split(points, axis, value, sign) {
  const inside = [],
    outside = []
  let a = points[points.length - 1],
    d = sign * (a[axis] - value)
  for (const b of points) {
    const e = sign * (b[axis] - value)
    if (e * d < 0) {
      const k = d / (d - e),
        q = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
      q[axis] = value
      inside.push(q)
      outside.push(q)
    }
    if (e >= 0) inside.push(b)
    if (e <= 0) outside.push(b)
    a = b
    d = e
  }
  return [inside, outside]
}
function emit(batch, points, y, col, size, x = 0, z = 0) {
  if (points.length < 3) return
  const k = batch.p.length / 3
  for (const [a, b] of points) {
    batch.p.push(a, y, b)
    batch.c.push(col.r, col.g, col.b)
    batch.uv.push((a - x) / size, (b - z) / size)
  }
  for (let i = 1; i < points.length - 1; i++) batch.ii.push(k, k + i, k + i + 1)
}
function patch(scene, library, surface) {
  const floorMesh = scene.getObjectByName('铺装')
  if (!floorMesh?.geometry?.index) return
  const geo = floorMesh.geometry,
    { position: p, color: c } = geo.attributes,
    idx = geo.index.array
  const { x, z } = library.position
  const x0 = x - 69.01,
    x1 = x + 116.58,
    z0 = z - 69.01,
    z1 = z + 65.66
  const planes = [
    [0, x0, 1],
    [0, x1, -1],
    [1, z0, 1],
    [1, z1, -1],
  ]
  const extra = new Batch(),
    keep = [],
    source = new T.Color(),
    tone = new T.Color(0.967, 0.962, 0.949)
  const point = (i) => [p.getX(i), p.getZ(i)]
  for (let i = 0; i < idx.length; i += 3) {
    const j = idx[i],
      a = idx[i + 1],
      b = idx[i + 2]
    if (
      max(p.getX(j), p.getX(a), p.getX(b)) < x0 ||
      min(p.getX(j), p.getX(a), p.getX(b)) > x1 ||
      max(p.getZ(j), p.getZ(a), p.getZ(b)) < z0 ||
      min(p.getZ(j), p.getZ(a), p.getZ(b)) > z1
    ) {
      keep.push(j, a, b)
      continue
    }
    const y = p.getY(j)
    source.fromBufferAttribute(c, j)
    let poly = [point(j), point(a), point(b)]
    for (const [axis, value, sign] of planes) {
      const [inside, outside] = split(poly, axis, value, sign)
      emit(extra, outside, y, source, 4)
      poly = inside
      if (poly.length < 3) break
    }
    emit(surface, poly, y, tone, moduleSize, x, z)
  }
  const add = (attribute, values) => {
    const old = geo.attributes[attribute]
    const array = new Float32Array(old.array.length + values.length)
    array.set(old.array)
    array.set(values, old.array.length)
    geo.setAttribute(attribute, new T.BufferAttribute(array, old.itemSize))
  }
  for (const i of extra.ii) keep.push(i + p.count)
  add('position', extra.p)
  add('color', extra.c)
  add('uv', extra.uv)
  const normal = new Float32Array(extra.p.length)
  for (let i = 1; i < normal.length; i += 3) normal[i] = 1
  add('normal', normal)
  geo.setIndex(keep)
}
// Reuse the existing top face. The centre stays behind the opaque core,
// and no transparent surface is layered over the platform.
function terrace(library, surface) {
  const g = library.getObjectByName('Library / paint').geometry
  const { position: p, normal } = g.attributes,
    idx = g.index.array,
    keep = []
  const { x, z } = library.position,
    tone = new T.Color(0.91, 0.92, 0.905)
  for (let i = 0; i < idx.length; i += 3) {
    const k = idx[i],
      y = p.getY(k)
    if (abs(y - deck) > 0.001 || normal.getY(k) < 0.99 || abs(abs(p.getX(k)) - 40.9) > 0.01) {
      keep.push(k, idx[i + 1], idx[i + 2])
      continue
    }
    const pt = (j) => [x + p.getX(j), z + p.getZ(j)]
    emit(surface, [pt(k), pt(idx[i + 1]), pt(idx[i + 2])], y, tone, moduleSize, x, z)
  }
  g.setIndex(keep)
}
function paving(scene, library, d, root) {
  const batch = new Batch()
  patch(scene, library, batch)
  terrace(library, batch)
  const surface = mat({ name: 'GDUT library stone', map: granite(), roughness: 0.859 })
  roadSurface(surface, d, false)
  const base = surface.onBeforeCompile
  // The renewal photograph shows broad runs of alternating stone near the
  // steps. Filter the thin transverse joints when the eye is far away.
  surface.customProgramCacheKey = () => 'library-granite-2'
  surface.onBeforeCompile = function (shader, renderer) {
    base.call(this, shader, renderer)
    shader.uniforms.libOrigin = { value: new T.Vector2(library.position.x, library.position.z) }
    shader.fragmentShader =
      'uniform vec2 libOrigin;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    vec2 locCourt=abs(campusXZ-libOrigin);
    float apron=max(locCourt.x,locCourt.y);
    float bandAxis=locCourt.x>locCourt.y?locCourt.y:locCourt.x;
    float local=abs(fract(bandAxis/1.34+.5)-.5);
    float span=fwidth(bandAxis);
    float filterRadius=clamp(.42*span,.024,.247);
    float band=1.-smoothstep(.25-filterRadius,.25+filterRadius,local);
    band=mix(band,.5,smoothstep(.4,.91,span));
    float inside=(1.-smoothstep(40.2,41.,apron));
    float trim=1.-smoothstep(.15,.22,abs(apron-57.615));
    float zone=step(locCourt.x>locCourt.y?31.49:28.14,bandAxis);
    float tint=mix(1.,.85,band*(.76+.24*inside));
    tint=mix(tint,.82,zone*.71);
    tint-=.17*trim;
    diffuseColor.rgb*=mix(vec3(tint),vec3(.81,.856,.878),inside*.64);
    // Door centres are half a structural bay from the centre of each
    // elevation. The north approach reaches the forecourt without stairs.
    vec2 delta=campusXZ-libOrigin;
    bool flank=locCourt.x>locCourt.y;
    float axis=abs((flank ? delta.y*sign(delta.x) : delta.x)-4.02);
    float endBand=(!flank && delta.y<0.)?60.3:40.87;
    float feather=clamp(.66*fwidth(axis),.008,.49);
    float coverBand=step(31.,apron)*(1.-smoothstep(endBand-.27,endBand,apron));
    float border=1.-smoothstep(.09-feather,.09+feather,abs(axis-1.57));
    float brass=1.-smoothstep(.022-feather,.022+feather,abs(axis-1.385));
    brass*=1.-smoothstep(.032,.122,feather);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.28,.43,.49),border*coverBand);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.61,.36,.11),brass*coverBand);
   `
      )
  }
  batch.build(root, surface, false, true, '图书馆广场与平台')
}

// Reuse the 1 metre/texel campus light field. Red contributes occlusion,
// blue warms the stone from the arcade and the recessed landing lights.
// No light objects, shadows, depth draws or per-frame texture uploads.
function lightField(texture, library, doors) {
  const g = texture.image.getContext('2d'),
    { x: X, z: Z } = library.position
  g.save()
  g.setTransform(1, 0, 0, 1, 1460 + X, 1420 + Z)
  g.globalCompositeOperation = 'lighter'
  function pool(x, z, w, h, level, occlusion = false) {
    const tint = occlusion ? '166,0,0' : '0,0,229'
    g.save()
    g.translate(x, z)
    g.scale(w, h)
    const shade = g.createRadialGradient(0, 0, 0.02, 0, 0, 1)
    for (const [t, k] of [
      [0, 1],
      [0.25, 0.76],
      [0.56, 0.29],
      [1, 0],
    ])
      shade.addColorStop(t, 'rgba(' + tint + ',' + k * level + ')')
    g.fillStyle = shade
    g.fillRect(-1, -1, 2, 2)
    g.restore()
  }
  for (const f of library.userData.flights) {
    g.save()
    g.transform(f.cs, -f.sn, f.sn, f.cs, f.x, f.z)
    pool(0, -1.12, 0.56 * f.w + 3.1, 11, 0.16)
    pool(0, 2.6, 0.68 * f.w + 2.1, 7.4, 0.073)
    pool(0, 0.064, 0.62 * f.w, 0.95, 0.82, true)
    for (const side of [-1, 1]) {
      const x = side * (f.w * 0.5 - 0.34)
      pool(x, -1.44, 3.67, 4.83, 0.191)
      pool(x, -7.41, 4.61, 4.98, 0.29)
      pool(x + side * 0.51, -5.77, 1.52, 9, 0.43, true)
    }
    g.restore()
  }
  for (let k = 0; k < 4; k++) {
    g.save()
    g.rotate(-k * PI * 0.5)
    for (let i = -5; i <= 5; i++) {
      const x = moduleSize * i
      pool(x, 40.12, 2.1, 1.97, 0.79, true)
      if (abs(i) < 5) pool(x, 32, 1.78, 1.84, 0.81, true)
    }
    for (let i = -4; i <= 3; i++) pool((i + 0.5) * moduleSize, 33, 5.67, 7.03, 0.216)
    g.restore()
  }
  for (const door of doors || []) {
    if (door.kind !== 'library') continue
    const x = door.x - X,
      z = door.z - Z
    g.save()
    g.translate(x, z)
    g.transform(door.nz, -door.nx, door.nx, door.nz, 0, 0)
    pool(0, 1.12, 7.8, 10.68, 0.23)
    pool(0, 6.92, 7.51, 12.76, 0.118)
    g.restore()
  }
  g.restore()
  texture.needsUpdate = true
}
const atPost = (x, z) => round(x * 1000) * 200000 + round(z * 1000)
function paintStone(library, rnd, feet) {
  // Use the existing triangles. The vertical faces take a colder, darker
  // colour; the top of each riser catches the sky through the handrails.
  const geo = library.getObjectByName('Library / cladding').geometry
  const { position: p, normal: n, color: c } = geo.attributes
  const basalt = new T.Color(0x838586),
    edge = new T.Color(0x767571),
    vertical = new T.Color(0x696b6c)
  for (let j = 0; j < p.count; j += 4) {
    const r = max(abs(p.getX(j)), abs(p.getZ(j)))
    if (r < 40.73 || r > 55.58 || p.getY(j) > deck + 0.01) continue
    const up = n.getY(j) > 0.93
    const front = abs(p.getX(j)) > abs(p.getZ(j)) ? abs(n.getX(j)) > 0.93 : abs(n.getZ(j)) > 0.93
    const tint = up ? basalt : front ? edge : vertical
    const v = 0.976 + 0.073 * rnd()
    for (let h = 0; h < 4; h++) {
      const f = v * (up ? (h < 2 ? 1.013 : 0.92) : h < 2 ? 0.68 : 1)
      c.setXYZ(j + h, tint.r * f, tint.g * f, tint.b * f)
    }
  }
  const metal = library.getObjectByName('Library / metal').geometry.attributes
  for (let j = 0; j < metal.position.count; j += 4) {
    const p = metal.position,
      c = metal.color
    const y = p.getY(j),
      r = max(abs(p.getX(j)), abs(p.getZ(j)))
    if (r < 40.72 || r > 55.63 || y > deck + 0.04) continue
    const length = hypot(p.getX(j) - p.getX(j + 2), p.getZ(j) - p.getZ(j + 2))
    // The stock posts follow the slope of a straight handrail. Anchor their
    // lower ends to real treads, especially just above the level landing.
    if (abs(length - 0.11) < 0.001 && abs(p.getY(j + 2) - y - 1.1) < 0.001 && j + 23 < p.count) {
      const x = 0.5 * (p.getX(j) + p.getX(j + 4)),
        z = 0.5 * (p.getZ(j) + p.getZ(j + 4))
      const base = feet.get(atPost(x, z))
      if (base !== undefined && abs(base - y) < 0.43) {
        for (let i = 0; i < 24; i++) if (p.getY(j + i) === y) p.setY(j + i, base - 0.007)
        j += 20
        continue
      }
    }
    if (length < 8 || length > 13.41) continue
    for (let h = 0; h < 4; h++) {
      const k = metal.normal.getY(j) > 0.95 ? 0.965 : 0.739
      c.setXYZ(j + h, bandColor.r * k, bandColor.g * k, bandColor.b * k)
    }
  }
}
function flights(library, bars, glow, shadows) {
  const rubber = 0x454440,
    brushed = 0xa7a8a1,
    steel = 0x636669
  const feet = new Map()
  for (const f of library.userData.flights) {
    const { w, n, h, d, dd, sn, cs } = f
    const theta = Math.atan2(sn, cs),
      m = floor(n / 2),
      rails = w >= 12.7 ? 4 : 3
    function strip(y, z, width, col, u = 0, span = w - 0.108) {
      // A solid strip sits in its tread and has real side faces in Blender.
      if (staticExterior)
        return bars.box(...loc(f, u, y - 0.0026, z - width * 0.5), span, 0.0052, width, col, theta, true)
      const x0 = u - span * 0.5,
        x1 = u + span * 0.5
      bars.quad(loc(f, x0, y, z), loc(f, x1, y, z), loc(f, x1, y, z - width), loc(f, x0, y, z - width), col)
    }
    // Read the same longer halfway landing as the collision controller.
    for (let i = 0; i < n; i++) {
      const y = 0.06 + (h * (i + 1)) / n,
        z = -(i + (i > m ? 4 : 0)) * dd
      const depth = dd * (i === m ? 5 : 1)
      strip(y + 0.0031, z - 0.052, 0.014, rubber)
      strip(y + 0.0031, z - 0.081, 0.013, rubber)
      strip(y + 0.003, z - depth + 0.057, 0.029, 0x565655)
      if (i === m) {
        for (let j = 1; j < 5; j++) strip(y + 0.003, z - j * dd, 0.006, 0x515455)
      }
    }
    for (let j = 0; j < rails; j++) {
      const u = (w - 0.25) * (j / (rails - 1) - 0.5)
      for (let k = 0; k <= 8; k++) {
        const z = (-d * k) / 8
        const t = (k * d) / (8 * dd)
        const i = t <= m ? t : t <= m + 5 ? m + 1 : t - 4
        const y = 0.06 + (Math.ceil(i - 0.0001) * h) / n
        const base = k === 0 ? 0.035 : y
        const [px, , pz] = loc(f, u, 0, z)
        feet.set(atPost(px, pz), base)
        if (k % 2 === 0) {
          const v = z + (k === 0 ? 0.027 : k === 8 ? -0.027 : 0)
          bars.box(...loc(f, u, base + 0.018, v), 0.193, 0.032, 0.193, steel, theta, true)
          bars.box(...loc(f, u, base + 0.051, v), 0.136, 0.044, 0.138, brushed, theta, true)
          shadow(shadows, ...loc(f, u, base + 0.006, v), 0.245, 0.241, theta)
        }
        if ((j === 0 || j === rails - 1) && (k === 0 || k === 4)) {
          const y0 = k === 0 ? 0.244 : y + 0.16
          bars.box(...loc(f, u, y0, z + 0.062), 0.139, 0.16, 0.078, 0x5b605e, theta, true)
          glow.quad(
            loc(f, u - 0.047, y0 - 0.041, z + 0.103),
            loc(f, u + 0.047, y0 - 0.041, z + 0.103),
            loc(f, u + 0.047, y0 - 0.012, z + 0.103),
            loc(f, u - 0.047, y0 - 0.012, z + 0.103),
            0xffe2bb
          )
        }
      }
    }
  }
  return feet
}
function shadow(batch, x, y, z, w, l, a = 0) {
  const cs = cos(a),
    sn = sin(a)
  const q = (u, v) => [x + cs * u + sn * v, y, z + cs * v - sn * u]
  batch.quad(q(-w, l), q(w, l), q(w, -l), q(-w, -l), 0xffffff)
}
function piers(bars, shadows) {
  const trim = 0x8f8b82
  for (let k = 0; k < 4; k++) {
    const t = k * PI * 0.5,
      cs = cos(t),
      sn = sin(t)
    for (let i = -5; i <= 5; i++) {
      // The last two outside corners are shared by perpendicular colonnades.
      if (i === 5) continue
      for (const radius of [40.12, 32]) {
        if (radius === 32 && i < (staticExterior ? -3 : -4)) continue
        const inner = staticExterior && i === 4 && radius === 32,
          outer = staticExterior && i === -5
        const r = inner ? 32.08 : outer ? 40.16 : radius,
          a = inner ? 32.08 : outer ? -40.16 : i * moduleSize
        const x = cs * a + sn * r,
          z = cs * r - sn * a
        const w = inner ? 1.16 : outer ? 1.34 : radius === 32 ? 1 : 1.26
        for (const y of [0.034, deck]) {
          const offset = bars.c.length
          bars.box(x, y + 0.067, z, w + 0.046, 0.126, w + 0.045, trim, t, true)
          for (let j = 0; j < 4; j++)
            for (let channel = 0; channel < 6; channel++) bars.c[offset + 12 * j + channel] *= 0.46
          shadow(shadows, x, y + 0.004, z, w * 1.26, w * 1.26)
        }
      }
    }
  }
}
function contactMap() {
  return canvasTex(128, 128, (g) => {
    // Square AO footprint fitting the pale stone posts and the base plates.
    const v = g.createImageData(128, 128)
    for (let y = 0; y < 128; y++)
      for (let x = 0; x < 128; x++) {
        const dx = max(0, abs(x - 63.5) - 23),
          dy = max(0, abs(y - 63.5) - 23)
        const r = hypot(dx, dy)
        const i = (x + y * 128) * 4
        v.data[i] = 18
        v.data[i + 1] = 24
        v.data[i + 2] = 28
        v.data[i + 3] = floor(168 * (1 - smooth(0, 40, r)) ** 3)
      }
    g.putImageData(v, 0, 0)
  })
}

// The outer piers carry long-range identifiers. At eye level, on the
// recessed pair, the floor directory stays clear of the door opening.
// All sixteen panels share one atlas and one opaque, fog-aware draw.
function panelMap() {
  return (staticExterior ? canvasTex : staticPixels)(768, 512, (g) => {
    const ink = '#123d47',
      gold = '#edbe73',
      cream = '#fff5df'
    const text = (msg, x, y, px, color, w) => {
      g.fillStyle = color
      g.font = '650 ' + px + 'px "PingFang SC","Microsoft YaHei",sans-serif'
      g.fillText(msg, x, y, w)
    }
    g.textBaseline = 'middle'
    g.textAlign = 'center'
    g.fillStyle = ink
    g.fillRect(0, 0, 768, 512)
    for (let i = 0; i < 4; i++) {
      const x = i * 128 + 64
      // Folded sheets, drawn in the same copper as the pavement inserts.
      g.fillStyle = gold
      for (const s of [-1, 1]) {
        g.beginPath()
        g.moveTo(x + 3 * s, 57)
        g.lineTo(x + 37 * s, 42)
        g.lineTo(x + 37 * s, 88)
        g.lineTo(x + 3 * s, 102)
        g.fill()
      }
      for (let j = 0; j < 3; j++) text('图书馆'[j], x, 165 + j * 91, 73, cream, 99)
      text('LIBRARY', x, 398, 20, gold, 98)
      g.fillStyle = gold
      g.fillRect(x - 64, 440, 128, 72)
      text('南东北西'[i] + '入口', x, 476, 32, ink, 103)
    }
    text('馆内导览', 640, 61, 40, cream, 196)
    text('D I R E C T O R Y', 640, 108, 18, gold, 196)
    for (let j = 0; j < libraryAreas.length; j++) {
      const y = 165 + j * 48
      g.fillStyle = j === 1 ? gold : '#335560'
      g.fillRect(530, y - 21, 220, 43)
      text(j + 1 + 'F', 565, y, 26, j === 1 ? ink : gold, 46)
      text(libraryAreas[j], 664, y, 28, j === 1 ? ink : cream, 124)
    }
  })
}

function entrancePanels(f, base, box, panels, glow) {
  const side = f.cs > 0.5 ? 0 : f.sn > 0.5 ? 1 : f.cs < -0.5 ? 2 : 3
  const plane = f.x * f.sn + f.z * f.cs
  for (const s of [-1, 1]) {
    const u = (s * moduleSize) / 2
    for (const banner of [true, false]) {
      const w = banner ? 1.02 : 0.784
      const h = banner ? 4.08 : 1.568
      const y = base + (banner ? 2.44 : 1.65)
      const z = (banner ? 40.75 : 32.5) - plane
      box(u, y, z + 0.037, w + 0.05, h + 0.05, 0.107, 0x493e31, true)
      box(u, y + h / 2 + 0.045, z + 0.084, w + 0.11, 0.052, 0.19, 0x968573)
      const point = (x, y, depth) => loc(f, u + x, y, z + depth)
      const quad = (b, width, lo, hi, depth, color, ...uv) =>
        b.quad(
          point(-width / 2, lo, depth),
          point(width / 2, lo, depth),
          point(width / 2, hi, depth),
          point(-width / 2, hi, depth),
          color,
          ...uv
        )
      quad(
        panels,
        w,
        y - h / 2,
        y + h / 2,
        0.092,
        0xffffff,
        ((banner ? 128 : 256) - 6) / 768,
        506 / 512,
        ((banner ? side * 128 : 512) + 3) / 768,
        3 / 512
      )
      quad(glow, w - 0.06, y + h / 2 + 0.026, y + h / 2 + 0.054, 0.181, 0xffdca0)
    }
  }
}

// Zero-tile panes in landmarkPlus are modelled doors. Derive the clear
// width and normal from these panes to keep all four thresholds aligned.
function thresholds(lower, bars, shadows, panels, glow, backs) {
  const { position: p, pane } = lower.geometry.attributes
  for (let j = 0; j < p.count; j += 4) {
    if (pane.getX(j) !== 0) continue
    const dx = p.getX(j + 1) - p.getX(j),
      dz = p.getZ(j + 1) - p.getZ(j)
    const width = hypot(dx, dz)
    if (width < 2) continue
    const a = Math.atan2(-dz, dx),
      base = p.getY(j) > 4 ? deck : 0.034
    const f = { x: p.getX(j) + dx * 0.5, z: p.getZ(j) + dz * 0.5, cs: dx / width, sn: -dz / width }
    const box = (u, y, v, w, h, d, col, board = false) =>
      (board ? backs : bars).box(...loc(f, u, y, v), w, h, d, col, a, true)
    entrancePanels(f, base, box, panels, glow)
    const w = width - 0.21
    box(0, base + 0.006, 0.781, w, 0.011, 1.352, 0x979994)
    box(0, base + 0.012, 0.781, w - 0.084, 0.008, 1.284, 0x424646)
    // Broad coir inserts stay readable when seen at a grazing angle.
    const span = (w - 0.122) / 6,
      top = base + 0.018
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 2; j++) {
        const x = (i - 3) * span + 0.009,
          z = 0.156 + j * 0.628
        bars.quad(
          loc(f, x, top, z + 0.608),
          loc(f, x + span - 0.018, top, z + 0.608),
          loc(f, x + span - 0.018, top, z),
          loc(f, x, top, z),
          (i + j) % 2 ? 0x565954 : 0x535752
        )
      }
    for (const side of [-1, 1]) {
      for (const y of [0.189, 0.669, 0.95, 2.725])
        box(side * (width * 0.5 + 0.055), base + y, 0.076, 0.031, 0.031, 0.013, 0x4f5355)
      shadow(shadows, ...loc(f, side * (width * 0.5 + 0.045), base + 0.005, 0), 0.44, 0.76, a)
    }
  }
}
// Lighting through the original recessed rooms. Each opening gets its own
// level of activity, lamp temperature and roller blind. The room image still
// follows the eye behind the fixed window grid, including on the ground floor.
function readingRooms(windows, lower, rnd) {
  const glass = windows.material
  for (const target of [windows, lower]) {
    const { position: pos, pane } = target.geometry.attributes
    const mood = new T.BufferAttribute(new Float32Array(3 * pos.count), 3)
    for (let i = 0; i < pos.count; i += 4) {
      const portal = pane.getX(i) === 0,
        broad = pane.getZ(i) > 0
      const x = 0.5 * (pos.getX(i) + pos.getX(i + 2)),
        z = 0.5 * (pos.getZ(i) + pos.getZ(i + 2))
      const level = clamp(round((pos.getY(i) - 14.72) / 4.19), 0, 4)
      const side = abs(z) > abs(x) ? (z > 0 ? 0 : 2) : x > 0 ? 1 : 3
      const u = [x, -z, -x, z][side]
      const bay = clamp(floor(u / 8.1 + 5), 0, 9)
      const section = floor((bay + (level % 2)) / 2)
      // Correlate adjacent work areas but vary the light across the floor.
      const run = sin(level * 14.3 + section * 203 + side * 403.4) * 695.371
      const seed = 0.62 * (run - floor(run)) + 0.38 * rnd()
      const strength =
        seed < 0.234 ? 0.021 : seed < 0.349 ? 0.14 : seed < 0.483 ? 0.401 : seed < 0.7 ? 0.804 : 1.095
      const bayPower = 0.87 + 0.26 * rnd()
      const night = broad
        ? strength * bayPower * (side === 1 ? 1.58 : 1.21)
        : portal
          ? 1.16
          : (0.39 + 0.459 * rnd()) * (abs(u) < 7 ? 0.95 : 0.73)
      const blind = portal ? 0 : broad ? 0.11 + 0.5 * rnd() ** 2 : 0.042 + 0.247 * rnd() ** 2
      const kelvin = portal ? 0.25 : clamp(0.34 + 0.33 * sin(level + section * 1.784) + 0.25 * rnd(), 0, 1)
      const id = rnd()
      for (let j = 0; j < 4; j++) {
        pane.setY(i + j, night)
        mood.setXYZ(i + j, id, blind, kelvin)
      }
    }
    target.geometry.setAttribute('roomVariation', mood)
  }
  const previous = glass.onBeforeCompile
  glass.customProgramCacheKey = () => 'gdut-reading-light-v2'
  glass.onBeforeCompile = function (shader, renderer) {
    previous.call(this, shader, renderer)
    shader.vertexShader =
      'attribute vec3 roomVariation; varying vec3 courtRoom;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ncourtRoom=roomVariation;'
      )
    shader.fragmentShader =
      'varying vec3 courtRoom;\n' +
      shader.fragmentShader
        .replace(
          'float lit=libPane.y;',
          `
    float lit=libPane.y;
    float wing=step(.5,libPane.x);
    float windowId=floor(min(uv.x,.9999)*5.);
    float blindRandom=fract(courtRoom.x+windowId*.617);
    float heightInGlass=(uv.y-.5)/mix(1.,mix(.64,.294,narrow),broad)+.5;
    float hem=1.-courtRoom.y*(.52+.93*blindRandom);
    float blind=wing*smoothstep(hem-.017,hem+.004,heightInGlass);
    float rollEdge=wing*(1.-smoothstep(.007,.028,abs(heightInGlass-hem)));
    float rowLight=2.*abs(fract(uv.x*5.)-.5);
    float edgeShade=1.-.25*smoothstep(.73,1.,rowLight);
    vec3 warm=mix(vec3(1.,.899,.737),vec3(.745,.961,1.386),courtRoom.z);
    lit*=mix(1.,.62+.57*blindRandom,wing);
    room*=edgeShade*warm;
    room=mix(room,room*.186+vec3(.09,.074,.052),blind);
    room*=1.-rollEdge*.55;
    lit*=1.-.37*blind;
   `
        )
        .replace(
          'vec3 shell=mix(slate,tint,glass);',
          `
    vec3 shell=mix(slate*vec3(.84,.85,.86),tint,glass);
    shell=mix(shell,vec3(.10,.119,.132),openGlass*blind*.62);
   `
        )
  }
}
function seats(d, solid, library, bars, shadows, rnd) {
  const { x: X, z: Z } = library.position
  // Only shade actual furniture footprints. A bench may be skipped by the
  // collision test when props or trees move in a later version of the map.
  const seen = new Set()
  if (solid?.cells)
    for (let i = -10; i <= -2; i++)
      for (let j = -22; j <= -16; j++) {
        for (const q of solid.cells.get(i * 10000 + j) || []) {
          if (q.n !== '座椅' || seen.has(q)) continue
          seen.add(q)
          const x = 0.5 * (q.x + q.u) - X,
            z = 0.5 * (q.z + q.v) - Z
          if (abs(z) > 64 || x > 103 || x < -67) continue
          const w = (q.u - q.x) * 0.5,
            l = (q.v - q.z) * 0.5
          shadow(shadows, x, 0.041, z, w + 0.64, l + 0.58)
          // Library courtyard seating faces east; the north walk faces north.
          // Match the offset of the five timber slats on pads shared with bins.
          const bins = max(w, l) > 1.5,
            centre = bins ? -0.772 : 0
          const f = { x, z, cs: w > l ? -1 : 0, sn: w > l ? 0 : 1 }
          for (const side of [-1, 1]) {
            const offset = centre + 0.776 * side
            shadow(shadows, ...loc(f, offset, 0.074, 0), 0.26, 0.51, Math.atan2(f.sn, f.cs))
            for (let i = 0; i < 5; i++) {
              const v = 0.255 - 0.119 * i
              bars.quad(
                loc(f, offset - 0.009, 0.515, v + 0.009),
                loc(f, offset + 0.009, 0.515, v + 0.009),
                loc(f, offset + 0.009, 0.515, v - 0.009),
                loc(f, offset - 0.009, 0.515, v - 0.009),
                0x514e48
              )
            }
          }
        }
      }
  const autumn = [0xd9b377, 0xb88857, 0x9e6541, 0xaca165, 0x857940]
  for (const [x, z, , , , , bed] of d.treeDetail?.sites || []) {
    const u = x - X,
      v = z - Z
    if (u > 108 || u < -68 || abs(v) > 61) continue
    const radius = bed ? bed * 1.28 : 0.716
    shadow(shadows, u, 0.039, v, radius, radius)
    for (let i = 0; i < 12; i++) {
      const angle = rnd() * 2 * PI,
        r = 1.3 + rnd() ** 2 * 3.41
      const a = u + cos(angle) * r,
        b = v + sin(angle) * r
      if (a > 108 || a < -68 || abs(b) > 61) continue
      const y = 0.038 + 0.003 * rnd(),
        t = rnd() * PI,
        l = 0.033 + 0.055 * rnd(),
        cs = cos(t),
        sn = sin(t)
      bars.quad(
        [a - l * cs, y, b - l * sn],
        [a - sn * 0.028, y + 0.003, b + cs * 0.028],
        [a + l * cs, y, b + l * sn],
        [a + sn * 0.022, y + 0.008, b - cs * 0.022],
        autumn[floor(rnd() * 5)]
      )
    }
  }
}
export function libraryCourt(scene, d, solid) {
  const library = scene.getObjectByName('工大魔方 · 图书馆')
  const windows = scene.getObjectByName('魔方幕墙'),
    lower = scene.getObjectByName('门厅阅览窗')
  if (!library || !windows || !lower || library.userData.court) return noop
  const root = new T.Group()
  root.name = '图书馆 · 阶前'
  scene.add(root)
  const rnd = random(201812)
  paving(scene, library, d, root)
  readingRooms(windows, lower, rnd)
  const bars = new Batch(),
    panels = new Batch(),
    glow = new Batch(),
    shadows = new Batch()
  const feet = flights(library, bars, glow, shadows)
  paintStone(library, rnd, feet)
  piers(bars, shadows)
  const backs = staticExterior ? new Batch() : bars
  thresholds(lower, bars, shadows, panels, glow, backs)
  if (staticExterior) {
    const boards = backs.build(root, mat({ roughness: 0.72 }), false, true, '图书馆 · 导视背板')
    boards.position.copy(library.position)
    boards.layers.set(1)
  }
  seats(d, solid, library, bars, shadows, rnd)
  const enamel = new T.MeshBasicMaterial({ map: panelMap(), toneMapped: false })
  const directories = panels.build(root, enamel, false, false, '图书馆 · 四面入口与楼层索引')
  const handrails = bars.build(
    root,
    mat({ roughness: 0.742, name: 'GDUT stair trim' }),
    false,
    true,
    '踏步防滑与柱脚'
  )
  const night = new T.MeshBasicMaterial({ vertexColors: true, color: 0xffe2b1 })
  const accent = glow.build(root, night, false, false, '扶手嵌灯')
  const shade = new T.MeshBasicMaterial({
    map: contactMap(),
    transparent: true,
    depthWrite: false,
    opacity: 0.746,
  })
  const ao = shadows.build(root, shade, false, false, '柱廊接触阴影')
  for (const mesh of [handrails, accent, ao, directories]) {
    mesh.position.copy(library.position)
    mesh.layers.set(1)
  }
  let lit = false
  function update(st, dt, economy) {
    if (!lit && d.plazaLight) {
      lightField(d.plazaLight, library, d.litDoors)
      lit = true
    }
    const x = max(0, abs(st.x - library.position.x) - 47),
      z = max(0, abs(st.z - library.position.z) - 47)
    const r2 = x * x + z * z + max(0, (st.alt || 0) - 6) ** 2
    const near = r2 < (economy ? 20 : 39) ** 2
    handrails.visible = near
    ao.visible = r2 < (economy ? 42 : 66) ** 2
    const midnight = d.weather.midnight.value
    directories.visible = r2 < (economy ? 71 : 117) ** 2
    enamel.color.setScalar(0.91 - midnight * 0.36)
    accent.visible = near && midnight > 0.025
    if (accent.visible)
      night.color.setRGB(1.6 * midnight + 0.31, 1.02 * midnight + 0.26, 0.63 * midnight + 0.16)
  }
  library.userData.court = true
  return { root, update }
}
