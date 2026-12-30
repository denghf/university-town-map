import fs from 'node:fs'
import { buildGame, buildGameBundle } from './build-game.mjs'
import { buildWeb } from './build-web.mjs'

const flags = process.argv.slice(2)
const targets = ['--inputs', '--qa', '--web', '--offline', '--all'].filter((flag) => flags.includes(flag))
const target = targets[0] ?? '--offline'
const tag = flags.find((flag) => flag.startsWith('--tag='))?.slice(6)
if (targets.length > 1 || flags.some((flag) => flag !== target && !flag.startsWith('--tag=')))
  throw Error('Choose --offline, --web, --all, --inputs or --qa [--tag=name]')
if (tag !== undefined && (target !== '--qa' || !/^[a-zA-Z0-9_-]+$/.test(tag)))
  throw Error('use --qa --tag=name')

if (target === '--inputs') {
  const { metafile } = await buildGameBundle({ metafile: true })
  console.log(
    JSON.stringify(Object.keys(metafile.inputs).filter((path) => !path.startsWith('node_modules/')))
  )
} else if (target === '--qa') {
  fs.mkdirSync('qa', { recursive: true })
  fs.writeFileSync('qa/' + (tag ? tag + '-' : '') + 'play.html', await buildGame({ qa: true }))
} else {
  if (target !== '--web') {
    const result = await buildGame()
    fs.mkdirSync('dist/offline', { recursive: true })
    fs.writeFileSync('dist/offline/index.html', result)
    // Keep the original single-file path for existing previews, exports and archives.
    fs.writeFileSync('dist/index.html', result)
    console.log('Built single-file game', Buffer.byteLength(result))
  }
  if (target !== '--offline') await buildWeb()
}
