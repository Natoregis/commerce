// Regras da sala. Roda só no aparelho de quem criou (o "anfitrião"), que decide tudo:
// quem pegou cada item, dinheiro, ordem de chegada, pontos e bots.
import { montarPista, PISTAS, leva, REPOE, repoe } from './tracks.js'
import { nomeChave } from './dupla.js'
import { atributos, novoCarro, passo, entreCarros, pilotar, mod, retaLivre } from './physics.js'
import { EMOJIS, CARS, CORES, PINTURAS, ASAS, NEONS, PECAS, NIVEL_MAX, precoPeca, COMPOSTOS, PONTOS, PREMIO, VALOR, DINHEIRO_INICIAL, MAX_JOGADORES, NOMES_BOT, RIVAIS, DIFICULDADES, nivelDe, rivais, gastar, gastarIgual, patrimonio, limparNome, limparVisual } from './data.js'
import { duracao } from './chegada.js'

const OLEO_BOT = 2 // no máximo tantas manchas de óleo de rivais ao mesmo tempo, para sobrar pista
const sorte = (a) => a[(Math.random() * a.length) | 0]
const zeradas = () => ({ motor: 0, cambio: 0, pneu: 0, nitro: 0, casco: 0 })
const num = (v, a, b, d) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d)
export const REDE_HZ = 20

const ESPERA_FIM = 10 // segundos que os outros têm depois que o 3º lugar chega
const SEM_TERCEIRO = 45 // com pouca gente pode não haver 3º: a contagem começa sozinha este tempo depois do primeiro

export class Sala {
  // enviar(pid, msg, rapido) entrega para um participante. 'eu' é o próprio anfitrião.
  constructor({ codigo, enviar, chutar, mudou, solo, extra, entrou, dupla }) {
    Object.assign(this, { codigo, enviar, chutar, mudou, solo, extra, entrou }) // extra(pid, m): recordes, fantasmas e carreira em dupla
    if (dupla) this.dupla = { chave: null, aberta: 0, medalhas: [], duro: [], dif: 'normal', alvo: 0, meio: null, sup: false, livre: false }
    this.fase = 'sala'; this.js = []; this.prox = 1; this.con = new Map() // pid -> jogador
    this.cfg = { pistas: ['orla', 'paulista', 'roma', 'neon', 'final'].map((id) => PISTAS.findIndex((p) => p.id === id)).sort((a, b) => a - b), voltas: 3, bots: solo ? 7 : 3, dif: 'normal' }
    this.etapa = 0; this.ultimo = null
    this.ajustarBots()
    this.rel = setInterval(() => this.tique(), 1000 / REDE_HZ); this.antes = performance.now()
  }
  fechar() { clearInterval(this.rel) }
  humanos() { return this.js.filter((j) => !j.bot && j.on) }
  achar(id) { return this.js.find((j) => j.id === id) }
  todos(m, rapido) { for (const pid of this.con.keys()) this.enviar(pid, m, rapido) }

  publico() {
    return {
      t: 'estado', codigo: this.codigo, fase: this.fase, cfg: this.cfg, etapa: this.etapa, pistas: this.ordem || this.cfg.pistas, ultimo: this.ultimo, relogio: !!this.relogio, dupla: this.dupla && { ...this.dupla, n: this.carreira?.n ?? -1, dura: !!this.carreira?.duro }, prazo: this.prazo ? Math.max(0, Math.round((this.prazo - Date.now()) / 1000)) : 0,
      js: this.js.map((j) => ({ id: j.id, nome: j.nome, look: j.look, tire: j.tire, up: j.up, grana: j.grana, pts: j.pts, vit: j.vit, pronto: j.pronto, bot: !!j.bot, on: j.on, dono: j.dono, espera: j.espera, eq: j.eq })),
    }
  }
  avisar() { this.todos(this.publico()); this.mudou?.(this) }

  novo(extra) {
    return { id: 'j' + this.prox++, nome: 'Piloto', look: limparVisual(), tire: 'misto', up: zeradas(), grana: DINHEIRO_INICIAL, pts: 0, vit: 0, pronto: false, on: true, ...extra }
  }
  ajustarBots() {
    if (this.fase !== 'sala') return
    const vagas = Math.max(0, Math.min(this.cfg.bots, MAX_JOGADORES - this.js.filter((j) => !j.bot).length))
    let bots = this.js.filter((j) => j.bot)
    while (bots.length > vagas) { const b = bots.pop(); this.js.splice(this.js.indexOf(b), 1) }
    while (bots.length < vagas) {
      const usados = this.js.map((j) => j.nome)
      const nome = usados.includes('Shewi') ? sorte(NOMES_BOT.filter((n) => !usados.includes(n))) : 'Shewi', r = RIVAIS[nome]
      const b = this.novo({ bot: { hab: Math.random(), var: r.ritmo ? 0 : Math.random() * 0.035 }, pronto: true, nome,
        look: r.look ? { ...r.look } : { car: Math.random() < 0.5 ? r.car : sorte(CARS.filter((c) => c.id !== 'miata')).id, c1: sorte(CORES), c2: sorte(CORES), pint: sorte(PINTURAS).id, asa: sorte(ASAS).id, neon: Math.random() < 0.4 ? sorte(NEONS).id : '', num: (Math.random() * 99) | 0, buz: 0 } })
      this.js.push(b); bots.push(b)
    }
  }

  tirarBot() { const i = this.js.findIndex((k) => k.bot); if (i >= 0) this.js.splice(i, 1) }

  sair(pid) {
    const j = this.con.get(pid); this.con.delete(pid)
    if (!j) return
    j.on = false; j.pronto = true
    if (this.fase === 'sala') this.js.splice(this.js.indexOf(j), 1)
    this.todos({ t: 'aviso', txt: `${j.nome} saiu` }); this.ajustarBots(); this.avisar(); this.checarProntos(); this.checarFim()
  }

  msg(pid, m) {
    if (!m || typeof m !== 'object') return
    if (m.t === 'ola') return this.ola(pid, m)
    const j = this.con.get(pid)
    if (!j) return
    j.visto = Date.now()
    const dono = pid === 'eu'
    switch (m.t) {
      case 'perfil': if (this.fase !== 'corrida') { j.nome = this.nomeUnico(j, m.nome); const l = limparVisual(m.look); if (this.fase !== 'sala' && !(this.carreira && this.fase === 'oficina')) l.car = j.look.car; j.look = l; this.avisar() } break
      case 'pneu': if (this.fase !== 'corrida' && COMPOSTOS.some((c) => c.id === m.id)) { j.tire = m.id; this.avisar() } break
      case 'pronto': j.pronto = !!m.v; this.avisar(); this.checarProntos(); break
      case 'comprar': this.comprar(j, m.id); break
      case 'cfg': if (dono && this.fase === 'sala') {
        const c = m.cfg || {}
        if (Array.isArray(c.pistas)) { const p = [...new Set(c.pistas)].filter((i) => PISTAS[i]).sort((a, b) => a - b); if (p.length) this.cfg.pistas = p }
        this.cfg.voltas = num(c.voltas, 1, 9, this.cfg.voltas) | 0; this.cfg.bots = num(c.bots, 0, 7, this.cfg.bots) | 0
        if (DIFICULDADES.some((d) => d.id === c.dif)) this.cfg.dif = c.dif
        this.ajustarBots(); this.avisar()
      } break
      case 'chutar': if (dono) { for (const [p, k] of this.con) if (k.id === m.id && p !== 'eu') { this.enviar(p, { t: 'fora' }); setTimeout(() => this.chutar?.(p), 200) } } break
      case 'comecar': if (dono && this.fase === 'sala') this.comecarCopa(); break
      case 'seguir': if (dono) this.seguir(); break
      case 'carregou': if (this.c) { this.c.prontos.add(j.id); this.checarLargada() } break
      case 'st': this.estado(j, m.s); break
      case 'pega': this.pega(j, m.i | 0, m.v | 0); break
      case 'usar': this.usar(j); break
      case 'pisou': this.pisou(j.id, m.n); break
      case 'emo': if (this.fase === 'corrida' && this.c.est.has(j.id) && Number.isInteger(m.n) && EMOJIS[m.n] && !(Date.now() - j.emoEm < 700)) { j.emoEm = Date.now(); this.todos({ t: 'emo', id: j.id, n: m.n }) } break
      case 'pular': if (!dono || !this.c) break; if (this.c.lenta) this.c.acabou = this.c.t; else if (this.c.fins.length && !this.faltaGente()) this.c.acabou = this.c.t - 0.01; break // só pula a espera quando não falta gente de verdade
      case 'buz': this.todos({ t: 'buz', id: j.id, n: j.look.buz }); break
      case 'volta': if (this.c?.est.has(j.id) && Number.isFinite(m.v)) this.c.volta.set(j.id, Math.min(m.v, this.c.volta.get(j.id) ?? 1e9)); break
      case 'rec': case 'fan': case 'dupla': this.extra?.(pid, m); break
      case 'fim': this.chegou(j, m.tempo); break
    }
  }
  nomeUnico(j, nome) { // nomes repetidos ganham um número
    const base = limparNome(nome); let n = base, k = 2
    while (this.js.some((o) => o !== j && nomeChave(o.nome) === nomeChave(n))) n = base.slice(0, 10) + ' ' + k++
    return n
  }
  ola(pid, m) {
    let j = m.cid && this.js.find((k) => k.cid === m.cid)
    if (j && j.on) { // o mesmo aparelho voltou antes de a conexão antiga cair
      if (Date.now() - (j.visto || 0) < 2500) j = null
      else for (const [p, k] of this.con) if (k === j) { this.con.delete(p); this.chutar?.(p) }
    }
    if (!j && this.dupla) { // a dupla tem duas vagas; no meio de uma etapa, só volta quem já estava nela
      const gente = this.js.filter((k) => !k.bot)
      j = gente.find((k) => !k.on && nomeChave(k.nome) === nomeChave(m.nome))
      if (!j && gente.length >= 2) { this.enviar(pid, { t: 'fora', txt: `Esta carreira já é de ${gente.map((k) => k.nome).join(' e ')}.` }); return }
      if (j) { j.cid = m.cid; j.espera = this.fase === 'corrida' }
    }
    if (!j) {
      if (this.js.filter((k) => !k.bot).length >= MAX_JOGADORES) {
        const velho = this.js.find((k) => !k.bot && !k.on)
        if (!velho) { this.enviar(pid, { t: 'fora', txt: 'A sala está cheia (8 pilotos).' }); return }
        this.js.splice(this.js.indexOf(velho), 1)
      }
      j = this.novo({ cid: m.cid, dono: pid === 'eu' })
      if (this.js.length >= MAX_JOGADORES && this.fase !== 'corrida') this.tirarBot()
      if (this.fase !== 'sala') { j.grana += this.etapa * 700; j.espera = this.fase === 'corrida' }
      this.js.push(j)
    } else j.espera = this.fase === 'corrida'
    j.on = true; j.visto = Date.now(); j.pronto = false
    j.nome = this.nomeUnico(j, m.nome); j.look = limparVisual(m.look)
    this.con.set(pid, j); this.ajustarBots()
    this.enviar(pid, { t: 'voce', id: j.id }); this.avisar()
    if (pid !== 'eu') { this.todos({ t: 'aviso', txt: `${j.nome} entrou` }); this.entrou?.(pid) }
  }

  // ---------- fluxo da copa ----------
  comecarCopa() {
    for (const j of this.js) Object.assign(j, { pts: 0, vit: 0, grana: Math.round(DINHEIRO_INICIAL * (j.bot ? nivelDe(this.cfg.dif).verba : 1)), up: zeradas() })
    this.ordem = [...this.cfg.pistas]; this.etapa = 0; this.ultimo = null; this.oficina()
  }
  // Contra o relógio: pista sempre igual, sem rivais, carro no máximo. Assim todos os tempos são comparáveis.
  comecarRelogio(idx) {
    this.relogio = true; this.cfg.bots = 0; this.cfg.voltas = 3; this.ajustarBots(); this.ordem = [idx]; this.etapa = 0
    const clima = PISTAS[idx].clima, j = this.js[0]; j.tire = clima === 'chuva' || clima === 'neve' ? 'chuva' : 'macio'; for (const p of PECAS) j.up[p.id] = NIVEL_MAX
    this.largar()
  }
  // Carreira: o dinheiro e as peças vêm do que o jogador já conquistou.
  // `pil` (nome -> dinheiro e peças) liga o modo dupla: os dois amigos somam pontos contra 3 duplas de bots.
  // `foto` retoma uma etapa parada no meio.
  comecarEtapa({ n, pistas, dif, voltas, grana, up, pil, premio = 1, foto }) {
    this.carreira = { n, premio, duro: dif === 'dificil' && !(foto?.etapa > 0 && foto.duro === false) }; // duro: o país inteiro no Difícil
     this.cfg.dif = dif; this.cfg.voltas = voltas; this.cfg.bots = 7; this.ajustarBots()
    this.ordem = pistas; this.etapa = 0; this.ultimo = null; this.mul = rivais(n, dif).mul
    const gente = this.js.filter((j) => !j.bot), verba = rivais(n, dif).verba
    for (const j of gente) { const q = pil ? pil[nomeChave(j.nome)] : { grana, up }; Object.assign(j, { grana: q?.grana ?? DINHEIRO_INICIAL, up: { ...zeradas(), ...q?.up }, pts: 0, vit: 0 }) }
    const { igual } = nivelDe(dif), junto = Math.round(gente.reduce((s, j) => s + patrimonio(j), 0) / Math.max(1, gente.length)) // Supremo: cada rival começa o país com tudo o que você já juntou
    for (const j of this.js) if (j.bot) { j.up = zeradas(); j.pts = j.vit = 0; j.grana = igual ? junto : Math.round(verba * (0.8 + Math.random() * 0.25)); if (!igual) gastar(j) }
    if (foto?.etapa <= pistas.length && foto.js?.length === this.js.length) {
      this.etapa = foto.etapa; const bots = this.js.filter((j) => j.bot)
      for (const f of foto.js) Object.assign((f.bot ? bots.shift() : gente.find((k) => nomeChave(k.nome) === nomeChave(f.nome)) || (!pil && gente[0])) || {}, f.bot ? { nome: f.nome, look: limparVisual(f.look), pts: f.pts, vit: f.vit, ...(f.grana >= 0 ? { up: f.up, grana: f.grana } : !igual && { up: f.up }) } : { pts: f.pts, vit: f.vit })
    }
    let b = 0; for (const j of this.js) j.eq = !pil ? undefined : j.bot ? 1 + (b++ >> 1) : 0
    if (this.etapa >= pistas.length) { this.fase = 'final'; this.avisar() } else this.oficina()
  }
  foto() { return { duro: this.carreira?.duro, etapa: this.etapa + (this.fase === 'resultado' ? 1 : 0), js: this.js.map((j) => ({ bot: !!j.bot, nome: j.nome, look: j.look, up: j.up, grana: j.grana, pts: j.pts, vit: j.vit })) } }
  oficina() {
    this.fase = 'oficina'; this.c = null
    while (this.js.length > MAX_JOGADORES && this.js.some((j) => j.bot)) this.tirarBot() // alguém entrou no meio da corrida
    const clima = PISTAS[this.ordem[this.etapa]].clima, { igual } = nivelDe(this.cfg.dif)
    for (const j of this.js) {
      j.espera = false; j.pronto = !!j.bot || !j.on
      if (j.bot) { // bots também gastam o que ganharam
        j.tire = igual || Math.random() < 0.8 ? (clima === 'chuva' || clima === 'neve' ? 'chuva' : 'macio') : 'misto'
        if (!igual) gastar(j) // no Supremo eles compram na largada, depois de ver o que você tem
      }
    }
    this.prazo = this.solo ? 0 : Date.now() + 75000
    this.avisar()
  }
  comprar(j, id) {
    if (this.fase !== 'oficina' || !PECAS.some((p) => p.id === id) || j.up[id] >= NIVEL_MAX) return
    const custo = precoPeca(id, j.up[id])
    if (j.grana < custo) return
    j.grana -= custo; j.up[id]++; this.avisar()
  }
  checarProntos() {
    if (this.fase === 'oficina' && this.humanos().length && this.humanos().every((j) => j.pronto)) this.largar()
  }
  paraSala() {
    this.fase = 'sala'; this.carreira = this.c = null; this.prazo = 0
    this.js = this.js.filter((j) => j.bot || j.on); for (const j of this.js) { j.pronto = !!j.bot; j.espera = false }
    this.ajustarBots(); this.avisar()
  }
  seguir() {
    if (this.relogio) { if (this.fase === 'resultado') this.largar() }
    else if (this.fase === 'resultado') { this.etapa++; if (this.etapa >= this.ordem.length) { this.fase = 'final'; this.prazo = 0; this.avisar() } else this.oficina() }
    else if (this.fase === 'final') this.paraSala()
    else if (this.fase === 'oficina') this.largar()
  }

  // ---------- corrida ----------
  largar() {
    const idx = this.ordem[this.etapa], sorteio = this.relogio ? 0 : 1 + ((Math.random() * 9999) | 0), pista = montarPista(idx, sorteio), dif = nivelDe(this.cfg.dif), mul = this.carreira && !dif.igual ? this.mul : dif.mul
    // quem tem menos pontos larga na frente
    const grid = this.js.filter((j) => j.on).sort((a, b) => a.pts - b.pts || Math.random() - 0.5)
    this.fase = 'corrida'; this.prazo = 0
    this.c = { pista, voltas: this.cfg.voltas, prontos: new Set(), pego: new Map(), repoe: new Map(), est: new Map(), bots: new Map(), fins: [], manchas: 0, t: -99, criada: Date.now(), ids: grid.map((j) => j.id), itens: new Map(), ganho: new Map(), volta: new Map() }
    const donos = grid.filter((j) => !j.bot), daTurma = (f) => donos.reduce((s, j) => s + f(j), 0) / Math.max(1, donos.length)
    if (dif.igual && donos.length) { const seu = { nitro: Math.round(daTurma((j) => j.up.nitro)), motor: Math.round(daTurma((j) => j.up.motor)) }; for (const j of grid) if (j.bot) gastarIgual(j, seu) }
    // Nitro igual para todos: os rivais largam com as mesmas cargas que você (em sala, a média da turma) e com sopro nunca mais longo.
    const gente = grid.filter((j) => !j.bot).map((j) => atributos(j, pista.def.clima)), cargas = Math.round(gente.reduce((a, s) => a + s.nitros, 0) / gente.length), sopro = Math.max(...gente.map((s) => s.nitroDur))
    grid.forEach((j, i) => {
      const c = novoCarro(j, i, pista.def.clima)
      if (j.bot) {
        const e = RIVAIS[j.nome] || {}, acertou = Math.random() < (e.gasta?.[0] === 'cambio' ? dif.larga * 1.5 : dif.larga)
        if (gente.length) { c.nitros = cargas; c.st.nitroDur = Math.min(c.st.nitroDur, sopro) }
        c.acertou = acertou; c.st.vmax *= dif.preparo || 1
        this.c.bots.set(j.id, { c, inp: {}, b: { hab: num(dif.hab[0] + (dif.hab[1] - dif.hab[0]) * j.bot.hab + (e.hab || 0), 0.2, 1.1, 1), mul: mul - j.bot.var + (e.ritmo || 0) * (dif.igual ? 0.5 : 1), freia: dif.freia + (e.freia || 0), nitro: dif.nitro * (e.nitro || 1), busca: dif.busca, esperto: dif.esperto, plano: e.plano, planos: true, voltas: this.cfg.voltas, espera: dif.espera, largada: acertou ? 0 : Math.random() * 0.5 } })
      }
      this.c.est.set(j.id, { dist: c.dist, x: c.x, v: 0, y: 0, dir: 0, f: 0 })
    })
    for (const j of this.js) { j.espera = !j.on; j.pronto = false }
    this.avisar()
    this.todos({ t: 'corrida', idx, sorteio, voltas: this.cfg.voltas, grid: this.c.ids })
  }
  checarLargada(forcar) {
    const c = this.c
    if (!c || c.t > -90) return
    if (forcar || this.humanos().filter((j) => !j.espera).every((j) => c.prontos.has(j.id))) { c.t = -4; this.antes = performance.now(); this.todos({ t: 'ja' }) }
  }
  estado(j, s) {
    const c = this.c
    if (!c || !Array.isArray(s) || !c.est.has(j.id) || j.bot) return
    const [dist, x, v, y, dir, f] = s.map(Number)
    if (![dist, x, v, y, dir, f].every(Number.isFinite)) return
    Object.assign(c.est.get(j.id), { dist, x: num(x, -3, 3, 0), v: num(v, 0, 20000, 0), y, dir, f: f | 0 })
  }
  // Quem passa primeiro leva. Nitro e caixa voltam quase na hora; chave, na volta seguinte; o dinheiro, só na última.
  pega(j, i, volta) {
    const c = this.c, o = c?.pista.objs[i]
    if (!o || volta < 0 || volta > c.voltas || !c.est.has(j.id)) return
    volta = leva(o, volta, c.voltas)
    if (repoe(o)) { // a folga cobre a diferença de relógio entre os aparelhos
      const r = c.repoe.get(i) || { t: -99, de: new Map() }; if (c.t - r.t < REPOE - 0.2 || r.de.get(j.id) >= volta) return
      r.t = c.t; r.de.set(j.id, volta); c.repoe.set(i, r)
    } else { if ((c.pego.get(i) ?? -1) >= volta) return; c.pego.set(i, volta) }
    const m = { t: 'pego', i, v: volta, id: j.id }
    m.g = VALOR[o.tipo]
    if (m.g) { j.grana += m.g; c.ganho.set(j.id, (c.ganho.get(j.id) || 0) + m.g) }
    if (o.tipo === 'caixa' && !c.itens.get(j.id)) {
      const pos = this.classificacao().indexOf(j.id) / Math.max(1, c.ids.length - 1) // quem está atrás tira itens melhores
      const urna = pos < 0.25 ? ['oleo', 'oleo', 'escudo', 'ima', 'ima'] : pos < 0.65 ? ['oleo', 'pulso', 'escudo', 'turbo', 'ima'] : ['pulso', 'pulso', 'turbo', 'turbo', 'escudo']
      m.item = sorte(urna); if (m.item === 'oleo' && c.bots.has(j.id) && (Math.random() < 0.4 || this.oleoDeBot() >= OLEO_BOT)) m.item = sorte(['escudo', 'ima']); c.itens.set(j.id, m.item)
    }
    this.todos(m)
    const b = c.bots.get(j.id)
    if (b) this.efeito(b.c, o.tipo, m.item)
  }
  oleoDeBot() { const c = this.c; return (c.derr || []).filter((m) => c.bots.has(m.de)).length + [...c.itens].filter(([id, it]) => it === 'oleo' && c.bots.has(id)).length } // manchas de rivais na pista, mais os galões que eles ainda guardam
  efeito(c, tipo, item) {
    if (tipo === 'nitro') c.nitros++
    if (tipo === 'chave') c.dano = Math.max(0, c.dano - 45)
    if (item) { c.item = item; c.usarEm = 1.5 + Math.random() * 5 }
  }
  // Rival esperto espera o momento: óleo com alguém colado atrás, pulso com alguém logo à frente, turbo na reta.
  boaHora(k, carros) {
    const perto = (a, b) => carros.some((o) => o !== k && o.dist - k.dist > a && o.dist - k.dist < b)
    if (k.item === 'oleo') return perto(-5000, -600)
    if (k.item === 'pulso') return perto(600, 9000)
    if (k.item === 'turbo') return k.nitroT <= 0 && retaLivre(k, this.c.pista)
    return true
  }
  usar(j) {
    const c = this.c, item = c?.itens.get(j.id), e = c?.est.get(j.id)
    if (!item || !e || c.t < 0) return
    c.itens.delete(j.id)
    const m = { t: 'usou', id: j.id, item }
    if (item === 'oleo') { m.d = Math.round(e.dist - 700); m.x = +e.x.toFixed(2); m.n = c.manchas++; c.derr = [...(c.derr || []).slice(-11), { dist: m.d, x: m.x, n: m.n, de: j.id }] }
    if (item === 'pulso') { const cl = this.classificacao(), k = cl.indexOf(j.id); const alvo = cl.slice(0, k).reverse().find((id) => !this.fim(id) && (j.eq === undefined || this.achar(id)?.eq !== j.eq)); /* nunca no parceiro de dupla */ if (alvo) m.alvo = alvo }
    this.todos(m)
    const b = c.bots.get(j.id)
    if (b) { b.c.item = null; if (item === 'escudo') b.c.escudoT = 8; if (item === 'turbo') b.c.nitroT = 2; if (item === 'ima') b.c.imaT = 8 }
    const a = m.alvo && c.bots.get(m.alvo)
    if (a && a.c.escudoT <= 0) a.c.pulsoT = 1.8
  }
  // Óleo derramado vale para um carro só: quem a sala vir primeiro escorrega, e a mancha some para todos.
  pisou(id, n) {
    const c = this.c, i = c?.est.has(id) ? (c.derr || []).findIndex((m) => m.n === n) : -1; if (i < 0) return
    const [{ de }] = c.derr.splice(i, 1), b = c.bots.get(id), esc = b ? b.c.escudoT > 0 : !!(c.est.get(id).f & 2)
    this.todos({ t: 'limpou', id, n, de, esc })
    if (b && !esc) b.c.oleoT = 2.6
  }
  fim(id) { return this.c.fins.find((f) => f.id === id) }
  classificacao() {
    const c = this.c
    return [...c.ids].sort((a, b) => { const x = this.fim(a), y = this.fim(b); return x && y ? x.tempo - y.tempo : x ? -1 : y ? 1 : c.est.get(b).dist - c.est.get(a).dist })
  }
  chegou(j, tempo) {
    const c = this.c
    if (!c || c.lenta || !c.est.has(j.id) || this.fim(j.id) || c.t < 5) return
    tempo = num(tempo, c.t - 3, c.t + 1, c.t)
    c.fins.push({ id: j.id, tempo: +tempo.toFixed(2) })
    c.primeiro ??= c.t
    this.todos({ t: 'chegou', id: j.id, tempo: +tempo.toFixed(2) })
    if (c.fins.length === 3) this.contar()
    this.checarFim()
  }
  contar() { const c = this.c; if (!c.limite) { c.limite = c.t + ESPERA_FIM; this.todos({ t: 'contagem', s: ESPERA_FIM }) } }
  faltaGente() { return this.humanos().some((j) => !j.espera && this.c.est.has(j.id) && !this.fim(j.id)) }
  // Acaba quando todos chegam (bots também) ou quando a contagem zera.
  checarFim(forcar) {
    const c = this.c
    if (!c || c.acabou || this.fase !== 'corrida' || !this.humanos().length) return
    if (!forcar && (this.faltaGente() || c.ids.some((id) => c.bots.has(id) && this.achar(id) && !this.fim(id)))) return
    c.acabou = c.t + (forcar ? 0.5 : 3)
  }
  resultado() {
    // quem ainda corria fica sem tempo, mas vale a posição na pista (e os pontos dela)
    const c = this.c, cl = this.classificacao()
    this.ultimo = {
      idx: c.pista.idx, voltas: c.voltas, linhas: cl.map((id, i) => {
        const j = this.achar(id), f = this.fim(id), premio = Math.round((PREMIO[i] || 250) * (this.carreira?.premio ?? 1)), pts = PONTOS[i] || 0
        if (j) { j.pts += pts; j.grana += premio; if (i === 0 && f) j.vit++ }
        return { id, nome: j?.nome || '?', gente: !!j && !j.bot, tempo: f?.tempo || 0, volta: c.volta.get(id) || 0, pts, premio, pista: c.ganho.get(id) || 0 }
      }),
    }
    this.fase = 'resultado'; this.c = null; this.prazo = this.solo ? 0 : Date.now() + 30000
    for (const j of this.js) j.pronto = !!j.bot
    this.avisar()
  }

  tique() {
    const agora = performance.now(); let dt = Math.min(1.2, (agora - this.antes) / 1000); this.antes = agora
    if (((this.n = (this.n || 0) + 1) % 40) === 0) {
      this.todos({ t: 'ping' })
      for (const [pid, j] of [...this.con]) if (pid !== 'eu' && Date.now() - j.visto > 15000) { this.chutar?.(pid); this.sair(pid) }
    }
    if (this.prazo && Date.now() > this.prazo) { this.prazo = 0; this.seguir() }
    const c = this.c
    if (!c || this.fase !== 'corrida') return
    if (c.t < -90) { if (Date.now() - c.criada > 9000) this.checarLargada(true); return }
    c.t += dt
    if (c.lenta) { if (c.t > c.acabou) this.resultado(); return } // a corrida já acabou: todos assistem à chegada
    if (c.t > 0) {
      const carros = c.ids.map((id) => c.bots.get(id)?.c || c.est.get(id)), lider = Math.max(...c.ids.filter((id) => !c.bots.has(id)).map((id) => c.est.get(id).dist), -1e9)
      let resta = Math.min(dt, c.t)
      while (resta > 0) {
        const h = Math.min(1 / 60, resta); resta -= h
        for (const [id, b] of c.bots) {
          if (c.t < b.b.largada) continue
          const k = b.c, j = this.achar(id), chegou = this.fim(id)
          if (!j) continue
          if (k.acertou) { k.acertou = false; k.v = 1800; k.turboT = 1 }
          pilotar(k, c.pista, carros, b.b, b.inp, c.derr)
          // elástico leve: a corrida fica disputada sem parecer roubada
          const dif = lider - k.dist, mb = b.b.mul; if (lider > 0 && !chegou) b.inp.gas = b.inp.gas || (dif > 5000 && k.v < k.st.vmax * Math.min(1, mb + 0.05)); if (b.b.espera && dif < -9000 && k.v > k.st.vmax * (mb - b.b.espera)) b.inp.gas = false
          if (chegou && k.v > 6000) b.inp.gas = false
          const ev = (tipo, d) => { if (tipo === 'pega') this.pega(j, d.o.i, d.volta) }
          const antes = k.dist
          passo(k, b.inp, h, c.pista, ev); entreCarros(k, carros, h, ev)
          if (!chegou) for (const m of [...(c.derr || [])]) if (mod(m.dist - antes, c.pista.L) < k.v * h && Math.abs(m.x - k.x) < 0.28 && k.y < 200) this.pisou(id, m.n)
          if (k.item && (k.usarEm -= h) <= 0 && (!b.b.esperto || k.usarEm < -10 || this.boaHora(k, carros))) this.usar(j)
          if (!chegou && k.dist >= c.voltas * c.pista.L) this.chegou(j, c.t)
        }
      }
      for (const [id, b] of c.bots) Object.assign(c.est.get(id), { dist: b.c.dist, x: b.c.x, v: b.c.v, y: b.c.y, dir: b.c.dir, f: sinais(b.c) })
    }
    const foto = []
    for (const id of c.ids) { const e = c.est.get(id); foto.push([id, Math.round(e.dist), +e.x.toFixed(3), Math.round(e.v), Math.round(e.y), +e.dir.toFixed(1), e.f]) }
    this.todos({ t: 'foto', n: this.n, c: foto }, true)
    if (c.primeiro && c.t > c.primeiro + SEM_TERCEIRO) this.contar()
    if (c.limite && c.t > c.limite) this.checarFim(true)
    if (c.acabou && c.t > c.acabou) {
      if (this.relogio || !c.fins.length) return this.resultado()
      const f = [...c.fins].sort((a, b) => a.tempo - b.tempo).slice(0, 8); c.lenta = true; c.acabou = c.t + duracao(f); this.todos({ t: 'lenta', f })
    }
  }
}
// tudo o que os outros precisam ver no seu carro, num número só. 32 = riscando o chão; 64 e 128 = dano de 0 a 3
export const nivelDano = (c) => (c.dano >= 70 ? 3 : c.dano >= 42 ? 2 : c.dano >= 18 ? 1 : 0)
const risca = (c) => c.y <= 0 && c.v > 60 && (c.derrapa || c.patinaT > 0 || ((c.turboT > 0 || c.nitroT > 0) && c.v < 5200))
export const sinais = (c) => (risca(c) ? 32 : 0) | (nivelDano(c) << 6) | (c.nitroT > 0 || c.turboT > 0 ? 1 : 0) | (c.escudoT > 0 ? 2 : 0) | (c.freando ? 4 : 0) | (c.oleoT > 0 ? 8 : 0) | (c.pulsoT > 0 ? 16 : 0)
