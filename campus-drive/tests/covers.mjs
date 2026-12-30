// Splash photos are stills from the same playable geometry. No online art.
import fs from 'node:fs'
import sharp from 'sharp'
import { browse, dir } from './browser.mjs'
import { take } from './views.mjs'
const wide = [
  [-478.3, 1.41, -4185.36, -478.2, 4.664, -4148, 29, -481.68, -4175.71, 0.934],
  [-484.2, 1.837, -4184.4, -475.6, 4.79, -4148, 32, -486.02, -4176.82, 1.084],
  [-495, 1.35, -4184.33, -478.6, 4.683, -4147, 31, -495.3, -4176.26, 0.923],
  [-500.44, 1.47, -4184.64, -479.72, 5.013, -4147, 32.5, -499.84, -4176.248, 0.879],
  [-481.86, 1.41, -4181.56, -479.324, 4.896, -4147, 28.5, -484.82, -4174.659, 0.74],
  [-491.677, 1.51, -4184.9, -477.736, 4.754, -4147, 31, -492.1, -4176.44, 0.88, 1],
  [-487.6, 2.41, -4187.92, -478.403, 4.52, -4147, 29.84, -489.746, -4178.37, 1.06],
  [-486.97, 1.676, -4181.88, -478.51, 4.852, -4147, 32.47, -488.372, -4174.383, 0.883, 1],
  [-480.02, 1.516, -4182.58, -480.07, 4.44, -4147, 31.46, -483.772, -4173.891, 0.971],
  [-481.93, 1.64, -4189.32, -482.63, 5.18, -4147, 29.1, -484.39, -4177.52, 1.084],
  [-493.36, 1.82, -4186.92, -482.84, 5.252, -4147, 32.6, -492.671, -4175.17, 0.996],
  [-490.65, 1.687, -4188.88, -482.71, 5.283, -4147, 31.66, -490.675, -4176.73, 0.915, 1],
  [-479.73, 1.76, -4185.11, -483.59, 5.024, -4147, 33.46, -483.304, -4174.28, 0.962],
  [-486.45, 1.598, -4187.98, -482.85, 5.087, -4147, 29.98, -487.947, -4175.685, 0.932, 1],
  [-490.67, 1.831, -4186.992, -481.81, 5.184, -4147, 33.94, -490.681, -4175.25, 0.985],
]
const narrow = [
  [-490.69, 1.28, -4187.3, -490.69, 5.36, -4147, 56, -490.377, -4176.22, 0.93],
  [-492.297, 2.56, -4184.687, -490.69, 5.46, -4147, 58, -491.488, -4174.994, 0.965],
  [-485.13, 2.47, -4183.4, -490.69, 5.476, -4147, 60, -486.163, -4172.66, 1.019, 1],
  [-493.64, 1.656, -4182.39, -490.65, 6.064, -4147, 51, -492.596, -4169.391, 0.93],
  [-487.6, 3.89, -4192.84, -490.81, 6.268, -4147, 52, -488.414, -4181.44, 1.121],
  [-498.299, 2.37, -4191.936, -490.81, 5.941, -4147, 49, -496.326, -4179.717, 1.005],
  [-490.69, 1.53, -4187.3, -490.69, 5.56, -4147, 56, -490.633, -4176.22, 0.93, 1],
  [-490.69, 1.68, -4188.88, -490.69, 5.2, -4147, 57.36, -490.675, -4176.73, 0.915, 1],
  [-490.69, 2.63, -4186.72, -490.69, 5.68, -4147, 60, -490.275, -4176.73, 0.988, 1],
  [-493.97, 1.872, -4187.3, -490.69, 5.36, -4147, 56, -492.511, -4176.62, 1.129, 1],
]
const cinema = [
  [-490.65, 1.687, -4188.88, -475.65, 5.47, -4147, 32.16, -490.675, -4176.73, 0.915, 1],
  [-490.65, 1.687, -4188.88, -478.21, 5.581, -4147, 34.52, -490.675, -4176.73, 0.915, 1],
]
const args = process.argv.slice(2)
const final = args.includes('--save'),
  picks = args.filter((a) => a[0] !== '-')
const render = async (name, list, width, height, columns) => {
  const input = list.map(([x, y, z, a, b, c, ang, u, v, theta, time = 0], i) => [
    name + (i + 1),
    [x, y, z],
    [a, b, c],
    ang,
    false,
    [u, v, theta],
    time,
  ])
  const options = input.filter(([id]) => !picks.length || picks.includes(id))
  if (!options.length) return
  if (final && options.length !== 1) throw Error('Select one photo per aspect ratio')
  await browse({ width, height, quality: 'ultra' }, async ({ page }) => {
    await page.evaluate(() => qa.runtime.stop())
    for (const row of options) {
      const file = dir + '/' + row[0] + '.jpg'
      await take(page, row, file)
      if (final) {
        const dest = 'src/start-' + name + '.webp'
        await sharp(file).webp({ quality: 94, effort: 5 }).toFile(dest)
        console.log(dest, fs.statSync(dest).size)
      }
    }
  })
  const w = name === 'cinema' ? 778 : name === 'wide' ? 436 : 226,
    h = Math.round((w * height) / width),
    cols = Math.min(columns, options.length)
  const items = await Promise.all(
    options.map(async ([id], i) => ({
      input: await sharp(dir + '/' + id + '.jpg')
        .resize(w - 2, h - 2)
        .toBuffer(),
      top: h * Math.floor(i / cols),
      left: w * (i % cols),
    }))
  )
  await sharp({
    create: {
      width: cols * w,
      height: h * Math.ceil(options.length / cols),
      channels: 3,
      background: '#ffffff',
    },
  })
    .composite(items)
    .jpeg({ quality: 92 })
    .toFile(dir + '/' + name + 'list.jpg')
}
await render('cinema', cinema, final ? 3264 : 1560, final ? 1088 : 520, 1)
await render('wide', wide, final ? 2816 : 1248, final ? 1728 : 766, 3)
await render('narrow', narrow, final ? 1152 : 540, final ? 2304 : 1080, 6)
