import * as T from 'three'

// On signs with a single ink, keep the glyph coverage in one 8-bit channel.
// Store the ink exactly once per vertex instead of repeating it at every
// texel. Multicolour artwork and the editable Blender pass keep their RGBA.
export function coverageAtlas(source) {
  const canvas = source.image
  const { width, height } = canvas
  const rgba = canvas.getContext('2d').getImageData(0, 0, width, height).data
  const alpha = new Uint8Array(width * height)
  for (let i = 0, j = 3; i < alpha.length; i++, j += 4) alpha[i] = rgba[j]
  canvas.width = canvas.height = 1
  source.dispose()
  const t = new T.DataTexture(alpha, width, height, T.RedFormat, T.UnsignedByteType)
  t.flipY = true
  t.generateMipmaps = true
  t.anisotropy = 4
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.needsUpdate = true
  return t
}
export function tintInk(material) {
  material.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader
      .replace('#include <map_fragment>', 'diffuseColor.a *= texture2D(map,vMapUv).r;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= diffuseColor.rgb;')
  }
  material.customProgramCacheKey = () => 'east-lettering-mask-1'
}
