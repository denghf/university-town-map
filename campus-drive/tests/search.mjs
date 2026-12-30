import assert from 'node:assert/strict'
import { lookup } from '../src/town/directory.js'
import { places } from '../src/town/points.js'
import { browse } from './browser.mjs'
for (const p of places) assert.equal(lookup(p.name, p.area)[0], p, p.name)
const groups = [
  ['图书馆', '东校园图书馆'],
  ['中大北门', '北门牌坊'],
  ['东校区 北门', '北门牌坊'],
  ['中大管理学院', '兰园6号'],
  ['中大图书馆', '东校园图书馆'],
  ['中大化材楼 B625', 'B625 会议室'],
  ['广工体育馆', '体育馆', 'gdut'],
  ['广工 图书馆', '图书馆', 'gdut'],
  ['中山大学广州校区东校园 教学楼 Ｅ 座 ５ 楼 ０３', 'E503 教室'],
  ['教学楼B104', 'B104 教室'],
  ['法学院A101', 'A101 模拟法庭'],
  ['地理学院A104', 'A104 讲学厅'],
  ['信管A104', '信管 A104 讲学厅'],
  ['环境学院A104', 'A104 会议室'],
  ['第３食堂', '第三食堂'],
  ['至善园4栋', '至善园4号楼'],
  ['北院10楼', '北院十楼展廊'],
  ['中大东校园 C 座 2F 06', 'C206 教室'],
  ['B625', 'B625 会议室'],
  ['新闻传播学院 播客间', '播客间'],
  ['D－304', 'D304 教室'],
  ['公共教学楼C206', 'C206 教室'],
  ['全岛 广州美术学院', '广州美术学院', 'town'],
]
for (const [q, name, area = 'sysu'] of groups) {
  const p = lookup(q, 'sysu')[0]
  assert.equal(p?.name, name, q)
  assert.equal(p.area, area, q)
}
assert.equal(lookup('体育馆', 'sysu')[0].area, 'sysu')
assert.equal(lookup('体育馆', 'gdut')[0].area, 'gdut')
assert.equal(lookup('图书馆', 'gdut')[0].area, 'gdut')
assert.equal(lookup('中大图书馆', 'gdut')[0].area, 'sysu')
assert.equal(lookup('教学楼 A999', 'sysu').length, 0)
const codes = places.filter((p) => p.code)
for (const p of codes)
  for (const label of [p.code, '公共教学楼' + p.code, p.code[0] + '座' + p.code.slice(1)])
    assert.equal(lookup(label, 'sysu')[0], p, label)
console.log(
  places.length,
  'exact place matches,',
  codes.length,
  'classrooms x 3 formats,',
  groups.length,
  'other queries'
)
if (!process.argv.includes('--unit'))
  for (const [width, height, mobile] of [
    [1400, 881, false],
    [393, 852, true],
    [852, 393, true],
  ]) {
    await browse({ width, height, mobile, mode: 'walk' }, async ({ page, shot }) => {
      await page.click('#radar')
      for (const [q, name, zone = 'sysu'] of groups) {
        await page.fill('#find', q)
        assert.equal(await page.innerText('#selected'), name, q)
        const key = await page.locator('#places button').first().getAttribute('data-key')
        assert.equal(places[key]?.area, zone, q)
      }
      await page.click('[data-area=gdut]')
      await page.fill('#find', '图书馆')
      assert.equal(await page.innerText('#selected'), '图书馆')
      await page.fill('#find', '中大图书馆')
      assert.equal(await page.innerText('#selected'), '东校园图书馆')
      await page.fill('#find', '教学楼 A999')
      assert.ok((await page.isDisabled('#route')) && (await page.isDisabled('#go')))
      await page.fill('#find', '中大化材楼 B625')
      await page.waitForSelector('#levels button[aria-pressed=true]')
      assert.equal(await page.locator('#levels button[aria-pressed=true]').textContent(), '6F')
      await shot('search-chem-' + width)
      console.log('Scope and lookup checks passed', width, height)
    })
  }
