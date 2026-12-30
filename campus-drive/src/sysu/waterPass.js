// A reflection-only version of the riverside. Use the same footprints,
// eaves, tree positions and bridge axes; do not reflect interiors, the
// static terrain or another off-screen pass into the water.
import * as T from 'three'
import survey from '../../data/sysu.json' with { type: 'json' }
const { min, max, round, floor } = Math
const ox = -1108,
  oz = -4124,
  n = 1024
// Falloff in metres from the nearest embankment or bridge edge. Bake a
// one-channel image once, also indexing broad-phase visible water tiles.
export function riverEdges() {
  const samples = new Uint8Array(n * n),
    tiles = new Map()
  const add = (x, z) => {
    const a = floor(x / 32),
      b = floor(z / 32),
      k = a * 1000 + b
    if (!tiles.has(k))
      tiles.set(k, new T.Sphere(new T.Vector3(a * 32 + 16, survey.section.level, b * 32 + 16), 27))
  }
  function edge(p, span) {
    const width = span ? 9 : 14
    for (let j = 0; j < p.length; j++) {
      const a = p[j],
        b = p[(j + 1) % p.length]
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        inv = 1 / max(0.001, dx * dx + dz * dz)
      const x = a[0] - ox - 0.5,
        z = a[1] - oz - 0.5
      const r = min(1023, Math.ceil(x + max(dx, 0) + width)),
        e = min(1023, Math.ceil(z + max(dz, 0) + width))
      const l = max(0, floor(x + min(dx, 0) - width)),
        s = max(0, floor(z + min(dz, 0) - width))
      for (let v = s; v <= e; v++)
        for (let u = l; u <= r; u++) {
          const dot = max(0, min(1, ((u - x) * dx + (v - z) * dz) * inv))
          const f = (u - x - dx * dot) ** 2 + (v - z - dz * dot) ** 2
          if (f > width * width) continue
          const id = v * n + u,
            m = min(1, 1 - Math.sqrt(f) / width + (span ? 0.21 : 0))
          samples[id] = max(samples[id], round(m * m * 255))
        }
    }
  }
  for (const q of survey.water) {
    for (const p of [q.p, ...q.holes]) edge(p, false)
    // Fill coarse rows, including the interior of wide basins. Keep the
    // narrow ends indexed even if the scanline misses them.
    for (const [x, z] of q.p) add(x, z)
    for (let z = oz + 5; z < oz + n; z += 10) {
      const cuts = []
      for (let j = 0; j < q.p.length; j++) {
        const a = q.p[j],
          b = q.p[(j + 1) % q.p.length]
        if (a[1] < z !== b[1] < z) cuts.push(a[0] + ((z - a[1]) * (b[0] - a[0])) / (b[1] - a[1]))
      }
      cuts.sort((a, b) => a - b)
      for (let i = 0; i + 1 < cuts.length; i += 2) for (let x = cuts[i]; x < cuts[i + 1]; x += 12) add(x, z)
    }
  }
  for (const q of survey.bridges) edge(q.p, true)
  const texture = new T.DataTexture(samples, n, n, T.RedFormat)
  texture.magFilter = texture.minFilter = T.LinearFilter
  texture.needsUpdate = true
  texture.name = '谷河 · 岸线遮蔽'
  const view = new T.Matrix4(),
    clip = new T.Frustum(),
    cells = [...tiles.values()]
  return {
    texture,
    visible(camera) {
      const { x, y, z } = camera.position
      if (y > 263 || x < ox - 245 || x > ox + n + 245 || z < oz - 245 || z > oz + n + 245) return false
      camera.updateMatrixWorld()
      // When the lowest corner ray points above the horizon, a large
      // bounding sphere around the bank may still intersect the frustum.
      const m = camera.matrixWorld.elements,
        p = camera.projectionMatrix.elements
      const yMin = -m[9] - Math.abs(m[1] / p[0]) - Math.abs(m[5] / p[5])
      if (yMin >= 0) return false
      view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      clip.setFromProjectionMatrix(view)
      const far = (195 + y * 1.38) ** 2
      return cells.some((q) => q.center.distanceToSquared(camera.position) < far && clip.intersectsSphere(q))
    },
  }
}

function reflectionMaterial(fx, source, leaves) {
  const map = source.map
  const m = new T.MeshBasicMaterial({
    side: T.DoubleSide,
    map,
    vertexColors: true,
    alphaTest: leaves ? 0.338 : source.alphaTest || 0,
    toneMapped: false,
  })
  const isWindow = /[Ww]indow|[Gg]lass|[Cc]asement|curtain|bays_|reading/.test(source.name)
  const isLamp = /^SYSU_(lamp|glow)$/.test(source.name)
  m.customProgramCacheKey = () => (leaves ? 'East foliage' : 'East reflection')
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      night: fx.midnight,
      warm: fx.evening,
      glow: { value: isLamp ? 1.28 : isWindow ? 0.448 : 0 },
      leaf: { value: leaves || source.name === 'SYSU_redwood' ? 1 : 0 },
    })
    s.vertexShader =
      'varying float reflectedY;varying float bounce;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 N=normal;
      #ifdef USE_INSTANCING
        N=normalize(mat3(instanceMatrix)*N);
      #endif
      bounce=.39+.35*max(dot(N,vec3(-.77,.51,.36)),0.);
    `
      )
    s.vertexShader = s.vertexShader.replace(
      '#include <project_vertex>',
      `
      #include <project_vertex>
      vec4 reflectedP=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        reflectedP=instanceMatrix*reflectedP;
      #endif
      reflectedY=(modelMatrix*reflectedP).y;
    `
    )
    // The virtual camera sits underwater. Discard submerged keels, piers
    // and masonry before they can hide the geometry above the waterline.
    s.uniforms.riverLevel = { value: survey.section.level }
    s.fragmentShader =
      'varying float reflectedY;uniform float riverLevel;\n' +
      s.fragmentShader.replace('#include <clipping_planes_fragment>', 'if(reflectedY<riverLevel)discard;')
    if (leaves)
      s.fragmentShader = s.fragmentShader.replace(
        '#include <map_fragment>',
        `
      vec4 texelLeaf=texture2D(map,vMapUv);
      float pale=min(texelLeaf.r,min(texelLeaf.g,texelLeaf.b));
      diffuseColor.a*=(1.-smoothstep(.095,.41,pale))*smoothstep(.28,.77,texelLeaf.a);
      diffuseColor.rgb*=max(vec3(.008),texelLeaf.rgb-pale*.80);
    `
      )
    s.fragmentShader =
      'uniform float night,warm,glow,leaf;varying float bounce;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 fill=min(outgoingLight,vec3(.84));
      vec3 day=fill*mix(.59*bounce,.564,leaf)*mix(vec3(.99,1.14,1.),vec3(1.17,.854,.51),warm);
      float light=glow*clamp(.081+fill.r*.76+fill.g*.232,0.,1.);
      vec3 after=vec3(.005,.011,.021)+vec3(1.,.691,.329)*light+fill*.027;
      outgoingLight=mix(day+vec3(.015,.026,.026),after,night);
      #include <opaque_fragment>
    `
      )
  }
  return m
}
// The real exterior and canopy buffers stay on the GPU. We only allocate
// cheap draw wrappers, then cull those in the mirrored camera, independently
// of the main view. Instance attributes are shared, not expanded.
export function riverside(fx, world) {
  const scene = new T.Scene(),
    cache = new Map()
  scene.matrixWorldAutoUpdate = false
  world.traverse((o) => {
    if (!o.isMesh) return
    const leaves = o.name === '树冠' && !!o.geometry.attributes.treePivot
    const range = o.userData.eastRange
    const rail = /跨水桥|谷河|滨水|水杉|码头|龙舟|舟船|木栈道/.test(o.name)
    if (!leaves && !rail && !(range > 940)) return
    if (
      !leaves &&
      !rail &&
      (/field|road|tiles|paint|interior|floor|earth/.test(o.material.name) ||
        /墙裙投影|路缘石|屋面|屋顶|吊顶|屋盖/.test(o.name))
    )
      return
    const b = o.isInstancedMesh ? o.boundingSphere : o.geometry.boundingSphere
    if (!b || b.center.z - b.radius > -2886) return
    const src = o.material
    if (!cache.has(src)) cache.set(src, reflectionMaterial(fx, src, leaves))
    const m = cache.get(src)
    const q = o.isInstancedMesh ? new T.InstancedMesh(o.geometry, m, 0) : new T.Mesh(o.geometry, m)
    if (o.isInstancedMesh) {
      q.count = o.count
      q.instanceMatrix = o.instanceMatrix
      q.instanceColor = o.instanceColor
      q.boundingSphere = b
      q.boundingBox = o.boundingBox
    }
    q.matrixAutoUpdate = false
    q.matrixWorld.copy(o.matrixWorld)
    q.name = o.name
    scene.add(q)
  })
  return scene
}
