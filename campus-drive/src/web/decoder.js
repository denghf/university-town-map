// Download only the supported GPU path. Keep network waits outside the Basis
// worker's per-image decode timeout and abort siblings on the first failure.
export async function downloadDecoder(script, wasm, selected) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 45000)
  async function request(url, asText = false) {
    const result = await fetch(url, { signal: controller.signal })
    if (!result.ok) throw Error(url + ' HTTP ' + result.status)
    return asText ? result.text() : new Uint8Array(await result.arrayBuffer())
  }
  try {
    const [source, binary, files] = await Promise.all([
      request(script, true),
      request(wasm),
      Promise.all(selected.map(async ([name, url]) => [name, await request(url)])),
    ])
    return { source, binary, textures: Object.fromEntries(files) }
  } finally {
    controller.abort()
    clearTimeout(timer)
  }
}
