// No network, storage or server needed. The game checks the fragment
// against its own table, so a link never supplies arbitrary coordinates.
;(() => {
  const { keys, sections, buildings, names, outside, alias, stats } = catalog
  const byId = (id) => document.getElementById(id)
  function el(tag, value) {
    const item = document.createElement(tag)
    if (value !== undefined) item.textContent = value
    return item
  }
  const pad = (n) => String(n + 1).padStart(2, '0')
  const url = (i) => '大学城地图.html#place=' + encodeURIComponent(keys[i])
  function toggle(parent, selection) {
    for (const [i, item] of Array.from(parent.children).entries()) {
      item.setAttribute('aria-pressed', String(i === selection))
    }
  }
  function position(item, [x, y]) {
    item.style.left = x + '%'
    item.style.top = y + '%'
  }
  const markers = byId('markers'),
    tabs = byId('chapters'),
    thumbs = byId('thumbs'),
    modal = byId('zoom')
  let current = 0,
    view = 0
  function show(which) {
    const { frames } = sections[current]
    view = (which + frames.length) % frames.length
    const { file, description, i, point } = frames[view]
    toggle(thumbs, view)
    byId('number').textContent = pad(view) + ' / ' + pad(frames.length - 1)
    byId('shot').src = file
    byId('shot').alt = keys[i]
    byId('name').textContent = keys[i]
    byId('desc').textContent = description
    byId('pin').href = url(i)
    position(byId('spot'), point)
    const near = sections.some(({ frames }) => {
      const [a, b] = frames[0].point
      return Math.hypot(point[0] - a, 1.2 * (point[1] - b)) < 4.6
    })
    byId('spot').hidden = near
    if (modal.open) zoom()
  }
  function select(n) {
    current = n
    const { title, frames } = sections[n]
    toggle(markers, n)
    toggle(tabs, n)
    byId('title').textContent = title
    thumbs.replaceChildren()
    frames.forEach(({ mini, i }, k) => {
      const button = el('button')
      button.setAttribute('aria-label', '查看' + keys[i])
      const img = el('img')
      img.src = mini
      img.alt = ''
      button.append(img)
      button.onclick = () => show(k)
      thumbs.append(button)
    })
    show(0)
  }
  sections.forEach(({ title, short, frames }, n) => {
    const button = el('button', pad(n))
    button.setAttribute('aria-label', pad(n) + ' ' + title)
    button.title = title
    position(button, frames[0].point)
    button.onclick = () => {
      select(n)
      if (matchMedia('(max-width:720px)').matches) byId('story').scrollIntoView({ block: 'nearest' })
    }
    markers.append(button)
    const tab = el('button')
    tab.append(el('small', pad(n)), short)
    tab.setAttribute('aria-label', title)
    tab.onclick = () => select(n)
    tabs.append(tab)
  })
  select(0)
  function zoom() {
    const { file, i } = sections[current].frames[view]
    modal.querySelector('img').src = file
    modal.querySelector('img').alt = keys[i]
    modal.querySelector('span').textContent = keys[i] + '　' + byId('number').textContent
  }
  byId('photo').onclick = () => {
    zoom()
    modal.showModal()
  }
  byId('close').onclick = () => modal.close()
  modal.onclick = (e) => {
    if (e.target === modal) modal.close()
  }
  byId('previous').onclick = byId('back').onclick = () => show(view - 1)
  byId('following').onclick = byId('next').onclick = () => show(view + 1)
  function arrows(e) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      show(view + (e.key === 'ArrowRight' ? 1 : -1))
      if (thumbs.contains(e.target)) thumbs.children[view].focus()
    }
  }
  byId('story').onkeydown = arrows
  modal.onkeydown = arrows
  const index = byId('index'),
    filters = byId('filters'),
    query = byId('query'),
    hint = byId('hint')
  const normalize = (s) =>
    s
      .normalize('NFKC')
      .toUpperCase()
      .replace(/[\s·•_.\/，。—–-]/g, '')
      .replace(/([A-E])(?:座|栋)?([1-5])(?:层|楼|F)?(0[1-6])/g, '$1$2$3')
      .replace(/(?:公共教学楼|教学楼|公教楼|教室)([A-E][1-5]0[1-6])/g, '$1')
  const searchable = keys.map((s, i) => normalize(s + ' ' + alias[i]))
  let group = 0
  function render() {
    const term = normalize(query.value)
    const words = query.value.trim().split(/\s+/).map(normalize)
    const match = (i) =>
      !term ||
      searchable[i].includes(term) ||
      (words.length > 1 && words.every((t) => searchable[i].includes(t)))
    toggle(filters, group + 1)
    const nodes = document.createDocumentFragment()
    let count = 0
    function row(target, title, places) {
      const r = el('div'),
        list = el('p')
      r.className = 'row'
      r.append(el('b', title), list)
      for (const i of places) {
        const a = el('a', keys[i])
        a.href = url(i)
        a.dataset.id = String(i)
        list.append(a)
      }
      count += places.length
      target.append(r)
    }
    function building(name, label, rows, top) {
      const fold = el('details')
      const head = el('summary')
      head.append(el('span', name), el('small', label))
      const body = el('div')
      body.className = 'rooms'
      if (top !== undefined) row(body, '建筑', [top])
      for (const [text, ids] of rows) row(body, text, ids)
      fold.append(head, body)
      nodes.append(fold)
    }
    for (const { top, group: g, levels, rows } of buildings) {
      if (group !== -1 && group !== g) continue
      const all = match(top)
      const found = rows
        .map(([name, ids]) => [name, ids.filter((i) => i !== top && (all || match(i)))])
        .filter(([, ids]) => ids.length)
      if (all || found.length) building(keys[top], levels, found, all ? top : undefined)
    }
    if (group === -1 || group === names.length - 1) {
      const list = outside.filter(match)
      if (list.length) building(names.at(-1), list.length + ' 处', [['地点', list]])
    }
    const size = nodes.children.length
    if (size === 1 || (term && size <= 6)) for (const node of nodes.children) node.open = true
    index.replaceChildren(nodes)
    hint.textContent = count
      ? '共列出 ' + count.toLocaleString('zh-CN') + ' 个地点。点击楼名展开，选中地点进入游戏地图。'
      : group === -1
        ? '没有匹配的地点。试试「中轴」「A206」或「水杉」。'
        : '当前分区没有匹配的地点，可以切换到「全部」。'
  }
  ;['全部', ...names].forEach((label, i) => {
    const b = el('button', label)
    b.onclick = () => {
      group = i - 1
      render()
    }
    filters.append(b)
  })
  query.oninput = () => {
    group = query.value ? -1 : 0
    render()
  }
  render()
  for (const [value, title, detail] of stats) {
    const box = el('div')
    box.append(el('strong', value.toLocaleString('en-US')), el('span', title), el('p', detail))
    byId('stats').append(box)
  }
  if (!stats.length) {
    const title = byId('checks').querySelector('.heading')
    title.querySelector('h2').textContent = '使用说明'
    title.querySelector('p').remove()
    document.querySelector('.pages a[href="#checks"]').textContent = '使用说明'
  }
})()
