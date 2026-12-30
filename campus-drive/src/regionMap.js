import { stadiumX, stadiumZ, isStadiumBlock } from './stadiumProfile.js'
// Reuse the flight meshes' source data for the two chart styles. All
// coordinates here use metres in the local survey plane, including holes.
import region from './regionData.js'
export function channelMap(ctx, night = false) {
  const plots = night
    ? ['', '#1d343a', '#243c40', '#24403e', '#23413f', '#28514a', '#253e41', '#293f41', '#2c4546']
    : ['', '#dedccf', '#c2dab9', '#adcea6', '#b4d4ac', '#8ebb91', '#e2e1d8', '#eee5cb', '#d7dfc6']
  ctx.lineJoin = ctx.lineCap = 'round'
  const trace = (p) => {
    ctx.moveTo(p[0], p[1])
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1])
  }
  for (const [k, p] of region.plots) {
    ctx.beginPath()
    trace(p)
    ctx.fillStyle = plots[k]
    ctx.fill()
  }
  ctx.fillStyle = night ? '#385055' : '#ccc8bc'
  ctx.beginPath()
  for (const [x, z, w, d] of region.infill) ctx.rect(x - w * 0.5, z - d * 0.5, w, d)
  ctx.fill()
  ctx.fillStyle = night ? '#425b60' : '#c7beae'
  for (const [, , p] of region.buildings) {
    if (isStadiumBlock(p)) continue
    ctx.beginPath()
    trace(p)
    ctx.fill()
  }
  // A compact plan of the twin canopies and the track between them.
  ctx.save()
  ctx.translate(stadiumX, stadiumZ)
  for (const [a, b, c] of [
    [132, 163, night ? '#779093' : '#a39e89'],
    [114, 146, night ? '#2c7072' : '#f7f4e9'],
    [64, 104, night ? '#25768a' : '#5babc7'],
  ]) {
    ctx.beginPath()
    ctx.ellipse(0, 0, a, b, 0, 0, Math.PI * 2)
    ctx.fillStyle = c
    ctx.fill()
  }
  ctx.fillStyle = night ? '#528672' : '#85b679'
  ctx.fillRect(-34, -52, 68, 104)
  ctx.restore()
  for (const [p] of region.depot) {
    ctx.beginPath()
    trace(p)
    ctx.fillStyle = night ? '#427359' : '#abc590'
    ctx.fill()
  }
  for (const loops of region.water) {
    ctx.beginPath()
    for (const p of loops) {
      trace(p)
      ctx.closePath()
    }
    ctx.strokeStyle = night ? '#2b5356' : '#a7cba6'
    ctx.lineWidth = 13
    ctx.stroke()
    ctx.fillStyle = night ? '#115c70' : '#94cdda'
    ctx.fill('evenodd')
    ctx.lineWidth = 2.8
    ctx.strokeStyle = night ? '#297687' : '#80b9c7'
    ctx.stroke()
  }
  for (let deck = 0; deck < 2; deck++) {
    for (let edge = 1; edge >= 0; edge--)
      for (const [w, y, p] of region.roads) {
        if (+!!y !== deck || w < 3 || (edge && w < 8)) continue
        ctx.beginPath()
        trace(p)
        ctx.strokeStyle = night
          ? edge
            ? '#192f36'
            : deck
              ? '#aac3c1'
              : w >= 8
                ? '#829798'
                : '#506970'
          : edge
            ? '#c1bcac'
            : deck
              ? '#ffe9a6'
              : w >= 8
                ? '#fffdf6'
                : '#f6f2e6'
        ctx.lineWidth = w + edge * 4
        ctx.stroke()
      }
  }
}
