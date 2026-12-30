// Preview exactly one static release. No directory listings, QA files or source tree.
import { createHash } from 'node:crypto'
import { lstat, readFile, realpath } from 'node:fs/promises'
import { createServer } from 'node:http'
import { BlockList } from 'node:net'
import { networkInterfaces } from 'node:os'
import { extname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseArgs, promisify } from 'node:util'
import { gzip } from 'node:zlib'

const compress = promisify(gzip)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary',
  '.ktx2': 'image/ktx2',
  '.webp': 'image/webp',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.bin': 'application/octet-stream',
}
const folders = new Set(['assets', 'js', 'css', 'data', 'models', 'textures', 'images', 'fonts', 'chunks'])
const hashed = /(?:^|[.-])(?:[A-Z0-9]{8}|[a-fA-F\d]{8,64})\.[a-z0-9]+$/
const segment = /^[\p{L}\p{N}_-][\p{L}\p{N}._ -]*$/u

function privatePrefix(address) {
  const [a, b] = address.split('.').map(Number)
  if (a === 10) return 8
  if (a === 172 && b >= 16 && b <= 31) return 12
  if (a === 192 && b === 168) return 16
  return Infinity
}

// Bind one private NIC and use its prefix for peer checks. Ignore tunnel and
// bridge devices during auto-selection; an explicit host can select another NIC.
export function chooseLan(host, interfaces = networkInterfaces()) {
  for (const [name, addresses] of Object.entries(interfaces)) {
    if (!host && /^(utun|tun|tap|bridge|docker|veth|wg)/.test(name)) continue
    for (const { address, internal, family, cidr } of addresses) {
      if (internal || family !== 'IPv4' || !cidr || (host && host !== address)) continue
      const prefix = Number(cidr.split('/')[1])
      if (!Number.isInteger(prefix) || prefix < privatePrefix(address) || prefix > 32) continue
      const lan = new BlockList()
      lan.addSubnet(address, prefix)
      return { host: address, accepts: (ip) => lan.check(ip) }
    }
  }
  throw Error('没有找到可用的私有 IPv4 地址，请检查局域网连接。')
}

function resolvePage(path, mount) {
  if (!path.startsWith(mount)) return
  const name = path.slice(mount.length)
  if (!name || name === 'index.html') return 'index.html'
  if (name === 'guide.html') return name
  const parts = name.split('/')
  if (!folders.has(parts[0]) || !parts.every((part) => segment.test(part))) return
  if (extname(name) !== '.html' && types[extname(name)] && hashed.test(parts.at(-1))) return name
}

function finish(res, code, headers = {}) {
  res.writeHead(code, { 'Cache-Control': 'no-store', ...headers })
  res.end()
}

async function serve(req, res, root, mount, accepts) {
  if (!accepts(req.socket.remoteAddress)) return finish(res, 403)
  if (req.method !== 'GET' && req.method !== 'HEAD') return finish(res, 405, { Allow: 'GET, HEAD' })
  const path = decodeURIComponent(req.url.split('?')[0])
  if (path + '/' === mount) return finish(res, 308, { Location: encodeURI(mount) })
  const file = resolvePage(path, mount)
  if (!file) return finish(res, 404)
  const full = join(root, file)
  if ((await realpath(full)) !== full || !(await lstat(full)).isFile()) return finish(res, 404)
  const type = types[extname(file)]
  const bytes = await readFile(full)
  const etag = 'W/"' + createHash('sha256').update(bytes).digest('hex') + '"'
  const headers = {
    'Cache-Control': file.endsWith('.html') ? 'no-cache' : 'public, max-age=31536000, immutable',
    'Content-Type': type,
    'X-Content-Type-Options': 'nosniff',
    Vary: 'Accept-Encoding',
    ETag: etag,
  }
  const tags = req.headers['if-none-match']?.split(/\s*,\s*/)
  if (tags?.includes(etag) || tags?.includes('*')) return finish(res, 304, headers)
  const gzipOK = /(?:^|,)\s*gzip\s*(?:,|$)/i.test(req.headers['accept-encoding'] ?? '')
  let body = bytes
  if (gzipOK && bytes.length > 1024 && /^(text\/|application\/(json|wasm))/.test(type)) {
    headers['Content-Encoding'] = 'gzip'
    body = await compress(bytes, { level: 4 })
  }
  res.writeHead(200, { ...headers, 'Content-Length': body.length })
  res.end(req.method === 'HEAD' ? undefined : body)
}

export async function listenWeb({
  root = fileURLToPath(new URL('./dist/web/', import.meta.url)),
  port = 8956,
  lan = false,
  host = lan ? undefined : '127.0.0.1',
  mount = '/',
} = {}) {
  if (!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(mount)) throw Error('Invalid mount path')
  const bind = host === '127.0.0.1' ? { host, accepts: (ip) => ip === host } : chooseLan(host)
  const directory = resolve(root instanceof URL ? fileURLToPath(root) : root)
  if (!(await lstat(directory)).isDirectory()) throw Error('Invalid preview directory')
  const base = await realpath(directory)
  const server = createServer((req, res) => {
    serve(req, res, base, mount, bind.accepts).catch((err) => {
      if (err instanceof URIError) return finish(res, 400)
      finish(res, ['ENOENT', 'ENOTDIR', 'ELOOP'].includes(err.code) ? 404 : 500)
    })
  })
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, bind.host, () => resolve(server))
  })
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { positionals, values } = parseArgs({
    options: { lan: { type: 'boolean' }, host: { type: 'string' } },
    allowPositionals: true,
  })
  if (positionals.length > 1 || (values.host && !values.lan))
    throw Error('node serve-web.mjs [port] [--lan [--host IPv4]]')
  try {
    const server = await listenWeb({ ...values, port: Number(positionals[0] ?? 8956) })
    const { address, port } = server.address()
    console.log('大学城地图在线版  http://' + address + ':' + port + '/')
  } catch (error) {
    console.error(error.code === 'ENOENT' ? '请先执行 npm run build:web。' : error.message)
    process.exitCode = 1
  }
}
