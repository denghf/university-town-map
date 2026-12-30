import { mat, canvasTex } from '../geometry.js'
// Vertical side-wall lettering, with a parallel English line rotated as
// a single inscription so each baseline follows the same masonry course.
export function verticalName(g, f, name, english, x, y, w, h, z = 0.211, tone = '#533929') {
  const map = canvasTex(256, 2048, (c) => {
    const chars = Array.from(name)
    const n = chars.length
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = tone
    c.font = '700 150px "STKaiti","Songti SC","PingFang SC",serif'
    chars.forEach((v, i) => c.fillText(v, 167, ((i + 0.5) * 2048) / n))
    c.translate(48, 1024)
    c.rotate(Math.PI * 0.5)
    c.font = '700 62px Georgia,serif'
    c.scale(1987 / c.measureText(english).width, 1)
    c.fillText(english, 0, 0)
  })
  const m = mat({
    map,
    roughness: 0.641,
    alphaTest: 0.31,
    emissive: 0xffffff,
    emissiveMap: map,
    emissiveIntensity: 0.16,
    polygonOffset: true,
    polygonOffsetFactor: -1.13,
    polygonOffsetUnits: -5,
  })
  m.name = 'SYSU_vertical_' + name
  g.kit.luminous.push([m, 0.734, 0.171])
  for (const y0 of [y - h * 0.371, y + h * 0.371])
    f.box(g.steel, x - 0.719, y0, z, 0.031, 0.126, 0.112, 0x51463a)
  const sign = g.layer('竖排院名', m, 1378, false)
  for (const [offset, e, tint] of [
    [0.061, 0.001, 0x463d3a],
    [0, 0.042, 0xffedd9],
  ]) {
    f.pane(sign, x - w / 2 + offset, x + w / 2 + offset, y - h / 2 - offset, y + h / 2 - offset, z + e, tint)
  }
}
