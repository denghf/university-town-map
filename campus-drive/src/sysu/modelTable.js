// An in-world scale exhibit for this map, not a claim that this exact model
// is on display at SYSU. All terrain, paths and buildings come from the
// same OSM snapshot used in the playable scene. True north is preserved.
import { canvasTex, mat } from '../geometry.js'
import data from '../../data/sysu.json' with { type: 'json' }
const ox = -639,
  oz = -3457,
  k = 1 / 280
function relief(kit, W, D) {
  if (kit.materials.tabletop) return kit.materials.tabletop
  const w = 1024,
    h = 1280
  const map = canvasTex(w, h, (c) => {
    c.fillStyle = '#e2d4ae'
    c.fillRect(0, 0, w, h)
    const p = ([x, z]) => [w * 0.5 - (w * (x - ox) * k) / W, h * 0.5 - (h * (z - oz) * k) / D]
    c.lineJoin = 'round'
    function path(seq) {
      seq.forEach((a, j) => {
        if (!j) c.moveTo(...p(a))
        else c.lineTo(...p(a))
      })
    }
    function layer(key, tint) {
      c.fillStyle = tint
      for (const q of data[key]) {
        c.beginPath()
        path(q.p)
        c.closePath()
        for (const r of q.holes || []) {
          path(r)
          c.closePath()
        }
        c.fill('evenodd')
      }
    }
    layer('outline', '#91ae71')
    layer('lawns', '#acc56b')
    layer('water', '#4c848c')
    layer('pavement', '#ead8ac')
    layer('asphalt', '#fdf8e4')
    layer('courts', '#b17b45')
    layer('bridges', '#fff7da')
    for (const [x, z] of data.trees) {
      const [u, v] = p([x, z])
      c.fillStyle = '#467952ad'
      c.beginPath()
      c.arc(u, v, 1.88, 0, 7)
      c.fill()
    }
    c.fillStyle = '#43815c'
    c.beginPath()
    c.moveTo(84, h - 99)
    c.lineTo(98, h - 52)
    c.lineTo(112, h - 99)
    c.lineTo(98, h - 91)
    c.fill()
    c.font = '700 26px Arial'
    c.textAlign = 'center'
    c.fillText('N', 98, h - 112)
  })
  const m = mat({ map, emissiveMap: map, emissive: 0xf1ddbb, emissiveIntensity: 0.277 })
  m.name = 'SYSU_tabletop'
  kit.luminous.push([m, 0.311, 0.271])
  return (kit.materials.tabletop = m)
}
export function miniature(g, { x, d, w, b }) {
  const { trim, joinery, wood, lamps } = g
  const W = w - 0.231,
    D = b - 0.216,
    z = -d,
    y = 0.979
  const image = g.layer('地理沙盘 · 东校园水系与路网', relief(g.kit, W, D), 92, false)
  const blocks = g.layer('地理沙盘 · 建筑模型', 'hall', 79)
  trim.box(x, 0.117, z, W - 0.482, 0.227, D - 0.593, 0x383838)
  joinery.box(x, 0.507, z, W - 0.661, 0.884, D - 0.713, 0x4e625b)
  wood.box(x, 0.895, z, w, 0.163, b, 0x946034)
  image.quad(
    [x - W / 2, y, z + D / 2],
    [x + W / 2, y, z + D / 2],
    [x + W / 2, y, z - D / 2],
    [x - W / 2, y, z - D / 2],
    0xffffff
  )
  for (const t of [-1, 1]) {
    lamps.box(x, 0.798, z + t * (D / 2 - 0.236), W - 0.282, 0.043, 0.07, 0xf9d49b)
    lamps.box(x + t * (W / 2 - 0.168), 0.804, z, 0.061, 0.051, D - 0.477, 0xf9d49b)
    trim.box(x + t * (w * 0.5 - 0.069), 0.984, z, 0.111, 0.094, b - 0.171, 0x98703d)
    trim.box(x, 0.979, z + t * (b * 0.5 - 0.053), w - 0.023, 0.086, 0.116, 0xb89863)
  }
  for (const q of data.buildings) {
    if (q.kind === 'link' || q.kind === 'works') continue
    // Omit fillets that would be less than a millimetre on this model.
    const scale = (ring) => {
      const simple = []
      for (const p of ring) {
        const prev = simple.at(-1)
        if (!prev || Math.hypot(p[0] - prev[0], p[1] - prev[1]) > 1.49) simple.push(p)
      }
      const snap = (value) => (q.kind === 'dorm' ? Math.round(value * 2) * 0.5 : value)
      return (simple.length < 4 ? ring : simple).map(([u, v]) => [
        x - (snap(u) - ox) * k,
        z - (snap(v) - oz) * k,
      ])
    }
    const unit = { p: scale(q.p), holes: q.holes.map(scale) }
    const top = y + q.height * k
    const here = q.id === '1388478303'
    blocks.wall(unit, y - 0.011, top, here ? 0x933712 : 0xb48c6c)
    blocks.poly(unit, top, here ? 0xca5832 : 0xf2e5c7)
  }
  trim.box(x, 0.862, z + b * 0.5, 2.267, 0.227, 0.107, 0x284a43)
  g.tag('广州东校园　1∶280', x, 0.862, z + b * 0.5 + 0.056, 1.979, 0.203, 0, { color: '#ebd5a5' })
}
