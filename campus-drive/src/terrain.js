import { hillY, hillTrees } from './world/eastHill.js'
import { eastMeadow } from './world/eastMeadow.js'
import { markTrunk, treeSight, trunkRoots, trunkSight } from './rendering/treeSight.js'
import { canopyWind } from './gateClimate.js'
import { roadSurface } from './weather.js'
import { cutLand } from './sysu/channels.js'
import { survey, hill } from './sysu/geo.js'
import * as T from 'three'
import { Batch, mat, random, detail, tile, sign, deckY, lerp, staticExterior } from './geometry.js'
import { campusBridges, lakeWater } from './lakeWater.js'
import { plantBanks } from './riverTrees.js'
const paint = 0xf1eee0
function roadworks(scene, d) {
  const paintMat = mat({ roughness: 0.94 }),
    lanes = new Batch(),
    bridges = new Batch(),
    upperRoad = new Batch(),
    edge = new Batch(),
    fence = new Batch()
  // Crisp level road markings over asphalt. Break lines before crossings.
  const nearCross = (x, z) => d.cross.some((q) => (x - q[0]) ** 2 + (z - q[1]) ** 2 < 86)
  const signs = []
  for (let [x, z, arms] of d.cross) {
    let i = 0
    for (let [yaw, w, n] of arms) {
      const dx = Math.sin(yaw),
        dz = Math.cos(yaw)
      let to = (u, v) => [x + dx * u - dz * v, z + dz * u + dx * v]
      let u = w * 0.54 + 2.6
      for (let v = -w * 0.5 + 0.75; v < w * 0.5 - 0.4; v += 0.84)
        lanes.strip(to(u - 1.36, v), to(u + 1.36, v), 0.42, 0.081, paint)
      lanes.strip(to(u + 2, -w * 0.5 + 0.25), to(u + 2, 0), 0.21, 0.081, paint)
      if (
        (Math.abs(x) < 2 && Math.abs(z + 40) < 10) ||
        !n ||
        n.includes('城') ||
        i > 1 ||
        n.startsWith('西社')
      )
        continue
      if (
        (x > 3 && x < 430 && z > -447 && z < -22) ||
        (Math.min(...signs.map((r) => Math.hypot(x - r[0], z - r[1]))) < 19 && i === 0)
      )
        continue
      let [px, pz] = to(u + 4, -w / 2 - 0.87)
      const street = sign(scene, n, px, 3.09, pz, 3.32, 0.76, yaw, '#196453', '#fff', 0.7)
      detail(street, 118)
      fence.cyl(px, 0, pz, 0.049, 0.07, 3.46, 0x778286, 7)
      fence.box(px, 3.09, pz, 3.39, 0.84, 0.08, 0xdadbcf, yaw)
      street.position.x += 0.051 * dx
      street.position.z += 0.051 * dz
      i++
      signs.push([x, z])
    }
  }
  for (let r of d.roads) {
    let { p, w, deck, kind, main } = r
    if (!main) continue
    let distance = 0
    for (let i = 1; i < p.length; i++) {
      let a = p[i - 1],
        b = p[i],
        l = Math.hypot(b[0] - a[0], b[1] - a[1])
      if (!l) continue
      let ler = (t) => [lerp(a[0], b[0], t / l), lerp(a[1], b[1], t / l)]
      for (let j = 0; j < l;) {
        const step = deck ? 1.6 : 3,
          period = distance % 6
        let h = Math.min(l - j, step, period < 2.9 ? 2.9 - period : 6 - period)
        if (h < 0.000001) h = Math.min(0.00001, l - j)
        let A = ler(j),
          B = ler(j + h)
        const H = deck ? deckY(A[0]) : 0,
          J = deck ? deckY(B[0]) : 0
        if (deck) {
          upperRoad.strip(A, B, w + 0.2, 0.06 + H, new T.Color(0.78, 0.81, 0.88), 0, 0.06 + J)
          // Sample continuously across joined ramp segments in world space.
          for (let t = upperRoad.uv.length - 8; t < upperRoad.uv.length; t += 2) {
            upperRoad.uv[t] = upperRoad.p[(t / 2) * 3] / 9
            upperRoad.uv[t + 1] = upperRoad.p[(t / 2) * 3 + 2] / 9
          }
          for (let f of [-1, 1]) {
            let v = (f * w) / 2
            bridges.strip(A, B, 0.34, H + 0.9, 0xc8cac3, v, J + 0.9)
            let x = (B[0] - A[0]) / h,
              z = (B[1] - A[1]) / h
            let point = (p, y, off) => [p[0] - z * off, y, p[1] + x * off]
            for (let k of [-0.16, 0.16])
              bridges.quad(
                point(A, H - 0.55, v + k),
                point(B, J - 0.55, v + k),
                point(B, J + 0.9, v + k),
                point(A, H + 0.9, v + k),
                0xb1aa99
              )
          }
          bridges.strip(A, B, w, H - 0.52, 0x868076, 0, J - 0.52)
        }
        if (deck || !nearCross(...A)) {
          for (let d of [-1, 1]) lanes.strip(A, B, 0.12, 0.078 + H, paint, (w * 0.5 - 0.32) * d, 0.078 + J)
          if (w > 6.6 && period < 2.9)
            lanes.strip(A, B, 0.15, 0.078 + H, kind == 'service' ? 0xecc155 : paint, 0, 0.078 + J)
        }
        j += h
        distance += h
      }
    }
  }
  for (let x of [-283, -237]) for (let z of [-807, -822]) bridges.box(x, 2.57, z, 1.4, 5.15, 5.5, 0xb4b2a7)
  for (let path of d.curbs) {
    for (let j = 1; j < path.length; j++) {
      const a = path[j - 1],
        b = path[j]
      if (Math.abs(a[0] + 259) < 88 && Math.abs(a[1] + 816) < 15) continue
      edge.bar(a, b, 0.087, 0.2, 0.165, 0xbdbab1, 0, 0.012)
    }
  }
  // Keep thin paint in front of the coplanar road at grazing angles.
  const stripe = mat({ roughness: 0.94, polygonOffset: true, polygonOffsetUnits: -2, polygonOffsetFactor: 0 })
  stripe.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
   float footprint=max(length(dFdx(vViewPosition)),length(dFdy(vViewPosition)));
   diffuseColor.rgb*=1.-.63*smoothstep(.34,2.2,footprint);
  `
    )
  }
  lanes.build(scene, stripe, false, true, '标线')
  bridges.build(scene, mat({ side: T.DoubleSide }))
  const topMat = mat({ map: d.tex.asphalt })
  roadSurface(topMat, d, true)
  upperRoad.build(scene, topMat, false, true, '中环桥面')
  edge.build(scene, paintMat, false, true, '路缘')
  const lamps = {}
  for (let [x, z, r] of d.lights) {
    if ((x > 5 && x < 151 && z > -48 && z < 0) || (x > -14 && x < 25 && z > -180 && z < 6)) continue
    let b = tile(lamps, x, z, 180)
    b.cyl(x, 0, z, 0.055, 0.117, 7.24, 0x576469, 6)
    b.cyl(x, 0, z, 0.136, 0.195, 0.75, 0x424b4c, 6)
    b.box(x + Math.sin(r) * 0.74, 7.27, z + Math.cos(r) * 0.74, 0.16, 0.12, 1.54, 0x48525a, r)
    b.box(x + Math.sin(r) * 1.49, 7.24, z + Math.cos(r) * 1.49, 0.46, 0.175, 0.87, 0x4e5658, r)
    b.box(x + Math.sin(r) * 1.49, 7.14, z + Math.cos(r) * 1.49, 0.35, 0.05, 0.73, 0xfff9dc, r)
  }
  for (let b of Object.values(lamps)) detail(b.build(scene, paintMat, true, true, '路灯'), 182)
  // Railings along the on-campus bridges
  for (const r of campusBridges(d)) {
    for (let i = 1; i < r.p.length; i++) {
      let a = r.p[i - 1],
        b = r.p[i],
        n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4)
      for (let side of [-1, 1]) {
        for (let y of [0.14, 0.48, 0.84, 1.11])
          fence.bar(a, b, y, 0.1, 0.095, 0xbebfb3, side * (r.w / 2 + 0.28))
        for (let j = 0; j < n; j++) {
          let f = [lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)],
            t = [lerp(a[0], b[0], (j + 0.035) / n), lerp(a[1], b[1], (j + 0.035) / n)]
          fence.bar(f, t, 0.57, 0.17, 1.16, 0x858983, side * (r.w / 2 + 0.28))
        }
      }
    }
  }
  fence.build(scene, paintMat, true, true, '栏杆')
}
function trees(scene, d, solid) {
  plantBanks(d)
  const detailState = (d.treeDetail = {
    sites: [],
    focus: { value: new T.Vector3(0, 10000, 0) },
    subject: { value: new T.Vector4(0, 0, 0, 0) },
    radius: { value: 0 },
  })
  const rand = random(89),
    groups = {},
    bushes = {},
    trunks = {},
    barks = {},
    beds = {}
  const t = d.tex.trees
  t.anisotropy = 4
  const varied = random(290154)
  const leaf = new T.MeshLambertMaterial({
    map: t,
    alphaTest: 0.47,
    alphaToCoverage: true,
    side: T.DoubleSide,
    vertexColors: true,
    emissive: 0x151908,
  })
  // Remove pale fringe from the six transparent generated canopies, retain leaf holes.
  const depth = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    map: t,
    alphaTest: 0.47,
    side: T.DoubleSide,
  })
  for (let m of [leaf, depth])
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, d.weather)
      if (m === leaf) {
        // Pivot the inexpensive crossed crowns about their leafy centres for
        // downward-looking cameras. The trunk is a separate upright mesh.
        Object.assign(s.uniforms, {
          treeSubject: detailState.subject,
          treeFocus: detailState.focus,
          treeRadius: detailState.radius,
        })
        s.vertexShader =
          treeSight +
          'attribute vec4 treePivot; varying vec2 treeMask; uniform vec3 treeFocus; uniform float treeRadius;\n' +
          s.vertexShader
            .replace(
              '#include <project_vertex>',
              '#include <project_vertex>\n if(treePivot.y>0. && coversSubject(treePivot.xz)) gl_Position=vec4(2.,2.,2.,1.);'
            )
            .replace(
              '#include <beginnormal_vertex>',
              `#include <beginnormal_vertex>
      float turn=0.,rise=0.,span=1.;
      treeMask=vec2(1.,0.);
      if(treePivot.y>0.){
       vec3 eye=cameraPosition-treePivot.xyz;
       turn=smoothstep(.29,.93,eye.y/max(.01,length(eye)));
       rise=sin(turn*1.535);span=cos(turn*1.535);
       objectNormal=vec3(normal.x*span,rise,normal.z*span);
       float nearMask=smoothstep(0.,20.,treeRadius-distance(treeFocus,treePivot.xyz)-8.);
       treeMask=vec2(step(.0,position.y),treePivot.w*max(turn,nearMask));
      }`
            )
            .replace(
              '#include <begin_vertex>',
              `#include <begin_vertex>
      float offsetY=position.y-treePivot.y;
      transformed.xz-=normal.xz*(offsetY*rise);
      transformed.y=treePivot.y+offsetY*span;`
            )
        s.fragmentShader =
          'varying vec2 treeMask;\n' +
          s.fragmentShader.replace(
            '#include <alphatest_fragment>',
            `
    float transition=clamp(fwidth(diffuseColor.a)*.69,.018,.38);
    diffuseColor.a=smoothstep(alphaTest-transition,alphaTest+transition,diffuseColor.a);
    if(diffuseColor.a<=0.)discard;
   `
          )
      }
      s.vertexShader =
        'uniform float clock,wind;\n' +
        canopyWind +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
   transformed.xz+=treeWind(position);`
        )
      s.fragmentShader =
        'uniform float snow,rain;\n' +
        s.fragmentShader.replace(
          '#include <map_fragment>',
          `
    #ifdef LAMBERT
     vec4 texelLeaf = texture2D(map,vMapUv,.73*smoothstep(19.,90.,vViewPosition.z));
    #else
     vec4 texelLeaf = texture2D(map,vMapUv);
    #endif
    float pale=min(texelLeaf.r,min(texelLeaf.g,texelLeaf.b));
    float mask = 1.-smoothstep(.095,.41,pale);
    diffuseColor.a *= mask*smoothstep(.28,.77,texelLeaf.a);
    diffuseColor.rgb *= max(vec3(.008),texelLeaf.rgb-pale*.80)*mix(vec3(1.12,1.25,1.),vec3(.64,.71,.62),smoothstep(.031,.21,pale));
    #ifdef LAMBERT
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.65,.68),snow*smoothstep(.042,.18,texelLeaf.g)*.67);
    diffuseColor.rgb*=1.-.19*rain;
    float keep=smoothstep(.10,.31,abs(dot(normalize(vViewPosition),normalize(vNormal))));
    keep*=smoothstep(.32,.82,vViewPosition.z);
    keep*=smoothstep(-.055,.01,treeMask.x-treeMask.y);
    if(keep<.999&&fract(52.982*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))))>keep)discard;
    #endif
  `
        )
    }
  const trunkMat = mat(),
    bedMat = mat({ map: d.tex.grass })
  for (let [x, z, id, h, row, omit, siteOnLand, measuredWell] of (staticExterior
    ? d.exteriorTrees
    : d.trees
  ).concat(
    hillTrees,
    survey.trees.map((t, i) => [...t, false, null, survey.wells[i]])
  )) {
    if ((x > 5 && x < 150 && z > -62 && z <= -9.5) || (x > 15 && x < 75 && z <= -9.5 && z > -202)) continue
    if (x > -343 && x < -175 && Math.abs(z + 815) < 24) continue
    // Preserve the seed for later planters. Their sizes decide where signs,
    // stations and benches fit. Only off-campus, non-row trees can move.
    if (staticExterior && omit) {
      rand()
      rand()
      rand()
      rand()
      if (row && id !== 3 && rand() < 0.89) {
        rand()
        for (let i = 0; i < 16; i++) varied()
      }
      continue
    }
    if ((row && z > -2600) || (x > -1400 && x < 670 && z > -1340 && z < 85))
      solid.tree(x, z, 0.22 + h * 0.009)
    const sourceX = x,
      sourceZ = z
    if (staticExterior && siteOnLand) [x, z] = siteOnLand
    const b = tile(groups, x, z, 147),
      u = (id % 3) / 3 + 0.003,
      v = (id < 3 ? 0.5 : 0) + 0.008
    let w = h * (0.88 + rand() * 0.19),
      offset = rand() * Math.PI
    const deck = x > -343 && x < -175 && Math.abs(z + 815) < 24
    if (deck) continue
    const lift = hillY(x, z) + hill(x, z)
    const site = [x, z, id, h, w, offset, 0, lift]
    detailState.sites.push(site)
    b.pivots ??= []
    for (let i = 0; i < 2; i++) {
      let a = offset + (i * Math.PI) / 2,
        dx = w * 0.5 * Math.cos(a),
        dz = w * 0.5 * Math.sin(a)
      const shade = 0.68 + rand() * 0.3
      const c = new T.Color(shade * 0.96, shade, shade * 0.84)
      b.quad(
        [x - dx, lift - 0.16, z - dz],
        [x + dx, lift - 0.16, z + dz],
        [x + dx, h + lift, z + dz],
        [x - dx, h + lift, z - dz],
        c,
        0.327,
        0.485,
        u,
        v
      )
      for (let j = 0; j < 4; j++)
        b.pivots.push(x, lift + h * (id === 3 ? 0.77 : 0.65), z, id === 3 ? 0.61 : 0.295)
    }
    const bar = tile(barks, sourceX, sourceZ, 115)
    const trunkStart = bar.p.length / 3
    bar.cyl(
      x,
      lift ? lift - 0.12 : 0,
      z,
      h * 0.012,
      h * (id === 3 ? 0.017 : 0.022),
      h * (id === 3 ? 0.778 : 0.37),
      id === 3 ? 0xf1eee8 : 0xb39d8c,
      8
    )
    markTrunk(bar, x, z, trunkStart)
    if (row) {
      const q = tile(trunks, x, z, 115)
      const baseStart = q.p.length / 3
      q.cyl(x, 0, z, h * 0.022, h * 0.03, 1.06, 0xe1dcc9, 7)
      markTrunk(q, x, z, baseStart)
      if (measuredWell === undefined ? id !== 3 && rand() < 0.89 : measuredWell > 0) {
        const b = tile(beds, x, z, 155),
          s = measuredWell ?? 1.35 + rand() * 0.81
        site[6] = s
        q.box(x, 0.13, z, s + 0.18, 0.25, s + 0.18, 0xafa998, 0, true)
        b.box(x, 0.33, z, s * 0.9, 0.21, s * 0.9, new T.Color(0.47, 0.87, 0.28), 0, true)
        const sprig = tile(bushes, x, z, 109),
          h = 0.58 + varied() * 0.24
        for (let j = 0; j < 5; j++) {
          let a = (j * Math.PI) / 5,
            u = Math.cos(a) * s * 0.62,
            v = Math.sin(a) * s * 0.62
          const hue = varied() > 0.55 ? 0.337 : 0.004
          sprig.quad(
            [x - u, 0.22, z - v],
            [x + u, 0.22, z + v],
            [x + u, h + 0.07 * varied(), z + v],
            [x - u, h + 0.07 * varied(), z - v],
            0xc2d699,
            0.32,
            0.3,
            hue,
            0.682
          )
        }
      }
    }
  }
  for (let b of Object.values(groups)) {
    // Show actual foliage on both sides with gentle back lighting.
    const o = b.build(scene, leaf, true, true, '树冠')
    o.customDepthMaterial = depth
    detail(o, 365)
    o.geometry.setAttribute('treePivot', new T.Float32BufferAttribute(b.pivots, 4))
  }
  for (let b of Object.values(bushes)) {
    const o = b.build(scene, leaf, true, true, '绿篱')
    o.customDepthMaterial = depth
    detail(o, 88)
    o.geometry.setAttribute(
      'treePivot',
      new T.BufferAttribute(new Float32Array(4 * o.geometry.attributes.position.count), 4)
    )
  }
  const barkMat = mat({ map: d.tex.bark })
  function trunksInView(batches, material, name, limit) {
    trunkSight(material, detailState.subject)
    for (const b of Object.values(batches)) {
      const o = b.build(scene, material, true, true, name)
      const roots = trunkRoots(b, o.geometry.attributes.position.count)
      o.geometry.setAttribute('trunkRoot', new T.BufferAttribute(roots, 2))
      detail(o, limit)
    }
  }
  trunksInView(barks, barkMat, '树皮', 99)
  trunksInView(trunks, trunkMat, '树干', 90)
  for (let b of Object.values(beds)) detail(b.build(scene, bedMat, true, true, '树池'), 145)
}
export function terrain(scene, d, solid) {
  let grass = new Batch(),
    paving = new Batch(),
    asphalt = new Batch(),
    b = new Batch()
  cutLand(
    grass,
    [
      [-6000, -6420],
      [3740, -6420],
      [3740, 3400],
      [-6000, 3400],
    ],
    -0.012,
    new T.Color(0.65, 1.28, 0.46),
    13
  )
  const sod = mat({ map: d.tex.grass })
  sod.onBeforeCompile = (s) => {
    s.uniforms.snow = d.weather.snow
    s.fragmentShader =
      'uniform float snow;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.61,.71,.78)*(.72+diffuseColor.g),snow*.81);`
      )
  }
  grass.build(scene, sod, false, true, '草地')
  for (let g of d.walk) paving.poly(g, 0.034, new T.Color(1.52, 1.58, 1.52), 4)
  for (let g of d.asphalt) asphalt.poly(g, 0.06, new T.Color(0.67, 0.72, 0.79), 9)
  const tiles = mat({ map: d.tex.paving }),
    pavingMat = mat({ map: d.tex.asphalt })
  roadSurface(tiles, d, false)
  roadSurface(pavingMat, d, true)
  paving.build(scene, tiles, false, true, '铺装')
  asphalt.build(scene, pavingMat, false, true, '道路')
  // Radial paving pattern on Qinfeng Square and broad granite bands at the South Gate.
  for (let i = 0; i < 6; i++) {
    let r = 5 + i * 5.3
    for (let j = 0; j < 100; j++) {
      let at = (k) => [43 + Math.cos(k * 0.062832) * r, -451 + Math.sin(k * 0.062832) * r]
      b.strip(at(j), at(j + 1), 0.43, 0.048, 0x958773)
    }
  }
  for (let i = 0; i < 28; i++) {
    const x = 8 + i * 5
    b.strip([x, -1.5 - Math.max(0, (x - 67) * 0.25)], [x, 46 - (x - 8) * 0.254], 1.1, 0.049, 0xbab6a5)
  }
  b.build(scene, mat(), false, true, '工大广场')
  eastMeadow(scene, d, sod, tiles)
  roadworks(scene, d)
  trees(scene, d, solid)
  return lakeWater(scene, d, solid)
}
