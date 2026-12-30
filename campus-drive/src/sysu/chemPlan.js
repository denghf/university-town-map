// Public halls in 筱园1号. Capacities and room designations follow the
// university inventory. Door positions and the connection to the galleries
// are a walkable interpretation inside the surveyed wings.
const { abs, min, max, ceil, PI } = Math
const half = PI / 2
function auditorium(code, x, sign, k, gate, h) {
  const big = code === 'B101'
  const n = big ? 28 : 12,
    span = big ? 8.625 : 8.513
  const step = big ? 0.16 : 0.111,
    base = k * h,
    top = n * step
  const clear = big ? 2 * h : h
  const up = big ? 0.732 : 0.51,
    stages = big ? 4 : 3
  const first = big ? 4.72 : 3.774,
    run = big ? 0.908 : 1.042
  const stepLength = big ? 0.367 : 0.353
  const rise = up / stages
  const start = big ? 7.234 : 6.296
  const foyer = (start + first) * 0.5
  const end = start + run * n,
    finish = end + (big ? 2.596 : 2.554)
  const width = big ? 1.517 : 1.669
  const offset = big ? 3.733 : 3.928
  const gap = big ? 0.583 : 0.609
  const aisles = [-offset, offset]
  const access = [-4.852, 4.852]
  const side = 5.982
  const rows = Array.from({ length: n }, (_, i) => {
    const t = start + (i + 0.5) * run,
      level = base + step * (i + 1)
    const m = big ? 10 : i < 2 ? 10 : 9
    const count = big ? 6 : 5,
      mid = offset + width / 2 + (count * gap) / 2 + 0.066
    const seats = [
      [-mid, count],
      [0, m],
      [mid, count],
    ]
    return { t, level, seats }
  })
  const total = rows.reduce((p, q) => p + q.seats.reduce((a, [, n]) => n + a, 0), 0)
  if (total !== (big ? 616 : 230)) throw Error('Unexpected number of seats in ' + code)
  return {
    code,
    x,
    sign,
    k,
    gate,
    big,
    n,
    span,
    base,
    top,
    clear,
    up,
    stages,
    first,
    start,
    end,
    finish,
    run,
    rise,
    stepLength,
    foyer,
    step,
    width,
    offset,
    gap,
    aisles,
    access,
    side,
    rows,
    total,
  }
}
function hallHeight(a, t, v, r, eye) {
  const { base, start, end, top, first, stepLength, stages, side, width, access, aisles, step, rise } = a
  if (eye && eye > base + a.clear - 0.348) return null
  if (t < 0.152 + r || abs(v) > a.span - 0.212 - r || t > a.finish - 0.146 - r) return null
  if (t < first + 0.054) {
    if (abs(v) > side - r) {
      if (abs(v) < side + 0.133 + r) return null
      return base
    }
    if (t < 0.547 + r || (t < 1.422 + r && abs(v) > 5.027 - r)) return null
    if (t > first - stages * stepLength - r && !access.some((x) => abs(x - v) < 0.888 - r)) return null
    if (t < (a.big ? 1.98 : 1.572) + r && v > 2.931 - r && v < 4.222 + r) return null
    return base + min(stages, max(0, ceil((first - t) / stepLength))) * rise
  }
  if (t < start - r) return base
  if (t > end + r) return base + top
  const y = base + min(a.n, max(0, ceil((t - start) / a.run))) * step
  if (eye && eye > y + 1.371) return y
  return aisles.some((z) => abs(v - z) < width * 0.5 - r) ? y : null
}
function seminar(code, kind, n, a, b, group) {
  const { k, side, inner, outer, base } = group
  const len = outer - inner,
    span = (b - a) / 2,
    z = -(a + b) / 2
  const lect = kind === '讲学厅',
    vip = kind === '贵宾室'
  const count = lect ? (n === 40 ? 5 : n / 10) : 0
  const door = vip ? 0 : side * (span - 1.563)
  const rows = []
  const width = n === 40 ? 4 : 5
  if (lect)
    for (let i = 0; i < count; i++) {
      const x = 2.898 + (7.243 / (count - 1)) * i
      rows.push({ x, places: width, pitch: n === 40 ? 0.674 : 0.787 })
    }
  const halfTable = n === 36 ? 4.313 : n === 24 ? 3.976 : 2.671
  const halfWidth = n === 36 ? 1.738 : n === 24 ? 1.374 : 1.146
  return {
    code,
    kind,
    n,
    k,
    base,
    side,
    origin: inner * side,
    inner,
    outer,
    len,
    z,
    a,
    b,
    span,
    door,
    rows,
    lect,
    vip,
    halfTable,
    halfWidth,
    mid: len * 0.51,
  }
}
function studySpace(q, t, v, r, y) {
  if (t < 0.246 + r || t > q.len - 0.289 - r || abs(v) > q.span - 0.185 - r || y > 4.082) return false
  if (y > 1.639) return true
  if (q.lect) {
    if (t > q.len - 1.781 - r && v < -1.41 + r && v > -2.615 - r) return false
    if (
      q.rows.some(
        (a) => abs(t - a.x) < 0.681 + r && abs(v) > 0.916 - r && abs(v) < 0.919 + a.places * a.pitch + r
      )
    )
      return false
  } else if (q.vip) {
    if (t < q.len - 1.337 + r && t > 1.724 - r && abs(v) > 1.887 - r && abs(v) < 3.104 + r) return false
  } else if (
    abs(t - q.mid) < q.halfTable + (q.n === 36 ? 0.751 : 0.057) + r &&
    abs(v) < q.halfWidth + 0.859 + r
  )
    return false
  return true
}
function group(h, side, k, gate, program) {
  const inner = side > 0 ? 19.783 : 20.184,
    outer = side > 0 ? 33.109 : 33.397
  const a = { side, k, base: k * h, gate, inner, outer, near: side > 0 ? 15.677 : 16.03 }
  a.halls = program.map((p) => seminar(...p, a))
  a.last = a.halls.at(-1).b
  return a
}
function section(a, u, d, r, y) {
  const x = u * a.side
  if (abs(x - a.inner) < r + 0.268 && y <= 3.127) {
    return a.halls.some((q) => abs(-d - q.z - q.door * a.side) < 1.179 - r) ? a.base : null
  }
  if (d < 16.64 + r || d > a.last - 0.183 - r || x < a.near + 0.137 + r || x > a.outer - 0.221 - r)
    return null
  if (x < a.inner - r - 0.172) return a.base
  const q = a.halls.find((q) => d >= q.a && d <= q.b)
  if (!q) return null
  return studySpace(q, x - q.inner, (-d - q.z) * q.side, r, y) ? a.base : null
}
export function chemPlan(site) {
  const { angle, h, depth, at } = site
  const halls = [
    auditorium('B101', 24.398, -1, 0, 7.198, h),
    auditorium('B301', 24.462, 1, 2, 7.237, h),
    auditorium('B303', -24.717, 1, 2, -7.081, h),
  ]
  const departments = [
    group(h, -1, 0, -18.073, [['A102', '会议室', 24, 16.739, 31.921]]),
    ...[1, 2].map((k) =>
      group(h, -1, k, -18.073, [
        ['A' + (k + 1) + '01', '讲学厅', 50, 16.739, 31.763],
        ['A' + (k + 1) + '02', '会议室', 36, 31.763, 47.925],
      ])
    ),
    group(h, 1, 3, 17.687, [
      ['B405', '贵宾室', 8, 16.739, 23.298],
      ['B407-409', '讲学厅', 80, 23.298, 34.964],
      ['B411', '讲学厅', 40, 34.964, 43.811],
      ['B413', '会议室', 14, 43.811, 51.378],
    ]),
  ]
  const gates = [],
    paths = [],
    rooms = [],
    stairs = []
  function put(name, u, z, y, k, a, hint) {
    const [x, v] = at(u, z)
    const alias = '化材楼 筱园1号 化学材料综合楼 ' + hint
    rooms.push({ name, x, z: v, alt: y, angle: a + angle, alias, building: '化学材料综合楼', floor: k + 1 })
  }
  const visit = (x, z, y = 0) => [...at(x, z), y]
  function entry(s, k, x, w, title, small) {
    gates.push({ s, k, x, w, title, small })
    const connect = x < 0 ? -16.41 : 20.7
    const path = [
      [connect, 12.212 * s],
      [x, 12.212 * s],
      [x, s * depth],
    ]
    if (k === 0 && x > 0) path.unshift([connect, 0])
    paths.push(path.map(([u, v]) => visit(u, v, k * h)))
  }
  for (const q of halls) {
    const {
      code,
      sign: s,
      x,
      k,
      base,
      gate,
      aisles,
      access,
      foyer,
      start,
      end,
      width,
      top,
      first,
      stepLength,
      up,
      stages,
    } = q
    const xy = (t, v) => [x - s * v, s * (depth + t)]
    const point = (t, v, y = base) => visit(...xy(t, v), y)
    const vector = angle + s * half
    const step = (t, v, sign, d, w, n, height) => {
      const [x, z] = at(...xy(t, v))
      stairs.push({
        x,
        z,
        sn: -Math.cos(vector) * sign,
        cs: -Math.sin(vector) * sign,
        d,
        w,
        n,
        h: height,
        base,
        dd: d / n,
        straight: true,
      })
    }
    entry(s, k, x - s * gate, 2.042, code + '  报告厅', q.total + ' 席')
    paths.push([point(0, gate), point(foyer, gate)])
    paths.push([gate, ...aisles, 0, ...access].sort((a, b) => a - b).map((v) => point(foyer, v)))
    const rear = end + 0.715
    paths.push([aisles[0], 0, aisles[1]].map((v) => point(rear, v, base + top)))
    for (const v of aisles) {
      step(start, v, 1, end - start, width, q.n, top)
      paths.push([point(foyer, v), point(start, v), point(end, v, base + top), point(rear, v, base + top)])
    }
    const stage = first - stepLength * stages
    const show = stage - 0.635
    for (const v of access) {
      step(first, v, -1, first - stage, 1.778, stages, up)
      paths.push([
        point(foyer, v),
        point(first, v),
        point(stage, v, base + up),
        point(show, v, base + up),
        point(show, 0, base + up),
      ])
    }
    const hint = 'B座 ' + code + ' 报告厅 ' + q.total + '座'
    put(code + ' 报告厅', ...xy(foyer, 0), base, k, s * half - half, hint + ' 讲台')
    put(code + ' 观众席', ...xy(rear, 0), base + top, k + (q.big ? 1 : 0), s * half - half, hint + ' 后排')
    put(code + ' 舞台', ...xy(show, 0), base + up, k, s * half + half, hint + ' 演讲台')
  }
  for (const a of departments) {
    const { side: s, base, k, gate } = a
    const name = s > 0 ? '新芙兰学术中心' : '化学学院'
    entry(-1, k, gate, 2.482, name, s > 0 ? '405 — 413' : 'A 座  /  ' + (k + 1) + 'F')
    const marks = [visit(gate, -depth, base)]
    for (const q of a.halls) {
      const v = q.z + s * q.door
      const u = q.origin
      const path = (t) => visit(u + t * s, v, base)
      marks.push(visit(gate, v, base))
      const t = q.vip ? 5.156 : 1.192
      paths.push([marks.at(-1), path(0), path(t)])
      if (!q.vip) paths.push([path(t), visit(u + s * t, q.z, base)])
      const hint =
        name + ' ' + q.code + ' ' + q.kind + ' ' + q.n + '人 ' + (q.code === 'B407-409' ? 'B407 B409' : '')
      const pt = (x, v) => visit(u + s * x, q.z + s * v, base)
      const pos = (x, v, a) => put(q.code + ' ' + q.kind, u + s * x, q.z + s * v, base, k, s * half + a, hint)
      if (q.lect) {
        const back = 2.942
        pos(back, 0, 0)
        paths.push([pt(t, 0), pt(back, 0), pt(q.len - 1.343, 0)])
      } else if (q.vip) pos(t, 0, 0)
      else {
        // Walk along either side of the table, including the long
        // return around the row of end chairs in A202 and A302.
        const offset = q.halfWidth + 1.633,
          left = q.len - 0.848
        const p = 2.811
        for (const r of [-1, 1]) {
          const v = offset * r
          paths.push([pt(t, 0), pt(t, v), pt(p, v), pt(left, v), pt(left, 0)])
        }
        pos(p, s * offset, q.n === 14 ? -0.167 * s : -0.583 * s)
      }
    }
    paths.push(marks)
  }
  function near(x, z) {
    const a = x - site.X,
      b = z - site.Z
    if (abs(a) > 51 || abs(b) > 62) return
    const u = site.c * a + site.s * b,
      v = site.c * b - site.s * a
    if (abs(u) < 15.523 || abs(u) > 33.623 || abs(v) < depth - 0.651 || abs(v) > 52.111) return
    return [u, v]
  }
  function height(u, v, y, r, eye) {
    const d = abs(v),
      s = v < 0 ? -1 : 1
    if (d < depth + 0.579) {
      const g = gates.find(
        (a) =>
          s === a.s &&
          abs(u - a.x) < a.w * 0.5 - r &&
          y >= a.k * h - 0.335 &&
          y <= a.k * h + (eye ? 3.173 : 0.386)
      )
      return g ? g.k * h : null
    }
    for (const q of halls) {
      if (
        s !== q.sign ||
        abs(q.x - u) > q.span + 0.103 ||
        d > depth + q.finish + 0.168 ||
        y < q.base - 0.446 ||
        y >= q.base + q.clear - 0.128
      )
        continue
      return hallHeight(q, d - depth, s * (q.x - u), r, eye ? y : 0)
    }
    if (s < 0) {
      const a = departments.find(
        (a) => a.side * u > 0 && y >= a.base - 0.32 && y <= a.base + h - 0.32 && d < a.last + 0.138
      )
      if (a) return section(a, u, d, r, eye ? y - a.base : 0)
    }
    return null
  }
  function floor(x, z, y) {
    const p = near(x, z)
    if (!p) return
    const a = height(...p, y, 0.299, false)
    return a !== null && abs(y - a) < 0.432 ? a : null
  }
  function eye(x, z, y) {
    const p = near(x, z)
    if (!p || y > 4 * h - 0.062) return
    const a = height(...p, y, 0.132, true)
    return a === null || y < a + 0.121
  }
  function name(x, z, y) {
    const p = near(x, z)
    if (!p) return
    const [u, v] = p
    for (const q of halls) {
      if (
        v * q.sign < depth ||
        abs(q.x - u) > q.span ||
        abs(v) > q.finish + depth ||
        y < q.base - 0.27 ||
        y > q.base + q.clear - 0.15
      )
        continue
      return (
        q.code +
        ' 报告厅 · ' +
        (abs(v) < depth + q.first ? '舞台' : abs(v) > depth + q.start ? '观众席' : '台下')
      )
    }
    if (v > 0) return
    for (const q of departments) {
      if (abs(y - q.base) > 0.369 || q.side * u < 0 || -v > q.last) continue
      const a = q.halls.find((a) => -v >= a.a && -v <= a.b)
      if (a && abs(u) > q.inner) return a.code + ' ' + a.kind
      return q.side > 0 ? '新芙兰学术中心' : '化学学院 · 会议区'
    }
  }
  return { halls, departments, gates, paths, rooms, stairs, near, floor, eye, name }
}
