import * as T from 'three'
import { canvasTex, mat, tile, detail, random, sign } from './geometry.js'
import { makeEntrance, makeLibrary } from './landmarks.js'
import { makeSports } from './sports.js'
// Each repeating bay is an inset wall behind a real sunshade, beam and columns.
function bays(type) {
  const rand = random(19889)
  let tx = canvasTex(1024, 1024, (g) => {
    function rect(c, x, y, w, h) {
      g.fillStyle = c
      g.fillRect(x, y, w, h)
    }
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        g.save()
        g.translate(i * 256, j * 256)
        const dorm = type === 1,
          lab = type === 0
        rect(dorm ? '#d4b49f' : lab ? '#d5ba94' : '#d1c6b1', 0, 0, 256, 256)
        if (!lab) rect('#ab9781', 0, 203, 256, 53)
        let count = dorm ? 3 : 5,
          b = (256 - 28) / count
        for (let q = 0; q < count; q++) {
          const x = 14 + b * q,
            ht = dorm && q == 0 ? 199 : 141,
            lit = rand() < 0.13
          rect('#354249', x - 2, 32, b + 4, ht + 4)
          const grad = g.createLinearGradient(0, 33, 0, 33 + ht)
          grad.addColorStop(0, lit ? '#ffe4a8' : '#7f9da5')
          grad.addColorStop(1, lit ? '#a88055' : '#2b434a')
          rect(grad, x + 1, 34, b - 2, ht - 2)
          if (rand() < 0.26) {
            let f = rand() * 0.43 + 0.05
            rect('rgba(209,217,208,.45)', x + 3, 40, b - 6, f * ht)
          }
          if (rand() < 0.42) rect('rgba(8,30,40,.48)', x + 2, 34, b - 4, ht - 3)
          rect('#b3bbb4', x - 1, 31, 2, ht + 4)
          rect('#bac5bb', x, 66, b, 2)
          rect('#43575c', x, 68, b, 2)
        }
        if (dorm) {
          rect('#3d4947', 9, 35, 71, 201)
          rect('#718685', 16, 51, 55, 62)
          rect('#bac3b7', 193, 184, 57, 36)
          for (let y = 188; y < 217; y += 4) rect('#71807e', 197, y, 46, 2)
          if (rand() < 0.59) {
            rect('#736356', 80, 79, 162, 2)
            for (let n = 0; n < 3; n++) {
              let x = 92 + 43 * n,
                y = 87 + rand() * 9
              const color = ['#354762', '#cccbc5', '#98513a', '#bcc5bb', '#77776c', '#643e4a'][
                Math.floor(rand() * 6)
              ]
              rect('#b8bcaf', x + 14, 80, 1.3, y - 74)
              rect(color, x, y + 6, 31, 48 + rand() * 12)
              rect(color, x - 5, y + 10, 41, 16)
              rect('#0003', x + 5, y + 18, 3, 36)
              rect('#fff3', x + 18, y + 18, 2, 35)
            }
          }
        }
        for (let n = 0; n < 50; n++) {
          let x = rand() * 256
          rect('rgba(18,22,23,.05)', x, 181, 0.4 + rand() * 1.8, rand() * 50)
        }
        let ao = g.createLinearGradient(0, 0, 0, 256)
        ao.addColorStop(0, 'rgba(9,17,20,.75)')
        ao.addColorStop(0.4, 'rgba(12,17,19,.12)')
        ao.addColorStop(0.8, 'rgba(29,35,34,.04)')
        ao.addColorStop(1, 'rgba(30,25,19,.52)')
        rect(ao, 0, 0, 256, 256)
        rect('#596463', 0, 251, 256, 5)
        g.restore()
      }
  })
  tx.wrapS = tx.wrapT = T.RepeatWrapping
  const wall = mat({
    name: 'GDUT window',
    map: tx,
    side: T.DoubleSide,
    roughness: 0.43,
    metalness: 0.32,
    envMapIntensity: 0.48,
  })
  wall.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
   diffuseColor*=texture2D(map,vMapUv,.5*smoothstep(34.,142.,vViewPosition.z));
  `
    )
  }
  return wall
}
function edges(p, cb) {
  let area = 0
  for (let i = 0; i < p.length; i++) {
    let a = p[i],
      b = p[(i + 1) % p.length]
    area += a[0] * b[1] - b[0] * a[1]
  }
  const v = area < 0 ? p : p.slice().reverse()
  for (let i = 0; i < v.length; i++) {
    let a = v[i],
      b = v[(i + 1) % v.length],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dx, dz)
    if (l > 0.25) cb(a, b, l, dx / l, dz / l)
  }
}
export function architecture(scene, data, solid) {
  const entrance = makeEntrance(),
    lib = makeLibrary(),
    sports = makeSports(data)
  lib.position.set(-147, 0, -451)
  data.flights = []
  for (const g of [lib, entrance, sports]) {
    for (const [i, f] of (g.userData.flights || []).entries())
      data.flights.push({
        ...f,
        rails: g.userData.stairRails[i],
        x: f.x + g.position.x,
        z: f.z + g.position.z,
      })
    scene.add(g)
    for (let [a, b, c, d] of g.userData.rects || [])
      solid.rect(a + g.position.x, b + g.position.z, c + g.position.x, d + g.position.z, '建筑')
  }
  const walls = [bays(0), bays(1), bays(2)],
    facade = mat({ side: T.DoubleSide }),
    stone = mat({ side: T.DoubleSide, map: data.tex.concrete }),
    panels = [{}, {}, {}],
    detailB = {},
    concrete = {},
    shell = {},
    rng = random(37)
  // Physical entrances are selected after street furniture. Keep the
  // vertex ranges of vertical trim until those actual door axes are known.
  const uprights = new Map()
  function pier(batch, name, x, z, w, height, depth, color, angle = 0) {
    const first = batch.p.length / 3
    batch.box(x, height / 2, z, w, height, depth, color, angle)
    const parts = (batch.piers ??= [])
    parts.push({ name, first, end: batch.p.length / 3, x, z, extent: Math.hypot(w, depth) * 0.5 })
  }
  for (const building of data.buildings) {
    const { p, name, levels, type, base } = building
    let study = name.startsWith('教学'),
      dorm = type == 'dormitory' || /公寓/.test(name),
      cafe = /食堂|服务中心/.test(name)
    let lab = /(工学|实验|理学)/.test(name),
      tech = name.includes('科技'),
      ht = levels * (dorm ? 3.28 : study ? 4.25 : lab ? 4.15 : tech ? 3.95 : 4.5) + (dorm ? 0.75 : 1.4),
      lift = study || lab || tech || cafe || dorm ? (dorm ? 3.65 : 5.2) : 0
    if (/大教室/.test(name)) lift = 0
    const floor = (ht - lift) / Math.max(1, levels - (lift ? 1 : 0))
    const east = name.startsWith('东')
    // GDUT gallery 1838: peach concrete, terracotta balcony edges, grey-green
    // steel, light ochre classroom slabs. Building-by-building allocation inferred.
    const color = study
      ? 0xb3a372
      : lab
        ? 0xcbb18a
        : cafe
          ? 0xd7b499
          : dorm
            ? east
              ? 0xbf765a
              : 0xccaa9c
            : 0xb9b9ad
    const trim = dorm ? 0xebdacb : study ? 0xe2d2b8 : 0xf2eddb
    const rail = dorm ? 0x718483 : study ? 0x899680 : 0xb4b4a7
    let cx = p[0][0],
      cz = p[0][1],
      t = dorm ? 1 : lab ? 0 : 2
    let b = tile(detailB, cx, cz),
      c = tile(concrete, cx, cz),
      s = tile(shell, cx, cz),
      f = tile(panels[t], cx, cz)
    for (let ground of base) {
      solid.poly(ground, name || '建筑')
      c.wall(ground, 0.025, lift || 0.2, new T.Color(0.94, 0.91, 0.83))
      if (!lift) continue
      edges(ground.p, (a, d, l, ux, uz) => {
        if (l < 3) return
        // Dark continuous glazing at the ground level with piers; drive-through arches stay clear.
        let A = (at, y, dep) => [a[0] + ux * at - uz * dep, y, a[1] + uz * at + ux * dep]
        let repeat = Math.max(1, Math.round(l / 4.5))
        f.quad(
          A(0, 0.24, 0.04),
          A(l, 0.24, 0.04),
          A(l, lift - 0.38, 0.04),
          A(0, lift - 0.38, 0.04),
          0xb3c9c9,
          repeat / 4,
          0.25
        )
        for (let i = 0; i <= repeat; i++) {
          let q = A((l * i) / repeat, lift / 2, 0.14)
          pier(b, name, q[0], q[2], 0.37, lift, 0.45, trim)
        }
      })
    }
    s.poly(building, ht, 0x9fa19d)
    if (lift) s.poly(building, lift, 0x837f71, 5, true)
    let best = 0,
      plaque
    edges(p, (a, d, l, ux, uz) => {
      const bays = Math.max(1, Math.round(l / (dorm ? 3.86 : 4.25)))
      let A = (at, y, dep) => [a[0] + ux * at - uz * dep, y, a[1] + uz * at + ux * dep]
      if (l > 3.6) {
        f.quad(
          A(0, lift, 0),
          A(l, lift, 0),
          A(l, ht, 0),
          A(0, ht, 0),
          0xffffff,
          bays / 4,
          Math.max(1, levels - (lift ? 1 : 0)) / 4,
          Math.floor(rng() * 4) * 0.25,
          0
        )
      } else s.bar(a, d, (ht + lift) / 2, 0.12, ht - lift, color)
      s.bar(a, d, ht + 0.25, 0.56, 0.56, trim, 0.1, 0.15)
      s.bar(a, d, ht + 0.58, lab || study ? 2.55 : 1, 0.17, 0xacb3a9, 0.44, 0.4)
      if (l > 3) {
        if (l > best && ux > 0.75) {
          plaque = [...A(l * 0.5, Math.max(2.8, lift - 0.69), 1.14), -Math.atan2(uz, ux)]
          best = l
        }
        for (let y = lift; y < ht - 0.6; y += floor) {
          b.bar(a, d, y + 0.01, dorm ? 1.73 : 1.44, dorm ? 0.43 : 0.39, color, 0.41)
          if (dorm || study || lab) {
            const depth = dorm ? 1.22 : 1.065
            for (let k = 0; k < 4; k++) {
              const v = y + 0.36 + k * 0.272
              b.quad(A(0, v, depth), A(l, v, depth), A(l, v + 0.091, depth), A(0, v + 0.091, depth), rail)
              if (k === 3)
                b.quad(
                  A(0, v + 0.092, depth),
                  A(l, v + 0.092, depth),
                  A(l, v + 0.092, depth - 0.105),
                  A(0, v + 0.092, depth - 0.105),
                  0xb3bab1
                )
            }
          }
        }
        if (study || dorm || lab) {
          for (let k = 0; k < 4; k++) {
            const y = ht + 0.55 + k * 0.265
            b.quad(A(0, y, 0.35), A(l, y, 0.35), A(l, y + 0.081, 0.35), A(0, y + 0.081, 0.35), rail)
          }
          for (let i = 0; i <= bays; i++) {
            const u = (i * l) / bays,
              depth = dorm ? 1.22 : 1.065
            b.quad(
              A(u - 0.04, lift, depth),
              A(u + 0.04, lift, depth),
              A(u + 0.04, ht, depth),
              A(u - 0.04, ht, depth),
              rail
            )
          }
          if (l > 23 && Math.abs(ux) > 0.71) {
            const x = A(l * 0.5, ht, 0.12)
            const signId = '一二三四五六'.indexOf(name[2]) + 1
            if (study && signId) {
              detail(
                sign(
                  scene,
                  '教 ' + signId,
                  x[0] - uz * 0.72,
                  ht + 1.09,
                  x[2] + ux * 0.72,
                  3.19,
                  1.41,
                  -Math.atan2(uz, ux),
                  '#535142',
                  '#ffdb65',
                  0.76
                ),
                182
              )
            }
            if ((study || dorm) && ux > 0 && l > 28) {
              for (const u of l > 80 ? [0.23 * l, 0.72 * l] : [0.5 * l]) {
                const P = A(u, ht + 1.48, -4.39),
                  angle = -Math.atan2(uz, ux)
                s.box(...P, 6.34, 3.15, 4.76, trim, angle)
                s.box(P[0], ht + 3.05, P[2], 8.65, 0.38, 6.66, color, angle)
                b.quad(
                  A(u - 2.36, ht + 1.13, -1.96),
                  A(u + 2.36, ht + 1.13, -1.96),
                  A(u + 2.36, ht + 2.41, -1.96),
                  A(u - 2.36, ht + 2.41, -1.96),
                  0x384744
                )
              }
            }
          }
        }
        for (let i = 0; i <= bays; i++) {
          let r = A((l * i) / bays, (lift + ht) / 2, 0.27)
          if (lift) b.box(r[0], r[1], r[2], 0.34, ht - lift, 0.5, trim, -Math.atan2(uz, ux))
          else pier(b, name, r[0], r[2], 0.34, ht, 0.5, trim, -Math.atan2(uz, ux))
        }
      }
    })
    for (let hole of building.holes) s.wall({ p: hole }, lift, ht, 0x99988b)
    if (plaque && name && best > 5 && !dorm && !name.includes('大教室')) {
      let [x, y, z, r] = plaque
      detail(
        sign(
          scene,
          name,
          x,
          y,
          z,
          Math.min(best * 0.87, Math.max(3.9, name.length * 0.94)),
          1.22,
          r,
          dorm ? '#445953' : lab ? '#774637' : '#285370',
          '#fffbeb',
          0.63
        ),
        105
      )
    }
  }
  for (let s of Object.values(shell)) s.build(scene, facade, true, true, '外墙')
  for (let s of Object.values(concrete)) s.build(scene, stone)
  // Each batch contains both solid slabs and slender rails. Only taper
  // subpixel rails. Preserve the concrete profile beyond their transition.
  const gallery = mat({ side: T.DoubleSide, alphaToCoverage: true })
  gallery.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute float slat; varying float thinRail;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
   thinRail=slat;`
      )
    shader.fragmentShader =
      'varying float thinRail;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
   float fade=thinRail*smoothstep(42.,154.,vViewPosition.z);
   diffuseColor.a=1.-fade;
   if(fade>.999)discard;
  `
      )
  }
  for (let b of Object.values(detailB)) {
    const o = detail(b.build(scene, gallery, true, true, '挑廊'), 196)
    if (!o) continue
    const g = o.geometry,
      pos = g.attributes.position,
      slats = new Uint8Array(pos.count)
    const a = new T.Vector3(),
      p = new T.Vector3()
    for (let i = 0; i < pos.count; i += 4) {
      a.fromBufferAttribute(pos, i)
      const width = Math.min(
        a.distanceTo(p.fromBufferAttribute(pos, i + 1)),
        a.distanceTo(p.fromBufferAttribute(pos, i + 3))
      )
      if (width < 0.12) slats.fill(1, i, i + 4)
    }
    g.setAttribute('slat', new T.BufferAttribute(slats, 1))
    for (const part of b.piers || []) {
      if (!uprights.has(part.name)) uprights.set(part.name, [])
      part.pos = pos
      uprights.get(part.name).push(part)
    }
  }
  panels.forEach((batch, i) => Object.values(batch).forEach((f) => f.build(scene, walls[i])))
  // Long shaded learning streets, open steel grids over the lab lanes and pedestrian links.
  const brs = {},
    towers = {}
  for (let path of data.bridges) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        d = path[i],
        b = tile(brs, ...a),
        main = a[0] < -640 && a[0] > -715 && a[1] < -750
      let y = main ? 6.5 : 5.85,
        w = main ? 7 : 3.6
      b.bar(a, d, y, w, 0.65, 0xe1d8c6, 0, 0.3)
      for (let side of [-1, 1]) {
        b.bar(a, d, y + 0.76, 0.12, 0.9, 0xc6c6b6, (w / 2) * side)
        b.bar(a, d, y + 1.45, 0.105, 0.1, 0xbcb7a9, (w / 2) * side)
      }
    }
  }
  for (let [x, z0, z1, w] of [
    [251, -424, -144, 34],
    [410.7, -424, -169, 7.5],
  ]) {
    let b = tile(brs, x, z0)
    // The east support line sits behind the Boya Road kerb. Use integer
    // bay indices so floating-point modulo cannot drop half a column row.
    for (let bay = 0; z0 + bay * 7.55 <= z1; bay++) {
      const z = z0 + bay * 7.55
      b.box(x, 30.2, z, w + 0.5, 0.35, 0.26, 0xb4bcb3)
      if (bay % 2 === 0 && Math.abs(z + 208) > 7 && Math.abs(z + 365) > 7) {
        for (const side of [-1, 1]) {
          const px = x + side * (w / 2 - 1)
          // Keep the two short access roads open beneath the outer beam.
          if (x === 251 && (bay === 36 || (bay === 18 && side < 0))) continue
          // Use the adjacent crossbeam to leave the lab's east door clear.
          let pz = z
          if (x === 251 && !bay) pz += side > 0 ? 7.55 : -0.08
          if (x > 400 && bay === 16 && side < 0) pz -= 7.55
          b.box(px, 15.04, pz, 1, 30.08, 1, 0xd4d0bc)
          solid.rect(px - 0.5, pz - 0.5, px + 0.5, pz + 0.5, '廊柱')
        }
      }
    }
    for (let i = -w / 2; i <= w / 2; i += 3) b.box(x + i, 30, (z0 + z1) / 2, 0.16, 0.32, z1 - z0, 0xafb4ac)
  }
  for (let b of Object.values(brs)) b.build(scene, facade)
  for (let shape of data.outer) {
    let ht = 5 + rng() * 14,
      s = tile(towers, ...shape.p[0])
    s.poly(shape, ht, 0x9b9e9a)
    edges(shape.p, (a, b, l) => {
      s.quad(
        [a[0], 0, a[1]],
        [b[0], 0, b[1]],
        [b[0], ht, b[1]],
        [a[0], ht, a[1]],
        0xdad9cd,
        l / 16,
        Math.ceil(ht / 4) / 4
      )
    })
  }
  for (let b of Object.values(towers)) b.build(scene, walls[2])
  // Straight box faces remain parallel. Retain their top and vertex order
  // so the upper gallery and its baked colour stream stay unchanged.
  return function fitEntrances(doors) {
    let count = 0
    for (const door of doors) {
      if (door.y || !door.frameWidth) continue
      const { nx, nz } = door
      for (const part of uprights.get(door.name) || []) {
        const dx = part.x - door.x,
          dz = part.z - door.z
        if (
          Math.abs(dx * nz - dz * nx) > door.frameWidth / 2 + part.extent ||
          Math.abs(dx * nx + dz * nz + 1.65) > 0.52 + part.extent
        )
          continue
        const { pos, first, end } = part
        for (let i = first; i < end; i++) if (pos.getY(i) < 0.02) pos.setY(i, 3.16)
        pos.needsUpdate = true
        count++
      }
    }
    uprights.clear()
    return count
  }
}
