// 南沙港快速 · 海心岗特大桥。Dimensions and approximations: art/riverBridge.md.
import * as T from 'three'
import { Batch } from './geometry.js'
import { bridgeFrame as frame, bridgeDepth as depth, entry, exit, lights } from './riverBridgeProfile.js'
const { min, max, abs, hypot } = Math

// The longitudinal paint is filtered in metres. All 8 lanes, deck joints,
// wheel tracks and lamp pools share one material with the structural mesh.
function concrete(fx) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  m.name = '海心岗 · 混凝土与沥青'
  m.onBeforeCompile = (s) => {
    s.uniforms.rbNight = fx.midnight
    s.uniforms.rbWeather = fx.cloudy
    s.vertexShader =
      'varying vec2 vRBUV;varying vec3 vRBP;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRBUV=uv;vRBP=position;')
    s.fragmentShader =
      `
   varying vec2 vRBUV;
   varying vec3 vRBP;
   uniform float rbNight,rbWeather;
   float rbStripe(float d,float w,float aa){
    return (1.-smoothstep(max(0.,w-aa),w+aa,d))*min(1.,w*1.6/aa);
   }
  ` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
   #include <color_fragment>
   vec3 rbGlow=vec3(0.);
   float rbFog=clamp(rbWeather,0.,1.);
   float rbU=vRBUV.x,rbStation=vRBUV.y;
   vec2 rbAA=max(vec2(.017),.58*fwidth(vRBUV));
   if(rbU>64.){
    float u=rbU-80.;
    float lane=mod(u-.94,3.68);
    float tire=(1.-smoothstep(.14,.78,abs(abs(lane-1.84)-.88)))*clamp(1.5-rbAA.x,0.,1.);
    float dash=rbStripe(abs(mod(rbStation+9.,12.)-6.),2.46,rbAA.y);
    float divider=rbStripe(min(lane,3.68-lane),.10,rbAA.x)*dash*step(1.5,u)*step(u,15.1);
    float edge=rbStripe(min(abs(u-.94),abs(u-15.66)),.115,rbAA.x);
    float joinWeight=smoothstep(690.,805.,abs(rbStation));
    float oldMarks=rbStripe(min(abs(u-5.75),abs(u-12.16)),.135,rbAA.x);
    divider=mix(divider,oldMarks,joinWeight);
    edge*=1.-joinWeight;
    float groove=rbStripe(min(abs(abs(rbStation)-263.),abs(mod(abs(rbStation)-263.+81.,162.)-81.)),.09,rbAA.y);
    float lamp=mod(rbStation+21.,42.)-21.;
    float pool=max(0.,1.-.003*(u-5.)*(u-5.)-.0015*lamp*lamp);
    pool=(.10+.90*pool*pool)*(1.-joinWeight);
    float variation=fract(sin(dot(floor(vec2(u,rbStation)*3.),vec2(31.024,18.162)))*1235.9);
    diffuseColor.rgb*=1.+.095*(variation-.5)*max(0.,1.-rbAA.y);
    diffuseColor.rgb*=(1.-.23*tire-.27*rbFog)*(.79+.21*smoothstep(.25,1.7,min(u,17.9-u)));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.079,.10,.105),joinWeight);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.91,.875,.72),max(divider,edge)*.89);
    if(abs(rbStation)>262.5)diffuseColor.rgb*=1.-.66*groove;
    rbGlow=vec3(.18,.138,.083)*pool*rbNight;
    rbGlow+=vec3(.24,.22,.18)*max(edge,divider)*rbNight;
   }else if(rbU>25.) {
    float rbCast=mod(rbStation+2.87,4.75);
    float drip=.48+.24*sin(rbStation*7.5)+.21*sin(rbStation*12.2);
    float joint=rbStripe(min(rbCast,4.75-rbCast),.033,rbAA.y);
    float soffit=smoothstep(0.,.52,rbU-32.);
    diffuseColor.rgb*=(.64+.39*soffit)*(1.-.13*joint-.145*drip*(1.-min(1.,rbAA.y)));
   }else if(rbU< -2.) {
    rbGlow=rbNight*(rbU< -4.?vec3(1.4,.24,.055):vec3(1.3,.93,.50));
   }else if(rbU< -.5){
    float lift=mod(vRBP.y,3.18);
    float curing=.5+.5*sin(vRBP.y*1.973);
    diffuseColor.rgb*=(.94+.07*curing)*(.91+.09*smoothstep(2.,6.,vRBP.y));
    diffuseColor.rgb*=(.73+.27*smoothstep(.4,4.5,vRBP.y))*(1.-.18*rbStripe(min(lift,3.18-lift),.034,max(.02,fwidth(vRBP.y))));
   }
  `
        )
        .replace('#include <opaque_fragment>', 'outgoingLight+=rbGlow;\n#include <opaque_fragment>')
  }
  return m
}
function tag(b, i, k) {
  for (; i < b.uv.length; i += 2) b.uv[i] = k
}
// Choose a pier bay close to the regular spacing but clear of streets on
// both banks. No iterative work is performed as the camera moves.
function approachBays(region) {
  const roads = []
  for (const [width, height, p] of region.roads) {
    if (height > 12) continue
    for (let i = 2; i < p.length; i += 2) {
      const [x, z, a, b] = p.slice(i - 2, i + 2)
      if (min(x, a) > -1640 || max(x, a) < -1940 || min(z, b) > 935 || max(z, b) < -725) continue
      roads.push([x, z, a - x, b - z, width / 2 + 2.8])
    }
  }
  function clearance(s) {
    let gap = 6
    for (const side of [-1, 1]) {
      const [x, , z] = frame(s).point(8.9 * side)
      for (const [a, b, u, v, w] of roads) {
        const t = max(0, min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1)))
        gap = min(gap, hypot(x - a - u * t, z - b - v * t) - w)
      }
    }
    return gap
  }
  const bays = []
  for (const side of [-1, 1]) {
    const span = (abs(side < 0 ? entry : exit) - 263) / 10
    for (let i = 1; i < 10; i++) {
      const s = side * (263 + i * span)
      let goal = s,
        best = clearance(s)
      if (best < 0)
        for (const delta of [-4, 4, -9, 9, -14, 14, -19, 19]) {
          const score = clearance(s + delta) - abs(delta) * 0.075
          if (score > best) {
            goal = s + delta
            best = score
          }
        }
      bays.push(goal)
    }
  }
  return bays
}
// Work in the existing river shader so the shadow is clipped to the bank,
// moves with the water and costs no extra draw. The low-frequency shape is
// projected from the actual day and dusk sun directions in world.js.
function shadeRiver(root) {
  const surface = root.getObjectByName('珠江 · 沥滘水道')
  if (!surface) return
  const mat = surface.material,
    prepare = mat.onBeforeCompile
  mat.customProgramCacheKey = () => 'haixingang-river-1'
  mat.onBeforeCompile = (shader, renderer) => {
    prepare.call(mat, shader, renderer)
    shader.fragmentShader = shader.fragmentShader.replace(
      'diffuseColor.rgb=water*',
      `
   if(p.x< -1500. && p.x> -2050. && abs(p.y-113.)<370.){
    vec2 dp=p-vec2(-1775.9,113.);
    vec2 uv=vec2(dot(dp,vec2(.994858,.101277)),dot(dp,vec2(-.101277,.994858)));
    vec2 wav=vec2((r-.5)*1.34,(q-.5)*1.06);
    float sc=uv.x+mix(1.211,-2.301,evening)*(47.89-.000085*uv.y*uv.y);
    float deck=1.-smoothstep(15.6,21.8,abs(sc+wav.x));
    vec2 bank=abs(uv+wav)-vec2(19.9,125.);
    float footing=1.-smoothstep(.2,8.,max(bank.x,abs(bank.y)-10.77));
    float shade=max(.57*deck*(1.-.59*cloudy)*(1.-.83*midnight),.44*footing);
    water*=mix(vec3(1.),vec3(.11,.13,.16),shade);
    float ripple=1.-smoothstep(0.,1.7,abs(max(bank.x,abs(bank.y)-10.6)));
    water+=vec3(.12,.17,.17)*ripple*(.36+r)*(1.-.86*midnight);
   }
   diffuseColor.rgb=water*`
    )
  }
}
export function riverBridge(root, region, fx) {
  const core = new Batch(),
    fine = new Batch(),
    m = concrete(fx)
  shadeRiver(root)
  const stations = [entry, -738, -650, -580, -520, -457, -395, -330, -263]
  // Steeper soffits at the piers need closer samples than the road grade.
  for (const side of [-1, 1])
    for (const s of [
      0, 28, 48, 68, 83, 98, 109, 117, 122, 125, 128, 133, 142, 154, 170, 186, 205, 226, 246, 263,
    ])
      stations.push(side * s)
  stations.push(330, 395, 457, 520, 580, 650, 715, 765, exit)
  const cross = [...new Set(stations)].sort((a, b) => a - b).map(frame)
  for (let i = 1; i < cross.length; i++) {
    const a = cross[i - 1],
      b = cross[i],
      approach = abs(a.s + b.s) > 526
    const d1 = approach && abs(a.s) === 263 ? 3.16 : depth(a.s),
      d2 = approach && abs(b.s) === 263 ? 3.16 : depth(b.s)
    for (const side of [-1, 1]) {
      const offset = (p, u) => {
        // Continue the old split median at the southern approach.
        const blend = Math.max(0, Math.min(1, (p.s - 694) / (exit - 694)))
        return side * ((u * p.half) / 17.9 + blend * (1 - u / 17.9) * 2.36)
      }
      const A = (u, h) => a.point(offset(a, u), h),
        B = (u, h) => b.point(offset(b, u), h)
      // Each direction has its own box section. The outer cantilever and
      // dark bevel under its edge stay readable in strong overhead light.
      const edge = [
        [0.14, 0],
        [0.14, -0.43, 0x9d9d95],
        [3.83, -1.09, 0x757773],
        [4.37, null, 0xb1afa5],
        [13.58, null, 0x878881],
        [14.1, -1.09, 0xbcb9ae],
        [17.9, -0.49, 0x8c8c85],
        [17.9, -0.08, 0xdbd7ca],
        [17.9, 0, 0x868681],
      ]
      for (let j = 1; j < edge.length; j++) {
        const [u, h] = edge[j - 1],
          [v, k, c] = edge[j]
        core.quad(A(u, h ?? -d1), B(u, h ?? -d2), B(v, k ?? -d2), A(v, k ?? -d1), c)
        if (j === 3 || j === 5) {
          const y = j === 3 ? 32 : 33
          core.uv.splice(-8, 8, y, a.s, y, b.s, 65 - y, b.s, 65 - y, a.s)
        }
      }
      core.quad(A(0.14, 0), B(0.14, 0), B(17.9, 0), A(17.9, 0), 0x525859)
      core.uv.splice(-8, 8, 80.14, a.s, 80.14, b.s, 97.9, b.s, 97.9, a.s)
      for (const [u, w, h] of [
        [0.36, 0.42, 1.04],
        [17.6, 0.6, 1.18],
      ]) {
        const l = u - w / 2,
          r = u + w / 2
        core.quad(A(l, -0.03), B(l, -0.03), B(l + 0.11, h), A(l + 0.11, h), 0xb9b7ad)
        core.quad(A(r, -0.03), B(r, -0.03), B(r - 0.07, h), A(r - 0.07, h), 0xe6e0cf)
        core.quad(A(l + 0.11, h), B(l + 0.11, h), B(r - 0.07, h), A(r - 0.07, h), 0xfffaee)
        if (u > 10) fine.quad(A(17.91, -0.18), B(17.91, -0.18), B(17.91, -0.31), A(17.91, -0.31), 0x6f7775)
      }
    }
  }
  function pierBox(s, u, y, w, h, l, c, kind = 0, b = core) {
    const p = frame(s),
      [x, , z] = p.point(u),
      i = b.uv.length
    b.box(x, y, z, w, h, l, c, p.angle, kind !== -3)
    if (kind) tag(b, i, kind)
  }
  // Separate paired thin walls per box, with a single common waterline
  // footing. Dark rubber fenders match the archived side-on photograph.
  for (const side of [-1, 1]) {
    const s = side * 125
    pierBox(s, 0, 0.92, 39.5, 2.25, 21.2, 0x686f6c, -1)
    pierBox(s, 0, 2.04, 39.8, 0.3, 21.5, 0xb3b8ac)
    for (const u of [-8.975, 8.975])
      for (const d of [-4.35, 4.35]) {
        const t = s + d,
          top = frame(t).y - depth(t) + 0.44
        pierBox(t, u, top / 2 + 1, 9.4, top - 2, 2.31, 0xbcbab0, -1)
      }
    for (const dir of [-1, 1]) {
      for (let j = -5; j <= 5; j++)
        pierBox(s + j * 1.86, dir * 19.83, 1.14, 0.39, 1.9, 0.46, 0x242f36, 0, fine)
      for (let j = -4; j <= 4; j++)
        pierBox(s + dir * 10.62, j * 4.5, 1.08, 0.57, 1.8, 0.35, 0x30383a, 0, fine)
      const base = frame(s).y
      pierBox(s, dir * 17.96, base - 0.23, 0.27, 0.6, 2.3, 0xe95c25, -5)
    }
  }
  const supports = [-263, 263, ...approachBays(region)]
  for (const s of supports) {
    const p = frame(s),
      join = abs(s) === 263
    for (const dir of [-1, 1]) {
      const u = dir * p.half * 0.501,
        top = p.y - (join ? 4.16 : depth(s) - 0.17)
      pierBox(s, u, top / 2 - 0.55, join ? 6.75 : 4.35, top - 1, join ? 2.94 : 2.45, 0xbab8ae, -1)
      pierBox(s, u, top - 0.88, 10.55, 1.78, join ? 4.3 : 3.48, 0xc2c1b9)
      if (join)
        for (const dx of [-3, 3]) pierBox(s + dir * 0.04, u + dx, top + 0.55, 0.96, 1.24, 2.31, 0x5c6260)
    }
  }
  // One two-arm centre-column light every 42 metres. No per-light shadows,
  // point lights, alpha cards, allocations or per-frame buffer uploads.
  for (const s of lights) {
    const f = frame(s),
      p = f.point
    fine.cyl(f.x, f.y + 0.81, f.z, 0.095, 0.158, 7.45, 0x8f9999, 6)
    for (const dir of [-1, 1]) {
      fine.quad(p(0, 7.69), p(0, 7.94), p(3.8 * dir, 8.89), p(3.8 * dir, 8.75), 0x7d8588)
      fine.quad(
        p(0, 7.93),
        p(3.8 * dir, 8.89),
        p(3.8 * dir, 8.89).map((n, j) => (j === 2 ? n + 0.14 : n)),
        p(0, 7.93).map((n, j) => (j === 2 ? n + 0.14 : n)),
        0xb1b3ac
      )
      pierBox(s, dir * 3.75, f.y + 8.935, 0.87, 0.2, 0.48, 0x757e80, 0, fine)
      pierBox(s, dir * 3.75, f.y + 8.8, 0.76, 0.12, 0.44, 0xfff7d8, -3, fine)
    }
  }
  const body = core.build(root, m, false, false, '海心岗特大桥 · 双幅连续刚构')
  const detail = fine.build(root, m, false, false, '海心岗特大桥 · 灯杆和护舷')
  body.userData.supports = supports
  return {
    body,
    detail,
    update(x, z, low) {
      const dz = max(-698 - z, z - 920, 0),
        dx = abs(x + 1775.9 + 0.1018 * (z - 113))
      const dist = dx * dx + dz * dz
      detail.visible = dist < (low ? 770 : 1280) ** 2
      body.visible = dist < (low ? 1760 : 2400) ** 2
    },
  }
}
