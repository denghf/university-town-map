// The base campus never leaves memory. Only the compact site descriptions
// live in this index; the expanded instance payload is owned by nearby cells.
// Reuse the same GPU instance buffers as cells enter/leave the working set.
const { floor, min, max, abs, hypot, sin, cos } = Math
function lead(st, x, z, out) {
  const flight = st?.flight,
    s = st?.speed || 0
  let dx = flight ? flight.vx : sin(st?.angle || 0) * s
  let dz = flight ? flight.vz : -cos(st?.angle || 0) * s
  let speed = hypot(dx, dz)
  const path = !flight && st?.guidePath
  if (path?.length > 1) {
    // Preload the road ahead as the on-screen route changes.
    // Follow the next corner even during a planned dwell.
    let a = x,
      b = z,
      left = min(80, 21 + abs(s) * 2.2)
    for (let i = 1; i < path.length && left > 0 && i < 48; i++) {
      const u = path[i][0] - a,
        v = path[i][1] - b,
        d = hypot(u, v)
      if (d < 0.01) continue
      a += u * min(1, left / d)
      b += v * min(1, left / d)
      left -= d
    }
    out.x = a
    out.z = b
  } else {
    const t = speed < 0.2 ? 0 : min(2.5, 110 / speed)
    out.x = x + dx * t
    out.z = z + dz * t
  }
}
const byPriority = (a, b) => a.priority - b.priority
export function districtStream(step, expand) {
  const index = new Map(),
    resident = new Set(),
    visible = [],
    pending = [],
    ahead = {}
  const stats = {
    cells: 0,
    resident: 0,
    queued: 0,
    loaded: 0,
    prefetched: 0,
    usedAhead: 0,
    released: 0,
    peak: 0,
  }
  let px = Infinity,
    pz = Infinity,
    ax = Infinity,
    az = Infinity,
    r = 0,
    cursor = 0,
    epoch = 0
  function add(x, z, site) {
    const i = floor(x / step),
      j = floor(z / step),
      id = i + j * 16384
    let cell = index.get(id)
    if (!cell) {
      cell = {
        x: (i + 0.5) * step,
        z: (j + 0.5) * step,
        sites: [],
        data: null,
        epoch: 0,
        priority: 0,
        near: false,
        ahead: false,
      }
      index.set(id, cell)
      stats.cells++
    }
    cell.sites.push(site)
  }
  function drop(c) {
    c.data = null
    resident.delete(c)
    stats.released++
  }
  function clear() {
    if (!r) return
    visible.length = pending.length = cursor = r = 0
    for (const c of resident) drop(c)
    stats.queued = stats.resident = 0
  }
  function update(st, x, z, range, snap = false) {
    lead(st, x, z, ahead)
    let changed = false
    if (
      snap ||
      r !== range ||
      (x - px) ** 2 + (z - pz) ** 2 >= 25 ||
      (ahead.x - ax) ** 2 + (ahead.z - az) ** 2 >= 100
    ) {
      px = x
      pz = z
      r = range
      ax = ahead.x
      az = ahead.z
      epoch++
      visible.length = pending.length = cursor = 0
      const margin = range + 8,
        half = step * 0.5
      // Two overlapping circles plus a retention ring keep turning and short
      // reversals cheap. A teleport discards stale queued work in one pass.
      for (let i = floor((min(x, ax) - margin) / step); i <= floor((max(x, ax) + margin) / step); i++)
        for (let j = floor((min(z, az) - margin) / step); j <= floor((max(z, az) + margin) / step); j++) {
          const c = index.get(i + j * 16384)
          if (!c) continue
          const d2 = max(0, abs(c.x - x) - half) ** 2 + max(0, abs(c.z - z) - half) ** 2
          const future = max(0, abs(c.x - ax) - half) ** 2 + max(0, abs(c.z - az) - half) ** 2
          if (min(d2, future) > margin * margin) continue
          c.epoch = epoch
          c.near = d2 <= margin * margin
          if (c.data) {
            if (c.near) {
              if (c.ahead) {
                stats.usedAhead++
                c.ahead = false
              }
              visible.push(c.data)
            }
          } else {
            c.priority = c.near ? d2 : margin * margin + future
            pending.push(c)
          }
        }
      const keep = range + step * 1.65
      for (const c of resident)
        if (c.epoch !== epoch && (c.x - x) ** 2 + (c.z - z) ** 2 > keep * keep) drop(c)
      pending.sort(byPriority)
      changed = true
    }
    // Normal driving: one predictive build per frame. Fill nearby slots
    // first when jumping between landmarks or opening the game.
    for (let n = 0; cursor < pending.length; n++) {
      const c = pending[cursor]
      if ((!c.near && (n || snap)) || (!snap && n >= 3)) break
      cursor++
      c.data = expand(c.sites)
      c.ahead = !c.near
      resident.add(c)
      stats.loaded++
      if (c.near) {
        visible.push(c.data)
        changed = true
      } else stats.prefetched++
    }
    stats.queued = pending.length - cursor
    stats.resident = resident.size
    stats.peak = max(stats.peak, resident.size)
    return changed
  }
  return { add, update, clear, visible, stats }
}
