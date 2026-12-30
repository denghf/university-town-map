// The shell, interactive doors, traffic and foot paths remain authoritative.
// Trim is built in wall space (+u right, +v out). One geometry per finish
// per site keeps cross-campus travel free of mesh allocation or texture churn.
import * as T from 'three'
import { Batch, mat, staticExterior } from '../geometry.js'
import { districtAtlas } from './districtAtlas.js'
import { sportsDetails } from './districtSports.js'

const ivory = 0xe6dfce,
  bronze = 0x996242,
  steel = 0x425964,
  brass = 0xd4ac6b
const { atan2, sin, cos, max, min, abs, hypot, round } = Math

function siteFrame(regions, solids, inlays) {
  return (x, z, nx, nz) => {
    const point = (u, y, v) => [x + nz * u + nx * v, y, z - nx * u + nz * v]
    const azimuth = atan2(nx, nz)
    const box = (u, y, v, w, h, d, c, turn = 0) => solids.box(...point(u, y, v), w, h, d, c, azimuth + turn)
    function panel(u, y, v, w, h, c, cell) {
      const x0 = u - w / 2,
        x1 = u + w / 2,
        y0 = y - h / 2,
        y1 = y + h / 2
      const b = cell ? inlays : solids
      b.quad(
        point(x0, y0, v),
        point(x1, y0, v),
        point(x1, y1, v),
        point(x0, y1, v),
        c,
        ...(cell ? regions[cell] : [])
      )
    }
    // Ribbon lights face the approach, not the roof. Their underside is
    // visible walking under a canopy. Keep both faces in the same mesh.
    function lamp(u, y, v, w, d = 0.082, col = 0xffe2ac) {
      const l = u - w / 2,
        r = u + w / 2
      panel(u, y, v, w, 0.049, col, 'lamp')
      inlays.quad(
        point(l, y - 0.023, v),
        point(l, y - 0.023, v - d),
        point(r, y - 0.023, v - d),
        point(r, y - 0.023, v),
        col,
        ...regions.lamp
      )
    }
    function plaque(u, y, v, w, cell, trim = brass) {
      const h = w / 3
      box(u, y, v - 0.055, w + 0.114, h + 0.112, 0.104, steel)
      box(u, y + h / 2 + 0.035, v, w + 0.13, 0.044, 0.12, trim)
      panel(u, y, v + 0.008, w, h, 0xffffff, cell)
    }
    return { point, box, panel, lamp, plaque }
  }
}

function entrances(frame, door, code, base) {
  const { x, z, nx, nz } = door
  const { box, panel, plaque, lamp } = frame(x - nx * 1.65, z - nz * 1.65, nx, nz)
  const dorm = door.kind === 'dorm'
  const dining = door.kind === 'canteen'
  const lintel = dorm ? 3.48 : 4.64
  const shade = dorm ? 1.55 : 2.38
  const end = 3.09
  // Recess the jambs into the original mullion plane. The glass, door
  // handles, pull notices and 1.65 m interaction point stay in front.
  for (const side of [-1, 1]) {
    const u = side * end
    box(u, lintel / 2, 0.13, 0.52, lintel, 0.22, steel)
    for (let i = -2; i <= 2; i++) panel(u + 0.097 * i, lintel / 2, 0.247, 0.046, lintel - 0.04, base)
    box(u, 0.23, 0.143, 0.54, 0.44, 0.238, 0x807970)
    box(u, 2.61, 0.26, 0.09, 0.54, 0.04, brass)
    panel(u, 2.61, 0.283, 0.062, 0.43, 0xffd595, 'lamp')
  }
  // The leaf canopy is capped below the existing slab or the dining gallery.
  box(0, lintel, shade / 2, 7.44, 0.142, shade, base)
  box(0, lintel - 0.08, shade - 0.08, 7.39, 0.126, 0.16, steel)
  for (let i = -4; i <= 4; i++) box(i * 0.82, lintel - 0.101, shade / 2, 0.072, 0.108, shade - 0.14, base)
  lamp(0, lintel - 0.132, shade + 0.008, 6.88, 0.113)
  if (!dorm) {
    for (const side of [-1, 1]) {
      box(side * 3.12, 3.81, 0.139, 0.18, 1.42, 0.46, base)
      box(side * 3.12, 4.4, shade / 2, 0.142, 0.23, shade - 0.12, steel)
    }
    for (let i = 0; i < 3; i++) box(0, 3.69 + i * 0.235, 0.433, 6, 0.103, 0.16, base)
  }
  // The original building sign hangs at 3.15 m. Keep the floor directory
  // to its side at eye level, away from the card reader and landing.
  const side = dining ? -1 : 1
  const u = side * 4.04
  // Clear the 365 mm projection of the concrete mullions on either side.
  box(u, 1.62, 0.244, 1.65, 2.54, 0.296, base)
  box(u, 1.62, 0.395, 1.58, 2.42, 0.037, steel)
  plaque(u, 1.77, 0.453, 1.62, code)
  for (let i = -3; i <= 3; i++) panel(u + i * 0.191, 0.848, 0.42, 0.08, 0.74, base)
  for (const y of [1.28, 2.27]) box(u, y, 0.426, 1.56, 0.028, 0.052, brass)
  lamp(u, 2.727, 0.467, 1.44)
}

function administration(frame) {
  // The east glazing of the administration wing is recessed behind the
  // Innovation Avenue cantilever. Keep the original sign at z = -92.53.
  const front = frame(-8.68, -80.3, 1, 0)
  for (let i = -2; i <= 2; i++) {
    const u = i * 8.15
    front.box(u, 4.203, 0.55, 1.27, 0.42, 0.8, ivory)
    front.box(u, 4.402, 0.54, 1.38, 0.066, 0.873, brass)
    for (const side of [-1, 1]) {
      front.box(u + 0.348 * side, 2.5, 0.442, 0.067, 3.296, 0.072, steel)
      front.panel(u + 0.348 * side, 3.132, 0.49, 0.049, 1.11, 0xffe1a1, 'lamp')
    }
  }
  for (let i = -2; i < 2; i++) {
    const u = (i + 0.5) * 8.15
    front.box(u, 4.638, 1.414, 7.559, 0.227, 2.615, 0xb9aa92)
    for (let j = -7; j <= 7; j++) front.box(u + 0.497 * j, 4.497, 1.45, 0.096, 0.135, 2.53, bronze)
    front.lamp(u, 4.437, 2.726, 7.127, 0.13)
    // Split the ground glazing at the actual structural grid, leaving
    // the corner retaining walls, hazard stripes and walkway exposed.
    for (const side of [-1, 1]) {
      front.box(u + side * 1.907, 2.25, 0.262, 0.074, 3.11, 0.118, steel)
      front.panel(u + side * 1.907, 2.183, 0.235, 3.64, 2.474, 0xa4bdbb, 'arcade')
    }
    for (const y of [0.86, 3.48]) front.box(u, y, 0.296, 7.29, 0.063, 0.135, brass)
    front.box(u, 2.183, 0.301, 0.077, 2.626, 0.14, steel)
  }
  for (const side of [-1, 1]) {
    const rail = frame(side * 5.7, -82, -side, 0)
    for (let j = -2; j <= 2; j++) {
      const u = j * 8.33
      rail.box(u, 4.698, 0, 8.22, 0.205, 0.39, steel)
      rail.box(u, 4.597, 0.116, 8.15, 0.087, 0.067, brass)
      rail.lamp(u, 4.586, 0.206, 7.382, 0.175, 0xffe4b9)
    }
  }
}

function residenceScreen(frame, building, base) {
  const { p, levels } = building
  // The existing balcony model reserves every fourth bay for mechanical
  // grilles. Its other bays have drying racks and stay fully open.
  const h = levels * 3.28 + 0.75 - 3.65
  for (let i = 0; i < p.length; i++) {
    const [x, z] = p[i],
      [X, Z] = p[(i + 1) % p.length]
    const L = hypot(X - x, Z - z)
    if (L < 31 || abs(X - x) < abs(Z - z)) continue
    const n = round(L / 3.86)
    const { box, panel } = frame(x, z, (z - Z) / L, (X - x) / L)
    for (let k = 3; k < n - 1; k += 8) {
      const u = (L * (k + 0.5)) / n
      for (const side of [-1, 1]) {
        box(u + side * 1.146, 3.65 + h / 2, 1.256, 0.119, h, 0.318, base)
      }
      for (let j = 0; j < levels - 1; j++) {
        const y = 3.65 + (h * j) / (levels - 1)
        box(u, y + 0.047, 1.373, 2.378, 0.171, 0.457, ivory)
        for (let t = 0; t < 4; t++)
          panel(u, y + 1.43 + t * 0.354, 1.347, 2.279, 0.122, t === 3 ? base : ivory)
      }
    }
  }
}

// Use the actual upper footprint, including the split between classroom
// wings. Stop each metal screen at a bay, leaving every corner return open.
function shades(frame, building, code, base) {
  const { p, levels } = building
  const tech = code.startsWith('tower')
  const lab = code === 'lab'
  const H = levels * (tech ? 3.95 : lab ? 4.15 : 4.25) + 1.4
  const floor = (H - 5.2) / (levels - 1)
  for (let i = 0; i < p.length; i++) {
    const [x, z] = p[i],
      [X, Z] = p[(i + 1) % p.length]
    const dx = X - x,
      dz = Z - z,
      L = hypot(dx, dz)
    if (L < 30 || (!tech && abs(dx) < abs(dz))) continue
    const { box, panel } = frame(x, z, -dz / L, dx / L)
    const bays = max(1, round(L / 4.25)),
      pitch = L / bays
    const step = tech ? 3 : lab ? 5 : 6
    for (let j = 1; j < bays - 1; j += step) {
      const u = (j + 0.5) * pitch
      const span = pitch * 0.78
      // Shallow pressed fins across the blank ends of a stair core. Mid-
      // storey tiebacks meet the existing slabs at every level.
      for (let k = 0; k < levels; k++) {
        box(u, 5.2 + k * floor, 1.01, span + 0.18, 0.16, 0.96, ivory)
        panel(u, 5.18 + k * floor, 1.497, span + 0.155, 0.063, steel)
      }
      const bars = tech ? 9 : 6
      for (let k = 0; k < bars; k++) {
        const t = u + span * (k / (bars - 1) - 0.5)
        box(
          t,
          (H + 5.2) / 2,
          1.357,
          tech ? 0.127 : 0.17,
          H - 5.13,
          0.396,
          k % 3 ? base : ivory,
          tech ? 0.51 : -0.27
        )
      }
      if (lab) {
        for (const side of [-1, 1]) {
          const a = u + side * (span / 2 + 0.312)
          box(a, (H + 5.2) / 2, 1.27, 0.147, H - 5.075, 0.32, steel)
          for (let k = 1; k < levels - 1; k++)
            box(a, 5.2 + k * floor + 0.19, 1.27, 0.234, 0.162, 0.426, 0x9da6a2)
        }
      }
    }
    for (let k = 0; k < levels - 1; k++) {
      const y = 5.2 + (k + 1) * floor
      box(L / 2, y - 0.25, 1.082, L - 0.25, 0.172, 0.534, tech ? 0x9eaeb3 : base)
      panel(L / 2, y - 0.302, 1.365, L - 0.26, 0.051, steel)
    }
  }
}

function westDining(frame, building) {
  // Two broad bays along the west-campus approach. Match the footprint
  // edges rather than a rectangular envelope across the recessed courtyard.
  const p = building.base[0].p
  for (let i = 0; i < p.length; i++) {
    const [x, z] = p[i],
      [X, Z] = p[(i + 1) % p.length]
    const L = hypot(X - x, Z - z)
    if (max(z, Z) > -994 || L < 9) continue
    const { box, panel, lamp, plaque } = frame(x, z, (z - Z) / L, (X - x) / L)
    panel(L / 2, 2.455, 0.075, L - 0.16, 4.36, 0xf9e3c4, 'dining')
    panel(L / 2, 7.85, 0.084, L - 0.18, 4.01, 0xffefd7, 'dining')
    for (let k = 0; k <= 9; k++) {
      const u = 0.17 + ((L - 0.34) * k) / 9
      box(u, 2.46, 0.138, 0.082, 4.56, 0.079, steel)
      box(u, 7.88, 0.164, 0.095, 4.15, 0.09, steel)
    }
    for (const y of [0.3, 3.56, 4.66, 5.83, 8.14, 9.89]) box(L / 2, y, 0.19, L, 0.128, 0.179, bronze)
    for (const y of [5.15, 10.21]) {
      box(L / 2, y, 1.08, L + 0.12, 0.267, 2.35, ivory)
      box(L / 2, y - 0.18, 2.1, L, 0.21, 0.21, bronze)
      lamp(L / 2, y - 0.218, 2.215, L - 0.61)
      for (let k = 0; k < 12; k++) box(((k + 0.5) * L) / 12, y - 0.19, 1.12, 0.128, 0.18, 2.1, bronze)
    }
    for (let k = 0; k < 4; k++) box(L / 2, 7.95 + k * 0.41, 0.64, L, 0.113, 0.735, 0xc28353)
    if (x > -1300) {
      // Mount in the easternmost bay, under the foliage on approach.
      const u = L * 0.18
      plaque(u, 3.359, 0.62, 3.51, 'dine')
      for (const side of [-1, 1]) box(u + side * 1.33, 4.41, 0.544, 0.078, 1.022, 0.091, steel)
    }
  }
}

// Reuse the actual road name on the blank aluminium reverse of the
// east approach sign. The printing is 51 mm off the support's mid-plane.
function roadReverse(scene, root) {
  const group = root.getObjectByName('08 东门')
  const street = scene.children.find(
    (o) =>
      o.geometry?.parameters?.width === 3.32 &&
      o.geometry.parameters.height === 0.76 &&
      Math.hypot(o.position.x - 455.13, o.position.z + 530.21) < 1
  )
  if (!street || !group) return
  const { x, y, z } = street.position
  const a = street.rotation.y
  const g = street.geometry
    .clone()
    .rotateY(a + Math.PI)
    .translate(x - 0.102 * sin(a), y, z - 0.102 * cos(a))
  g.computeBoundingSphere()
  const face = new T.Mesh(g, street.material)
  face.name = '08 东门 · 环教东路'
  face.userData.layer = group.name
  face.layers.set(1)
  group.add(face)
}

function eastGate(frame, lights) {
  // Double-sided brackets on the two existing lighting columns. Cantilevers
  // finish short of the centre line. No centre pier on the two service roads.
  for (const [x, z, angle] of lights) {
    if (!(
      (abs(x - 459.32) < 0.02 && abs(z + 530.93) < 0.02) ||
      (abs(x - 454.19) < 0.02 && abs(z + 549.75) < 0.02)
    ))
      continue
    const side = cos(angle) < 0 ? -1 : 1
    for (const dir of [-1, 1]) {
      const { box, panel, lamp } = frame(x, z, -dir * cos(angle), dir * sin(angle))
      const u = dir * 3.13
      if (dir === 1) {
        box(0, 4.533, 0, 0.195, 3.91, 0.198, steel)
        box(2.671, 6.29, 0, 5.88, 0.19, 0.48, ivory)
        box(2.671, 5.104, 0, 5.81, 0.115, 0.324, steel)
        for (let k = 0; k < 4; k++) box(0.104 + k * 0.179, 5.676, 0, 0.105, 1.071, 0.173, steel)
        box(u, 5.68, 0, 4.78, 1.084, 0.24, 0x355064)
        for (let i = 0; i < 6; i++) box(1.082 * i, 6.39, 0, 0.059, 0.08, 0.56, brass)
        box(0.157, 4.73, 0, 0.52, 0.7, 0.23, 0x355064)
        box(0, 3.43, 0, 0.33, 1.81, 0.244, side < 0 ? bronze : steel)
      }
      panel(u, 5.691, 0.128, 4.53, 1.045, 0xffffff, 'gate')
      lamp(u, 5.139, 0.181, 4.83)
      for (let i = -1; i <= 1; i++) panel(i * 0.105, 3.43, 0.127, 0.043, 1.46, brass)
    }
  }
}

const buildings = [
  ['05', '教学一号楼', 'class', 0xb18c53],
  ['06', '工学一号馆', 'engineering', 0xaf6143],
  ['07', '实验二号楼', 'lab', 0x718180],
  ['17', '教学六号楼', 'six', 0x887848],
  ['18', '创新科技楼A座', 'towerA', 0x549092],
  ['18', '创新科技楼B座', 'towerB', 0x549092],
  ['13', '东区一栋', 'dorm', 0xb45d3f],
  ['13', '东区四栋', 'east', 0xb45d3f],
  ['13', '东区九栋', 'east', 0xb45d3f],
  ['14', '东一食堂', 'rice', 0xa65633],
  ['15', '西六栋', 'west', 0x698693],
  ['15', '西七栋', 'west', 0x698693],
  ['16', '西四食堂', 'dine', 0xb17445],
]

export function districtDetails(scene, d, doors) {
  const root = new T.Group()
  root.name = '教学、生活与文体街区'
  const { map, regions } = districtAtlas()
  const finish = mat({ name: 'GDUT district metal', roughness: 0.62, metalness: 0.18, side: T.DoubleSide })
  const print = mat({ name: 'Campus enamel and glazing', map, roughness: 0.44, metalness: 0.08 })
  // Inlay lamps after sunset. The seat strip gets daylight from the scene,
  // with only a small amount of light spilling from the canopy after dark.
  if (!staticExterior)
    print.onBeforeCompile = (shader) => {
      shader.uniforms.afterHours = d.weather.midnight
      shader.fragmentShader =
        'uniform float afterHours;\n' +
        shader.fragmentShader
          .replace(
            '#include <map_fragment>',
            `// Recess only the dining and gallery cells in the middle row.
          // Camera-relative offsets are bounded within each cell's gutters.
          vec2 roomUv = vMapUv;
          if(roomUv.y>.125 && roomUv.y<.5){
            vec3 n = normalize(vNormal);
            vec3 eye = normalize(vViewPosition);
            vec3 up = viewMatrix[1].xyz;
            vec2 slide = vec2(dot(eye,cross(up,n)),dot(eye,up))/max(.49,dot(eye,n));
            float origin = step(.5,roomUv.x)*.5;
            roomUv -= slide * vec2(.036,.046);
            roomUv=clamp(roomUv,vec2(origin+.004,.131),vec2(origin+.496,.494));
          }
          diffuseColor *= texture2D(map,roomUv);`
          )
          .replace(
            '#include <emissivemap_fragment>',
            `#include <emissivemap_fragment>
       bool bottomRow = vMapUv.y < .125;
       float glow = bottomRow ? (vMapUv.x < .08334 ? 2.5 : .155) : .76;
       float shade = bottomRow ? .18 : .34;
       totalEmissiveRadiance += diffuseColor.rgb * mix(shade,glow,afterHours);`
          )
    }
  const sites = []
  function site(id, name, draw, range = 140) {
    const solids = new Batch(),
      inlays = new Batch(),
      frame = siteFrame(regions, solids, inlays)
    draw(frame)
    if (!solids.ii.length) return
    const group = new T.Group()
    group.name = id + ' ' + name
    root.add(group)
    for (const [batch, material, label] of [
      [solids, finish, ' · 构架'],
      [inlays, print, ' · 细部'],
    ]) {
      const mesh = batch.build(group, material, false, true, group.name + label)
      if (!mesh) continue
      mesh.layers.set(1)
      mesh.userData.layer = group.name
    }
    if (!staticExterior) {
      sites.push({ group, bounds: new T.Box3().setFromObject(group), range })
      group.visible = false
    }
  }
  for (const [id, name, code, base] of buildings) {
    const entries = doors.filter((q) => q.name === name)
    for (const b of d.buildings) {
      if (b.name !== name) continue
      const lo = min(...b.p.map((v) => v[0])) - 3,
        hi = max(...b.p.map((v) => v[0])) + 3
      site(
        id,
        name,
        (frame) => {
          if (['05', '07', '17', '18'].includes(id)) shades(frame, b, code, base)
          if (id === '13' || id === '15') residenceScreen(frame, b, base)
          if (code === 'dine') westDining(frame, b)
          for (const q of entries) {
            if (q.x < lo || q.x > hi || (abs(q.nz) < 0.92 && code !== 'dine')) continue
            if (code === 'engineering' && !(q.z > -150 || q.z < -180)) continue
            if (code === 'lab' && q.x > 400) continue
            entrances(frame, q, code, base)
          }
        },
        id === '13' || id === '15' ? 85 : 144
      )
    }
  }
  site('01', '行政楼东廊', administration, 75)
  site('08', '东门', (frame) => eastGate(frame, d.lights))
  roadReverse(scene, root)
  sportsDetails(site, d.sports)
  scene.add(root)
  return {
    update({ x, z, flight, alt }, dt, economy) {
      const y = flight ? alt : 0
      const scale = economy ? 0.62 : 1
      let visible = false
      for (const {
        group,
        bounds: { min: a, max: b },
        range,
      } of sites) {
        const dist = max(0, a.x - x, x - b.x) ** 2 + max(0, a.z - z, z - b.z) ** 2 + max(0, y - b.y) ** 2
        const limit = range * scale + (group.visible ? 14 : 0)
        group.visible = dist < limit * limit
        if (group.visible) visible = true
      }
      root.visible = visible
    },
  }
}
