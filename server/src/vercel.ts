import type { IncomingMessage, ServerResponse } from 'node:http'
import app from './app.js'

// Vercel entry: vercel.json rewrites /api/<path> → /api?__path=<path>; restore the original URL for Express.
export default function handler(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? '/', 'http://local')
  const p = url.searchParams.get('__path')
  if (p !== null) {
    url.searchParams.delete('__path')
    req.url = `/api/${p}${url.search}`
  }
  return (app as unknown as (q: IncomingMessage, s: ServerResponse) => void)(req, res)
}
