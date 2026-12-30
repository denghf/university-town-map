import fs from 'node:fs'
import { basename, extname } from 'node:path'
import { buildGameBundle } from './build-game.mjs'
import { launchWeb } from './src/web/launch.js'

const folders = {
  '.glb': 'models',
  '.json': 'data',
  '.ktx2': 'textures',
  '.webp': 'textures',
  '.jpg': 'textures',
  '.png': 'textures',
  '.wasm': 'assets',
  '.js': 'assets',
}

// Use stable logical names inside the program. Only the small page manifest
// changes when a model or texture is replaced, so cached JS stays reusable.
function resources(emit, files) {
  return {
    name: 'web-resources',
    setup(build) {
      build.onLoad({ filter: /\.(glb|json|ktx2|webp|jpg|png|wasm)$|basis_transcoder\.js$/ }, ({ path }) => {
        const folder = /^gate-.*\.json$/.test(basename(path)) ? 'chunks' : folders[extname(path)]
        const key = folder + '/' + basename(path)
        const url = emit(folder, path, fs.readFileSync(path))
        if (files.has(key) && files.get(key) !== url) throw Error('Ambiguous web resource ' + key)
        files.set(key, url)
        return { loader: 'js', contents: 'export default __campusAssets[' + JSON.stringify(key) + ']' }
      })
    },
  }
}

export async function webRuntime(emit) {
  const files = new Map()
  const js = await buildGameBundle({ web: true, plugins: [resources(emit, files)] })
  const code = 'export function start(__campusAssets){\n' + js.outputFiles[0].text + '\n}'
  const game = emit('js', 'game.js', code)
  const manifest = Object.fromEntries([...files].sort())
  return '(' + launchWeb.toString() + ')(' + JSON.stringify(game) + ',' + JSON.stringify(manifest) + ')'
}
