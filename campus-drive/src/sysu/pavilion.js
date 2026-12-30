// Author detailed groups around a local origin to keep floor, glazing and
// circulation in one frame. Commit once into the metre grid for the island.
export function pavilion(kit, q, local) {
  kit.owner(q.name + ' · ' + q.id)
  const { c, s, angle, at } = local
  const sets = []
  function layer(label, key, r, cast = true) {
    const b = kit.batch(key)
    sets.push([b, label, key, r, cast])
    return b
  }
  function tag(label, u, y, v, w, h, a = 0, options = {}) {
    const [x, z] = at(u, v)
    kit.text(label, x, y, z, w, h, a - angle, options)
  }
  function commit() {
    for (const [b, label, key, r, cast] of sets) {
      b.place(local.X, local.Z, c, s, angle)
      kit.finish(b, q.name + ' · ' + q.id, key, r, cast, label)
    }
  }
  return { q, layer, tag, commit }
}
export function face(x, z, dir, len) {
  const c = Math.cos(dir),
    s = Math.sin(dir)
  const pos = (u, y, v) => [x + c * u + s * v, y, z - s * u + c * v]
  const box = (b, u, y, v, w, h, d, color) => b.box(...pos(u, y, v), w, h, d, color, dir)
  const pane = (b, i, j, lo, hi, v, tone = 0xffffff, n = 1, m = 1, a = 0, o = 0) => {
    b.quad(pos(i, lo, v), pos(j, lo, v), pos(j, hi, v), pos(i, hi, v), tone, n, m, a, o)
  }
  return { x, z, len, dir, c, s, pos, box, pane }
}
