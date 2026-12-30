// Exterior scenery in local map metres. The original outline, top edge,
// tower headroom and per-wall reflection buffers stay in island coordinates.
import * as T from 'three'
import { Batch, random, canvasTex } from './geometry.js'
import { rangeGap } from './flightRegion.js'
const { abs, floor, round, min, max, hypot, PI } = Math
const width = 1024,
  height = 1536
const warm = [0xe7ae91, 0xebbc9f, 0xedc7ac, 0xe2a482, 0xe0b399]
const pale = [0xe9e2d4, 0xdde0d8, 0xd9d6c7, 0xdad9d9, 0xdac7af]
const commercial = [0xdef0f2, 0xd8e6ec, 0xd1d7d2, 0xbcd6df]
const factory = [0xf5ba93, 0xe8ac90, 0xdb9982, 0xedb196]
const stone = [0xe4dac9, 0xe2d9bc, 0xdcd9ca, 0xe2ddd4, 0xd8dad7]
const slab = [0xb5b5ad, 0xa1a29d, 0xb7ad9b, 0xb7b8b0, 0xb4b5ad]
const shopNames = [
  '鲜花',
  '早餐店',
  '画材',
  '便利店',
  '糖水铺',
  '五金',
  '面馆',
  '茶饮',
  '书店',
  '小食店',
  '图文',
  '饼家',
  '肠粉',
  '摄影',
  '美术用品',
  '茶餐厅',
]
const shopPaint = ['#255a51', '#a23624', '#27647b', '#c54e2b', '#c28340', '#474846', '#683826', '#337667']
// One opaque, mip-filtered atlas. Store a glass/lighting mask in the alpha
// channel without a second material sampler. Concrete and mullions keep 1.
function atlas() {
  const tex = canvasTex(width, height, (g) => {
    const rand = random(31827),
      pick = (values) => values[floor(rand() * values.length)]
    const rect = (x, y, w, h, c) => {
      g.fillStyle = c
      g.fillRect(x, y, w, h)
    }
    function glow(x, y, w, h) {
      g.globalCompositeOperation = 'destination-out'
      rect(x, y, w, h, 'rgba(0,0,0,.35)')
      g.globalCompositeOperation = 'source-over'
    }
    function fade(x, y, w, h, a, b, along = false) {
      const t = g.createLinearGradient(x, y, along ? x + w : x, along ? y : y + h)
      t.addColorStop(0, a)
      t.addColorStop(1, b)
      rect(x, y, w, h, t)
    }
    function rim(x, y, w, h) {
      rect(x + 1.2, y + 1.9, w, h, '#2b201c63')
      rect(x, y, w, h, '#a7a7a2')
      rect(x, y, w, 1.6, '#efeddf')
      rect(x, y, 1, h, '#d7dad6')
    }
    function air(x, y) {
      rim(x - 1, y - 1, 15, 10)
      rect(x, y, 13, 8, '#dedbd0')
      rect(x + 1, y + 1, 7, 6, '#696f6e')
      for (let i = 1; i <= 6; i += 1.5) rect(x + 1, y + i, 7, 0.54, '#b5bab3')
      rect(x + 10, y + 1.4, 2.5, 1.7, '#90725e')
      rect(x + 1, y + 8.8, 1.8, 2, '#545358')
      rect(x + 11, y + 8.8, 1.8, 2, '#545358')
    }
    function glass(x, y, w, h, n, shade, grille, open) {
      rect(x - 0.8, y - 1, w + 1.6, h + 2.1, '#f0f1e9')
      rect(x, y, w, h, '#1c292c')
      const frame = pick(['#95a19f', '#b6bcba', '#84989c', '#c3c2b8'])
      for (let k = 0; k < n; k++) {
        const u = x + 1 + (k * (w - 1)) / n,
          z = (w - 1) / n - 1.25
        const closed = shade && rand() < 0.32
        const light = closed
          ? '#bfbbb0'
          : open
            ? '#7d9ca5'
            : pick(['#739399', '#56747d', '#67838c', '#48656e'])
        fade(u, y + 1, z, h - 2, light, closed ? '#6f726d' : pick(['#263737', '#1b353c', '#35464a']))
        if (closed) {
          for (let a = 0; a < z; a += 3) rect(u + a, y + 1, 0.88, h - 3, '#30281e31')
        } else if (shade && rand() < 0.55) {
          const d = round(rand() * h * 0.43 + 2)
          rect(u, y + 1, z, d, '#c8bdacb9')
          rect(u, y + 1 + d, z, 0.8, '#d9d5c7')
        }
        glow(u, y + 1, z, h - 2)
        rect(u + z, y + 0.5, 0.96, h - 1, frame)
      }
      fade(x + 1, y + 1, w - 2, min(6, h * 0.3), '#0a1e25a4', '#00000000')
      if (!grille && h > 19) rect(x, y + 6, w, 1.18, frame)
      if (grille) {
        rect(x, y + 1, w, 1.3, '#c8c9c0')
        for (let j = 1; j < w; j += 3.3) rect(x + j, y, 0.86, h, '#c2c8c0cc')
        for (let j = 7; j < h; j += 9) rect(x, y + j, w, 1, '#acaea8c2')
      }
    }
    function balcony(x, y, w, h, plants) {
      rect(x - 2, y - 3, w + 4, h + 6, '#444d4e')
      glass(x + 3, y + 1, w - 6, h - 2, 3, true, false, false)
      if (rand() < 0.61) {
        const n = 1 + floor(rand() * 4)
        rect(x + 1, y + 6, w - 2, 0.7, '#d0d4c6')
        for (let k = 0; k < n; k++) {
          const u = x + 6 + k * 6.5
          rect(
            u,
            y + 6,
            5,
            8 + rand() * 8,
            pick(['#b58a61', '#bbc7c1', '#e1ccc4', '#353c48', '#577882', '#83524a'])
          )
        }
      }
      if (plants) {
        for (let j = 0; j < 3; j++) {
          const u = x + rand() * (w - 7)
          rect(u, y + h - 4, 6, 5, '#a56b4a')
          for (let k = 0; k < 5; k++)
            rect(u + rand() * 5 - 1, y + h - 6 - rand() * 6, 3, 4, pick(['#37523c', '#6a824e', '#405934']))
        }
      }
      rect(x - 2, y + h - 13, w + 4, 14, '#2a38384c')
      for (let k = 0; k <= w; k += 3.7) rect(x + k, y + h - 13, 1, 13, '#c0c5bc')
      rect(x - 2, y + h - 14, w + 4, 1.8, '#c6c7bd')
      rect(x - 3, y + h - 1, w + 6, 5, '#b2b4ab')
      rect(x - 3, y + h - 1, w + 6, 1.7, '#f4f4eb')
      fade(x - 2, y + h + 4, w + 4, 6, '#3a2b2294', '#1b120d03')
    }
    function shop(i) {
      const colour = shopPaint[(i * 5 + floor(i / 4)) % 8]
      rect(0, 0, 128, 64, '#c8bfb0')
      rect(3, 4, 121, 58, '#202b2d')
      if (i === 9 || i === 4) {
        rect(5, 19, 118, 40, '#858c89')
        for (let k = 18; k < 60; k += 2.3) rect(5, k, 117, 0.8, '#464a4d')
      } else {
        glass(6, 19, 116, 39, 5, false, false, true)
        for (let k = 0; k < 7; k++) {
          const x = 8 + rand() * 80
          rect(
            x,
            36 + rand() * 10,
            rand() * 17 + 2,
            rand() * 12 + 1,
            pick(['#ddc1a6a8', '#aa533e88', '#343c3ab4', '#e0cf9490'])
          )
        }
        rect(48, 22, 30, 37, '#202e2e')
        rect(51, 24, 24, 35, '#354444')
        glow(52, 23, 22, 35)
        rect(61, 22, 1.6, 36, '#b0b8af')
        rect(55, 29, 15, 4, '#c8c1b2')
      }
      rect(3, 1, 122, 18, colour)
      rect(2, 0, 124, 1, '#f3e3c6')
      rect(2, 18, 124, 1, '#eee4ca')
      g.font = 'bold 14px sans-serif'
      g.fillStyle = '#fff5db'
      g.textAlign = 'center'
      g.fillText(shopNames[i], 64, 15, 99)
      glow(3, 1, 122, 17)
      if (i % 4 !== 1) {
        fade(0, 19, 128, 8, '#2c3634c0', '#1e231e00')
        rect(2, 18, 124, 3.5, colour)
        for (let k = 3; k < 121; k += 7) rect(k, 18, 3, 3.5, '#fff4d746')
      }
      rect(1, 59, 126, 3, '#979990')
      rect(1, 59, 125, 1, '#cfcdbf')
      fade(0, 0, 8, 64, '#1f161277', '#15172100', true)
    }
    // Plaster, porcelain tile, stacked balconies, campus ribbons, curtain
    // walls, old industrial brickwork, warm masonry and ground-floor shops.
    for (let tile = 0; tile < 8; tile++) {
      const count = tile === 7 ? 4 : 8
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < count; i++) {
          g.save()
          g.translate((tile % 2) * 512 + (i * 512) / count, floor(tile / 2) * 256 + j * 64)
          if (tile === 7) {
            shop(j * 4 + i)
            g.restore()
            continue
          }
          const village = tile < 2,
            tower = tile === 2,
            brick = tile === 5 || tile === 6
          rect(0, 0, 64, 64, brick ? '#d3cbc6' : tower ? '#dfdfdc' : '#e2e4dd')
          if (tile === 0 || brick) {
            const pitch = tile === 5 ? 4.1 : 3.4
            for (let r = 0; r < 16; r++) {
              const y = r * pitch
              rect(0, y, 64, 0.56, '#fff9e773')
              for (let u = (r % 2) * 5; u < 64; u += 10) rect(u, y, 0.5, pitch, '#665d5838')
            }
          }
          if (village) {
            if ((tile === 1 && (i === 1 || i === 5)) || (tile === 0 && i === 3)) balcony(8, 9, 48, 40, true)
            else {
              const narrow = i % 4 === 2,
                w = narrow ? 23 : 34 + round(rand() * 7)
              const x = narrow ? 16 : 8
              glass(x, 12, w, 30, narrow ? 2 : 3, true, rand() < 0.8, false)
              rim(x - 1, 42, w + 2, 1.95)
              if (rand() < 0.64) air(48, 33 + rand() * 11)
              else if (narrow) glass(45, 15, 11, 23, 1, false, true, false)
            }
            if (i === 2 || i === 6) {
              rect(61, 0, 2.3, 64, '#6b6863')
              rect(61.2, 0, 1.6, 64, '#cac2b3')
            }
          } else if (tower) {
            if (i % 3 === 0) balcony(7, 7, 50, 43, rand() < 0.45)
            else {
              glass(6, 7, 37, 39, 3, true, false, false)
              rect(46, 5, 13, 54, '#677678')
              for (let y = 8; y < 58; y += 2.4) rect(46, y, 13, 1.3, '#a9aca7')
              rim(4, 46, 41, 3)
            }
            if (i % 4 === 2) rect(0, 0, 4, 64, '#766960')
          } else if (tile === 4) {
            rect(0, 0, 64, 64, '#486067')
            glass(1, 2, 62, 49, 3, true, false, true)
            rect(0, 51, 64, 2.4, '#aabaa9')
            rect(0, 61, 64, 3, '#819294')
            rect(0, 0, 2, 64, '#adbbbc')
          } else if (tile === 5) {
            glass(4, 8, 56, 20, 4, false, false, false)
            rim(3, 28, 58, 2)
            if (i % 3 === 0) glass(14, 43, 31, 16, 3, false, true, false)
            if (i % 2 === 1) {
              rect(0, 0, 3, 64, '#957e71')
              rect(0, 0, 1.2, 64, '#f3e8d6')
            }
          } else {
            glass(4, 8, tile === 3 ? 57 : 50, 34, 4, true, false, false)
            rect(3, 42, 58, 6, '#707d7c')
            rim(2, 45, 60, 4)
            if (tile === 6) {
              rect(55, 0, 6, 64, '#af9181')
              rect(55, 0, 2.4, 64, '#e8dbca')
            }
          }
          fade(0, 0, 64, 6, '#2e2a2a84', '#322e2e00')
          rect(0, 61, 64, 1.4, '#fcf9e875')
          rect(0, 63, 64, 1, '#181c2347')
          g.restore()
        }
    }
    for (let k = 0; k < 8; k++) {
      g.save()
      g.translate((k % 4) * 256, 1024 + floor(k / 4) * 256)
      roofPaint(k, rand, rect, fade, g)
      g.restore()
    }
  })
  tex.name = '小谷围 · 居住、院校、商业与仓储'
  tex.anisotropy = 2
  return tex
}
// 0..2 village roof terraces, 3 machine deck, 4 warehouse,
// 5 large campus slabs, 6 front paving, 7 raw painted colour.
function roofPaint(k, rand, rect, fade, g) {
  if (k === 7) {
    rect(0, 0, 256, 256, 'white')
    // Three paved strips. Keep the centre white for untextured tank/shaft
    // faces. The service yards stay flush with the surrounding level.
    for (const variant of [0, 1, 2]) {
      const y = [0, 65, 173][variant],
        h = variant === 2 ? 82 : 64
      rect(0, y, 256, h, variant === 2 ? '#787c79' : variant === 1 ? '#9fa69a' : '#c4c1b5')
      for (let i = 0; i < 220; i++) {
        rect(
          rand() * 248,
          y + rand() * (h - 6),
          rand() * 8 + 1,
          rand() * 5 + 1,
          rand() < 0.5 ? '#504d4519' : '#dfd9c81a'
        )
      }
      if (variant === 2) {
        for (let j = 0; j < 7; j++) {
          rect(23 + j * 35, y + 6, 1.7, 54, '#dddcc2')
          if (j < 6) {
            rect(24 + j * 35, y + 58, 35, 2, '#ece3c9')
            rect(33 + j * 35, y + 48, 16, 3, '#3b3933')
            rect(34 + j * 35, y + 48, 10, 1, '#e8c35c')
          }
        }
      } else {
        for (let i = 0; i < 256; i += 12) rect(i, y, 0.85, h, '#736f6459')
        for (let j = 0; j < 63; j += 12) rect(0, y + j, 256, 0.77, '#70685e6b')
        if (variant === 1)
          for (let i = 0; i < 3; i++) {
            rect(i * 80 + 15, y + 11, 72, 22, '#696c5b')
            rect(i * 80 + 17, y + 13, 68, 18, '#576243')
            for (let j = 0; j < 40; j++)
              rect(
                i * 80 + 18 + rand() * 61,
                y + 13 + rand() * 11,
                5,
                6,
                rand() < 0.5 ? '#718151' : '#697e43'
              )
            fade(i * 80 + 14, y + 32, 73, 8, '#473e357e', '#413b3000')
          }
      }
      rect(0, y + 2, 256, 3, '#d4d2c6')
      rect(0, y + 5, 256, 1.4, '#757565')
      fade(0, y + h * 0.5, 256, h * 0.5, '#29261c00', '#2b2c28b0')
    }
    return
  }
  if (k === 6) {
    rect(0, 0, 256, 256, '#b9b3a5')
    for (let y = 0; y < 256; y += 16) {
      rect(0, y, 256, 1, '#77786e')
      for (let x = 0; x < 256; x += 16) rect(x, y, 1, 16, '#a69b8d')
      rect(0, y, 256, 14, y % 32 ? '#e8dfd610' : '#635c5011')
    }
    rect(0, 18, 256, 5, '#e0ba54')
    rect(0, 0, 256, 5, '#77746a')
    rect(0, 4, 256, 4, '#e1dccd')
    for (let x = 28; x < 255; x += 78) {
      rect(x, 8, 24, 10, '#474943')
      for (let j = 2; j < 24; j += 3) rect(x + j, 8, 1, 10, '#949891')
    }
    fade(0, 124, 256, 131, '#423e3700', '#201b1785')
    return
  }
  rect(0, 0, 256, 256, k === 4 ? '#abbcbd' : '#d4d5cd')
  const pitch = k === 4 ? 5 : k < 3 ? 48 : 32
  for (let i = 0; i < 256; i += pitch) {
    rect(i, 0, 1.24, 256, k === 4 ? '#eff3f3' : '#f4f3f3a1')
    rect(i + 1, 0, k === 4 ? 1.42 : 0.7, 256, '#544e4570')
    if (k !== 4) rect(0, i, 256, 1.52, '#817f7d8c')
    else if (i % 80 === 0) rect(i + 9, 8, 12, 240, '#506773')
  }
  for (let i = 0; i < 310; i++) {
    const x = rand() * 225,
      y = rand() * 239
    rect(x, y, rand() * 28 + 1, rand() * 13 + 1, rand() < 0.6 ? '#57524312' : '#ffffec21')
  }
  function plant(x, y, w, h) {
    rect(x + 5, y - 4, w, h, '#33353c64')
    rect(x, y, w, h, '#7b898c')
    rect(x + 0.6, y + 0.6, w - 1.2, h - 1.2, '#dddeda')
    rect(x + w - 1.9, y, 1.1, h, '#929795')
    rect(x, y, 1, h, '#ffffff')
  }
  if (k === 5 || k === 3) {
    for (let j = 0; j < 2; j++) {
      const x = 34 + j * 161,
        y = 64 + j * 54
      rect(7, y, 237, 4, '#606360')
      rect(7, y + 0.8, 235, 2, '#b0b7ad')
      plant(x, y - 12, 26, 44)
      for (let l = 0; l < 3; l++) {
        rect(x + 3, y + l * 13 - 9, 20, 10, '#737e7e')
        for (let i = 0; i < 20; i += 2.3) rect(x + 3 + i, y + l * 13 - 9, 1.1, 10, '#b9bfba')
      }
    }
    if (k === 3) {
      rect(88, 84, 82, 82, '#373b406c')
      rect(94, 92, 77, 72, '#28323767')
    } else for (let i = 0; i < 5; i++) plant(93 + i * 15, 110, 10, 32)
  } else if (k < 3) {
    const u = k === 1 ? 142 : 17,
      v = k === 2 ? 150 : 24
    rect(u + 9, v - 3, 70, 55, '#38393465')
    rect(u, v, 70, 55, '#828984')
    for (let i = 0; i < 70; i += 4) rect(u + i, v, 1, 55, '#a6a7a6')
    rect(6, 174, 244, 2, '#727777')
    rect(6, 176, 244, 2, '#e4e5df')
    for (let i = 0; i < 3; i++) plant(194, 184 + i * 14, 24, 9)
  }
  for (let j = 0; j < 4; j++) {
    rect(0, 0, 256, 5, '#f0ede4')
    rect(1, 5, 254, 3, '#686960')
    fade(1, 6, 254, j < 2 ? 12 : 22, '#34373381', '#33342e00')
    // Same frame on each edge without affecting the origin of the next cell.
    g.translate(256, 0)
    g.rotate(PI / 2)
  }
}
function wallMaterial(map, fx) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, map, side: T.DoubleSide })
  m.name = '小谷围 · 外墙与窗洞'
  m.onBeforeCompile = (s) => {
    s.uniforms.midnight = fx.midnight
    s.uniforms.cloudy = fx.cloudy
    s.vertexShader =
      'attribute vec4 extent; varying vec4 wall;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n wall=extent;')
    s.fragmentShader =
      'varying vec4 wall; uniform float midnight,cloudy;\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
    vec2 cell=wall.xy;
    vec2 du=dFdx(cell);
    vec2 dv=dFdy(cell);
    float seed=floor(abs(wall.w)+.5);
    float data=floor(wall.z+.5);
    float row=mod(data,8.);
    bool shop=wall.w<0. && cell.y<1.;
    bool entry=seed>4096.&&cell.y<1.&&cell.x>1.&&cell.x<2.;
    if(entry){
      row=7.;
      cell=cell*vec2(.49,.645)+vec2(-.245,0.);
      du*=vec2(.49,.645);dv*=vec2(.49,.645);
    }else if(shop){
      row=7.;
      cell.x*=.5;
      du.x*=.5;dv.x*=.5;
    }
    vec2 tile=vec2(mod(row,2.),floor(row*.5));
    vec2 offset=vec2(mod(seed,8.),mod(floor(seed*.125),4.));
    vec2 period=vec2((shop||entry)?4.:8.,4.);
    vec2 p=(cell+offset)/period;
    vec2 span=vec2(.5,1./6.);
    vec2 texel=span/period;
    vec2 at=vec2(0.,5./6.)+vec2(tile.x,-tile.y)*span;
    // Keep mip gradients continuous across the wrap line of a tile.
    vec2 safe=min(vec2(.095),vec2(.002,.004)+max(abs(du),abs(dv))/period*.64);
    vec2 uvMap=at+clamp(fract(p),safe,1.-safe)*span;
    vec4 panel=textureGrad(map,uvMap,du*texel,dv*texel);
    if(!gl_FrontFacing)panel=vec4(.43,.44,.43,1.);
    else if(wall.y>=floor(data*.125)){
     float lip=wall.y-floor(data*.125);
     panel=vec4(vec3(.61+.14*step(.057,lip)),1.);
    }
    float glass=clamp((1.-panel.a)*3.08,0.,1.);
    vec3 albedo=panel.rgb;
    float foot=mix(.68,1.,smoothstep(0.,shop?.65:1.76,wall.y));
    diffuseColor.rgb*=albedo*foot;
   `
        )
        .replace(
          '#include <opaque_fragment>',
          `
    float view=1.-abs(dot(normalize(vViewPosition),normal));
    outgoingLight+=vec3(.043,.074,.084)*glass*(.35+view*view)*(1.-midnight)*(.95-.41*cloudy);
    if(midnight>.01&&glass>.0){
     vec3 n=fract((vec3(floor(cell),seed))*vec3(.1123,.1136,.1031));
     n+=dot(n,n.zxy+21.11);
     float k=fract((n.x+n.y)*n.z);
     vec3 bulb=mix(vec3(1.,.61,.31),vec3(.62,.81,.96),step(.81,k));
     float glow=shop?.63:(k>.72?.57:k>.53?.17:.014);
     vec3 lamp=bulb*glow*(.34+albedo.g*1.62);
     if(shop&&cell.y>.68)lamp=albedo*1.04+vec3(.05,.029,.016);
     outgoingLight+=midnight*glass*lamp;
    }
    #include <opaque_fragment>
   `
        )
  }
  return m
}
function roofMaterial(map) {
  const roof = new T.MeshLambertMaterial({ vertexColors: true, map, side: T.DoubleSide })
  roof.name = '小谷围 · 屋面与门前铺地'
  return roof
}
const uv0 = (tile) => [((tile % 4) * 256 + 2) / width, (tile < 4 ? 258 : 2) / height]
function solidUV(b, k) {
  for (let i = k; i < b.uv.length; i += 2) {
    b.uv[i] = 0.87
    b.uv[i + 1] = 0.068
  }
}
// Actual ring positions are retained even on concave academic buildings.
function top(slab, ring, h, u, c, kind, x, z) {
  const floorY = h - u
  const [s, t] = uv0(kind)
  const n = ring.length
  if (n === 4)
    slab.quad(
      [ring[0][0], floorY, ring[0][1]],
      [ring[1][0], floorY, ring[1][1]],
      [ring[2][0], floorY, ring[2][1]],
      [ring[3][0], floorY, ring[3][1]],
      c,
      252 / width,
      252 / height,
      s,
      t
    )
  else {
    const k = slab.uv.length
    slab.poly({ p: ring }, floorY, c)
    let left = Infinity,
      right = -Infinity,
      near = Infinity,
      far = -Infinity
    for (const [a, b] of ring) {
      left = min(left, a)
      right = max(right, a)
      near = min(near, b)
      far = max(far, b)
    }
    for (let i = k; i < slab.uv.length; i += 2) {
      slab.uv[i] = s + (((slab.uv[i] * 5 - left) / max(1, right - left)) * 252) / width
      slab.uv[i + 1] = t + (((slab.uv[i + 1] * 5 - near) / max(1, far - near)) * 252) / height
    }
  }
  if (h > 31 && n === 4) {
    const k = slab.uv.length
    // The rooftop obstacle bake uses these exact dimensions and centres.
    slab.box(x, h + 1.55 - u * 0.5, z, 7.2, 3.1 + u, 5.8, 0xabaca5, 0, true)
    slab.box(x, h + 3.1, z, 8.2, 0.45, 6.8, 0xeeeeeb, 0, true)
    if (h > 45) slab.box(x, h + 4.89, z, 1.3, 4, 1.3, 0x929fa6, 0, true)
    solidUV(slab, k)
  }
}
// Find the nearest real street in a small grid, once at build time. Put
// shop fronts on the outward side only. The synthetic parcels remain as
// generated, without extra edifices or fictitious streets through them.
function streets(roads) {
  const cells = new Map(),
    key = (i, j) => i + j * 128
  for (const [w, h, p] of roads) {
    if (h || w < 5) continue
    for (let i = 2; i < p.length; i += 2) {
      const x = p[i - 2],
        z = p[i - 1],
        dx = p[i] - x,
        dz = p[i + 1] - z,
        D = dx * dx + dz * dz
      if (D < 0.1) continue
      const s = [x, z, dx, dz, 1 / D, w / 2]
      for (let a = floor((min(x, p[i]) - 47) / 100); a <= floor((max(x, p[i]) + 47) / 100); a++) {
        for (let b = floor((min(z, p[i + 1]) - 47) / 100); b <= floor((max(z, p[i + 1]) + 47) / 100); b++) {
          const k = key(a, b)
          if (!cells.has(k)) cells.set(k, [])
          cells.get(k).push(s)
        }
      }
    }
  }
  return (x, z) => {
    let nearest = 40,
      i = -1
    for (const [a, b, dx, dz, inv, w] of cells.get(key(floor(x / 100), floor(z / 100))) || []) {
      const q = max(0, min(1, ((x - a) * dx + (z - b) * dz) * inv))
      const u = a + q * dx - x,
        v = b + q * dz - z,
        d = hypot(u, v) - w
      if (d < nearest) {
        nearest = d
        i = abs(u) > abs(v) ? (u < 0 ? 0 : 2) : v < 0 ? 3 : 1
      }
    }
    return { side: i, dist: nearest }
  }
}
function forecourt(b, a, c, d, kind = -1, miter = 0) {
  const l = hypot(c[0] - a[0], c[1] - a[1])
  const u = (c[0] - a[0]) / l,
    v = (c[1] - a[1]) / l
  const p = (s, t) => [a[0] + s * u - v * t, 0.041, a[1] + s * v + u * t]
  const [x, y] = uv0(6)
  // The north/south streets use the same thin apron. Flush with the terrain,
  // it stays below the road ribbons at .126 and river surface at .087.
  if (kind === -1)
    b.quad(p(0, 0), p(l, 0), p(l + miter, d), p(-miter, d), 0xe8e5dc, 252 / width, 252 / height, x, y)
  else {
    const n = max(1, round(l / 19)),
      row = [0, 65, 173][kind],
      h = kind === 2 ? 82 : 64
    for (let i = 0; i < n; i++) {
      const u = (l * i) / n,
        v = (l * (i + 1)) / n
      b.quad(
        p(u, 0),
        p(v, 0),
        p(v + (i === n - 1 ? miter : 0), d),
        p(u - (i === 0 ? miter : 0), d),
        0xe9e7df,
        252 / width,
        (h - 3) / height,
        770 / width,
        (256 - row - h + 1.5) / height
      )
    }
  }
}
function kit(index, material) {
  const b = new Batch(),
    tank = 0xb7bfbd,
    rail = 0xc4c6c2,
    white = 0xe2ddd0,
    shade = 0x596569
  const box = (x, y, z, w, h, d, c) => b.box(x, y, z, w, h, d, c, 0, true)
  const bg = (x, z, w, d, c) =>
    b.quad(
      [x - w / 2, 0.027, z - d / 2],
      [x - w / 2, 0.027, z + d / 2],
      [x + w / 2, 0.027, z + d / 2],
      [x + w / 2, 0.027, z - d / 2],
      c
    )
  function vent(x, z, w, d, h) {
    box(x, h * 0.5, z, w, h, d, 0x9a9f9d)
    box(x, h + 0.04, z, w + 0.06, 0.08, d + 0.06, 0xd5d2c9)
    b.quad(
      [x - w * 0.4, h + 0.085, z - d * 0.39],
      [x - w * 0.4, h + 0.085, z + d * 0.39],
      [x + w * 0.4, h + 0.085, z + d * 0.39],
      [x + w * 0.4, h + 0.085, z - d * 0.39],
      shade
    )
  }
  if (index <= 2) {
    // 18 by 19 metre residential parcels. Place raised fixtures on top of
    // their shadows in the roof tile, at or below the original parapet.
    const x = 9 - (((index === 2 ? 150 : 24) + 27.5) * 18) / 256,
      z = -9.5 + (((index === 1 ? 142 : 17) + 35) * 19) / 256
    box(x, 0.53, z, 3.72, 1.06, 5.0, [0xad9f84, 0xc9b49b, 0xd0c4ad][index])
    box(x, 1.135, z, 3.99, 0.15, 5.26, [0x808789, 0x607e88, 0xaba599][index])
    for (let j = -3; j <= 3; j++) {
      const t = x + j * 0.54
      b.quad(
        [t - 0.046, 1.216, z - 2.59],
        [t - 0.046, 1.216, z + 2.59],
        [t + 0.046, 1.216, z + 2.59],
        [t + 0.046, 1.216, z - 2.59],
        0xc0c4be
      )
    }
    const az = z > 0 ? -4 : 3.1,
      ax = x > 0 ? 4.65 : -5.02
    if (index !== 2) {
      bg(ax + 0.22, az - 0.25, 1.69, 1.6, 0x797d79)
      b.cyl(ax, 0.06, az, 0.695, 0.695, 1.02, tank, 8)
      b.cyl(ax, 1.079, az, 0.25, 0.705, 0.16, 0xdde2dd, 8)
      box(ax, 0.3, az + 0.75, 0.14, 0.58, 0.13, shade)
    } else {
      // Sloped collector and connecting pipe on the roof terrace.
      const a = ax - 1.16,
        c = ax + 1.16,
        d = az + 1.94
      for (let i = 0; i < 4; i++) {
        const t = az + i * 0.47
        b.quad([a, 0.28, t], [a, 0.28, t + 0.45], [c, 1.03, t + 0.45], [c, 1.03, t], 0x355268)
      }
      box(c, 0.53, az + 0.94, 0.098, 1.06, d - az, rail)
      box(a, 0.165, az + 0.94, 0.098, 0.33, d - az, rail)
    }
    for (let i = 0; i < 2; i++) vent(-5.58 - i * 1.17, 5.74, 0.88, 1.66, 0.64)
    box(-3.37, 0.09, 0.02, 0.1, 0.18, 17.1, white)
    for (let i = 0; i < 4; i++) {
      // A light coping strip, on the inside of each wall.
      const side = i % 2 ? -1 : 1,
        a = i < 2 ? 8.9 : 9.4
      box(
        i < 2 ? side * a : 0,
        1.326,
        i >= 2 ? side * a : 0,
        i < 2 ? 0.2 : 17.58,
        0.088,
        i >= 2 ? 0.2 : 18.97,
        white
      )
    }
  } else if (index === 3) {
    // Service deck surrounding an existing apartment lift overrun.
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) vent(s * 7.7, 2.61 * k - 2.61, 3.67, 1.88, 0.88)
      box(s * 11.5, 0.12, 0.05, 0.28, 0.24, 16.92, 0x8f969a)
      box(0, 0.12, s * 8.51, 23.28, 0.24, 0.31, white)
      box(0, 1.104, s * 9.86, 34.9, 0.09, 0.28, white)
      box(s * 17.35, 1.104, 0, 0.29, 0.09, 19.4, white)
    }
  } else if (index === 5) {
    for (const side of [-1, 1]) {
      bg(side * 2.2 - 0.23, 0.18, 2.46, 4.01, 0x797c74)
      vent(side * 2.2, 0, 2.04, 3.48, 0.37)
      for (let i = 0; i < 5; i++) {
        const p = side * 2.2 + i * 0.32 - 0.62
        b.quad(
          [p - 0.046, 0.464, -1.42],
          [p - 0.046, 0.464, 1.42],
          [p + 0.046, 0.464, 1.42],
          [p + 0.046, 0.464, -1.42],
          rail
        )
      }
    }
    box(0, 0.057, 1.47, 3.11, 0.114, 0.24, 0x8d928a)
  } else {
    // Rooflights & ventilators lie inside the industrial roof footprint.
    for (let j = -2; j <= 2; j++) {
      const x = j * 10
      for (const s of [-1, 1]) {
        b.quad(
          [x, 0.99, -18],
          [x, 0.99, 18],
          [x + s * 2.4, 0.13, 18],
          [x + s * 2.4, 0.13, -18],
          s > 0 ? 0x76929c : 0xacc5c6
        )
        box(x + s * 2.46, 0.19, 0, 0.14, 0.38, 36.3, 0x64797b)
      }
      box(x, 1.04, 0, 0.28, 0.14, 36.28, white)
      vent(x, -19.82, 3, 1.45, 0.84)
    }
  }
  return b.build(new T.Group(), material, false, false, '模板').geometry
}
// Six compact instance streams replace thousands of separate roof meshes.
// Group by map cells first so that only the local candidates get distance
// tests. A move of 12 m triggers a refresh, never a material rebuild.
function services(root, sites) {
  const bins = new Map(),
    parts = []
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  m.name = '屋面 · 设备与压顶'
  const typeNames = ['金属蓬与水箱', '露台与水箱', '太阳能集热器', '公寓机组', '厂房采光带', '排风机组']
  for (let i = 0; i < 6; i++) {
    const geometry = kit(i, m)
    const mesh = new T.InstancedMesh(geometry, m, max(1, sites[i].length))
    mesh.name = '校外 · ' + typeNames[i]
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.count = 0
    mesh.visible = false
    mesh.frustumCulled = false
    root.add(mesh)
    parts.push(mesh)
    for (const [x, y, z, flip] of sites[i]) {
      const id = floor(x / 160) + floor(z / 160) * 128
      if (!bins.has(id)) bins.set(id, [])
      bins.get(id).push([x, y, z, flip, mesh])
    }
  }
  const frame = new T.Matrix4()
  let px = Infinity,
    pz = Infinity,
    py = Infinity,
    old = false
  return {
    update(x, z, alt, low) {
      if (low === old && abs(px - x) + abs(pz - z) + abs(py - alt) < 12) return
      px = x
      py = alt
      pz = z
      old = low
      for (let mesh of parts) mesh.count = 0
      const r = low ? 148 : 238
      for (let j = floor((z - r) / 160); j <= floor((z + r) / 160); j++) {
        for (let i = floor((x - r) / 160); i <= floor((x + r) / 160); i++) {
          const objects = bins.get(i + j * 128)
          if (!objects) continue
          for (const [a, b, c, flip, mesh] of objects) {
            if ((x - a) ** 2 + (z - c) ** 2 + (alt - b) ** 2 > r * r) continue
            frame.makeScale(flip, 1, flip).setPosition(a, b, c)
            mesh.setMatrixAt(mesh.count++, frame)
          }
        }
      }
      for (let mesh of parts) {
        mesh.visible = !!mesh.count
        if (mesh.count) {
          mesh.instanceMatrix.clearUpdateRanges()
          mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16)
          mesh.instanceMatrix.needsUpdate = true
        }
      }
    },
  }
}
// Sides of an inferred parcel are ordered west, south, east, north. The
// dimensions are the three existing families in art/island-geo.py.
function typology(h, style, p, x, z, index) {
  const w = p[4] - p[0],
    d = p[3] - p[1]
  const block = p.length === 8 && p[0] === p[2] && p[4] === p[6] && p[1] === p[7] && p[3] === p[5]
  if (block && w === 18 && d === 19)
    return { tile: index % 5 < 2 ? 0 : 1, roof: index % 3, drop: 1.38, parcel: true }
  if (block && w === 52 && d === 43) return { tile: 5, roof: 4, drop: 1.22, parcel: true }
  if (style === 2) return { tile: 4, roof: 5, drop: 0.55 }
  if (style === 1 || h > 34) return { tile: 2, roof: 3, drop: 1.16, parcel: block && w === 35 && d === 20 }
  if (z > 730 && h < 16) return { tile: 5, roof: 4, drop: 0.54 }
  if (h <= 11 && abs(x + 821) < 392 && abs(z + 177) < 344)
    return { tile: index % 2, roof: index % 3, drop: 0.56 }
  return { tile: index % 3 === 0 ? 6 : 3, roof: 5, drop: 0.67 }
}
function panel(b, a, c, h, drop, tile, seed, lit, tint) {
  const l = hypot(c[0] - a[0], c[1] - a[1])
  const floors = max(1, round(h / (tile === 5 ? 5.6 : tile < 2 ? 3.23 : 3.64)))
  // Even frontages avoid slicing a sign or door at the end of a block.
  const bays = lit
    ? 2 * max(1, round(l / 7.3))
    : max(1, round(l / (tile === 5 ? 6.3 : tile === 4 ? 3.91 : 3.59)))
  const levels = (floors * h) / max(h - drop + 0.05, 0.61)
  const key = tile + floors * 8,
    id = lit ? -seed : seed
  // The plain UV set is also readable by the static Blender exporter.
  const u = (tile % 2) * 0.5 + 1 / width,
    v = (5 - floor(tile / 2)) / 6 + 1 / height
  b.quad(
    [a[0], 0, a[1]],
    [c[0], 0, c[1]],
    [c[0], h, c[1]],
    [a[0], h, a[1]],
    tint,
    (min(bays, 8) * 64) / width - 2 / width,
    (min(floors, 4) * 64) / height - 2 / height,
    u,
    v
  )
  b.cells.push(0, 0, key, id, bays, 0, key, id, bays, levels, key, id, 0, levels, key, id)
}
// Skip courtyards, odd concave parcels and the centre lift house. The
// closest boundary must be outside the whole 4.4 metre plant circle.
function roofPlant(ring, x, z, shaft) {
  function fits(x, z) {
    let inside = false
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [a, b] = ring[i],
        [c, d] = ring[j],
        dx = c - a,
        dz = d - b
      if (b > z !== d > z && x < a + ((z - b) * dx) / dz) inside = !inside
      const t = max(0, min(1, ((x - a) * dx + (z - b) * dz) / max(0.001, dx * dx + dz * dz)))
      if ((x - a - t * dx) ** 2 + (z - b - t * dz) ** 2 < 19.36) return false
    }
    return inside
  }
  if (!shaft && fits(x, z)) return [x, z]
  for (let i = 0; i < ring.length; i++) {
    const [u, v] = ring[i],
      a = (x + u) * 0.5,
      b = (z + v) * 0.5
    if (shaft && abs(x - a) < 8.6 && abs(z - b) < 7.9) continue
    if (fits(a, b)) return [a, b]
  }
}
export function islandFacades(root, buildings, rand, fx, region) {
  const map = atlas(),
    sectors = new Map(),
    sites = Array.from({ length: 6 }, () => [])
  const wall = wallMaterial(map, fx),
    roof = roofMaterial(map)
  const frontages = new Map()
  const [X, Z] = region.bounds,
    front = streets(region.roads)
  for (const [h, style, p] of buildings) {
    if (p.length < 6 || !h) continue
    const id = floor((p[0] - X) / 1450) + floor((p[1] - Z) / 1450) * 10
    if (!sectors.has(id)) {
      const b = new Batch()
      b.cells = []
      sectors.set(id, [b, new Batch()])
    }
    const [fac, deck] = sectors.get(id)
    const n = p.length / 2,
      ring = []
    let sx = 0,
      sz = 0,
      area = 0
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      ring.push([p[i], p[i + 1]])
      sx += p[i]
      sz += p[i + 1]
      area += p[j] * p[i + 1] - p[i] * p[j + 1]
    }
    const x = sx / n,
      z = sz / n
    // Keep the exact number and order of random draws used by the old
    // skyline. River traffic and every subsequent tree depend on this stream.
    const paint = style === 2 ? 0.82 : rand(),
      cover = rand()
    const hash = (Math.imul(round(x * 10), 32337791) ^ Math.imul(round(z * 10), 53413613)) >>> 0
    const { tile, roof: kind, drop, parcel } = typology(h, style, p, x, z, hash)
    const colors =
      tile === 0
        ? warm
        : tile === 1
          ? pale
          : tile === 4
            ? commercial
            : tile === 5
              ? factory
              : tile === 6
                ? warm
                : stone
    const tint = colors[floor(paint * colors.length)]
    const close = rangeGap(x, z) < 260
    const side = parcel && close ? front(x, z) : null
    const frontSide = side && tile <= 1 && side.dist < 38 ? side.side : -1
    const yard = kind < 3 ? 2.83 : 6.2
    const size = side ? min(yard, (side.dist - (kind < 3 ? 13.1 : kind === 3 ? 20.2 : 33.8)) * 0.72) : 0
    const paving = size > 0.95 ? size : 0
    for (let j = 0; j < n; j++) {
      const a = ring[j],
        c = ring[(j + 1) % n],
        l = hypot(c[0] - a[0], c[1] - a[1])
      const retail =
        (j === frontSide && (side.dist < 29 || paint < 0.36)) || (tile === 4 && l > 8 && hash % 3 === j % 3)
      const doorway = !retail && l > 9 && j === hash % n
      const seed = 1 + ((hash + 73 * j) % 2039) + (doorway ? 4096 : 0)
      // Neighbouring mapped outlines can overlap with different heights.
      // Keep the full-height exterior when two panels share their directed
      // baseline. Do not discard oppositely facing walls or rooftop steps.
      const left = area > 0 ? c : a,
        right = area > 0 ? a : c
      const key = left.join(',') + '|' + right.join(',')
      if ((frontages.get(key)?.[3] ?? -Infinity) < h)
        frontages.set(key, [fac, left, right, h, drop, tile, seed, retail, tint])
      if (j === frontSide) forecourt(deck, a, c, paving || min(3.9, max(1.25, side.dist - 13.1)), -1, paving)
      else if (paving)
        forecourt(
          deck,
          a,
          c,
          paving,
          kind >= 3 && paving > 4 && j % 2 === 1 ? 2 : (j + hash) % 3 === 0 ? 1 : 0,
          paving
        )
    }
    const flip = parcel && hash % 11 < 5 ? -1 : 1
    const deckRing = flip === 1 ? ring : [ring[2], ring[3], ring[0], ring[1]]
    const tone = kind === 4 ? 0xd2dddb : slab[floor(cover * slab.length)]
    top(deck, deckRing, h, drop, tone, kind, x, z)
    if (parcel && close) sites[kind].push([x, h - drop, z, flip])
    else if (close && h >= 11 && kind >= 3) {
      const site = roofPlant(ring, x, z, h > 31 && n === 4)
      if (site) sites[5].push([site[0], h - drop, site[1], hash % 2 ? 1 : -1])
    }
  }
  for (const args of frontages.values()) panel(...args)
  for (const [fac, deck] of sectors.values()) {
    const mesh = fac.build(root, wall, false, false, '校外 · 建筑立面')
    mesh.geometry.setAttribute('extent', new T.Float32BufferAttribute(fac.cells, 4))
    deck.build(root, roof, false, false, '校外 · 屋顶')
  }
  const tanks = new Batch()
  for (const [x, z, r] of region.tanks) {
    tanks.cyl(x, 0.41, z, r * 0.994, r, 13, 0xe4e1da, 12)
    tanks.cyl(x, 10, z, r + 0.16, r + 0.16, 0.89, 0x80858a, 12)
    tanks.cyl(x, 13.34, z, 1.4, r, 1.59, 0xcdbfae, 12)
  }
  solidUV(tanks, 0)
  tanks.build(root, roof, false, false, '南岸 · 设施')
  return services(root, sites)
}
