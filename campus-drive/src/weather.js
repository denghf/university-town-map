import * as T from 'three'
import { coverWidth, coverHeight, coverShader, eastRoofs, roofExposure } from './sysu/cover.js'
import { random } from './shared/math.js'
import { gateRoof, groundRain } from './gateClimate.js'

// Static overhead silhouettes. Keep rain, snow and wet patches out of the
// sheltered drives while the camera moves between the columns.
function rainMask(data) {
  const c = document.createElement('canvas')
  c.width = coverWidth
  c.height = coverHeight
  const g = c.getContext('2d', { willReadFrequently: true })
  g.translate(1380, 1380)
  g.fillStyle = 'white'
  const polygon = (p) => {
    g.moveTo(...p[0])
    for (const v of p) g.lineTo(...v)
    g.closePath()
  }
  for (const b of data.buildings) {
    g.beginPath()
    polygon(b.p)
    b.holes.forEach(polygon)
    g.fill('evenodd')
  }
  for (const r of [
    ...gateRoof,
    [7, -184, 82, 77],
    [65, -424, 25, 240],
    [-87, -106, 94, 52],
    [-87, -184, 94, 39],
    [-188, -492, 82, 82],
  ])
    g.fillRect(...r)
  g.strokeStyle = '#fff'
  g.lineWidth = 3.7
  for (const path of data.bridges) {
    g.beginPath()
    g.moveTo(...path[0])
    path.slice(1).forEach((p) => g.lineTo(...p))
    g.stroke()
  }
  // All consumers need just coverage. A single-channel R8 texture also
  // supplies the CPU exposure query, with no WebGL readbacks while driving.
  eastRoofs(g, polygon)
  const rgba = g.getImageData(0, 0, coverWidth, coverHeight).data,
    roof = new Uint8Array(coverWidth * coverHeight)
  for (let i = 0; i < roof.length; i++) roof[i] = i < coverWidth * 1536 ? rgba[4 * i + 3] : rgba[4 * i]
  c.width = c.height = 1
  const t = new T.DataTexture(roof, coverWidth, coverHeight, T.RedFormat)
  t.minFilter = t.magFilter = T.LinearFilter
  t.needsUpdate = true
  return { tex: t, openAir: (x, z, h) => roofExposure(roof, x, z, h) }
}
const exterior = '(1.-' + coverShader('campusXZ') + ')'
export function climate(scene, data, sun, hemi) {
  const rand = random(731),
    mask = rainMask(data)
  const state = (data.weather = {
    keyDir: { value: new T.Vector3() },
    midnight: { value: 0 },
    cloudOver: { value: 0 },
    wind: { value: 0 },
    clock: { value: 0 },
    rain: { value: 0 },
    soak: { value: 0 },
    snow: { value: 0 },
    cover: { value: mask.tex },
  })
  const C = 4096,
    rain = new Float32Array(C * 8),
    snow = new Float32Array(C * 4)
  for (let i = 0; i < C; i++) {
    const x = rand() * 43,
      y = rand() * 19,
      z = rand() * 43,
      v = 0.25 + rand() * 0.75
    rain.set([x, y, z, v, x, y, z, v], i * 8)
    snow.set([x, y, z, v], i * 4)
  }
  const particles = []
  for (const flakes of [false, true]) {
    const g = new T.BufferGeometry(),
      seed = flakes ? snow : rain
    g.setAttribute('seed', new T.BufferAttribute(seed, 4))
    g.setDrawRange(0, seed.length / 4)
    const m = new T.ShaderMaterial({
      uniforms: state,
      transparent: true,
      depthWrite: false,
      vertexShader: `
   attribute vec4 seed;
   uniform float clock,wind;
   uniform sampler2D cover;
   varying float opacity;
   void main(){
    vec3 p=seed.xyz;
    float k=seed.w,t=clock;
    ${
      flakes
        ? `p.y-=t*(1.25+k*.83);
     p.x+=sin(seed.z+t*1.6)*.46-t*.54*wind;p.z+=cos(seed.x+t)*.38;`
        : `p.y-=t*(12.+k*6.);p.x-=wind*(t*2.63+.36*sin(t*1.7));p.z+=wind*t*.56;`
    }
    vec3 cameraBase=vec3(cameraPosition.x,0.,cameraPosition.z);
    p.xz=mod(p.xz-cameraBase.xz,43.)-21.5+cameraBase.xz;
    float layer=max(0.,cameraPosition.y-8.);
    p.y=mod(p.y-layer,19.)+layer;
    vec2 campusXZ=p.xz;
    float openAir=1.-${coverShader('campusXZ', 'p.y')};
    vec4 view=modelViewMatrix*vec4(p,1.);
    opacity=smoothstep(1.1,3.,-view.z)*(1.-smoothstep(13.,21.,length(view.xz)))*(p.z<-2400.?openAir:max(openAir,step(6.,p.y)));
    ${
      flakes
        ? 'gl_PointSize=clamp(31.*k/max(-view.z,.2),1.25,10.);opacity*=.74*k;'
        : 'p+=vec3(.06*wind,.37,-.016*wind)*mod(float(gl_VertexID),2.)*k;opacity*=k*.37;'
    }
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
      fragmentShader: `varying float opacity;
   void main(){
    float a=opacity;
    ${flakes ? 'a*=1.-smoothstep(.17,.5,length(gl_PointCoord-.5));' : ''}
    gl_FragColor=vec4(.86,.93,1.,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,
    })
    const o = flakes ? new T.Points(g, m) : new T.LineSegments(g, m)
    o.name = flakes ? '雪花' : '雨丝'
    o.visible = false
    o.frustumCulled = false
    o.layers.set(1)
    o.renderOrder = 9
    scene.add(o)
    particles.push(o)
  }
  // Wind-driven strata on an overcast dome. Use a repeating noise tile to
  // avoid evaluating multi-octave procedural noise per fragment.
  const pixels = Uint8Array.from({ length: 256 * 256 }, () => rand() * 255)
  const noise = new T.DataTexture(pixels, 256, 256, T.RedFormat)
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.minFilter = noise.magFilter = T.LinearFilter
  noise.needsUpdate = true
  const panorama = { value: null },
    skyYaw = { value: 0 },
    skyIntensity = { value: 1 }
  const sky = new T.Mesh(
    new T.SphereGeometry(1, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { ...state, noise: { value: noise }, panorama, skyYaw, skyIntensity },
      vertexShader: `varying vec3 ray;
   void main(){ray=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}`,
      fragmentShader: `varying vec3 ray;uniform sampler2D noise,panorama;uniform vec3 keyDir;uniform float clock,rain,midnight,cloudOver,skyYaw,skyIntensity;
   void main(){
    vec3 d=normalize(ray);
    if(cloudOver<.5&&midnight<.8){
     vec2 uv=vec2((atan(d.z,d.x)+skyYaw)*.15915494309+.5,asin(clamp(d.y,-1.,1.))*.318309886+.5);
     uv.y=1.-(1.-uv.y)*${data.tex.skyDay?.userData?.probe ? '1.6' : '1.0'};
     // Correct the panorama seam before mip selection.
     vec2 dx=dFdx(uv),dy=dFdy(uv);
     dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
     vec3 radiance=textureGrad(panorama,uv,dx,dy).rgb*skyIntensity;
     float r=distance(d,keyDir);
     float spread=max(fwidth(r)*.65,.00057);
     float disk=1.-smoothstep(.00466-spread,.00466+spread,r);
     vec3 hue=mix(vec3(1.,.963,.87),vec3(1.,.669,.282),smoothstep(.0,.125,midnight));
     float haze=.33/(1.+310.*r*r)+1.17/(1.+5170.*r*r);
     radiance+=hue*(haze+disk*13.);
     gl_FragColor=vec4(radiance,1.);
     #include <colorspace_fragment>
     return;
    }
    vec2 p=d.xz/(max(d.y,.0)+.10)*.014+vec2(clock*.00013,0.);
    float n=texture2D(noise,p).r*.46+texture2D(noise,p*2.13).r*.29+texture2D(noise,p*4.48).r*.15+texture2D(noise,p*9.2).r*.10;
    vec3 clouds=mix(vec3(.83,.88,.93),vec3(.155,.211,.27),smoothstep(.25,.78,n))*(1.-rain*.42);
    vec3 skyLight=mix(vec3(.56,.67,.73),clouds,smoothstep(.0,.46,d.y));
    if(midnight>.8){
     vec3 horizon=vec3(.034,.068,.125);
     vec3 air=mix(horizon,vec3(.003,.008,.033),smoothstep(-.08,.52,d.y));
     float moon=distance(d,keyDir);
     float veil=smoothstep(.16,.86,n)*(.22+.78*cloudOver);
     air+=vec3(.58,.79,1.)*((1.-smoothstep(.0185,.021,moon))*2.8+.12*exp(-14.*moon))*(1.-cloudOver*.96);
     vec2 starGrid=d.xz/(max(.0,d.y)+.35)*142.;
     float star=texture2D(noise,(floor(starGrid)+.5)/256.).r;
     float flare=exp(-66.*dot(fract(starGrid)-.5,fract(starGrid)-.5));
     air+=vec3(.57,.76,1.)*step(.996,star)*flare*smoothstep(.02,.31,d.y)*(1.-cloudOver);
     skyLight=mix(air,vec3(.057,.073,.109)*(.58+n*.53),veil);
    }
    gl_FragColor=vec4(skyLight,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,
    })
  )
  sky.name = '天穹与层云'
  sky.frustumCulled = false
  sky.renderOrder = 20
  scene.add(sky)
  const runoff = eaveDrops(scene, state, rand)
  let kind = 0
  function set(i, warm) {
    kind = i
    const rain = i === 1,
      snow = i === 2
    state.snow.value = +snow
    state.rain.value = +rain
    if (snow) state.soak.value = 0
    runoff.visible = rain
    state.wind.value = i ? 1 : 0.28
    state.cloudOver.value = i ? 1 : 0
    panorama.value = warm ? data.tex.skyWarm : data.tex.skyDay
    skyYaw.value = scene.backgroundRotation.y
    skyIntensity.value = scene.backgroundIntensity
    particles[0].visible = rain
    particles[1].visible = snow
    if (!i) return
    scene.background = null
    scene.environmentIntensity = rain ? 0.38 : 0.51
    scene.fog.color.setHex(rain ? 0xabbecb : snow ? 0xe2edf0 : 0xc6d7df)
    hemi.color.setHex(warm ? 0xffeedc : 0xe1edfd)
    hemi.intensity = rain ? 1.33 : 1.58
    sun.intensity = rain ? 0.58 : snow ? 0.89 : 1.48
    sun.color.setHex(warm ? 0xffdbc2 : 0xe6f0ff)
  }
  function update(t, base) {
    const dt = Math.max(0, Math.min(0.25, t - state.clock.value))
    const amount = state.soak.value + dt * (kind === 1 ? 0.36 : -0.16)
    state.soak.value = Math.min(1, Math.max(0, amount))
    state.clock.value = t
    scene.fog.density = base * (kind === 1 ? 2.43 : kind === 2 ? 2.9 : kind === 3 ? 1.4 : 1)
  }
  return {
    set,
    update,
    openAir: mask.openAir,
    get kind() {
      return kind
    },
  }
}

// Sparse drops falling from the outer lip of the terrace. One culled
// draw in rain, no new objects or CPU simulation on successive frames.
function eaveDrops(scene, state, rand) {
  const positions = [],
    phases = []
  for (let i = 0; i < 232; i++) {
    const x = 7.1 + 137.8 * rand(),
      phase = rand()
    for (let end = 0; end <= 1; end++) {
      positions.push(x, end * 4.95, -25.88)
      phases.push(phase, end)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('drop', new T.Float32BufferAttribute(phases, 2))
  const m = new T.ShaderMaterial({
    uniforms: state,
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec2 drop;
    uniform float clock,soak,wind;
    varying float alpha;
    void main(){
      float t=fract(drop.x+clock*(.62+drop.x*.27));
      vec3 p=position;
      p.y=4.95*(1.-t*t)+drop.y*t*.19;
      p.xz+=vec2(-.47,.11)*wind*t*t;
      alpha=soak*(.16+.29*t)*(1.-smoothstep(11.,29.,distance(cameraPosition,p)));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader: `varying float alpha;
    void main(){
      gl_FragColor=vec4(.79,.88,.95,alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const drops = new T.LineSegments(g, m)
  drops.name = '南门 / 檐滴'
  drops.layers.set(1)
  drops.renderOrder = 9
  scene.add(drops)
  return drops
}

export function roadSurface(material, d, asphalt) {
  material.customProgramCacheKey = () => (asphalt ? 'wet-asphalt' : 'wet-paving')
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, d.weather, { polish: { value: d.tex.smooth } })
    s.vertexShader =
      'varying vec2 campusXZ;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n campusXZ=position.xz;')
    s.fragmentShader =
      'uniform sampler2D polish,cover;uniform float rain,snow,clock,soak; varying vec2 campusXZ;\n' +
      groundRain +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
   vec4 grain=texture2D(polish,vMapUv*2.67);
   vec4 chip=texture2D(map,vMapUv*${asphalt ? '.57' : '1.'});
   ${asphalt ? 'diffuseColor*=mix(grain*1.36,chip,.25+grain.r*.64);' : 'diffuseColor*=chip;'}
   float wet=0.,puddle=0.;
   if(rain+snow+soak>.0){
    float openAir=${exterior};
    float v=texture2D(polish,campusXZ*.039).g*.7+grain.r*.24+chip.r*.16;
    vec2 low=gateRain(campusXZ);
    wet=mix(rain,soak,low.x)*openAir;
    float pool=low.y*smoothstep(.18,.91,soak);
    puddle=mix(smoothstep(.039,.138,v),pool*${asphalt ? '1.' : '.72'},low.x)*wet;
    diffuseColor.rgb*=1.-wet*.36-puddle*.22;
    if(snow>.0){
     // Remnant wheel paths, compacted centres and dusty shoulders. The
     // asphalt texture is converted to linear values before sampling.
     float drift=texture2D(polish,campusXZ*.097+vec2(.28,.67)).r;
     float w=smoothstep(.014,.105,.73*v+.36*drift);
     float ice=clamp(.25+.74*w+.15*chip.r,0.,.96);
     float granular=texture2D(polish,campusXZ*1.46).g;
     vec3 crust=vec3(.63,.705,.78)*(.69+.47*w+min(.21,granular*1.24));
     diffuseColor.rgb=mix(diffuseColor.rgb,crust,snow*openAir*ice);
    }
   }`
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
           roughnessFactor=mix(roughnessFactor,${asphalt ? '.38' : '.32'},wet)-.24*puddle;`
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
    if(rain>.0&&puddle>.0&&vViewPosition.z<47.){
      vec2 p=campusXZ*1.8;
      vec2 f=fract(p)-.5;
      float a=fract(dot(floor(p),vec2(.443,.713))+clock*1.83);
      float r=length(f)-a*.45;
      vec2 wave=f*sin(r*82.)*exp(-abs(r)*39.)*(1.-a);
      normal=normalize(normal+mat3(viewMatrix)*vec3(wave.x,.0,wave.y)*.56*puddle);
    }`
        )
  }
}
