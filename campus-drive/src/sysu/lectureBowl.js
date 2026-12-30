// Two side aisles keep the centre seating block continuous. All distances
// are expressed in the primary entrance frame, where increasing u goes up.
const { ceil, min, max, abs } = Math
export function lectureBowl(group, settings) {
  const { start, mid, run, rise, n, space, aisle, side, centre, finish } = settings
  const end = start + run * n,
    top = rise * n,
    w = centre * space * 0.5
  const offsets = [mid - w - aisle * 0.5, mid + w + aisle * 0.5]
  const half = w + aisle + side * space
  const rows = Array.from({ length: n }, (_, j) => ({ x: start + run * (j + 0.5), y: (j + 1) * rise }))
  const blocks = [[mid, centre], ...[-1, 1].map((s) => [mid + (w + aisle + side * space * 0.5) * s, side])]
  function flight(d) {
    const [x, z] = group.at(start, -d)
    return {
      x,
      z,
      sn: -group.c,
      cs: -group.s,
      d: run * n,
      w: aisle,
      h: top,
      n,
      dd: run,
      base: 0,
      straight: true,
    }
  }
  function sample(u, d, pad, eye) {
    if (u < start - pad || u > finish + pad || abs(d - mid) > half + pad) return 0
    const h = rise * min(n, max(0, ceil((u - start) / run)))
    if (eye != null && eye > h + 1.287) return h
    if (u > finish - pad || abs(d - mid) > half - pad) return null
    if (u < end + pad && !offsets.some((v) => abs(d - v) < aisle * 0.5 - pad)) return null
    return h
  }
  function plan(c, area) {
    area(start, mid - half, finish - start, half * 2, '#dcc4a0')
    for (const { x } of rows) {
      area(x - run / 2, mid - half, 0.124, half * 2, '#a5855c')
      for (const [d, count] of blocks)
        area(x - run * 0.32, d - count * space * 0.5, run * 0.71, count * space, '#b4784c')
    }
  }
  return {
    ...settings,
    end,
    top,
    offsets,
    rows,
    blocks,
    half,
    flights: offsets.map(flight),
    sample,
    plan,
    weight: (centre + side * 2) * n,
  }
}
