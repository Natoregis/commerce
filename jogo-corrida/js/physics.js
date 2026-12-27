// Física do carro. Sem DOM: roda igual no navegador e no teste em Node.
import { SEG, ROAD, OBJ } from './tracks.js'
import { carById, COMPOSTOS } from './data.js'

export const VREF = 12000            // 100% de velocidade; vira ~300 km/h no painel
export const MEIO_CARRO = 0.14       // meia largura do carro em unidades de meia pista
export const COMP_CARRO = 520        // comprimento usado na batida entre carros
export const mod = (a, n) => ((a % n) + n) % n
const lim = (v, a, b) => Math.max(a, Math.min(b, v))

export function atributos(p, clima) {
  const c = carById(p.look.car), u = p.up
  const t = COMPOSTOS.find((q) => q.id === p.tire) || COMPOSTOS[1]
  const piso = clima === 'chuva' ? t.chuva : clima === 'neve' ? t.neve : t.seco
  const chao = clima === 'chuva' ? 0.92 : clima === 'neve' ? 0.88 : 1
  return {
    vmax: 10300 + c.vel * 190 + u.motor * 260,
    acel: 3300 + c.acel * 260 + u.cambio * 260 + u.motor * 60,
    grip: (0.88 + c.grip * 0.055 + u.pneu * 0.06) * piso * chao,
    nitros: 2 + (c.nitro >= 4 ? 2 : c.nitro >= 3 ? 1 : 0) + Math.ceil(u.nitro / 2),
    nitroDur: 1.7 + c.nitro * 0.12 + u.nitro * 0.16,
    casco: lim((c.forca - 1) * 0.08 + u.casco * 0.1, 0, 0.8),
  }
}

export function novoCarro(p, vaga, clima) {
  const st = atributos(p, clima)
  return {
    id: p.id, st, dist: -300 - vaga * 330, x: vaga % 2 ? 0.42 : -0.42, v: 0, y: 0, vy: 0, dir: 0,
    nitros: st.nitros, nitroT: 0, turboT: 0, oleoT: 0, geloT: 0, pulsoT: 0, escudoT: 0, imaT: 0, batT: 0, patinaT: 0,
    dano: 0, vacuo: 0, fora: false, derrapa: false, freando: false, item: null, visto: new Map(),
  }
}

// Avança o carro. `ev(tipo, dados)` avisa quem chamou sobre batidas e coletas.
export function passo(c, inp, dt, pista, ev) {
  const N = pista.N, st = c.st
  const seg0 = Math.floor(c.dist / SEG), s = mod(seg0, N)
  const curva = pista.curva[s], rampa = (pista.alt[(s + 1) % N] - pista.alt[s]) / SEG
  for (const k of ['nitroT', 'turboT', 'oleoT', 'geloT', 'pulsoT', 'escudoT', 'imaT', 'batT', 'patinaT']) if (c[k] > 0) c[k] = Math.max(0, c[k] - dt)

  const ar = c.y > 0 || c.vy > 0
  c.fora = !ar && Math.abs(c.x) > 1.04
  const grip = st.grip * (c.oleoT > 0 ? 0.5 : 1) * (c.geloT > 0 ? 0.5 : 1)

  if (inp.nitro && c.nitros > 0 && c.nitroT <= 0 && c.v > 500) { c.nitros--; c.nitroT = st.nitroDur; ev('nitro') }

  let vmax = st.vmax * (1 - c.dano * 0.0014) * (1 - lim(rampa, -0.3, 0.6) * 0.12)
  if (c.nitroT > 0) vmax *= 1.2
  if (c.turboT > 0) vmax *= 1.15
  vmax *= 1 + c.vacuo * 0.05
  if (c.pulsoT > 0) vmax *= 0.5
  if (c.fora) vmax *= 0.4

  if (!ar) {
    c.freando = !!inp.brake
    if (inp.brake) c.v -= 9000 * dt
    else if (inp.gas && c.v < vmax) {
      const f = c.v / vmax, extra = c.nitroT > 0 || c.turboT > 0 ? 2.4 : 1
      c.v = Math.min(vmax, c.v + st.acel * (c.patinaT > 0 ? 0.3 : extra) * (1.12 - f * f) * dt)
    } else if (!inp.gas) c.v -= 1800 * dt
    if (c.v > vmax) c.v -= Math.min(c.v - vmax, (c.fora ? 9000 : 3200) * dt)
  }
  c.v = Math.max(0, c.v)

  const p = c.v / VREF
  c.dir += (inp.steer - c.dir) * Math.min(1, dt * 9 * lim(grip, 0.4, 1.2))
  const giro = c.dir * 1.9 * Math.min(1, c.v / 3500) * lim(0.45 + grip * 0.55, 0.5, 1.12) * (ar ? 0.35 : 1)
  const escorrega = ar ? 0 : (0.6 * curva * p * p) / grip
  c.x = lim(c.x + (giro - escorrega) * dt, -2.6, 2.6)
  c.derrapa = !ar && c.v > 3000 && (Math.abs(escorrega) > 1.55 || c.oleoT > 0.8 || (inp.brake && c.v > 6000))
  c.dist += c.v * dt

  if (ar) {
    c.vy -= 5200 * dt; c.y += c.vy * dt
    if (c.y <= 0) { c.y = 0; c.vy = 0; ev('pouso') }
  }

  // Objetos entre a posição antiga e a nova
  const seg1 = Math.floor(c.dist / SEG)
  for (let g = seg0 + 1; g <= seg1; g++) {
    const m = mod(g, N), volta = Math.max(0, Math.floor(g / N))
    for (const o of pista.porSeg[m]) {
      const d = OBJ[o.tipo], raio = d.r + MEIO_CARRO * 0.8 + (c.imaT > 0 && (o.tipo === 'grana' || o.tipo === 'saco') ? 0.9 : 0)
      if (Math.abs(o.x - c.x) > raio) continue
      if (c.y > 260 && c.imaT <= 0) continue // voou por cima
      if (d.pega) ev('pega', { o, volta })
      else tocar(c, o.tipo, ev, o)
    }
    if (c.y < 260) for (const o of pista.cena[m]) {
      if (o.r && c.batT <= 0 && Math.abs(o.x - c.x) < o.r + MEIO_CARRO) {
        c.batT = 0.9; c.v *= 0.22; c.x -= Math.sign(o.x) * 0.22; ferir(c, 9); ev('batida', { forte: 1 })
      }
    }
  }
}

export const ferir = (c, n) => { c.dano = lim(c.dano + n * (1 - c.st.casco), 0, 100) }

export function tocar(c, tipo, ev, o) {
  const protegido = c.escudoT > 0
  if (tipo === 'turbo') { c.turboT = 1.3; ev('turbo') }
  else if (tipo === 'rampa') { if (c.v > 3000) { c.vy = 1300 + 1500 * (c.v / VREF); c.y = 1; ev('salto') } }
  else if (protegido) { ev('escudo') }
  else if (tipo === 'oleo') { c.oleoT = 2.8; ev('oleo') }
  else if (tipo === 'gelo') { c.geloT = 1.1; ev('gelo') }
  else if (tipo === 'poca') { c.v *= 0.84; ev('poca') }
  else if (tipo === 'palete') { c.v *= 0.45 + c.st.casco * 0.35; ferir(c, 7); ev('palete', { o }) }
}

// Batida e vácuo entre carros. Cada aparelho resolve só o próprio carro.
export function entreCarros(c, outros, dt, ev) {
  let vac = 0
  for (const o of outros) {
    if (o === c || o.some) continue
    const dz = o.dist - c.dist, dx = o.x - c.x, adx = Math.abs(dx)
    if (dz > COMP_CARRO && dz < 3400 && adx < 0.2 && c.v > 6000) vac = 1
    if (Math.abs(dz) < COMP_CARRO && adx < MEIO_CARRO * 2 && Math.abs((o.y || 0) - c.y) < 300) {
      if (Math.abs(dz) > COMP_CARRO * 0.55) {
        if (dz > 0 && c.v > o.v) { const f = (c.v - o.v) / VREF; c.v = Math.max(0, o.v * 0.96 - 100); if (f > 0.05) { ferir(c, f * 14); ev('batida', { forte: f }) } }
        else if (dz < 0 && o.v > c.v) { const f = (o.v - c.v) / VREF; c.v += (o.v - c.v) * 0.45; if (f > 0.05) { ferir(c, f * 8); ev('batida', { forte: f }) } }
      }
      c.x -= (dx >= 0 ? 1 : -1) * (MEIO_CARRO * 2 - adx) * Math.min(1, dt * 7) // afasta de lado
    }
  }
  c.vacuo += (vac - c.vacuo) * Math.min(1, dt * 3)
}

// Cada rival escolhe na hora o que fazer com o nitro, e pode mudar de ideia a cada volta:
//   queima = gasta tudo de uma vez e fica sem; solta = um aqui, outro ali; guarda = segura para a última volta.
const PLANOS = ['queima', 'solta', 'solta', 'guarda']
function planoDeNitro(c, bot, t, volta) {
  if (volta !== bot.naVolta) {
    bot.naVolta = volta; bot.quer = new Map()
    if (!bot.agora || Math.random() < 0.4) bot.agora = bot.plano && Math.random() < 0.7 ? bot.plano : PLANOS[(Math.random() * PLANOS.length) | 0]
  }
  if (c.nitroT > 0 && bot.agora === 'solta') bot.solta = t + 1 + Math.random() * 7
  if (volta >= bot.voltas - 1) return true // última volta: não adianta guardar
  return bot.agora === 'queima' || (bot.agora === 'guarda' ? c.nitros > 2 : !(t < bot.solta))
}

// Dá para aproveitar um sopro de nitro inteiro daqui para a frente, sem precisar frear?
export function retaLivre(c, pista) {
  const s = Math.floor(c.dist / SEG), v = Math.max(c.v, c.st.vmax) * 1.15, ate = (v * c.st.nitroDur * 0.8) / SEG
  for (let k = 4; k < ate; k += 5) { const cv = Math.abs(pista.curva[mod(s + k, pista.N)]); if (cv > 1 && v > 1.15 * VREF * Math.sqrt((1.55 * c.st.grip) / (0.6 * cv))) return false }
  return true
}

// Piloto automático: move os bots e também o seu carro depois da chegada.
export function pilotar(c, pista, outros, bot, inp, extras) {
  const N = pista.N, s = Math.floor(c.dist / SEG)
  const t = bot.t = (bot.t || 0) + 1 / 60
  const grip = c.st.grip
  let vAlvo = 1e9, curvaPerto = 0
  const visao = 10 + Math.floor((c.v / VREF) * 42)
  for (let k = 4; k < visao; k += 4) {
    const cv = Math.abs(pista.curva[mod(s + k, N)])
    if (k < 24) curvaPerto = Math.max(curvaPerto, cv)
    if (cv > 1) vAlvo = Math.min(vAlvo, VREF * Math.sqrt((1.55 * grip) / (0.6 * cv)) + k * 45)
  }
  if (t > (bot.troca || 0)) { bot.troca = t + 2 + Math.random() * 3; bot.base = (Math.random() * 1.3 - 0.65) }
  let alvo = bot.base || 0, custo = 0
  const cand = [-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72], nota = cand.map((x) => -Math.abs(x - alvo) * 0.5 - Math.abs(x - c.x) * 0.35)
  const volta = Math.max(0, Math.floor(s / N)), podeNitro = !bot.planos || planoDeNitro(c, bot, t, volta)
  // Nem sempre vale desviar por um nitro: na curva quase nunca, e às vezes o rival deixa passar.
  const quer = (o) => { if (!bot.quer.has(o.i)) bot.quer.set(o.i, Math.random() < (bot.busca ?? 1) * (curvaPerto > 1.5 ? 0.25 : 0.6)); return bot.quer.get(o.i) }
  const olhar = (seg, x, tipo) => {
    const perto = 1.4 - seg / 40
    cand.forEach((cx, i) => {
      const d = Math.abs(cx - x), r = (OBJ[tipo]?.r || 0.2) + 0.16
      if (tipo === 'oleo' || tipo === 'palete' || tipo === 'gelo' || tipo === 'poca') { if (d < r) nota[i] -= 3 * perto * bot.hab }
      else if (d < 0.2) nota[i] += (tipo === 'caixa' && c.item ? 0 : tipo === 'chave' && c.dano < 20 ? 0 :  0.8) * perto * (bot.busca ?? 1)
    })
  }
  for (let k = 3; k < 40; k++) for (const o of pista.porSeg[mod(s + k, N)]) if (o.tipo !== 'nitro' || !bot.planos || quer(o)) olhar(k, o.x, o.tipo)
  if (extras) for (const o of extras) { const k = mod(o.dist - c.dist, pista.L) / SEG; if (k < 40) olhar(k, o.x, 'oleo') }
  for (const o of outros) {
    if (o === c) continue
    const dz = o.dist - c.dist
    if (bot.esperto) { // pega o vácuo de quem vai à frente e sai de trás na hora de passar
      if (dz > 0 && dz < 700 + Math.max(0, c.v - o.v) * 0.9 && o.v < c.v + 300) cand.forEach((cx, i) => { if (Math.abs(cx - o.x) < 0.32) nota[i] -= 1.6 })
      else if (dz > 900 && dz < 3400 && o.v > c.v - 900) cand.forEach((cx, i) => { if (Math.abs(cx - o.x) < 0.14) nota[i] += 0.35 })
    } else if (dz > 0 && dz < 2600 && o.v < c.v + 300) cand.forEach((cx, i) => { if (Math.abs(cx - o.x) < 0.32) nota[i] -= 1.6 })
  }
  let melhor = 0
  nota.forEach((n, i) => { if (n > nota[melhor]) melhor = i })
  alvo = cand[melhor]
  const cAtual = pista.curva[mod(s + 2, N)], p = c.v / VREF
  const compensa = (0.6 * cAtual * p * p) / grip / 1.9
  inp.steer = lim((alvo - c.x) * 3.2 + compensa, -1, 1)
  const teto = c.st.vmax * bot.mul
  inp.brake = c.v > vAlvo * (bot.freia || 1.05) && c.v > 4000
  inp.gas = !inp.brake && (c.nitroT > 0 || c.turboT > 0 || c.v < teto)
  inp.nitro = podeNitro && curvaPerto < 1.2 && (!bot.esperto || (c.turboT <= 0 && (volta >= bot.voltas - 1 && s % N > N * 0.8 || retaLivre(c, pista)))) && c.nitros > 0 && c.nitroT <= 0 && c.v > c.st.vmax * 0.6 && Math.random() < (bot.nitro || 0.004) * bot.hab
  return inp
}
