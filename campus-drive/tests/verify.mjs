// Run the test groups sequentially so the graphics and interaction checks
// do not share a GPU queue with another copy of the game. Each test opens
// a clean browser context and owns its own failure criteria.
import { spawnSync } from 'node:child_process'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const suites = {
  mesh: ['airspace', 'corridors', 'riverSurface', 'surfaces', 'finishes'],
  controls: ['layout', 'search', 'controls', 'classMap', 'levelMap'],
  world: [
    'storeys',
    'places',
    'entries',
    'flight',
    'climate',
    'shoulder',
    'ceiling',
    'underground',
    'groves',
    'population',
    'reflections',
    'quay',
  ],
  buildings: [
    'study',
    'studyWings',
    'reading',
    'arena',
    'training',
    'stand',
    'residences',
    'studentHub',
    'press',
    'towers',
    'scienceHall',
    'plaza',
    'northCollege',
    'environment',
    'science',
    'southScience',
  ],
  travel: ['passages', 'journeys'],
  release: ['release', 'guideEntry', 'recovery'],
}
const command = process.argv.slice(2)
const groups = command.length ? command : Object.keys(suites)
for (const g of groups) assert.ok(suites[g], g + ' is not a test group')
const output = '.cache/tests'
fs.mkdirSync(output, { recursive: true })
const errors = []
for (const group of groups) {
  const rows = []
  for (const id of suites[group]) {
    const start = Date.now()
    const r = spawnSync(process.execPath, ['tests/' + id + '.mjs'], {
      encoding: 'utf8',
      maxBuffer: 24 * 1024 * 1024,
    })
    const log = r.stdout + r.stderr
    fs.writeFileSync(output + '/' + id + '.log', log)
    rows.push({ test: id, ok: r.status === 0, seconds: Math.round((Date.now() - start) / 100) / 10 })
    fs.writeFileSync(output + '/' + group + '.json', JSON.stringify(rows, null, 2))
    console.log(group + '/' + id, rows.at(-1).seconds + 's', r.status === 0 ? 'PASS' : 'FAIL')
    if (r.status !== 0) {
      errors.push(id)
      console.log(r.error || log.slice(-920))
    }
  }
}
if (errors.length) throw Error('See .cache/tests for failures in ' + errors.join(', '))
