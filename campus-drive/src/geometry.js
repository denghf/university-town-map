// Metric static mesh batching. Surfaces in an x/z map plane with y pointing up.
import * as T from 'three'
// Enabled only in the offline Blender build. Export geometry has no
// camera-dependent culling and uses solid details for close-up renders.
export const staticExterior = typeof __STATIC_EXTERIOR__ !== 'undefined' && __STATIC_EXTERIOR__
import { tau } from './shared/math.js'
export { tau, clamp, lerp, random, smooth, deckY } from './shared/math.js'
export const mat = (properties = {}) =>
  new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, ...properties })
const cache = new Map()
function col(c) {
  if (typeof c == 'object') return c
  if (!cache.has(c)) cache.set(c, new T.Color(c))
  return cache.get(c)
}
export class Batch {
  constructor() {
    this.p = []
    this.c = []
    this.uv = []
    this.ii = []
  }
  quad(a, b, c, d, tone, u = 1, v = 1, s = 0, t = 0) {
    let k = this.p.length / 3
    this.p.push(...a, ...b, ...c, ...d)
    let { r, g, b: B } = col(tone)
    for (let i = 0; i < 4; i++) this.c.push(r, g, B)
    this.uv.push(s, t, s + u, t, s + u, t + v, s, t + v)
    this.ii.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  box(x, y, z, w, h, d, c, theta = 0, nobottom = false) {
    let co = Math.cos(theta),
      si = Math.sin(theta),
      W = w * 0.5,
      D = d * 0.5,
      Y = y + h * 0.5,
      L = y - h * 0.5
    let a = x - W * co + D * si,
      b = z + D * co + W * si,
      e = x + W * co + D * si,
      f = z + D * co - W * si
    let g = x + W * co - D * si,
      i = z - D * co - W * si,
      j = x - W * co - D * si,
      l = z - D * co + W * si
    this.quad([a, L, b], [e, L, f], [e, Y, f], [a, Y, b], c, w / 5, h / 5)
    this.quad([e, L, f], [g, L, i], [g, Y, i], [e, Y, f], c, d / 5, h / 5)
    this.quad([g, L, i], [j, L, l], [j, Y, l], [g, Y, i], c, w / 5, h / 5)
    this.quad([j, L, l], [a, L, b], [a, Y, b], [j, Y, l], c, d / 5, h / 5)
    this.quad([a, Y, b], [e, Y, f], [g, Y, i], [j, Y, l], c, w / 5, d / 5)
    if (!nobottom) this.quad([j, L, l], [g, L, i], [e, L, f], [a, L, b], c, w / 5, d / 5)
  }
  bar(a, b, y, w, h, c, off = 0, ext = 0) {
    let dx = b[0] - a[0],
      dz = b[1] - a[1],
      D = Math.hypot(dx, dz)
    if (D < 0.008) return
    this.box(
      (a[0] + b[0]) / 2 - (dz / D) * off,
      y,
      (a[1] + b[1]) / 2 + (dx / D) * off,
      D + ext,
      h,
      w,
      c,
      -Math.atan2(dz, dx)
    )
  }
  strip(a, b, w, y, c, off = 0, end = y) {
    let dx = b[0] - a[0],
      dz = b[1] - a[1],
      D = Math.hypot(dx, dz)
    if (D < 0.008) return
    let u = -dz / D,
      v = dx / D,
      s = off + w / 2,
      t = off - w / 2
    this.quad(
      [a[0] + u * s, y, a[1] + v * s],
      [b[0] + u * s, end, b[1] + v * s],
      [b[0] + u * t, end, b[1] + v * t],
      [a[0] + u * t, y, a[1] + v * t],
      c,
      D / 5,
      w / 5
    )
  }
  cyl(x, y, z, rt, rb, h, c, n = 10) {
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n,
        b = a + tau / n
      let P = (r, angle, Y) => [x + r * Math.sin(angle), Y, z + r * Math.cos(angle)]
      this.quad(P(rb, a, y), P(rb, b, y), P(rt, b, y + h), P(rt, a, y + h), c)
      this.quad(P(rt, a, y + h), P(rt, b, y + h), [x, y + h, z], [x, y + h, z], c)
    }
  }
  poly(sh, y, c, size = 5, inv = false) {
    let vector = (r) => r.map(([x, z]) => new T.Vector2(x, z))
    let p = vector(sh.p),
      hs = (sh.holes || []).map(vector)
    const faces = T.ShapeUtils.triangulateShape(p, hs),
      k = this.p.length / 3,
      { r, g, b } = col(c)
    for (const ring of [p, ...hs])
      for (const q of ring) {
        this.p.push(q.x, y, q.y)
        this.c.push(r, g, b)
        this.uv.push(q.x / size, q.y / size)
      }
    for (const [a, i, j] of faces) this.ii.push(k + a, k + (inv ? i : j), k + (inv ? j : i))
  }
  wall(sh, y0, y1, c) {
    for (let q of [sh.p, ...(sh.holes || [])])
      for (let i = 0; i < q.length; i++) {
        const a = q[i],
          b = q[(i + 1) % q.length]
        this.quad(
          [a[0], y0, a[1]],
          [b[0], y0, b[1]],
          [b[0], y1, b[1]],
          [a[0], y1, a[1]],
          c,
          Math.hypot(a[0] - b[0], a[1] - b[1]) / 6,
          (y1 - y0) / 6
        )
      }
  }
  build(parent, m, cast = true, receive = true, tag = '') {
    if (!this.p.length) return
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setIndex(this.ii)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    const o = new T.Mesh(g, m)
    o.castShadow = cast
    o.receiveShadow = receive
    parent.add(o)
    o.name = tag
    this.p = []
    this.c = []
    this.uv = []
    this.ii = []
    return o
  }
}
// Keep drawing coordinates in design pixels; only the backing store shrinks.
let atlasLimit = Infinity
export function textureBudget(limit) {
  atlasLimit = limit
}
export function canvasTex(w, h, draw) {
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, atlasLimit / Math.max(w, h))
  canvas.width = Math.max(1, Math.round(w * scale))
  canvas.height = Math.max(1, Math.round(h * scale))
  const ctx = canvas.getContext('2d')
  ctx.scale(canvas.width / w, canvas.height / h)
  draw(ctx, w, h)
  const tx = new T.CanvasTexture(canvas)
  tx.colorSpace = T.SRGBColorSpace
  tx.anisotropy = 4
  return tx
}
export function paintedMap(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d', { willReadFrequently: true }), w, h)
  return c
}
// Freeze the generated static maps before upload. Uploading a 2D canvas
// directly can serialize the WebKit compositor with the active WebGL frame.
// Preserve the orientation, mip chain, colour space and filtering.
export function staticPixels(w, h, draw) {
  const c = paintedMap(w, h, draw)
  const g = c.getContext('2d')
  const rgba = g.getImageData(0, 0, w, h).data
  c.width = c.height = 1
  const map = new T.DataTexture(new Uint8Array(rgba.buffer, rgba.byteOffset, rgba.byteLength), w, h)
  map.flipY = true
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}
// A campus has many entrances to the same building. Reuse the exact
// lettering atlas inside a game session; the offline exporter retains
// editable canvases for its PNG pass.
const labelCache = new WeakMap()
export function cacheSigns(scene) {
  labelCache.set(scene, new Map())
}
export function sign(parent, label, x, y, z, width, height, ry, color = '#126158', fg = '#fff', size = 0.65) {
  const cache = labelCache.get(parent),
    rows = Math.max(64, Math.round((512 * height) / width))
  const key = [label, rows, color, fg, size].join('|')
  let tx = cache?.get(key)
  if (!tx) {
    tx = (cache ? staticPixels : canvasTex)(512, rows, (ctx, w, h) => {
      ctx.fillStyle = color
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = fg
      ctx.lineWidth = 2
      ctx.strokeRect(4, 4, w - 8, h - 8)
      ctx.font = '700 ' + h * size + 'px "PingFang SC","Microsoft Yahei",sans-serif'
      ctx.fillStyle = fg
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(label, w / 2, h * 0.518, w * 0.91)
    })
    cache?.set(key, tx)
  }
  const o = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map: tx }))
  o.position.set(x, y, z)
  o.rotation.y = ry
  parent.add(o)
  return o
}
export function tile(tiles, x, z, d = 150) {
  let key = Math.floor(x / d) + ',' + Math.floor(z / d)
  return (tiles[key] ??= new Batch())
}
export function detail(o, limit) {
  if (o) o.userData.range = limit
  return o
}
