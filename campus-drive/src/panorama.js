import * as T from 'three'

// Direct 4K backgrounds and filtered lighting share the two source panoramas.
// Never use a full-size equirectangular as Scene.background: Three converts
// each one to another 2048² x 6 RGBA cube, including all the mip levels.
export function lightingMaps(renderer, tex, handheld, safe = false) {
  const day = (tex.skyDay = tex.day),
    warm = (tex.skyWarm = tex.warm)
  day.wrapS = warm.wrapS = T.RepeatWrapping
  let targets = []
  function filter() {
    for (const target of targets) target.dispose()
    targets = []
    const pmrem = new T.PMREMGenerator(renderer)
    let tile, paint, input
    if (handheld || day.userData?.probe) {
      // Only the convolution source for glossy reflections is downsampled.
      // Reuse one staging image and release it before generating terrain.
      tile = document.createElement('canvas')
      tile.width = safe ? 512 : 1024
      tile.height = tile.width / 2
      paint = tile.getContext('2d', { alpha: false })
      input = new T.CanvasTexture(tile)
      input.colorSpace = T.SRGBColorSpace
      input.wrapS = T.RepeatWrapping
      input.generateMipmaps = false
      input.minFilter = T.LinearFilter
    }
    function bake(source) {
      if (tile) {
        paint.drawImage(source.userData.probe || source.image, 0, 0, tile.width, tile.height)
        input.needsUpdate = true
      }
      const result = pmrem.fromEquirectangular(input || source)
      targets.push(result)
      return result.texture
    }
    tex.day = bake(day)
    tex.warm = bake(warm)
    pmrem.dispose()
    if (tile) {
      input.dispose()
      tile.width = tile.height = 1
    }
  }
  filter()
  return filter
}
