import { storeysAt, liveFloor, teaching } from './levels.js'
import { $, write } from '../ui/dom.js'
import { northEntrance, places, meters, labels, district, distance, destinations } from './points.js'
import { lookup } from './directory.js'
import { guidance } from './directions.js'
import { chart } from './chart.js'
import { clamp } from '../shared/math.js'

const centers = {
  sysu: [-630, -3460, 1310, 1650],
  gdut: [-439, -644, 2140, 1630],
  town: [-613, -1900, 6240, 5900],
}
export function atlas(ctx, close) {
  const { game, walk, air, data } = ctx,
    { s, tip } = game
  const paint = chart(data, s),
    travel = destinations(ctx)
  const guide = guidance(s, travel.resolve)
  const canvas = $('chart'),
    search = $('find'),
    items = $('places')
  const floors = Array.from(document.querySelectorAll('[data-floor]'))
  const v = { x: 0, z: 0, k: 1, floor: 1 },
    areaButtons = Array.from(document.querySelectorAll('[data-area]'))
  let area,
    selected,
    objective,
    hits = [],
    path = [],
    frame = 0
  const car = () => (s.walking ? walk.lastCar : s.flight ? air.returnVehicle : null)
  function draw() {
    if (!$('atlas').open) return
    const stack = v.k > 2.69 ? storeysAt(v.x, v.z) : null
    const panel = $('levels')
    panel.hidden = !stack
    if (stack) {
      if (stack !== v.stack) {
        v.floor =
          selected && stack.match(selected)
            ? selected.floor
            : stack.inside(s.x, s.z)
              ? liveFloor(stack, s)
              : stack.default || 1
        panel.querySelector('span').textContent = stack.title
        panel.setAttribute('aria-label', stack.title + '楼层')
      }
      panel.classList.toggle('many', stack.num > 7)
      v.floor = clamp(v.floor, 1, stack.num)
      for (const button of floors) {
        const index = Number(button.dataset.floor)
        const label = stack.labels?.[index - 1] || index + 'F'
        if (button.textContent !== label) button.textContent = label
        button.hidden = index > stack.num
        button.setAttribute('aria-pressed', String(v.floor === Number(button.dataset.floor)))
      }
    }
    v.stack = stack
    hits = paint.draw(canvas, v, selected, path, car())
  }
  function resize() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0
        draw()
      })
  }
  function point(p) {
    selected = p
    if (p?.floor) v.floor = p.floor
    $('route').disabled = $('go').disabled = !p
    if (!p) {
      write('selected', '未找到地点')
      write('distance', '请修改搜索内容或在图上选点')
      return
    }
    for (const node of items.children)
      node.setAttribute('aria-pressed', String(node.dataset.key === String(p.key)))
    write('selected', p.name)
    write(
      'distance',
      (p.hill
        ? s.flight
          ? '山顶上空'
          : s.walking
            ? '可沿山路登顶'
            : '开到山脚后步行'
        : (p.simulated ||
              p.training ||
              p.northCollege ||
              p.building === '樱园2号' ||
              p.building?.startsWith('筱园4号') ||
              (p.building?.startsWith('樱园3号') && !p.court)) &&
            !s.flight
          ? p.floor + 'F · 模拟布局 · ' + (s.walking ? '步行可达' : '停车后步行')
          : p.stadium && !s.flight
            ? '体育馆 · 模拟布局 · ' + (s.walking ? '步行可达' : '停车后步行')
            : p.residence && !s.flight
              ? p.floor + 'F · 模拟布局 · ' + (s.walking ? '步行可达' : '停车后步行')
              : p.reading && !s.flight
                ? p.floorLabel + ' · 模拟布局 · ' + (s.walking ? '步行可达' : '停车后步行')
                : p.code
                  ? '教学楼 ' + p.code[0] + ' 座 ' + p.floor + ' 层 · 模拟布局'
                  : p.court
                    ? s.flight
                      ? '内院上空'
                      : s.walking
                        ? '可从楼内步行入院'
                        : '停车后步行入院'
                    : p.outdoor
                      ? s.flight
                        ? '露天区域上空'
                        : s.walking
                          ? '可步行到达'
                          : '停车后步行前往'
                      : p.inner
                        ? s.flight
                          ? '室内 · 飞至楼顶上空'
                          : s.walking
                            ? '室内 · 可步行进入'
                            : '室内 · 停车后步行'
                        : labels[p.area]) +
        '　·　直线 ' +
        meters(distance(s, p))
    )
    write('route', objective === p ? '取消指路' : '指路')
    write(
      'go',
      s.flight
        ? '飞到上空'
        : p.hill
          ? s.walking
            ? '前往山顶'
            : '前往山脚'
          : p.inner && s.walking
            ? p.court
              ? '前往内院'
              : p.outdoor
                ? p.stand && p.floor === 2
                  ? '前往看台'
                  : '移至此处'
                : '进入室内'
            : '移至附近'
    )
  }
  function detailScale(p) {
    return p.hill
      ? Math.min(3.864, Math.max(1.35, canvas.clientWidth / 236))
      : p.code
        ? Math.min(11.5, Math.max(5.1, canvas.clientWidth / 78))
        : p.name.startsWith('公共教学楼')
          ? Math.max(3.1, canvas.clientWidth / 118)
          : p.inner && !p.court
            ? Math.min(10.4, Math.max(4.36, canvas.clientWidth / 90))
            : p.inner
              ? 3.3
              : 0.96
  }
  for (const button of floors)
    button.onclick = () => {
      v.floor = Number(button.dataset.floor)
      if (v.stack) {
        const same = selected && v.stack.match(selected)
        const rows = places.filter((p) => v.stack.match(p) && p.floor === v.floor)
        const landing = same && v.stack.landing?.(selected, v.floor)
        const school = v.stack === teaching && same
        const adjacent = school ? rows.filter((p) => p.building === selected.building && p.code) : rows
        const match =
          school &&
          selected.code &&
          rows.find((p) => p.code === selected.code[0] + v.floor + selected.code.slice(2))
        const room =
          match ||
          (landing && rows.find((p) => p.name === landing)) ||
          adjacent.reduce(
            (best, p) =>
              !best || distance(p, school ? selected : v) < distance(best, school ? selected : v) ? p : best,
            null
          )
        if (room) {
          search.value = room.code || room.name
          list()
          point(room)
          if (!school || distance(room, v) > 7) {
            v.x = room.x
            v.z = room.z
          }
        }
      }
      draw()
    }
  function list() {
    const text = search.value.trim()
    const options = lookup(text, area)
    items.replaceChildren()
    for (const p of options) {
      const row = document.createElement('button')
      row.dataset.key = p.key
      row.textContent =
        (p.inner ? '↳　' : '') +
        (text ? { sysu: '中大', gdut: '广工', town: '全岛' }[p.area] + ' · ' : '') +
        p.name
      const el = document.createElement('small')
      el.textContent = meters(distance(p, s))
      row.append(el)
      row.onclick = () => {
        point(p)
        v.x = p.x
        v.z = p.z
        v.k = Math.max(detailScale(p), v.k)
        draw()
      }
      items.append(row)
    }
    if (!options.length) items.textContent = '没有匹配的地点，请试试校名或楼号'
    items.scrollTop = 0
    return options
  }
  function activeArea(name) {
    area = name
    for (const node of areaButtons) node.setAttribute('aria-pressed', String(name === node.dataset.area))
  }
  function focus(name, p) {
    activeArea(name)
    search.value = ''
    v.floor = liveFloor(storeysAt(s.x, s.z), s)
    const options = list()
    const separation = (p) => Math.hypot(distance(s, p), s.walking ? 3 * ((p.alt || 0) - s.alt) : 0)
    point(p || options.reduce((a, b) => (separation(a) < separation(b) ? a : b)))
    const [x, z, w, h] = centers[name]
    Object.assign(v, { x, z, k: Math.min(canvas.clientWidth / w, canvas.clientHeight / h) })
    draw()
  }
  function open(pin) {
    if (pin) {
      activeArea(pin.area)
      search.value = pin.name
      search.oninput()
      return
    }
    const a = objective?.area || district(data, s.x, s.z)
    focus(a, objective)
  }
  for (const b of areaButtons) b.onclick = () => focus(b.dataset.area)
  search.oninput = () => {
    const options = list()
    if (!options.length) {
      point(null)
      draw()
      return
    }
    point(options[0])
    v.x = selected.x
    v.z = selected.z
    v.k = detailScale(selected)
    draw()
  }
  search.onkeydown = (e) => {
    if (e.key === 'Enter') items.querySelector('button')?.click()
  }
  function zoom(f, a = 0, b = 0) {
    const k = clamp(v.k * f, 0.048, 14)
    v.x += a * (1 / v.k - 1 / k)
    v.z += b * (1 / v.k - 1 / k)
    v.k = k
    resize()
  }
  $('zoomIn').onclick = () => zoom(1.6)
  $('zoomOut').onclick = () => zoom(1 / 1.6)
  $('locate').onclick = () => {
    const stack = s.walking && storeysAt(s.x, s.z)
    const level = liveFloor(stack, s)
    const nearest =
      stack &&
      places
        .filter((p) => stack.match(p) && p.floor === level)
        .reduce((a, p) => (!a || distance(s, p) < distance(s, a) ? p : a), null)
    focus(district(data, s.x, s.z), nearest)
    v.x = s.x
    v.z = s.z
    v.k = stack ? 8.6 : 1.45
    draw()
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    zoom(Math.exp(-e.deltaY * 0.002), e.offsetX - canvas.clientWidth / 2, e.offsetY - canvas.clientHeight / 2)
  }
  const fingers = new Map()
  let moved = false
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, [e.offsetX, e.offsetY])
    moved = fingers.size > 1
  }
  canvas.onpointermove = (e) => {
    const p = fingers.get(e.pointerId)
    if (!p) return
    const x = e.offsetX,
      z = e.offsetY
    if (!moved && Math.hypot(x - p[0], z - p[1]) < 5) return
    moved = true
    if (fingers.size === 1) {
      v.x -= (x - p[0]) / v.k
      v.z -= (z - p[1]) / v.k
      resize()
    } else {
      const q = [...fingers.values()].find((u) => u !== p)
      const d = Math.hypot(q[0] - x, q[1] - z)
      zoom(
        d / Math.max(1, Math.hypot(q[0] - p[0], q[1] - p[1])),
        (x + q[0] - canvas.clientWidth) * 0.5,
        (z + q[1] - canvas.clientHeight) * 0.5
      )
    }
    fingers.set(e.pointerId, [x, z])
  }
  canvas.onpointerup = (e) => {
    fingers.delete(e.pointerId)
    if (moved) return
    const x = e.offsetX,
      z = e.offsetY
    const q = hits.find(
      (h) => Math.hypot(h.x - x, h.z - z) < 11 || (Math.abs(x - h.x) < h.len && z > h.z - 24 && z < h.z - 5)
    )
    if (!q) return
    point(q.p)
    items.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' })
    draw()
  }
  canvas.onpointercancel = canvas.onlostpointercapture = (e) => fingers.delete(e.pointerId)
  $('go').onclick = () => {
    if (!selected) return
    if (!travel.move(selected)) return write('distance', '附近没有安全落点，请选择其他地点')
    objective = null
    path = []
    close()
  }
  $('route').onclick = () => {
    if (!selected) return
    objective = objective === selected ? null : selected
    path = []
    close()
  }
  function tick(t, silent = false) {
    $('guidance').hidden = !objective
    if (objective) {
      const state = guide.update(objective, t)
      path = state.path
      s.guideDistance = state.remaining
      write('meters', state.detail)
      write('guideName', objective.name)
      if (state.reached) {
        tip('已到达' + objective.name + '附近')
        objective = null
        path = []
      }
    } else guide.stop()
    s.destination = objective
    s.guidePath = objective && !s.flight ? path : null
    if (!silent) paint.mini($('mini'), objective, path, car())
  }
  function reset() {
    if (s.flight) {
      air.leave()
      return
    }
    if (s.walking) {
      walk.byCar()
      return
    }
    if (!travel.move(s, true)) travel.move(northEntrance)
  }
  return {
    open,
    resize,
    tick,
    reset,
    travel,
    places,
    guide,
    get path() {
      return path
    },
    get target() {
      return objective
    },
  }
}
