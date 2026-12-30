// React to missed display deadlines before scaling pixel count. Require
// several clean windows before upgrading to avoid oscillations while turning.
export function governor(world) {
  let frames = 0,
    miss = 0,
    sum = 0,
    good = 0,
    bad = 0
  let previous = null
  return function sample(t, reset = false) {
    const elapsed = previous === null ? 0 : t - previous
    previous = t
    if (reset || !Number.isFinite(elapsed) || elapsed <= 0) {
      frames = sum = miss = bad = good = 0
      return
    }
    // Pauses and camera cuts reset the measurement explicitly. Cap the
    // weight of a stall without discarding a sustained sequence of stalls.
    const ms = Math.min(elapsed, 250)
    frames++
    sum += ms
    const target = world.targetFPS || 60,
      period = 1000 / target
    // A single stall during a camera cut isn't sustained GPU pressure.
    if (ms > period * 1.35) miss += Math.min(3, Math.max(1, Math.round(ms / period) - 1))
    if (sum < 930) return
    const fps = (frames * 1000) / sum
    if (miss >= 5 || fps < target * 0.93) {
      bad += miss > 11 ? 2 : 1
      good = 0
    } else {
      bad = 0
      good = miss <= 1 && fps > target * 0.978 ? good + 1 : 0
    }
    if (bad >= 2) {
      world.adjust(1)
      bad = good = 0
    }
    if (good >= 12) {
      world.adjust(-1)
      good = bad = 0
    }
    sum = frames = miss = 0
  }
}

// Sample rendered frames during actual driving. Keep the rolling distribution
// in this tab only. Ignore pauses, switches to the map and walking sessions.
export function driveMeter() {
  const windowMs = 15000
  let samples = new Float64Array(1024)
  let tail = 0,
    n = 0,
    total = 0,
    prev = null
  function clear() {
    prev = null
    tail = n = total = 0
  }
  function grow() {
    // Increase capacity only when the current refresh rate needs more slots.
    const larger = new Float64Array(samples.length * 2)
    larger.set(samples.subarray(tail))
    larger.set(samples.subarray(0, tail), samples.length - tail)
    samples = larger
    tail = 0
  }
  function frame(now, driving) {
    if (!driving) {
      prev = null
      return
    }
    const duration = prev === null ? 0 : now - prev
    prev = now
    if (!(duration > 0)) return
    if (n === samples.length) grow()
    samples[(tail + n) % samples.length] = duration
    n++
    total += duration
    while (n > 1 && total - samples[tail] >= windowMs) {
      total -= samples[tail]
      tail = (tail + 1) % samples.length
      n--
    }
  }
  function report() {
    if (total < 950) return '开始驾驶后显示实测数据'
    const ms = Array.from({ length: n }, (_, i) => samples[(tail + i) % samples.length]).sort((a, b) => a - b)
    const p95 = ms[Math.ceil(n * 0.95) - 1],
      late = ms.filter((t) => t > 22.5).length
    return (
      '行驶 ' +
      (total / 1000).toFixed(1) +
      ' 秒　均值 ' +
      ((n * 1000) / total).toFixed(1) +
      ' FPS　P95 ' +
      p95.toFixed(1) +
      ' ms　慢帧 ' +
      late +
      '/' +
      n
    )
  }
  return { frame, report, clear }
}
