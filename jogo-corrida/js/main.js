// Telas e fluxo do jogo.
import { CARS, CORES, PINTURAS, ASAS, NEONS, BUZINAS, PECAS, NIVEL_MAX, precoPeca, COMPOSTOS, DIFICULDADES, MAX_JOGADORES, DINHEIRO_INICIAL, CARREIRA, PASSA, carById, limparVisual, limparNome } from './data.js'
import { PISTAS, PERIGOS, montarPista } from './tracks.js'
import { novoCarro, passo, entreCarros, pilotar } from './physics.js'
import { spritesCarro, limparCache, CARRO_W, CARRO_H } from './sprites.js'
import { bandeira } from './mundo.js'
import { desenhoPeca, efeitoPeca, nomePeca, limparPecas } from './pecas.js'
import { abrirPodio, fecharPodio } from './podio.js'
import { VOLTAS_RANK, ranking, recorde, anotar, juntar, pacote, pacotes } from './recordes.js'
import { Tela } from './render.js'
import { Sala } from './room.js'
import { Corrida, tempoTxt } from './race.js'
import { entrada } from './input.js'
import { som } from './audio.js'
import * as rede from './net.js'

const $ = (id) => document.getElementById(id)
// h('div.classe', {atributos}, ...filhos): texto sempre entra como texto, nunca como HTML
function h(tag, at, ...f) {
  const [t, ...cl] = tag.split('.'), e = document.createElement(t); if (cl.length) e.className = cl.join(' ')
  for (const k in at || {}) { const v = at[k]; if (v === undefined || v === false) continue; if (k.startsWith('on')) e[k] = v; else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v) }
  e.append(...f.filter((x) => x !== null && x !== undefined && x !== false)); return e
}
const guarda = { ler(k, d) { try { return JSON.parse(localStorage.getItem('copa-nitro-' + k)) ?? d } catch { return d } }, por(k, v) { try { localStorage.setItem('copa-nitro-' + k, JSON.stringify(v)) } catch {} } }
const dinheiro = (v) => '$' + v.toLocaleString('pt-BR')
const TOQUE = matchMedia('(pointer: coarse)').matches

// ---------- estado do aparelho ----------
const perfil = guarda.ler('perfil', null) || { nome: '', look: { car: CARS[(Math.random() * CARS.length) | 0].id, c1: CORES[(Math.random() * 8) | 0], c2: '#f2f2f2', pint: 'faixa', asa: 'gt', neon: '', num: (Math.random() * 99) | 0, buz: 0 } }
perfil.look = limparVisual(perfil.look)
const ajustes = { mus: 0.6, fx: 0.8, auto: false, ...guarda.ler('ajustes', {}) }
let cid; try { cid = sessionStorage.getItem('copa-nitro-cid'); if (!cid) { cid = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem('copa-nitro-cid', cid) } } catch { cid = Math.random().toString(36).slice(2) }

let estado = null, meuId = null, sala = null, con = null, corrida = null, codigo = '', solo = false, servidor = null, telaAtual = 'inicio'
let etapa = -1 // etapa da carreira em andamento; -1 = jogo comum
const tela = new Tela($('pista'))
const eu = () => estado?.js.find((j) => j.id === meuId)
const souDono = () => !!sala

function manda(m, rapido) { if (sala) sala.msg('eu', m); else con?.enviar(m, rapido) }

// ---------- navegação ----------
const TELAS = ['inicio', 'carreira', 'recordes', 'sala', 'oficina', 'espera', 'resultado', 'final', 'hud']
// Cada tela tem abas: só um painel aparece por vez, para tudo caber sem rolar.
function aba(tela, nome) {
  for (const b of $(tela).querySelectorAll('[data-aba]')) b.setAttribute('aria-pressed', String(b.dataset.aba === nome))
  for (const p of $(tela).querySelectorAll('[data-painel]')) p.hidden = p.dataset.painel !== nome
}
document.querySelectorAll('[data-aba]').forEach((b) => (b.onclick = () => { som.fx('clique'); aba(b.closest('.tela').id, b.dataset.aba) }))
function mostrar(t) {
  telaAtual = t; for (const k of TELAS) $(k).hidden = k !== t
  entrada.ativa = t === 'hud'; entrada.largar?.()
  if (t !== 'final') fecharPodio()
  if (t !== 'hud' && t !== 'espera') som.musica(t === 'final' ? 'podio' : t === 'carreira' || (etapa >= 0 && t === 'oficina') ? 'viagem' : 'menu')
}
function aviso(txt) { const d = h('div', {}, txt); $('avisos').append(d); setTimeout(() => d.remove(), 2600) }
function erro(t) { $('erro').textContent = t || '' }
function ocupado(b, txt) { for (const k of ['bCriar', 'bEntrar', 'bSolo', 'bCarreira']) $(k).disabled = b; $('bCriar').textContent = b && txt ? txt : 'Criar sala' }
async function telaCheia() {
  if (!TOQUE) return
  try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape') } catch {} // iPhone não permite; segue normal
}
let trava; async function acordado() { try { if (!trava || trava.released) trava = await navigator.wakeLock?.request('screen') } catch {} }
document.addEventListener('visibilitychange', () => { if (!document.hidden && telaAtual !== 'inicio') acordado() })

function salvarNome() { perfil.nome = limparNome($('nome').value); if ($('nome').value.trim()) guarda.por('perfil', perfil) }
const ola = () => ({ t: 'ola', cid, nome: perfil.nome || 'Piloto', look: perfil.look })

// ---------- criar / entrar / sair ----------
async function criar(sozinho, etapaCarreira) {
  etapa = etapaCarreira ? etapaCarreira.n : -1; salvarNome(); erro(); som.ligar(); telaCheia(); acordado(); solo = sozinho
  let rm
  const ev = {
    entrou() {}, saiu: (pid) => rm?.sair(pid), msg: (pid, d) => rm?.msg(pid, d), fim: () => { if (sala) { sairSala(); erro('O servidor local foi desligado.') } },
  }
  try {
    if (!sozinho) { ocupado(true, 'Abrindo…'); con = await rede.abrirSala(ev, { nome: 'Sala de ' + perfil.nome, n: 1 }) }
    rm = new Sala({ codigo: con?.codigo || '', solo: sozinho, enviar: (pid, m, r) => { if (pid === 'eu') queueMicrotask(() => sala === rm && receber(m)); else con?.enviar(pid, m, r) }, chutar: (pid) => con?.chutar(pid), recordes: (pid, m) => { if (juntar(m.p, m.l)) for (const p of rm.con.keys()) if (p !== 'eu') con?.enviar(p, pacote(m.p)) }, mudou: (s) => con?.info({ nome: 'Sala de ' + perfil.nome, n: s.js.filter((j) => !j.bot).length }) })
    sala = rm; codigo = rm.codigo; if (location.hash === '#teste') window.sala = rm; rm.msg('eu', ola()); if (etapaCarreira) rm.comecarEtapa(etapaCarreira)
  } catch (e) { con = null; erro(e.message) } finally { ocupado(false) }
}
async function entrar(cod, volta) {
  cod = rede.limparCodigo(cod)
  if (cod.length !== 4) { erro('O código da sala tem 4 letras.'); return false }
  salvarNome(); erro(); som.ligar(); if (!volta) telaCheia(); acordado(); solo = false; ocupado(true)
  try {
    con = await rede.entrarSala(cod, { msg: receber, caiu })
    codigo = cod; ultimaMsg = Date.now(); con.enviar(ola()); return true
  } catch (e) { con = null; if (!volta) erro(e.message); return false } finally { ocupado(false) }
}
let ultimaMsg = 0, voltando = false
async function caiu() {
  if (voltando || sala || telaAtual === 'inicio') return
  voltando = true; con?.fechar(); con = null
  for (let i = 0; i < 6; i++) { aviso('Conexão caiu. Voltando para a sala…'); await new Promise((r) => setTimeout(r, 1800)); if (!voltando) return; if (await entrar(codigo, true)) { voltando = false; return } }
  voltando = false; sairSala(); erro('A sala foi encerrada ou o Wi-Fi caiu.')
}
function sairSala() {
  voltando = false; const c = con; despedir(); setTimeout(() => c?.fechar(), sala ? 300 : 0); sala?.fechar(); sala = null; con = null; estado = null; meuId = null
  corrida?.fim(); corrida = null; tela.cv.style.filter = ''
  if (etapa >= 0) { etapa = -1; return abrirCarreira() }
  demonstrar(0); mostrar('inicio'); procurarSalas()
}
setInterval(() => { if (con && !sala) { con.enviar({ t: 'oi' }); if (ultimaMsg && Date.now() - ultimaMsg > 14000) caiu() } }, 1500)
const despedir = () => { if (sala) for (const pid of sala.con.keys()) if (pid !== 'eu') con?.enviar(pid, { t: 'fora', txt: 'O dono fechou a sala.' }) }
addEventListener('pagehide', () => { despedir(); con?.fechar() })

// ---------- mensagens ----------
function receber(m) {
  if (!m || typeof m !== 'object') return
  ultimaMsg = Date.now()
  switch (m.t) {
    case 'voce': meuId = m.id; if (!sala) for (const p of pacotes()) con?.enviar(p); break // leva os recordes deste aparelho para a sala
    case 'rec': if (!sala) juntar(m.p, m.l); break
    case 'estado': { const antes = estado?.fase; estado = m; if (meuId) aplicar(antes); break }
    case 'aviso': aviso(m.txt); break
    case 'fora': sairSala(); erro(m.txt || 'O dono da sala tirou você.'); break
    case 'corrida': largar(m); break
    default: corrida?.msg(m)
  }
}
function largar(m) {
  const js = m.grid.map((id) => estado.js.find((j) => j.id === id)).filter(Boolean), pista = montarPista(m.idx, m.sorteio), p = m.grid.includes(meuId) ? eu() : null
  corrida?.fim(); demo = null
  corrida = new Corrida({ tela, pista, eu: p, js, voltas: m.voltas, manda, recorde: recorde(pista.def.id, 'v')?.[3] }); if (location.hash === '#teste') window.corrida = corrida
  $('hud').querySelector('.toque').classList.toggle('auto', ajustes.auto)
  som.musica(pista.def.musica); mostrar('hud'); aplicarAuto()
  corrida.aviso(pista.def.nome, pista.def.lugar, 60)
  // dá um quadro para o navegador desenhar antes de avisar que está pronto
  setTimeout(() => manda({ t: 'carregou' }), 250)
}
function aplicar(antes) {
  const f = estado.fase
  if (etapa >= 0) salvarCarreira(f, antes)
  if (f !== 'corrida' && corrida) { corrida.fim(); corrida = null }
  if (f === 'sala') { if (antes !== 'sala') { demonstrar(estado.cfg.pistas[0]); aba('sala', souDono() && !solo ? 'gente' : 'carro') } desenharSala(); if (telaAtual !== 'sala') mostrar('sala') }
  if (f === 'oficina') { if (antes !== f) demonstrar(estado.pistas[estado.etapa]); desenharOficina(antes !== f); if (telaAtual !== 'oficina') mostrar('oficina') }
  if (f === 'corrida' && !corrida) { demonstrar(estado.pistas[estado.etapa]); mostrar('espera') }
  if (f === 'resultado') { if (antes !== f) { demonstrar(estado.ultimo.idx); anotarRecordes() } desenharResultado(); mostrar('resultado') }
  if (f === 'final') { if (telaAtual !== 'final') mostrar('final'); desenharFinal(antes !== f) }
  prazo = estado.prazo ? Date.now() + estado.prazo * 1000 : 0
}
let prazo = 0
setInterval(() => {
  const s = prazo ? Math.max(0, Math.ceil((prazo - Date.now()) / 1000)) : 0, junta = (x) => [x, s ? s + ' s' : ''].filter(Boolean).join(' · ')
  if (telaAtual === 'oficina') $('ofProntos').textContent = junta(textoProntos())
  if (telaAtual === 'resultado') $('resDica').textContent = junta(souDono() ? '' : 'Esperando o dono')
}, 500)

// ---------- cena de fundo dos menus ----------
let demo = null
function demonstrar(idx) {
  if (demo && demo.pista.idx === idx) return
  const pista = montarPista(idx), up = { motor: 0, cambio: 0, pneu: 2, nitro: 0, casco: 0 }
  const js = CARS.slice(0, 6).map((c, i) => ({ id: i, up, tire: 'misto', look: limparVisual({ car: c.id, c1: CORES[(i * 5) % 12], c2: CORES[(i * 3 + 8) % 12], pint: PINTURAS[i % 6].id, asa: i & 1 ? 'gt' : 'sem', num: i * 11 + 7 }) }))
  demo = { pista, js, cs: js.map((j, i) => { const c = novoCarro(j, i, 'sol'); c.dist = 9000 - i * 900 + (i ? 3500 : 0); c.v = 8000; return c }), bs: js.map((_, i) => ({ hab: 1, mul: 0.8 + i * 0.01 })), inp: js.map(() => ({})) }
  tela.pista(pista)
}
function quadroDemo(dt) {
  const d = demo; if (!d) return
  for (let r = dt; r > 0; r -= 1 / 60) d.cs.forEach((c, i) => { pilotar(c, d.pista, d.cs, d.bs[i], d.inp[i]); passo(c, d.inp[i], Math.min(r, 1 / 60), d.pista, () => {}); entreCarros(c, d.cs, 1 / 60, () => {}); c.dano = 0; c.oleoT = 0 })
  const f = d.cs[0]
  tela.desenhar({ dist: f.dist, x: f.x, y: f.y, vel: f.v, dt, carros: d.cs.map((c, i) => ({ dist: c.dist, x: c.x, y: c.y, vel: c.v, look: d.js[i].look, dir: c.dir, freio: c.freando, nitro: c.nitroT > 0, eu: !i })) })
}
let antes = performance.now(), sobra = 0
function laco(ag) {
  requestAnimationFrame(laco)
  const dt = Math.min(0.1, Math.max(0, (ag - antes) / 1000)); antes = ag
  if (corrida) return corrida.quadro(dt)
  sobra += dt; if (sobra > 1 / 32) { quadroDemo(Math.min(0.1, sobra)); sobra = 0 } // menus a 30 qps poupam bateria
}

// ---------- peças de interface ----------
function desenhaCarro(cv, look, pose = 0, freio = 0) { cv.width = CARRO_W; cv.height = CARRO_H; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; if (look.neon) { g.globalAlpha = 0.6; g.fillStyle = look.neon; g.beginPath(); g.ellipse(CARRO_W / 2, CARRO_H - 5, 56, 5, 0, 0, 7); g.fill(); g.globalAlpha = 1 } g.drawImage(spritesCarro(look)[pose + ',' + freio], 0, 0); return cv }
const pistasProntas = new Map(), pistaDe = (i) => { if (!pistasProntas.has(i)) pistasProntas.set(i, montarPista(i)); return pistasProntas.get(i) }
function desenhaTracado(cv, idx, n, grosso) { cv.width = cv.height = n; const g = cv.getContext('2d'), m = pistaDe(idx).mapa, k = n - grosso * 3, o = grosso * 1.5, d = PISTAS[idx].cor; for (const [w, c] of [[grosso * 1.7, d.zebra[0]], [grosso, '#f4f1e4']]) { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = 'round'; g.beginPath(); m.forEach((q, i) => i % 8 === 0 && g.lineTo(o + q[0] * k, o + q[1] * k)); g.closePath(); g.stroke() } return cv }
const chips = (l, atual, fn, trava) => h('div.chips', {}, ...l.map((o) => h('button.chip', { type: 'button', 'aria-pressed': String(o.id === atual), disabled: trava, onclick: () => { som.fx('clique'); fn(o.id) } }, o.nome)))

let pose = 0, parte = 'c1'
const PARTES = [['c1', 'Cor'], ['c2', 'Detalhe'], ['pint', 'Pintura'], ['asa', 'Aerofólio'], ['neon', 'Neon'], ['num', 'Número'], ['buz', 'Buzina']]
function mudarVisual(m) { Object.assign(perfil.look, m); perfil.look = limparVisual(perfil.look); guarda.por('perfil', perfil); desenharGaragem(); clearTimeout(mudarVisual.t); mudarVisual.t = setTimeout(() => manda({ t: 'perfil', nome: perfil.nome, look: perfil.look }), 120) }
function desenharGaragem() {
  const g = $('garagem'), l = perfil.look, c = carById(l.car), i = CARS.indexOf(c), preso = estado && estado.fase !== 'sala'
  const foco = g.contains(document.activeElement) ? document.activeElement.dataset.f : null
  const troca = (d) => { som.fx('clique'); mudarVisual({ car: CARS[(i + d + CARS.length) % CARS.length].id }) }
  const cores = (k) => h('div.cores', {}, ...CORES.map((x) => h('button', { type: 'button', style: 'background:' + x, 'aria-label': 'Cor ' + x, 'aria-pressed': String(x === l[k]), 'data-f': k + x, onclick: () => { som.fx('clique'); mudarVisual({ [k]: x }) } })), h('label', { title: 'Outra cor' }, h('input', { type: 'color', value: l[k], 'aria-label': 'Outra cor', onchange: (e) => mudarVisual({ [k]: e.target.value }) })))
  const soma = (d) => h('button.chip', { type: 'button', 'data-f': 'n' + d, 'aria-label': (d > 0 ? 'Somar ' : 'Tirar ') + Math.abs(d), onclick: () => { som.fx('clique'); mudarVisual({ num: (l.num + d + 100) % 100 }) } }, (d > 0 ? '+' : '−') + Math.abs(d))
  const opcoes = {
    c1: () => cores('c1'), c2: () => cores('c2'), pint: () => chips(PINTURAS, l.pint, (x) => mudarVisual({ pint: x })), asa: () => chips(ASAS, l.asa, (x) => mudarVisual({ asa: x })),
    neon: () => chips(NEONS, l.neon, (x) => mudarVisual({ neon: x })), buz: () => chips(BUZINAS.map((n, k) => ({ id: k, nome: n })), l.buz, (x) => { som.fx('buzina', x); mudarVisual({ buz: x }) }),
    num: () => h('div.chips.numero', {}, soma(-10), soma(-1), h('b', {}, String(l.num).padStart(2, '0')), soma(1), soma(10)),
  }
  g.replaceChildren(
    h('div.cx.carro', {},
      h('div.vitrine', {}, h('button', { type: 'button', 'aria-label': 'Carro anterior', 'data-f': 'a', hidden: preso, onclick: () => troca(-1) }, '◀'), desenhaCarro(h('canvas', { id: 'vit' }), l, pose), h('button', { type: 'button', 'aria-label': 'Próximo carro', 'data-f': 'p', hidden: preso, onclick: () => troca(1) }, '▶')),
      h('div.ficha', {}, h('div', {}, h('h3', {}, c.nome), h('small', {}, c.desc)), h('div', {}, ...[['Velocidade', c.vel], ['Arrancada', c.acel], ['Curva', c.grip], ['Nitro', c.nitro], ['Lataria', c.forca]].map(([t, n]) => h('div.nota', {}, t, h('i', { style: '--n:' + n, title: n + ' de 5' })))))),
    h('div.cx.partes', {},
      h('div.menu', {}, ...PARTES.map(([k, t]) => h('button', { type: 'button', 'aria-pressed': String(k === parte), 'data-f': 'm' + k, onclick: () => { som.fx('clique'); parte = k; desenharGaragem() } }, t))),
      h('div.escolha', {}, opcoes[parte]())))
  if (foco) g.querySelector(`[data-f="${CSS.escape(foco)}"]`)?.focus()
}
setInterval(() => { const v = $('vit'); if (v?.offsetParent) { pose = [0, 1, 0, -1][(performance.now() / 1100 | 0) % 4]; desenhaCarro(v, perfil.look, pose) } }, 300)

// ---------- sala ----------
let pagPistas = 0
function linkSala() { const b = servidor && ['localhost', '127.0.0.1'].includes(location.hostname) && servidor.enderecos[0] ? servidor.enderecos[0] + '/' : location.origin + location.pathname; return b + '?sala=' + codigo + (new URLSearchParams(location.search).get('sinal') ? '&sinal=' + new URLSearchParams(location.search).get('sinal') : '') }
function desenhaQR() {
  const cv = $('qr'); if (cv._c === codigo) return; cv._c = codigo
  const q = window.qrcode(0, 'M'); q.addData(linkSala()); q.make(); const n = q.getModuleCount(), k = Math.max(2, Math.floor(160 / (n + 4))); cv.width = cv.height = (n + 4) * k
  const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#12101f'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + 2) * k, (y + 2) * k, k, k)
}
function desenharSala() {
  if ($('garagem').parentNode !== $('lugarGar1')) { $('lugarGar1').append($('garagem')); desenharGaragem() }
  const gente = estado.js.filter((j) => !j.bot), dono = souDono(), cfg = estado.cfg
  $('convite').hidden = solo
  if (!solo) { $('codGrande').textContent = codigo; desenhaQR(); $('endereco').textContent = linkSala().replace(/^https?:\/\//, '') }
  $('nPil').textContent = `${estado.js.length}/${MAX_JOGADORES}`
  $('pilotos').replaceChildren(...[...estado.js].sort((a, b) => a.bot - b.bot).map((j) => h('li' + (j.id === meuId ? '.eu' : ''), {}, desenhaCarro(h('canvas'), j.look), h('b', {}, j.nome),
    h('em' + (j.bot ? '.bot' : j.pronto ? '.ok' : ''), {}, j.bot ? 'bot' : j.dono ? 'dono' : j.pronto ? 'pronto' : 'escolhendo'), dono && !j.bot && !j.dono && h('button', { type: 'button', 'aria-label': 'Tirar ' + j.nome, onclick: () => manda({ t: 'chutar', id: j.id }) }, '✕'))))
  const muda = (c) => { som.fx('clique'); manda({ t: 'cfg', cfg: c }) }, lst = (a) => a.map((n) => ({ id: n, nome: String(n) }))
  const naPag = (i) => (i / 10 | 0) === pagPistas, escolhidas = (k) => cfg.pistas.filter((i) => (i / 10 | 0) === k).length
  $('cxPistas').replaceChildren(h('div.chips.paginas', {}, ...['Clássicas', 'Volta ao mundo'].map((t, k) => h('button.chip', { type: 'button', 'aria-pressed': String(k === pagPistas), onclick: () => { som.fx('clique'); pagPistas = k; desenharSala() } }, `${t} (${escolhidas(k)})`))), h('div.pistas', {}, ...PISTAS.map((p, i) => naPag(i) && h('button', { type: 'button', 'aria-pressed': String(cfg.pistas.includes(i)), disabled: !dono, onclick: () => muda({ pistas: cfg.pistas.includes(i) ? cfg.pistas.filter((x) => x !== i) : [...cfg.pistas, i] }) }, desenhaTracado(h('canvas'), i, 88, 7), h('span', {}, p.nome)))))
  $('cfg').replaceChildren(
    h('div.opc', {}, h('span', {}, 'Voltas'), chips(lst([1, 2, 3, 5]), cfg.voltas, (v) => muda({ voltas: v }), !dono)),
    h('div.opc', {}, h('span', {}, 'Bots'), chips(lst([0, 1, 3, 5, 7]), cfg.bots, (v) => muda({ bots: v }), !dono)),
    h('div.opc', {}, h('span', {}, 'Nível'), chips(DIFICULDADES, cfg.dif, (v) => muda({ dif: v }), !dono)),
    h('div.opc', {}, h('span', {}, `${cfg.pistas.length} pista${cfg.pistas.length > 1 ? 's' : ''}`), dono && h('div.chips', {}, h('button.chip', { type: 'button', onclick: () => muda({ pistas: PISTAS.map((_, i) => i) }) }, 'Todas'), h('button.chip', { type: 'button', onclick: () => muda({ pistas: [...PISTAS.keys()].sort(() => Math.random() - 0.5).slice(0, 3) }) }, 'Sortear 3'))))
  const eue = eu(), faltam = gente.filter((j) => !j.pronto && !j.dono).length
  $('bComecar').textContent = dono ? 'Começar' : eue?.pronto ? 'Esperar' : 'Pronto!'
  $('salaDica').textContent = dono ? (solo ? '' : gente.length < 2 ? 'Chame os amigos em Pilotos' : faltam ? `Falta${faltam > 1 ? 'm' : ''} ${faltam}` : 'Todos prontos!') : eue?.pronto ? 'Esperando o dono' : ''
}

// ---------- oficina ----------
const CLIMA = { sol: 'Pista seca', noite: 'Noite, pista seca', neblina: 'Neblina, pista seca', chuva: 'Chuva forte', neve: 'Neve e gelo', cinzas: 'Cinzas, pista seca' }
function textoProntos() { if (!estado) return ''; const g = estado.js.filter((j) => !j.bot && j.on); return solo ? '' : `${g.filter((j) => j.pronto).length} de ${g.length} prontos` }
function desenharOficina(nova) {
  const j = eu(); if (!j) return
  if ($('garagem').parentNode !== $('lugarGar2')) { $('lugarGar2').append($('garagem')); desenharGaragem() }
  if (nova) { aba('oficina', 'proxima'); vendo = null }
  const idx = estado.pistas[estado.etapa], p = PISTAS[idx]
  $('ofGrana').textContent = dinheiro(j.grana)
  $('proxima').replaceChildren(
    h('div.prox', {}, desenhaTracado(h('canvas'), idx, 200, 12), h('div', {}, h('small.onde', {}, bandeirinha(p.pais), `Corrida ${estado.etapa + 1} de ${estado.pistas.length} · ${p.lugar}`), h('h3', {}, p.nome), h('p.clima', {}, CLIMA[p.clima]), linhaRecorde(p.id))),
    h('p.dica', {}, p.dica), h('div.tags', {}, ...Object.keys(PERIGOS).filter((k) => p.obj[k]).map((k) => h('span', {}, PERIGOS[k]))),
    h('div.pneus', {}, h('span', {}, 'Pneu'), ...COMPOSTOS.map((c) => h('button.chip', { type: 'button', 'aria-pressed': String(c.id === j.tire), onclick: () => { som.fx('clique'); manda({ t: 'pneu', id: c.id }) } }, c.nome, h('small', {}, c.desc)))))
  desenharLoja(j, p.clima)
  $('bPronto').textContent = solo ? 'Correr!' : j.pronto ? 'Esperando…' : 'Pronto!'; $('ofProntos').textContent = textoProntos()
}

// Vitrine: à esquerda as cinco peças do carro, à direita a peça escolhida, o que ela muda e o preço.
let peca = 'motor', vendo = null
function copiar(cv, img) { cv.width = img.width; cv.height = img.height; cv.getContext('2d').drawImage(img, 0, 0); return cv }
function bandeirinha(p) { const c = copiar(h('canvas.band'), bandeira(p)); c.setAttribute('aria-hidden', 'true'); return c }
function desenharLoja(j, clima) {
  const q = PECAS.find((x) => x.id === peca), n = j.up[peca], prox = Math.min(NIVEL_MAX, n + 1), ver = vendo ?? prox, custo = precoPeca(peca, ver - 1)
  const troca = (id, v) => { som.fx('clique'); peca = id; vendo = v; desenharLoja(eu(), clima) }, pode = (id) => j.up[id] < NIVEL_MAX && j.grana >= precoPeca(id, j.up[id])
  const agora = efeitoPeca(peca, n, j, clima), novo = efeitoPeca(peca, ver, j, clima)
  const [txt, liga] = ver === n ? ['No carro', false] : ver < n ? ['Você já passou dessa', false] : ver > n + 1 ? ['Falta a anterior', false] : j.grana < custo ? [`Faltam ${dinheiro(custo - j.grana)}`, false] : [`Comprar ${dinheiro(custo)}`, true]
  $('nPecas').textContent = PECAS.filter((x) => pode(x.id)).length || ''
  $('pecas').replaceChildren(
    h('div.prateleira', {}, ...PECAS.map((x) => h('button', { type: 'button', 'aria-pressed': String(x.id === peca), onclick: () => troca(x.id, null) }, copiar(h('canvas'), desenhoPeca(x.id, j.up[x.id])), h('b', {}, x.nome), h('span.nv', { role: 'img', 'aria-label': `Nível ${j.up[x.id]} de ${NIVEL_MAX}` }, ...Array.from({ length: NIVEL_MAX }, (_, i) => h(i < j.up[x.id] ? 'i.on' : 'i'))), pode(x.id) && h('em', { title: 'Dá para comprar' }, '$')))),
    h('div.bancada', {},
      h('div.foco', {}, copiar(h('canvas'), desenhoPeca(peca, ver))),
      h('div.dados', {}, h('h3', {}, nomePeca(peca, ver)), h('small', {}, q.desc),
        ...novo.map(([rot, val, k], i) => h('div.efeito', {}, h('span', {}, rot), h('i', { style: `--a:${Math.min(agora[i][2], k).toFixed(3)};--b:${k.toFixed(3)}` }), h('b', {}, ver > n && agora[i][1] !== val ? `${agora[i][1].split(' ')[0]} → ${val}` : val))),
        h('button.bt' + (liga ? '.pri' : ''), { type: 'button', disabled: !liga, onclick: () => { som.fx('ok'); vendo = null; manda({ t: 'comprar', id: peca }); aviso(`${nomePeca(peca, ver)} no carro!`) } }, txt)),
      h('div.degraus', {}, ...q.niveis.map((nome, i) => h('button' + (i <= n ? '.tem' : ''), { type: 'button', 'aria-label': nome + (i <= n ? ', já é sua' : ''), 'aria-pressed': String(i === ver), onclick: () => troca(peca, i) }, copiar(h('canvas'), desenhoPeca(peca, i)))))))
}

// ---------- carreira ----------
const zero = { motor: 0, cambio: 0, pneu: 0, nitro: 0, casco: 0 }
const carreira = { aberta: 0, medalhas: [], grana: DINHEIRO_INICIAL, up: zero, dif: 'normal', foto: null, ...guarda.ler('carreira', {}) }
let alvo = 0, avisoEtapa = ''
const idxPista = (id) => PISTAS.findIndex((p) => p.id === id), MEDALHA = ['🥇', '🥈', '🥉']
function abrirCarreira() {
  alvo = Math.min(carreira.foto?.n ?? carreira.aberta, CARREIRA.length - 1); aba('carreira', 'paises'); desenharCarreira(); mostrar('carreira')
}
function desenharCarreira() {
  if ($('garagem').parentNode !== $('lugarGar3')) { $('lugarGar3').append($('garagem')); desenharGaragem() }
  const e = CARREIRA[alvo], presa = alvo > carreira.aberta, meio = carreira.foto?.n === alvo && carreira.foto.etapa > 0, lista = e.pistas.map(idxPista)
  demonstrar(lista[0])
  $('carGrana').textContent = dinheiro(carreira.grana)
  $('paises').replaceChildren(...CARREIRA.map((x, i) => h('button' + (i > carreira.aberta ? '.presa' : ''), { type: 'button', 'aria-pressed': String(i === alvo), onclick: () => { som.fx('clique'); alvo = i; desenharCarreira() } }, bandeirinha(x.pais), h('b', {}, x.nome), h('span', {}, i > carreira.aberta ? '🔒' : MEDALHA[carreira.medalhas[i] - 1] || (i === carreira.aberta ? '▶' : '')))))
  $('etapa').replaceChildren(
    h('h3', {}, bandeirinha(e.pais), e.gp),
    h('div.roteiro', {}, ...lista.map((i) => h('div', {}, desenhaTracado(h('canvas'), i, 120, 9), h('b', {}, PISTAS[i].nome), h('small', {}, PISTAS[i].lugar)))),
    h('p.dica', {}, presa ? 'Passe pelos países anteriores para liberar.' : meio ? `Você parou na corrida ${Math.min(carreira.foto.etapa + 1, lista.length)} de ${lista.length}.` : alvo < carreira.aberta ? 'Já conquistado. Correr de novo paga metade do prêmio.' : `Termine entre os ${PASSA} primeiros para seguir viagem.`),
    h('div.opc', {}, h('span', {}, 'Nível'), chips(DIFICULDADES, carreira.dif, (v) => { carreira.dif = v; guarda.por('carreira', carreira); desenharCarreira() })))
  $('bCorrer').disabled = presa; $('bCorrer').textContent = meio ? 'Continuar' : 'Correr!'
}
function correrEtapa() {
  const e = CARREIRA[alvo], foto = carreira.foto?.n === alvo ? carreira.foto : null
  som.fx('ok'); criar(true, { n: alvo, pistas: e.pistas.map(idxPista), voltas: 3, dif: carreira.dif, grana: carreira.grana, up: carreira.up, premio: alvo < carreira.aberta ? 0.5 : 1, foto })
}
// Guarda a cada passo: dá para fechar o jogo no meio e continuar depois.
function salvarCarreira(f, antes) {
  const j = eu(); if (!j || !sala?.carreira || !['oficina', 'resultado', 'final'].includes(f)) return
  carreira.grana = j.grana; carreira.up = { ...j.up }
  if (f !== 'final') carreira.foto = { n: etapa, ...sala.foto() }
  else if (antes !== f) {
    carreira.foto = null
    const p = [...estado.js].sort((a, b) => b.pts - a.pts || b.vit - a.vit).findIndex((x) => x.id === meuId) + 1, inedita = etapa === carreira.aberta
    if (p <= PASSA) { carreira.medalhas[etapa] = Math.min(p, carreira.medalhas[etapa] || 9); if (inedita) carreira.aberta++ }
    const prox = CARREIRA[etapa + 1]
    avisoEtapa = p > PASSA ? `${p}º lugar. Precisa ficar entre os ${PASSA}: tente de novo!` : !prox ? (p === 1 ? 'Campeão mundial!' : `${p}º do mundo! Falta só o ouro.`) : inedita ? `${p}º lugar! Próximo país: ${prox.nome}` : `${p}º lugar!`
  }
  guarda.por('carreira', carreira)
}

// ---------- recordes ----------
let recPista = 0, recTipo = 'c'
const linhaRecorde = (id) => { const r = recorde(id, 'c'); return h('p.rec', {}, r ? `🏆 ${r[0]} · ${tempoTxt(r[3])}` : '🏆 Sem recorde ainda') }
function anotarRecordes() {
  const u = estado.ultimo, id = PISTAS[u.idx].id
  for (const l of u.linhas) {
    if (!l.gente) continue
    const j = estado.js.find((x) => x.id === l.id); if (!j) continue
    const r = anotar(id, { nome: l.nome, look: j.look, corrida: u.voltas === VOLTAS_RANK ? l.tempo : 0, volta: l.volta })
    if (r.c === 1) aviso(`🏆 Recorde da pista: ${l.nome}, ${tempoTxt(l.tempo)}`)
    else if (r.v === 1) aviso(`🏆 Volta mais rápida: ${l.nome}, ${tempoTxt(l.volta)}`)
    else if (l.id === meuId && r.c) aviso(`Você entrou no ranking: ${r.c}º lugar`)
  }
}
function abrirRecordes() { desenharRecordes(); mostrar('recordes') }
function desenharRecordes() {
  const p = PISTAS[recPista], l = ranking(p.id, recTipo), anda = (d) => { som.fx('clique'); recPista = (recPista + d + PISTAS.length) % PISTAS.length; desenharRecordes() }
  demonstrar(recPista)
  $('recTipos').replaceChildren(...[['c', `Corrida (${VOLTAS_RANK} voltas)`], ['v', 'Melhor volta']].map(([k, t]) => h('button', { type: 'button', 'aria-pressed': String(k === recTipo), onclick: () => { som.fx('clique'); recTipo = k; desenharRecordes() } }, t)))
  $('recPista').replaceChildren(h('button', { type: 'button', 'aria-label': 'Pista anterior', onclick: () => anda(-1) }, '◀'), h('div', {}, desenhaTracado(h('canvas'), recPista, 200, 12), h('h3', {}, p.nome), h('small.onde', {}, bandeirinha(p.pais), p.lugar)), h('button', { type: 'button', 'aria-label': 'Próxima pista', onclick: () => anda(1) }, '▶'))
  $('tabRec').replaceChildren(...(l.length ? l.map((r, i) => h('tr' + (r[0].toLowerCase() === perfil.nome.toLowerCase() ? '.eu' : ''), {}, h('td', {}, MEDALHA[i] || i + 1 + 'º'), h('td', {}, h('i', { style: 'background:' + r[2] }), r[0]), h('td', {}, carById(r[1]).nome), h('td', {}, tempoTxt(r[3])))) : [h('tr', {}, h('td.vazio', {}, 'Ninguém correu aqui ainda. Seja o primeiro!'))]))
}

// ---------- resultado e pódio ----------
function desenharResultado() {
  const u = estado.ultimo, cor = (id) => estado.js.find((j) => j.id === id)?.look.c1 || '#888', ult = estado.etapa + 1 >= estado.pistas.length
  $('resTit').textContent = PISTAS[u.idx].nome
  $('tabRes').replaceChildren(h('tr', {}, ...['', 'Piloto', 'Tempo', 'Pontos', 'Na pista', 'Prêmio', 'Total'].map((t) => h('th', {}, t))), ...u.linhas.map((l, i) => h('tr' + (l.id === meuId ? '.eu' : ''), {}, h('td', {}, i + 1 + 'º'), h('td', {}, h('i', { style: 'background:' + cor(l.id) }), l.nome), h('td', {}, l.tempo ? tempoTxt(l.tempo) : 'não chegou'), h('td', {}, '+' + l.pts), h('td', {}, l.pista ? dinheiro(l.pista) : '—'), h('td', {}, dinheiro(l.premio)), h('td', {}, String(estado.js.find((j) => j.id === l.id)?.pts ?? '—')))))
  $('bSeguir').hidden = !souDono(); $('bSeguir').textContent = ult ? 'Ver o pódio' : 'Continuar'
}
function desenharFinal(novo) {
  const cl = [...estado.js].sort((a, b) => b.pts - a.pts || b.vit - a.vit)
  $('tabFim').replaceChildren(h('tr', {}, ...['', 'Piloto', 'Vitórias', 'Pontos'].map((t) => h('th', {}, t))), ...cl.map((j, i) => h('tr' + (j.id === meuId ? '.eu' : ''), {}, h('td', {}, i + 1 + 'º'), h('td', {}, h('i', { style: 'background:' + j.look.c1 }), j.nome), h('td', {}, String(j.vit)), h('td', {}, String(j.pts)))))
  $('bDenovo').hidden = !souDono(); $('fimDica').textContent = souDono() ? '' : 'Esperando o dono'
  if (novo) {
    const et = CARREIRA[etapa]
    abrirPodio($('podio'), { pilotos: cl, titulo: et?.gp || 'Copa Nitro', pais: et?.pais }); som.fx('torcida'); if (cl[0]?.id === meuId) som.fx('chegada')
    $('fimTit').textContent = et?.gp || 'Pódio da copa'; $('bDenovo').textContent = et ? 'Continuar' : 'Voltar à sala'
  }
  if (etapa >= 0) $('fimDica').textContent = avisoEtapa
}

// ---------- início ----------
async function procurarSalas() {
  servidor = await rede.acharServidorLocal(); const l = $('locais'); l.hidden = !servidor?.salas.length
  if (servidor) l.replaceChildren(h('small', {}, 'Salas neste Wi-Fi'), ...servidor.salas.map((s) => h('button', { type: 'button', onclick: () => entrar(s.codigo) }, `${s.nome} (${s.codigo}) · ${s.n} de ${MAX_JOGADORES}`)))
}
setInterval(() => { if (servidor && telaAtual === 'inicio' && !document.hidden) procurarSalas() }, 4000)
function aplicarAuto() { entrada.auto = ajustes.auto; $('hud').querySelector('.toque').classList.toggle('auto', ajustes.auto) }

$('nome').value = perfil.nome
$('bEmPe').onclick = () => { document.body.classList.add('em-pe') }
const conv = rede.limparCodigo(new URLSearchParams(location.search).get('sala'))
if (conv) { $('codigo').value = conv; $('bEntrar').classList.add('pri'); $('bCriar').classList.remove('pri') }
$('bCriar').onclick = () => criar(false); $('bSolo').onclick = () => criar(true); $('bCarreira').onclick = () => { salvarNome(); som.ligar(); telaCheia(); abrirCarreira() }
$('bRecordes').onclick = () => { som.fx('clique'); abrirRecordes() }; $('bCorrer').onclick = correrEtapa
for (const b of document.querySelectorAll('[data-inicio]')) b.onclick = () => { som.fx('clique'); demonstrar(0); mostrar('inicio') }
 $('fInicio').onsubmit = (e) => { e.preventDefault(); entrar($('codigo').value) }
$('bComecar').onclick = () => { som.fx('ok'); manda(souDono() ? { t: 'comecar' } : { t: 'pronto', v: !eu()?.pronto }) }
$('bPronto').onclick = () => { som.fx('ok'); manda({ t: 'pronto', v: !eu()?.pronto }) }
$('bSeguir').onclick = () => { som.fx('ok'); manda({ t: 'seguir' }) }
$('bDenovo').onclick = () => { som.fx('ok'); if (etapa >= 0) sairSala(); else manda({ t: 'seguir' }) }
$('bChamar').onclick = async () => {
  const d = { title: 'Copa Nitro', text: `Entra na minha corrida! Código ${codigo}`, url: linkSala() }
  try { if (navigator.share) return await navigator.share(d); await navigator.clipboard.writeText(d.url); aviso('Link copiado!') } catch (e) { if (e?.name !== 'AbortError') aviso('Copie o endereço abaixo do botão') }
}
document.querySelectorAll('[data-abre]').forEach((b) => (b.onclick = () => { $('bAbandonar').hidden = telaAtual === 'inicio'; $(b.dataset.abre).showModal() }))
document.querySelectorAll('[data-sair]').forEach((b) => (b.onclick = () => { if (solo || confirm(souDono() ? 'Sair fecha a sala para todos. Sair mesmo?' : 'Sair da sala?')) sairSala() }))
$('ajustes').onclose = () => { if ($('ajustes').returnValue === 'sair') { $('ajustes').returnValue = ''; if (solo || confirm(souDono() ? 'Sair fecha a sala para todos. Sair mesmo?' : 'Sair da sala?')) sairSala() } }
$('vMus').value = ajustes.mus; $('vFx').value = ajustes.fx; $('auto').checked = ajustes.auto
const salvaAj = () => { ajustes.mus = +$('vMus').value; ajustes.fx = +$('vFx').value; ajustes.auto = $('auto').checked; som.volumes(ajustes.mus, ajustes.fx); aplicarAuto(); guarda.por('ajustes', ajustes) }
for (const k of ['vMus', 'vFx', 'auto']) $(k).oninput = salvaAj
som.volumes(ajustes.mus, ajustes.fx); aplicarAuto(); entrada.iniciar($('hud'))
// navegadores só liberam som depois de um toque
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => som.ligar(), { capture: true })
navigator.storage?.persist?.().catch(() => {}) // pede ao navegador para não apagar carreira e recordes
som.musica('menu'); mostrar('inicio'); demonstrar(0); requestAnimationFrame(laco); procurarSalas()
document.fonts.load('20px "Jersey 10"').then(() => { limparCache(); limparPecas(); if (demo) tela.pista(demo.pista) })
