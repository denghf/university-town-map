// Pack eight clean, unbranded game captures into a texture atlas. The
// exhibition contains only original views of the model, no external photos.
import sharp from 'sharp'
import fs from 'node:fs'
const names = ['axis', 'library', 'ying', 'bridge', 'swimpool', 'stand', 'nsccNight', 'nightArch']
const atlas = sharp({ create: { width: 1200, height: 1440, channels: 3, background: '#101820' } })
const layers = []
for (const [i, name] of names.entries()) {
  const file = '.cache/shots/' + name + '.jpg'
  if (!fs.existsSync(file))
    throw Error('Run node tests/views.mjs ' + names.join(' ') + ' before refreshing the gallery')
  const input = await sharp(file).resize(600, 360, { fit: 'cover' }).png().toBuffer()
  layers.push({ input, left: (i % 2) * 600, top: Math.floor(i / 2) * 360 })
}
await atlas.composite(layers).webp({ quality: 90 }).toFile('src/sysu/campus-prints.webp')
