// Keep commonly used room and building labels searchable alongside full
// names. Prefixes restrict a search to one campus. Without a prefix, a
// place in the active area wins a tie (e.g. 图书馆 or 体育馆).
import { places, labels } from './points.js'
const numerals = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二']
const number = (t) => String(numerals.indexOf(t) + 1)
const short = {
  东校园图书馆: '图书馆 中大图书馆 东图',
  北门牌坊: '中大北门 北门 东校北门 北门广场',
  国家超级计算广州中心: '超算中心 广州超算',
  公共教学楼A座: '教学楼 公教楼 公共教学楼',
  筱园3号: '传院 新传院',
  化学材料综合楼: '化材楼 化材 化学楼',
  兰园6号: '管院 管院楼 管理学院',
  科研广场日晷: '日晷',
  'B625 会议室': 'B625',
  管理学院大堂: '管院大堂',
}
function key(value) {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s\-‐‑–—·、,，()]/g, '')
    .replace(/第([一二三四])食堂/g, (_, n) => '第' + number(n) + '食堂')
    .replace(/([一二三四五六七八九十]{1,2})(?=层|楼|栋|号)/g, (t) => (numerals.includes(t) ? number(t) : t))
    .replace(/(明德园|格致园|慎思园|至善园)(\d{1,2})(?:栋|号(?!楼))/g, '$1$2号楼')
    .replace(/([a-e])(?:座|栋)?([1-5])(?:层|楼|f)?(0[1-6])/g, '$1$2$3')
    .replace(/(\d+)(?:层|f)/g, '$1楼')
}
const campuses = [
  ['sysu', /^(?:中山大学(?:广州校区)?|中大)(?:大学城校区|东校园|东校区|东校)?|^(?:东校园|东校区)/],
  ['gdut', /^(?:广东工业大学|广工)(?:大学城校区)?/],
  ['town', /^(?:广州大学城|全岛)/],
]
const faculties = [
  ['地理科学与规划学院', '地理学院 地院'],
  ['环境科学与工程学院', '环境学院 环院'],
  ['新闻传播学院', '传院 新传院'],
  ['管理学院', '管院'],
  ['化学材料综合楼', '化材楼'],
  ['国家超级计算广州中心', '超算中心'],
]
const shelf = places.map((p) => {
  const title = key(p.name)
  const code = p.code?.toLowerCase()
  const detail = [p.alias, p.building, short[p.name], p.floorLabel].filter(Boolean).join(' ')
  const also = faculties
    .filter(([name]) => detail.includes(name) && !(name === '管理学院' && detail.includes('信息管理学院')))
    .map(([, terms]) => terms)
  const alias = [detail, ...also].join(' ')
  const terms = new Set(alias.split(/\s+/).map(key))
  const campus = key(labels[p.area])
  const preferred = new Set((short[p.name] || '').split(' ').map(key).filter(Boolean))
  return {
    p,
    title,
    code,
    terms,
    campus,
    preferred,
    fields: [title, key(alias), code ? '教学楼' + code : '', code ? '公教楼' + code : ''],
  }
})
export function lookup(value, area) {
  const raw = key(value)
  if (!raw) return places.filter((p) => p.area === area && (!p.code || p.featured) && !p.discussion)
  const scope = campuses.find(([, re]) => re.test(raw))
  const term = scope ? raw.replace(scope[1], '') : raw
  const q = term.replace(/^(?:公共教学楼|教学楼|公教楼|教室)([a-e][1-5]0[1-6])(?:教室)?$/, '$1')
  let words = value.trim().split(/\s+/).map(key)
  if (scope) words[0] = words[0].replace(scope[1], '')
  words = words.filter(Boolean)
  const room = q.match(/^(.+?)([a-e]\d{3})$/)
  if (room) words = room.slice(1)
  const ranking = []
  for (const { p, title, code, terms, campus, preferred, fields } of shelf) {
    // 全岛 has a school-level pin for each participating campus.
    if (title === raw) {
      ranking.push({ p, rank: p.area === area || scope ? -3 : 1.5 })
      continue
    }
    if ((scope && scope[0] !== p.area) || (q !== term && q !== code)) continue
    if (!q) {
      if ((p.code && !p.featured) || p.discussion) continue
      ranking.push({ p, rank: p.name === '北门牌坊' ? -1 : p.major ? 0 : 1 })
      continue
    }
    let rank
    if (q === code || q === title || preferred.has(q)) rank = 0
    else if (title.startsWith(q)) rank = 1
    else if (terms.has(q)) rank = 2
    else if (title.includes(q)) rank = 3
    else if (fields.some((t) => t.includes(q))) rank = 4
    else if (words.length > 1 && words.every((w) => fields.some((t) => t.includes(w))))
      rank = words.some((w) => preferred.has(w)) ? 3.5 : 5
    else if (campus.includes(q)) rank = 5
    else continue
    if (!scope && p.area !== area) rank += 1.5
    ranking.push({ p, rank })
  }
  return ranking.sort((a, b) => a.rank - b.rank).map((o) => o.p)
}
