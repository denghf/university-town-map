// Static campus lighting at one metre per texel, made once from the same
// footprints and lamp posts as the game. R is ambient occlusion, G is the
// contribution of street lights and B marks architectural accent lights.
import * as T from 'three'
import { gateFlags } from './rendering/gateFlags.js'
import { carUniforms, carBeam } from './shared/beams.js'
import { eastBeam } from './sysu/shadow.js'
import { beamLimits } from './gateClimate.js'
const { sin, cos } = Math
function field(d, lights) {
  const w = 2048,
    h = 1536,
    c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d', { alpha: false })
  g.fillStyle = '#000'
  g.fillRect(0, 0, w, h)
  g.translate(1460, 1420)
  g.globalCompositeOperation = 'lighter'
  g.lineCap = g.lineJoin = 'round'
  const masks = {}
  function blot(x, z, r, k) {
    const dot = (masks[k] ??= (() => {
      const c = document.createElement('canvas')
      c.width = c.height = 48
      const b = c.getContext('2d'),
        v = b.createRadialGradient(24, 24, 0, 24, 24, 24)
      const color = k === 0 ? '130,0,0' : k === 1 ? '0,228,0' : k === 2 ? '0,0,240' : '210,0,0'
      for (const [j, a] of [
        [0, 0.92],
        [0.22, 0.64],
        [0.48, 0.32],
        [0.72, 0.11],
        [1, 0],
      ])
        v.addColorStop(j, 'rgba(' + color + ',' + a + ')')
      b.fillStyle = v
      b.fillRect(0, 0, 48, 48)
      return c
    })())
    g.drawImage(dot, x - r, z - r, 2 * r, 2 * r)
  }
  function loop(p) {
    g.moveTo(...p[0])
    for (let j = 1; j < p.length; j++) g.lineTo(...p[j])
    g.closePath()
  }
  g.beginPath()
  for (const b of d.buildings)
    for (const part of b.base) {
      loop(part.p)
      for (const hole of part.holes || []) loop(hole)
    }
  for (let a of [
    [-188, -492, 82, 82],
    [-87, -106, 94, 52],
    [-87, -184, 94, 39],
    [7, -106, 82, 46],
  ])
    g.rect(...a)
  for (const [w, v] of [
    [19, 18],
    [10, 44],
    [5, 61],
    [2.45, 89],
  ]) {
    g.strokeStyle = 'rgb(' + v + ',0,0)'
    g.lineWidth = w
    g.stroke()
  }
  for (const [x, z, , height] of d.trees) blot(x, z, height * 0.59, 0)
  for (const [x, z, a] of d.lights) {
    if ((x > 5 && x < 151 && z > -48 && z < 0) || (x > -14 && x < 25 && z > -180 && z < 6)) continue
    let u = x + sin(a) * 1.49,
      v = z + cos(a) * 1.49
    blot(x, z, 1.65, 3)
    blot(u, v, 14.8, 1)
    lights.push(u, 7.055, v)
  }
  // Pools below the covered passages, the university stone and library steps.
  for (let z = -21; z > -179; z -= 14) for (let x of [-1.9, 3.1]) blot(x, z, 9, 2)
  for (let x = 10; x < 142; x += 15) for (let z of [-27, -11]) blot(x, z, 10, 2)
  // Match the existing ceiling fixtures in southernBuildings. The road
  // has paired lights, the wide central arcade has individual pools.
  for (let x = 11.5; x < 144; x += 8.2) for (let z of [-39.1, -44.15]) blot(x, z, 6.55, 2)
  for (let x of [10.7, 27.6, 45.2, 60.1, 69.8, 84.2]) for (let z = -61; z > -108; z -= 15) blot(x, z, 8.3, 2)
  for (let x of [91.58, 96.42]) blot(x, -4.95, 3.3, 2)
  for (let i = 0; i < 6; i++) blot(34 + 18 * i, 6, 17, 2)
  for (let x of [-191, -103]) for (let z = -490; z < -405; z += 11) blot(x, z, 10, 2)
  for (let z of [-494, -406]) for (let x = -180; x < -106; x += 10) blot(x, z, 11, 2)
  for (const q of d.litDoors || []) blot(q.x, q.z, 6.75, 2)
  // Warm spill from the actual recessed fixtures. The standard lighting
  // model already attenuates higher floors, so compensate at the crest.
  for (const [x, y, z] of d.trailLights || []) {
    g.globalAlpha = 0.3 + 0.64 * Math.min(1, y / 7.5) ** 3
    blot(x, z, 4.6, 2)
  }
  g.globalAlpha = 1
  const map = new T.CanvasTexture(c)
  map.flipY = false
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.anisotropy = 2
  return map
}
const prelude = `
 varying vec3 campusWorld;
 uniform float midnight;
 uniform sampler2D plazaLight;
${carUniforms}
 uniform vec4 nearLamp,farLamp;
 float stamp(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
 }
`
const shade = `
 vec2 site=campusWorld.xz;
 float height=campusWorld.y;
 vec2 suv=(site+vec2(1460.,1420.))/vec2(2048.,1536.);
 vec3 mapLight=texture2D(plazaLight,suv).rgb;
 vec3 albedo=diffuseColor.rgb;
 float groundFog=1.-smoothstep(.1,5.,height);
 outgoingLight*=1.-mapLight.r*groundFog*.57;
 if(midnight>0.){
  float accent=mapLight.b;
  vec3 lamps=(vec3(1.,.714,.422)*mapLight.g*1.14+vec3(1.,.61,.315)*accent*.95);
  // Grazing illumination on the podium and colonnades. Restrained falloff
  // keeps the upper floors independent from pavement pools.
  float fall=(1.-smoothstep(3.6,8.8,height));
  outgoingLight+=lamps*midnight*fall*(.045+1.34*albedo);
  if(height>5.7&&site.x>5.&&site.x<91.&&site.y< -29.&&site.y> -110.){
   float column=smoothstep(5.7,8.4,height)*(1.-smoothstep(11.,31.,height));
   outgoingLight+=vec3(1.,.82,.62)*midnight*column*(.069+accent*.36)*albedo;
  }
 }
${carBeam}
`
const windows = `
 if(midnight>.001&&campusWorld.y>1.48){
  float u=dot(site,vec2(.921,.981));
  // Each continuous bank of rooms shares a lamp temperature and blind.
  vec2 id=vec2(floor(u*.19),floor((height-.25)*.273));
  float seed=stamp(id);
  float floorCut=fract((height-.25)*.273);
  float dimmer=mix(.79+.21*step(.08,fract(u*.52)),.983,smoothstep(42.,128.,vViewPosition.z));
  float blind=smoothstep(.0,.12,floorCut)*(1.-smoothstep(.72+.22*seed,1.,floorCut));
  float strength=seed>.63?.89:seed>.41?.39:seed>.24?.09:.006;
  vec3 kelvin=mix(vec3(1.,.61,.29),vec3(.62,.81,.92),smoothstep(.0,1.,stamp(id+5.79)));
  // At night the tiny blind slits alias before the individual rooms do.
  float farWindow=smoothstep(86.,295.,vViewPosition.z);
  float lamp=mix(dimmer*blind*strength,.335,farWindow*.74);
  outgoingLight+=midnight*kelvin*lamp*windowMask;
 }`
const bodyFinish = `
 if(midnight>.0){
  vec3 V=normalize(vViewPosition);
  float edge=1.-clamp(dot(V,normal),0.,1.);
  float gloss=1.-roughnessFactor;
  vec3 tint=vec3(.043,.075,.116);
  float skylight=clamp(normal.y*.5+.48,0.,1.);
  outgoingLight+=midnight*tint*(.18+edge*edge)*(.22+gloss*.92)*skylight;
  for(int j=0;j<2;j++){
  vec4 localLight=j==0?nearLamp:farLamp;
  vec3 relativeLamp=localLight.xyz-campusWorld;
  float r2=dot(relativeLamp,relativeLamp);
  if(localLight.w>.0&&r2<300.){
   vec3 L=mat3(viewMatrix)*normalize(relativeLamp);
   float nl=max(0.,dot(normal,L));
   float fresnel=pow(max(.0,dot(normal,normalize(V+L))),3.+115.*gloss*gloss);
   float light=localLight.w*(1.-smoothstep(25.,293.,r2))*midnight;
   vec3 bulb=vec3(1.,.76,.49);
   outgoingLight+=bulb*light*nl*(.36*albedo+fresnel*(.32+gloss*1.58));
   }
  }
 }`
function lighting(mat, uniforms, kind) {
  if (!mat || !mat.isMeshStandardMaterial || mat.userData.lightField) return
  mat.userData.lightField = true
  // Keep façade variants on the same shader. Only the emissive branch
  // changes between an opaque wall, night window, lamp and school stone.
  const hook = mat.onBeforeCompile,
    key = mat.customProgramCacheKey()
  const shared = ['base', 'glass', 'window', 'rock', 'post'].indexOf(kind)
  const accent = shared >= 0 && (shared > 0 || hook === T.Material.prototype.onBeforeCompile)
  mat.customProgramCacheKey = () =>
    key + '-campus-light-' + (kind === 'vehicle' ? 'paint' : accent ? 'facade' : 'ground')
  mat.onBeforeCompile = function (shader, renderer) {
    hook.call(this, shader, renderer)
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader =
      'varying vec3 campusWorld;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
   #include <project_vertex>
   vec4 sitePoint=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    sitePoint=instanceMatrix*sitePoint;
   #endif
   campusWorld=(modelMatrix*sitePoint).xyz;
  `
      )
    let code = kind === 'vehicle' ? shade + bodyFinish : shade
    if (accent) {
      shader.uniforms.facadeKind = { value: shared }
      shader.fragmentShader = 'uniform float facadeKind;\n' + shader.fragmentShader
      code += `
    if(midnight>.0&&facadeKind>.5){
     if(facadeKind<2.5){
      float windowMask=facadeKind>1.5?
       smoothstep(.82,1.24,(albedo.b+.01)/(albedo.r+.01))*smoothstep(.012,.077,albedo.g):
       smoothstep(.018,.115,albedo.g);
      ${windows}
    }else if(facadeKind<3.5){
      // Projected grazing light narrows near the two fixtures at the bed.
      // The broad upper lobes overlap on the lettering and fade at the rim.
      vec2 base=site-vec2(94.,-6.45);
      float u=dot(base,vec2(.971,.238));
      float front=smoothstep(-.8,.38,dot(base,vec2(-.238,.971)));
      float radius=.51+.29*height;
      float lobe=1.-smoothstep(.13,1.,abs(abs(u)-.95)/radius);
      float flood=(.23+.73*lobe)*front*(1.-smoothstep(2.8,9.6,height));
      outgoingLight+=vec3(1.,.75,.51)*albedo*(.105+flood)*midnight;
     }else{
      outgoingLight+=vec3(1.,.7,.36)*6.*midnight*step(6.98,height)*step(.56,albedo.r);
     }
    }
   `
    }
    shader.fragmentShader =
      prelude +
      shader.fragmentShader.replace('#include <opaque_fragment>', code + '\n#include <opaque_fragment>')
  }
}
function bulbs(scene, lamps, dark) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(lamps, 3))
  const m = new T.ShaderMaterial({
    uniforms: { midnight: dark },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `varying float energy,spread;void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);float d=-p.z;
    gl_Position=projectionMatrix*p;gl_PointSize=clamp(1220./max(1.,d),4.,124.);
    spread=smoothstep(75.,254.,d);energy=smoothstep(1.,4.,d)*(1.-smoothstep(78.,365.,d));
  }`,
    fragmentShader: `uniform float midnight;varying float energy,spread;void main(){
   vec2 uv=gl_PointCoord-.5;float d=length(uv);
   float halo=pow(1.-smoothstep(0.,.49,d),3.)*.28;
   // The centre of a distant bulb spans less than one fragment.
   // Spread the same light over a wider footprint as its screen size drops.
   float radius=1.+.94*spread;
   float c=(1.-smoothstep(.03,.127,length(uv*vec2(.91,1.86))/radius))/(radius*radius);
   float streak=exp(-38.*abs(uv.y)-8.*abs(uv.x))*.21;
   gl_FragColor=vec4(1.,.78,.51,(halo+c+streak)*midnight*energy);
   #include <colorspace_fragment>
  }`,
  })
  const o = new T.Points(g, m)
  o.name = '夜间灯晕'
  o.layers.set(1)
  o.renderOrder = 6
  scene.add(o)
  return o
}
export function illumination(scene, d, doors) {
  const lamps = []
  const obstacles = scene.getObjectByName('广东工业大学 · 南门')?.userData.rects || []
  d.litDoors = doors
  const uniforms = {
    midnight: d.weather.midnight,
    stoneFilm: d.weather.soak,
    plazaLight: { value: field(d, lamps) },
    headVector: { value: new T.Vector4() },
    headlights: { value: new T.Vector3() },
    headReach: { value: new Float32Array(25).fill(46) },
    nearLamp: { value: new T.Vector4(0, 0, 0, 0) },
    farLamp: { value: new T.Vector4(0, 0, 0, 0) },
  }
  const { headVector, headlights, headReach } = uniforms
  d.carLight = { headVector, headlights, headReach }
  d.plazaLight = uniforms.plazaLight.value
  const warm = bulbs(scene, lamps, uniforms.midnight)
  warm.visible = false
  const active = new Set([
    '外墙',
    '挑战路',
    '挑廊',
    '路灯',
    '栏杆',
    '校园停车位',
    '道路',
    '铺装',
    '中环桥面',
    '草地',
    '标线',
    '路缘',
    '工大广场',
  ])
  scene.traverse((o) => {
    if (o.isInstancedMesh && o.name.includes(' · 停放 L')) lighting(o.material, uniforms, 'vehicle')
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return
    const m = o.material,
      n = m?.name || ''
    if (o.name === '南门 / flag') gateFlags(o, d.weather)
    if (n === 'GDUT rock') {
      const hook = m.onBeforeCompile
      m.customProgramCacheKey = () => 'gdut-marker-film'
      m.onBeforeCompile = function (shader, renderer) {
        hook.call(this, shader, renderer)
        shader.fragmentShader =
          'uniform float stoneFilm;\n' +
          shader.fragmentShader.replace(
            '#include <roughnessmap_fragment>',
            `#include <roughnessmap_fragment>
           float film=stoneFilm*(.51+.27*smoothstep(.15,1.6,campusWorld.y));
           roughnessFactor=mix(roughnessFactor,.37,film);
           diffuseColor.rgb*=1.-.23*film;`
          )
      }
    }
    if (n === 'GDUT glass' || n === 'GDUT rock' || n === 'GDUT window') lighting(m, uniforms, n.slice(5))
    else if (n.startsWith('GDUT ') || m.map === d.tex.concrete || active.has(o.name))
      lighting(m, uniforms, o.name === '路灯' ? 'post' : 'base')
  })
  // Keep highlights continuous when the nearest two poles exchange order.
  // As another pole approaches the pair, fade the weakest contribution.
  let px = Infinity,
    pz = Infinity
  function setLight(light, i, r, next) {
    if (i < 0) {
      light.w = 0
      return
    }
    const gap = Math.sqrt(next) - Math.sqrt(r)
    const x = Math.min(1, Math.max(0, gap * 0.27))
    light.set(lamps[i], lamps[i + 1], lamps[i + 2], x * x * (3 - 2 * x))
  }
  function update(s) {
    const night = uniforms.midnight.value,
      car = !s.walking && !s.flight
    warm.visible = night > 0.09
    if (night > 0.0 && !s.flight && Math.abs(s.x - px) + Math.abs(s.z - pz) > 0.25) {
      px = s.x
      pz = s.z
      let a = 400,
        b = 400,
        c = 400,
        first = -1,
        second = -1
      for (let i = 0; i < lamps.length; i += 3) {
        const r = (px - lamps[i]) ** 2 + (pz - lamps[i + 2]) ** 2
        if (r >= c) continue
        if (r < a) {
          c = b
          b = a
          second = first
          a = r
          first = i
        } else if (r < b) {
          c = b
          b = r
          second = i
        } else c = r
      }
      setLight(uniforms.nearLamp.value, first, a, c)
      setLight(uniforms.farLamp.value, second, b, c)
    } else if (s.flight) {
      uniforms.nearLamp.value.w = uniforms.farLamp.value.w = 0
      px = Infinity
    }

    const on =
      s.lamps === 1 ? 1 : s.lamps === 2 ? 0 : night > 0.2 ? 1 : s.weather === 1 || s.weather === 2 ? 0.34 : 0
    uniforms.headVector.value.set(s.x, s.z, sin(s.angle), -cos(s.angle))
    uniforms.headlights.value.set(car ? on : 0, s.alt, s.chassis?.grade || 0)
    if (car && on) {
      beamLimits(obstacles, uniforms.headReach.value, s)
      if (s.z < -2500) eastBeam(uniforms.headReach.value, s)
    }
    return on
  }
  update.vehicle = (body) =>
    body.traverse((o) => {
      if (o.isMesh && !o.isSkinnedMesh) lighting(o.material, uniforms, 'vehicle')
    })
  return update
}
