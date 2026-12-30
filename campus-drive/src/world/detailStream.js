// A cell is an additive, removable batch. Its source is either the embedded JSON
// or a content-addressed URL in the web build. Keep all scene mutations in update.
const tile = 64
const key = (x, z) => x * 65536 + z
function indexCells(cells) {
  const index = new Map(),
    seen = new Set()
  for (const cell of cells) {
    if (seen.has(cell.id) || !cell.material || !cell.source || !cell.version || !(cell.budget > 0))
      throw Error('invalid cell ' + cell.id)
    seen.add(cell.id)
    const [a, b, c, d] = cell.box
    if (!cell.box.every(Number.isFinite) || b < a || d < c || b - a > 1024 || d - c > 1024)
      throw Error('invalid bounds')
    for (let i = Math.floor(a / tile); i <= Math.floor(b / tile); i++)
      for (let j = Math.floor(c / tile); j <= Math.floor(d / tile); j++) {
        const id = key(i, j)
        if (!index.has(id)) index.set(id, [])
        index.get(id).push(cell)
      }
  }
  return index
}
async function readChunk(cell, signal) {
  if (typeof cell.source !== 'string') return cell.source
  const response = await fetch(cell.source, { signal })
  if (!response.ok) throw Error('HTTP ' + response.status)
  if (+response.headers.get('content-length') > 8192) throw Error('oversize chunk')
  const text = await response.text()
  if (text.length > 8192) throw Error('oversize chunk')
  return JSON.parse(text)
}
function bytesOf(mesh) {
  const g = mesh.geometry
  let bytes = g.index?.array.byteLength || 0
  for (const a of Object.values(g.attributes)) bytes += a.array.byteLength
  return bytes
}
function distance(cell, x, z) {
  const [a, b, c, d] = cell.box
  return Math.hypot(Math.max(a - x, 0, x - b), Math.max(c - z, 0, z - d))
}
export function detailStream({
  scene,
  cells,
  mobile = false,
  build,
  material,
  read = readChunk,
  retain = 4500,
  now = () => performance.now(),
}) {
  const grid = indexCells(cells),
    jobs = new Map(),
    shared = new Map()
  const limit = mobile ? 1 : 2,
    maxBytes = mobile ? 600000 : 1200000
  const candidates = new Set()
  const totals = {
    requests: 0,
    loaded: 0,
    evicted: 0,
    cancelled: 0,
    stale: 0,
    failed: 0,
    maxWorkMs: 0,
    peakBytes: 0,
    maxReadyMs: 0,
    lastError: null,
  }
  let reserved = 0,
    resident = 0,
    sequence = 0
  function current(j) {
    return jobs.get(j.cell.id) === j
  }
  function failure(j, error) {
    if (!current(j)) return
    j.state = 'failed'
    j.retryAt = now() + 1500
    j.steps = null
    totals.failed++
    totals.lastError = String(error.message).slice(0, 80)
  }
  function request(j) {
    const controller = new AbortController()
    j.controller = controller
    j.since = now()
    j.attempt++
    j.state = 'loading'
    totals.requests++
    const timer = setTimeout(() => controller.abort(), 6000)
    read(j.cell, controller.signal)
      .then((data) => {
        if (!current(j) || j.controller !== controller) {
          totals.stale++
          return
        }
        if (controller.signal.aborted) throw Error('timeout')
        j.steps = build(j.cell, data)
        j.state = 'building'
      })
      .catch((error) => {
        if (j.controller === controller) failure(j, error)
      })
      .finally(() => clearTimeout(timer))
  }
  function release(j) {
    jobs.delete(j.cell.id)
    reserved -= j.cell.budget
    if (j.mesh) {
      j.mesh.removeFromParent()
      j.mesh.geometry.dispose()
      resident -= j.bytes
      const entry = shared.get(j.cell.material)
      if (--entry.refs === 0) {
        resident -= entry.bytes
        entry.dispose()
        shared.delete(j.cell.material)
      }
      totals.evicted++
    } else {
      if (j.state !== 'failed') totals.cancelled++
      j.controller.abort()
      j.steps?.return?.()
    }
  }
  function commit(j, mesh) {
    const { cell } = j
    let entry = shared.get(cell.material)
    const size = bytesOf(mesh)
    if (size > cell.budget) throw Error('chunk over budget')
    if (!entry) {
      entry = material(cell.material)
      entry.refs = 0
      shared.set(cell.material, entry)
      resident += entry.bytes
    }
    entry.refs++
    mesh.material = entry.material
    mesh.layers.set(1)
    mesh.updateMatrixWorld(true)
    scene.add(mesh)
    j.state = 'live'
    j.steps = null
    j.mesh = mesh
    resident += j.bytes = size
    totals.loaded++
    totals.peakBytes = Math.max(resident, totals.peakBytes)
    totals.maxReadyMs = Math.max(totals.maxReadyMs, now() - j.since)
  }
  function update(st, policy) {
    const t = now()
    const reduced = policy.pressure >= 2
    const allowed = !st.room && !st.flight && !policy.economy && policy.pressure < 3
    const radius = reduced ? 14 : mobile ? 22 : 29
    const look = st.walking || reduced ? 0 : Math.max(-18, Math.min(36, (st.speed || 0) * 3.5))
    const { x, z } = st,
      px = x + Math.sin(st.angle) * look,
      pz = z - Math.cos(st.angle) * look
    const score = (c) => Math.min(distance(c, x, z), look ? distance(c, px, pz) + 5 : Infinity)
    let busy = 0,
      work = null
    for (const j of jobs.values()) {
      const range = score(j.cell)
      if (!allowed || range > radius + 7) {
        if (allowed && j.mesh && t - j.last <= retain) {
          j.mesh.visible = false
          continue
        }
        release(j)
        continue
      }
      j.last = t
      if (j.mesh) {
        j.mesh.visible = distance(j.cell, x, z) <= radius + 5
        continue
      }
      if (j.state === 'failed') {
        if (j.attempt < 2 && t >= j.retryAt && busy < limit) request(j)
        else continue
      }
      busy++
      if (j.steps && (!work || range < score(work.cell))) work = j
    }
    if (!allowed) return
    if (busy < limit && jobs.size < cells.length) {
      candidates.clear()
      const ix = Math.floor(x / tile),
        iz = Math.floor(z / tile)
      for (let i = ix - 1; i <= ix + 1; i++)
        for (let k = iz - 1; k <= iz + 1; k++) {
          const bucket = grid.get(key(i, k))
          if (bucket) for (const c of bucket) if (!jobs.has(c.id) && score(c) < radius) candidates.add(c)
        }
      if (candidates.size)
        for (const c of [...candidates].sort((a, b) => score(a) - score(b))) {
          if (reserved + c.budget > maxBytes) continue
          const j = { cell: c, generation: ++sequence, last: t, attempt: 0 }
          jobs.set(c.id, j)
          reserved += c.budget
          request(j)
          if (++busy >= limit) break
        }
    }
    if (!work) return
    const start = now()
    // Bounded batches. Retire at most one geometry upload per rendered frame.
    try {
      for (let n = 0; n < (mobile ? 3 : 6); n++) {
        const result = work.steps.next()
        if (result.done) {
          try {
            commit(work, result.value)
          } catch (error) {
            result.value?.geometry.dispose()
            throw error
          }
          break
        }
        if (now() - start >= (mobile ? 1 : 2)) break
      }
    } catch (error) {
      failure(work, error)
    }
    totals.maxWorkMs = Math.max(totals.maxWorkMs, now() - start)
  }
  return {
    update,
    clear() {
      for (const j of jobs.values()) release(j)
    },
    get stats() {
      return {
        ...totals,
        resident,
        reserved,
        tiles: grid.size,
        dependencies: [...shared.entries()].map(([name, v]) => [name, v.refs]),
        cells: [...jobs.values()].map((j) => ({
          id: j.cell.id,
          state: j.mesh && !j.mesh.visible ? 'retained' : j.state,
          bytes: j.bytes || 0,
          generation: j.generation,
        })),
      }
    },
  }
}
