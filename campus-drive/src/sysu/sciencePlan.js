// The booth frame looks into each room from its public-gallery entrance.
// Every case or seating bank lives in one list for walking, map and mesh.
export function sciencePlan(data) {
  const boxes = []
  const rooms = data.booths.map((q) => {
    const depth = Math.abs(q.back - q.v)
    const pieces = []
    const put = (type, u, v, w, d, h, detail = 0) => {
      const x = q.x + q.sg * u,
        z = q.v + q.sg * v
      const item = [q.k, x, z, w, d, h, type]
      pieces.push({ type, x, z, u, v, w, d, h, detail })
      boxes.push(item)
    }
    const { kind, width: w } = q
    put('wall', 0, depth - 0.257, w - 1.16, 0.355, 2.566)
    if (kind === 'lecture' || kind === 'maps') {
      const count = Math.ceil((depth - 5.429) / 2.356)
      const read = kind === 'maps'
      for (const s of [-1, 1])
        for (let i = 0; i < count; i++) {
          const a = Math.min(4.649, w / 2 - 2.114)
          put(
            read ? 'desk' : 'bench',
            s * (1.387 + a / 2),
            2.811 + ((depth - 6.112) * (i + 0.08)) / count,
            a,
            read ? 1.754 : 1.316,
            1.44,
            i
          )
        }
      if (!read) put('speaker', -3.146, depth - 2.71, 1.817, 1.624, 1.448)
    } else if (kind === 'round') {
      put('table', 0, depth * 0.631, w - 3.776, 3.442, 1.273)
      if (depth > 15)
        for (const s of [-1, 1]) put('settee', s * (w * 0.5 - 1.248), 4.717, 1.682, 4.822, 1.226, s)
    } else {
      const n = depth < 14 ? 2 : 3
      for (let i = 0; i < n; i++)
        for (const s of [-1, 1]) {
          const t = (i + 0.6) / (n + 0.28)
          put(
            'stand',
            s * w * 0.246,
            t * depth,
            Math.min(w * 0.312, 4.71),
            Math.min(3.689, depth / (n + 1) - 0.848),
            2.373,
            i * 2 + (s > 0 ? 1 : 0)
          )
        }
    }
    return { ...q, depth, pieces }
  })
  return { boxes, rooms }
}
