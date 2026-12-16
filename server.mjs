import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { networkInterfaces, homedir } from 'node:os'
import { extname, join } from 'node:path'
import { Rooms } from './rooms.mjs'
import { accountService, maxBytes } from './lib/accounts.js'
import { localStore } from './lib/local-store.js'

const rooms = new Rooms()
const accounts = accountService(localStore(process.env.QUIZPALS_DATA_DIR || join(homedir(), '.quizpals', 'players')), false)
const port = Number(process.env.PORT || 4321)
const local = ip => /^(127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)
const addresses = () => Object.entries(networkInterfaces()).flatMap(([name, list]) =>
  list.filter(iface => !iface.internal && iface.family === 'IPv4' && local(iface.address))
    .map(iface => ({ name, ip: iface.address })))
  .sort((a,b) => Number(/^en|^wl/.test(b.name)) - Number(/^en|^wl/.test(a.name))).map(x => x.ip)
const types = { '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.txt':'text/plain' }
const hits = new Map()
setInterval(() => { rooms.expire(); hits.clear() }, 60000).unref()
const server = createServer(async (req, res) => {
  const send = (status, body, type = 'application/json') => {
    res.writeHead(status, {
      'Content-Type': type, 'Cache-Control': type === 'font/woff2' ? 'max-age=86400' : 'no-store',
      'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
    })
    res.end(type === 'application/json' ? JSON.stringify(body) : body)
  }
  try {
    const ip = req.socket.remoteAddress
    const address = req.socket.localAddress
    const host = req.headers.host
    if (!local(ip) || ![address, 'localhost', '127.0.0.1'].some(name => host === name + ':' + port)) {
      return send(403, { error: 'Use the local game address.' })
    }
    const path = req.url.split('?')[0]
    if (req.method === 'POST' && /^\/api\/[a-z]+$/.test(path)) {
      if (req.headers['content-type'] !== 'application/json' ||
          (req.headers.origin && req.headers.origin !== 'http://' + host)) return send(403, { error: 'Invalid request.' })
      if (path === '/api/join' || path === '/api/host') {
        hits.set(ip, (hits.get(ip) || 0) + 1)
        if (hits.get(ip) > 60) return send(429, { error: 'Try again in a minute.' })
      }
      let body = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > (path==='/api/account'?maxBytes:200000)) return send(413, { error: 'Set too large.' })
      }
      if(path==='/api/account') {
        const answer=await accounts.request({method:req.method,headers:req.headers,body:JSON.parse(body),ip})
        if(answer.cookie) res.setHeader('Set-Cookie',answer.cookie)
        return send(answer.status,answer.body)
      }
      if(!await accounts.signedIn(req.headers.cookie)) return send(401,{error:'Please log in again.'})
      const result = rooms.handle(path.slice(5), JSON.parse(body))
      if (result.host && result.phase === 'lobby') {
        const lan = address.startsWith('127.') ? addresses()[0] : address
        result.invite = lan ? 'http://' + lan + ':' + port : ''
      }
      return send(200, result)
    }
    if (req.method === 'GET' && (path === '/' || /^\/(?:fonts\/|vendor\/)?[\w.-]+$/.test(path))) {
      const filename = path === '/' ? '/index.html' : path
      const type = types[extname(filename)]
      if (type) return send(200, await readFile(new URL('./public' + filename, import.meta.url)), type)
    }
    send(404, { error: 'Not found.' })
  } catch (err) {
    const status = err.status || (err.code === 'ENOENT' ? 404 : 400)
    send(status, { error: err.status ? err.message : 'Could not complete that request.' })
  }
})
const bind = process.env.QUIZPALS_BIND || '0.0.0.0'
server.listen(port, bind, () => {
  console.log('QuizPals is running at http://127.0.0.1:' + port)
  if (bind === '0.0.0.0') for (const host of addresses()) console.log('Friends on Wi-Fi can open http://' + host + ':' + port)
})
