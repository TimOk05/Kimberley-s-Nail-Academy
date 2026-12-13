import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, isAbsolute, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const port = Number(process.env.PORT || 4192)
const base = '/Kimberley-s-Nail-Academy/'
const root = fileURLToPath(new URL('../docs', import.meta.url))
const mediaTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.png': 'image/png',
}

createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname
  if (pathname === '/') {
    response.writeHead(302, { Location: base }).end()
    return
  }
  try {
    if (!pathname.startsWith(base)) throw new Error('Outside site')
    const file = resolve(root, decodeURIComponent(pathname.slice(base.length) || 'index.html'))
    const fromRoot = relative(root, file)
    if (fromRoot === '..' || fromRoot.startsWith('..' + sep) || isAbsolute(fromRoot)) throw new Error('Outside site')
    const fileData = await readFile(file)
    response.writeHead(200, { 'Content-Type': mediaTypes[extname(file)] || 'application/octet-stream' })
    response.end(request.method === 'HEAD' ? undefined : fileData)
  } catch {
    response.writeHead(404).end('Page not found')
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Kimberley’s Nail Academy: http://127.0.0.1:${port}${base}`)
})
