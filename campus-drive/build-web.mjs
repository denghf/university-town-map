import { createHash } from 'node:crypto'
import fs from 'node:fs'
import { parse, join } from 'node:path'
import { webRuntime } from './build-web-assets.mjs'
import { renderPage } from './build-page.mjs'

function webFiles(root) {
  function emit(folder, name, bytes) {
    const digest = createHash('sha256').update(bytes).digest('hex').slice(0, 16)
    const file = parse(name)
    const url = folder + '/' + file.name + '-' + digest + file.ext
    fs.mkdirSync(join(root, folder), { recursive: true })
    fs.writeFileSync(join(root, url), bytes)
    return './' + url
  }
  return emit
}

export async function buildWeb() {
  fs.mkdirSync('dist', { recursive: true })
  const stage = fs.mkdtempSync('dist/.web-')
  try {
    const emit = webFiles(stage)
    const html = renderPage({
      game: await webRuntime(emit),
      image(file, inStyle) {
        const url = emit('images', file, fs.readFileSync('src/' + file))
        return inStyle ? '.' + url : url
      },
      style(file, css) {
        return '<link rel="stylesheet" href="' + emit('css', file, css) + '">'
      },
    })
    fs.writeFileSync(join(stage, 'index.html'), html)
    fs.chmodSync(stage, 0o755)
    // Replace the generated tree as a unit. Do not retain assets from older builds.
    const dest = 'dist/web'
    const previous = stage + '-previous'
    if (fs.existsSync(dest)) fs.renameSync(dest, previous)
    try {
      fs.renameSync(stage, dest)
    } catch (error) {
      if (fs.existsSync(previous)) fs.renameSync(previous, dest)
      throw error
    }
    fs.rmSync(previous, { recursive: true, force: true })
    console.log('Built web game in', dest)
  } finally {
    fs.rmSync(stage, { recursive: true, force: true })
  }
}
