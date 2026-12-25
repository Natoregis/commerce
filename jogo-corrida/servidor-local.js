// Servidor para jogar SEM internet: roda num computador da casa e os outros abrem o endereço no Wi-Fi.
// Uso: node servidor-local.js   (não precisa instalar nada)
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto')
const PORTA = +process.env.PORT || 3000, RAIZ = __dirname
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }
const salas = new Map() // codigo -> { dono, nome, n, g: Map(pid -> conexão) }

const ips = () => Object.values(os.networkInterfaces()).flat().filter((i) => i.family === 'IPv4' && !i.internal).map((i) => i.address)
  .sort((a, b) => (b.startsWith('192.168.') ? 1 : 0) - (a.startsWith('192.168.') ? 1 : 0))

const srv = http.createServer((q, r) => {
  let u
  try { u = decodeURIComponent(q.url.split('?')[0]) } catch { r.writeHead(400).end(); return }
  if (u === '/api/local') {
    r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' })
    return r.end(JSON.stringify({ copaNitro: true, enderecos: ips().map((i) => `http://${i}:${PORTA}`), salas: [...salas].map(([codigo, s]) => ({ codigo, nome: s.nome, n: s.n })) }))
  }
  const f = path.join(RAIZ, u === '/' ? 'index.html' : u), tipo = TIPO[path.extname(f)]
  if (!f.startsWith(RAIZ + path.sep) || !tipo) return r.writeHead(404).end()
  fs.readFile(f, (e, d) => (e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': tipo, 'cache-control': 'no-cache' }).end(d)))
})

// WebSocket mínimo (RFC 6455): só mensagens de texto, que é tudo de que o jogo precisa.
function quadro(op, d) {
  const n = d.length, h = n < 126 ? Buffer.from([0x80 | op, n]) : n < 65536 ? Buffer.from([0x80 | op, 126, n >> 8, n & 255]) : null
  if (!h) { const g = Buffer.alloc(10); g[0] = 0x80 | op; g[1] = 127; g.writeBigUInt64BE(BigInt(n), 2); return Buffer.concat([g, d]) }
  return Buffer.concat([h, d])
}
srv.on('upgrade', (q, s) => {
  const chave = q.headers['sec-websocket-key']
  if (q.url !== '/ws' || !chave) return s.destroy()
  s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + crypto.createHash('sha1').update(chave + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n')
  s.setNoDelay(true)
  const c = { manda: (o) => s.writable && s.write(quadro(1, Buffer.from(JSON.stringify(o)))), fecha: () => s.end(quadro(8, Buffer.alloc(0))) }
  let buf = Buffer.alloc(0), partes = [], fim = false
  s.on('data', (d) => {
    buf = Buffer.concat([buf, d])
    if (buf.length > 1e6) return s.destroy()
    for (;;) {
      if (buf.length < 2) return
      const op = buf[0] & 15, ultimo = buf[0] & 128, masc = buf[1] & 128
      let n = buf[1] & 127, i = 2
      if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); i = 4 } else if (n === 127) { if (buf.length < 10) return; n = Number(buf.readBigUInt64BE(2)); i = 10 }
      if (!masc || n > 5e5) return s.destroy()
      if (buf.length < i + 4 + n) return
      const m = buf.subarray(i, i + 4), p = Buffer.from(buf.subarray(i + 4, i + 4 + n))
      for (let k = 0; k < n; k++) p[k] ^= m[k & 3]
      buf = buf.subarray(i + 4 + n)
      if (op === 8) return s.end(quadro(8, Buffer.alloc(0)))
      if (op === 9) { s.write(quadro(10, p)); continue }
      if (op > 2) continue
      partes.push(p)
      if (ultimo) { let o = null; try { o = JSON.parse(Buffer.concat(partes)) } catch {} partes = []; if (o && typeof o === 'object') trata(c, o) }
    }
  })
  const sair = () => { if (!fim) { fim = true; saiu(c) } }
  s.on('close', sair); s.on('error', sair); s.on('end', () => s.end())
})
const texto = (t, n) => String(t || '').replace(/[<>]/g, '').slice(0, n)
function trata(c, o) {
  if (o.op === 'criar' && !c.sala) {
    let k = texto(o.codigo, 4); while (!/^[A-Z]{4}$/.test(k) || salas.has(k)) k = Array.from({ length: 4 }, () => 'ABCDEFGHJKLM'[(Math.random() * 12) | 0]).join('')
    c.sala = { codigo: k, dono: c, nome: texto(o.nome, 20), n: 1, g: new Map() }; salas.set(k, c.sala); c.manda({ op: 'sala', codigo: k })
  } else if (o.op === 'entrar' && !c.sala) {
    const s = salas.get(o.codigo)
    if (!s) return c.manda({ op: 'nao' })
    c.sala = s; c.pid = crypto.randomUUID(); s.g.set(c.pid, c); c.manda({ op: 'dentro' }); s.dono.manda({ op: 'entrou', pid: c.pid })
  } else if (c.sala?.dono === c) {
    if (o.op === 'para') c.sala.g.get(o.pid)?.manda({ op: 'd', d: o.d })
    if (o.op === 'chutar') c.sala.g.get(o.pid)?.fecha()
    if (o.op === 'info') { c.sala.nome = texto(o.nome, 20); c.sala.n = o.n | 0 }
  } else if (o.op === 'd' && c.sala) c.sala.dono.manda({ op: 'd', pid: c.pid, d: o.d })
}
function saiu(c) {
  const s = c.sala
  if (!s) return
  if (s.dono === c) { salas.delete(s.codigo); for (const g of s.g.values()) g.fecha() } else if (s.g.delete(c.pid)) s.dono.manda({ op: 'saiu', pid: c.pid })
}
srv.listen(PORTA, () => {
  console.log('\n  COPA NITRO rodando! Abra em qualquer aparelho do mesmo Wi-Fi:\n')
  for (const i of ips()) console.log(`    http://${i}:${PORTA}`)
  console.log(`\n  Neste computador: http://localhost:${PORTA}\n`)
})
