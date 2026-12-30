// Single-file preview. Only the finished game is accessible, on this machine.
import { createServer } from 'node:http'
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
const path = new URL('./dist/index.html', import.meta.url)
export function listen(port = 8955) {
  const server = createServer((req, res) => {
    if (!['GET', 'HEAD'].includes(req.method) || !['/', '/index.html'].includes(req.url.split('?')[0])) {
      res.writeHead(404)
      return res.end()
    }
    if (!fs.existsSync(path)) {
      res.writeHead(503)
      return res.end('Run npm run build first.')
    }
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': fs.statSync(path).size,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    })
    if (req.method === 'HEAD') res.end()
    else
      fs.createReadStream(path)
        .on('error', () => res.destroy())
        .pipe(res)
  })
  return new Promise((resolve, reject) =>
    server.once('error', reject).listen(port, '127.0.0.1', () => resolve(server))
  )
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const server = await listen(Number(process.argv[2] || 8955))
  console.log('大学城地图  http://127.0.0.1:' + server.address().port + '/')
}
