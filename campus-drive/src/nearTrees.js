import { treeSight } from './rendering/treeSight.js'
// Extra volume on existing roadside trees. Low branches, small trimmed square
// hedges and gaps below crowns follow GDUT photo 1114 and the lakeside in 1119.
// The original positions, white trunk bases and driving collisions stay intact.
import { canopyWind } from './gateClimate.js'
import * as T from 'three'
import { districtStream } from './world/districtStream.js'
import { Batch, canvasTex, random } from './geometry.js'
const { PI, cos, sin, hypot, floor } = Math
const CAPACITY = 142,
  GRID = 48
const plus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k)
const radial = (a, w, y = 0) => [cos(a) * w, y, sin(a) * w]
const point = (a, b, s) => plus(a, plus(b, a, -1), s)

// Eight cutouts share one atlas. Each twig grows along a curved stem with
// small leaves on both sides. Colour variations are baked into the texture.
function atlas() {
  const rnd = random(2821)
  const palette = [
    ['#163619', '#2d501d', '#416c29', '#65913a', '#99b954'],
    ['#2f4716', '#516b17', '#6e9622', '#90b333', '#c1ce4b'],
    ['#253f13', '#2c551d', '#4d7b27', '#729535', '#a2b846'],
    ['#193819', '#30501a', '#4e751d', '#6d9427', '#a6b54d'],
    ['#2a4515', '#416b21', '#678623', '#8faa32', '#abbc3e'],
    ['#233916', '#36581d', '#537a28', '#639338', '#92b440'],
    ['#1f3c17', '#305818', '#497922', '#7fa82d', '#aecc42'],
    ['#31471d', '#465b18', '#577321', '#879625', '#afbc43'],
  ]
  const map = canvasTex(1024, 512, (g) => {
    for (let id = 0; id < 8; id++) {
      const colors = palette[id]
      g.save()
      g.translate((id % 4) * 256 + 4, floor(id / 4) * 256 + 4)
      g.beginPath()
      g.rect(0, 0, 248, 248)
      g.clip()
      const leaf = (x, y, a, l, w, color) => {
        const dx = l * cos(a),
          dy = l * sin(a),
          u = -sin(a) * w,
          v = cos(a) * w
        g.fillStyle = color
        g.beginPath()
        g.moveTo(x, y)
        g.quadraticCurveTo(x + dx * 0.35 + u, y + dy * 0.35 + v, x + dx, y + dy)
        g.quadraticCurveTo(x + dx * 0.52 - u, y + dy * 0.52 - v, x, y)
        g.fill()
      }
      const stroke = (a, b, w, color) => {
        g.beginPath()
        g.moveTo(...a)
        g.lineTo(...b)
        g.lineWidth = w
        g.strokeStyle = color
        g.stroke()
      }
      if (id === 3) {
        stroke([124, 243], [124, 8], 4, '#b4af51')
        for (let k = 0; k < 38; k++)
          for (let s of [-1, 1]) {
            const t = k / 38,
              w = (24 + 77 * Math.sin(PI * t) ** 0.65) * (0.88 + 0.2 * rnd())
            leaf(
              124,
              239 - 229 * t,
              s * (-0.34 + 0.23 * rnd()) + (s < 0 ? PI : 0),
              w,
              2.4 + 4.2 * rnd(),
              colors[floor(rnd() * 4.48)]
            )
          }
      } else {
        for (let layer = 0; layer < 3; layer++)
          for (let j = 0; j < 27; j++) {
            const a = rnd() * PI * 2,
              r = Math.sqrt(rnd())
            const x = 124 + 91 * cos(a) * r,
              y = 121 + 78 * sin(a) * r - layer * 6 + 13
            let u = 124 + (0.5 - rnd()) * 38,
              v = 193 + rnd() * 39
            if (layer === 0) stroke([u, v], [x, y], 2 + rnd() * 2, '#59472b')
            const bloom = layer === 2 && (id === 4 || id === 5) && rnd() < (id === 4 ? 0.56 : 0.45)
            for (let i = 0; i < 11; i++) {
              const z = a + i * 2.4,
                q = 5 + rnd() * 22
              const xx = x + cos(z) * q,
                yy = y + sin(z) * q
              const n = Math.min(4, floor(rnd() * 2.7) + layer)
              const l = (8 + rnd() * 13) * (id === 2 ? 1.26 : 1)
              if (i % 4 === 0) stroke([x, y], [xx, yy], 1.3, colors[1])
              leaf(xx, yy, z + 0.44, l, 3 + rnd() * 5, colors[n])
              if (i % 2) leaf(xx, yy, z - 0.62, l * 0.76, 4 + rnd() * 4, colors[Math.max(0, n - 1)])
              if (bloom && i % 2) {
                const paint = id === 4 ? ['#b83014', '#e74e18', '#ff7831'] : ['#b55478', '#cc6f9e', '#f7b4cc']
                for (let h = 0; h < 4; h++)
                  leaf(xx, yy, z + 1.57 * h, 4 + rnd() * 5, 4, paint[floor(rnd() * 3)])
              }
            }
          }
      }
      g.restore()
    }
  })
  map.anisotropy = 2
  return map
}
function stem(b, a, e, r, r2, sides = 4) {
  const end = new T.Vector3(...e),
    dir = end
      .clone()
      .sub(new T.Vector3(...a))
      .normalize()
  const u = new T.Vector3(0, 0, 1).cross(dir).normalize(),
    v = dir.clone().cross(u)
  const at = (x, t, w) => x.map((p, i) => p + w * (cos(t) * u.getComponent(i) + sin(t) * v.getComponent(i)))
  for (let j = 0; j < sides; j++) {
    const t = (2 * PI * j) / sides,
      k = t + (2 * PI) / sides
    b.quad(
      at(a, t, r),
      at(a, k, r),
      at(e, k, r2),
      at(e, t, r2),
      0xbbaa8d,
      0.34,
      hypot(...plus(e, a, -1)) * 1.9
    )
  }
}
// Bent leaf sprays, set at different angles to avoid a fixed cross silhouette.
function spray(b, center, yaw, width, height, rise, tone) {
  const tangent = radial(yaw + PI / 2, width * 0.5),
    end = radial(yaw, height * 0.5 * cos(rise), height * 0.5 * sin(rise))
  const A = plus(center, end, -1),
    B = plus(center, end, 1)
  const light = (shade) => new T.Color(tone * shade, tone * shade, tone * shade * 0.92)
  const a = plus(A, tangent, -1),
    c = plus(B, tangent, -1)
  const d = plus(A, tangent),
    e = plus(B, tangent)
  const m = plus(A, [0, 0.024, 0]),
    n = plus(B, [0, 0.035, 0])
  b.quad(a, m, n, c, light(1), 0.49, 0.98, 0.01, 0.01)
  b.quad(m, d, e, n, light(0.93), 0.49, 0.98, 0.5, 0.01)
}
function models() {
  const wood = new Batch(),
    crown = new Batch(),
    fronds = new Batch(),
    bed = new Batch()
  const rand = random(35215)
  stem(wood, [0, 0.296, 0], [0, 0.59, 0], 0.015, 0.008, 6)
  for (let j = 0; j < 6; j++) {
    const a = j * 2.39996,
      bend = a + 0.45 * (rand() - 0.5),
      s = j / 6
    const base = [0, 0.302 + 0.181 * s, 0],
      knee = radial(a, 0.101 + 0.041 * rand(), 0.394 + 0.178 * s)
    const end = radial(bend, 0.284 - 0.064 * s, 0.498 + 0.237 * s)
    const twig = plus(point(knee, end, 0.43), radial(a + 1.15, 0.125, 0.129))
    stem(wood, base, knee, 0.0135, 0.0093)
    stem(wood, knee, end, 0.0093, 0.0035)
    stem(wood, point(knee, end, 0.41), twig, 0.006, 0.002, 3)
    spray(crown, plus(end, radial(a, 0.008, 0.038)), a, 0.345, 0.324, 0.34 + rand() * 0.46, 0.78)
    spray(crown, plus(end, [0, 0.053, 0]), a + 0.46, 0.312, 0.264, 1.05, 0.91)
    spray(crown, plus(twig, [0, 0.044, 0]), a + 1.5, 0.296, 0.235, -0.625, 0.82)
  }
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4
    spray(crown, radial(a, 0.105, 0.792 + 0.054 * rand()), a, 0.297, 0.337, -0.52 - 0.3 * rand(), 0.91)
  }
  for (let j = 0; j < 15; j++) {
    const a = j * 2.4
    const reach = 0.231 + 0.134 * rand(),
      droop = 0.132 * rand(),
      crest = 0.101 + 0.05 * rand()
    const spot = (i, s) => {
      const v = i / 7
      const x = reach * sin(v * 1.39),
        y = 0.754 + crest * sin(v * PI) - droop * v * v
      return plus(radial(a, x, y), radial(a + PI / 2, (0.013 + 0.043 * sin(PI * v)) * s))
    }
    for (let i = 0; i < 7; i++)
      fronds.quad(
        spot(i, -1),
        spot(i, 1),
        spot(i + 1, 1),
        spot(i + 1, -1),
        0xbfccb8,
        0.97,
        0.14,
        0.015,
        0.01 + i * 0.14
      )
  }
  // A hedge follows the actual planted bed width, independent of tree height.
  for (let j = 0; j < 4; j++) {
    const a = (j * PI) / 2
    for (const s of [-1, 1]) {
      const p = plus(radial(a, 0.401, 0.476), radial(a + PI / 2, 0.221 * s))
      spray(bed, p, a, 0.647, 0.521, 1.33, 0.89)
      spray(bed, plus(p, radial(a, -0.059, 0.146 + rand() * 0.036)), a, 0.66, 0.488, 0.17, 0.96)
    }
  }
  return { wood, crown, fronds, bed }
}

function detailMaterial(data, foliage, tex) {
  const m = new T.MeshLambertMaterial({
    map: tex,
    side: foliage ? T.DoubleSide : T.FrontSide,
    vertexColors: true,
    alphaTest: foliage ? 0.39 : 0,
    emissive: foliage ? 0x111807 : 0x100d09,
  })
  m.customProgramCacheKey = () => (foliage ? 'near-crown' : 'near-branches')
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, data.weather, {
      treeSubject: data.treeDetail.subject,
      treeFocus: data.treeDetail.focus,
      treeRadius: data.treeDetail.radius,
    })
    s.vertexShader =
      treeSight +
      `attribute float species;
   uniform float wind,clock,treeRadius;
   uniform vec3 treeFocus;
   varying float weight;
   ${canopyWind}
  ` +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
   vec4 treePosition=instanceMatrix*vec4(transformed,1.);
   vec3 origin=instanceMatrix[3].xyz;
   weight=smoothstep(.6,13.,treeRadius-distance(treeFocus,origin));
   ${
     foliage
       ? `
    vMapUv=(vMapUv+vec2(mod(species,4.),1.-floor(species*.25)))*vec2(.25,.5);
    treePosition.xz+=treeWind(treePosition.xyz);
   `
       : 'treePosition.xz+=treeWind(treePosition.xyz)*.31;'
   }
   vec4 mvPosition=modelViewMatrix*treePosition;
   gl_Position=projectionMatrix*mvPosition;
   if(species<5.5 && coversSubject(origin.xz)) gl_Position=vec4(2.,2.,2.,1.);
  `
      )
    s.fragmentShader =
      'varying float weight;uniform float rain,snow;\n' +
      s.fragmentShader.replace(
        '#include <alphatest_fragment>',
        `
   #include <alphatest_fragment>
   float opacityTree=weight*smoothstep(.32,.82,vViewPosition.z);
   if(opacityTree<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>opacityTree)discard;
   diffuseColor.rgb*=1.-.19*rain;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.54,.64,.68),snow*${foliage ? '.53*smoothstep(.027,.166,diffuseColor.g)' : '.08'});
  `
      )
    if (foliage) {
      // Blend light over the crown volume rather than highlighting each plane.
      s.vertexShader =
        'varying float facing;\n' +
        s.vertexShader
          .replace(
            '#include <beginnormal_vertex>',
            `#include <beginnormal_vertex>
      objectNormal=normalize(vec3(position.x,position.y-.34,position.z));`
          )
          .replace(
            '#include <fog_vertex>',
            `#include <fog_vertex>
      vec3 card=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);
      facing=abs(dot(normalize(mvPosition.xyz),card));`
          )
      s.fragmentShader =
        'varying float facing;\n' +
        s.fragmentShader
          .replace(
            '#include <normal_fragment_begin>',
            '#include <normal_fragment_begin>\nnormal*=faceDirection;'
          )
          .replace(
            '#include <alphatest_fragment>',
            'diffuseColor.a*=smoothstep(.015,.235,facing);\n#include <alphatest_fragment>'
          )
    }
  }
  return m
}

export function nearTrees(scene, d) {
  const { sites, focus, radius } = d.treeDetail
  // Keep the inexpensive crossed crown in terrain. Expand its authored
  // coordinates into stable transforms only while this stand is nearby.
  const tiles = districtStream(GRID, (rows) =>
    rows.map(([x, z, id, h, w, yaw, width, lift = 0]) => ({
      x,
      z,
      id,
      r2: 0,
      tree: new T.Matrix4()
        .makeRotationY(yaw * 2)
        .scale({ x: w, y: h, z: w })
        .setPosition(x, lift, z),
      bed: width ? new T.Matrix4().makeScale(width, 1, width).setPosition(x, 0, z) : null,
      shadow: lift ? 0 : width ? width * 2.38 : h * 0.21,
    }))
  )
  for (const site of sites) tiles.add(site[0], site[1], site)
  const { wood, crown, fronds, bed } = models()
  const green = detailMaterial(d, true, atlas()),
    bark = detailMaterial(d, false, d.tex.bark)
  const temp = new T.Group(),
    root = new T.Group()
  root.name = '行道树近景'
  root.visible = false
  scene.add(root)
  const meshes = []
  function batch(source, name, material) {
    const g = source.build(temp, material, false, false).geometry
    const tree = new T.InstancedMesh(g, material, CAPACITY)
    tree.name = '行道树 · ' + name
    tree.frustumCulled = false
    tree.layers.set(1)
    tree.count = 0
    tree.instanceMatrix.setUsage(T.DynamicDrawUsage)
    g.setAttribute(
      'species',
      new T.InstancedBufferAttribute(new Float32Array(CAPACITY), 1).setUsage(T.DynamicDrawUsage)
    )
    root.add(tree)
    meshes.push(tree)
    return tree
  }
  const limbs = batch(wood, '枝干', bark),
    leaves = batch(crown, '叶丛', green)
  const palms = batch(fronds, '棕榈', green),
    beds = batch(bed, '树池', green)
  const contact = new Batch()
  contact.quad([-0.5, 0, 0.5], [0.5, 0, 0.5], [0.5, 0, -0.5], [-0.5, 0, -0.5], 0xffffff)
  const ao = batch(
    contact,
    '树根',
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      map: canvasTex(96, 96, (g) => {
        const c = g.createRadialGradient(48, 48, 0, 48, 48, 48)
        c.addColorStop(0, '#191708ae')
        c.addColorStop(0.5, '#15140558')
        c.addColorStop(1, '#17140200')
        g.fillStyle = c
        g.fillRect(0, 0, 96, 96)
      }),
    })
  )
  root.updateMatrixWorld(true)
  const shade = new T.Matrix4()
  function write(mesh, species, matrix) {
    const i = mesh.count++
    mesh.setMatrixAt(i, matrix)
    mesh.geometry.attributes.species.array[i] = species
  }
  let X = Infinity,
    Z = Infinity,
    range = 0
  const local = []
  function update(x, z, alt = 0, low = false, st, quality = 'auto', snap = false) {
    const limit = low ? 41 : quality === 'ultra' ? 78 : quality === 'high' ? 68 : 60
    const capacity = low ? 66 : quality === 'ultra' ? CAPACITY : quality === 'high' ? 110 : 82
    const visible = alt < limit
    root.visible = visible
    radius.value = visible ? limit : 0
    focus.value.set(x, alt, z)
    // Radius follows the subject, not a threshold in absolute camera height.
    const walking = !!st?.walking
    const clearance = !st || st.flight || st.cam === 1 || st.cam === 3 ? 0 : walking ? 0.34 : 1.04
    d.treeDetail.subject.value.set(x, alt + 1.12 + (st?.jumpHeight || 0), z, clearance)
    if (!visible) {
      local.length = 0
      tiles.clear()
      return
    }
    if (!tiles.update(st, x, z, limit, snap) && range === limit && (X - x) ** 2 + (Z - z) ** 2 < 2.25) return
    X = x
    Z = z
    range = limit
    local.length = 0
    for (const tile of tiles.visible)
      for (const site of tile) {
        site.r2 = (site.x - x) ** 2 + (site.z - z) ** 2
        if (site.r2 < (limit + 2) ** 2) local.push(site)
      }
    if (local.length > capacity) {
      local.sort((a, b) => a.r2 - b.r2)
      local.length = capacity
    }
    for (const m of meshes) m.count = 0
    for (const site of local) {
      const { tree, bed, id } = site
      if (id === 3) write(palms, 3, tree)
      else {
        write(limbs, id, tree)
        write(leaves, id, tree)
      }
      if (bed) write(beds, 6, bed)
      const size = site.shadow * T.MathUtils.smoothstep(limit - Math.sqrt(site.r2), 0, 14)
      shade.makeScale(size, 1, size).setPosition(site.x, 0.075, site.z)
      if (size > 0) write(ao, 0, shade)
    }
    for (const o of meshes) {
      o.visible = o.count > 0
      if (!o.count) continue
      for (const attr of [o.instanceMatrix, o.geometry.attributes.species]) {
        attr.clearUpdateRanges()
        attr.addUpdateRange(0, o.count * attr.itemSize)
        attr.needsUpdate = true
      }
    }
  }
  return { update, stats: tiles.stats }
}
