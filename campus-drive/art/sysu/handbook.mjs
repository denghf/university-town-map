// The guide is optional and independent of the game. When no gameplay
// stills have been captured, render them from the local QA build first.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import sharp from 'sharp'
import { spots } from './guide/spots.mjs'
import { plate, percent } from './guide/plate.mjs'
import { survey } from '../../src/sysu/geo.js'
import { places } from '../../src/town/points.js'
import { lookup } from '../../src/town/directory.js'
import { storeysAt } from '../../src/town/levels.js'

const files = spots.flatMap(([, , list]) => list.map(([id]) => id))
const capture = (id) => '.cache/shots/' + id + '.jpg'
const missing = files.filter((id) => !fs.existsSync(capture(id)))
if (missing.length) {
  if (!fs.existsSync('qa/play.html'))
    execFileSync(process.execPath, ['build.mjs', '--qa'], { stdio: 'inherit' })
  execFileSync(process.execPath, ['tests/views.mjs', ...missing], {
    stdio: 'inherit',
    env: { ...process.env, WIDTH: 1670, HEIGHT: 958, QUALITY: 'ultra' },
  })
}
const pic = (b) => 'data:image/webp;base64,' + b.toString('base64')
const thumb = async (file, width) =>
  pic(await sharp(file).resize({ width, withoutEnlargement: true }).webp({ quality: 88 }).toBuffer())
const sysu = places.filter((p) => p.area === 'sysu')
const labels = new Set(sysu.map((p) => p.name))
assert.equal(labels.size, sysu.length)
const keys = Array.from(labels)
const pin = (name) => {
  const n = keys.indexOf(name)
  assert.ok(n >= 0, name)
  return n
}
const sections = []
for (const [title, short, images] of spots) {
  const frames = []
  for (const [id, name, description] of images) {
    const i = pin(name)
    const { x, z } = sysu[i]
    const src = capture(id)
    frames.push({
      i,
      description,
      point: percent(x, z),
      file: await thumb(src, 1372),
      mini: await thumb(src, 241),
    })
  }
  sections.push({ title, short, frames })
}
const names = ['公共场馆', '兰园', '筱园', '樱园', '明德园', '至善园', '格致园', '慎思园', '室外地点']
const list = survey.buildings.filter((p) => p.kind !== 'link' && p.name)
function section(name) {
  if (name === '国家超级计算广州中心') return 1
  if (name === '化学材料综合楼') return 2
  if (name === '北餐厅楼' || name === '学生活动中心' || name === '校医院门诊部') return 4
  if (name === '南餐厅楼') return 5
  return Math.max(
    0,
    names.findIndex((t) => name.startsWith(t))
  )
}
const sorted = list.slice().sort((a, b) => a.c[1] - b.c[1])
const shown = new Set()
const buildings = sorted.map(({ name, floors }) => {
  const top = pin(name)
  const points = sysu
    .map((p, i) => ({ ...p, i }))
    .filter((p) => p.building === (name === '东田径场看台' ? '东田径场' : name))
  const byFloor = new Map()
  for (const p of points.sort(
    (a, b) => (a.floor || 0) - (b.floor || 0) || a.name.localeCompare(b.name, 'zh-Hans', { numeric: true })
  )) {
    const s = storeysAt(p.x, p.z)
    const tag = p.floor ? p.floorLabel || s?.labels?.[p.floor - 1] || p.floor + 'F' : '室外'
    if (!byFloor.has(tag)) byFloor.set(tag, [])
    byFloor.get(tag).push(p.i)
    shown.add(p.i)
  }
  shown.add(top)
  assert.ok(points.length, name + ' lacks any public point')
  return {
    top,
    group: section(name),
    levels: name === '东校园图书馆' ? 'B1–6F' : floors === 1 ? '1F' : '1–' + floors + 'F',
    rows: Array.from(byFloor),
  }
})
const outside = sysu.map((_, i) => i).filter((i) => !shown.has(i))
// Resolve common abbreviations through the same index as the game.
const synonyms = new Map()
for (const term of [
  '东图',
  '中大北门',
  '中大图书馆',
  '化材楼',
  '超算中心',
  '东校北门',
  '公教楼',
  '地院',
  '管院',
  '传院',
  '新传院',
  '环院',
  '环境学院',
  '地理学院',
]) {
  const p = lookup(term, 'sysu')[0]
  if (p?.area === 'sysu') synonyms.set(p.name, [...(synonyms.get(p.name) || []), term])
}
const alias = sysu.map((p) =>
  [p.alias, p.code, p.building, p.floorLabel, ...(synonyms.get(p.name) || [])].filter(Boolean).join(' ')
)

function record(path) {
  return fs.existsSync(path) ? JSON.parse(fs.readFileSync(path)) : null
}
const journey = record('.cache/journeys.json'),
  passages = record('.cache/passages.json'),
  checked = record('.cache/storeys.json')
const angles = record('.cache/shoulder.json'),
  groups = record('.cache/review/review-all.json')
const blender = record('.cache/blend/check.json')
const stats = []
if (checked && checked.count.sysu === sysu.length)
  stats.push([
    checked.count.floorPlans,
    '可切换楼层',
    '按 ' + checked.count.selectors + ' 组楼层图统计，多座相连的建筑可能共用一组。',
  ])
if (journey?.length >= 9000 && journey.every((p) => p.ok))
  stats.push([
    journey.length,
    '路线测试通过',
    '从北门走到室内及附属地点和山顶再返回，另测跨校驾车、步行、坡道与隧道。',
  ])
if (passages?.results.length >= 8000 && !passages.failed.length)
  stats.push([
    passages.results.length,
    '通路测试通过',
    '将 ' +
      (passages.results.length / 2).toLocaleString('en-US') +
      ' 条手工设置的通路分别正向和反向走通，覆盖备用入口和楼梯。',
  ])
if (angles?.rows.length >= 20000 && !angles.hits.length && !angles.blocked.length)
  stats.push([angles.rows.length, '跟随镜头方向', '在每处落点旋转人物，检测 16 个方向的相机视线。'])
if (
  groups &&
  blender?.groups === Object.entries(groups).length &&
  Object.values(groups).every((q) => !q.errors.length)
)
  stats.push([
    blender.groups,
    'Blender 模型分组',
    '在重新打开的场景中检查各分组。按材质重复使用的贴图坐标另有说明。',
  ])
const collection = { keys, sections, buildings, names, outside, alias, stats }
const base = 'art/sysu/guide/'
const text = (p) => fs.readFileSync(base + p, 'utf8')
const body = text('page.html')
  .replace('/*SKIN*/', () => text('skin.css'))
  .replace('<!--PLATE-->', () => plate())
  .replace('<!--WIDE-->', () => pic(fs.readFileSync('src/start-cinema.webp')))
  .replace('<!--PORTRAIT-->', () => pic(fs.readFileSync('src/start-narrow.webp')))
  .replace('/*INTERFACE*/', () => text('reader.js'))
  .replace('/*CONTENT*/', () => JSON.stringify(collection).replace(/</g, '\\u003c'))
  .replaceAll('<!--TOTAL-->', sysu.length.toLocaleString('en-US'))
  .replaceAll('<!--BUILDINGS-->', buildings.length)
assert.ok(!/NaN|<script[^>]*\bsrc=/i.test(body.slice(0, 900)))
fs.mkdirSync('../交付', { recursive: true })
const target = '../交付/中大东校园导览.html'
fs.writeFileSync(target + '.tmp', body)
fs.renameSync(target + '.tmp', target)
if (fs.existsSync('dist/web/index.html')) {
  const route = 'dist/web/guide.html'
  fs.writeFileSync(route + '.tmp', body.replaceAll('大学城地图.html', 'index.html'))
  fs.renameSync(route + '.tmp', route)
}
console.log(
  'Wrote',
  target,
  Buffer.byteLength(body),
  'bytes,',
  files.length,
  'views,',
  shown.size + outside.length,
  'places,',
  stats.length,
  'test groups'
)
