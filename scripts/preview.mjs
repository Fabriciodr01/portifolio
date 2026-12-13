// Serves .output/public under NUXT_APP_BASE_URL (default /portifolio/), like GitHub Pages does.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { gzipSync } from 'node:zlib'

const root = join(import.meta.dirname, '..', '.output', 'public')
const base = (process.env.NUXT_APP_BASE_URL || '/portifolio/').replace(/\/?$/, '/')
const port = Number(process.env.PORT || 4173)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
}

createServer(async (req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0])
  if (url === base.slice(0, -1)) return res.writeHead(301, { Location: base }).end()
  if (!url.startsWith(base)) return res.writeHead(404).end('Not found')
  let file = normalize(join(root, url.slice(base.length)))
  if (!file.startsWith(root)) return res.writeHead(403).end()
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html')
  } catch {
    file = join(root, '404.html')
    res.statusCode = 404
  }
  try {
    let body = await readFile(file)
    const type = types[extname(file)] || 'application/octet-stream'
    res.setHeader('Content-Type', type)
    // Like GitHub Pages: gzip text, cache hashed assets.
    if (/text|javascript|json|xml|svg/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '')) {
      body = gzipSync(body)
      res.setHeader('Content-Encoding', 'gzip')
    }
    if (url.includes('/_nuxt/')) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    res.end(body)
  } catch {
    res.writeHead(404).end('Not found')
  }
}).listen(port, () => console.log(`Preview: http://localhost:${port}${base}`))
