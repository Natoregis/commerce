// A corrida no aparelho de cada jogador: simula o próprio carro e mostra os outros pela rede.
import { novoCarro, passo, entreCarros, pilotar, mod, VREF } from './physics.js'
import { sinais, REDE_HZ } from './room.js'
import { entrada } from './input.js'
import { som } from './audio.js'
import { ITENS, EMOJIS } from './data.js'
import { Chegada } from './chegada.js'
import { Gravador } from './fantasma.js'
import { leva, REPOE, repoe } from './tracks.js'
import { VOLTAS_RANK } from './recordes.js'
import { ganhar, somar } from './conquistas.js'

const $ = (id) => document.getElementById(id)
const poe = (el, v) => { if (el._v !== v) { el._v = v; el.textContent = v } }
const estilo = (el, k, v) => { if (el['_' + k] !== v) { el['_' + k] = v; el.style.setProperty(k, v) } }
export const segundos = (s) => Math.abs(s).toFixed(2).replace('.', ',')
export const tempoTxt = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`
const ICONE = { oleo: '🛢️', pulso: '⚡', escudo: '🛡️', turbo: '🚀', ima: '🧲' }

export class Corrida {
  static retro = false // o retrovisor continua como você deixou na corrida seguinte
  constructor({ tela, pista, eu, js, voltas, manda, recorde, relogio, fantasma, aoGravar }) {
    Object.assign(this, { tela, pista, voltas, manda, recorde, relogio, fantasma, aoGravar })
    this.js = new Map(js.map((j) => [j.id, j])); this.eu = eu
    this.outros = new Map(); this.fins = []; this.pego = new Map(); this.voltaEm = new Map(); this.manchas = []; this.palQ = new Map(); this.pipoco = new Map()
    this.toques = []; this.t = -99; this.buzT = this.emoT = -1e9; this.emo = new Map(); this.chegada = new Chegada(pista.L * voltas); this.acum = 0; this.envio = 0; this.pedidos = new Map(); this.melhor = 0; this.iniVolta = 0; this.volta = 0; this.ganho = 0
    js.forEach((j, i) => { const c = novoCarro(j, i, pista.def.clima); if (eu && j.id === eu.id) this.c = c; else this.outros.set(j.id, { id: j.id, dist: c.dist, x: c.x, v: 0, y: 0, dir: 0, f: 0, dv: 0, ad: c.dist, ax: c.x, em: 0 }) })
    this.par = eu?.eq === undefined ? null : js.find((j) => j !== eu && j.eq === eu.eq)?.id // parceiro na carreira em dupla
    if (relogio) for (const o of pista.objs) if (['grana', 'saco', 'caixa'].includes(o.tipo)) this.pego.set(o.i, 99) // sozinho, isso não serve para nada
    if (this.c) { this.gravaV = new Gravador(); if (voltas === VOLTAS_RANK) this.grava = new Gravador() }
    this.plateia = !this.c // entrou no meio: assiste ao líder
    this.bot = { hab: 0.8, mul: 0.85 }; this.inpBot = {}
    tela.pista(pista); this.mapaBase = this.fazMapa()
    $('hud').classList.toggle('plateia', this.plateia); $('hud').classList.toggle('relogio', !!relogio); $('hud').classList.remove('lenta', 'fala', 'mira', 'esperando'); $('sinal').className = ''
    $('gapNm').textContent = fantasma ? 'Fantasma' : 'Gravando'; poe($('gap'), fantasma ? '0,00' : '●'); $('gap').className = ''
    for (const id of ['msg', 'submsg']) { $(id).textContent = ''; $(id)._v = '' }
    $('oleo').style.opacity = 0; this.tela.cv.style.filter = ''; this.tela.luz.oleo = 0
    this.lista(); this.item(null)
  }
  fazMapa() {
    const c = document.createElement('canvas'), n = 132; c.width = c.height = n
    const g = c.getContext('2d'), m = this.pista.mapa, p = (q) => [12 + q[0] * (n - 24), 12 + q[1] * (n - 24)]
    for (const [w, cor] of [[9, '#14121f'], [5, '#f4f1e4']]) { g.lineWidth = w; g.strokeStyle = cor; g.lineJoin = 'round'; g.beginPath(); m.forEach((q, i) => i % 6 === 0 && g.lineTo(...p(q))); g.closePath(); g.stroke() }
    const [x, y] = p(m[0]); g.fillStyle = '#e5282c'; g.fillRect(x - 5, y - 2, 10, 4)
    return c
  }
  ja() { this.t = -4; som.motor(!this.plateia) }
  guardarVolta() { const v = this.voltaQ; this.voltaQ = null; if (v) this.aoGravar?.('v', v.tempo, v.q) }
  fim() { this.guardarVolta(); som.motor(false); $('sinal').className = ''; $('hud').classList.remove('lenta', 'fala', 'mira', 'esperando'); this.tela.cv.style.filter = ''; this.tela.luz.oleo = 0; $('oleo').style.opacity = 0 }

  // ---------- mensagens da sala ----------
  msg(m) {
    if (m.t === 'ja') this.ja()
    if (m.t === 'foto') {
      if (m.n < (this.nFoto || 0)) return // chegou fora de ordem
      this.nFoto = m.n
      const ag = performance.now()
      if (this.plateia && this.t < 0) this.t = 0.1
      for (const [id, dist, x, v, y, dir, f] of m.c) { const o = this.outros.get(id); if (o) { o.ad = dist; o.ax = x; o.v = v; o.ay = y; o.dir = dir; o.f = f; o.em = ag } }
    }
    if (m.t === 'pego') this.foiPego(m)
    if (m.t === 'usou') this.foiUsado(m)
    if (m.t === 'limpou') {
      this.manchas = this.manchas.filter((q) => q.n !== m.n)
      const eu = this.eu?.id, vit = this.nome(m.id)
      if (this.c && m.id === eu) {
        if (m.esc || this.c.escudoT > 0) { som.fx('escudo'); this.flutua('Escudo!') }
        else { this.c.oleoT = 2.8; this.evento('oleo'); this.aviso('', m.de === eu ? 'Você caiu no próprio óleo!' : `Você caiu no óleo de ${this.nome(m.de)}!`, 2.4) }
      } else if (m.de === eu) { this.aviso('', m.esc ? `${vit} se defendeu do seu óleo` : `${vit} caiu no seu óleo!`, 2.4); if (!m.esc) som.fx('saco') }
      else if (!m.esc && !(this.avT > 0)) this.aviso('', m.de === m.id ? `${vit} caiu no próprio óleo!` : `${vit} caiu no óleo de ${this.nome(m.de)}!`, 1.8) // para os outros, só se não tapar outro aviso
    }
    if (m.t === 'chegou') {
      m.em = this.t; this.fins.push(m)
      if (this.eu && m.id === this.eu.id) { const p = this.fins.length, df = this.fantasma && (this.fantasma.volta ? this.melhor : m.tempo) - this.fantasma.tempo; if (this.relogio) { this.aviso(tempoTxt(m.tempo), df === null || df === undefined ? 'Fantasma gravado!' : df < 0 ? `Venceu o fantasma por ${segundos(df)} s` : `O fantasma ganhou por ${segundos(df)} s`, 9); if (!(df >= 0)) this.confete = 4; return }
        this.aviso(p + 'º lugar!', p === 1 ? 'Vitória! Volta de honra' : 'Você completou a prova', 9); if (p <= 3) this.confete = 4 }
      else if (!this.acabei) this.aviso('', `${this.nome(m.id)} chegou em ${this.fins.length}º!`, 2)
    }
    if (m.t === 'contagem' && !this.relogio) this.fimT = this.t + m.s
    if (m.t === 'chegou' || m.t === 'contagem') $('hud').classList.toggle('esperando', !this.relogio && this.fins.length > 0 && [...this.js.values()].every((j) => j.bot || !j.on || this.fins.some((f) => f.id === j.id)))
    if (m.t === 'emo' && m.id !== this.eu?.id) this.fala(m.id, m.n)
    if (m.t === 'lenta') this.lenta(m.f)
    if (m.t === 'buz' && m.id !== this.eu?.id) { // a minha já tocou na hora do toque
      const o = this.outros.get(m.id); if (!o || !this.c || Math.abs(mod(o.dist - this.c.dist + this.pista.L / 2, this.pista.L) - this.pista.L / 2) < 12000) som.fx('buzina', m.n) }
  }
  fala(id, n) { if (!EMOJIS[n]) return; this.emo.set(id, { e: EMOJIS[n], ini: performance.now() }); som.fx('emoji') }
  falando(id) { const e = this.emo.get(id); return e && performance.now() - e.ini < 3200 ? e : null }
  // ---------- chegada em câmera lenta ----------
  lenta(f) {
    if (!f?.length) return
    this.chegada.comecar(f); this.vendo = true; som.motor(false)
    this.tela.luz.oleo = 0; estilo(this.tela.cv, 'filter', 'none'); estilo($('oleo'), 'opacity', '0')
    $('hud').classList.add('lenta'); $('hud').classList.remove('fala', 'retro'); poe($('ftNome'), ''); poe($('ftSub'), 'Chegada em câmera lenta'); $('foto').classList.remove('flash')
  }
  repetir(dt) {
    const q = this.chegada.quadro(dt), [a, b] = this.chegada.f
    if (q.passou && !this.revelou) {
      this.revelou = true; const df = b ? b.tempo - a.tempo : 0
      poe($('ftNome'), a.id === this.eu?.id ? 'Você venceu!' : `${this.nome(a.id)} venceu!`)
      poe($('ftSub'), !b ? tempoTxt(a.tempo) : df < 0.005 ? `Empate no relógio com ${this.nome(b.id)}` : `${segundos(df)} s na frente de ${b.id === this.eu?.id ? 'você' : this.nome(b.id)}`)
      $('foto').classList.add('flash'); som.fx('flash'); som.fx('torcida')
    }
    if (!q.carros) return this.pintar(dt, { pulso: {} })
    if (q.passou) this.tela.solta('confete', 2)
    this.tela.desenhar({
      dist: q.dist, x: q.x, y: 0, vel: q.carros[0].vel, dt: dt * Math.max(0.02, q.vel), manchas: [], escondido: (o) => o.tipo !== 'turbo' && o.tipo !== 'rampa',
      carros: q.carros.map((o) => { const j = this.js.get(o.id); return { ...o, look: j.look, nome: j.nome, par: o.id === this.par, freio: o.f & 4, nitro: o.f & 1, risca: o.f & 32, dano: (o.f >> 6) & 3 } }),
    })
  }
  nome(id) { return this.js.get(id)?.nome || '?' }
  // O item já foi levado? Nitro e caixa somem só por um instante; os outros, até a leva seguinte.
  sumiu(o, volta) { const p = this.pego.get(o.i) ?? -1; return repoe(o) ? p === 99 || this.t < this.voltaEm.get(o.i) : p >= leva(o, volta, this.voltas) }
  foiPego(m) {
    if (repoe(this.pista.objs[m.i])) this.voltaEm.set(m.i, this.t + REPOE)
    else this.pego.set(m.i, Math.max(m.v, this.pego.get(m.i) ?? -1))
    if (!this.c || m.id !== this.eu.id) return
    const o = this.pista.objs[m.i], c = this.c
    if (m.g) { somar('notas'); this.ganho += m.g; som.fx(m.g > 100 ? 'saco' : 'grana'); this.tela.solta('grana', m.g > 100 ? 14 : 5); this.flutua('+$' + m.g) }
    if (o.tipo === 'nitro') { c.nitros++; som.fx('pega'); this.flutua('+1 nitro') }
    if (o.tipo === 'chave') { c.dano = Math.max(0, c.dano - 45); som.fx('pega'); this.flutua('Consertado') }
    if (m.item) { this.item(m.item); som.fx('caixa'); this.flutua(ITENS[m.item].nome) }
  }
  foiUsado(m) {
    const meu = this.eu && m.id === this.eu.id, c = this.c
    if (m.item === 'oleo') { this.manchas.push({ dist: m.d, x: m.x, n: m.n }); if (this.manchas.length > 12) this.manchas.shift(); if (meu) som.fx('oleo') }
    if (meu) {
      this.item(null)
      if (m.item === 'escudo') { c.escudoT = 8; som.fx('escudo') }
      if (m.item === 'turbo') { c.nitroT = 2; som.fx('nitro') }
      if (m.item === 'ima') { c.imaT = 8; som.fx('escudo') }
      if (m.item === 'pulso') { if (m.alvo) somar('pulsos'); som.fx('pulso'); this.aviso('', m.alvo ? `Pulso em ${this.nome(m.alvo)}!` : 'Ninguém à frente', 1.6) }
    }
    if (m.alvo && c && m.alvo === this.eu.id) { if (c.escudoT > 0) { som.fx('escudo'); this.flutua('Bloqueado!') } else { c.pulsoT = 1.8; som.fx('pulso'); this.tela.treme = 0.5; this.aviso('', `${this.nome(m.id)} cortou seu motor!`, 1.8) } }
  }
  item(i) { this.meuItem = i; const el = $('item'); el.classList.toggle('tem', !!i); $('itemIc').textContent = i ? ICONE[i] : ''; $('itemNm').textContent = i ? ITENS[i].nome : ''; $('tItem').textContent = i ? ICONE[i] : '·' }
  // leve = uma linha pequena no alto, para não tapar a pista no meio da corrida
  aviso(a, b, t = 2, leve = false) { $('msg').classList.toggle('leve', leve); poe($('msg'), a); poe($('submsg'), b); this.avT = t }
  flutua(t) { const e = document.createElement('b'); e.textContent = t; $('flutua').append(e); setTimeout(() => e.remove(), 1000) }

  // ---------- simulação ----------
  evento(tipo, d) {
    const c = this.c, tl = this.tela
    if (!this.acabei) { if (tipo === 'batida' || tipo === 'palete') this.bateu = true; if (tipo === 'salto') somar('saltos'); if (tipo === 'nitro') somar('nitros') }
    switch (tipo) {
      case 'pega': { // pede ao anfitrião; ele responde a quem passou primeiro
        const k = d.o.i, lv = leva(d.o, d.volta, this.voltas); if (this.sumiu(d.o, d.volta) || this.pedidos.get(k) === lv || d.volta >= this.voltas) return
        if (d.o.tipo === 'caixa' && this.meuItem) return
        this.pedidos.set(k, lv); this.manda({ t: 'pega', i: k, v: d.volta }); return
      }
      case 'palete': this.palQ.set(d.o.i, Math.floor(c.dist / this.pista.L)); som.fx('palete'); tl.solta('lasca', 22); tl.treme = 0.7; navigator.vibrate?.(60); return
      case 'batida': som.fx('batida', Math.min(1, d.forte)); tl.solta('faisca', 10); tl.treme = Math.max(tl.treme, 0.25 + d.forte * 0.6); navigator.vibrate?.(40); return
      case 'oleo': som.fx('oleo'); this.flutua('Óleo!'); return
      case 'escudo': som.fx('escudo'); return
      default: som.fx(tipo)
    }
  }
  simular(h, inp) {
    const c = this.c
    if (this.t < 0) return
    let i = inp
    if (this.acabei) { i = pilotar(c, this.pista, [], this.bot, this.inpBot); i.nitro = false; if (c.v > 7500) i.gas = false }
    if (c.nitroT > 0 && !i.brake) i.gas = true // no celular o dedo sai do acelerador para tocar no nitro
    const antes = c.dist, ev = (a, b) => this.evento(a, b)
    passo(c, i, h, this.pista, ev); i.nitro = false
    entreCarros(c, [...this.outros.values()], h, ev)
    if (this.acabei) return
    for (const m of this.manchas) if (!m.foi && mod(m.dist - antes, this.pista.L) < c.dist - antes && Math.abs(m.x - c.x) < 0.28 && c.y < 200) { m.foi = true; this.manda({ t: 'pisou', n: m.n }) } // a sala confirma se fui o primeiro
    const v = Math.floor(c.dist / this.pista.L)
    if (v > this.volta) {
      const tv = this.t - this.iniVolta, q = this.gravaV.fechar(tv, c, this.volta * this.pista.L); this.iniVolta = this.t; this.volta = v; this.gravaV = new Gravador()
      if (!this.melhor || tv < this.melhor) { this.melhor = tv; this.voltaQ = { tempo: +tv.toFixed(2), q }; this.manda({ t: 'volta', v: +tv.toFixed(2) }) }
      if (this.recorde && tv < this.recorde) { this.recorde = tv; this.flutua('Volta recorde!') }
      if (v === this.voltas - 1) this.posUltima = this.ordem().indexOf(c) + 1
      if (v >= this.voltas) { this.acabei = true; this.guardarVolta(); if (this.grava) this.aoGravar?.('c', +this.t.toFixed(2), this.grava.fechar(this.t, c)); som.fx('chegada'); this.manda({ t: 'fim', tempo: this.t }) }
      else { som.fx('volta'); const ult = v === this.voltas - 1; this.aviso(`${ult ? 'Última volta' : `Volta ${v + 1}`} · ${this.fantasma?.volta ? `${segundos(tv - this.fantasma.tempo)} s mais ${tv < this.fantasma.tempo ? 'rápida' : 'lenta'}` : ult && !this.relogio ? 'dinheiro na pista!' : tempoTxt(tv)}`, '', 2, true) }
    }
  }
  // Semáforo. Acelerar (ou tocar no nitro) bem na hora do JÁ dá um turbo; quem já vem acelerando patina um pouquinho.
  largada(c, inp, antes) {
    const t = this.t, auto = entrada.auto && !inp.gasReal
    for (const n of [3, 2, 1]) if (antes < -n && t >= -n) { this.aviso('', c ? `${entrada.auto ? 'Nitro' : 'Acelere'} bem na hora do JÁ!` : '', 1.1); som.fx('luz') }
    $('sinal').className = t < -3 || t > 0.9 ? '' : t >= 0 ? 'vai' : 'l' + -Math.floor(t)
    const mira = c && !this.largou && t > -1; $('hud').classList.toggle('mira', !!mira); if (mira) estilo($('hud'), '--m', (1 + Math.max(0, -t) * 1.1).toFixed(3))
    if (antes < 0 && t >= 0) { this.aviso('JÁ!', '', 1); som.fx('verde') }
    if (!c || this.largou) return
    if (inp.pulso.gas || inp.pulso.nitro) this.toques.push(t)
    if (inp.gas && !auto && t < 0 && t > -1.5) { this.tela.solta('fumaca'); this.tela.treme = Math.max(this.tela.treme, 0.12) }
    const n = this.toques.length, u = this.toques[n - 1], q = !n ? null : u < -0.4 || (n > 1 && u - this.toques[n - 2] < 0.45) ? 'cedo' : u >= -0.16 && u <= 0.13 ? 'perfeita' : 'boa' // tocar sem parar não vale
    if (t < 0 || (!q && t < 0.35)) return
    this.largou = true; $('hud').classList.remove('mira')
    if (q === 'perfeita') { c.v = Math.max(c.v, 2600); c.turboT = 1.6; ganhar('perfeita'); som.fx('turbo'); this.flutua('Largada perfeita!') }
    else if (q === 'boa') { c.v = Math.max(c.v, 1200); c.turboT = 0.6; som.fx('turbo'); this.flutua('Boa largada!') }
    else if (q === 'cedo' && inp.gas && !auto) { c.patinaT = 0.5; this.flutua('Cedo demais: patinou!') }
  }
  quadro(dt) {
    if (this.vendo) return this.repetir(dt)
    const c = this.c, antesT = this.t
    if (this.t > -90) this.t += dt
    const inp = entrada.ler()
    if (this.t > -90 && this.t < 1.2) this.largada(c, inp, antesT)
    if (c) {
      inp.nitro = this.t > 0.1 && !!inp.pulso.nitro
      if (inp.pulso.item && this.meuItem && this.t > 0 && !this.acabei) this.manda({ t: 'usar' })
      if (inp.pulso.buzina && this.t > this.buzT) { this.buzT = this.t + 1; som.fx('buzina', this.eu.look.buz); this.manda({ t: 'buz' }) }
      if (inp.pulso.emoji) { $('hud').classList.toggle('fala'); this.falaAte = performance.now() + 4000 }
      const e = EMOJIS.findIndex((_, i) => inp.pulso['e' + i])
      if (e >= 0 && !this.relogio) { $('hud').classList.remove('fala'); if (this.t > this.emoT) { this.emoT = this.t + 0.8; this.fala(this.eu.id, e); this.manda({ t: 'emo', n: e }) } }
      if (this.falaAte && performance.now() > this.falaAte) { this.falaAte = 0; $('hud').classList.remove('fala') }
      this.acum = Math.min(0.25, this.acum + dt)
      while (this.acum >= 1 / 60) { this.acum -= 1 / 60; this.simular(1 / 60, inp) }
      if (this.t >= 0 && !this.acabei) { this.grava?.amostra(this.t, c); this.gravaV.amostra(this.t - this.iniVolta, c, this.volta * this.pista.L) }
      this.envio += dt
      if (this.envio > 1 / REDE_HZ) { this.envio = 0; this.manda({ t: 'st', s: [Math.round(c.dist), +c.x.toFixed(3), Math.round(c.v), Math.round(c.y), +c.dir.toFixed(1), sinais(c)] }, true) }
    }
    // outros carros: avança pela última velocidade conhecida e corrige aos poucos
    const ag = performance.now()
    for (const o of this.outros.values()) {
      const alvo = o.ad + o.v * Math.min(0.4, (ag - o.em) / 1000 || 0)
      o.dist += o.v * dt; const e = alvo - o.dist
      o.dv += (o.dir - o.dv) * Math.min(1, dt * 12)
      o.dist += Math.abs(e) > 5000 ? e : e * Math.min(1, dt * 7); o.x += (o.ax - o.x) * Math.min(1, dt * 10); o.y += ((o.ay || 0) - o.y) * Math.min(1, dt * 14)
    }
    if (this.t > 0 && !this.relogio) this.chegada.gravar(this.t, [...(c ? [[this.eu.id, c.dist, c.x, c.y, c.v, c.dir, sinais(c)]] : []), ...[...this.outros.values()].map((o) => [o.id, o.dist, o.x, o.y, o.v, o.dir, o.f])], this.fins[0]?.em)
    this.pintar(dt, inp)
  }
  ordem() {
    const f = (id) => this.fins.find((x) => x.id === id), l = [...this.outros.values()]; if (this.c) l.push(this.c)
    return l.sort((a, b) => { const x = f(a.id), y = f(b.id); return x && y ? x.tempo - y.tempo : x ? -1 : y ? 1 : b.dist - a.dist })
  }

  vulto(dt) { // onde desenhar o fantasma: colado em você, ele abre para o lado, senão o seu carro o esconderia
    const G = this.fantasma, c = this.c, ABRE = 0.5
    const f = G?.em(this.t)
    if (!f || !c) return f
    const dx = f.x - c.x, junto = Math.max(0, Math.min(1, 1.6 - Math.abs(f.dist - c.dist) / 900))
    if (!junto || !this.ladoF || Math.abs(dx) > ABRE) this.ladoF = Math.abs(dx) > 0.1 ? Math.sign(dx) : c.x > 0 ? -1 : 1
    const quer = Math.abs(dx) < ABRE ? (this.ladoF * ABRE - dx) * junto : 0
    this.desvio = this.desvio === undefined ? quer : this.desvio + (quer - this.desvio) * Math.min(1, dt * 5)
    return { ...f, x: f.x + this.desvio }
  }
  aspecto(id, dist, x, f) {
    this.tela.marcar(id, dist, x, f & 32)
    const a = this.pipoco.get(id) || [0, -9]; if ((id === this.eu?.id && f & 4 && !(a[0] & 4)) || (a[0] & 1 && !(f & 1))) a[1] = this.t + 0.16 // no fim do nitro (e ao frear, só no seu carro) o escapamento dá um estalo
    a[0] = f; this.pipoco.set(id, a)
    return { estalo: this.t < a[1], freio: f & 4, nitro: f & 1, escudo: f & 2, pulso: f & 16, risca: f & 32, dano: (f >> 6) & 3 }
  }
  pintar(dt, inp) {
    const c = this.c, ord = this.ordem(), foco = c || ord[0], tl = this.tela
    if (!foco) return
    const carros = []
    for (const o of this.outros.values()) { const j = this.js.get(o.id); carros.push({ dist: o.dist, x: o.x, y: o.y, vel: o.v, look: j.look, nome: o === foco ? '' : j.nome, par: o.id === this.par, dir: o.dv, ...this.aspecto(o.id, o.dist, o.x, o.f), eu: o === foco, emo: this.falando(o.id) }) }
    if (c) carros.push({ dist: c.dist, x: c.x, y: c.y, vel: c.v, look: this.eu.look, dir: c.dir, ...this.aspecto(this.eu.id, c.dist, c.x, sinais(c)), eu: true, emo: this.falando(this.eu.id) })
    const fan = this.vulto(dt)
    if (fan) carros.push({ dist: fan.dist, x: fan.x, y: fan.y, vel: fan.v, look: this.fantasma.look, dir: fan.dir, nitro: fan.nitro, nome: this.fantasma.nome, fantasma: 0.6 + Math.min(0.25, Math.abs(fan.dist - foco.dist) / 30000) }) // de longe, um pouco mais firme
    this.fan = fan
    if (c && c.patinaT > 0) tl.solta('fumaca', 2)
    if (c && (c.nitroT > 0 || c.turboT > 0) && Math.random() < 0.7) tl.solta('brasa')
    if (c && c.v > 1500) { if (c.derrapa && Math.random() < 0.6) tl.solta('fumaca'); if (c.fora) tl.solta('terra', 2); if (c.dano > 60 && Math.random() < 0.3) tl.solta('fumaca') }
    if (this.confete > 0) { this.confete -= dt; tl.solta('confete', 2) }
    const volta = Math.max(0, Math.floor(foco.dist / this.pista.L)), seg = foco.dist / 200, N = this.pista.N
    const cena = {
      dist: foco.dist, x: foco.x, y: foco.y || 0, vel: foco.v, dt, carros, manchas: this.manchas, nitro: c && c.nitroT > 0, prog: foco.dist / (this.voltas * this.pista.L),
      escondido: (o) => { const vo = o.seg < seg % N - 1 ? volta + 1 : volta; return this.sumiu(o, vo) || (o.tipo === 'palete' && this.palQ.get(o.i) === vo) },
    }
    tl.desenhar(cena)
    if (inp.pulso.retro) { Corrida.retro = !Corrida.retro; som.fx('clique') }
    if ($('hud').classList.toggle('retro', !!Corrida.retro && !!c)) tl.retrovisor($('retrovisor'), cena)
    // óleo: tela borrada e respingada
    const b = c ? Math.min(1, c.oleoT / 1.2) : 0
    tl.luz.oleo = b; estilo(tl.cv, 'filter', b > 0.03 && !tl.luz.liga ? `blur(${(b * 6).toFixed(1)}px) saturate(${(1 - b * 0.4).toFixed(2)})` : 'none'); estilo($('oleo'), 'opacity', (b * 0.92).toFixed(2))
    this.painel(dt, ord, foco, inp)
  }
  lista() { $('rank').replaceChildren(...[...this.js.values()].map(() => { const l = document.createElement('li'); l.append(document.createElement('i'), document.createElement('span')); return l })) }
  painel(dt, ord, foco, inp) {
    if (this.avT > 0 && (this.avT -= dt) <= 0) { poe($('msg'), ''); poe($('submsg'), '') }
    const c = this.c, p = ord.indexOf(foco) + 1
    poe($('pos'), String(p)); poe($('posT'), 'º/' + ord.length)
    poe($('volta'), `${Math.min(this.voltas, Math.max(1, Math.floor(foco.dist / this.pista.L) + 1))}/${this.voltas}`)
    const falta = this.fimT ? Math.max(0, Math.ceil(this.fimT - this.t)) : -1
    if (falta !== this.faltaVista) { this.faltaVista = falta; poe($('fimEm'), falta < 0 ? '' : falta ? `Fim em ${falta} s` : 'Fim!'); if (falta > 0 && falta < 4) som.fx('luz') }
    if (!this.acabei) poe($('tempo'), tempoTxt(Math.max(0, this.t)))
    this.q = (this.q || 0) + 1
    if (this.q % 6 === 0) {
      ord.forEach((o, i) => { const l = $('rank').children[i], j = this.js.get(o.id); if (!l || !j) return; estilo(l.firstChild, 'background', j.look.c1); const fl = this.falando(o.id); poe(l.lastChild, `${i + 1} ${j.nome}${fl ? ' ' + fl.e : ''}`); l.classList.toggle('fala', !!fl); l.classList.toggle('eu', o === c); l.classList.toggle('par', o.id === this.par); l.classList.toggle('fim', this.fins.some((f) => f.id === o.id)) })
      const g = $('mapa').getContext('2d'); g.clearRect(0, 0, 132, 132); g.drawImage(this.mapaBase, 0, 0)
      if (this.fan) { // ponto azul com o fantasminha em cima: aparece mesmo quando vocês estão no mesmo lugar
        const q = this.pista.mapa[mod(Math.floor(this.fan.dist / 200), this.pista.N)], x = 12 + q[0] * 108, y = 12 + q[1] * 108
        g.fillStyle = '#14121f'; g.fillRect(x - 7, y - 7, 14, 14); g.fillStyle = '#5cf0ff'; g.fillRect(x - 5, y - 5, 10, 10)
        g.font = '27px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('👻', Math.max(17, Math.min(115, x)), y < 36 ? y + 22 : y - 20)
      }
      if (this.fantasma && this.t > 0 && !this.acabei) { const k = this.fantasma.quando(c.dist); if (k !== null) { const d = this.t - k; poe($('gap'), (d < 0 ? '−' : '+') + segundos(d)); $('gap').className = d < 0 ? 'bom' : 'mau'; poe($('gapNm'), Math.abs(d) < 0.05 ? 'Fantasma do lado' : d < 0 ? 'Fantasma atrás' : 'Fantasma à frente') } }
      for (const o of [...ord].reverse()) { const q = this.pista.mapa[mod(Math.floor(o.dist / 200), this.pista.N)], x = 12 + q[0] * 108, y = 12 + q[1] * 108, r = o === c ? 6 : 4; g.fillStyle = '#14121f'; g.fillRect(x - r - 1, y - r - 1, r * 2 + 2, r * 2 + 2); g.fillStyle = o === c ? '#ffc81f' : this.js.get(o.id).look.c1; g.fillRect(x - r, y - r, r * 2, r * 2) }
    }
    if (!c) return
    poe($('grana'), '$' + (this.eu.grana + this.ganho).toLocaleString('pt-BR'))
    const vel = c.v / VREF; if (vel * 300 >= 370 && !this.acabei) ganhar('bala'); poe($('vel'), String(Math.round(vel * 300)))
    const mar = [0, 0.14, 0.28, 0.44, 0.61, 0.8, 1.3]; let k = 1; while (k < 6 && vel > mar[k]) k++
    const rpm = (vel - mar[k - 1]) / (mar[k] - mar[k - 1]) * 0.75 + 0.2 + k * 0.03
    poe($('marcha'), String(k)); estilo($('rpm'), '--r', (Math.min(1, rpm)).toFixed(2))
    poe($('nitros'), '▮'.repeat(Math.min(9, c.nitros)) || '—'); $('nitros').classList.toggle('on', c.nitroT > 0); poe($('tNitroN'), String(c.nitros))
    estilo($('dano'), '--d', (c.dano / 100).toFixed(2)); $('dano').classList.toggle('mal', c.dano > 60)
    if (this.t < 0) { if (this.q % 3 === 0) som.girar(inp.gas ? 0.8 : 0.12, inp.gas, false, false); return } // ronca parado
    if (this.q % 3 === 0) som.girar(Math.min(1.1, rpm + (c.nitroT > 0 ? 0.25 : 0)), !this.acabei && c.v > 100, (c.derrapa && c.v > 3000) || c.patinaT > 0, c.fora && c.v > 1500)
  }
}
