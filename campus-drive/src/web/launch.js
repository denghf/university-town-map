// Embedded in the shared vehicle picker. The game and its mandatory scene inputs
// start in parallel after selection. Texture URLs stay dormant until GPU checks.
export async function launchWeb(game, files) {
  const startup = window.campusStart
  const text = document.getElementById('loadingText')
  const required = Object.keys(files).filter((key) => !key.startsWith('chunks/') && /\.(json|glb)$/.test(key))
  let loaded = 0
  text.textContent = '正在下载校园数据…'
  const controller = new AbortController()
  const timeout = setTimeout(() => {
    controller.abort()
    startup.fail('bundle')
  }, 120000)
  async function resolve([key, url]) {
    if (!required.includes(key)) return [key, url]
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw Error(url + ' HTTP ' + response.status)
    const data = key.endsWith('.json') ? await response.json() : new Uint8Array(await response.arrayBuffer())
    text.textContent = '正在下载校园数据 ' + ++loaded + ' / ' + required.length
    return [key, data]
  }
  try {
    const [{ start }, entries] = await Promise.all([
      import(game),
      Promise.all(Object.entries(files).map(resolve)),
    ])
    if (!startup.failed) start(Object.fromEntries(entries))
  } catch (error) {
    controller.abort()
    startup.fail('bundle', error)
  } finally {
    clearTimeout(timeout)
  }
}
