// Gameplay wayfinding inlaid in the existing stone walk. North is -Z.
// The centre of the six original paving rings is (43,-451). No street,
// crosswalk, tactile paving or collision surface is replaced by these marks.
import { Batch, canvasTex, detail, mat, random, tau } from './geometry.js'

const { sin, cos } = Math

function castBronze() {
  return canvasTex(1024, 512, (g) => {
    const rng = random(6301)
    const gold = '#d3af6b',
      light = '#f2d89e',
      bronze = '#97763e',
      stone = '#43504e',
      dark = '#243333'
    const text = (str, x, y, size, fill = light) => {
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = '600 ' + size + 'px "PingFang SC","Microsoft Yahei",sans-serif'
      g.fillStyle = dark
      g.fillText(str, x + 1, y + 2)
      g.fillStyle = fill
      g.fillText(str, x, y)
    }
    function stroke(x, y, a, b, color, width) {
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(a, b)
      g.lineWidth = width
      g.strokeStyle = color
      g.stroke()
    }
    function circle(r, width, color) {
      g.beginPath()
      g.arc(0, 0, r, 0, tau)
      g.strokeStyle = color
      g.lineWidth = width
      g.stroke()
    }
    function ray(x, y, width, length, angle = 0) {
      g.save()
      g.translate(x, y)
      g.rotate(angle)
      for (const side of [-1, 1]) {
        g.beginPath()
        g.moveTo(0, -length)
        g.lineTo(width * side, 0)
        g.lineTo(0, -length * 0.19)
        g.fillStyle = side < 0 ? light : bronze
        g.fill()
      }
      g.restore()
    }
    g.fillStyle = stone
    g.fillRect(0, 0, 1024, 512)
    g.save()
    g.translate(256, 256)
    circle(246, 12, dark)
    circle(246, 8, gold)
    circle(212, 2, gold)
    circle(160, 3, bronze)
    circle(119, 4, gold)
    circle(111, 2, bronze)
    for (let i = 0; i < 96; i++) {
      g.rotate(tau / 96)
      stroke(0, -235, 0, i % 4 === 0 ? -215 : -226, gold, i % 4 === 0 ? 4 : 2)
    }
    for (let i = 0; i < 16; i++) {
      ray(0, -125, i % 2 ? 12 : 22, i % 4 === 0 ? 41 : i % 2 ? 29 : 77)
      g.rotate(tau / 16)
    }
    for (const [title, x, y] of [
      ['北', 0, -187],
      ['东', 187, 0],
      ['南', 0, 187],
      ['西', -187, 0],
    ])
      text(title, x, y, 29)
    text('勤奋广场', 0, -6, 42)
    text('QINFEN  SQUARE', 0, 36, 16, gold)
    for (const s of [-1, 1]) stroke(s * 7, -55, s * 57, -55, gold, 2)
    g.restore()
    for (const [i, zone, en, turn] of [
      [0, '勤奋广场', 'QINFEN  SQUARE', 0],
      [1, '团结湖', 'TUANJIE  LAKE', 0],
      [2, '图书馆', 'LIBRARY', -1],
      [3, '勤奋广场', 'QINFEN  SQUARE', 1],
    ]) {
      g.save()
      g.translate(512, i * 128)
      g.fillStyle = dark
      g.fillRect(6, 5, 500, 118)
      g.strokeStyle = bronze
      g.lineWidth = 3
      g.strokeRect(11, 10, 490, 108)
      for (const x of [21, 491])
        for (const y of [20, 108]) {
          g.fillStyle = gold
          g.beginPath()
          g.arc(x, y, 3, 0, tau)
          g.fill()
        }
      const right = turn > 0
      const badge = right ? 421 : 91
      ray(badge - 25 * turn, turn ? 64 : 88, 25, 56, (turn * Math.PI) / 2)
      stroke(right ? 360 : 152, 24, right ? 360 : 152, 104, bronze, 3)
      text(zone, right ? 190 : 322, 51, 51)
      text(en, right ? 190 : 322, 92, 18, gold)
      g.restore()
    }
    for (let i = 0; i < 22000; i++) {
      g.fillStyle = i % 3 ? '#14140924' : '#fffbdf33'
      g.fillRect(rng() * 1024, rng() * 512, 0.5 + rng() * 1.9, 0.6 + rng() * 1.6)
    }
    // Flat bronze swatches for the narrow profile strips and direction ticks.
    g.fillStyle = gold
    g.fillRect(0, 0, 44, 44)
  })
}

export function lakeWalk(scene, d) {
  const material = mat({ map: castBronze(), roughness: 0.68, metalness: 0.16 })
  material.name = '湖岸步道 · 铜嵌花岗岩'
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, d.weather)
    s.fragmentShader =
      'uniform float rain, snow, midnight;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
       #include <color_fragment>
       float etched=smoothstep(.14,.49,diffuseColor.r);
       float glow=(vMapUv.x<.05&&vMapUv.y>.91)?.17:.49;
       totalEmissiveRadiance+=diffuseColor.rgb*midnight*(.078+glow*etched);
       diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.26*rain),vec3(.61,.68,.73),snow*.53);
      `
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
       #include <roughnessmap_fragment>
       roughnessFactor=.76-.22*etched-.31*rain;
      `
        )
  }
  const bronze = new Batch()
  const h = 0.052
  function strip(a, b, width, tone = 0xc8b795) {
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
    const u = sin(angle) * width * 0.5,
      v = -cos(angle) * width * 0.5
    const at = ([x, z], side) => [x + u * side, h, z + v * side]
    bronze.quad(at(a, -1), at(b, -1), at(b, 1), at(a, 1), tone, 0.01, 0.02, 0.012, 0.94)
  }
  function plaque(x, z, id, reverse = false) {
    const a = reverse ? -1 : 1
    const p = (u, v) => [x + u * a, h, z + v * a]
    bronze.quad(
      p(-1.18, 0.413),
      p(1.18, 0.413),
      p(1.18, -0.413),
      p(-1.18, -0.413),
      0xffffff,
      0.484,
      0.226,
      0.508,
      0.762 - id * 0.25
    )
  }
  // A clear lane between the benches on the water side and the avenue trees.
  // End at the pedestrian crossing, leaving the carriageway and kerbs intact.
  let start = -247
  for (const [z, id] of [
    [-260, 0],
    [-289, 0],
    [-335, 1],
    [-367, 0],
    [-411, 1],
    [-453, 2],
    [-454, 3],
  ]) {
    if (start - z > 1.2) {
      for (const x of [-10.09, -9.91]) strip([x, start], [x, z + 0.6], 0.041)
      for (let i = start - 1.2; i > z + 1.75; i -= 3.2) strip([-10, i], [-10, i - 0.29], 0.055, 0xffffff)
    }
    plaque(-10, z, id, id === 1)
    start = z - 0.6
  }
  // Read along the two approaches to the crossing, not from the road.
  plaque(13, -454, 2)
  plaque(16, -454, 3)

  // Central disc and radial ticks are set just inside the original stone ring.
  const polar = (a, r) => [43 + r * sin(a), -451 - r * cos(a)]
  const add = (x, z) => {
    bronze.p.push(x, h, z)
    bronze.c.push(1, 1, 1)
    bronze.uv.push(0.25 + ((x - 43) * 0.247) / 2.88, 0.5 - ((z + 451) * 0.494) / 2.88)
  }
  const startIndex = bronze.p.length / 3
  add(43, -451)
  for (let i = 0; i < 96; i++) {
    const angle = (i * tau) / 96
    add(...polar(angle, 2.88))
    bronze.ii.push(startIndex, startIndex + 1 + ((i + 1) % 96), startIndex + i + 1)
  }
  for (let i = 0; i < 48; i++) {
    const a = (i * tau) / 48
    const major = i % 6 === 0
    strip(polar(a, major ? 3.01 : 4.07), polar(a, 4.55), major ? 0.115 : 0.05, major ? 0xffffff : 0xd8cdb9)
  }
  const mesh = bronze.build(scene, material, false, true, '湖岸 · 中轴地标与方向嵌牌')
  mesh.userData.layer = '地面与景观'
  detail(mesh, 105)
}
