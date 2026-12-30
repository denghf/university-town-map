import fs from 'node:fs'
import { renderPage } from './build-page.mjs'
import { build } from 'esbuild'

// In-memory scene probes share the production loaders and graphics compatibility hooks.
export function buildGameBundle({ qa = false, web = false, plugins = [], stdin, metafile = false } = {}) {
  return build({
    ...(stdin ? { stdin } : { entryPoints: ['src/main.js'] }),
    metafile,
    write: false,
    bundle: true,
    minify: !stdin,
    format: 'iife',
    target: 'es2022',
    define: { __WEB__: JSON.stringify(web), __TEST__: JSON.stringify(qa), __STATIC_EXTERIOR__: 'false' },
    plugins: [...plugins, appleMips(), fixedStepPhase(!stdin), basisSource],
    loader: {
      '.ktx2': 'base64',
      '.wasm': 'base64',
      '.webp': 'dataurl',
      '.glb': 'binary',
      '.jpg': 'dataurl',
      '.png': 'dataurl',
    },
  })
}

// The game, test runner and film cameras must use the same startup HTML.
export async function buildGame({ qa = false, plugins = [] } = {}) {
  const js = await buildGameBundle({ qa, plugins })
  return renderPage({ game: js.outputFiles[0].text })
}

// Kontra owns the fixed-step clock. Pass the unused fraction of a tick to
// render so the pose stays in phase even on frames that run zero updates.
function fixedStepPhase(required) {
  return {
    name: 'kontra-fixed-step-phase',
    setup(build) {
      let patched = false
      build.onLoad({ filter: /kontra[\\/]kontra\.mjs$/ }, ({ path }) => {
        const code = fs.readFileSync(path, 'utf8')
        const call = /clearFn\(loop\.context\);\s+loop\.render\(\);/g
        if (code.match(call)?.length !== 1 || !code.includes('accumulator -= delta;'))
          throw Error('Review Kontra fixed-step clock')
        patched = true
        return {
          contents: code.replace(call, 'clearFn(loop.context); loop.render(accumulator / delta);'),
          loader: 'js',
        }
      })
      build.onEnd((result) => {
        if (required && !patched && !result.errors.length) throw Error('Missing Kontra fixed-step phase')
      })
    },
  }
}

function appleMips() {
  return {
    // On Apple GPUs the immutable compressed sRGB storage path can return
    // black for every mip above 0. Keep Three's normal sampler, state and
    // disposal code, but upload these 2D maps with compressedTexImage2D.
    name: 'apple-compressed-mips',
    setup(build) {
      let patched = false
      build.onLoad({ filter: /three[\\/]build[\\/]three\.module\.js$/ }, ({ path }) => {
        const code = fs.readFileSync(path, 'utf8')
        const check = 'const useTexStorage = ( texture.isVideoTexture !== true );'
        if (!code.includes(check)) throw Error('Review Three.js compressed texture upload')
        patched = true
        return {
          contents: code.replace(
            check,
            'const useTexStorage = texture.isVideoTexture !== true && !texture.userData.mutableMips;'
          ),
          loader: 'js',
        }
      })
      build.onEnd((result) => {
        if (!patched && !result.errors.length) throw Error('Missing Apple mip compatibility path')
      })
    },
  }
}

const basisSource = {
  name: 'basis-source',
  setup(build) {
    build.onLoad({ filter: /basis_transcoder\.js$/ }, ({ path }) => ({
      contents: fs.readFileSync(path, 'utf8'),
      loader: 'text',
    }))
  },
}
