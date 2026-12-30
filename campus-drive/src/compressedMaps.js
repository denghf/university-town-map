// Source images and reproducible encoding options are in encode-ground.mjs.
// The single-file build embeds both the worker and its WASM. Only the worker
// unpacks KTX2 data. It dies after loading, along with its temporary WASM heap.
import * as T from 'three'
import { downloadDecoder } from './web/decoder.js'
import basisSource from 'three/addons/libs/basis/basis_transcoder.js'
import basisBinary from 'three/addons/libs/basis/basis_transcoder.wasm'
import grass from '../assets/ground/grass.ktx2'
import asphalt from '../assets/ground/asphalt.ktx2'
import concrete from '../assets/ground/concrete.ktx2'
import paving from '../assets/ground/paving.ktx2'
import bark from '../assets/ground/bark.ktx2'
import smooth from '../assets/ground/smooth.ktx2'
import trees from '../assets/ground/trees.ktx2'
import grassLite from '../assets/ground/grass.webp'
import asphaltLite from '../assets/ground/asphalt.webp'
import concreteLite from '../assets/ground/concrete.webp'
import pavingLite from '../assets/ground/paving.webp'
import barkLite from '../assets/ground/bark.webp'
import smoothLite from '../assets/ground/smooth.webp'
import treesLite from '../assets/ground/trees.webp'

import day from '../assets/ground/day.ktx2'
import warm from '../assets/ground/warm.ktx2'
import dayLite from '../assets/ground/day.webp'
import warmLite from '../assets/ground/warm.webp'
import dayProbe from '../assets/ground/day-probe.webp'
import warmProbe from '../assets/ground/warm-probe.webp'

// Standalone scene and art probes also compile this module without a web target.
const web = typeof __WEB__ !== 'undefined' && __WEB__
const appleGL =
  /AppleWebKit/.test(navigator.userAgent) &&
  (!/Chrome|Chromium|Android/.test(navigator.userAgent) || /iPhone|iPad|iPod/.test(navigator.userAgent))
const maps = { grass, asphalt, concrete, paving, bark, smooth, trees, day, warm }
const probes = { day: dayProbe, warm: warmProbe }
const lite = {
  grass: grassLite,
  asphalt: asphaltLite,
  concrete: concreteLite,
  paving: pavingLite,
  bark: barkLite,
  smooth: smoothLite,
  trees: treesLite,
  day: dayLite,
  warm: warmLite,
}

// Only single-face UASTC and ETC1S sRGB images with full mip chains are accepted here.
// The worker is self-contained after bundling. Use the original Basis symbol
// as an argument so name mangling cannot alter the external API.
function runWorker(init) {
  let api
  function unpack(str) {
    if (str instanceof Uint8Array) return str
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(str)
    const raw = atob(str),
      out = new Uint8Array(raw.length)
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i)
    return out
  }
  self.onmessage = async ({ data: { wasm, source, code, alpha } }) => {
    let file
    try {
      if (!api) {
        api = await init({ wasmBinary: unpack(wasm) })
        api.initializeBasis()
      }
      file = new api.KTX2File(unpack(source))
      if (
        !file.isValid() ||
        file.getFaces() !== 1 ||
        (alpha && !file.getHasAlpha()) ||
        !file.startTranscoding()
      )
        throw Error('Invalid Basis texture')
      const levels = []
      for (let i = 0; i < file.getLevels(); i++) {
        const info = file.getImageLevelInfo(i, 0, 0)
        const data = new Uint8Array(file.getImageTranscodedSizeInBytes(i, 0, 0, code))
        if (!data.length || !file.transcodeImage(data, i, 0, 0, code, 0, -1, -1))
          throw Error('Invalid Basis mip')
        levels.push({ width: info.origWidth, height: info.origHeight, data })
      }
      postMessage(
        { levels },
        levels.map((level) => level.data.buffer)
      )
    } catch (e) {
      postMessage({ error: String(e) })
    } finally {
      if (file) {
        file.close()
        file.delete()
      }
    }
  }
}

// Numeric codes are Basis Universal transcoder targets, as in Three's
// KTX2Loader. Accept only hardware paths with sRGB and alpha support.
function targetFor(renderer, sky = false) {
  const ext = renderer.extensions
  // Apple WebKit may report ETC2 support but return black for nonzero
  // mip levels. Prefer ASTC even for ETC1S skies, or use the WebP copy.
  if (appleGL) return ext.has('WEBGL_compressed_texture_astc') ? ['ASTC', 10, T.RGBA_ASTC_4x4_Format] : null
  if (sky && ext.has('WEBGL_compressed_texture_etc')) return ['ETC2', 0, T.RGB_ETC2_Format]
  if (!sky && ext.has('WEBGL_compressed_texture_astc')) return ['ASTC', 10, T.RGBA_ASTC_4x4_Format]
  if (ext.has('EXT_texture_compression_bptc')) return ['BC7', 7, T.RGBA_BPTC_Format]
  if (ext.has('WEBGL_compressed_texture_etc'))
    return ['ETC2', 0, T.RGB_ETC2_Format, 1, T.RGBA_ETC2_EAC_Format]
  if (ext.has('WEBGL_compressed_texture_s3tc') && ext.has('WEBGL_compressed_texture_s3tc_srgb'))
    return ['S3TC', 2, T.RGBA_S3TC_DXT1_Format, 3, T.RGBA_S3TC_DXT5_Format]
}
function openWorker(decoder = basisSource) {
  const url = URL.createObjectURL(
    new Blob([decoder, '\n;(', runWorker.toString(), ')(BASIS);'], { type: 'text/javascript' })
  )
  try {
    return new Worker(url)
  } finally {
    URL.revokeObjectURL(url)
  }
}
function transcode(worker, source, code, alpha, wasm) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(Error('Texture decoder timed out')), 8500)
    worker.onerror = (e) => {
      e.preventDefault()
      clearTimeout(timeout)
      reject(Error(e.message))
    }
    worker.onmessage = ({ data }) => {
      clearTimeout(timeout)
      if (data.error) reject(Error(data.error))
      else resolve(data.levels)
    }
    if (web)
      worker.postMessage({ source, code, alpha, wasm }, wasm ? [source.buffer, wasm.buffer] : [source.buffer])
    else worker.postMessage({ source, code, alpha, wasm })
  })
}
export async function loadGroundMaps(
  renderer,
  tex,
  { safe = false, compact = false, onMap = () => {} } = {}
) {
  const ground =
    !safe && typeof Worker === 'function' && typeof WebAssembly === 'object' && targetFor(renderer)
  let worker = null,
    loader = null,
    wasm = basisBinary,
    sources = maps
  if (ground)
    try {
      if (web) {
        const sky = renderer.capabilities.maxTextureSize >= 4096 && targetFor(renderer, true)
        const selected = Object.entries(maps).filter(([name]) => sky || !probes[name])
        const decoder = await downloadDecoder(basisSource, basisBinary, selected)
        worker = openWorker(decoder.source)
        wasm = decoder.binary
        sources = { ...maps, ...decoder.textures }
      } else worker = openWorker()
    } catch (error) {
      if (web) console.warn('使用兼容贴图', String(error))
    }
  try {
    for (const [name, source] of Object.entries(sources)) {
      const alpha = name === 'trees',
        sky = !!probes[name]
      const target = sky
        ? worker && renderer.capabilities.maxTextureSize >= 4096 && targetFor(renderer, true)
        : ground
      let texture,
        format = 'WebP',
        bytes = 0,
        levels = 0
      if (worker && target)
        try {
          const id = alpha && target[3] !== undefined ? 3 : 1
          const mips = await transcode(worker, source, target[id], alpha, wasm)
          wasm = null
          const { width, height } = mips[0]
          texture = new T.CompressedTexture(mips, width, height, target[id + 1])
          if (appleGL) texture.userData.mutableMips = true
          texture.minFilter = T.LinearMipmapLinearFilter
          texture.magFilter = T.LinearFilter
          texture.generateMipmaps = false
          texture.needsUpdate = true
          format = target[0]
          levels = mips.length
          bytes = mips.reduce((total, m) => total + m.data.byteLength, 0)
        } catch (err) {
          worker.terminate()
          worker = null
          console.warn('使用兼容贴图', String(err))
        }
      if (!texture) {
        loader ??= new T.TextureLoader()
        texture = await loader.loadAsync(lite[name])
        levels = Math.floor(Math.log2(texture.image.width)) + 1
        bytes = Math.ceil((texture.image.width * texture.image.height * 4 * 4) / 3)
      }
      texture.name = '校园 · ' + name
      texture.colorSpace = T.SRGBColorSpace
      if (sky) {
        loader ??= new T.TextureLoader()
        const probe = await loader.loadAsync(probes[name])
        texture.userData.probe = probe.image
        texture.wrapS = T.RepeatWrapping
        texture.wrapT = T.ClampToEdgeWrapping
      } else {
        if (!alpha) texture.wrapS = texture.wrapT = T.RepeatWrapping
        texture.anisotropy = alpha || safe ? 4 : 8
      }
      tex[name] = texture
      const { width, height } = texture.image
      onMap({ name, width, height, format, levels, bytes })
      if (compact) await new Promise(requestAnimationFrame)
    }
  } finally {
    worker?.terminate()
  }
}
