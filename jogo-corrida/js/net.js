// Rede. Duas formas de conectar, mesma interface:
//  - WebRTC (Vercel ou qualquer site): os aparelhos conversam direto pelo Wi-Fi. A internet só serve
//    para um achar o outro no começo (servidor público do PeerJS).
//  - Servidor local (node servidor-local.js): passa tudo pelo computador da casa. Não precisa de internet.
const PREFIXO = 'copa-nitro-br-v1-'
const LETRAS = 'ABCDEFGHJKLMNPRSTUVXZ' // sem letras fáceis de confundir
export const novoCodigo = () => Array.from({ length: 4 }, () => LETRAS[(Math.random() * LETRAS.length) | 0]).join('')
export const limparCodigo = (s) => String(s || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4)

let local = null
export async function acharServidorLocal() {
  try {
    const r = await fetch('api/local', { cache: 'no-store' })
    const j = r.ok ? await r.json() : null
    local = j && j.copaNitro ? j : null
  } catch { local = null }
  return local
}

// ?sinal=host:porta usa o seu próprio servidor PeerJS no lugar do público
function opcoesPeer() {
  const s = new URLSearchParams(location.search).get('sinal')
  if (!s) return { debug: 0 }
  const [host, port] = s.split(':')
  return { host, port: +port || 9000, path: '/', secure: location.protocol === 'https:', debug: 0 }
}
const ERROS = {
  'peer-unavailable': 'Sala não encontrada. Confira o código.', network: 'Sem conexão com o servidor de salas. Verifique a internet.',
  'server-error': 'O servidor de salas não respondeu. Tente de novo.', 'browser-incompatible': 'Este navegador não suporta conexão direta. Use Chrome, Edge ou Safari atualizados.',
}
const erroPeer = (e) => new Error(ERROS[e?.type] || 'Não deu para conectar. Tente de novo.')

// ev: { entrou(pid), saiu(pid), msg(pid, dados) }
export async function abrirSala(ev, info) {
  return local ? salaWS(ev, info) : salaRTC(ev)
}
export async function entrarSala(codigo, ev) { // ev: { msg(dados), caiu() }
  return local ? entrarWS(codigo, ev) : entrarRTC(codigo, ev)
}

function salaRTC(ev, tent = 0) {
  return new Promise((ok, falha) => {
    if (!window.Peer) return falha(new Error('Conexão direta indisponível neste navegador.'))
    const codigo = novoCodigo(), peer = new window.Peer(PREFIXO + codigo, opcoesPeer()), con = new Map()
    let aberta = false
    const prazo = setTimeout(() => { if (!aberta) { peer.destroy(); falha(new Error(ERROS['server-error'])) } }, 15000)
    peer.on('open', () => {
      if (aberta) return
      aberta = true; clearTimeout(prazo)
      ok({
        codigo,
        enviar(pid, d, rapido) { const c = con.get(pid); if (!c) return; const k = rapido && c.r?.open ? c.r : c.p; if (k?.open && !(rapido && k.dataChannel?.bufferedAmount > 60000)) k.send(d) },
        chutar(pid) { con.get(pid)?.p.close() }, info() {}, fechar() { peer.destroy() },
      })
    })
    peer.on('connection', (c) => {
      // cada convidado abre dois canais: "p" garantido e "r" sem fila, para a posição dos carros
      const pid = c.peer, rapido = c.label === 'r'
      c.on('open', () => { if (rapido) { const k = con.get(pid); if (k) k.r = c; else con.set(pid, { r: c }) } else { con.set(pid, { ...con.get(pid), p: c }); ev.entrou(pid) } })
      c.on('data', (d) => ev.msg(pid, d))
      const fim = () => { if (!rapido && con.get(pid)?.p === c) { con.delete(pid); ev.saiu(pid) } }
      c.on('close', fim); c.on('error', fim)
    })
    peer.on('disconnected', () => { if (aberta && !peer.destroyed) setTimeout(() => !peer.destroyed && peer.reconnect(), 1500) }) // a corrida segue; só reabre a porta para novos
    peer.on('error', (e) => {
      if (aberta) return
      clearTimeout(prazo); peer.destroy()
      if (e.type === 'unavailable-id' && tent < 5) salaRTC(ev, tent + 1).then(ok, falha); else falha(erroPeer(e))
    })
  })
}
function entrarRTC(codigo, ev) {
  return new Promise((ok, falha) => {
    if (!window.Peer) return falha(new Error('Conexão direta indisponível neste navegador.'))
    const peer = new window.Peer(opcoesPeer())
    let p, r, aberta = false, fim = false
    const caiu = () => { if (fim) return; fim = true; peer.destroy(); aberta ? ev.caiu() : falha(new Error('A sala fechou.')) }
    const prazo = setTimeout(() => { if (!aberta) { fim = true; peer.destroy(); falha(new Error('A sala não respondeu. Todos estão no mesmo Wi-Fi?')) } }, 15000)
    peer.on('open', () => {
      if (p) return
      p = peer.connect(PREFIXO + codigo, { label: 'p', reliable: true, serialization: 'json' })
      p.on('open', () => {
        aberta = true; clearTimeout(prazo)
        r = peer.connect(PREFIXO + codigo, { label: 'r', reliable: false, serialization: 'json' }); r.on('data', (d) => ev.msg(d))
        ok({ codigo, enviar(d, rapido) { const k = rapido && r?.open ? r : p; if (k.open && !(rapido && k.dataChannel?.bufferedAmount > 60000)) k.send(d) }, fechar() { fim = true; peer.destroy() } })
      })
      p.on('data', (d) => ev.msg(d)); p.on('close', caiu); p.on('error', caiu)
    })
    peer.on('error', (e) => { if (aberta || fim) return; fim = true; clearTimeout(prazo); peer.destroy(); falha(erroPeer(e)) })
  })
}

const abrirWS = () => new Promise((ok, falha) => {
  const w = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws')
  w.onopen = () => ok(w); w.onerror = () => falha(new Error('O servidor local não respondeu.'))
})
async function salaWS(ev, info) {
  const w = await abrirWS(), manda = (o) => w.readyState === 1 && w.send(JSON.stringify(o))
  return new Promise((ok, falha) => {
    w.onmessage = (m) => {
      const o = JSON.parse(m.data)
      if (o.op === 'sala') ok({ codigo: o.codigo, enviar: (pid, d) => manda({ op: 'para', pid, d }), chutar: (pid) => manda({ op: 'chutar', pid }), info: (i) => manda({ op: 'info', ...i }), fechar: () => w.close() })
      if (o.op === 'entrou') ev.entrou(o.pid)
      if (o.op === 'saiu') ev.saiu(o.pid)
      if (o.op === 'd') ev.msg(o.pid, o.d)
    }
    w.onclose = () => { falha(new Error('O servidor local caiu.')); ev.fim?.() }
    manda({ op: 'criar', codigo: novoCodigo(), ...info })
  })
}
async function entrarWS(codigo, ev) {
  const w = await abrirWS(), manda = (o) => w.readyState === 1 && w.send(JSON.stringify(o))
  return new Promise((ok, falha) => {
    let dentro = false, saindo = false
    w.onmessage = (m) => {
      const o = JSON.parse(m.data)
      if (o.op === 'dentro') { dentro = true; ok({ codigo, enviar: (d) => manda({ op: 'd', d }), fechar: () => { saindo = true; w.close() } }) }
      if (o.op === 'nao') falha(new Error(ERROS['peer-unavailable']))
      if (o.op === 'd') ev.msg(o.d)
    }
    w.onclose = () => { if (dentro && !saindo) ev.caiu(); else falha(new Error('Conexão encerrada.')) }
    manda({ op: 'entrar', codigo })
  })
}
