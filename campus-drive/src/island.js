import { river, cutLand } from './sysu/channels.js'
import { belongs } from './sysu/geo.js'
import { citySites } from './cityWalls.js'
import { rangeGap } from './flightRegion.js'
import { bridgeTraffic } from './bridgeTraffic.js'
import { isStadiumBlock, stadiumLandscape } from './stadiumProfile.js'
import { centerStadium } from './centerStadium.js'
import { riverBank } from './riverBank.js'
import { riverEdges } from './sysu/waterPass.js'
import { riverReflection } from './riverReflection.js'
// Outlying scenery for flight over the University Town. Coordinates and large
// silhouettes originate from the local OSM extracts (see art/island-geo.py).
// Stream this layer for aircraft and for ground explorers near the campus perimeter.
import * as T from 'three'
import { riverShips } from './riverShips.js'
import { islandFacades } from './islandFacades.js'
import region from './regionData.js'
import { lightFromCar } from './shared/beams.js'
import { roadSurface } from './weather.js'
import { Batch, canvasTex, random, staticExterior } from './geometry.js'
import { riverBridge } from './riverBridge.js'
import { bridgeApproach } from './riverBridgeProfile.js'
const { abs, hypot, min, max, PI } = Math
const points = (v) => Array.from({ length: v.length / 2 }, (_, i) => [v[2 * i], v[i * 2 + 1]])
const outline = ([ring, ...holes]) => ({ p: points(ring), holes: holes.map(points) })
const [X, Z, X2, Z2] = region.bounds
const L = X2 - X,
  D = Z2 - Z

function treeList() {
  const s = atob(region.trees),
    trees = []
  for (let i = 0; i < s.length; i += 4) {
    const a = s.charCodeAt(i) + 256 * s.charCodeAt(i + 1) + 65536 * s.charCodeAt(i + 2),
      h = 5 + s.charCodeAt(i + 3)
    trees.push([(a & 4095) * 2 - 3830, (a >> 12) * 2 - 3600, h])
  }
  // Keep generated trees out of the approach to a new shop or campus entrance.
  return trees.concat(region.edgeTrees).filter(
    ([x, z, height]) =>
      !belongs(x, z) &&
      !citySites.some((site) => {
        const dx = x - site.x,
          dz = z - site.z
        if (Math.abs(dx) > 18 || Math.abs(dz) > 18) return false
        const depth = dx * site.s + dz * site.c
        return depth > -4 && depth < 11 && Math.abs(dx * site.c - dz * site.s) < (height > 12 ? 17 : 12)
      })
  )
}
function groundAtlas(data, trees, built, campus) {
  const tx = canvasTex(2048, 2048, (g, w, h) => {
    const rand = random(20176)
    g.scale(w / L, h / D)
    g.translate(-X, -Z)
    function path(flat) {
      g.beginPath()
      g.moveTo(flat[0], flat[1])
      for (let i = 2; i < flat.length; i += 2) g.lineTo(flat[i], flat[i + 1])
    }
    function edge(width, color) {
      g.strokeStyle = color
      g.lineWidth = width
      g.stroke()
    }
    function fill(c) {
      g.fillStyle = c
      g.fill()
    }
    g.fillStyle = '#6e8747'
    g.fillRect(X, Z, L, D)
    const tints = ['', '#aead98', '#7f914b', '#486538', '#567c41', '#59864c', '#adaf95', '#a38f6f', '#8c9876']
    for (const [k, p] of region.plots) {
      if (k === 5 && isStadiumBlock(p)) continue
      path(p)
      fill(tints[k])
      if (k === 5) {
        g.closePath()
        edge(6, '#a86654')
        edge(1, '#dce4c2')
      }
    }
    for (let i = 0; i < 3500; i++) {
      const x = X + rand() * L,
        z = Z + rand() * D
      g.fillStyle = i % 3 ? '#795e2a0d' : '#9fbe6f14'
      g.fillRect(x, z, 10 + rand() * 155, 13 + rand() * 96)
    }
    g.lineJoin = 'round'
    g.lineCap = 'round'
    for (const shape of region.water)
      for (let p of shape) {
        path(p)
        g.closePath()
        if (p.length > 180) {
          edge(41, '#446e40')
          edge(31, '#c5b49a')
          edge(25, '#6d8e47')
        }
        edge(18, '#6e834e')
        edge(7, '#c5b890')
        edge(3, '#8c8069')
      }
    for (const p of region.paths) {
      path(p)
      edge(6.3, '#827e65')
      edge(4.4, '#d2cec0')
    }
    for (let pass = 0; pass < 2; pass++)
      for (const [width, height, p] of region.roads) {
        if (height) {
          if (!pass) {
            g.save()
            g.translate(6, 11)
            path(p)
            edge(width + 9, '#23322f88')
            g.restore()
          }
          continue
        }
        path(p)
        if (pass === 0) edge(width + 4, width >= 8 ? '#c9c4b3' : '#b7b39e')
        else {
          edge(width, width < 5 ? '#a6a596' : width >= 10 ? '#5a6266' : '#767c7c')
          if (width >= 8) {
            g.setLineDash([6, 9])
            edge(1.2, '#e8e2ca')
            g.setLineDash([])
          }
        }
      }
    // Baked area shadows at large distances. Dynamic shadow texture is reserved
    // for the campus, pilot and aircraft.
    for (let [height, , p] of built) {
      const dx = height * 0.61,
        dz = -height * 0.31
      g.save()
      g.translate(dx, dz)
      path(p)
      g.closePath()
      fill('#2437366c')
      edge(min(18, height * 0.41), '#24343641')
      g.restore()
      g.save()
      g.translate(dx * 0.36, dz * 0.36)
      path(p)
      fill('#30332650')
      g.restore()
    }
    for (let [x, z, h] of trees) {
      g.beginPath()
      g.ellipse(x + h * 0.28, z + h * 0.12, h * 0.8, h * 0.56, 0.33, 0, PI * 2)
      fill('#182e2851')
      g.beginPath()
      g.ellipse(x, z, h * 0.49, h * 0.46, 0.35, 0, PI * 2)
      fill('#38592ddc')
    }
    // Punch out the existing campus, including its landscaped courtyards.
    g.globalCompositeOperation = 'destination-out'
    function maskCampus(color) {
      for (let shape of data.outline) {
        g.beginPath()
        for (const p of [shape.p, ...(shape.holes || [])]) {
          g.moveTo(...p[0])
          for (let q of p) g.lineTo(...q)
          g.closePath()
        }
        g.fillStyle = color
        g.fill('evenodd')
        edge(10, color)
      }
    }
    maskCampus('#000')
    // Below existing paving. The detailed street layer streams out at about
    // 350 m, so retain its real footpath graph and playing fields in the atlas.
    g.globalCompositeOperation = 'source-over'
    for (const p of data.paths) {
      if (p.length < 2) continue
      g.beginPath()
      g.moveTo(...p[0])
      for (const q of p) g.lineTo(...q)
      edge(4.3, '#b8b6a1')
    }
    for (const { p, sport, kind } of data.sports || []) {
      if (!p.length || (!sport && kind !== 'track')) continue
      g.beginPath()
      g.moveTo(...p[0])
      for (const q of p) g.lineTo(...q)
      g.closePath()
      fill(
        kind === 'track'
          ? '#b87258'
          : sport === 'basketball'
            ? '#428191'
            : sport === 'swimming'
              ? '#62b6ce'
              : sport === 'tennis'
                ? '#527783'
                : '#729b53'
      )
      edge(1.6, '#dbd9c0')
    }
    g.fillStyle = '#4b6c36bb'
    for (const [x, z, , h] of campus) {
      g.beginPath()
      g.ellipse(x + h * 0.28, z - h * 0.12, h * 0.57, h * 0.39, -0.33, 0, PI * 2)
      g.fill()
    }
    // Retain paths and baked tree shadows for flight, while identifying them
    // as a distant fallback. Close to the ground use the full-resolution
    // campus lawn, paving and real tree shadows underneath this atlas.
    g.globalCompositeOperation = 'destination-out'
    maskCampus('rgba(0,0,0,0.70)')
    g.globalCompositeOperation = 'source-over'
  })
  tx.anisotropy = 4
  return tx
}
function riverMaterial(fx) {
  const material = new T.MeshBasicMaterial({
    color: 0xffffff,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -0.48,
    polygonOffsetUnits: -2,
  })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, fx)
    shader.vertexShader =
      'varying vec3 vGround;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGround=position;')
    shader.fragmentShader =
      `varying vec3 vGround;
   uniform float clock,evening,cloudy,midnight;
   uniform sampler2D grain,reflectionColor,waterSlopes,campusBanks;
   uniform vec3 solar;
   uniform float gust;
   uniform mat4 reflectionFrame;
   uniform float reflected;
  ` +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
   vec2 p=vGround.xz;
   vec3 ray=normalize(cameraPosition-vGround);
   vec2 drift=vec2(.0011,-.012)*clock;
   float broad=texture2D(grain,p*.000025+drift*.009).r;
   float r=texture2D(grain,p*vec2(.00048,.0026)+drift*.25).r;
   float q=texture2D(grain,p.yx*vec2(.00081,.00018)-drift*.032).r;
   // Short, crossed wave trains break up the long swells. The fine
   // spectrum is mip-filtered and shared with the detailed campus lake.
   float t=clock*(.83+.44*gust);
   vec2 field=mat2(.49,.871,-.871,.49)*p;
   vec3 swell=texture2D(waterSlopes,field*.0054-vec2(.0053,.00041)*t).rgb;
   vec2 small=texture2D(waterSlopes,mat2(.825,-.565,.565,.825)*field*.0208-vec2(.0091,.001)*t+swell.rg*.006).rg-.5;
   vec2 slope=((swell.rg-.5)*.116+small*.184)*(.78+.58*swell.b)*(.77+.63*gust);
   vec3 n=normalize(vec3((r-.51)*.047+slope.x,1.,(q-.49)*.064+slope.y));
   float sheen=pow(1.-clamp(dot(n,ray),0.,1.),3.);
   float lobe=max(dot(n,normalize(solar+ray)),0.);
   float sparkle=pow(lobe,90.)*.09+pow(lobe,620.)*.89;
   vec3 base=mix(vec3(.043,.109,.117),vec3(.102,.192,.149),smoothstep(.1,.78,broad));
   vec3 sky=mix(vec3(.40,.61,.76),vec3(.78,.49,.28),evening);
   vec3 water=mix(base,sky,.08+sheen*.51+(q+r-1.)*.078);
   vec3 glitter=vec3(1.,.84,.58)*sparkle*(1.-.82*cloudy)*1.15;
   water=mix(water,vec3(.012,.035,.065)*(.53+.56*sheen+r*.36)+.27*sparkle*vec3(.57,.73,.98)*(1.-cloudy*.88),smoothstep(.15,.92,midnight));
   vec2 extent=(p+vec2(1108.,4124.))/1024.;
   float east=step(.0,min(extent.x,extent.y))*step(max(extent.x,extent.y),1.);
   float edgeFade=0.;
   if(east>.5){
     edgeFade=texture2D(campusBanks,extent).r;
     vec3 moss=mix(vec3(.057,.121,.071),vec3(.107,.168,.084),broad);
     float depth=clamp(.7-.57*sheen-.43*midnight,0.,1.);
     water=mix(water,moss*(1.-.946*midnight),depth);
     water*=1.-.359*edgeFade;
     glitter*=.57;
   }
   if(reflected>.001){
    vec4 uvp=reflectionFrame*vec4(vGround,1.);
    vec2 uv=uvp.xy/max(uvp.w,.001)*.5+.5;
    float edge=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
    float dist=length(cameraPosition-vGround);
    float strength=smoothstep(.0,.04,edge)*(1.-smoothstep(595.,1045.,dist))*reflected;
    vec2 motion=(vec2(r-.5,q-.5)*.54+slope*4.3)*(.8+.8*cloudy);
    uv+=motion*mix(vec2(.006,.024),vec2(.0048,.0238),east)*(1.+.48*sheen);
    vec4 reflectedLight=texture2D(reflectionColor,uv);
    float mask=reflectedLight.a*strength;
    float horizon=.43+.38*sheen+.11*(q-.43);
    horizon=mix(horizon,.369+.412*sheen+.057*edgeFade,east);
    water=mix(water,reflectedLight.rgb,horizon*mask);
    glitter*=1.-mask*.92;
   }
   water+=glitter*(1.-smoothstep(.15,.92,midnight));
   diffuseColor.rgb=water*(.9+.1*r+.11*q)*mix(vec3(1.),vec3(.70,.81,.93),cloudy);
  `
      )
  }
  return material
}
function roadNetwork(root, data) {
  const ribbon = new Batch(),
    curb = new Batch(),
    painted = new Batch()
  // Ground roads sit above the shoreline, under the tyre contact plane.
  for (const [w, h, path] of region.roads) {
    if (h) continue
    const p = points(path)
    for (let j = 1; j < p.length; j++) {
      const a = p[j - 1],
        b = p[j],
        l = hypot(a[0] - b[0], a[1] - b[1])
      if (l < 0.3) continue
      const tone = w < 8 ? 0xedece0 : w < 11 ? 0xd3d9de : 0xc3cdd3
      ribbon.strip(a, b, w, 0.06, tone)
      if (w >= 8) {
        for (let side of [1, -1]) curb.strip(a, b, 0.17, 0.075, 0xdad8ca, w * 0.46 * side)
        if (w >= 9) {
          const n = max(1, Math.floor(l / 12))
          for (let i = 0; i < n; i++) {
            const at = (v) => [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]
            painted.strip(at(i / n), at((i + 0.39) / n), 0.19, 0.076, 0xe5e4de)
          }
        }
      }
    }
  }
  for (let [b, i] of [
    [ribbon, 1],
    [curb, 2],
    [painted, 3],
  ]) {
    const mat = {
      vertexColors: true,
      polygonOffset: true,
      polygonOffsetFactor: -0.64,
      polygonOffsetUnits: -2 - i,
    }
    const m =
      i === 1 ? new T.MeshStandardMaterial({ ...mat, map: data.tex.asphalt }) : new T.MeshLambertMaterial(mat)
    if (i === 1 && data.weather) roadSurface(m, data, true)
    lightFromCar(m, data)
    b.build(root, m, false, false, '校外道路')
  }
}
function horizon(root, fx) {
  const m = new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: fx,
    transparent: true,
    depthWrite: false,
    vertexShader: `varying float elevation;
   void main(){
    elevation=position.y;
    gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
   }`,
    fragmentShader: `varying float elevation;
   uniform float evening,cloudy,midnight;
   void main(){
    float mist=(1.-smoothstep(-.09,.11,elevation));
    vec3 sky=mix(vec3(.69,.82,.89),vec3(.84,.625,.38),evening);
    sky=mix(sky,vec3(.61,.68,.77),cloudy*.65);
    sky=mix(sky,vec3(.032,.06,.112)+vec3(.012,.01,.001)*cloudy,smoothstep(.14,.93,midnight));
    gl_FragColor=vec4(sky,mist*.972);
    #include <colorspace_fragment>
   }`,
  })
  const o = new T.Mesh(new T.SphereGeometry(1, 28, 18), m)
  o.frustumCulled = false
  o.renderOrder = 12
  o.name = '远岸 · 江雾'
  root.add(o)
}
function viaduct(root) {
  const groups = new Map(),
    p = new Batch()
  for (let [width, height, pts] of region.roads) {
    if (!height) continue
    const route = points(pts)
    for (let i = 1; i < route.length; i++) {
      const segment = bridgeApproach(route[i - 1], route[i], width, height)
      if (!segment) continue
      const [a, d] = segment,
        l = hypot(a[0] - d[0], a[1] - d[1])
      const x = (a[0] + d[0]) * 0.5,
        z = (a[1] + d[1]) * 0.5
      if (rangeGap(x, z) > 2140 + l * 0.5) continue
      const id = Math.floor((x - X) / 1750) + Math.floor((z - Z) / 1750) * 10
      if (!groups.has(id)) groups.set(id, new Batch())
      const b = groups.get(id)
      b.bar(a, d, height - 0.8, width, 1.6, 0xb4afa3, 0, 0.42)
      b.strip(a, d, width - 0.1, height + 0.04, 0x50595b)
      for (let s of [1, -1]) {
        b.bar(a, d, height + 0.52, 0.36, 1.1, 0xd9d2bf, (s * (width - 0.34)) / 2, 0.39)
        if (width >= 10) p.strip(a, d, 0.23, height + 0.084, 0xf0ebe0, s * width * 0.18)
      }
      const count = Math.max(1, Math.ceil(l / 62))
      for (let n = 0; n < count; n++) {
        const x = a[0] + ((d[0] - a[0]) * n) / count,
          z = a[1] + ((d[1] - a[1]) * n) / count
        b.box(x, height * 0.5 - 0.9, z, 2.6, height - 1.8, 3.65, 0xa7a7a2, 0, true)
        b.box(x, height - 2.2, z, 5, 1.45, width * 0.69, 0xb7b9b5, 0, true)
      }
    }
  }
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  for (const b of groups.values()) b.build(root, material, false, false, '南沙港快速 · 高架')
  p.build(root, new T.MeshLambertMaterial({ vertexColors: true }), false, false, '高架道路标线')
}
function shoreline(root) {
  const b = new Batch(),
    green = new Batch()
  for (let q of region.depot) {
    const shape = outline(q)
    b.wall(shape, 0.08, 8.8, 0xa6a898)
    green.poly(shape, 8.84, 0x6b8a3b)
    for (let i = 0; i < shape.p.length; i++) {
      const a = shape.p[i],
        d = shape.p[(i + 1) % shape.p.length]
      b.bar(a, d, 8.4, 1.2, 0.85, 0xe1ded1)
      b.bar(a, d, 5.6, 0.73, 0.96, 0x4d6060)
    }
  }
  for (let offset of [-21, 18]) {
    const path = [
      [-373, 314 + offset],
      [-212, 297 + offset],
      [-134, 266 + offset],
      [-72, 247 + offset],
      [3, 229 + offset],
      [120, 222 + offset],
    ]
    for (let i = 1; i < path.length; i++)
      b.strip(path[i - 1], path[i], 4.7, 8.98, offset < 0 ? 0xb99572 : 0xc0b196)
  }
  for (let i = 0; i < 7; i++) {
    const x = -345 + i * 72,
      z = 284 - i * 11
    b.box(x, 9.5, z, 10, 1.5, 4.2, 0xb9bba9, 0.17)
    b.box(x, 10.45, z, 11, 0.44, 5, 0xdad8bd, 0.17)
  }
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  b.build(root, material, false, false, '大学城南停车场 · 上盖')
  green.build(root, material, false, false, '大学城南停车场 · 覆绿')
}
function campusTrees(data) {
  // The older ground-level tree generator extends beyond the campus and
  // does not know the riverbanks. Use those positions on campus only.
  function inside(x, z, ring) {
    let odd = false
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [a, b] = ring[i],
        [u, v] = ring[j]
      if (b > z !== v > z && x < a + ((z - b) * (u - a)) / (v - b)) odd = !odd
    }
    return odd
  }
  return data.trees.filter(([x, z]) => {
    if ((x > 5 && x < 150 && z > -62 && z <= -9.5) || (x > 15 && x < 75 && z <= -9.5 && z > -202))
      return false
    if (x > -343 && x < -175 && abs(z + 815) < 24) return false
    return data.outline.some(({ p, holes }) => inside(x, z, p) && !holes?.some((r) => inside(x, z, r)))
  })
}
function canopies(root, trees, rand, atlas, campus, fx) {
  const clusters = new Map(),
    geometry = new T.PlaneGeometry(1, 1)
  const matrix = new T.Matrix4(),
    q = new T.Quaternion(),
    color = new T.Color()
  const p = new T.Vector3(),
    size = new T.Vector3(),
    yAxis = new T.Vector3(0, 1, 0)
  const material = new T.MeshBasicMaterial({ map: atlas, alphaTest: 0.33, side: T.DoubleSide })
  // The campus proxy is visible only in flight. Reuse that mode switch so
  // low-altitude aerial views preserve every tree, including at touchdown.
  let campusProxy
  material.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec4 canopyView;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
   vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
   vec2 size=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
   // Campus tree proxies use exactly the same locations as the near meshes.
   // A spare component marks proxies that shrink away on approach.
   if(instanceMatrix[2].y>.5)size*=smoothstep(268.,392.,distance(cameraPosition.xz,instanceMatrix[3].xz));
   float unit=floor(fract(abs(instanceMatrix[3].x*.4163+instanceMatrix[3].z*.5318))*5.91);
   vMapUv=vMapUv*vec2(.325,.482)+vec2(mod(unit,3.)/3.+.004,unit<3.?.512:.009);
   mvPosition.xy+=position.xy*size;
   canopyView=vec4(mvPosition.xy,-mvPosition.z,abs(mvPosition.x-position.x*size.x));
   gl_Position=projectionMatrix*mvPosition;
  `
      )
    s.uniforms.midnight = fx.midnight
    s.uniforms.groundView = {
      get value() {
        return campusProxy?.visible ? 0 : 1
      },
    }
    s.fragmentShader =
      'uniform float midnight,groundView; varying vec4 canopyView;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
   // Screen-door fade only in the sight line between driver and camera.
   // Leave the silhouette at its original scale and retain normal depth
   // writes elsewhere. The near field is shorter in the driver's seat.
   float depthLeaf=canopyView.z;
   if(groundView>.5&&depthLeaf<15.5){
    float eye=step(2.2,cameraPosition.y);
    float reach=mix(2.25,mix(9.1,13.4,smoothstep(3.78,4.3,cameraPosition.y)),eye);
    float nearKeep=smoothstep(mix(.45,2.35,eye),mix(1.35,4.1,eye),depthLeaf);
    float axis=length(vec2(canopyView.x,(canopyView.y+depthLeaf*.145)*.73));
    float keep=nearKeep*max(smoothstep(reach,reach+2.,depthLeaf),smoothstep(.95,2.7,canopyView.w)*smoothstep(1.6,3.1,axis));
    if(keep<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=keep)discard;
   }
   vec4 leaf=texture2D(map,vMapUv);
   float white=min(leaf.r,min(leaf.g,leaf.b));
   diffuseColor.a*=leaf.a*(1.-smoothstep(.105,.46,white));
   diffuseColor.rgb*=max(vec3(.014),leaf.rgb-white*.74)*vec3(.91,.88,.94)*mix(vec3(1.),vec3(.055,.075,.14),midnight);
  `
      )
  }
  const blocks = []
  for (let t of trees) {
    let id = Math.floor(t[0] / 920) + Math.floor(t[1] / 920) * 100
    if (!clusters.has(id)) clusters.set(id, [])
    clusters.get(id).push(t)
  }
  const distant = campus.map(([x, z, , h]) => [x, z, h])
  clusters.set('campus', distant)
  const leaves = [0xa3c3a2, 0xdfdecd, 0xdee4d7, 0xfff5e3, 0xa2c580, 0xbfd3aa]
  for (let entries of clusters.values()) {
    if (entries.length < 5) continue
    const mesh = new T.InstancedMesh(geometry, material, entries.length)
    const proxy = entries === distant
    if (proxy) campusProxy = mesh
    mesh.name = proxy ? '校内 · 远景树冠' : '校外 · 林带'
    for (let i = 0; i < entries.length; i++) {
      const [x, z, h, y = 0] = entries[i],
        r = h * ((proxy ? 0.96 : 1.18) + 0.38 * rand())
      q.setFromAxisAngle(yAxis, rand() * PI)
      matrix.compose(p.set(x, y + h * 0.49, z), q, size.set(r, h * 1.19, r * 0.87))
      if (proxy) matrix.elements[9] = 1
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, color.setHex(leaves[Math.floor(rand() * leaves.length)]))
    }
    mesh.computeBoundingSphere()
    root.add(mesh)
    if (!proxy) blocks.push([mesh, mesh.boundingSphere.center, mesh.boundingSphere.radius])
  }
  return blocks
}
function build(root, data) {
  const rand = random(18955),
    trees = stadiumLandscape(region, treeList()),
    built = region.buildings.filter((b) => !isStadiumBlock(b[2]))
  for (const [x, z, w, d, h, style] of region.infill) {
    let u = w / 2,
      v = d / 2
    built.push([h, style, [x - u, z - v, x - u, z + v, x + u, z + v, x + u, z - v]])
  }
  const campus = campusTrees(data),
    atlas = groundAtlas(data, trees, built, campus)
  const noise = new T.DataTexture(
    Uint8Array.from({ length: 512 * 512 }, () => rand() * 255),
    512,
    512,
    T.RedFormat
  )
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.magFilter = noise.minFilter = T.LinearFilter
  noise.needsUpdate = true
  const fx = {
    midnight: data.weather?.midnight || { value: 0 },
    clock: { value: 0 },
    cloudy: { value: 0 },
    evening: { value: 0 },
    grain: { value: noise },
  }
  fx.bank = riverEdges()
  fx.campusBanks = { value: fx.bank.texture }
  fx.waterSlopes = data.slopeMap || fx.grain
  fx.solar = data.weather?.keyDir || { value: new T.Vector3(-0.79, 0.55, 0.31).normalize() }
  fx.gust = data.weather?.wind || { value: 0.33 }
  const soil = new T.MeshLambertMaterial({
    map: atlas,
    alphaTest: 0.41,
    polygonOffset: true,
    polygonOffsetFactor: 0,
    polygonOffsetUnits: 0,
  })
  soil.onBeforeCompile = (s) => {
    s.uniforms.grain = { value: data.tex.grass }
    s.fragmentShader =
      'uniform sampler2D grain;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
   vec4 land=texture2D(map,vMapUv);
   land.a*=mix(1.,3.33333,smoothstep(145.,320.,length(vViewPosition)));
   float textureDetail=texture2D(grain,vMapUv*vec2(185.,171.)).g;
   diffuseColor=vec4(land.rgb*(.88+.6*textureDetail),land.a);
  `
      )
  }
  // Keep the two mouth cut-outs in the actual geometry for both the
  // standalone game and the editable Blender scene, preserving the atlas UVs.
  const islandSurface = new Batch()
  cutLand(
    islandSurface,
    [
      [X, Z],
      [X2, Z],
      [X2, Z2],
      [X, Z2],
    ],
    -0.003,
    0xffffff
  )
  const surface = new T.BufferGeometry()
  surface.setAttribute('position', new T.Float32BufferAttribute(islandSurface.p, 3))
  surface.setAttribute('color', new T.Float32BufferAttribute(islandSurface.c, 3))
  const uv = []
  for (let i = 0; i < islandSurface.p.length; i += 3)
    uv.push((islandSurface.p[i] - X) / L, (Z2 - islandSurface.p[i + 2]) / D)
  surface.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  surface.setIndex(islandSurface.ii)
  surface.computeVertexNormals()
  const plane = new T.Mesh(surface, soil)
  plane.name = '小谷围岛 · 城市肌理'
  root.add(plane)
  const water = new Batch()
  for (let shape of region.waterView) water.poly(outline(shape), 0.034, 0xffffff)
  river(water)
  const channel = water.build(root, riverMaterial(fx), false, false, '珠江 · 沥滘水道')
  const district = islandFacades(root, built, rand, fx, region)
  roadNetwork(root, data)
  viaduct(root)
  const arena = centerStadium(root, fx)
  const crossing = riverBridge(root, region, fx)
  const flow = bridgeTraffic(root, crossing, fx)
  shoreline(root)
  horizon(root, fx)
  const banks = riverBank(root, region, fx)
  const boats = riverShips(root, rand, fx)
  for (let i = 0; i < 88; i++) {
    const x = -370 + i * 5.58,
      z = 277 - (x + 180) * 0.172 + (i % 2 === 0 ? -7 : 48) + rand() * 8
    trees.push([x, z, 5 + rand() * 4, 8.84])
  }
  const blocks = canopies(root, trees, rand, data.tex.trees, campus, fx)
  root.updateMatrixWorld(true)
  const proxy = root.children.find((m) => m.name === '校内 · 远景树冠')
  root.userData.reflect = riverReflection(root, fx, channel)
  let prevX = Infinity,
    prevZ = Infinity,
    prevLow = false
  return (x, z, alt, night, weather, low, ground) => {
    if (proxy) proxy.visible = !ground
    const t = staticExterior ? 0 : performance.now() * 0.001
    fx.clock.value = t
    fx.cloudy.value = weather ? 1 : 0
    fx.evening.value = night ? 1 : 0
    district.update(x, z, alt, low)
    crossing.update(x, z, low)
    flow.update(x, z, low)
    arena.update(x, z, low)
    if (low !== prevLow || abs(x - prevX) + abs(z - prevZ) > 34) {
      prevX = x
      prevZ = z
      prevLow = low
      for (const [m, c, r] of blocks) {
        const distance = hypot(x - c.x, z - c.z) - r
        m.visible = distance < (low ? 760 : 1190)
        m.count = distance > 680 || low ? Math.ceil(m.instanceMatrix.count * 0.52) : m.instanceMatrix.count
      }
    }
    boats.update(x, z, alt, low)
    banks.update(x, z, low)
  }
}
export function island(scene, data) {
  const root = new T.Group()
  root.name = '小谷围岛 · 飞行视野'
  root.visible = false
  scene.add(root)
  let refresh
  function update(x, z, alt, night = false, weather = 0, low = false, ground = false) {
    if (!refresh) refresh = build(root, data)
    root.visible = true
    refresh(x, z, alt, night, weather, low, ground)
  }
  return { root, update }
}
