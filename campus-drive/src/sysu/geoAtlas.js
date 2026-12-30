import survey from '../../data/sysu.json' with { type: 'json' }
import { canvasTex, mat } from '../geometry.js'
import { hill } from './relief.js'
const sectors = [
  ['北门与逸仙大道', -483, -4054, 676],
  ['图书馆与南学院楼', -624, -3695, 713],
  ['月影坡与体育馆', -747, -3479, 935],
  ['生活区与中环路', -756, -3060, 761],
]
export function geoAtlas(kit) {
  const tex = canvasTex(1536, 1024, (c) => {
    sectors.forEach(([title, x, z, width], i) => {
      c.save()
      c.translate((i % 2) * 768, Math.floor(i / 2) * 512)
      c.beginPath()
      c.rect(0, 0, 768, 512)
      c.clip()
      c.fillStyle = '#edefdf'
      c.fillRect(0, 0, 768, 512)
      c.save()
      c.translate(384, 266)
      c.scale(768 / width, 768 / width)
      c.translate(-x, -z)
      const trace = (p) => {
        c.moveTo(...p[0])
        for (const q of p.slice(1)) c.lineTo(...q)
      }
      const area = (q, tint) => {
        c.beginPath()
        trace(q.p)
        c.closePath()
        for (const p of q.holes || []) {
          trace(p)
          c.closePath()
        }
        c.fillStyle = tint
        c.fill('evenodd')
      }
      for (const p of survey.lawns) area(p, '#bfd5ad')
      for (const p of survey.water) area(p, '#7bb7c1')
      const band = ['#bfd1a8', '#babf85', '#bbad6f', '#b7966a', '#a58254', '#8d6046']
      for (const p of survey.woods) {
        if (Math.abs(p.x - x) > width * 0.5 + 129 || Math.abs(p.z - z) > 0.36 * width + 127) continue
        for (let u = p.x - 121; u < p.x + 122; u += 2)
          for (let a = p.z - 121; a < p.z + 122; a += 2) {
            const h = hill(u, a)
            if (h < 0.23) continue
            c.fillStyle = band[Math.floor(h / 3)]
            c.fillRect(u, a, 2.31, 2.31)
          }
      }

      for (const street of [true, false]) {
        c.lineJoin = 'round'
        for (const q of street ? survey.streets : survey.walks) {
          c.beginPath()
          trace(q.p)
          c.strokeStyle = street ? '#b68f62' : '#fff6de'
          c.lineWidth = q.w || 1.983
          c.stroke()
          if (street) {
            c.strokeStyle = '#f1d19b'
            c.lineWidth = Math.max(1.2, q.w - 2.3)
            c.stroke()
          }
        }
      }
      for (const q of survey.buildings) {
        area(q, q.kind === 'dorm' ? '#c07d55' : '#af6449')
        c.strokeStyle = '#6d4b3d'
        c.lineWidth = 0.653
        c.stroke()
      }
      c.restore()
      c.fillStyle = '#294c49'
      c.fillRect(0, 0, 768, 52)
      c.fillStyle = '#fff6d9'
      c.font = 'bold 25px sans-serif'
      c.fillText('0' + (i + 1) + '   ' + title, 21, 36)
      c.font = 'bold 15px sans-serif'
      c.fillText('东校园分幅图   /   示意', 587, 33)
      c.fillStyle = '#263b3c'
      c.fillText('N', 733, 82)
      c.beginPath()
      c.moveTo(739, 88)
      c.lineTo(732, 116)
      c.lineTo(746, 116)
      c.fill()
      c.fillRect(22, 486, (100 * 768) / width, 5)
      c.fillText('100 m', 23, 478)
      c.restore()
    })
  })
  const m = mat({
    map: tex,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.161,
    roughness: 0.688,
  })
  m.name = 'SYSU_geographyMap'
  kit.luminous.push([m, 0.423, 0.161])
  return m
}

// Continuous hypsometric colour bands. Sample the height in the texture
// so each two-metre contour interpolates across the triangular facets.
export function elevationKey(kit) {
  const tex = canvasTex(1024, 16, (c) => {
    const gradient = c.createLinearGradient(0, 0, 1024, 0)
    const colours = ['#a1c6ad', '#7eac7b', '#b8c779', '#caba7d', '#c29869', '#9d7956', '#e4d9c6']
    colours.forEach((t, j) => gradient.addColorStop(j / 6, t))
    c.fillStyle = gradient
    c.fillRect(0, 0, 1024, 16)
    for (let j = 1; j < 9; j++) {
      const u = (1024 * j) / 9
      c.fillStyle = '#563820b0'
      c.fillRect(u - 2.2, 0, 4.4, 16)
      c.fillStyle = '#f3eac799'
      c.fillRect(u + 2.2, 0, 3, 16)
    }
  })
  const m = mat({
    map: tex,
    emissiveMap: tex,
    emissive: 0xffffff,
    emissiveIntensity: 0.123,
    roughness: 0.741,
  })
  m.name = 'SYSU_hypsometric'
  kit.luminous.push([m, 0.414, 0.123])
  return m
}
